/**
 * js/panels.js
 * Render bảng chú giải (Legend) và bảng thông tin chi tiết bên phải (Inspector Panel)
 * cho cả 3 mảng: Triều đại & Nam Tiến, Chiến dịch Giữ nước, Địa danh Cổ – Kim.
 */

export const PLACE_TYPE_LABELS = {
  capital: 'Kinh đô',
  battlefield: 'Chiến trường',
  landmark: 'Di tích lịch sử',
  island: 'Hải đảo chủ quyền',
  port: 'Thương cảng cổ'
};

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ICON_EXTERNAL = '<svg class="inline-svg-icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5L7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PLAY = '<svg class="inline-svg-icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><polygon points="4.5,3 13,8 4.5,13" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg class="inline-svg-icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" rx="0.8" fill="currentColor"/><rect x="9.2" y="3" width="2.8" height="10" rx="0.8" fill="currentColor"/></svg>';
const ICON_BACK = '<svg class="inline-svg-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M10.5 3.5L6 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const viAreaFmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const viPopFmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export function formatAreaKm2(val) {
  if (val === null || val === undefined || val === '') return 'Đang cập nhật';
  if (typeof val === 'number' && Number.isFinite(val)) {
    return `${viAreaFmt.format(val)} km²`;
  }
  const num = Number(String(val).replace(/,/g, '.'));
  if (Number.isFinite(num) && !String(val).includes('km')) {
    return `${viAreaFmt.format(num)} km²`;
  }
  return String(val);
}

export function formatPopulation(val) {
  if (val === null || val === undefined || val === '') return 'Đang cập nhật';
  if (typeof val === 'number' && Number.isFinite(val)) {
    return `${viPopFmt.format(Math.round(val))} người`;
  }
  return String(val);
}

function formatProvinceType(type) {
  const t = String(type || '').toLowerCase();
  if (t.includes('thanh-pho') || t.includes('thành phố') || t === 'municipality' || t === 'city') {
    return 'Thành phố trực thuộc TW';
  }
  if (t === 'tinh' || t === 'tỉnh' || t === 'province') {
    return 'Tỉnh';
  }
  return type || 'Đơn vị cấp tỉnh';
}

function renderSourcesList(sources) {
  if (!Array.isArray(sources) || sources.length === 0) {
    return '<p class="event-desc">Đang cập nhật nguồn tư liệu kiểm chứng.</p>';
  }
  return `
    <ul class="sources-list">
      ${sources.map((src) => `
        <li class="source-item">
          <span class="source-item-title">${escapeHtml(src.title)}</span>
          ${src.detail ? `<span class="source-item-detail">${escapeHtml(src.detail)}</span>` : ''}
          ${src.url ? `<a class="source-item-link" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">Tra cứu nguồn ${ICON_EXTERNAL}</a>` : ''}
        </li>
      `).join('')}
    </ul>
  `;
}

export function compactPeriodLabel(era) {
  const full = String(era?.periodLabel || '');
  if (full.length <= 20) return full;
  // Rút gọn phần chú thích trong ngoặc cho nhãn nhỏ gọn trên thanh thời gian / chú giải
  const stripped = full.replace(/\s*\([^)]*\)/g, '').replace(/^Khoảng\s+/i, '').trim();
  return stripped.length <= 22 ? stripped : stripped.slice(0, 20) + '…';
}

export function renderLegend(era, showGhost) {
  const nameEl = document.getElementById('legend-era-name');
  const periodEl = document.getElementById('legend-era-period');
  const politiesEl = document.getElementById('legend-polities');
  const ghostItem = document.getElementById('legend-ghost-item');

  if (!era) return;
  nameEl.textContent = era.shortName || era.name;
  periodEl.textContent = compactPeriodLabel(era);
  periodEl.title = era.periodLabel || '';

  politiesEl.innerHTML = (era.polities || []).map((p) => `
    <div class="legend-polity-row">
      <span class="legend-swatch" style="background:${escapeHtml(p.color || '#A67C37')}"></span>
      <div>
        <span class="legend-polity-name">${escapeHtml(p.name)}</span>
        ${p.sovereigns ? `<span class="legend-polity-sub">${escapeHtml(p.sovereigns)}</span>` : ''}
      </div>
    </div>
  `).join('');

  ghostItem.hidden = !(showGhost && era.ghostFromGeoId);
}

/* ==========================================================================
   THÔNG TIN GIAI ĐOẠN LỊCH SỬ & NAM TIẾN
   ========================================================================== */

const pre63Note = 'Ranh cũ minh họa từ <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener noreferrer">geoBoundaries</a> năm 2020 trên nền 2025. Tên tỉnh theo thời điểm trước sắp xếp. Không dùng để xác định địa giới pháp lý.';

function renderAdminSwitcherSection(adminCtx) {
  if (!adminCtx || !adminCtx.provincesData) return '';
  const { mode, filter, provincesData, mapAttribution } = adminCtx;
  if (mode !== 'pre63' && mode !== 'post34') return '';

  const post34 = provincesData.postMerger34 || [];
  const pre63 = provincesData.preMerger63 || [];
  const mergedCount = post34.filter((p) => p.status === 'merged').length;
  const unchangedCount = post34.filter((p) => p.status === 'unchanged').length;

  let listHtml = '';
  if (mode === 'post34') {
    const filtered = filter === 'merged'
      ? post34.filter((p) => p.status === 'merged')
      : filter === 'unchanged'
        ? post34.filter((p) => p.status === 'unchanged')
        : post34;

    listHtml = `
      <div class="place-filter-bar" style="margin-bottom:8px">
        <button type="button" class="filter-pill${filter === 'all' ? ' is-active' : ''}" data-prov-filter="all">Tất cả (${post34.length})</button>
        <button type="button" class="filter-pill${filter === 'merged' ? ' is-active' : ''}" data-prov-filter="merged">Hợp nhất (${mergedCount})</button>
        <button type="button" class="filter-pill${filter === 'unchanged' ? ' is-active' : ''}" data-prov-filter="unchanged">Giữ nguyên (${unchangedCount})</button>
      </div>
      <div class="province-mini-list">
        ${filtered.map((p) => `
          <button type="button" class="province-row-btn" data-select-province="${escapeHtml(p.id)}" data-select-mode="post34">
            <div>
              <div class="province-row-name">${escapeHtml(p.name)}</div>
              <div class="province-row-sub">${p.status === 'merged' && p.formerProvinceNames?.length
                ? `Gộp từ: ${escapeHtml(p.formerProvinceNames.join(', '))}`
                : `Trung tâm: ${escapeHtml(p.adminCenter || p.shortName || '')}`}</div>
            </div>
            <span class="status-badge ${p.status === 'merged' ? 'status-badge-merged' : 'status-badge-unchanged'}">
              ${p.status === 'merged' ? 'Hợp nhất' : 'Giữ nguyên'}
            </span>
          </button>
        `).join('')}
      </div>
    `;
  } else {
    listHtml = `
      <div class="province-mini-list">
        ${pre63.map((p) => `
          <button type="button" class="province-row-btn" data-select-province="${escapeHtml(p.id)}" data-select-mode="pre63">
            <div>
              <div class="province-row-name">${escapeHtml(p.name)}</div>
              <div class="province-row-sub">${p.unchanged
                ? 'Giữ nguyên địa giới từ 01/7/2025'
                : `Từ 7/2025 → ${escapeHtml(p.mergedIntoName || '')}`}</div>
            </div>
            <span class="status-badge ${p.unchanged ? 'status-badge-unchanged' : 'status-badge-merged'}">
              ${p.unchanged ? 'Giữ nguyên' : 'Sáp nhập'}
            </span>
          </button>
        `).join('')}
      </div>
    `;
  }

  const attr = mapAttribution || null;
  const post34Note = attr && attr.sourceUrl
    ? `Hiển thị 34 đơn vị hành chính cấp tỉnh từ 01/7/2025 (nguồn bản đồ: <a href="${escapeHtml(attr.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attr.sourceTitle || 'Cục Đo đạc, Bản đồ & TTĐL VN')}</a>, giấy phép <a href="${escapeHtml(attr.licenseUrl || 'https://creativecommons.org/licenses/by/4.0/')}" target="_blank" rel="noopener noreferrer">${escapeHtml(attr.license || 'CC BY 4.0')}</a>). Bấm trực tiếp trên bản đồ hoặc chọn trong danh sách.`
    : 'Hiển thị 34 đơn vị hành chính cấp tỉnh từ 01/7/2025 (nguồn bản đồ: Cục Đo đạc, Bản đồ &amp; TTĐL VN, CC BY 4.0). Bấm trực tiếp trên bản đồ hoặc chọn trong danh sách.';

  return `
    <div class="admin-switcher-box">
      <div class="admin-switcher-title">Tra cứu tỉnh, thành · Nghị quyết 202/2025/QH15</div>
      <div class="segmented-control" role="group" aria-label="Chuyển đổi danh sách 63 và 34 tỉnh thành">
        <button type="button" class="seg-btn${mode === 'pre63' ? ' is-active' : ''}" data-admin-mode="pre63">Trước sáp nhập (63)</button>
        <button type="button" class="seg-btn${mode === 'post34' ? ' is-active' : ''}" data-admin-mode="post34">Sau sáp nhập (34)</button>
      </div>
      <p class="event-desc">${mode === 'post34'
        ? post34Note
        : adminCtx.hasReference ? pre63Note : 'Đang tra cứu theo danh sách. Chưa tải được lớp ranh giới tham khảo.'}</p>
      ${listHtml}
    </div>
  `;
}

export function renderEraPanel(container, era, handlers, adminCtx = null) {
  if (!era) {
    container.innerHTML = '<p>Chưa có dữ liệu giai đoạn lịch sử.</p>';
    return;
  }

  const politiesHtml = (era.polities || []).map((p) => `
    <div class="polity-card" style="border-left-color:${escapeHtml(p.color || '#A67C37')}">
      <div class="polity-card-head">
        <span class="polity-card-name">${escapeHtml(p.name)}</span>
      </div>
      ${p.sovereigns ? `<div class="polity-card-sovereigns">${escapeHtml(p.sovereigns)}</div>` : ''}
      <p class="polity-card-summary">${escapeHtml(p.summary)}</p>
    </div>
  `).join('');

  const eventsHtml = (era.keyEvents || []).map((ev) => `
    <div class="event-item">
      <span class="event-year">${escapeHtml(ev.year)}</span>
      <div class="event-title">${escapeHtml(ev.title)}</div>
      <p class="event-desc">${escapeHtml(ev.summary || ev.detail || '')}</p>
      ${ev.sourceUrl?.startsWith('https://')
        ? `<a class="inline-source" href="${escapeHtml(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer">Nguồn · ${escapeHtml(ev.source)} ↗</a>`
        : ev.source ? `<span class="inline-source">Nguồn: ${escapeHtml(ev.source)}</span>` : ''}
    </div>
  `).join('');

  const adminBoxHtml = renderAdminSwitcherSection(adminCtx);

  container.innerHTML = `
    <span class="panel-eyebrow">Biên niên Lãnh thổ</span>
    <h1 class="panel-title">${escapeHtml(era.name)}</h1>

    <div class="panel-meta-row">
      <span class="meta-chip meta-chip-accent">${escapeHtml(era.periodLabel)}</span>
      ${era.capital ? `<span class="meta-chip">Kinh đô: ${escapeHtml(era.capital)}</span>` : ''}
    </div>

    <div class="panel-actions-row">
      <button type="button" class="btn-chip" id="btn-share-era">Sao chép liên kết</button>
      <button type="button" class="btn-chip" id="btn-feedback-era">Góp ý sử liệu</button>
    </div>

    ${adminBoxHtml}

    ${politiesHtml}

    ${era.namTienNote ? `
      <div class="namtien-callout">
        <strong>Tiến trình Lãnh thổ &amp; Chủ quyền</strong>
        ${escapeHtml(era.namTienNote)}
      </div>
    ` : ''}

    <div class="panel-section">
      <h2 class="panel-section-title">Biên niên sự kiện</h2>
      <div class="event-list">${eventsHtml}</div>
    </div>

    <div class="panel-section">
      <h2 class="panel-section-title">Nguồn tư liệu chính sử</h2>
      ${renderSourcesList(era.sources)}
    </div>
  `;

  container.querySelector('#btn-share-era')?.addEventListener('click', () => handlers.onShare?.());
  container.querySelector('#btn-feedback-era')?.addEventListener('click', () => {
    handlers.onOpenContribute?.({ category: 'historical-correction', target: `Giai đoạn: ${era.name} (${era.periodLabel})` });
  });

  container.querySelectorAll('[data-admin-mode]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onAdminModeChange?.(btn.getAttribute('data-admin-mode')));
  });
  container.querySelectorAll('[data-prov-filter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onProvinceFilterChange?.(btn.getAttribute('data-prov-filter')));
  });
  container.querySelectorAll('[data-select-province]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onSelectProvince?.(
        btn.getAttribute('data-select-province'),
        btn.getAttribute('data-select-mode')
      );
    });
  });
}

/* ==========================================================================
   THẺ CHI TIẾT ĐƠN VỊ HÀNH CHÍNH CẤP TỈNH (63 ↔ 34)
   ========================================================================== */

export function renderProvinceDetailPanel(container, selection, provincesData, handlers, mapAttribution = null) {
  if (!selection || !provincesData) return;
  const { id, mode } = selection;
  const meta = provincesData.meta || {};
  const post34List = provincesData.postMerger34 || [];
  const pre63List = provincesData.preMerger63 || [];

  const postItem = mode === 'post34'
    ? post34List.find((p) => p.id === id)
    : null;
  const preItem = mode === 'pre63'
    ? pre63List.find((p) => p.id === id)
    : null;

  if (!postItem && !preItem) {
    container.innerHTML = '<p>Không tìm thấy thông tin đơn vị hành chính này.</p>';
    return;
  }

  if (postItem) {
    const isMerged = postItem.status === 'merged';
    const formerNames = postItem.formerProvinceNames || [];
    const sourceItems = [];
    if (postItem.source) {
      if (typeof postItem.source === 'string') {
        sourceItems.push({
          title: postItem.resolutionArticle || meta.resolution || 'Nghị quyết số 202/2025/QH15',
          detail: postItem.source,
          url: postItem.sourceUrl || (meta.sources && meta.sources[0]?.url) || ''
        });
      } else {
        sourceItems.push(postItem.source);
      }
    }
    if (Array.isArray(meta.sources)) {
      meta.sources.forEach((s) => {
        if (!sourceItems.some((x) => x.url && x.url === s.url)) {
          sourceItems.push(s);
        }
      });
    }
    if (mapAttribution && mapAttribution.sourceUrl) {
      sourceItems.push({
        title: `Nguồn hình học bản đồ (${mapAttribution.license || 'CC BY 4.0'})`,
        detail: `${mapAttribution.sourceTitle || ''} — ${mapAttribution.author || ''}`.replace(/\s+—\s+$/, ''),
        url: mapAttribution.sourceUrl
      });
    }

    container.innerHTML = `
      <button type="button" class="back-btn" id="btn-province-back">${ICON_BACK} Quay lại danh sách 34 tỉnh/thành</button>
      <span class="panel-eyebrow">Đơn vị hành chính tại ngày 01/7/2025</span>
      <h1 class="panel-title">${escapeHtml(postItem.name)}</h1>

      <div class="panel-meta-row">
        <span class="meta-chip meta-chip-accent">${escapeHtml(formatProvinceType(postItem.type))}</span>
        <span class="meta-chip ${isMerged ? 'meta-chip-accent' : 'meta-chip-jade'}">
          ${isMerged ? 'Hợp nhất theo NQ 202/2025/QH15' : 'Giữ nguyên địa giới'}
        </span>
        ${postItem.region ? `<span class="meta-chip">${escapeHtml(postItem.region)}</span>` : ''}
      </div>

      <div class="panel-actions-row">
        <button type="button" class="btn-chip" id="btn-province-zoom">Phóng tới trên bản đồ</button>
        <button type="button" class="btn-chip" id="btn-share-province">Sao chép liên kết</button>
        <button type="button" class="btn-chip" id="btn-feedback-province">Góp ý số liệu</button>
      </div>

      <div class="province-kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Diện tích tự nhiên</span>
          <span class="kpi-value">${escapeHtml(formatAreaKm2(postItem.areaKm2))}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Quy mô dân số</span>
          <span class="kpi-value">${escapeHtml(formatPopulation(postItem.population))}</span>
        </div>
      </div>

      <div class="polity-card" style="border-left-color: var(--jade)">
        <div class="polity-card-head">
          <span class="polity-card-name">Trung tâm chính trị – hành chính</span>
        </div>
        <p class="polity-card-summary">${escapeHtml(postItem.adminCenter || 'Đang cập nhật')}</p>
      </div>

      <div class="panel-section">
        <h2 class="panel-section-title">${isMerged ? `Các tỉnh, thành phố cũ hợp thành (${formerNames.length})` : 'Cấu thành hành chính'}</h2>
        <div class="former-chips">
          ${formerNames.map((fn) => `<span class="former-chip">${escapeHtml(fn)}</span>`).join('')}
        </div>
      </div>

      ${postItem.islandAdminNote ? `
        <div class="island-admin-callout">
          <strong>Chủ quyền Biển đảo &amp; Đơn vị hành chính đặc biệt</strong>
          ${escapeHtml(postItem.islandAdminNote)}
        </div>
      ` : ''}

      <div class="panel-section">
        <h2 class="panel-section-title">Căn cứ pháp lý &amp; Nguồn số liệu</h2>
        ${postItem.resolutionArticle ? `<p class="event-desc" style="margin-bottom:8px"><strong>Điều khoản:</strong> ${escapeHtml(postItem.resolutionArticle)}</p>` : ''}
        ${renderSourcesList(sourceItems)}
      </div>
    `;

    container.querySelector('#btn-province-back')?.addEventListener('click', () => handlers.onBackFromProvince?.());
    container.querySelector('#btn-province-zoom')?.addEventListener('click', () => handlers.onZoomProvince?.(postItem.id, 'post34'));
    container.querySelector('#btn-share-province')?.addEventListener('click', () => handlers.onShare?.());
    container.querySelector('#btn-feedback-province')?.addEventListener('click', () => {
      handlers.onOpenContribute?.({ category: 'map-sovereignty', target: `Đơn vị hành chính: ${postItem.name} (NQ 202/2025/QH15)` });
    });
    return;
  }

  // Trường hợp đang xem 1 trong 63 tỉnh, thành trước sáp nhập
  const linkedPost = post34List.find((p) => p.id === preItem.mergedIntoId);
  container.innerHTML = `
    <button type="button" class="back-btn" id="btn-province-back">${ICON_BACK} Quay lại danh sách 63 tỉnh/thành</button>
    <span class="panel-eyebrow">Trước sắp xếp năm 2025 · 63 đơn vị</span>
    <h1 class="panel-title">${escapeHtml(preItem.name)}</h1>
    ${handlers.hasReference ? `<p class="event-desc">${pre63Note}</p>` : ''}

    <div class="panel-meta-row">
      <span class="meta-chip meta-chip-accent">${escapeHtml(formatProvinceType(preItem.type))}</span>
      ${preItem.region ? `<span class="meta-chip">${escapeHtml(preItem.region)}</span>` : ''}
      <span class="meta-chip ${preItem.unchanged ? 'meta-chip-jade' : 'meta-chip-accent'}">
        ${preItem.unchanged ? 'Giữ nguyên địa giới từ 01/7/2025' : 'Hợp nhất từ 01/7/2025'}
      </span>
    </div>

    <div class="panel-actions-row">
      ${handlers.hasReference ? '<button type="button" class="btn-chip" id="btn-province-zoom">Phóng tới trên bản đồ</button>' : ''}
      <button type="button" class="btn-chip" id="btn-share-province">Sao chép liên kết</button>
    </div>

    <div class="merge-jump-card">
      <div class="polity-card-name">
        ${preItem.unchanged
          ? 'Đơn vị không thực hiện sắp xếp địa giới'
          : `Từ 01/7/2025 hợp nhất vào: ${escapeHtml(preItem.mergedIntoName || linkedPost?.name || '')}`}
      </div>
      ${linkedPost ? `
        <p class="event-desc" style="margin-top:4px">
          ${preItem.unchanged
            ? `Diện tích: ${escapeHtml(formatAreaKm2(linkedPost.areaKm2))} · Dân số: ${escapeHtml(formatPopulation(linkedPost.population))}.`
            : `Cùng hợp thành: ${escapeHtml((linkedPost.formerProvinceNames || []).join(', '))}. Trung tâm hành chính: ${escapeHtml(linkedPost.adminCenter || '')}.`}
        </p>
        <button type="button" class="btn-primary merge-jump-btn" id="btn-jump-merged-unit">
          Xem chi tiết ${escapeHtml(linkedPost.name)} (Sau 01/7/2025)
        </button>
      ` : ''}
    </div>

    <div class="panel-section">
      <h2 class="panel-section-title">Căn cứ pháp lý</h2>
      ${renderSourcesList(meta.sources || [])}
    </div>
  `;

  container.querySelector('#btn-province-back')?.addEventListener('click', () => handlers.onBackFromProvince?.());
  container.querySelector('#btn-share-province')?.addEventListener('click', () => handlers.onShare?.());
  container.querySelector('#btn-province-zoom')?.addEventListener('click', () => handlers.onZoomProvince?.(preItem.id, 'pre63'));
  container.querySelector('#btn-jump-merged-unit')?.addEventListener('click', () => {
    if (linkedPost) handlers.onJumpToPost34?.(linkedPost.id);
  });
}

/* ==========================================================================
   CHIẾN DỊCH GIỮ NƯỚC & TUYẾN HÀNH QUÂN
   ========================================================================== */

export function renderCampaignListPanel(container, campaigns, handlers) {
  const listHtml = (campaigns || []).map((c) => `
    <button type="button" class="campaign-card" data-campaign-id="${escapeHtml(c.id)}" style="border-left-color:${escapeHtml(c.color || '#9E2A2B')}">
      <div class="campaign-card-year">${escapeHtml(c.yearLabel)} · ${(c.stops || []).length} chặng</div>
      <div class="campaign-card-title">${escapeHtml(c.name)}</div>
      <div class="campaign-card-sub">Chỉ huy: ${escapeHtml(c.leader)}</div>
    </button>
  `).join('');

  container.innerHTML = `
    <span class="panel-eyebrow">Chiến dịch Lịch sử</span>
    <h1 class="panel-title">Chiến dịch Giữ nước &amp; Thống nhất</h1>
    <p class="event-desc" style="margin-bottom:14px">
      Chọn một chiến dịch để theo dõi lộ trình hành quân từng chặng kèm diễn biến và nguồn chính sử.
    </p>
    <div class="campaign-list">${listHtml}</div>
  `;

  container.querySelectorAll('[data-campaign-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onSelectCampaign?.(btn.getAttribute('data-campaign-id'));
    });
  });
}

export function renderCampaignDetailPanel(container, campaign, activeStopIndex, isPlaying, handlers) {
  const stops = campaign.stops || [];
  const currentStop = stops[activeStopIndex] || stops[0];

  const stopsHtml = stops.map((s, idx) => `
    <button type="button" class="stop-row-btn${idx === activeStopIndex ? ' is-active' : ''}" data-stop-idx="${idx}">
      <span class="stop-row-num">${escapeHtml(s.order ?? idx + 1)}</span>
      <div>
        <div class="event-title">${escapeHtml(s.name)}</div>
        <div class="event-desc" style="margin:0">${escapeHtml(s.dateLabel)} · ${escapeHtml(s.action)}</div>
      </div>
    </button>
  `).join('');

  container.innerHTML = `
    <button type="button" class="back-btn" id="btn-campaign-back">${ICON_BACK} Tất cả chiến dịch</button>
    <span class="panel-eyebrow">Chiến dịch Lịch sử</span>
    <h1 class="panel-title">${escapeHtml(campaign.name)}</h1>

    <div class="panel-meta-row">
      <span class="meta-chip meta-chip-accent">${escapeHtml(campaign.yearLabel)}</span>
      <span class="meta-chip">Chỉ huy: ${escapeHtml(campaign.leader)}</span>
      ${campaign.opponent ? `<span class="meta-chip">Đối phương: ${escapeHtml(campaign.opponent)}</span>` : ''}
    </div>

    <div class="panel-actions-row">
      <button type="button" class="btn-chip" id="btn-campaign-fit">Toàn tuyến hành quân</button>
      <button type="button" class="btn-chip" id="btn-share-campaign">Sao chép liên kết</button>
      <button type="button" class="btn-chip" id="btn-feedback-campaign">Góp ý tư liệu</button>
    </div>

    <p class="event-desc" style="margin-bottom:14px">${escapeHtml(campaign.summary)}</p>

    <div class="campaign-stepper">
      <button type="button" class="stepper-btn" id="btn-stop-prev" ${activeStopIndex <= 0 ? 'disabled' : ''}>Chặng trước</button>
      <button type="button" class="stepper-btn stepper-btn-play" id="btn-stop-play">
        ${isPlaying ? `${ICON_PAUSE} Tạm dừng` : `${ICON_PLAY} Chạy từng chặng`}
      </button>
      <button type="button" class="stepper-btn" id="btn-stop-next" ${activeStopIndex >= stops.length - 1 ? 'disabled' : ''}>Chặng sau</button>
    </div>

    ${currentStop ? `
      <div class="active-stop-card">
        <span class="stop-step-pill">Chặng ${escapeHtml(currentStop.order ?? activeStopIndex + 1)} / ${stops.length} · ${escapeHtml(currentStop.dateLabel)}</span>
        <div class="event-title" style="font-size:15px">${escapeHtml(currentStop.name)} — ${escapeHtml(currentStop.action)}</div>
        <p class="event-desc" style="margin-top:6px">${escapeHtml(currentStop.detail)}</p>
        ${currentStop.source ? `<span class="inline-source">Nguồn: ${escapeHtml(currentStop.source)}</span>` : ''}
      </div>
    ` : ''}

    <div class="panel-section">
      <h2 class="panel-section-title">Lộ trình các chặng</h2>
      <div class="stop-list">${stopsHtml}</div>
    </div>

    ${campaign.significance ? `
      <div class="panel-section">
        <div class="namtien-callout">
          <strong>Ý nghĩa Lịch sử</strong>
          ${escapeHtml(campaign.significance)}
        </div>
      </div>
    ` : ''}

    <div class="panel-section">
      <h2 class="panel-section-title">Nguồn sử liệu</h2>
      ${renderSourcesList(campaign.sources)}
    </div>
  `;

  container.querySelector('#btn-campaign-back')?.addEventListener('click', () => handlers.onBackToCampaignList?.());
  container.querySelector('#btn-campaign-fit')?.addEventListener('click', () => handlers.onFitCampaign?.());
  container.querySelector('#btn-share-campaign')?.addEventListener('click', () => handlers.onShare?.());
  container.querySelector('#btn-feedback-campaign')?.addEventListener('click', () => {
    handlers.onOpenContribute?.({ category: 'campaign-proposal', target: `Chiến dịch: ${campaign.name}` });
  });
  container.querySelector('#btn-stop-prev')?.addEventListener('click', () => handlers.onStepChange?.(activeStopIndex - 1));
  container.querySelector('#btn-stop-next')?.addEventListener('click', () => handlers.onStepChange?.(activeStopIndex + 1));
  container.querySelector('#btn-stop-play')?.addEventListener('click', () => handlers.onToggleCampaignPlay?.());
  container.querySelectorAll('[data-stop-idx]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onStepChange?.(Number(btn.getAttribute('data-stop-idx'))));
  });
}

/* ==========================================================================
   ĐỊA DANH CỔ – KIM & THƠ VĂN SỬ LIỆU
   ========================================================================== */

export function renderPlaceDirectoryPanel(container, places, activeFilter, handlers) {
  const filters = [
    { id: 'all', label: 'Tất cả' },
    { id: 'capital', label: 'Kinh đô' },
    { id: 'battlefield', label: 'Chiến trường' },
    { id: 'landmark', label: 'Di tích' },
    { id: 'island', label: 'Hải đảo' },
    { id: 'port', label: 'Thương cảng' }
  ];

  const filtered = activeFilter === 'all'
    ? places
    : places.filter((p) => p.type === activeFilter);

  const filterHtml = filters.map((f) => `
    <button type="button" class="filter-pill${f.id === activeFilter ? ' is-active' : ''}" data-place-filter="${f.id}">
      ${f.label}
    </button>
  `).join('');

  const listHtml = filtered.map((p) => {
    const ancientList = (p.ancientNames || []).slice(0, 3).map((a) => a.name).join(' · ');
    return `
      <button type="button" class="place-dir-item" data-place-id="${escapeHtml(p.id)}">
        <div>
          <div class="place-dir-name">${escapeHtml(p.modernName)}</div>
          <div class="place-dir-ancient">${escapeHtml(ancientList || p.province || '')}</div>
        </div>
        <span class="meta-chip">${escapeHtml(PLACE_TYPE_LABELS[p.type] || p.type)}</span>
      </button>
    `;
  }).join('');

  container.innerHTML = `
    <span class="panel-eyebrow">Khảo cứu Địa danh</span>
    <h1 class="panel-title">Danh mục Địa danh (${filtered.length})</h1>
    <p class="event-desc" style="margin-bottom:12px">
      Chọn một địa danh trên danh sách hoặc trên bản đồ để tra cứu lịch sử đổi tên, biên niên sự kiện và danh mục đọc thêm.
    </p>
    <div class="place-filter-bar">${filterHtml}</div>
    <div class="place-directory">${listHtml}</div>
  `;

  container.querySelectorAll('[data-place-filter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onFilterChange?.(btn.getAttribute('data-place-filter')));
  });
  container.querySelectorAll('[data-place-id]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectPlace?.(btn.getAttribute('data-place-id')));
  });
}

export function renderPlaceDetailPanel(container, place, handlers) {
  const typeLabel = PLACE_TYPE_LABELS[place.type] || place.type;
  const coordsStr = Array.isArray(place.coords)
    ? `${place.coords[1].toFixed(2)}°B, ${place.coords[0].toFixed(2)}°Đ`
    : '';

  const ancientHtml = (place.ancientNames || []).map((a) => `
    <div class="etymology-row">
      <div class="etymology-era">${escapeHtml(a.eraLabel || a.eraId || 'Lịch sử')}</div>
      <div class="etymology-name">${escapeHtml(a.name)}</div>
      ${a.note ? `<div class="etymology-note">${escapeHtml(a.note)}</div>` : ''}
    </div>
  `).join('');

  const eventsHtml = (place.keyEvents || []).map((ev) => `
    <div class="event-item">
      <span class="event-year">${escapeHtml(ev.year)}</span>
      <div class="event-title">${escapeHtml(ev.title)}</div>
      <p class="event-desc">${escapeHtml(ev.detail || ev.summary || '')}</p>
      ${ev.source ? `<span class="inline-source">Nguồn: ${escapeHtml(ev.source)}</span>` : ''}
    </div>
  `).join('');

  const literatureHtml = (place.literature || []).map((lit) => `
    <article class="poetry-scroll">
      <h3 class="poetry-title">${escapeHtml(lit.title)}</h3>
      <div class="poetry-meta">${escapeHtml(lit.author || 'Khuyết danh')}</div>
      ${lit.source ? `<span class="inline-source">Nguồn: ${escapeHtml(lit.source)}</span>` : ''}
    </article>
  `).join('');

  container.innerHTML = `
    <button type="button" class="back-btn" id="btn-place-back">${ICON_BACK} Danh mục địa danh</button>
    <span class="panel-eyebrow">Khảo cứu Địa danh</span>
    <h1 class="panel-title">${escapeHtml(place.modernName)}</h1>

    <div class="panel-meta-row">
      <span class="meta-chip meta-chip-accent">${escapeHtml(typeLabel)}</span>
      ${place.province ? `<span class="meta-chip">${escapeHtml(place.province)}</span>` : ''}
      ${coordsStr ? `<span class="meta-chip meta-chip-jade">${escapeHtml(coordsStr)}</span>` : ''}
    </div>

    <div class="panel-actions-row">
      <button type="button" class="btn-chip" id="btn-place-zoom">Phóng tới trên bản đồ</button>
      <button type="button" class="btn-chip" id="btn-share-place">Sao chép liên kết</button>
      <button type="button" class="btn-chip" id="btn-feedback-place">Bổ sung / Báo lỗi</button>
    </div>

    <p class="event-desc">${escapeHtml(place.summary)}</p>

    ${ancientHtml ? `
      <div class="panel-section">
        <h2 class="panel-section-title">Dòng thời gian đổi tên Cổ – Kim</h2>
        <div class="etymology-timeline">${ancientHtml}</div>
      </div>
    ` : ''}

    ${literatureHtml ? `
      <div class="panel-section">
        <h2 class="panel-section-title">Tác phẩm và tư liệu tra cứu</h2>
        ${literatureHtml}
      </div>
    ` : ''}

    ${eventsHtml ? `
      <div class="panel-section">
        <h2 class="panel-section-title">Sự kiện lịch sử tiêu biểu</h2>
        <div class="event-list">${eventsHtml}</div>
      </div>
    ` : ''}

    <div class="panel-section">
      <h2 class="panel-section-title">Nguồn tư liệu kiểm chứng</h2>
      ${renderSourcesList(place.sources)}
    </div>
  `;

  container.querySelector('#btn-place-back')?.addEventListener('click', () => handlers.onBackToPlaceList?.());
  container.querySelector('#btn-place-zoom')?.addEventListener('click', () => handlers.onZoomPlace?.(place));
  container.querySelector('#btn-share-place')?.addEventListener('click', () => handlers.onShare?.());
  container.querySelector('#btn-feedback-place')?.addEventListener('click', () => {
    handlers.onOpenContribute?.({ category: 'place-addition', target: `Địa danh: ${place.modernName}` });
  });
}
