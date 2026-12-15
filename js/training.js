/* =============================================================
   MAKARA — training.js
   Catalog rendering, filtering, detail page, registration.
   ============================================================= */

const MAKARA_TRAINING = (function () {
  const CATS = MAKARA_STORE.CATEGORIES;

  function renderCard(prog) {
    const cat = MAKARA_STORE.getCategory(prog.category);
    const statusBadge = prog.status === 'open'
      ? '<span class="badge badge-success">Pendaftaran Dibuka</span>'
      : '<span class="badge badge-danger">Pendaftaran Ditutup</span>';
    const methodBadge = prog.method === 'online'
      ? '<span class="badge badge-online badge-light">Online</span>'
      : '<span class="badge badge-offline badge-light">Offline</span>';
    const typeBadge = `<span class="badge badge-olive">${MAKARA_UTILS.programTypeLabel(prog.type)}</span>`;
    const quota = prog.quota - (prog.registered || 0);
    const quotaStr = quota > 0 ? `<strong>${quota}</strong> dari ${prog.quota} kuota` : 'Kuota penuh';

    return `<article class="training-card reveal" data-cat="${prog.category}" data-type="${prog.type}" data-method="${prog.method}" data-status="${prog.status}">
      <a href="training-detail.html?id=${prog.id}" class="card-thumb" aria-label="${MAKARA_UTILS.escape(prog.title)}">
        ${MAKARA_UTILS.thumbSVG(prog.thumbColor, MAKARA_UTILS.categoryIcon(prog.category), MAKARA_UTILS.escape(cat ? cat.name : ""), prog.id)}
        <div class="card-thumb-overlay">
          <div class="card-badges">${methodBadge}${typeBadge}</div>
          <div class="card-status-bottom">${MAKARA_UTILS.formatDate(prog.startDate, 'short')}</div>
        </div>
      </a>
      <div class="card-body">
        <div class="card-cat">${MAKARA_UTILS.escape(cat ? cat.name : '')}</div>
        <h3 class="card-title"><a href="training-detail.html?id=${prog.id}">${MAKARA_UTILS.escape(prog.title)}</a></h3>
        <p class="card-desc">${MAKARA_UTILS.escape(prog.description)}</p>
        <div class="card-meta">
          <div class="card-meta-row">${MAKARA_UTILS.icon('user')}<span>${MAKARA_UTILS.escape(prog.trainer)}</span></div>
          <div class="card-meta-row">${MAKARA_UTILS.icon('calendar')}<span>${MAKARA_UTILS.formatDate(prog.startDate, 'short')}</span></div>
          <div class="card-meta-row">${MAKARA_UTILS.icon('clock')}<span>${MAKARA_UTILS.escape(prog.duration)}</span></div>
        </div>
        <div class="card-footer">
          <span class="card-quota">${quotaStr}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${statusBadge}
            <a href="training-detail.html?id=${prog.id}" class="btn btn-secondary btn-sm">Detail</a>
          </div>
        </div>
      </div>
    </article>`;
  }

  /* Public: render catalog on training.html */
  function renderCatalog(opts) {
    const container = opts.container;
    if (!container) return;
    let programs = MAKARA_STORE.getPrograms();

    // Filters
    const q = (opts.query || '').toLowerCase().trim();
    const cat = opts.category;
    const type = opts.type;
    const method = opts.method;
    const status = opts.status;

    if (q) {
      programs = programs.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.trainer || '').toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    if (cat && cat !== 'all') programs = programs.filter(p => p.category === cat);
    if (type && type !== 'all') programs = programs.filter(p => p.type === type);
    if (method && method !== 'all') programs = programs.filter(p => p.method === method);
    if (status && status !== 'all') programs = programs.filter(p => p.status === status);

    if (opts.limit) programs = programs.slice(0, opts.limit);

    if (!programs.length) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('search')}</div>
          <h3>Tidak ada program yang ditemukan</h3>
          <p>Coba ubah kata kunci pencarian atau filter untuk menemukan program yang sesuai.</p>
        </div>`;
      return;
    }

    container.innerHTML = programs.map(renderCard).join('');
    MAKARA_UTILS.initReveal();

    const counter = document.querySelector('[data-result-count]');
    if (counter) counter.textContent = programs.length + ' program ditemukan';
  }

  /* Public: render categories grid */
  function renderCategories(container) {
    if (!container) return;
    const programs = MAKARA_STORE.getPrograms();
    const counts = {};
    programs.forEach(p => counts[p.category] = (counts[p.category] || 0) + 1);
    container.innerHTML = CATS.map(c => `
      <a href="training.html?cat=${c.id}" class="cat-card reveal">
        <div class="cat-icon">${MAKARA_UTILS.categoryIcon(c.id)}</div>
        <div>
          <div class="cat-name">${MAKARA_UTILS.escape(c.name)}</div>
          <div class="cat-count">${counts[c.id] || 0} program</div>
        </div>
      </a>`).join('');
    MAKARA_UTILS.initReveal();
  }

  /* Public: render featured programs */
  function renderFeatured(container, limit) {
    if (!container) return;
    const featured = MAKARA_STORE.getPrograms().filter(p => p.featured).slice(0, limit || 4);
    container.innerHTML = featured.map(renderCard).join('');
    MAKARA_UTILS.initReveal();
  }

  /* Public: render detail page */
  function renderDetail() {
    const id = MAKARA_UTILS.param('id');
    const prog = MAKARA_STORE.getProgram(id);
    const root = document.querySelector('[data-training-detail]');
    if (!root) return;

    if (!prog) {
      root.innerHTML = `
        <div class="container section">
          <div class="empty-state">
            <div class="empty-state-icon">${MAKARA_UTILS.icon('search')}</div>
            <h3>Program tidak ditemukan</h3>
            <p>Program yang kamu cari tidak tersedia atau telah dihapus.</p>
            <a href="training.html" class="btn btn-primary mt-4">Kembali ke katalog</a>
          </div>
        </div>`;
      return;
    }

    const cat = MAKARA_STORE.getCategory(prog.category);
    const user = MAKARA_AUTH.getCurrentUser();
    const enrolled = user ? MAKARA_STORE.isEnrolled(user.id, prog.id) : false;
    const quota = prog.quota - (prog.registered || 0);

    const methodBadge = prog.method === 'online'
      ? '<span class="badge badge-online badge-light">Online</span>'
      : '<span class="badge badge-offline badge-light">Offline</span>';
    const statusBadge = prog.status === 'open'
      ? '<span class="badge badge-success">Pendaftaran Dibuka</span>'
      : '<span class="badge badge-danger">Pendaftaran Ditutup</span>';

    // Build the registration action HTML separately to avoid complex
    // nested template literals in the main template below.
    let actionHtml;
    if (enrolled) {
      if (prog.meetingLink) {
        actionHtml = `<a href="${prog.meetingLink}" target="_blank" rel="noopener" class="btn btn-primary btn-block">${MAKARA_UTILS.icon('video')} Gabung Sesi (Demo Link)</a>`;
      } else {
        actionHtml = `<button class="btn btn-primary btn-block" disabled>Sesi belum dimulai</button>`;
      }
      actionHtml += `<a href="my-learning.html" class="btn btn-outline btn-block">Lihat di My Learning</a>`;
    } else if (prog.status === 'open' && quota > 0) {
      actionHtml = `<button class="btn btn-primary btn-block" data-enroll="${prog.id}">Daftar Pelatihan Ini</button>`;
      if (!user) {
        actionHtml += `<p class="form-hint text-center">Kamu perlu masuk akun untuk mendaftar.</p>`;
        const nextUrl = 'login.html?next=training-detail.html?id=' + prog.id;
        actionHtml += `<a href="${nextUrl}" class="btn btn-ghost btn-block">Masuk akun dulu</a>`;
      } else {
        actionHtml += `<a href="training.html" class="btn btn-ghost btn-block">Kembali ke katalog</a>`;
      }
    } else {
      actionHtml = `<button class="btn btn-primary btn-block" disabled>Pendaftaran Ditutup</button>`;
      actionHtml += `<a href="training.html" class="btn btn-ghost btn-block">Lihat program lain</a>`;
    }

    const adminActionHtml = (user && user.role === 'admin')
      ? `<div class="detail-side-card">
          <h4 style="margin-bottom: 10px; font-size: var(--fs-sm);">Aksi Admin</h4>
          <a href="admin.html#programs" class="btn btn-outline btn-block btn-sm">Kelola di Admin</a>
        </div>`
      : '';

    const meetingHint = prog.meetingLink
      ? '<p class="form-hint text-center mt-3">Tautan demo untuk keperluan demonstrasi platform.</p>'
      : '';

    root.innerHTML = `
      <div class="page-head">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="index.html">Beranda</a>
            ${MAKARA_UTILS.icon('chevronRight')}
            <a href="training.html">Program Pelatihan</a>
            ${MAKARA_UTILS.icon('chevronRight')}
            <span>${MAKARA_UTILS.escape(prog.title)}</span>
          </nav>
          <h1 class="page-title">${MAKARA_UTILS.escape(prog.title)}</h1>
          <div class="page-sub" style="display:flex;gap:8px;flex-wrap:wrap;">
            ${statusBadge}
            ${methodBadge}
            <span class="badge badge-olive">${MAKARA_UTILS.escape(cat ? cat.name : '')}</span>
            <span class="badge badge-light">${MAKARA_UTILS.programTypeLabel(prog.type)}</span>
          </div>
        </div>
      </div>

      <div class="container section">
        <div class="detail-hero-grid">
          <div>
            <div style="border-radius: var(--r-xl); overflow:hidden; margin-bottom: 20px; box-shadow: var(--shadow-lg);">
              ${MAKARA_UTILS.thumbSVG(prog.thumbColor, MAKARA_UTILS.categoryIcon(prog.category), MAKARA_UTILS.escape(cat ? cat.name : ""), prog.id)}
            </div>
            <div style="background: var(--white); border: 1px solid var(--border-soft); border-radius: var(--r-lg); padding: 24px;">
              <h3 style="margin-bottom: 12px;">Tentang Program</h3>
              <p style="color: var(--muted-gray); line-height: 1.7;">${MAKARA_UTILS.escape(prog.description)}</p>
              ${prog.tags && prog.tags.length ? `
                <h4 style="margin: 20px 0 10px; font-size: var(--fs-sm);">Yang akan kamu pelajari</h4>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${prog.tags.map(t => `<span class="badge badge-light">${MAKARA_UTILS.escape(t)}</span>`).join('')}
                </div>` : ''}
              <h4 style="margin: 24px 0 10px; font-size: var(--fs-sm);">Pembicara / Mentor</h4>
              <div style="display:flex;align-items:center;gap:14px;">
                <div class="sidebar-user-avatar" style="width:48px;height:48px;">${MAKARA_UTILS.escape((prog.trainer||'').slice(0,1).toUpperCase())}</div>
                <div>
                  <div style="font-family: var(--font-head); font-weight: 700;">${MAKARA_UTILS.escape(prog.trainer)}</div>
                  <div style="font-size: var(--fs-xs); color: var(--muted-gray);">${MAKARA_UTILS.escape(prog.trainerRole || '')}</div>
                </div>
              </div>
            </div>
          </div>

          <aside>
            <div class="detail-side-card mb-4">
              <div class="detail-side-row"><span class="label">Kategori</span><span class="value">${MAKARA_UTILS.escape(cat ? cat.name : '-')}</span></div>
              <div class="detail-side-row"><span class="label">Tanggal mulai</span><span class="value">${MAKARA_UTILS.formatDate(prog.startDate)}</span></div>
              <div class="detail-side-row"><span class="label">Durasi</span><span class="value">${MAKARA_UTILS.escape(prog.duration)}</span></div>
              <div class="detail-side-row"><span class="label">Jadwal</span><span class="value">${MAKARA_UTILS.escape(prog.schedule || '-')}</span></div>
              <div class="detail-side-row"><span class="label">Metode</span><span class="value">${MAKARA_UTILS.methodLabel(prog.method)}</span></div>
              ${prog.location ? `<div class="detail-side-row"><span class="label">Lokasi</span><span class="value">${MAKARA_UTILS.escape(prog.location)}</span></div>` : ''}
              <div class="detail-side-row"><span class="label">Tingkat</span><span class="value">${MAKARA_UTILS.escape(prog.level || '-')}</span></div>
              <div class="detail-side-row"><span class="label">Biaya</span><span class="value">${MAKARA_UTILS.escape(prog.price || 'Gratis')}</span></div>
              <div class="detail-side-row"><span class="label">Kuota tersisa</span><span class="value">${quota > 0 ? quota + ' / ' + prog.quota : 'Penuh'}</span></div>
              <div class="detail-side-row"><span class="label">Tutup pendaftaran</span><span class="value">${MAKARA_UTILS.formatDate(prog.deadline)}</span></div>

              <div style="margin-top: 16px; display: grid; gap: 8px;">
                ${actionHtml}
              </div>
              ${meetingHint}
            </div>

            ${adminActionHtml}
          </aside>
        </div>
      </div>`;

    // Enroll handler
    const enrollBtn = root.querySelector('[data-enroll]');
    if (enrollBtn) {
      enrollBtn.addEventListener('click', () => {
        if (!user) {
          MAKARA_UTILS.toast('Silakan masuk akun untuk mendaftar.', 'info');
          setTimeout(() => window.location.href = 'login.html?next=training-detail.html?id=' + prog.id, 800);
          return;
        }
        MAKARA_STORE.saveEnrollment({
          userId: user.id,
          programId: prog.id,
          enrolledAt: new Date().toISOString().slice(0,10),
          status: 'active',
          progress: 0,
          attendance: 0,
          totalSessions: 8,
          materialsCompleted: 0,
          materialsTotal: 8,
        });
        MAKARA_UTILS.toast('Berhasil mendaftar! Program ditambahkan ke My Learning.', 'success');
        setTimeout(() => location.reload(), 1200);
      });
    }
  }

  /* Boot for catalog page */
  function bootCatalog() {
    const container = document.querySelector('[data-training-catalog]');
    if (!container) return;

    const catFromUrl = MAKARA_UTILS.param('cat');
    const searchInput = document.querySelector('[data-search]');
    const catSelect = document.querySelector('[data-filter-cat]');
    const typeSelect = document.querySelector('[data-filter-type]');
    const methodSelect = document.querySelector('[data-filter-method]');
    const statusSelect = document.querySelector('[data-filter-status]');
    const resetBtn = document.querySelector('[data-filter-reset]');

    if (catFromUrl && catSelect) catSelect.value = catFromUrl;

    function applyFilters() {
      MAKARA_TRAINING.renderCatalog({
        container,
        query: searchInput ? searchInput.value : '',
        category: catSelect ? catSelect.value : 'all',
        type: typeSelect ? typeSelect.value : 'all',
        method: methodSelect ? methodSelect.value : 'all',
        status: statusSelect ? statusSelect.value : 'all',
      });
    }

    [searchInput, catSelect, typeSelect, methodSelect, statusSelect].forEach(el => {
      if (!el) return;
      el.addEventListener('input', applyFilters);
      el.addEventListener('change', applyFilters);
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        [catSelect, typeSelect, methodSelect, statusSelect].forEach(el => { if (el) el.value = 'all'; });
        applyFilters();
      });
    }
    applyFilters();
  }

  return { renderCard, renderCatalog, renderCategories, renderFeatured, renderDetail, bootCatalog };
})();
