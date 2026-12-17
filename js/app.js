/**
 * js/app.js
 * Bộ điều phối chính của ứng dụng "Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam"
 */

import { AtlasMapRenderer, REGION_PRESETS } from './map-renderer.js';
import {
  escapeHtml,
  compactPeriodLabel,
  PLACE_TYPE_LABELS,
  renderLegend,
  renderEraPanel,
  renderProvinceDetailPanel,
  renderCampaignListPanel,
  renderCampaignDetailPanel,
  renderPlaceDirectoryPanel,
  renderPlaceDetailPanel
} from './panels.js';
import { LegalAndCommunityController } from './contribute.js';

const TL_PLAY_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><polygon points="4.5,3 13,8 4.5,13" fill="currentColor"/></svg>';
const TL_PAUSE_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" rx="0.8" fill="currentColor"/><rect x="9.2" y="3" width="2.8" height="10" rx="0.8" fill="currentColor"/></svg>';

function normalizeVi(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

async function fetchJsonSafe(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Không thể tải ${path} (HTTP ${res.status})`);
  }
  return res.json();
}

class DaiVietSuDoApp {
  constructor() {
    this.data = {
      geo: null,
      eras: [],
      places: [],
      campaigns: [],
      legal: null,
      provinces: null,
      provincesGeo: null
    };

    this.state = {
      mode: 'eras', // 'eras' | 'campaigns' | 'places'
      eraIndex: 0,
      selectedPlaceId: null,
      placeFilter: 'all',
      selectedCampaignId: null,
      campaignStopIndex: 0,
      adminLayerMode: 'off', // 'off' | 'pre63' | 'post34'
      provincesOverlayEnabled: false,
      selectedProvince: null, // { id, mode } | null
      provinceFilter: 'all', // 'all' | 'merged' | 'unchanged'
      isTimelinePlaying: false,
      isCampaignPlaying: false,
      panelCollapsed: window.innerWidth <= 860,
      activeRegion: 'overview'
    };

    this.timelineRafId = null;
    this.timelineLastTs = 0;
    this.timelineProgress = 0;
    this.eraSegmentMs = 3300;
    this.isScrubbingTimeline = false;
    this.campaignTimer = null;
    this.toastTimer = null;

    this.timelineDockEl = document.getElementById('timeline-dock');

    this.panelContentEl = document.getElementById('panel-content');
    this.inspectorPanelEl = document.getElementById('inspector-panel');
    this.statusOverlayEl = document.getElementById('map-status-overlay');
    this.statusTextEl = document.getElementById('map-status-text');

    this.renderer = new AtlasMapRenderer(
      document.getElementById('atlas-svg'),
      document.getElementById('map-viewport'),
      document.getElementById('map-tooltip'),
      {
        onPlaceClick: (place) => this.selectPlace(place.id, true),
        onStopClick: (stopIdx) => this.setCampaignStop(stopIdx, true),
        onIslandClick: (key) => this._handleIslandClick(key),
        onProvinceClick: (provId, provMode) => this.selectProvince(provId, provMode, true),
        onPolityClick: () => {
          if (this.state.mode !== 'eras') {
            this.setMode('eras');
          }
          this.setPanelCollapsed(false);
        }
      }
    );

    this.legalCtrl = new LegalAndCommunityController((msg) => this.showToast(msg));
  }

  async init() {
    this._bindGlobalControls();
    this._bindSearch();
    this._bindKeyboardShortcuts();

    try {
      const [geo, erasDoc, placesDoc, campaignsDoc, legalDoc, provincesDoc, provinces34GeoDoc, reference] = await Promise.all([
        fetchJsonSafe('data/vietnam-geo.json'),
        fetchJsonSafe('data/eras.json'),
        fetchJsonSafe('data/places.json'),
        fetchJsonSafe('data/campaigns.json'),
        fetchJsonSafe('data/legal.json'),
        fetchJsonSafe('data/provinces.json'),
        fetchJsonSafe('data/provinces-34-mae.json').catch(() => null),
        fetchJsonSafe('data/provinces-63-reference.json').catch(() => null)
      ]);

      this.data.geo = geo;
      this.data.eras = Array.isArray(erasDoc.eras) ? erasDoc.eras : [];
      this.data.places = Array.isArray(placesDoc.places) ? placesDoc.places : [];
      this.data.campaigns = Array.isArray(campaignsDoc.campaigns) ? campaignsDoc.campaigns : [];
      this.data.legal = legalDoc;
      this.data.provinces = provincesDoc;
      if (provinces34GeoDoc && reference?.pre63?.length === 63 && reference.dividers) {
        provinces34GeoDoc.pre63 = reference.pre63;
        provinces34GeoDoc.dividers = reference.dividers;
        provinces34GeoDoc.neutral = reference.neutral;
      }
      this.data.provincesGeo = provinces34GeoDoc;
      this.data.mapAttribution = provinces34GeoDoc?.meta?.attribution || geo?.meta?.attribution || null;

      this.legalCtrl.setLegalData(legalDoc);
      this.legalCtrl.setMapAttribution(this.data.mapAttribution);
      this.renderer.setGeoData(geo);
      this.renderer.setProvincesData(provinces34GeoDoc, provincesDoc);
      this._buildTimeline();

      // Khôi phục trạng thái từ Deep Link (?era=, ?place=, ?campaign=, ?province=)
      this._applyDeepLinkFromUrl();

      this.statusOverlayEl.classList.add('is-hidden');
    } catch (err) {
      console.error('[Đại Việt Sử Đồ] Lỗi tải dữ liệu:', err);
      this.statusTextEl.innerHTML = `
        <strong>Không thể tải dữ liệu bản đồ cục bộ</strong><br/>
        <span style="font-size:12.5px;color:#5C5145">
          ${escapeHtml(err.message)}<br/>
          Vui lòng mở dự án qua máy chủ HTTP cục bộ (ví dụ: <code>python -m http.server 8000</code>).
        </span>
      `;
    }
  }

  /* ========================================================================
     DEEP LINKING (?era=...&place=...&campaign=...)
     ======================================================================== */

  _applyDeepLinkFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const eraId = params.get('era');
    const placeId = params.get('place');
    const campaignId = params.get('campaign');
    const provinceId = params.get('province');

    if (eraId) {
      const idx = this.data.eras.findIndex((e) => e.id === eraId);
      if (idx >= 0) this.state.eraIndex = idx;
    }

    if (provinceId && this.data.provinces) {
      const preMatch = this.data.provinces.preMerger63.some((p) => p.id === provinceId);
      const postMatch = !(preMatch && eraId === 'vn-1975-2025') &&
        this.data.provinces.postMerger34.some((p) => p.id === provinceId);
      if (postMatch || preMatch) {
        const targetEraId = postMatch ? 'vn-2025-nay' : 'vn-1975-2025';
        const targetEraIdx = this.data.eras.findIndex((e) => e.id === targetEraId);
        if (targetEraIdx >= 0) this.state.eraIndex = targetEraIdx;
        this.setEraIndex(this.state.eraIndex, false);
        this.selectProvince(provinceId, postMatch ? 'post34' : 'pre63', true);
        return;
      }
    }

    if (campaignId && this.data.campaigns.some((c) => c.id === campaignId)) {
      this.setEraIndex(this.state.eraIndex, false);
      this.selectCampaign(campaignId, true, false);
      return;
    }

    if (placeId && this.data.places.some((p) => p.id === placeId)) {
      this.setEraIndex(this.state.eraIndex, false);
      this.selectPlace(placeId, true, false);
      return;
    }

    // Mặc định hiển thị giai đoạn đầu tiên (hoặc giai đoạn theo ?era=)
    this.setEraIndex(this.state.eraIndex, false);
    this.renderCurrentMode();
    const eventId = params.get('event');
    if (eventId) this._focusEvent(eventId);
    if (this.state.panelCollapsed) this.setPanelCollapsed(true);
  }

  _focusEvent(id) {
    const events = this.data.eras[this.state.eraIndex].keyEvents || [];
    const index = events.findIndex((ev) => ev.id === id);
    const target = this.panelContentEl.querySelectorAll('.event-item')[index];
    if (!target) return;
    this.state.eventId = id;
    this.setPanelCollapsed(false);
    target.classList.add('is-current-event');
    target.scrollIntoView({ block: 'center' });
    this._syncUrl();
  }

  _syncUrl() {
    const params = new URLSearchParams();
    const currentEra = this.data.eras[this.state.eraIndex];
    if (currentEra) params.set('era', currentEra.id);
    if (this.state.mode === 'places' && this.state.selectedPlaceId) {
      params.set('place', this.state.selectedPlaceId);
    } else if (this.state.mode === 'campaigns' && this.state.selectedCampaignId) {
      params.set('campaign', this.state.selectedCampaignId);
    } else if (this.state.mode === 'eras' && this.state.selectedProvince?.id) {
      params.set('province', this.state.selectedProvince.id);
    } else if (this.state.mode === 'eras' && this.state.eventId) {
      params.set('event', this.state.eventId);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }

  async copyCurrentLink() {
    this._syncUrl();
    try {
      await navigator.clipboard.writeText(window.location.href);
      this.showToast('Đã sao chép liên kết chia sẻ.');
    } catch {
      window.prompt('Trình duyệt chưa cho phép sao chép tự động. Hãy sao chép liên kết dưới đây.', window.location.href);
    }
  }

  /* ========================================================================
     QUẢN LÝ CHẾ ĐỘ (3 MẢNG) & BẢNG CHI TIẾT
     ======================================================================== */

  setMode(mode) {
    this.stopCampaignPlay();
    this.state.mode = mode;

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.getAttribute('data-mode') === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (mode !== 'campaigns') {
      this.renderer.renderCampaign(null);
    }

    this.setPanelCollapsed(false);
    this.renderCurrentMode();
    this._syncUrl();
  }

  renderCurrentMode() {
    const handlers = {
      onShare: () => this.copyCurrentLink(),
      onOpenContribute: (prefill) => this.legalCtrl.openContribute(prefill),
      onSelectCampaign: (id) => this.selectCampaign(id, true),
      onBackToCampaignList: () => {
        this.stopCampaignPlay();
        this.state.selectedCampaignId = null;
        this.renderer.renderCampaign(null);
        this.renderCurrentMode();
        this._syncUrl();
      },
      onFitCampaign: () => this._fitActiveCampaign(),
      onStepChange: (idx) => this.setCampaignStop(idx, true),
      onToggleCampaignPlay: () => this.toggleCampaignPlay(),
      onFilterChange: (filterId) => {
        this.state.placeFilter = filterId;
        this.renderCurrentMode();
      },
      onSelectPlace: (id) => this.selectPlace(id, true),
      onBackToPlaceList: () => {
        this.state.selectedPlaceId = null;
        this.renderer.renderPlaces(this.data.places, null);
        this.renderCurrentMode();
        this._syncUrl();
      },
      onZoomPlace: (place) => {
        if (place?.coords) this.renderer.flyToPoint(place.coords, 3.0, true);
      },
      onAdminModeChange: (mode) => this.setAdminLayerMode(mode),
      onProvinceFilterChange: (filterId) => {
        this.state.provinceFilter = filterId;
        this.renderCurrentMode();
      },
      onSelectProvince: (id, mode) => this.selectProvince(id, mode, true),
      onBackFromProvince: () => {
        this.state.selectedProvince = null;
        this._syncProvincesOverlay();
        this.renderCurrentMode();
        this._syncUrl();
      },
      hasReference: Boolean(this.data.provincesGeo?.pre63),
      onZoomProvince: (provId, mode) => {
        if (window.innerWidth <= 860) this.setPanelCollapsed(true);
        this.state.provincesOverlayEnabled = true;
        this._syncProvincesOverlay();
        this._zoomToProvince(provId, mode);
      },
      onJumpToPost34: (postId) => this.jumpToMergedProvince(postId)
    };

    if (this.state.mode === 'eras') {
      if (this.state.selectedProvince && this.data.provinces) {
        renderProvinceDetailPanel(
          this.panelContentEl,
          this.state.selectedProvince,
          this.data.provinces,
          handlers,
          this.data.mapAttribution
        );
      } else {
        const era = this.data.eras[this.state.eraIndex];
        const adminCtx = this.data.provinces && this.state.adminLayerMode !== 'off'
          ? {
              mode: this.state.adminLayerMode,
              hasReference: handlers.hasReference,
              filter: this.state.provinceFilter,
              provincesData: this.data.provinces,
              mapAttribution: this.data.mapAttribution
            }
          : null;
        renderEraPanel(this.panelContentEl, era, handlers, adminCtx);
      }
    } else if (this.state.mode === 'campaigns') {
      const campaign = this.data.campaigns.find((c) => c.id === this.state.selectedCampaignId);
      if (campaign) {
        renderCampaignDetailPanel(
          this.panelContentEl,
          campaign,
          this.state.campaignStopIndex,
          this.state.isCampaignPlaying,
          handlers
        );
      } else {
        renderCampaignListPanel(this.panelContentEl, this.data.campaigns, handlers);
      }
    } else if (this.state.mode === 'places') {
      const place = this.data.places.find((p) => p.id === this.state.selectedPlaceId);
      if (place) {
        renderPlaceDetailPanel(this.panelContentEl, place, handlers);
      } else {
        renderPlaceDirectoryPanel(this.panelContentEl, this.data.places, this.state.placeFilter, handlers);
      }
    }

    this.panelContentEl.scrollTop = 0;
  }

  /* ========================================================================
     TIMELINE 13 GIAI ĐOẠN LỊCH SỬ
     ======================================================================== */

  _timelineShortLabel(era) {
    const map = {
      'van-lang-au-lac': 'Văn Lang',
      'bac-thuoc': 'Bắc thuộc',
      'ngo-dinh-tien-le': 'Ngô – Đinh – Lê',
      'trinh-nguyen': 'Trịnh – Nguyễn',
      'vn-1975-2025': '1975 – 6/2025',
      'vn-2025-nay': 'Tháng 7/2025'
    };
    return map[era.id] || era.shortName || era.name;
  }

  _buildTimeline() {
    const container = document.getElementById('timeline-nodes');
    container.style.setProperty('--era-count', String(this.data.eras.length || 12));

    const nodesHtml = this.data.eras.map((era, idx) => `
      <button type="button" class="timeline-node" role="tab" data-era-idx="${idx}" title="${escapeHtml(era.name)} (${escapeHtml(era.periodLabel)})">
        <span class="tl-dot"></span>
        <span class="tl-label">${escapeHtml(this._timelineShortLabel(era))}</span>
        <span class="tl-year">${escapeHtml(compactPeriodLabel(era))}</span>
      </button>
    `).join('');

    container.innerHTML = `
      <div id="timeline-progress-line" class="timeline-progress-line" aria-hidden="true">
        <div id="timeline-progress-fill" class="timeline-progress-fill">
          <span id="timeline-playhead" class="timeline-playhead"></span>
        </div>
      </div>
      ${nodesHtml}
    `;

    container.querySelectorAll('[data-era-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.stopTimelinePlay();
        this.setEraIndex(Number(btn.getAttribute('data-era-idx')), true, true);
      });
    });

    this._bindTimelineScrubbing();
  }

  _bindTimelineScrubbing() {
    const lineEl = document.getElementById('timeline-progress-line');
    if (!lineEl) return;

    const scrubAtClientX = (clientX) => {
      const rect = lineEl.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const maxIdx = Math.max(1, this.data.eras.length - 1);
      this.timelineProgress = ratio * maxIdx;
      this._renderTimelineProgress();

      const targetEra = Math.round(this.timelineProgress);
      if (targetEra !== this.state.eraIndex) {
        this.setEraIndex(targetEra, false, false);
      }
    };

    lineEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      this.stopTimelinePlay();
      if (this.state.mode !== 'eras') this.setMode('eras');
      this.isScrubbingTimeline = true;
      this.timelineDockEl?.classList.add('is-scrubbing');
      lineEl.setPointerCapture?.(e.pointerId);
      scrubAtClientX(e.clientX);
    });

    lineEl.addEventListener('pointermove', (e) => {
      if (!this.isScrubbingTimeline) return;
      scrubAtClientX(e.clientX);
    });

    const endScrub = (e) => {
      if (!this.isScrubbingTimeline) return;
      this.isScrubbingTimeline = false;
      this.timelineDockEl?.classList.remove('is-scrubbing');
      if (lineEl.hasPointerCapture?.(e.pointerId)) {
        lineEl.releasePointerCapture(e.pointerId);
      }
      this._renderTimelineProgress();
    };
    lineEl.addEventListener('pointerup', endScrub);
    lineEl.addEventListener('pointercancel', endScrub);
  }

  _renderTimelineProgress() {
    const maxIdx = Math.max(1, this.data.eras.length - 1);
    const clamped = Math.max(0, Math.min(maxIdx, this.timelineProgress));
    const pct = (clamped / maxIdx) * 100;

    const fillEl = document.getElementById('timeline-progress-fill');
    if (fillEl) {
      fillEl.style.width = `${pct.toFixed(3)}%`;
    }

    const passedUpTo = Math.floor(clamped + 0.0001);
    const nodes = document.querySelectorAll('.timeline-node');
    nodes.forEach((n, i) => {
      n.classList.toggle('is-passed', i <= passedUpTo);
      n.classList.toggle('is-active', i === this.state.eraIndex);
      n.setAttribute('aria-selected', String(i === this.state.eraIndex));
    });

    const hasMidProgress = Math.abs(clamped - Math.round(clamped)) > 0.015;
    this.timelineDockEl?.classList.toggle('has-mid-progress', hasMidProgress);
  }

  setEraIndex(idx, switchToEraTab = false, syncProgress = true) {
    if (!this.data.eras.length) return;
    const bounded = Math.max(0, Math.min(this.data.eras.length - 1, idx));
    this.state.eraIndex = bounded;
    this.state.eventId = null;

    if (syncProgress) {
      this.timelineProgress = bounded;
    }

    const era = this.data.eras[bounded];
    this.renderer.renderEra(era);
    this.renderer.renderPlaces(this.data.places, this.state.selectedPlaceId);
    renderLegend(era, this.renderer.layerVisibility.ghost);

    // Địa giới tham khảo chỉ minh họa cuối giai đoạn trước sắp xếp.
    this.state.selectedProvince = null;
    this.state.adminLayerMode = era.adminLayerMode || 'off';
    this.state.provincesOverlayEnabled = Boolean(this.data.provincesGeo?.[this.state.adminLayerMode]);
    this._syncProvincesOverlay();

    this._renderTimelineProgress();

    const activeNode = document.querySelector(`.timeline-node[data-era-idx="${bounded}"]`);
    if (activeNode) {
      activeNode.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    if (switchToEraTab && this.state.mode !== 'eras') {
      this.setMode('eras');
    } else if (this.state.mode === 'eras') {
      this.renderCurrentMode();
    }
    this._syncUrl();
  }

  toggleTimelinePlay() {
    if (this.state.isTimelinePlaying) {
      this.stopTimelinePlay();
      return;
    }
    if (!this.data.eras.length) return;

    this.stopCampaignPlay();
    if (this.state.mode !== 'eras') {
      this.setMode('eras');
    }

    const maxIdx = Math.max(1, this.data.eras.length - 1);
    if (this.timelineProgress >= maxIdx - 0.001) {
      this.timelineProgress = 0;
      this.setEraIndex(0, false, false);
    }

    this.state.isTimelinePlaying = true;
    this.timelineDockEl?.classList.add('is-playing');
    const iconEl = document.getElementById('play-icon');
    if (iconEl) iconEl.innerHTML = TL_PAUSE_SVG;

    this.timelineLastTs = performance.now();
    const tick = (now) => {
      if (!this.state.isTimelinePlaying) {
        this.timelineRafId = null;
        return;
      }

      const dt = Math.min(64, Math.max(0, now - this.timelineLastTs));
      this.timelineLastTs = now;

      this.timelineProgress = Math.min(maxIdx, this.timelineProgress + dt / this.eraSegmentMs);
      this._renderTimelineProgress();

      // Ngay khi vạch đỏ chạm tâm chấm mốc kế tiếp -> cập nhật bản đồ & sử liệu giai đoạn đó
      const reachedEra = Math.floor(this.timelineProgress + 0.0001);
      if (reachedEra !== this.state.eraIndex) {
        this.setEraIndex(reachedEra, false, false);
      }

      if (this.timelineProgress >= maxIdx) {
        this.timelineProgress = maxIdx;
        this._renderTimelineProgress();
        this.stopTimelinePlay();
      } else {
        this.timelineRafId = requestAnimationFrame(tick);
      }
    };

    this.timelineRafId = requestAnimationFrame(tick);
  }

  stopTimelinePlay() {
    this.state.isTimelinePlaying = false;
    if (this.timelineRafId) {
      cancelAnimationFrame(this.timelineRafId);
      this.timelineRafId = null;
    }
    this.timelineDockEl?.classList.remove('is-playing');
    const icon = document.getElementById('play-icon');
    if (icon) icon.innerHTML = TL_PLAY_SVG;
    this._renderTimelineProgress();
  }

  /* ========================================================================
     CHIẾN DỊCH GIỮ NƯỚC & HÀNH QUÂN TỪNG CHẶNG
     ======================================================================== */

  selectCampaign(campaignId, zoomToRoute = true, animate = true) {
    const campaign = this.data.campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    this.stopTimelinePlay();
    this.stopCampaignPlay();
    this.state.mode = 'campaigns';
    this.state.selectedCampaignId = campaign.id;
    this.state.campaignStopIndex = 0;

    // Đồng bộ nền lãnh thổ về đúng triều đại của chiến dịch nếu có eraId
    if (campaign.eraId) {
      const eraIdx = this.data.eras.findIndex((e) => e.id === campaign.eraId);
      if (eraIdx >= 0) this.setEraIndex(eraIdx, false);
    }

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.getAttribute('data-mode') === 'campaigns';
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    this.setPanelCollapsed(false);
    this._clearRegionHighlight();
    this.renderer.renderCampaign(campaign, 0);
    if (zoomToRoute) this._fitActiveCampaign(animate);

    this.renderCurrentMode();
    this._syncUrl();
  }

  _fitActiveCampaign(animate = true) {
    const campaign = this.data.campaigns.find((c) => c.id === this.state.selectedCampaignId);
    if (!campaign || !Array.isArray(campaign.stops)) return;
    const coords = campaign.stops.map((s) => s.coords).filter(Boolean);
    this.renderer.fitCoordsList(coords, 1.4, animate);
  }

  setCampaignStop(stopIdx, panToStop = false) {
    const campaign = this.data.campaigns.find((c) => c.id === this.state.selectedCampaignId);
    if (!campaign || !Array.isArray(campaign.stops)) return;
    const bounded = Math.max(0, Math.min(campaign.stops.length - 1, stopIdx));
    this.state.campaignStopIndex = bounded;

    this.renderer.renderCampaign(campaign, bounded);
    if (panToStop && campaign.stops[bounded]?.coords) {
      this.renderer.flyToPoint(campaign.stops[bounded].coords, Math.max(2.2, this.renderer.camera.k), true);
    }
    this.renderCurrentMode();
  }

  toggleCampaignPlay() {
    if (this.state.isCampaignPlaying) {
      this.stopCampaignPlay();
      this.renderCurrentMode();
      return;
    }

    const campaign = this.data.campaigns.find((c) => c.id === this.state.selectedCampaignId);
    if (!campaign || !campaign.stops?.length) return;

    this.stopTimelinePlay();
    this.state.isCampaignPlaying = true;
    if (this.state.campaignStopIndex >= campaign.stops.length - 1) {
      this.setCampaignStop(0, true);
    } else {
      this.renderCurrentMode();
    }

    this.campaignTimer = setInterval(() => {
      if (this.state.campaignStopIndex < campaign.stops.length - 1) {
        this.setCampaignStop(this.state.campaignStopIndex + 1, true);
      } else {
        this.stopCampaignPlay();
        this.renderCurrentMode();
      }
    }, 2400);
  }

  stopCampaignPlay() {
    this.state.isCampaignPlaying = false;
    if (this.campaignTimer) {
      clearInterval(this.campaignTimer);
      this.campaignTimer = null;
    }
  }

  /* ========================================================================
     ĐỊA GIỚI HÀNH CHÍNH 63 ↔ 34 TỈNH/THÀNH (NGHỊ QUYẾT 202/2025/QH15)
     ======================================================================== */

  _syncProvincesOverlay() {
    const { adminLayerMode, provincesOverlayEnabled, selectedProvince } = this.state;
    const layer = adminLayerMode === 'pre63' ? 'pre63' : 'post34';
    const available = Boolean(this.data.provincesGeo?.[layer]);
    const mode = provincesOverlayEnabled && available ? layer : 'off';
    const toggle = document.getElementById('toggle-provinces');
    toggle.checked = mode !== 'off';
    toggle.disabled = !available;
    toggle.nextElementSibling.textContent = layer === 'pre63'
      ? '63 tỉnh trước sắp xếp · minh họa' : '34 tỉnh, thành từ 7/2025';
    const compare = document.getElementById('toggle-provinces-ghost');
    compare.disabled = mode !== 'post34' || !this.data.provincesGeo?.dividers;
    const showOldGhost = !compare.disabled && compare.checked;
    const referenceVisible = mode === 'pre63' || showOldGhost;
    document.getElementById('reference-note').hidden = !referenceVisible;
    document.getElementById('reference-mobile').hidden = !referenceVisible;
    this.renderer.renderProvinces({
      mode, showOldGhost,
      selectedId: selectedProvince?.mode === mode ? selectedProvince.id : null
    });
  }

  _zoomToProvince(provId, provMode) {
    const feat = this.data.provincesGeo?.[provMode]?.find((p) => p.id === provId);
    if (feat) {
      this._clearRegionHighlight();
      this.renderer.fitProvinceGeometry(feat, true);
    }
  }

  setAdminLayerMode(mode) {
    const idx = this.data.eras.findIndex((era) => era.adminLayerMode === mode);
    if (idx < 0) return;
    this.stopTimelinePlay();
    this.setEraIndex(idx, true);
  }

  selectProvince(provId, provMode, zoomTo = false) {
    if (!this.data.provinces) return;
    this.stopTimelinePlay();
    this.stopCampaignPlay();
    this.renderer.renderCampaign(null);

    if (this.state.adminLayerMode !== provMode) this.setAdminLayerMode(provMode);
    this.state.mode = 'eras';
    this.state.adminLayerMode = provMode === 'pre63' ? 'pre63' : 'post34';
    this.state.eventId = null;
    this.state.selectedProvince = { id: provId, mode: this.state.adminLayerMode };

    this.state.provincesOverlayEnabled = Boolean(this.data.provincesGeo?.[provMode]);
    this._syncProvincesOverlay();

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.getAttribute('data-mode') === 'eras';
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    this.setPanelCollapsed(false);
    if (zoomTo) this._zoomToProvince(provId, provMode);

    this.renderCurrentMode();
    this._syncUrl();
  }

  jumpToMergedProvince(postId) {
    if (this.state.adminLayerMode === 'pre63' && this.state.selectedProvince) {
      document.getElementById('toggle-provinces-ghost').checked = Boolean(this.data.provincesGeo?.dividers?.[postId]);
    }
    const idx2025 = this.data.eras.findIndex((e) => e.id === 'vn-2025-nay');
    if (idx2025 >= 0 && this.state.eraIndex !== idx2025) {
      this.stopTimelinePlay();
      this.setEraIndex(idx2025, false, true);
    }
    this.selectProvince(postId, 'post34', true);
  }

  /* ========================================================================
     KHẢO CỨU ĐỊA DANH CỔ – KIM
     ======================================================================== */

  selectPlace(placeId, zoomToPlace = true, animate = true) {
    const place = this.data.places.find((p) => p.id === placeId);
    if (!place) return;

    this.stopCampaignPlay();
    this.state.mode = 'places';
    this.state.selectedPlaceId = place.id;
    this.renderer.renderCampaign(null);

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.getAttribute('data-mode') === 'places';
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    this.setPanelCollapsed(false);
    this._clearRegionHighlight();
    this.renderer.renderPlaces(this.data.places, place.id);
    if (zoomToPlace && place.coords) {
      const scale = place.type === 'island' ? 2.2 : 2.8;
      this.renderer.flyToPoint(place.coords, scale, animate);
    }

    this.renderCurrentMode();
    this._syncUrl();
  }

  _handleIslandClick(key) {
    const normKey = normalizeVi(key);
    const match = this.data.places.find((p) => {
      const pid = normalizeVi(p.id);
      const pname = normalizeVi(p.modernName);
      if (normKey.includes('hoang')) return pid.includes('hoang') || pname.includes('hoang sa');
      if (normKey.includes('truong')) return pid.includes('truong') || pname.includes('truong sa');
      return pid === normKey || pname.includes(normKey);
    });
    if (match) {
      this.selectPlace(match.id, true);
    } else {
      this.jumpToRegion('islands');
    }
  }

  /* ========================================================================
     ĐIỀU KHIỂN VÙNG MIỀN, ZOOM, LỚP BẢN ĐỒ & PANEL
     ======================================================================== */

  _clearRegionHighlight() {
    this.state.activeRegion = null;
    document.querySelectorAll('.region-pill').forEach((btn) => {
      btn.classList.remove('is-active');
    });
  }

  jumpToRegion(regionId) {
    const preset = REGION_PRESETS[regionId];
    if (!preset) return;
    this.state.activeRegion = regionId;
    document.querySelectorAll('.region-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-region') === regionId);
    });
    this.renderer.fitBounds(preset, true);
  }

  setPanelCollapsed(collapsed) {
    this.state.panelCollapsed = Boolean(collapsed);
    this.inspectorPanelEl.classList.toggle('is-collapsed', this.state.panelCollapsed);
    document.getElementById('map-telemetry')?.classList.toggle('is-panel-collapsed', this.state.panelCollapsed);
    document.getElementById('btn-toggle-panel')?.setAttribute('aria-expanded', String(!this.state.panelCollapsed));
    this.renderer.setPanelOffset(this.state.panelCollapsed ? 24 : 400);
  }

  _bindGlobalControls() {
    document.getElementById('btn-copy-map').addEventListener('click', () => this.copyCurrentLink());
    document.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => this.setMode(tab.getAttribute('data-mode')));
    });

    document.querySelectorAll('.region-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.jumpToRegion(btn.getAttribute('data-region')));
    });

    document.getElementById('btn-brand-reset')?.addEventListener('click', () => {
      this.jumpToRegion('overview');
    });

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.renderer.zoomBy(1.3));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.renderer.zoomBy(1 / 1.3));
    document.getElementById('btn-zoom-reset')?.addEventListener('click', () => this.jumpToRegion('overview'));

    document.getElementById('btn-toggle-panel')?.addEventListener('click', () => {
      this.setPanelCollapsed(!this.state.panelCollapsed);
    });

    // Nút bật/tắt popover lớp bản đồ
    const layersBtn = document.getElementById('btn-layers-toggle');
    const layersPop = document.getElementById('layers-popover');
    layersBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = layersPop.hidden;
      layersPop.hidden = !willOpen;
      layersBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!layersPop.hidden && !layersPop.contains(e.target) && !layersBtn.contains(e.target)) {
        layersPop.hidden = true;
        layersBtn.setAttribute('aria-expanded', 'false');
      }
    });

    const layerMap = [
      ['toggle-rivers', 'rivers'],
      ['toggle-modern-border', 'modernBorder'],
      ['toggle-place-labels', 'placeLabels'],
      ['toggle-ghost', 'ghost'],
      ['toggle-places', 'places']
    ];
    layerMap.forEach(([id, key]) => {
      document.getElementById(id)?.addEventListener('change', (e) => {
        this.renderer.setLayerVisibility(key, e.target.checked);
        if (key === 'ghost') {
          renderLegend(this.data.eras[this.state.eraIndex], e.target.checked);
        }
      });
    });

    document.getElementById('toggle-provinces')?.addEventListener('change', (e) => {
      this.state.provincesOverlayEnabled = Boolean(e.target.checked);
      this._syncProvincesOverlay();
    });

    document.getElementById('toggle-provinces-ghost').addEventListener('change', () => this._syncProvincesOverlay());

    // Điều khiển thanh thời gian
    document.getElementById('btn-era-prev')?.addEventListener('click', () => {
      this.stopTimelinePlay();
      this.setEraIndex(this.state.eraIndex - 1, true);
    });
    document.getElementById('btn-era-next')?.addEventListener('click', () => {
      this.stopTimelinePlay();
      this.setEraIndex(this.state.eraIndex + 1, true);
    });
    document.getElementById('btn-era-play')?.addEventListener('click', () => this.toggleTimelinePlay());

    window.addEventListener('resize', () => {
      if (this.data.geo && this.state.activeRegion && REGION_PRESETS[this.state.activeRegion]) {
        this.renderer.fitBounds(REGION_PRESETS[this.state.activeRegion], false);
      }
    });
  }

  /* ========================================================================
     TÌM KIẾM NHANH (CÓ DẤU & KHÔNG DẤU)
     ======================================================================== */

  _bindSearch() {
    const input = document.getElementById('global-search');
    const clearBtn = document.getElementById('btn-clear-search');
    const resultsBox = document.getElementById('search-results');

    const closeResults = () => {
      resultsBox.hidden = true;
    };

    const runSearch = (rawQuery) => {
      const q = normalizeVi(rawQuery);
      clearBtn.hidden = !rawQuery;
      if (!q) {
        closeResults();
        return;
      }

      const matchedPlaces = this.data.places.filter((p) => {
        const hay = [
          p.modernName,
          p.province,
          ...(p.ancientNames || []).map((a) => `${a.name} ${a.eraLabel || ''}`),
          ...(p.literature || []).map((l) => `${l.title} ${l.author || ''}`)
        ].join(' ');
        return normalizeVi(hay).includes(q);
      }).slice(0, 6);

      const matchedEras = this.data.eras.filter((e) => {
        const hay = [
          e.name,
          e.shortName,
          e.periodLabel,
          e.capital,
          ...(e.polities || []).map((p) => `${p.name} ${p.sovereigns || ''}`)
        ].join(' ');
        return normalizeVi(hay).includes(q);
      }).slice(0, 4);

      const matchedEvents = this.data.eras.flatMap((era) =>
        (era.keyEvents || []).map((event) => ({ era, event }))
      ).filter(({ event }) => normalizeVi(`${event.year} ${event.title}`).includes(q)).slice(0, 5);

      const matchedCampaigns = this.data.campaigns.filter((c) => {
        const hay = [c.name, c.yearLabel, c.leader, c.opponent, ...(c.stops || []).map((s) => s.name)].join(' ');
        return normalizeVi(hay).includes(q);
      }).slice(0, 4);

      const post34List = this.data.provinces?.postMerger34 || [];
      const pre63List = this.data.provinces?.preMerger63 || [];

      const matchedPostProvinces = post34List.filter((p) => {
        const hay = [p.name, p.shortName, p.adminCenter, ...(p.formerProvinceNames || [])].join(' ');
        return normalizeVi(hay).includes(q);
      }).slice(0, 5);

      const matchedPreProvinces = pre63List.filter((p) => {
        const hay = [p.name, p.mergedIntoName].join(' ');
        return normalizeVi(hay).includes(q) && !p.unchanged;
      }).slice(0, 5);

      let html = '';
      if (matchedPreProvinces.length || matchedPostProvinces.length) {
        html += `<div class="search-group-title">Tỉnh, Thành phố (63 ↔ 34 · NQ 202/2025/QH15)</div>`;
        html += matchedPreProvinces.map((p) => `
          <button type="button" class="search-item" data-search-type="pre-province" data-id="${escapeHtml(p.id)}">
            <span class="search-item-title">${escapeHtml(p.name)}</span>
            <span class="search-item-sub">Tỉnh cũ → Hợp nhất vào ${escapeHtml(p.mergedIntoName || '')}</span>
          </button>
        `).join('');
        html += matchedPostProvinces.map((p) => `
          <button type="button" class="search-item" data-search-type="post-province" data-id="${escapeHtml(p.id)}">
            <span class="search-item-title">${escapeHtml(p.name)}</span>
            <span class="search-item-sub">${p.status === 'merged' && p.formerProvinceNames?.length
              ? `Đơn vị mới từ 7/2025 · Gộp từ: ${escapeHtml(p.formerProvinceNames.join(', '))}`
              : `Giữ nguyên địa giới · Trung tâm: ${escapeHtml(p.adminCenter || '')}`}</span>
          </button>
        `).join('');
      }

      if (matchedPlaces.length) {
        html += `<div class="search-group-title">Địa danh Cổ – Kim</div>`;
        html += matchedPlaces.map((p) => {
          const ancient = (p.ancientNames || []).slice(0, 2).map((a) => a.name).join(' · ');
          return `
            <button type="button" class="search-item" data-search-type="place" data-id="${escapeHtml(p.id)}">
              <span class="search-item-title">${escapeHtml(p.modernName)}</span>
              <span class="search-item-sub">${escapeHtml(PLACE_TYPE_LABELS[p.type] || p.type)}${ancient ? ` · ${escapeHtml(ancient)}` : ''}</span>
            </button>
          `;
        }).join('');
      }

      if (matchedCampaigns.length) {
        html += `<div class="search-group-title">Chiến dịch Giữ nước</div>`;
        html += matchedCampaigns.map((c) => `
          <button type="button" class="search-item" data-search-type="campaign" data-id="${escapeHtml(c.id)}">
            <span class="search-item-title">${escapeHtml(c.name)}</span>
            <span class="search-item-sub">${escapeHtml(c.yearLabel)} · ${escapeHtml(c.leader)}</span>
          </button>
        `).join('');
      }

      if (matchedEvents.length) {
        html += '<div class="search-group-title">Sự kiện lịch sử</div>';
        html += matchedEvents.map(({ era, event }) => `
          <button type="button" class="search-item" data-search-type="event" data-id="${escapeHtml(era.id)}" data-event="${escapeHtml(event.id)}">
            <span class="search-item-title">${escapeHtml(event.title)}</span>
            <span class="search-item-sub">${escapeHtml(event.year)} · ${escapeHtml(era.shortName)}</span>
          </button>
        `).join('');
      }

      if (matchedEras.length) {
        html += `<div class="search-group-title">Giai đoạn &amp; Triều đại</div>`;
        html += matchedEras.map((e) => `
          <button type="button" class="search-item" data-search-type="era" data-id="${escapeHtml(e.id)}">
            <span class="search-item-title">${escapeHtml(e.name)}</span>
            <span class="search-item-sub">${escapeHtml(e.periodLabel)}${e.capital ? ` · Kinh đô: ${escapeHtml(e.capital)}` : ''}</span>
          </button>
        `).join('');
      }

      if (!html) {
        html = `<div class="search-empty">Không tìm thấy kết quả phù hợp cho "${escapeHtml(rawQuery)}".</div>`;
      }

      resultsBox.innerHTML = html;
      resultsBox.hidden = false;

      resultsBox.querySelectorAll('.search-item').forEach((item) => {
        item.addEventListener('click', () => {
          const type = item.getAttribute('data-search-type');
          const id = item.getAttribute('data-id');
          closeResults();
          if (type === 'place') {
            this.selectPlace(id, true);
          } else if (type === 'campaign') {
            this.selectCampaign(id, true);
          } else if (type === 'pre-province' || type === 'post-province') {
            this.selectProvince(id, type === 'pre-province' ? 'pre63' : 'post34', true);
          } else if (type === 'era' || type === 'event') {
            const idx = this.data.eras.findIndex((e) => e.id === id);
            if (idx >= 0) {
              this.stopTimelinePlay();
              this.setEraIndex(idx, true);
              if (type === 'event') this._focusEvent(item.dataset.event);
            }
          }
        });
      });
    };

    input.addEventListener('input', (e) => runSearch(e.target.value));
    input.addEventListener('focus', () => {
      if (input.value.trim()) runSearch(input.value);
    });
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.hidden = true;
      closeResults();
      input.focus();
    });
    document.addEventListener('click', (e) => {
      if (!resultsBox.hidden && !e.target.closest('.search-box')) {
        closeResults();
      }
    });
  }

  /* ========================================================================
     PHÍM TẮT (← / → / Space / /)
     ======================================================================== */

  _bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
        return;
      }

      if (inInput) return;
      if (!document.getElementById('modal-disclaimer').hidden || !document.getElementById('modal-contribute').hidden) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (this.state.mode === 'campaigns' && this.state.selectedCampaignId) {
          this.setCampaignStop(this.state.campaignStopIndex + 1, true);
        } else {
          this.stopTimelinePlay();
          this.setEraIndex(this.state.eraIndex + 1, true);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (this.state.mode === 'campaigns' && this.state.selectedCampaignId) {
          this.setCampaignStop(this.state.campaignStopIndex - 1, true);
        } else {
          this.stopTimelinePlay();
          this.setEraIndex(this.state.eraIndex - 1, true);
        }
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (this.state.mode === 'campaigns' && this.state.selectedCampaignId) {
          this.toggleCampaignPlay();
        } else {
          this.toggleTimelinePlay();
        }
      }
    });
  }

  showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new DaiVietSuDoApp();
  app.init();
});
