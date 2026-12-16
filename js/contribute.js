/**
 * js/contribute.js
 * Quản lý Modal Miễn trừ Trách nhiệm & Chủ quyền và Modal Đóng góp / Góp ý Cộng đồng
 * đọc trực tiếp từ data/legal.json.
 */

import { escapeHtml } from './panels.js';

export class LegalAndCommunityController {
  constructor(onToast) {
    this.legal = null;
    this.mapAttribution = null;
    this.onToast = onToast || (() => {});
    this.previewFormat = 'markdown';

    this.disclaimerModal = document.getElementById('modal-disclaimer');
    this.contributeModal = document.getElementById('modal-contribute');

    this.catEl = document.getElementById('contrib-category');
    this.targetEl = document.getElementById('contrib-target');
    this.detailEl = document.getElementById('contrib-detail');
    this.sourceEl = document.getElementById('contrib-source');
    this.authorEl = document.getElementById('contrib-author');
    this.errorEl = document.getElementById('contrib-error');
    this.previewCodeEl = document.getElementById('contrib-preview-code');
    this.feedbackMsgEl = document.getElementById('contrib-feedback-msg');

    this._bindEvents();
  }

  setMapAttribution(attribution) {
    this.mapAttribution = attribution || null;
    this._renderDisclaimerModal();
  }

  _renderDisclaimerModal() {
    const body = document.getElementById('disclaimer-body');
    if (!body || !this.legal) return;

    const legal = this.legal;
    const attr = this.mapAttribution || legal.mapAttribution || null;

    const attrHtml = attr
      ? `
        <section class="ccby-attribution-card" aria-label="Ghi công dữ liệu bản đồ theo CC BY 4.0">
          <h3>Ghi công Dữ liệu Bản đồ (${escapeHtml(attr.license || 'CC BY 4.0')})</h3>
          <p>
            <strong>Tác phẩm gốc:</strong>
            ${attr.sourceUrl
              ? `<a href="${escapeHtml(attr.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attr.sourceTitle || attr.title || attr.sourceUrl)}</a>`
              : escapeHtml(attr.sourceTitle || attr.title || '')}
          </p>
          ${(attr.author || attr.publisher) ? `<p><strong>Cơ quan phát hành:</strong> ${escapeHtml(attr.author || attr.publisher)}</p>` : ''}
          ${attr.licenseUrl ? `
            <p>
              <strong>Giấy phép:</strong>
              <a href="${escapeHtml(attr.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attr.license || 'CC BY 4.0')} (${escapeHtml(attr.licenseUrl)})</a>
            </p>
          ` : ''}
          ${attr.changesMade ? `<p><strong>Chỉnh sửa đã thực hiện:</strong> ${escapeHtml(attr.changesMade)}</p>` : ''}
          ${attr.noEndorsement ? `<p><strong>Lưu ý chứng thực:</strong> ${escapeHtml(attr.noEndorsement)}</p>` : ''}
        </section>
      `
      : '';

    const sectionsHtml = (legal.fullDisclaimerSections || []).map((sec) => `
      <section class="disclaimer-section">
        <h3>${escapeHtml(sec.heading)}</h3>
        <p>${escapeHtml(sec.body)}</p>
        ${sec.url ? `<p style="margin-top:4px"><a href="${escapeHtml(sec.url)}" target="_blank" rel="noopener noreferrer">Xem văn bản nguồn</a></p>` : ''}
      </section>
    `).join('');

    const refs = legal.legalReferences || legal.sources || [];
    const refsHtml = Array.isArray(refs) && refs.length
      ? `
        <section class="disclaimer-section">
          <h3>Liên kết Nguồn Pháp lý &amp; Bản quyền Trực tiếp</h3>
          <ul class="principles-list">
            ${refs.map((r) => `
              <li>
                ${r.url
                  ? `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.title || r.label || r.url)}</a>`
                  : escapeHtml(r.title || r.label || '')}
                ${(r.detail || r.publisher) ? ` — ${escapeHtml(r.detail || r.publisher)}` : ''}
              </li>
            `).join('')}
          </ul>
        </section>
      `
      : '';

    const principlesHtml = Array.isArray(legal.communityPrinciples) && legal.communityPrinciples.length
      ? `
        <section class="disclaimer-section">
          <h3>Nguyên tắc hoạt động của Cộng đồng</h3>
          <ul class="principles-list">
            ${legal.communityPrinciples.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </section>
      `
      : '';

    body.innerHTML = `
      <div class="sovereignty-banner">
        <strong>Tuyên bố Chủ quyền Lãnh thổ Việt Nam</strong>
        ${escapeHtml(legal.sovereigntyStatement || '')}
      </div>
      ${attrHtml}
      ${sectionsHtml}
      ${refsHtml}
      ${principlesHtml}
    `;
  }

  setLegalData(legal) {
    this.legal = legal;
    if (!legal) return;

    const footerSov = document.getElementById('footer-sovereignty-note');
    if (footerSov && legal.shortBanner) footerSov.textContent = legal.shortBanner;

    const contribLink = document.getElementById('link-contributing');
    const repoUrl = this._resolveRepoUrl();
    if (contribLink && repoUrl) {
      contribLink.href = `${repoUrl}/blob/main/CONTRIBUTING.md`;
    }

    // Render nội dung Modal Miễn trừ trách nhiệm & Chủ quyền
    const licenseEl = document.getElementById('disclaimer-license');
    if (licenseEl && legal.licenseSummary) {
      licenseEl.textContent = legal.licenseSummary;
    }
    this._renderDisclaimerModal();

    // Render cấu hình Modal Đóng góp
    const guide = legal.contributionGuide || {};
    const introEl = document.getElementById('contribute-intro');
    const rulesEl = document.getElementById('contribute-rules');
    if (introEl && guide.intro) introEl.textContent = guide.intro;
    if (rulesEl && Array.isArray(guide.rules)) {
      rulesEl.innerHTML = guide.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
    }
    if (this.feedbackMsgEl && guide.feedbackNotice) {
      this.feedbackMsgEl.textContent = guide.feedbackNotice;
    }

    const categories = Array.isArray(guide.categories) && guide.categories.length
      ? guide.categories
      : [
          { id: 'historical-correction', label: 'Báo sai sót sử liệu' },
          { id: 'place-addition', label: 'Bổ sung địa danh cổ – kim' },
          { id: 'campaign-proposal', label: 'Đề xuất chiến dịch lịch sử' },
          { id: 'map-sovereignty', label: 'Góp ý bản đồ & chủ quyền' }
        ];

    this.catEl.innerHTML = categories
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`)
      .join('');

    this.updatePreview();
  }

  openDisclaimer() {
    this.disclaimerModal.hidden = false;
  }

  openContribute(prefill = {}) {
    if (prefill.category) {
      const opt = Array.from(this.catEl.options).find((o) => o.value === prefill.category);
      if (opt) this.catEl.value = prefill.category;
    }
    if (prefill.target !== undefined) {
      this.targetEl.value = prefill.target;
    }
    this.errorEl.hidden = true;
    this.updatePreview();
    this.contributeModal.hidden = false;
    setTimeout(() => this.detailEl.focus(), 40);
  }

  closeAll() {
    this.disclaimerModal.hidden = true;
    this.contributeModal.hidden = true;
  }

  _collectPayload() {
    const selectedOpt = this.catEl.options[this.catEl.selectedIndex];
    return {
      project: this.legal?.projectTitle || 'Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam',
      submittedAt: new Date().toISOString(),
      categoryId: this.catEl.value || 'historical-correction',
      categoryLabel: selectedOpt ? selectedOpt.textContent : 'Góp ý sử liệu',
      target: this.targetEl.value.trim() || '(Chưa ghi cụ thể)',
      detail: this.detailEl.value.trim(),
      verifiedSource: this.sourceEl.value.trim(),
      contributor: this.authorEl.value.trim() || 'Độc giả cộng đồng'
    };
  }

  _formatMarkdown(p) {
    return [
      `### [${p.categoryLabel}] ${p.target}`,
      '',
      `- **Đối tượng liên quan:** ${p.target}`,
      `- **Người đóng góp:** ${p.contributor}`,
      `- **Thời gian tạo:** ${p.submittedAt}`,
      '',
      '#### Nội dung góp ý / Đề xuất bổ sung',
      p.detail || '_(Vui lòng nhập nội dung góp ý ở cột bên trái)_',
      '',
      '#### Nguồn trích dẫn kiểm chứng (Bắt buộc)',
      p.verifiedSource || '_(Bắt buộc bổ sung tên sách chính sử, cơ quan uy tín hoặc đường dẫn kiểm chứng)_',
      '',
      '---',
      '_Góp ý cho Đại Việt Sử Đồ. Cần xác minh nguồn và quyền sử dụng trước khi đưa vào dự án._'
    ].join('\n');
  }

  updatePreview() {
    const payload = this._collectPayload();
    if (this.previewFormat === 'json') {
      this.previewCodeEl.textContent = JSON.stringify(payload, null, 2);
    } else {
      this.previewCodeEl.textContent = this._formatMarkdown(payload);
    }
  }

  _validate() {
    const detail = this.detailEl.value.trim();
    const source = this.sourceEl.value.trim();

    if (detail.length < 10) {
      this.errorEl.textContent = 'Vui lòng mô tả cụ thể nội dung góp ý (tối thiểu 10 ký tự).';
      this.errorEl.hidden = false;
      this.detailEl.focus();
      return false;
    }

    if (source.length < 5) {
      this.errorEl.textContent = 'Bắt buộc phải nhập "Nguồn trích dẫn kiểm chứng" (tên chính sử, tài liệu học thuật hoặc nguồn cơ quan Nhà nước) trước khi gửi góp ý.';
      this.errorEl.hidden = false;
      this.sourceEl.focus();
      return false;
    }

    this.errorEl.hidden = true;
    return true;
  }

  _resolveRepoUrl() {
    const configured = String(this.legal?.repositoryUrl || '').trim().replace(/\/+$/, '');
    if (/^https:\/\/github\.com\/[^/]+\/[^/]+/i.test(configured)) {
      return configured;
    }
    const host = window.location.hostname || '';
    if (host.endsWith('.github.io')) {
      const owner = host.slice(0, -'.github.io'.length);
      const segments = (window.location.pathname || '').split('/').filter(Boolean);
      const repo = segments[0] || `${owner}.github.io`;
      if (owner && repo) {
        return `https://github.com/${owner}/${repo}`;
      }
    }
    return '';
  }

  async _handleOpenGitHubIssue() {
    if (!this._validate()) return;
    this.updatePreview();
    const payload = this._collectPayload();
    const markdown = this._formatMarkdown(payload);
    const repoUrl = this._resolveRepoUrl();

    if (repoUrl) {
      const title = `[${payload.categoryLabel}] ${payload.target}`;
      const params = new URLSearchParams({ title, body: markdown });
      const issueUrl = `${repoUrl}/issues/new?${params.toString()}`;
      window.open(issueUrl, '_blank', 'noopener,noreferrer');
      this.feedbackMsgEl.textContent = 'Đã mở trang tạo GitHub Issue kèm nội dung và nguồn trích dẫn điền sẵn.';
      this.onToast('Đã mở trang góp ý trên GitHub.');
      return;
    }

    // Chế độ chạy cục bộ (localhost) chưa gắn repositoryUrl: sao chép Markdown và hướng dẫn rõ ràng
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
    this.feedbackMsgEl.textContent = 'Đang chạy cục bộ và chưa khai báo repositoryUrl trong data/legal.json. Nội dung Markdown đã được sao chép sẵn; khi triển khai lên GitHub Pages, nút này sẽ tự động mở trang tạo GitHub Issue điền sẵn.';
    this.onToast('Đã sao chép Markdown (sẽ mở trực tiếp GitHub Issue khi chạy trên GitHub Pages).');
  }

  async _handleCopy() {
    if (!this._validate()) return;
    this.updatePreview();
    const text = this.previewCodeEl.textContent;
    try {
      await navigator.clipboard.writeText(text);
      this.feedbackMsgEl.textContent = 'Đã sao chép nội dung góp ý chuẩn! Bạn có thể dán trực tiếp vào GitHub Issue / PR hoặc gửi nhóm cộng đồng.';
      this.onToast('Đã sao chép bản góp ý kèm nguồn trích dẫn.');
    } catch {
      this.feedbackMsgEl.textContent = 'Trình duyệt không cho phép tự động sao chép; bạn có thể bôi đen khung xem trước để sao chép thủ công.';
    }
  }

  _handleDownload() {
    if (!this._validate()) return;
    const payload = this._collectPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = payload.categoryId.replace(/[^a-z0-9-]/gi, '-');
    a.href = url;
    a.download = `daivietsudo-gop-y-${slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.feedbackMsgEl.textContent = `Đã tải xuống tệp ${a.download}. Cảm ơn bạn đã chung tay hoàn thiện Đại Việt Sử Đồ!`;
    this.onToast('Đã tải file góp ý (.json).');
  }

  _bindEvents() {
    document.getElementById('btn-open-disclaimer')?.addEventListener('click', () => this.openDisclaimer());
    document.getElementById('btn-open-contribute')?.addEventListener('click', () => this.openContribute());

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-close-modal');
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      });
    });

    [this.disclaimerModal, this.contributeModal].forEach((backdrop) => {
      backdrop?.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeAll();
    });

    [this.catEl, this.targetEl, this.detailEl, this.sourceEl, this.authorEl].forEach((input) => {
      input?.addEventListener('input', () => {
        this.errorEl.hidden = true;
        this.updatePreview();
      });
      input?.addEventListener('change', () => this.updatePreview());
    });

    document.querySelectorAll('[data-preview-format]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.previewFormat = tab.getAttribute('data-preview-format');
        document.querySelectorAll('[data-preview-format]').forEach((t) => {
          t.classList.toggle('is-active', t === tab);
        });
        this.updatePreview();
      });
    });

    document.getElementById('btn-open-github-issue')?.addEventListener('click', () => this._handleOpenGitHubIssue());
    document.getElementById('btn-copy-contrib')?.addEventListener('click', () => this._handleCopy());
    document.getElementById('btn-download-contrib')?.addEventListener('click', () => this._handleDownload());
  }
}
