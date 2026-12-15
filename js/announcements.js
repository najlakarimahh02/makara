/* =============================================================
   MAKARA — announcements.js
   Microblog / article list rendering for public site & dashboard.
   ============================================================= */

const MAKARA_ANNOUNCEMENTS = (function () {
  function renderCard(ann) {
    return `<article class="article-card reveal">
      <a href="#announcement-${ann.id}" data-read="${ann.id}" class="article-thumb" aria-label="Baca pengumuman">
        ${MAKARA_UTILS.thumbSVG(ann.thumbColor, MAKARA_UTILS.icon("megaphone"), MAKARA_UTILS.escape(ann.category), ann.id)}
      </a>
      <div class="article-body">
        <div class="article-date">${MAKARA_UTILS.escape(ann.category)} • ${MAKARA_UTILS.formatDate(ann.date, 'short')}</div>
        <h3 class="article-title"><a href="#announcement-${ann.id}" data-read="${ann.id}">${MAKARA_UTILS.escape(ann.title)}</a></h3>
        <p class="article-excerpt">${MAKARA_UTILS.escape(ann.excerpt)}</p>
        <a href="#announcement-${ann.id}" data-read="${ann.id}" class="article-link">Baca selengkapnya ${MAKARA_UTILS.icon('arrowRight')}</a>
      </div>
    </article>`;
  }

  function renderList(container, opts) {
    if (!container) return;
    let list = MAKARA_STORE.getAnnouncements().slice().sort((a,b) => new Date(b.date) - new Date(a.date));
    if (opts && opts.featuredOnly) list = list.filter(a => a.featured);
    if (opts && opts.limit) list = list.slice(0, opts.limit);
    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('megaphone')}</div>
          <h3>Belum ada kabar terbaru</h3>
          <p>Pembaruan dan pengumuman terbaru akan ditampilkan di sini.</p>
        </div>`;
      return;
    }
    container.innerHTML = list.map(renderCard).join('');
    MAKARA_UTILS.initReveal();
    container.querySelectorAll('[data-read]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        openAnnouncementModal(el.dataset.read);
      });
    });
  }

  function openAnnouncementModal(id) {
    const ann = MAKARA_STORE.getAnnouncement(id);
    if (!ann) return;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${MAKARA_UTILS.escape(ann.title)}</h3>
        <button class="modal-close" aria-label="Tutup">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom:12px;">
          <span class="badge badge-olive">${MAKARA_UTILS.escape(ann.category)}</span>
          <span class="text-muted text-xs" style="margin-left:8px;">${MAKARA_UTILS.formatDate(ann.date)}</span>
        </div>
        <p style="line-height:1.7;color:var(--text-dark);">${MAKARA_UTILS.escape(ann.content)}</p>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
  }

  return { renderCard, renderList, openAnnouncementModal };
})();
