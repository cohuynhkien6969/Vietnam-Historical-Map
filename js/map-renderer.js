/**
 * js/map-renderer.js
 * Bộ render bản đồ SVG 100% cục bộ (Phép chiếu Mercator từ WGS84 [lng, lat])
 * Tuyệt đối không dùng tile server hay bản đồ nền bên thứ ba.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const DEFAULT_BOUNDS = {
  minLng: 101.0,
  maxLng: 118.2,
  minLat: 6.2,
  maxLat: 24.0
};

export const REGION_PRESETS = {
  overview: { minLng: 101.4, maxLng: 117.4, minLat: 6.8, maxLat: 23.8 },
  north: { minLng: 102.0, maxLng: 108.6, minLat: 19.2, maxLat: 23.6 },
  central: { minLng: 105.0, maxLng: 110.4, minLat: 11.6, maxLat: 19.6 },
  south: { minLng: 103.4, maxLng: 108.3, minLat: 8.2, maxLat: 12.4 },
  islands: { minLng: 109.4, maxLng: 116.8, minLat: 7.2, maxLat: 17.8 }
};

const PLACE_COLORS = {
  capital: '#9E2A2B',
  battlefield: '#B5382A',
  landmark: '#A67C37',
  island: '#255957',
  port: '#2E6B7E'
};

// 8 sắc thái giấy dó pastel hài hòa (không sặc sỡ) để phân biệt các tỉnh/thành giáp ranh
const PROVINCE_PARCHMENT_PALETTE = [
  '#DFC7A7',
  '#C9D5C0',
  '#DFC3B6',
  '#C6D2D6',
  '#E3D5A8',
  '#D4C8D6',
  '#D5CEB8',
  '#C8D6CD'
];

function hashStringToIndex(str, mod) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % mod;
}

const OVERVIEW_PRIORITY_PLACES = new Set([
  'thang-long-ha-noi',
  'dien-bien-phu',
  'chi-lang',
  'lam-kinh',
  'song-gianh',
  'phu-xuan-hue',
  'hoi-an',
  'do-ban-quy-nhon',
  'buon-ma-thuot',
  'gia-dinh-sai-gon',
  'ha-tien',
  'dat-mui-ca-mau',
  'con-dao',
  'phu-quoc'
]);

const ARCHIPELAGO_PLACE_IDS = new Set(['hoang-sa', 'truong-sa']);
const COASTAL_WITH_PLACE_PIN = new Set(['phu-quoc', 'con-dao']);

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) {
      el.setAttribute(k, String(v));
    }
  }
  return el;
}

function mercatorY(lat) {
  const rad = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

export class AtlasMapRenderer {
  constructor(svgEl, viewportEl, tooltipEl, callbacks = {}) {
    this.svg = svgEl;
    this.viewport = viewportEl;
    this.tooltip = tooltipEl;
    this.callbacks = callbacks;

    this.world = svgEl.querySelector('#map-world');
    this.layers = {
      graticule: svgEl.querySelector('#layer-graticule'),
      neighbors: svgEl.querySelector('#layer-neighbors'),
      mainlandBase: svgEl.querySelector('#layer-mainland-base'),
      ghost: svgEl.querySelector('#layer-ghost'),
      territories: svgEl.querySelector('#layer-territories'),
      provinces: svgEl.querySelector('#layer-provinces'),
      provincesOldGhost: svgEl.querySelector('#layer-provinces-old-ghost'),
      rivers: svgEl.querySelector('#layer-rivers'),
      modernBorder: svgEl.querySelector('#layer-modern-border'),
      islands: svgEl.querySelector('#layer-islands'),
      seaLabels: svgEl.querySelector('#layer-sea-labels'),
      campaigns: svgEl.querySelector('#layer-campaigns'),
      places: svgEl.querySelector('#layer-places')
    };

    this.geo = null;
    this.provincesGeo = null;
    this.provincesMeta = null;
    this.post34MetaMap = new Map();
    this.pre63MetaMap = new Map();
    this.bounds = { ...DEFAULT_BOUNDS };

    // Không gian chiếu ảo chuẩn hóa (1000 x H)
    this.projWidth = 1000;
    this.projHeight = 1040;

    // Trạng thái camera (translate tx, ty và scale k)
    this.camera = { x: 0, y: 0, k: 1 };
    this.minScale = 0.25;
    this.maxScale = 9.0;
    this.animFrame = null;

    // Bộ tích phân zoom liên tục (Continuous Target-Scale Wheel/Button/DblClick Integrator)
    this.wheelTargetK = null;
    this.wheelPivotX = 0;
    this.wheelPivotY = 0;
    this.wheelLoopId = null;
    this.wheelLastTs = 0;

    // Trạng thái kéo thả & chụm 2 ngón (Pinch-to-Zoom)
    this.dragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0, camX: 0, camY: 0 };
    this.activePointers = new Map();
    this.pinchLastDist = null;

    // Thước tỷ lệ động & tọa độ trỏ chuột
    this.scaleTrackEl = document.getElementById('scale-bar-track');
    this.scaleMidEl = document.getElementById('scale-label-mid');
    this.scaleMaxEl = document.getElementById('scale-label-max');
    this.coordsReadoutEl = document.getElementById('coords-readout');

    // Cho phép kiểm tra trạng thái camera trực tiếp khi kiểm thử
    this.svg.__atlasRenderer = this;

    // Tùy chọn ẩn/hiện lớp
    this.layerVisibility = {
      rivers: true,
      modernBorder: true,
      placeLabels: true,
      ghost: true,
      places: true
    };

    this.panelOffsetRight = 400;

    this._bindInteractions();
  }

  /* ========================================================================
     PHÉP CHIẾU MERCATOR CỤC BỘ ([lng, lat] -> [x, y])
     ======================================================================== */

  _initProjection(bounds) {
    this.bounds = { ...DEFAULT_BOUNDS, ...(bounds || {}) };
    this.xMin = this.bounds.minLng;
    this.xMax = this.bounds.maxLng;
    this.yMercMin = mercatorY(this.bounds.minLat);
    this.yMercMax = mercatorY(this.bounds.maxLat);

    const xSpanRad = ((this.xMax - this.xMin) * Math.PI) / 180;
    const ySpanMerc = this.yMercMax - this.yMercMin;
    this.projWidth = 1000;
    this.projHeight = Math.round(this.projWidth * (ySpanMerc / xSpanRad));
  }

  project(coords) {
    if (!Array.isArray(coords) || coords.length < 2) return [0, 0];
    const [lng, lat] = coords;
    const x = ((lng - this.xMin) / (this.xMax - this.xMin)) * this.projWidth;
    const y = ((this.yMercMax - mercatorY(lat)) / (this.yMercMax - this.yMercMin)) * this.projHeight;
    return [x, y];
  }

  unproject(screenX, screenY) {
    const px = (screenX - this.camera.x) / this.camera.k;
    const py = (screenY - this.camera.y) / this.camera.k;
    const lng = this.xMin + (px / this.projWidth) * (this.xMax - this.xMin);
    const yMerc = this.yMercMax - (py / this.projHeight) * (this.yMercMax - this.yMercMin);
    const lat = (2 * Math.atan(Math.exp(yMerc)) - Math.PI / 2) * (180 / Math.PI);
    return [lng, lat];
  }

  /* ========================================================================
     BỘ CHUYỂN ĐỔI HÌNH HỌC GEOJSON AN TOÀN -> SVG PATH
     ======================================================================== */

  _ringToPath(ring) {
    if (!Array.isArray(ring) || ring.length < 2) return '';
    let d = '';
    for (let i = 0; i < ring.length; i++) {
      const [x, y] = this.project(ring[i]);
      d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2);
    }
    return d + 'Z';
  }

  _lineToPath(line) {
    if (!Array.isArray(line) || line.length < 2) return '';
    let d = '';
    for (let i = 0; i < line.length; i++) {
      const [x, y] = this.project(line[i]);
      d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2);
    }
    return d;
  }

  geometryToPath(obj) {
    if (!obj) return '';
    if (obj.type === 'Feature') return this.geometryToPath(obj.geometry);
    if (obj.type === 'FeatureCollection' && Array.isArray(obj.features)) {
      return obj.features.map((f) => this.geometryToPath(f)).filter(Boolean).join(' ');
    }
    if (obj.geometry) return this.geometryToPath(obj.geometry);

    if (obj.type === 'Polygon' && Array.isArray(obj.coordinates)) {
      return obj.coordinates.map((ring) => this._ringToPath(ring)).join(' ');
    }
    if (obj.type === 'MultiPolygon' && Array.isArray(obj.coordinates)) {
      return obj.coordinates
        .map((poly) => poly.map((ring) => this._ringToPath(ring)).join(' '))
        .join(' ');
    }
    if (obj.type === 'LineString' && Array.isArray(obj.coordinates)) {
      return this._lineToPath(obj.coordinates);
    }
    if (obj.type === 'MultiLineString' && Array.isArray(obj.coordinates)) {
      return obj.coordinates.map((line) => this._lineToPath(line)).join(' ');
    }
    // Hỗ trợ mảng tọa độ trực tiếp (Polygon ring hoặc LineString)
    if (Array.isArray(obj) && obj.length > 0) {
      if (Array.isArray(obj[0]) && typeof obj[0][0] === 'number') {
        return this._lineToPath(obj);
      }
      if (Array.isArray(obj[0]) && Array.isArray(obj[0][0])) {
        return obj.map((ring) => this._ringToPath(ring)).join(' ');
      }
    }
    return '';
  }

  /* ========================================================================
     KHỞI TẠO & VẼ NỀN ĐỊA LÝ TỪ data/vietnam-geo.json
     ======================================================================== */

  setGeoData(geo) {
    this.geo = geo;
    this._initProjection(geo.bounds);

    this._renderGraticule();
    this._renderNeighbors(geo.neighbors);
    this._renderMainland(geo.mainland);
    this._renderRivers(geo.rivers);
    this._renderIslands(geo.islands);
    this._renderSeaLabels(geo.seaLabels);

    this.applyLayerVisibility();
    this.fitBounds(REGION_PRESETS.overview, false);
  }

  _renderGraticule() {
    const g = this.layers.graticule;
    g.innerHTML = '';

    for (let lng = 102; lng <= 118; lng += 2) {
      const [x1, y1] = this.project([lng, this.bounds.minLat]);
      const [x2, y2] = this.project([lng, this.bounds.maxLat]);
      g.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'graticule-line' }));
      const lbl = createSvgEl('text', { x: x1 + 4, y: y2 + 12, class: 'graticule-label' });
      lbl.textContent = `${lng}°Đ`;
      g.appendChild(lbl);
    }

    for (let lat = 8; lat <= 24; lat += 2) {
      const [x1, y1] = this.project([this.bounds.minLng, lat]);
      const [x2, y2] = this.project([this.bounds.maxLng, lat]);
      g.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'graticule-line' }));
      const lbl = createSvgEl('text', { x: x1 + 5, y: y1 - 3, class: 'graticule-label' });
      lbl.textContent = `${lat}°B`;
      g.appendChild(lbl);
    }
  }

  _renderNeighbors(neighbors) {
    const g = this.layers.neighbors;
    g.innerHTML = '';
    if (!neighbors) return;

    const list = Array.isArray(neighbors)
      ? neighbors
      : neighbors.type === 'FeatureCollection'
        ? neighbors.features
        : [neighbors];

    list.forEach((item) => {
      const d = this.geometryToPath(item);
      if (d) {
        g.appendChild(createSvgEl('path', { d, class: 'neighbor-path' }));
      }
      const labelCoords = item.labelCoords || item.properties?.labelCoords;
      const labelText = item.label || item.name || item.properties?.name;
      if (labelCoords && labelText) {
        const [lx, ly] = this.project(labelCoords);
        const t = createSvgEl('text', { x: lx, y: ly, class: 'neighbor-label', 'text-anchor': 'middle' });
        t.textContent = labelText;
        g.appendChild(t);
      }
    });
  }

  _renderMainland(mainland) {
    this.layers.mainlandBase.innerHTML = '';
    this.layers.modernBorder.innerHTML = '';
    if (!mainland) return;

    const d = this.geometryToPath(mainland);
    if (!d) return;

    this.layers.mainlandBase.appendChild(createSvgEl('path', { d, class: 'mainland-base-path' }));
    this.layers.modernBorder.appendChild(createSvgEl('path', { d, class: 'modern-border-path' }));
  }

  _renderRivers(rivers) {
    const g = this.layers.rivers;
    g.innerHTML = '';
    if (!rivers) return;

    const list = Array.isArray(rivers)
      ? rivers
      : rivers.type === 'FeatureCollection'
        ? rivers.features
        : [];

    list.forEach((river) => {
      const geom = river.geometry || river.coords || river.coordinates || river;
      const d = Array.isArray(geom) && Array.isArray(geom[0]) && typeof geom[0][0] === 'number'
        ? this._lineToPath(geom)
        : this.geometryToPath(geom);
      if (!d) return;

      const isDivider = Boolean(river.isHistoricalDivider);
      const pathEl = createSvgEl('path', {
        d,
        class: isDivider ? 'river-path river-divider' : 'river-path'
      });

      if (river.note) {
        pathEl.style.pointerEvents = 'stroke';
        pathEl.addEventListener('mouseenter', (e) => {
          this._showTooltip(e, `<strong>${river.name || 'Sông lịch sử'}</strong>${river.note}`);
        });
        pathEl.addEventListener('mousemove', (e) => this._moveTooltip(e));
        pathEl.addEventListener('mouseleave', () => this._hideTooltip());
      }
      g.appendChild(pathEl);

      // Đặt nhãn tên sông gọn tại labelCoords (hoặc điểm giữa tuyến)
      let labelPt = river.labelCoords;
      if (!labelPt) {
        const pts = Array.isArray(river.coords)
          ? river.coords
          : river.geometry?.type === 'LineString'
            ? river.geometry.coordinates
            : null;
        if (pts && pts.length >= 2) {
          labelPt = pts[Math.floor(pts.length / 2)];
        }
      }
      const name = river.name || river.properties?.name;
      if (labelPt && name) {
        const [mx, my] = this.project(labelPt);
        const wrap = createSvgEl('g', { transform: `translate(${mx.toFixed(2)}, ${my.toFixed(2)})` });
        const scalable = createSvgEl('g', { class: 'marker-scalable' });
        const t = createSvgEl('text', {
          x: 4,
          y: -4,
          class: isDivider ? 'river-label river-label-divider' : 'river-label'
        });
        t.textContent = name;
        scalable.appendChild(t);
        wrap.appendChild(scalable);
        g.appendChild(wrap);
      }
    });
  }

  _normalizeIslands(islandsData) {
    const result = [];
    if (!islandsData) return result;

    if (Array.isArray(islandsData)) {
      islandsData.forEach((entry) => {
        // Trường hợp entry là nhóm quần đảo chứa mảng islands/points
        if (Array.isArray(entry.islands) || Array.isArray(entry.points)) {
          const children = entry.islands || entry.points;
          children.forEach((child) => {
            result.push({
              ...child,
              archipelago: child.archipelago || entry.archipelago || entry.id,
              groupLabel: entry.label || entry.name,
              groupSublabel: entry.sublabel || 'Việt Nam'
            });
          });
        } else {
          result.push(entry);
        }
      });
      return result;
    }

    if (islandsData.type === 'FeatureCollection' && Array.isArray(islandsData.features)) {
      islandsData.features.forEach((f) => {
        result.push({
          ...(f.properties || {}),
          geometry: f.geometry,
          coords: f.geometry?.type === 'Point' ? f.geometry.coordinates : f.properties?.coords
        });
      });
      return result;
    }

    // Trường hợp object chia khóa hoangSa / truongSa / coastal
    for (const [key, val] of Object.entries(islandsData)) {
      if (Array.isArray(val)) {
        val.forEach((item) => result.push({ ...item, archipelago: item.archipelago || key }));
      } else if (val && typeof val === 'object') {
        const children = val.islands || val.points || val.features || [];
        children.forEach((child) => {
          result.push({
            ...child,
            archipelago: child.archipelago || val.archipelago || key,
            groupLabel: val.label || val.name,
            groupSublabel: val.sublabel || 'Việt Nam'
          });
        });
      }
    }
    return result;
  }

  _renderIslands(islandsData) {
    const g = this.layers.islands;
    g.innerHTML = '';

    const items = this._normalizeIslands(islandsData);
    const groups = { 'hoang-sa': [], 'truong-sa': [] };

    items.forEach((item) => {
      const arch = String(item.archipelago || '').toLowerCase().replace('_', '-');
      const coords = item.coords || item.center || (item.geometry?.type === 'Point' ? item.geometry.coordinates : null);
      const polyPath = item.geometry && item.geometry.type !== 'Point' ? this.geometryToPath(item.geometry) : '';

      if (arch === 'hoang-sa' || arch === 'hoangsa') {
        groups['hoang-sa'].push({ item, coords });
      } else if (arch === 'truong-sa' || arch === 'truongsa') {
        groups['truong-sa'].push({ item, coords });
      }

      if (polyPath) {
        const p = createSvgEl('path', { d: polyPath, class: 'island-polygon' });
        this._attachIslandHover(p, item);
        g.appendChild(p);
      }

      if (coords && coords.length >= 2) {
        const [x, y] = this.project(coords);
        if (!polyPath || arch) {
          const radius = arch
            ? (item.size === 'major' ? 3.2 : item.size === 'small' ? 1.8 : 2.3)
            : 3.0;
          const dot = createSvgEl('circle', {
            cx: x,
            cy: y,
            r: radius,
            class: 'island-dot'
          });
          this._attachIslandHover(dot, item);
          g.appendChild(dot);
        }

        // Hiển thị nhãn cho đảo ven bờ chưa có điểm địa danh riêng (Bạch Long Vĩ, Cát Bà, Lý Sơn, Cù Lao Chàm, Phú Quý)
        const itemId = String(item.id || '').toLowerCase();
        if (!arch && !COASTAL_WITH_PLACE_PIN.has(itemId) && (item.name || item.label)) {
          const wrap = createSvgEl('g', { transform: `translate(${x.toFixed(2)}, ${y.toFixed(2)})` });
          const scalable = createSvgEl('g', { class: 'marker-scalable' });
          const lbl = createSvgEl('text', {
            x: 7,
            y: 3,
            class: 'island-small-label'
          });
          lbl.textContent = item.name || item.label;
          scalable.appendChild(lbl);
          wrap.appendChild(scalable);
          g.appendChild(wrap);
        }
      }
    });

    // Vẽ khung chủ quyền trang trọng cho Quần đảo Hoàng Sa & Quần đảo Trường Sa
    this._renderArchipelagoFrame(g, 'hoang-sa', groups['hoang-sa'], {
      fallbackBounds: { minLng: 111.1, maxLng: 112.9, minLat: 15.6, maxLat: 17.2 },
      title: 'Quần đảo Hoàng Sa',
      subtitle: 'Việt Nam'
    });

    this._renderArchipelagoFrame(g, 'truong-sa', groups['truong-sa'], {
      fallbackBounds: { minLng: 111.5, maxLng: 116.0, minLat: 7.7, maxLat: 11.6 },
      title: 'Quần đảo Trường Sa',
      subtitle: 'Việt Nam'
    });
  }

  _attachIslandHover(el, item) {
    const title = item.name || item.label || 'Hải đảo Việt Nam';
    const arch = String(item.archipelago || '').toLowerCase();
    const sub = arch.includes('hoang')
      ? 'Quần đảo Hoàng Sa · TP. Đà Nẵng, Việt Nam'
      : arch.includes('truong')
        ? 'Quần đảo Trường Sa · Tỉnh Khánh Hòa, Việt Nam'
        : item.note || 'Hải đảo thuộc chủ quyền Việt Nam';

    el.addEventListener('mouseenter', (e) => this._showTooltip(e, `<strong>${title}</strong>${sub}`));
    el.addEventListener('mousemove', (e) => this._moveTooltip(e));
    el.addEventListener('mouseleave', () => this._hideTooltip());
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.callbacks.onIslandClick) {
        this.callbacks.onIslandClick(arch.includes('hoang') ? 'hoang-sa' : arch.includes('truong') ? 'truong-sa' : item.id || title);
      }
    });
  }

  _renderArchipelagoFrame(parentG, key, entries, defaults) {
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    let title = defaults.title;
    let subtitle = defaults.subtitle;

    entries.forEach(({ item, coords }) => {
      if (item.groupLabel) title = item.groupLabel;
      if (item.label && item.label.toLowerCase().includes('quần đảo')) title = item.label;
      if (item.groupSublabel) subtitle = item.groupSublabel;
      if (item.sublabel) subtitle = item.sublabel;
      if (coords && coords.length >= 2) {
        minLng = Math.min(minLng, coords[0]);
        maxLng = Math.max(maxLng, coords[0]);
        minLat = Math.min(minLat, coords[1]);
        maxLat = Math.max(maxLat, coords[1]);
      }
    });

    if (!Number.isFinite(minLng)) {
      ({ minLng, maxLng, minLat, maxLat } = defaults.fallbackBounds);
    }

    const padLng = 0.45;
    const padLat = 0.38;
    const [x1, y1] = this.project([minLng - padLng, maxLat + padLat]);
    const [x2, y2] = this.project([maxLng + padLng, minLat - padLat]);

    const box = createSvgEl('rect', {
      x: x1,
      y: y1,
      width: Math.max(54, x2 - x1),
      height: Math.max(46, y2 - y1),
      class: 'archipelago-frame'
    });
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.callbacks.onIslandClick) this.callbacks.onIslandClick(key);
    });
    box.addEventListener('mouseenter', (e) => {
      this._showTooltip(e, `<strong>${title} (${subtitle})</strong>Bấm để xem hồ sơ chủ quyền & tư liệu lịch sử`);
    });
    box.addEventListener('mousemove', (e) => this._moveTooltip(e));
    box.addEventListener('mouseleave', () => this._hideTooltip());

    // Chèn khung phía dưới các chấm đảo
    parentG.insertBefore(box, parentG.firstChild);

    const cx = (x1 + Math.max(x2, x1 + 54)) / 2;
    const labelY = Math.max(y2, y1 + 46) + 15;

    const labelWrap = createSvgEl('g', { transform: `translate(${cx.toFixed(2)}, ${labelY.toFixed(2)})` });
    const scalable = createSvgEl('g', { class: 'marker-scalable' });

    const titleEl = createSvgEl('text', {
      x: 0,
      y: 0,
      'text-anchor': 'middle',
      class: 'archipelago-title'
    });
    titleEl.textContent = title;
    titleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.callbacks.onIslandClick) this.callbacks.onIslandClick(key);
    });

    const subEl = createSvgEl('text', {
      x: 0,
      y: 12,
      'text-anchor': 'middle',
      class: 'archipelago-subtitle'
    });
    subEl.textContent = `(${subtitle})`;

    scalable.appendChild(titleEl);
    scalable.appendChild(subEl);
    labelWrap.appendChild(scalable);
    parentG.appendChild(labelWrap);
  }

  _renderSeaLabels(seaLabels) {
    const g = this.layers.seaLabels;
    g.innerHTML = '';

    const list = Array.isArray(seaLabels) && seaLabels.length > 0
      ? seaLabels
      : [
          { name: 'BIỂN ĐÔNG', coords: [113.3, 13.4], primary: true },
          { name: 'Vịnh Bắc Bộ', coords: [107.8, 19.6], primary: false },
          { name: 'Vịnh Thái Lan', coords: [102.9, 9.6], primary: false }
        ];

    list.forEach((lbl) => {
      const coords = lbl.coords || lbl.coordinates;
      if (!coords) return;
      const text = lbl.name || lbl.label || '';
      const isPrimary = lbl.primary || text.toUpperCase().includes('BIỂN ĐÔNG');
      const [x, y] = this.project(coords);
      const el = createSvgEl('text', {
        x,
        y,
        'text-anchor': 'middle',
        class: isPrimary ? 'sea-label-primary' : 'sea-label-secondary'
      });
      el.textContent = text;
      g.appendChild(el);
    });
  }

  /* ========================================================================
     VẼ LÃNH THỔ CÁC TRIỀU ĐẠI & VIỀN SO SÁNH (GHOST BOUNDARY)
     ======================================================================== */

  renderEra(era) {
    const terrLayer = this.layers.territories;
    const ghostLayer = this.layers.ghost;
    terrLayer.innerHTML = '';
    ghostLayer.innerHTML = '';

    if (!this.geo || !era) return;
    const dict = this.geo.historicalTerritories || {};

    // 1. Vẽ viền so sánh giai đoạn trước (Ghost Boundary Diff)
    if (era.ghostFromGeoId) {
      const ghostIds = Array.isArray(era.ghostFromGeoId) ? era.ghostFromGeoId : [era.ghostFromGeoId];
      ghostIds.forEach((gid) => {
        const geom = dict[gid];
        const d = this.geometryToPath(geom);
        if (d) {
          ghostLayer.appendChild(createSvgEl('path', { d, class: 'ghost-path' }));
        }
      });
    }

    // 2. Vẽ các thực thể / triều đại của giai đoạn hiện tại
    (era.polities || []).forEach((polity) => {
      const geom = dict[polity.geoFeatureId];
      const d = this.geometryToPath(geom);
      if (!d) return;

      const color = polity.color || '#A67C37';
      const path = createSvgEl('path', {
        d,
        class: 'territory-path',
        fill: color,
        'fill-opacity': '0.48',
        stroke: color,
        'stroke-opacity': '0.92'
      });

      path.addEventListener('mouseenter', (e) => {
        const sov = polity.sovereigns ? `<br/><span style="opacity:0.85">${polity.sovereigns}</span>` : '';
        this._showTooltip(e, `<strong>${polity.name}</strong>${era.periodLabel || ''}${sov}`);
      });
      path.addEventListener('mousemove', (e) => this._moveTooltip(e));
      path.addEventListener('mouseleave', () => this._hideTooltip());
      path.addEventListener('click', () => {
        if (this.callbacks.onPolityClick) this.callbacks.onPolityClick(polity, era);
      });

      terrLayer.appendChild(path);
    });
  }

  /* ========================================================================
     ĐỊA GIỚI HÀNH CHÍNH 63 ↔ 34 TỈNH/THÀNH (NGHỊ QUYẾT 202/2025/QH15)
     ======================================================================== */

  setProvincesData(provincesGeo, provincesMeta) {
    this.provincesGeo = provincesGeo || null;
    this.provincesMeta = provincesMeta || null;
    this.post34MetaMap.clear();
    this.pre63MetaMap.clear();

    if (provincesMeta) {
      (provincesMeta.postMerger34 || []).forEach((p) => this.post34MetaMap.set(p.id, p));
      (provincesMeta.preMerger63 || []).forEach((p) => this.pre63MetaMap.set(p.id, p));
    }
  }

  renderProvinces({ mode = 'off', showOldGhost = false, selectedId = null } = {}) {
    const provLayer = this.layers.provinces;
    const ghostLayer = this.layers.provincesOldGhost;
    if (!provLayer || !ghostLayer) return;

    provLayer.innerHTML = '';
    ghostLayer.innerHTML = '';

    const isActive = Boolean(this.provincesGeo && (mode === 'pre63' || mode === 'post34'));
    this.svg.classList.toggle('is-provinces-active', isActive);
    if (!isActive) return;

    const features = mode === 'post34'
      ? (this.provincesGeo.post34 || [])
      : (this.provincesGeo.pre63 || []);

    const labelsGroup = createSvgEl('g', { class: 'provinces-labels-group' });

    features.forEach((feat, idx) => {
      const d = this.geometryToPath(feat.geometry || feat);
      if (!d) return;

      const isSelected = feat.id === selectedId;
      const meta = mode === 'post34'
        ? this.post34MetaMap.get(feat.id)
        : this.pre63MetaMap.get(feat.id);

      const colorIdx = Number.isInteger(feat.colorIndex)
        ? Math.abs(feat.colorIndex) % PROVINCE_PARCHMENT_PALETTE.length
        : hashStringToIndex(feat.id || String(idx), PROVINCE_PARCHMENT_PALETTE.length);
      const fillColor = PROVINCE_PARCHMENT_PALETTE[colorIdx];

      const path = createSvgEl('path', {
        d,
        class: `province-path${isSelected ? ' is-selected' : ''}`,
        fill: fillColor,
        'data-province-id': feat.id
      });

      const title = meta?.name || feat.name || feat.id;
      let subtitle = '';
      if (mode === 'post34' && meta) {
        subtitle = meta.status === 'merged' && Array.isArray(meta.formerProvinceNames)
          ? `Hợp nhất từ: ${meta.formerProvinceNames.join(', ')}`
          : 'Giữ nguyên địa giới hành chính';
      } else if (mode === 'pre63' && meta) {
        subtitle = meta.unchanged
          ? 'Giữ nguyên địa giới từ 01/7/2025'
          : `Từ 01/7/2025 hợp nhất vào: ${meta.mergedIntoName || ''}`;
      }

      path.addEventListener('mouseenter', (e) => {
        this._showTooltip(e, `<strong>${title}</strong>${subtitle}`);
      });
      path.addEventListener('mousemove', (e) => this._moveTooltip(e));
      path.addEventListener('mouseleave', () => this._hideTooltip());
      path.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.callbacks.onProvinceClick) {
          this.callbacks.onProvinceClick(feat.id, mode);
        }
      });

      provLayer.appendChild(path);

      if (Array.isArray(feat.labelCoords) && feat.labelCoords.length >= 2) {
        const [lx, ly] = this.project(feat.labelCoords);
        const wrap = createSvgEl('g', {
          transform: `translate(${lx.toFixed(2)}, ${ly.toFixed(2)})`
        });
        const scalable = createSvgEl('g', { class: 'marker-scalable' });
        const txt = createSvgEl('text', {
          x: 0,
          y: 0,
          class: `province-label${isSelected ? ' is-selected' : ''}`
        });
        txt.textContent = meta?.shortName || feat.name || title;
        scalable.appendChild(txt);
        wrap.appendChild(scalable);
        labelsGroup.appendChild(wrap);
      }
    });

    // Vẽ đường ranh 63 tỉnh cũ dạng nét đứt so sánh khi ở chế độ 34 tỉnh
    if (mode === 'post34' && showOldGhost && Array.isArray(this.provincesGeo.pre63)) {
      const selectedPostMeta = selectedId ? this.post34MetaMap.get(selectedId) : null;
      const highlightIds = new Set(
        selectedPostMeta && selectedPostMeta.status === 'merged'
          ? (selectedPostMeta.formerProvinceIds || [])
          : []
      );

      this.provincesGeo.pre63.forEach((oldFeat) => {
        const d = this.geometryToPath(oldFeat.geometry || oldFeat);
        if (!d) return;
        const isHl = highlightIds.has(oldFeat.id);
        ghostLayer.appendChild(createSvgEl('path', {
          d,
          class: `province-old-ghost-path${isHl ? ' is-highlighted' : ''}`
        }));
      });
    }

    provLayer.appendChild(labelsGroup);
  }

  fitProvinceGeometry(featureOrGeom, animate = true) {
    if (!featureOrGeom) return;
    if (Array.isArray(featureOrGeom.bounds) && featureOrGeom.bounds.length === 4) {
      const [minLng, minLat, maxLng, maxLat] = featureOrGeom.bounds;
      this.fitBounds({
        minLng: minLng - 0.45,
        maxLng: maxLng + 0.45,
        minLat: minLat - 0.45,
        maxLat: maxLat + 0.45
      }, animate);
      return;
    }
    const coords = [];
    const walk = (node) => {
      if (!Array.isArray(node)) return;
      if (typeof node[0] === 'number' && typeof node[1] === 'number') {
        coords.push(node);
        return;
      }
      node.forEach(walk);
    };
    const geom = featureOrGeom.geometry || featureOrGeom;
    if (geom.coordinates) walk(geom.coordinates);
    if (coords.length > 0) {
      this.fitCoordsList(coords, 0.45, animate);
    }
  }

  /* ========================================================================
     VẼ CÁC ĐIỂM ĐỊA DANH CỔ – KIM
     ======================================================================== */

  renderPlaces(places, selectedPlaceId = null) {
    const g = this.layers.places;
    g.innerHTML = '';
    if (!Array.isArray(places)) return;

    places.forEach((place) => {
      if (!Array.isArray(place.coords) || place.coords.length < 2) return;
      const [x, y] = this.project(place.coords);
      const isSelected = place.id === selectedPlaceId;
      const color = PLACE_COLORS[place.type] || '#9E2A2B';

      const isPrimaryLabel = OVERVIEW_PRIORITY_PLACES.has(place.id);
      const isArchipelagoPin = ARCHIPELAGO_PLACE_IDS.has(place.id);

      const node = createSvgEl('g', {
        class: `place-marker type-${place.type || 'landmark'}${isSelected ? ' is-selected' : ''}${isPrimaryLabel ? ' is-primary-label' : ''}${isArchipelagoPin ? ' is-archipelago-pin' : ''}`,
        transform: `translate(${x.toFixed(2)}, ${y.toFixed(2)})`,
        'data-place-id': place.id
      });

      const inner = createSvgEl('g', { class: 'marker-scalable' });

      inner.appendChild(createSvgEl('circle', {
        cx: 0,
        cy: 0,
        r: isSelected ? 11 : 8,
        class: 'pin-halo'
      }));

      // Biểu tượng phân loại riêng biệt cho từng nhóm địa danh
      if (place.type === 'battlefield') {
        inner.appendChild(createSvgEl('rect', {
          x: -4.2,
          y: -4.2,
          width: 8.4,
          height: 8.4,
          transform: 'rotate(45)',
          fill: color,
          class: 'pin-core'
        }));
      } else if (place.type === 'capital') {
        inner.appendChild(createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: isSelected ? 6.2 : 5.2,
          fill: color,
          class: 'pin-core'
        }));
        inner.appendChild(createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: 2,
          fill: '#FAF6EE',
          'pointer-events': 'none'
        }));
      } else if (place.type === 'landmark') {
        inner.appendChild(createSvgEl('rect', {
          x: -4,
          y: -4,
          width: 8,
          height: 8,
          rx: 1.5,
          fill: color,
          class: 'pin-core'
        }));
      } else {
        inner.appendChild(createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: isSelected ? 5.6 : 4.4,
          fill: color,
          class: 'pin-core'
        }));
      }

      if (!isArchipelagoPin) {
        // Xen kẽ hướng nhãn cho cụm Bắc Bộ, Trung Bộ & Tây Nam Bộ để không chồng chéo khi phóng to
        const labelOffsets = {
          'phu-quoc': { x: -4, y: 14, anchor: 'middle' },
          'ha-tien': { x: 9, y: -5, anchor: 'start' },
          'dat-mui-ca-mau': { x: 9, y: 10, anchor: 'start' },
          'thang-long-ha-noi': { x: -9, y: 12, anchor: 'end' },
          'me-linh': { x: -9, y: -6, anchor: 'end' },
          'phong-chau-den-hung': { x: -9, y: 2, anchor: 'end' },
          'tan-trao': { x: -9, y: -4, anchor: 'end' },
          'ai-nam-quan-huu-nghi': { x: 9, y: -5, anchor: 'start' },
          'chi-lang': { x: 9, y: 5, anchor: 'start' },
          'co-loa': { x: 9, y: -6, anchor: 'start' },
          'nhu-nguyet': { x: 9, y: -11, anchor: 'start' },
          'van-kiep': { x: 9, y: 3, anchor: 'start' },
          'bach-dang': { x: 9, y: 9, anchor: 'start' },
          'pho-hien': { x: -9, y: 11, anchor: 'end' },
          'hoa-lu': { x: -9, y: 4, anchor: 'end' },
          'thanh-dien-hai': { x: 9, y: -6, anchor: 'start' },
          'hoi-an': { x: 9, y: 7, anchor: 'start' }
        };
        const off = labelOffsets[place.id] || { x: 8, y: 3.2, anchor: 'start' };
        const lbl = createSvgEl('text', {
          x: off.x,
          y: off.y,
          'text-anchor': off.anchor,
          class: 'place-label'
        });
        lbl.textContent = place.id === 'gia-dinh-sai-gon'
          ? 'Gia Định – TP.HCM'
          : place.modernName.length > 26
            ? place.modernName.replace(/\s*\([^)]*\)/g, '').trim()
            : place.modernName;
        inner.appendChild(lbl);
      }

      node.appendChild(inner);

      const ancientPreview = (place.ancientNames || [])
        .slice(0, 3)
        .map((a) => a.name)
        .join(' → ');

      node.addEventListener('mouseenter', (e) => {
        const sub = ancientPreview ? `Tên cổ: ${ancientPreview}` : (place.province || '');
        this._showTooltip(e, `<strong>${place.modernName}</strong>${sub}`);
      });
      node.addEventListener('mousemove', (e) => this._moveTooltip(e));
      node.addEventListener('mouseleave', () => this._hideTooltip());
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.callbacks.onPlaceClick) this.callbacks.onPlaceClick(place);
      });

      g.appendChild(node);
    });
  }

  /* ========================================================================
     VẼ TUYẾN HÀNH QUÂN CHIẾN DỊCH GIỮ NƯỚC
     ======================================================================== */

  renderCampaign(campaign, activeStopIndex = 0) {
    const g = this.layers.campaigns;
    g.innerHTML = '';
    const hasCampaign = Boolean(campaign && Array.isArray(campaign.stops) && campaign.stops.length > 0);
    this.svg.classList.toggle('is-campaign-active', hasCampaign);
    if (!hasCampaign) return;

    const color = campaign.color || '#9E2A2B';
    const pts = campaign.stops.map((s) => this.project(s.coords));

    // Vẽ đường cong mượt nối các chặng (tuyến đầy đủ + đoạn đã đi qua)
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const bend = Math.min(28, dist * 0.16);
      const cx = (x1 + x2) / 2 - (dy / dist) * bend;
      const cy = (y1 + y2) / 2 + (dx / dist) * bend;
      const d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;

      g.appendChild(createSvgEl('path', { d, class: 'campaign-route-bg' }));

      const isCompleted = i < activeStopIndex;
      g.appendChild(createSvgEl('path', {
        d,
        class: isCompleted ? 'campaign-route-active' : 'campaign-route-line',
        stroke: color,
        'stroke-opacity': isCompleted ? '0.95' : '0.68',
        'marker-end': 'url(#route-arrow)'
      }));
    }

    // Vẽ các điểm dừng chặng chiến dịch (ưu tiên chặng đang chọn nổi lên trên cùng, chống chồng nhãn)
    const shownLabelPts = [];
    const activePt = pts[activeStopIndex] || pts[0];
    if (activePt) shownLabelPts.push(activePt);

    const orderedIndices = campaign.stops.map((_, idx) => idx).sort((a, b) => {
      if (a === activeStopIndex) return 1;
      if (b === activeStopIndex) return -1;
      return a - b;
    });

    orderedIndices.forEach((idx) => {
      const stop = campaign.stops[idx];
      const [x, y] = pts[idx];
      const isActive = idx === activeStopIndex;
      const node = createSvgEl('g', {
        class: `campaign-stop-node${isActive ? ' is-active' : ''}`,
        transform: `translate(${x.toFixed(2)}, ${y.toFixed(2)})`
      });

      const inner = createSvgEl('g', { class: 'marker-scalable' });

      if (isActive) {
        inner.appendChild(createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: 10,
          stroke: color,
          class: 'campaign-stop-pulse'
        }));
      }

      inner.appendChild(createSvgEl('circle', {
        cx: 0,
        cy: 0,
        r: isActive ? 10.5 : 8,
        fill: isActive ? color : '#2A241E',
        class: 'campaign-stop-badge'
      }));

      const num = createSvgEl('text', { x: 0, y: 0, class: 'campaign-stop-num' });
      num.textContent = String(stop.order ?? idx + 1);
      inner.appendChild(num);

      // Kiểm tra khoảng cách so với các nhãn đã hiển thị để tránh đè chữ tại cụm chặng dày
      let tooClose = false;
      if (!isActive) {
        for (const [ox, oy] of shownLabelPts) {
          if (Math.hypot(x - ox, y - oy) < 20) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) shownLabelPts.push([x, y]);
      }

      // Đặt nhãn bên trái cho các chặng nằm sát phía Đông/biển để không bị bảng thông tin phải che
      const placeLeft = idx % 2 === 0;
      const shortStopName = isActive
        ? stop.name
        : stop.name.split(/\s*[–—(]\s*/)[0].trim();

      const lbl = createSvgEl('text', {
        x: placeLeft ? -13 : 13,
        y: 3.5,
        'text-anchor': placeLeft ? 'end' : 'start',
        class: `campaign-stop-label${isActive ? ' is-active-stop' : ''}${tooClose ? ' is-secondary-hidden' : ''}`
      });
      lbl.textContent = shortStopName;
      inner.appendChild(lbl);

      node.appendChild(inner);

      node.addEventListener('mouseenter', (e) => {
        this._showTooltip(e, `<strong>Chặng ${stop.order ?? idx + 1}: ${stop.name}</strong>${stop.dateLabel || ''} — ${stop.action || ''}`);
      });
      node.addEventListener('mousemove', (e) => this._moveTooltip(e));
      node.addEventListener('mouseleave', () => this._hideTooltip());
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.callbacks.onStopClick) this.callbacks.onStopClick(idx);
      });

      g.appendChild(node);
    });
  }

  /* ========================================================================
     BẬT / TẮT LỚP BẢN ĐỒ
     ======================================================================== */

  setLayerVisibility(key, visible) {
    this.layerVisibility[key] = Boolean(visible);
    this.applyLayerVisibility();
  }

  applyLayerVisibility() {
    this.layers.rivers.style.display = this.layerVisibility.rivers ? '' : 'none';
    this.layers.modernBorder.style.display = this.layerVisibility.modernBorder ? '' : 'none';
    this.layers.ghost.style.display = this.layerVisibility.ghost ? '' : 'none';
    this.layers.places.style.display = this.layerVisibility.places ? '' : 'none';
    this.layers.places.classList.toggle('place-labels-hidden', !this.layerVisibility.placeLabels);
  }

  /* ========================================================================
     ĐIỀU KHIỂN CAMERA: PAN / ZOOM / FLY-TO MƯỢT MÀ
     ======================================================================== */

  setPanelOffset(offsetRight) {
    this.panelOffsetRight = offsetRight;
  }

  _updateScaleBar() {
    if (!this.scaleTrackEl || !this.xMax || !this.xMin) return;
    // Tại vĩ độ trung tâm Việt Nam (~16°B), 1° kinh độ ≈ 111.320 * cos(16°) ≈ 107.01 km
    const kmPerDegLng = 111.320 * Math.cos((16 * Math.PI) / 180);
    const totalKmSpan = (this.xMax - this.xMin) * kmPerDegLng;
    const pxPerKm = (this.projWidth * this.camera.k) / totalKmSpan;
    if (!Number.isFinite(pxPerKm) || pxPerKm <= 0) return;

    const niceSteps = [10, 20, 40, 50, 100, 150, 200, 300, 400, 500, 800, 1000];
    let chosenKm = 200;
    for (const km of niceSteps) {
      const px = km * pxPerKm;
      if (px >= 74 && px <= 148) {
        chosenKm = km;
        break;
      }
      if (px < 74) chosenKm = km;
    }

    const barPx = Math.max(54, Math.min(156, Math.round(chosenKm * pxPerKm)));
    this.scaleTrackEl.style.width = `${barPx}px`;
    if (this.scaleMidEl) this.scaleMidEl.textContent = String(chosenKm / 2);
    if (this.scaleMaxEl) this.scaleMaxEl.textContent = `${chosenKm} km`;
  }

  _updateCursorCoords(screenX, screenY) {
    if (!this.coordsReadoutEl || !this.geo) return;
    const [lng, lat] = this.unproject(screenX, screenY);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
    const latHem = lat >= 0 ? '°B' : '°N';
    const lngHem = lng >= 0 ? '°Đ' : '°T';
    this.coordsReadoutEl.textContent = `${Math.abs(lat).toFixed(2)}${latHem} · ${Math.abs(lng).toFixed(2)}${lngHem}`;
  }

  _applyTransform() {
    this.world.setAttribute(
      'transform',
      `translate(${this.camera.x.toFixed(2)}, ${this.camera.y.toFixed(2)}) scale(${this.camera.k.toFixed(4)})`
    );
    const invScale = Math.max(0.18, Math.min(1.15, 1 / Math.pow(this.camera.k, 0.86)));
    this.svg.style.setProperty('--inv-scale', invScale.toFixed(4));
    this.svg.classList.toggle('is-zoomed-in', this.camera.k >= 1.55);
    this._updateScaleBar();
  }

  _cancelWheelZoom() {
    this.wheelTargetK = null;
    if (this.wheelLoopId) {
      cancelAnimationFrame(this.wheelLoopId);
      this.wheelLoopId = null;
    }
  }

  _startWheelLoop() {
    if (this.wheelLoopId) return;
    this.wheelLastTs = performance.now();

    const step = (now) => {
      const target = this.wheelTargetK;
      if (target === null) {
        this.wheelLoopId = null;
        return;
      }

      const dt = Math.min(48, Math.max(1, now - this.wheelLastTs));
      this.wheelLastTs = now;

      // Nội suy mũ độc lập tần số quét (60Hz / 120Hz / 144Hz đều mượt đồng nhất)
      const alpha = 1 - Math.exp(-dt * 0.024);
      let nextK = this.camera.k + (target - this.camera.k) * alpha;
      const settled = Math.abs(target - nextK) <= Math.max(0.0004, target * 0.0005);
      if (settled) nextK = target;

      const ratio = nextK / this.camera.k;
      this.camera.x = this.wheelPivotX - (this.wheelPivotX - this.camera.x) * ratio;
      this.camera.y = this.wheelPivotY - (this.wheelPivotY - this.camera.y) * ratio;
      this.camera.k = nextK;
      this._applyTransform();

      if (settled) {
        this.wheelTargetK = null;
        this.wheelLoopId = null;
      } else {
        this.wheelLoopId = requestAnimationFrame(step);
      }
    };

    this.wheelLoopId = requestAnimationFrame(step);
  }

  _getUsableViewport() {
    const rect = this.viewport.getBoundingClientRect();
    const isNarrow = rect.width <= 600;
    const isMobile = rect.width <= 860;
    const padLeft = isNarrow ? 50 : isMobile ? 64 : 120;
    const padRight = isMobile ? 16 : this.panelOffsetRight + 24;
    const padTop = isNarrow ? 204 : isMobile ? 162 : 88;
    const padBottom = isMobile ? 132 : 126;

    return {
      width: rect.width,
      height: rect.height,
      usableW: Math.max(180, rect.width - padLeft - padRight),
      usableH: Math.max(180, rect.height - padTop - padBottom),
      centerX: padLeft + Math.max(180, rect.width - padLeft - padRight) / 2,
      centerY: padTop + Math.max(180, rect.height - padTop - padBottom) / 2
    };
  }

  animateCameraTo(target, duration = 420) {
    this._cancelWheelZoom();
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }

    if (duration <= 0) {
      this.camera = { ...target };
      this._applyTransform();
      return;
    }

    const start = { ...this.camera };
    const t0 = performance.now();

    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      this.camera.x = start.x + (target.x - start.x) * ease;
      this.camera.y = start.y + (target.y - start.y) * ease;
      this.camera.k = start.k + (target.k - start.k) * ease;
      this._applyTransform();
      if (p < 1) {
        this.animFrame = requestAnimationFrame(step);
      } else {
        this.animFrame = null;
      }
    };
    this.animFrame = requestAnimationFrame(step);
  }

  fitBounds(bounds, animate = true) {
    const [x1, y1] = this.project([bounds.minLng, bounds.maxLat]);
    const [x2, y2] = this.project([bounds.maxLng, bounds.minLat]);
    const bw = Math.max(40, Math.abs(x2 - x1));
    const bh = Math.max(40, Math.abs(y2 - y1));
    const vp = this._getUsableViewport();

    const k = Math.max(this.minScale, Math.min(this.maxScale, Math.min(vp.usableW / bw, vp.usableH / bh) * 0.94));
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const x = vp.centerX - midX * k;
    const y = vp.centerY - midY * k;

    this.animateCameraTo({ x, y, k }, animate ? 440 : 0);
  }

  fitCoordsList(coordsList, paddingDeg = 0.8, animate = true) {
    if (!Array.isArray(coordsList) || coordsList.length === 0) return;
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    coordsList.forEach(([lng, lat]) => {
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    });
    this.fitBounds(
      {
        minLng: minLng - paddingDeg,
        maxLng: maxLng + paddingDeg,
        minLat: minLat - paddingDeg,
        maxLat: maxLat + paddingDeg
      },
      animate
    );
  }

  flyToPoint(coords, targetScale = 2.6, animate = true) {
    if (!Array.isArray(coords) || coords.length < 2) return;
    const [px, py] = this.project(coords);
    const vp = this._getUsableViewport();
    const k = Math.max(this.camera.k, Math.min(this.maxScale, targetScale));
    const x = vp.centerX - px * k;
    const y = vp.centerY - py * k;
    this.animateCameraTo({ x, y, k }, animate ? 440 : 0);
  }

  zoomBy(factor, pivotX = null, pivotY = null) {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
    const vp = this._getUsableViewport();
    this.wheelPivotX = pivotX ?? vp.centerX;
    this.wheelPivotY = pivotY ?? vp.centerY;
    const baseK = this.wheelTargetK ?? this.camera.k;
    this.wheelTargetK = Math.max(this.minScale, Math.min(this.maxScale, baseK * factor));
    this._startWheelLoop();
  }

  /* ========================================================================
     TƯƠNG TÁC KÉO THẢ, CUỘN CHUỘT LIÊN TỤC, DOUBLE-CLICK & PINCH-TO-ZOOM
     ======================================================================== */

  _bindInteractions() {
    this.viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this._cancelWheelZoom();
      if (this.animFrame) {
        cancelAnimationFrame(this.animFrame);
        this.animFrame = null;
      }

      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        this.dragging = false;
        this.viewport.classList.remove('is-dragging');
        const pts = Array.from(this.activePointers.values());
        this.pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        return;
      }

      this.dragging = true;
      this.dragMoved = false;
      this.dragStart = {
        x: e.clientX,
        y: e.clientY,
        camX: this.camera.x,
        camY: this.camera.y
      };
      this.viewport.classList.add('is-dragging');
    });

    this.viewport.addEventListener('pointermove', (e) => {
      const rect = this.viewport.getBoundingClientRect();
      this._updateCursorCoords(e.clientX - rect.left, e.clientY - rect.top);

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Chụm 2 ngón phóng to/thu nhỏ trên cảm ứng
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchLastDist && this.pinchLastDist > 8 && dist > 8) {
          const factor = dist / this.pinchLastDist;
          const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
          const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
          const nextK = Math.max(this.minScale, Math.min(this.maxScale, this.camera.k * factor));
          const ratio = nextK / this.camera.k;
          this.camera.x = midX - (midX - this.camera.x) * ratio;
          this.camera.y = midY - (midY - this.camera.y) * ratio;
          this.camera.k = nextK;
          this._applyTransform();
        }
        this.pinchLastDist = dist;
        return;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.dragging || this.activePointers.size >= 2) return;
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
      this.camera.x = this.dragStart.camX + dx;
      this.camera.y = this.dragStart.camY + dy;
      this._applyTransform();
    });

    const releasePointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.pinchLastDist = null;
      }
      if (this.dragging && this.activePointers.size === 0) {
        this.dragging = false;
        this.viewport.classList.remove('is-dragging');
      }
    };
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);

    // Cuộn chuột / Trackpad liên tục (Continuous Target-Scale Integrator)
    this.viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.animFrame) {
        cancelAnimationFrame(this.animFrame);
        this.animFrame = null;
      }

      let normDelta = e.deltaY;
      if (e.deltaMode === 1) normDelta *= 32;
      else if (e.deltaMode === 2) normDelta *= 320;
      normDelta = Math.max(-240, Math.min(240, normDelta));
      if (normDelta === 0) return;

      const rect = this.viewport.getBoundingClientRect();
      this.wheelPivotX = e.clientX - rect.left;
      this.wheelPivotY = e.clientY - rect.top;

      const baseK = this.wheelTargetK ?? this.camera.k;
      const factor = Math.exp(-normDelta * 0.0020);
      this.wheelTargetK = Math.max(this.minScale, Math.min(this.maxScale, baseK * factor));
      this._startWheelLoop();
    }, { passive: false });

    // Nhấp đúp nền bản đồ để phóng to mượt quanh vị trí con trỏ
    this.viewport.addEventListener('dblclick', (e) => {
      if (e.target.closest('.place-marker, .campaign-stop-node, .archipelago-frame, .archipelago-title')) return;
      const rect = this.viewport.getBoundingClientRect();
      this.zoomBy(1.55, e.clientX - rect.left, e.clientY - rect.top);
    });
  }

  /* ========================================================================
     TOOLTIP
     ======================================================================== */

  _showTooltip(event, html) {
    if (!this.tooltip) return;
    this.tooltip.innerHTML = html;
    this.tooltip.hidden = false;
    this._moveTooltip(event);
  }

  _moveTooltip(event) {
    if (!this.tooltip || this.tooltip.hidden) return;
    const pad = 14;
    const tw = this.tooltip.offsetWidth || 180;
    const th = this.tooltip.offsetHeight || 48;
    let left = event.clientX + pad;
    let top = event.clientY + pad;
    if (left + tw > window.innerWidth - 12) left = event.clientX - tw - pad;
    if (top + th > window.innerHeight - 48) top = event.clientY - th - pad;
    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
  }

  _hideTooltip() {
    if (this.tooltip) this.tooltip.hidden = true;
  }
}
