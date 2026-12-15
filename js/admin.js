/* =============================================================
   MAKARA — admin.js
   Admin dashboard: analytics, CRUD for programs / events /
   announcements, participant management, settings.
   localStorage-based. NOT production-secure.
   ============================================================= */

const MAKARA_ADMIN = (function () {

  /* ---------- Shared layout ---------- */
  function renderLayout(activeKey) {
    const sidebars = document.querySelectorAll('[data-admin-sidebar]');
    if (!sidebars.length) return;
    const user = MAKARA_AUTH.getCurrentUser();

    const navItems = [
      { key: 'overview', label: 'Ringkasan', href: '#overview', icon: 'chart' },
      { key: 'programs', label: 'Program Pelatihan', href: '#programs', icon: 'grid' },
      { key: 'events', label: 'Acara & Seminar', href: '#events', icon: 'calendar' },
      { key: 'mentors', label: 'Mentor', href: '#mentors', icon: 'users' },
      { key: 'announcements', label: 'Pengumuman', href: '#announcements', icon: 'megaphone' },
      { key: 'participants', label: 'Peserta', href: '#participants', icon: 'users' },
      { key: 'certificates', label: 'Sertifikat', href: '#certificates', icon: 'award' },
      { key: 'settings', label: 'Pengaturan', href: '#settings', icon: 'settings' },
    ];

    sidebars.forEach(s => {
      s.innerHTML = `
        <div class="sidebar-brand">
          <a href="index.html" class="brand" style="gap:8px;">
            <div class="brand-mark">M</div>
            <div class="brand-text">
              <span class="brand-name">MAKARA</span>
              <span class="brand-sub">Admin • Makassar Kreatif</span>
            </div>
          </a>
        </div>
        <div class="sidebar-section">
          <div class="sidebar-label">Administrasi</div>
          <nav class="sidebar-nav">
            ${navItems.map(i => `
              <a href="${i.href}" class="sidebar-link ${activeKey === i.key ? 'active' : ''}" data-tab="${i.key}">${MAKARA_UTILS.icon(i.icon)} <span>${i.label}</span></a>`).join('')}
          </nav>
        </div>
        <div class="sidebar-section">
          <div class="sidebar-label">Lainnya</div>
          <nav class="sidebar-nav">
            <a href="dashboard.html" class="sidebar-link">${MAKARA_UTILS.icon('layout')} <span>View sebagai Peserta</span></a>
            <a href="index.html" class="sidebar-link">${MAKARA_UTILS.icon('home')} <span>Lihat Situs Publik</span></a>
          </nav>
        </div>
        <div class="sidebar-foot">
          <div class="sidebar-user" data-logout>
            <div class="sidebar-user-avatar">${MAKARA_UTILS.escape(user ? user.avatarInitials : 'AK')}</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${MAKARA_UTILS.escape(user ? user.name : 'Admin')}</div>
              <div class="sidebar-user-email">${MAKARA_UTILS.escape(user ? user.email : '')}</div>
            </div>
            ${MAKARA_UTILS.icon('logout')}
          </div>
        </div>`;
    });

    document.querySelectorAll('[data-logout]').forEach(b => {
      b.addEventListener('click', () => {
        MAKARA_AUTH.logout();
        MAKARA_UTILS.toast('Anda telah keluar dari panel admin.', 'success');
        setTimeout(() => window.location.href = 'admin.html', 600);
      });
    });

    document.querySelectorAll('[data-tab]').forEach(b => {
      b.addEventListener('click', e => {
        e.preventDefault();
        switchTab(b.dataset.tab);
      });
    });

    // Topbar
    const topbars = document.querySelectorAll('[data-admin-topbar]');
    topbars.forEach(t => {
      t.innerHTML = `
        <button class="icon-btn mobile-menu-btn" data-sidebar-toggle aria-label="Toggle menu">${MAKARA_UTILS.icon('menu')}</button>
        <h1 data-admin-title>Ringkasan</h1>
        <div class="dash-topbar-actions">
          <a href="index.html" class="icon-btn" aria-label="Lihat situs">${MAKARA_UTILS.icon('home')}</a>
          <button class="icon-btn" data-logout-top aria-label="Keluar">${MAKARA_UTILS.icon('logout')}</button>
        </div>`;
    });
    document.querySelectorAll('[data-logout-top]').forEach(b => b.addEventListener('click', () => {
      MAKARA_AUTH.logout();
      setTimeout(() => window.location.href = 'admin.html', 300);
    }));
    document.querySelectorAll('[data-sidebar-toggle]').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelector('.admin-layout')?.classList.toggle('sidebar-closed');
        document.querySelector('.sidebar-backdrop')?.classList.toggle('show');
      });
    });
    const backdrop = document.querySelector('.sidebar-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => {
      document.querySelector('.admin-layout')?.classList.add('sidebar-closed');
      backdrop.classList.remove('show');
    });
  }

  const TAB_TITLES = {
    overview: 'Ringkasan',
    programs: 'Program Pelatihan',
    events: 'Acara & Seminar',
    mentors: 'Manajemen Mentor',
    announcements: 'Pengumuman',
    participants: 'Peserta',
    certificates: 'Manajemen Sertifikat',
    settings: 'Pengaturan',
  };

  function switchTab(key) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
    const target = document.querySelector('[data-section="' + key + '"]');
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('[data-tab]').forEach(t => t.classList.toggle('active', t.dataset.tab === key));
    const title = document.querySelector('[data-admin-title]');
    if (title) title.textContent = TAB_TITLES[key] || 'Admin';

    // Render on demand
    if (key === 'overview') renderOverview();
    else if (key === 'programs') renderProgramsTable();
    else if (key === 'events') renderEventsTable();
    else if (key === 'mentors') renderMentorsTable();
    else if (key === 'announcements') renderAnnouncementsTable();
    else if (key === 'participants') renderParticipants();
    else if (key === 'certificates') renderCertificatesTable();
    else if (key === 'settings') renderSettings();

    // Close mobile sidebar
    if (window.matchMedia('(max-width: 768px)').matches) {
      document.querySelector('.admin-layout')?.classList.add('sidebar-closed');
      document.querySelector('.sidebar-backdrop')?.classList.remove('show');
    }
  }

  /* ---------- Overview / analytics ---------- */
  function renderOverview() {
    const root = document.querySelector('[data-section="overview"]');
    if (!root) return;
    const users = MAKARA_STORE.getUsers().filter(u => u.role !== 'admin');
    const programs = MAKARA_STORE.getPrograms();
    const events = MAKARA_STORE.getEvents();
    const enrolls = MAKARA_STORE.getEnrollments();
    const certs = MAKARA_STORE.getCertificates();
    const upcomingEvents = events.filter(e => new Date(e.date) >= new Date(Date.now() - 86400000));
    const completedPrograms = programs.filter(p => p.status === 'closed' || new Date(p.endDate) < new Date());

    // Popular categories
    const catCounts = {};
    enrolls.forEach(e => {
      const p = programs.find(pp => pp.id === e.programId);
      if (p) catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    });
    const sortedCats = Object.entries(catCounts).sort((a,b) => b[1] - a[1]);
    const maxCat = sortedCats.length ? sortedCats[0][1] : 1;

    // Monthly enrollment chart (last 6 months)
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: d.toISOString().slice(0,7), label: d.toLocaleString('id-ID', { month: 'short' }), count: 0 });
    }
    enrolls.forEach(e => {
      const m = months.find(mm => mm.key === (e.enrolledAt || '').slice(0,7));
      if (m) m.count++;
    });
    const maxMonth = Math.max(1, ...months.map(m => m.count));

    root.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-icon navy">${MAKARA_UTILS.icon('users')}</div>
          <div class="stat-info">
            <div class="label">Total Pengguna</div>
            <div class="num">${users.length}</div>
            <div class="trend">+${Math.max(0, users.length - 2)} bulan ini</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon terra">${MAKARA_UTILS.icon('grid')}</div>
          <div class="stat-info">
            <div class="label">Total Program</div>
            <div class="num">${programs.length}</div>
            <div class="trend">${programs.filter(p => p.status === 'open').length} aktif</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">${MAKARA_UTILS.icon('graduation')}</div>
          <div class="stat-info">
            <div class="label">Total Pendaftar</div>
            <div class="num">${enrolls.length}</div>
            <div class="trend">+${enrolls.filter(e => { const d = new Date(e.enrolledAt); return d > new Date(Date.now() - 30*86400000); }).length} bulan ini</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon olive">${MAKARA_UTILS.icon('award')}</div>
          <div class="stat-info">
            <div class="label">Sertifikat Diterbitkan</div>
            <div class="num">${certs.length}</div>
            <div class="trend">${completedPrograms.length} program selesai</div>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px;">
        <div class="panel">
          <div class="panel-head"><h3>Pendaftaran 6 Bulan Terakhir</h3></div>
          <div class="panel-body" style="padding-top:30px;padding-bottom:30px;">
            <div class="bar-chart">
              ${months.map(m => `<div class="bar" style="height:${Math.max(8, (m.count / maxMonth) * 100)}%" data-label="${m.label}" data-value="${m.count}"></div>`).join('')}
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Kategori Terpopuler</h3></div>
          <div class="panel-body" style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;">
            <div style="position:relative;">
              <div class="donut-chart"></div>
              <div class="donut-center">
                <div class="num">${enrolls.length}</div>
                <div class="label">Pendaftar</div>
              </div>
            </div>
            <div class="legend" style="flex:1;min-width:200px;">
              ${sortedCats.slice(0, 5).map(([cid, count], i) => {
                const cat = MAKARA_STORE.getCategory(cid);
                const colors = ['var(--accent-terracotta)', 'var(--surface-olive)', 'var(--success-green)', 'var(--text-dark)', 'var(--soft-beige)'];
                return `<div class="legend-item">
                  <div class="legend-dot" style="background:${colors[i]}"></div>
                  <span>${MAKARA_UTILS.escape(cat ? cat.name : cid)}</span>
                  <span class="val">${count}</span>
                </div>`;
              }).join('')}
              ${!sortedCats.length ? '<div class="text-muted text-sm">Belum ada data pendaftaran.</div>' : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <div class="panel-head">
            <h3>Acara Mendatang</h3>
            <a href="#events" data-tab-link="events" class="btn btn-ghost btn-sm">Kelola</a>
          </div>
          <div class="panel-body">
            ${upcomingEvents.length ? `<div class="event-list">${upcomingEvents.slice(0,3).map(MAKARA_EVENTS.renderRow).join('')}</div>` : '<div class="empty-state"><h3>Tidak ada acara mendatang</h3></div>'}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <h3>Program Terbaru</h3>
            <a href="#programs" data-tab-link="programs" class="btn btn-ghost btn-sm">Kelola</a>
          </div>
          <div class="panel-body">
            ${programs.slice(0,4).map(p => `
              <div class="learning-item">
                <div class="learning-thumb">${MAKARA_UTILS.categoryIcon(p.category)}</div>
                <div class="learning-info">
                  <h4>${MAKARA_UTILS.escape(p.title)}</h4>
                  <div class="learning-meta">${MAKARA_UTILS.escape(MAKARA_STORE.getCategory(p.category)?.name || '')} • ${p.registered}/${p.quota} peserta</div>
                </div>
                <div class="learning-actions">
                  <span class="status-pill ${p.status}">${MAKARA_UTILS.statusLabel(p.status)}</span>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    `;

    // Bind tab links
    root.querySelectorAll('[data-tab-link]').forEach(a => {
      a.addEventListener('click', e => { e.preventDefault(); switchTab(a.dataset.tabLink); });
    });
    MAKARA_UTILS.initReveal();
  }

  /* ---------- Programs CRUD ---------- */
  function renderProgramsTable() {
    const root = document.querySelector('[data-section="programs"]');
    if (!root) return;
    const programs = MAKARA_STORE.getPrograms();

    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari program..." data-programs-search>
        </div>
        <select class="filter-select" data-programs-filter-cat>
          <option value="all">Semua Kategori</option>
          ${MAKARA_STORE.CATEGORIES.map(c => `<option value="${c.id}">${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
        </select>
        <select class="filter-select" data-programs-filter-status>
          <option value="all">Semua Status</option>
          <option value="open">Dibuka</option>
          <option value="closed">Ditutup</option>
          <option value="draft">Draf</option>
        </select>
        <button class="btn btn-primary" data-program-new>${MAKARA_UTILS.icon('plus')} Tambah Program</button>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Program</th>
                <th class="hide-mobile">Kategori</th>
                <th class="hide-mobile">Tanggal</th>
                <th class="hide-mobile">Peserta</th>
                <th>Status</th>
                <th class="hide-mobile">Metode</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-programs-tbody>
              ${programs.map(renderProgramRow).join('')}
            </tbody>
          </table>
        </div>
        <div class="panel-foot">
          <span class="text-muted text-sm" data-programs-count>${programs.length} program</span>
        </div>
      </div>`;

    const tbody = root.querySelector('[data-programs-tbody]');
    const searchInput = root.querySelector('[data-programs-search]');
    const catFilter = root.querySelector('[data-programs-filter-cat]');
    const statusFilter = root.querySelector('[data-programs-filter-status]');
    const countLabel = root.querySelector('[data-programs-count]');

    function rerender() {
      let list = MAKARA_STORE.getPrograms();
      const q = (searchInput.value || '').toLowerCase().trim();
      if (q) list = list.filter(p => p.title.toLowerCase().includes(q) || (p.trainer || '').toLowerCase().includes(q));
      if (catFilter.value !== 'all') list = list.filter(p => p.category === catFilter.value);
      if (statusFilter.value !== 'all') list = list.filter(p => p.status === statusFilter.value);
      tbody.innerHTML = list.map(renderProgramRow).join('');
      countLabel.textContent = list.length + ' program';
      bindRowActions();
    }
    [searchInput, catFilter, statusFilter].forEach(el => {
      el.addEventListener('input', rerender);
      el.addEventListener('change', rerender);
    });

    root.querySelector('[data-program-new]').addEventListener('click', () => openProgramModal(null));
    bindRowActions();
  }

  function renderProgramRow(p) {
    const cat = MAKARA_STORE.getCategory(p.category);
    return `<tr data-program-id="${p.id}">
      <td>
        <div class="cell-thumb">
          <div class="cell-thumb-icon">${MAKARA_UTILS.categoryIcon(p.category)}</div>
          <div>
            <div class="cell-strong">${MAKARA_UTILS.escape(p.title)}</div>
            <div class="text-muted text-xs">${MAKARA_UTILS.escape(p.trainer || '-')}</div>
          </div>
        </div>
      </td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(cat ? cat.name : '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.formatDate(p.startDate, 'short')}</td>
      <td class="hide-mobile">${p.registered || 0}/${p.quota}</td>
      <td><span class="status-pill ${p.status}">${MAKARA_UTILS.statusLabel(p.status)}</span></td>
      <td class="hide-mobile">${MAKARA_UTILS.methodLabel(p.method)}</td>
      <td>
        <div class="row-actions">
          <button class="action-btn view" data-view="${p.id}" aria-label="Lihat">${MAKARA_UTILS.icon('view')}</button>
          <button class="action-btn edit" data-edit="${p.id}" aria-label="Edit">${MAKARA_UTILS.icon('edit')}</button>
          <button class="action-btn delete" data-delete="${p.id}" aria-label="Hapus">${MAKARA_UTILS.icon('trash')}</button>
        </div>
      </td>
    </tr>`;
  }

  function bindRowActions() {
    document.querySelectorAll('[data-view]').forEach(b => {
      b.onclick = () => { window.open('training-detail.html?id=' + b.dataset.view, '_blank'); };
    });
    document.querySelectorAll('[data-edit]').forEach(b => {
      b.onclick = () => openProgramModal(b.dataset.edit);
    });
    document.querySelectorAll('[data-delete]').forEach(b => {
      b.onclick = () => deleteProgram(b.dataset.delete);
    });
  }

  function openProgramModal(id) {
    const prog = id ? MAKARA_STORE.getProgram(id) : null;
    const cats = MAKARA_STORE.CATEGORIES;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${prog ? 'Edit Program' : 'Tambah Program Pelatihan'}</h3>
        <button class="modal-close" aria-label="Tutup">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="program-form">
          <div class="form-section-title">Informasi Dasar</div>
          <div class="form-group">
            <label class="form-label">Judul Program <span class="req">*</span></label>
            <input class="form-control" name="title" required value="${MAKARA_UTILS.escape(prog?.title || '')}" placeholder="cth: Digital Marketing untuk UMKM">
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi <span class="req">*</span></label>
            <textarea class="form-control" name="description" rows="3" required placeholder="Deskripsi singkat program...">${MAKARA_UTILS.escape(prog?.description || '')}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Kategori <span class="req">*</span></label>
              <select class="form-control" name="category" required>
                ${cats.map(c => `<option value="${c.id}" ${prog?.category === c.id ? 'selected' : ''}>${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tipe Program</label>
              <select class="form-control" name="type">
                ${['bootcamp','workshop','webinar','seminar','mentoring','certification','incubation'].map(t => `<option value="${t}" ${prog?.type === t ? 'selected' : ''}>${MAKARA_UTILS.programTypeLabel(t)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Metode</label>
              <select class="form-control" name="method">
                <option value="online" ${prog?.method === 'online' ? 'selected' : ''}>Online</option>
                <option value="offline" ${prog?.method === 'offline' ? 'selected' : ''}>Offline</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tingkat</label>
              <select class="form-control" name="level">
                <option value="Pemula" ${prog?.level === 'Pemula' ? 'selected' : ''}>Pemula</option>
                <option value="Menengah" ${prog?.level === 'Menengah' ? 'selected' : ''}>Menengah</option>
                <option value="Lanjutan" ${prog?.level === 'Lanjutan' ? 'selected' : ''}>Lanjutan</option>
              </select>
            </div>
          </div>

          <div class="form-section-title">Jadwal & Kuota</div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Tanggal Mulai <span class="req">*</span></label>
              <input type="date" class="form-control" name="startDate" required value="${prog?.startDate || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Tanggal Selesai <span class="req">*</span></label>
              <input type="date" class="form-control" name="endDate" required value="${prog?.endDate || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Durasi</label>
              <input class="form-control" name="duration" value="${MAKARA_UTILS.escape(prog?.duration || '')}" placeholder="cth: 4 minggu">
            </div>
            <div class="form-group">
              <label class="form-label">Jadwal</label>
              <input class="form-control" name="schedule" value="${MAKARA_UTILS.escape(prog?.schedule || '')}" placeholder="cth: Senin & Rabu, 19.00 WIB">
            </div>
            <div class="form-group">
              <label class="form-label">Kuota Peserta</label>
              <input type="number" class="form-control" name="quota" min="1" value="${prog?.quota || 30}">
            </div>
            <div class="form-group">
              <label class="form-label">Tutup Pendaftaran</label>
              <input type="date" class="form-control" name="deadline" value="${prog?.deadline || ''}">
            </div>
          </div>

          <div class="form-section-title">Pembicara & Akses</div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Nama Pembicara / Mentor</label>
              <input class="form-control" name="trainer" value="${MAKARA_UTILS.escape(prog?.trainer || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Peran / Jabatan</label>
              <input class="form-control" name="trainerRole" value="${MAKARA_UTILS.escape(prog?.trainerRole || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Platform Meeting</label>
              <select class="form-control" name="meetingPlatform">
                <option value="" ${!prog?.meetingPlatform ? 'selected' : ''}>Tidak ada</option>
                <option value="Google Meet" ${prog?.meetingPlatform === 'Google Meet' ? 'selected' : ''}>Google Meet</option>
                <option value="Zoom" ${prog?.meetingPlatform === 'Zoom' ? 'selected' : ''}>Zoom</option>
                <option value="YouTube" ${prog?.meetingPlatform === 'YouTube' ? 'selected' : ''}>YouTube Live</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Link Meeting (Demo)</label>
              <input class="form-control" name="meetingLink" value="${MAKARA_UTILS.escape(prog?.meetingLink || '')}" placeholder="https://meet.google.com/...">
            </div>
            <div class="form-group full">
              <label class="form-label">Lokasi (untuk offline)</label>
              <input class="form-control" name="location" value="${MAKARA_UTILS.escape(prog?.location || '')}" placeholder="cth: Creative Hub Jakarta">
            </div>
          </div>

          <div class="form-section-title">Pengaturan Publikasi</div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Status Pendaftaran</label>
              <select class="form-control" name="status">
                <option value="open" ${prog?.status === 'open' ? 'selected' : ''}>Dibuka</option>
                <option value="closed" ${prog?.status === 'closed' ? 'selected' : ''}>Ditutup</option>
                <option value="draft" ${prog?.status === 'draft' ? 'selected' : ''}>Draf</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Biaya</label>
              <input class="form-control" name="price" value="${MAKARA_UTILS.escape(prog?.price || 'Gratis')}" placeholder="Gratis / Rp ...">
            </div>
            <div class="form-group">
              <label class="form-label">Tag (pisahkan dengan koma)</label>
              <input class="form-control" name="tags" value="${MAKARA_UTILS.escape((prog?.tags || []).join(', '))}" placeholder="Branding, Desain, ...">
            </div>
            <div class="form-group">
              <label class="form-label">Warna Thumbnail</label>
              <select class="form-control" name="thumbColor">
                ${['#D87355','#8B865C','#36856B','#0F1B36','#D3BBA3'].map(c => `<option value="${c}" ${prog?.thumbColor === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group full">
              <label style="display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);">
                <input type="checkbox" name="featured" ${prog?.featured ? 'checked' : ''}>
                Tampilkan sebagai program pilihan (featured)
              </label>
            </div>
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>${prog ? 'Simpan Perubahan' : 'Tambah Program'}</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const form = card.querySelector('#program-form');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const data = {
        id: prog ? prog.id : undefined,
        title: form.title.value.trim(),
        description: form.description.value.trim(),
        category: form.category.value,
        type: form.type.value,
        method: form.method.value,
        level: form.level.value,
        startDate: form.startDate.value,
        endDate: form.endDate.value,
        duration: form.duration.value.trim(),
        schedule: form.schedule.value.trim(),
        quota: parseInt(form.quota.value) || 30,
        deadline: form.deadline.value,
        trainer: form.trainer.value.trim(),
        trainerRole: form.trainerRole.value.trim(),
        meetingPlatform: form.meetingPlatform.value,
        meetingLink: form.meetingLink.value.trim(),
        location: form.location.value.trim(),
        status: form.status.value,
        price: form.price.value.trim(),
        tags: form.tags.value.split(',').map(s => s.trim()).filter(Boolean),
        thumbColor: form.thumbColor.value,
        featured: form.featured.checked,
        registered: prog ? prog.registered : 0,
      };
      MAKARA_STORE.saveProgram(data);
      MAKARA_UTILS.toast(prog ? 'Program berhasil diperbarui.' : 'Program baru berhasil ditambahkan.', 'success');
      close();
      renderProgramsTable();
    });
  }

  function deleteProgram(id) {
    const p = MAKARA_STORE.getProgram(id);
    if (!p) return;
    MAKARA_UTILS.confirmDialog(`Yakin ingin menghapus "${p.title}"? Pendaftaran dan sertifikat terkait juga akan dihapus.`, {
      title: 'Hapus Program', okText: 'Hapus', danger: true,
    }).then(ok => {
      if (ok) {
        MAKARA_STORE.deleteProgram(id);
        MAKARA_UTILS.toast('Program berhasil dihapus.', 'success');
        renderProgramsTable();
      }
    });
  }

  /* ---------- Events CRUD ---------- */
  function renderEventsTable() {
    const root = document.querySelector('[data-section="events"]');
    if (!root) return;
    const events = MAKARA_STORE.getEvents();
    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari acara..." data-events-search>
        </div>
        <button class="btn btn-primary" data-event-new>${MAKARA_UTILS.icon('plus')} Tambah Acara</button>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Acara</th>
                <th class="hide-mobile">Tanggal</th>
                <th class="hide-mobile">Pembicara</th>
                <th class="hide-mobile">Metode</th>
                <th class="hide-mobile">Peserta</th>
                <th>Status</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-events-tbody>
              ${events.map(renderEventRow).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    const tbody = root.querySelector('[data-events-tbody]');
    const search = root.querySelector('[data-events-search]');
    function rerender() {
      const q = (search.value || '').toLowerCase();
      const list = MAKARA_STORE.getEvents().filter(e => !q || e.title.toLowerCase().includes(q));
      tbody.innerHTML = list.map(renderEventRow).join('');
      bindEventActions();
    }
    search.addEventListener('input', rerender);
    root.querySelector('[data-event-new]').addEventListener('click', () => openEventModal(null));
    bindEventActions();
  }

  function renderEventRow(e) {
    return `<tr>
      <td>
        <div class="cell-thumb">
          <div class="cell-thumb-icon">${MAKARA_UTILS.icon('calendar')}</div>
          <div>
            <div class="cell-strong">${MAKARA_UTILS.escape(e.title)}</div>
            <div class="text-muted text-xs">${MAKARA_UTILS.escape(e.time || '')}</div>
          </div>
        </div>
      </td>
      <td class="hide-mobile">${MAKARA_UTILS.formatDate(e.date, 'short')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(e.speaker || '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.methodLabel(e.method)}</td>
      <td class="hide-mobile">${e.registered || 0}/${e.quota}</td>
      <td><span class="status-pill ${e.status}">${MAKARA_UTILS.statusLabel(e.status)}</span></td>
      <td>
        <div class="row-actions">
          <button class="action-btn edit" data-edit-event="${e.id}">${MAKARA_UTILS.icon('edit')}</button>
          <button class="action-btn delete" data-delete-event="${e.id}">${MAKARA_UTILS.icon('trash')}</button>
        </div>
      </td>
    </tr>`;
  }

  function bindEventActions() {
    document.querySelectorAll('[data-edit-event]').forEach(b => b.onclick = () => openEventModal(b.dataset.editEvent));
    document.querySelectorAll('[data-delete-event]').forEach(b => b.onclick = () => deleteEvent(b.dataset.deleteEvent));
  }

  function openEventModal(id) {
    const evt = id ? MAKARA_STORE.getEvent(id) : null;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${evt ? 'Edit Acara' : 'Tambah Acara'}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="event-form">
          <div class="form-group">
            <label class="form-label">Judul Acara <span class="req">*</span></label>
            <input class="form-control" name="title" required value="${MAKARA_UTILS.escape(evt?.title || '')}">
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Tipe</label>
              <select class="form-control" name="type">
                ${['webinar','seminar','workshop','mentoring','talkshow','info_session'].map(t => `<option value="${t}" ${evt?.type === t ? 'selected' : ''}>${MAKARA_UTILS.programTypeLabel(t)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Metode</label>
              <select class="form-control" name="method">
                <option value="online" ${evt?.method === 'online' ? 'selected' : ''}>Online</option>
                <option value="offline" ${evt?.method === 'offline' ? 'selected' : ''}>Offline</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tanggal <span class="req">*</span></label>
              <input type="date" class="form-control" name="date" required value="${evt?.date || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Waktu</label>
              <input class="form-control" name="time" value="${MAKARA_UTILS.escape(evt?.time || '')}" placeholder="19.00 - 21.00 WIB">
            </div>
            <div class="form-group">
              <label class="form-label">Kuota</label>
              <input type="number" class="form-control" name="quota" value="${evt?.quota || 100}">
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select class="form-control" name="status">
                <option value="open" ${evt?.status === 'open' ? 'selected' : ''}>Buka</option>
                <option value="closed" ${evt?.status === 'closed' ? 'selected' : ''}>Tutup</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi</label>
            <textarea class="form-control" name="description" rows="3">${MAKARA_UTILS.escape(evt?.description || '')}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Pembicara</label>
              <input class="form-control" name="speaker" value="${MAKARA_UTILS.escape(evt?.speaker || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Peran Pembicara</label>
              <input class="form-control" name="speakerRole" value="${MAKARA_UTILS.escape(evt?.speakerRole || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Lokasi</label>
              <input class="form-control" name="location" value="${MAKARA_UTILS.escape(evt?.location || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Platform</label>
              <select class="form-control" name="platform">
                <option value="" ${!evt?.platform ? 'selected' : ''}>Tidak ada</option>
                <option value="Zoom" ${evt?.platform === 'Zoom' ? 'selected' : ''}>Zoom</option>
                <option value="Google Meet" ${evt?.platform === 'Google Meet' ? 'selected' : ''}>Google Meet</option>
                <option value="YouTube" ${evt?.platform === 'YouTube' ? 'selected' : ''}>YouTube</option>
              </select>
            </div>
            <div class="form-group full">
              <label class="form-label">Link Meeting (Demo)</label>
              <input class="form-control" name="link" value="${MAKARA_UTILS.escape(evt?.link || '')}">
            </div>
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>${evt ? 'Simpan' : 'Tambah Acara'}</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#event-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const data = {
        id: evt ? evt.id : undefined,
        title: f.title.value.trim(),
        type: f.type.value,
        method: f.method.value,
        date: f.date.value,
        time: f.time.value.trim(),
        quota: parseInt(f.quota.value) || 100,
        status: f.status.value,
        description: f.description.value.trim(),
        speaker: f.speaker.value.trim(),
        speakerRole: f.speakerRole.value.trim(),
        location: f.location.value.trim(),
        platform: f.platform.value,
        link: f.link.value.trim(),
        registered: evt ? evt.registered : 0,
      };
      MAKARA_STORE.saveEvent(data);
      MAKARA_UTILS.toast(evt ? 'Acara berhasil diperbarui.' : 'Acara berhasil ditambahkan.', 'success');
      close();
      renderEventsTable();
    });
  }

  function deleteEvent(id) {
    const e = MAKARA_STORE.getEvent(id);
    if (!e) return;
    MAKARA_UTILS.confirmDialog(`Yakin ingin menghapus acara "${e.title}"?`, {
      title: 'Hapus Acara', okText: 'Hapus', danger: true,
    }).then(ok => {
      if (ok) {
        MAKARA_STORE.deleteEvent(id);
        MAKARA_UTILS.toast('Acara berhasil dihapus.', 'success');
        renderEventsTable();
      }
    });
  }

  /* ---------- Announcements CRUD ---------- */
  function renderAnnouncementsTable() {
    const root = document.querySelector('[data-section="announcements"]');
    if (!root) return;
    const anns = MAKARA_STORE.getAnnouncements();
    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari pengumuman..." data-ann-search>
        </div>
        <button class="btn btn-primary" data-ann-new>${MAKARA_UTILS.icon('plus')} Tulis Pengumuman</button>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Judul</th>
                <th class="hide-mobile">Kategori</th>
                <th class="hide-mobile">Tanggal</th>
                <th class="hide-mobile">Featured</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-ann-tbody>
              ${anns.map(renderAnnRow).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    const tbody = root.querySelector('[data-ann-tbody]');
    const search = root.querySelector('[data-ann-search]');
    function rerender() {
      const q = (search.value || '').toLowerCase();
      const list = MAKARA_STORE.getAnnouncements().filter(a => !q || a.title.toLowerCase().includes(q));
      tbody.innerHTML = list.map(renderAnnRow).join('');
      bindAnnActions();
    }
    search.addEventListener('input', rerender);
    root.querySelector('[data-ann-new]').addEventListener('click', () => openAnnModal(null));
    bindAnnActions();
  }

  function renderAnnRow(a) {
    return `<tr>
      <td>
        <div class="cell-thumb">
          <div class="cell-thumb-icon">${MAKARA_UTILS.icon('megaphone')}</div>
          <div>
            <div class="cell-strong">${MAKARA_UTILS.escape(a.title)}</div>
            <div class="text-muted text-xs">${MAKARA_UTILS.escape(a.excerpt || '').slice(0,60)}...</div>
          </div>
        </div>
      </td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(a.category || '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.formatDate(a.date, 'short')}</td>
      <td class="hide-mobile">${a.featured ? '<span class="badge badge-terra">Featured</span>' : '<span class="text-muted">-</span>'}</td>
      <td>
        <div class="row-actions">
          <button class="action-btn edit" data-edit-ann="${a.id}">${MAKARA_UTILS.icon('edit')}</button>
          <button class="action-btn delete" data-delete-ann="${a.id}">${MAKARA_UTILS.icon('trash')}</button>
        </div>
      </td>
    </tr>`;
  }

  function bindAnnActions() {
    document.querySelectorAll('[data-edit-ann]').forEach(b => b.onclick = () => openAnnModal(b.dataset.editAnn));
    document.querySelectorAll('[data-delete-ann]').forEach(b => b.onclick = () => deleteAnn(b.dataset.deleteAnn));
  }

  function openAnnModal(id) {
    const ann = id ? MAKARA_STORE.getAnnouncement(id) : null;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${ann ? 'Edit Pengumuman' : 'Tulis Pengumuman Baru'}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="ann-form">
          <div class="form-group">
            <label class="form-label">Judul <span class="req">*</span></label>
            <input class="form-control" name="title" required value="${MAKARA_UTILS.escape(ann?.title || '')}">
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Kategori</label>
              <input class="form-control" name="category" value="${MAKARA_UTILS.escape(ann?.category || '')}" placeholder="cth: Pengumuman Pelatihan">
            </div>
            <div class="form-group">
              <label class="form-label">Tanggal Publikasi</label>
              <input type="date" class="form-control" name="date" value="${ann?.date || new Date().toISOString().slice(0,10)}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Ringkasan (excerpt)</label>
            <textarea class="form-control" name="excerpt" rows="2">${MAKARA_UTILS.escape(ann?.excerpt || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Konten Lengkap</label>
            <textarea class="form-control" name="content" rows="6">${MAKARA_UTILS.escape(ann?.content || '')}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Warna Thumbnail</label>
              <select class="form-control" name="thumbColor">
                ${['#D87355','#8B865C','#36856B','#0F1B36','#D3BBA3'].map(c => `<option value="${c}" ${ann?.thumbColor === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label style="display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);padding-top:24px;">
                <input type="checkbox" name="featured" ${ann?.featured ? 'checked' : ''}>
                Tampilkan sebagai featured
              </label>
            </div>
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>${ann ? 'Simpan' : 'Publikasikan'}</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#ann-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const data = {
        id: ann ? ann.id : undefined,
        title: f.title.value.trim(),
        category: f.category.value.trim() || 'Pengumuman',
        date: f.date.value,
        excerpt: f.excerpt.value.trim(),
        content: f.content.value.trim(),
        thumbColor: f.thumbColor.value,
        featured: f.featured.checked,
      };
      MAKARA_STORE.saveAnnouncement(data);
      MAKARA_UTILS.toast(ann ? 'Pengumuman diperbarui.' : 'Pengumuman dipublikasikan.', 'success');
      close();
      renderAnnouncementsTable();
    });
  }

  function deleteAnn(id) {
    const a = MAKARA_STORE.getAnnouncement(id);
    if (!a) return;
    MAKARA_UTILS.confirmDialog(`Yakin ingin menghapus pengumuman "${a.title}"?`, {
      title: 'Hapus Pengumuman', okText: 'Hapus', danger: true,
    }).then(ok => {
      if (ok) {
        MAKARA_STORE.deleteAnnouncement(id);
        MAKARA_UTILS.toast('Pengumuman dihapus.', 'success');
        renderAnnouncementsTable();
      }
    });
  }

  /* ---------- Participants ---------- */
  function renderParticipants() {
    const root = document.querySelector('[data-section="participants"]');
    if (!root) return;
    const users = MAKARA_STORE.getUsers().filter(u => u.role !== 'admin');
    const enrolls = MAKARA_STORE.getEnrollments();
    const certs = MAKARA_STORE.getCertificates();

    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari peserta..." data-pt-search>
        </div>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Peserta</th>
                <th class="hide-mobile">Lokasi</th>
                <th class="hide-mobile">Minat</th>
                <th class="hide-mobile">Terdaftar</th>
                <th class="hide-mobile">Program Aktif</th>
                <th class="hide-mobile">Sertifikat</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-pt-tbody>
              ${users.map(u => {
                const uEnrs = enrolls.filter(e => e.userId === u.id);
                const active = uEnrs.filter(e => e.status === 'active').length;
                const uCerts = certs.filter(c => c.userId === u.id).length;
                const interests = (u.interests || []).map(i => MAKARA_STORE.getCategory(i)?.name).filter(Boolean);
                return `<tr>
                  <td>
                    <div class="cell-thumb">
                      <div class="sidebar-user-avatar" style="width:36px;height:36px;font-size:12px;">${MAKARA_UTILS.escape(u.avatarInitials)}</div>
                      <div>
                        <div class="cell-strong">${MAKARA_UTILS.escape(u.name)}</div>
                        <div class="text-muted text-xs">${MAKARA_UTILS.escape(u.email)}</div>
                      </div>
                    </div>
                  </td>
                  <td class="hide-mobile">${MAKARA_UTILS.escape(u.location || '-')}</td>
                  <td class="hide-mobile">${interests.length ? interests.slice(0,2).map(i => `<span class="badge badge-olive">${MAKARA_UTILS.escape(i)}</span>`).join(' ') : '<span class="text-muted">-</span>'}</td>
                  <td class="hide-mobile">${MAKARA_UTILS.formatDate(u.joinedAt, 'short')}</td>
                  <td class="hide-mobile">${active}</td>
                  <td class="hide-mobile">${uCerts}</td>
                  <td>
                    <div class="row-actions">
                      <button class="action-btn view" data-view-pt="${u.id}">${MAKARA_UTILS.icon('view')}</button>
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    const search = root.querySelector('[data-pt-search]');
    const tbody = root.querySelector('[data-pt-tbody]');
    search.addEventListener('input', () => {
      const q = search.value.toLowerCase();
      const list = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      tbody.innerHTML = list.map(u => {
        const uEnrs = enrolls.filter(e => e.userId === u.id);
        const active = uEnrs.filter(e => e.status === 'active').length;
        const uCerts = certs.filter(c => c.userId === u.id).length;
        const interests = (u.interests || []).map(i => MAKARA_STORE.getCategory(i)?.name).filter(Boolean);
        return `<tr>
          <td>
            <div class="cell-thumb">
              <div class="sidebar-user-avatar" style="width:36px;height:36px;font-size:12px;">${MAKARA_UTILS.escape(u.avatarInitials)}</div>
              <div>
                <div class="cell-strong">${MAKARA_UTILS.escape(u.name)}</div>
                <div class="text-muted text-xs">${MAKARA_UTILS.escape(u.email)}</div>
              </div>
            </div>
          </td>
          <td class="hide-mobile">${MAKARA_UTILS.escape(u.location || '-')}</td>
          <td class="hide-mobile">${interests.length ? interests.slice(0,2).map(i => `<span class="badge badge-olive">${MAKARA_UTILS.escape(i)}</span>`).join(' ') : '<span class="text-muted">-</span>'}</td>
          <td class="hide-mobile">${MAKARA_UTILS.formatDate(u.joinedAt, 'short')}</td>
          <td class="hide-mobile">${active}</td>
          <td class="hide-mobile">${uCerts}</td>
          <td><div class="row-actions"><button class="action-btn view" data-view-pt="${u.id}">${MAKARA_UTILS.icon('view')}</button></div></td>
        </tr>`;
      }).join('');
      bindViewPt();
    });
    function bindViewPt() {
      document.querySelectorAll('[data-view-pt]').forEach(b => b.onclick = () => openParticipantModal(b.dataset.viewPt));
    }
    bindViewPt();
  }

  function openParticipantModal(userId) {
    const user = MAKARA_STORE.getUser(userId);
    if (!user) return;
    const enrolls = MAKARA_STORE.getEnrollmentsByUser(userId);
    const certs = MAKARA_STORE.getCertificatesByUser(userId);
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Profil Peserta</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div class="profile-header" style="margin-bottom:18px;border:none;padding:0;">
          <div class="profile-avatar-lg">${MAKARA_UTILS.escape(user.avatarInitials)}</div>
          <div>
            <div class="profile-name">${MAKARA_UTILS.escape(user.name)}</div>
            <div class="profile-role">${MAKARA_UTILS.escape(user.email)}</div>
            <div class="profile-meta">
              ${user.location ? `<span>${MAKARA_UTILS.icon('location')} ${MAKARA_UTILS.escape(user.location)}</span>` : ''}
              <span>${MAKARA_UTILS.icon('calendar')} Bergabung ${MAKARA_UTILS.formatDate(user.joinedAt, 'short')}</span>
            </div>
          </div>
        </div>
        ${user.bio ? `<p style="color:var(--muted-gray);margin-bottom:16px;">${MAKARA_UTILS.escape(user.bio)}</p>` : ''}
        ${user.interests && user.interests.length ? `<div style="margin-bottom:16px;"><strong style="font-size:var(--fs-sm);">Minat:</strong> ${user.interests.map(i => `<span class="badge badge-olive">${MAKARA_UTILS.escape(MAKARA_STORE.getCategory(i)?.name || i)}</span>`).join(' ')}</div>` : ''}
        <div class="form-section-title">Program Terdaftar (${enrolls.length})</div>
        ${enrolls.length ? enrolls.map(e => {
          const p = MAKARA_STORE.getProgram(e.programId);
          if (!p) return '';
          return `<div class="learning-item">
            <div class="learning-thumb">${MAKARA_UTILS.categoryIcon(p.category)}</div>
            <div class="learning-info">
              <h4>${MAKARA_UTILS.escape(p.title)}</h4>
              <div class="learning-meta">${MAKARA_UTILS.escape(e.status)} • Progres ${e.progress}%</div>
              <div class="learning-progress"><div class="progress"><div class="progress-bar" style="width:${e.progress}%"></div></div></div>
            </div>
          </div>`;
        }).join('') : '<p class="text-muted text-sm">Belum ada program terdaftar.</p>'}
        <div class="form-section-title">Sertifikat (${certs.length})</div>
        ${certs.length ? certs.map(c => `<div class="cert-card" style="padding:12px;"><div class="cert-seal" style="width:36px;height:36px;">${MAKARA_UTILS.icon('award')}</div><div class="cert-info"><h4 style="font-size:var(--fs-sm);">${MAKARA_UTILS.escape(c.programTitle)}</h4><div class="cert-meta">${MAKARA_UTILS.formatDate(c.issuedAt, 'short')}</div></div></div>`).join('') : '<p class="text-muted text-sm">Belum ada sertifikat.</p>'}
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
  }

  /* ---------- Mentors Management ---------- */
  function renderMentorsTable() {
    const root = document.querySelector('[data-section="mentors"]');
    if (!root) return;
    const mentors = MAKARA_STORE.getMentors();
    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari mentor..." data-mentor-search>
        </div>
        <select class="filter-select" data-mentor-filter-cat>
          <option value="all">Semua Bidang</option>
          ${MAKARA_STORE.CATEGORIES.map(c => `<option value="${c.id}">${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
        </select>
        <button class="btn btn-primary" data-mentor-new>${MAKARA_UTILS.icon('plus')} Tambah Mentor</button>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th class="hide-mobile">Peran</th>
                <th class="hide-mobile">Bidang</th>
                <th class="hide-mobile">Lokasi</th>
                <th class="hide-mobile">Rating</th>
                <th class="hide-mobile">Sesi</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-mentor-tbody>
              ${mentors.map(renderMentorRow).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    const tbody = root.querySelector('[data-mentor-tbody]');
    const search = root.querySelector('[data-mentor-search]');
    const catFilter = root.querySelector('[data-mentor-filter-cat]');
    function rerender() {
      let list = MAKARA_STORE.getMentors();
      const q = (search.value || '').toLowerCase();
      if (q) list = list.filter(m => m.name.toLowerCase().includes(q) || (m.role || '').toLowerCase().includes(q));
      if (catFilter.value !== 'all') list = list.filter(m => (m.expertise || []).includes(catFilter.value));
      tbody.innerHTML = list.map(renderMentorRow).join('');
      bindMentorActions();
    }
    search.addEventListener('input', rerender);
    catFilter.addEventListener('change', rerender);
    root.querySelector('[data-mentor-new]').addEventListener('click', () => openMentorModal(null));
    bindMentorActions();
  }

  function renderMentorRow(m) {
    const cats = (m.expertise || []).map(id => MAKARA_STORE.getCategory(id)).filter(Boolean).map(c => c.name).join(', ');
    return `<tr>
      <td>
        <div class="cell-thumb">
          <div class="sidebar-user-avatar" style="width:36px;height:36px;font-size:12px;">${MAKARA_UTILS.escape(m.avatarInitials)}</div>
          <div>
            <div class="cell-strong">${MAKARA_UTILS.escape(m.name)}</div>
            <div class="text-muted text-xs">${MAKARA_UTILS.escape((m.skillsOffered || []).slice(0,3).join(', '))}</div>
          </div>
        </div>
      </td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(m.role || '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(cats || '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.escape(m.location || '-')}</td>
      <td class="hide-mobile">${MAKARA_UTILS.icon('star')} ${m.rating || 4.8}</td>
      <td class="hide-mobile">${m.sessionsCount || 0}</td>
      <td>
        <div class="row-actions">
          <button class="action-btn edit" data-edit-mentor="${m.id}">${MAKARA_UTILS.icon('edit')}</button>
          <button class="action-btn delete" data-delete-mentor="${m.id}">${MAKARA_UTILS.icon('trash')}</button>
        </div>
      </td>
    </tr>`;
  }

  function bindMentorActions() {
    document.querySelectorAll('[data-edit-mentor]').forEach(b => b.onclick = () => openMentorModal(b.dataset.editMentor));
    document.querySelectorAll('[data-delete-mentor]').forEach(b => b.onclick = () => deleteMentor(b.dataset.deleteMentor));
  }

  function openMentorModal(id) {
    const m = id ? MAKARA_STORE.getMentor(id) : null;
    const cats = MAKARA_STORE.CATEGORIES;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${m ? 'Edit Mentor' : 'Tambah Mentor'}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="mentor-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nama <span class="req">*</span></label>
              <input class="form-control" name="name" required value="${MAKARA_UTILS.escape(m?.name || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Peran/Jabatan</label>
              <input class="form-control" name="role" value="${MAKARA_UTILS.escape(m?.role || '')}" placeholder="cth: Senior Product Designer">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Bio</label>
            <textarea class="form-control" name="bio" rows="3">${MAKARA_UTILS.escape(m?.bio || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Bidang Keahlian (pilih satu atau beberapa)</label>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-height:160px;overflow:auto;padding:8px;border:1px solid var(--border-soft);border-radius:var(--r-md);">
              ${cats.map(c => `
                <label style="display:flex;gap:6px;align-items:center;font-size:var(--fs-xs);padding:4px;cursor:pointer;">
                  <input type="checkbox" name="expertise" value="${c.id}" ${(m?.expertise || []).includes(c.id) ? 'checked' : ''}>
                  <span>${MAKARA_UTILS.escape(c.name)}</span>
                </label>`).join('')}
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Lokasi</label>
              <input class="form-control" name="location" value="${MAKARA_UTILS.escape(m?.location || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Metode</label>
              <select class="form-control" name="method">
                <option value="online" ${m?.method === 'online' ? 'selected' : ''}>Online</option>
                <option value="offline" ${m?.method === 'offline' ? 'selected' : ''}>Offline</option>
                <option value="hybrid" ${m?.method === 'hybrid' ? 'selected' : ''}>Hybrid</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Rating</label>
              <input type="number" step="0.1" min="0" max="5" class="form-control" name="rating" value="${m?.rating || 4.8}">
            </div>
            <div class="form-group">
              <label class="form-label">Tarif</label>
              <input class="form-control" name="hourlyRate" value="${MAKARA_UTILS.escape(m?.hourlyRate || 'Gratis (demonstrasi)')}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Skills yang Disediakan (pisahkan koma)</label>
            <input class="form-control" name="skillsOffered" value="${MAKARA_UTILS.escape((m?.skillsOffered || []).join(', '))}" placeholder="cth: UI Design, Branding">
          </div>
          <div class="form-group">
            <label class="form-label">Jadwal Tersedia (pisahkan dengan ; )</label>
            <input class="form-control" name="available" value="${MAKARA_UTILS.escape((m?.available || []).join('; '))}" placeholder="cth: Senin 19.00-21.00; Rabu 19.00-21.00">
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>${m ? 'Simpan' : 'Tambah Mentor'}</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#mentor-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const expertise = Array.from(f.querySelectorAll('input[name="expertise"]:checked')).map(i => i.value);
      const initials = (f.name.value.trim().split(/\s+/).slice(0,2).map(w => w[0]).join('') || 'MR').toUpperCase();
      const data = {
        id: m ? m.id : undefined,
        name: f.name.value.trim(),
        role: f.role.value.trim(),
        bio: f.bio.value.trim(),
        expertise,
        location: f.location.value.trim(),
        method: f.method.value,
        rating: parseFloat(f.rating.value) || 4.8,
        hourlyRate: f.hourlyRate.value.trim(),
        skillsOffered: f.skillsOffered.value.split(',').map(s => s.trim()).filter(Boolean),
        available: f.available.value.split(';').map(s => s.trim()).filter(Boolean),
        avatarInitials: initials,
        sessionsCount: m ? m.sessionsCount : 0,
      };
      MAKARA_STORE.saveMentor(data);
      MAKARA_UTILS.toast(m ? 'Mentor diperbarui.' : 'Mentor ditambahkan.', 'success');
      close();
      renderMentorsTable();
    });
  }

  function deleteMentor(id) {
    const m = MAKARA_STORE.getMentor(id);
    if (!m) return;
    MAKARA_UTILS.confirmDialog(`Yakin ingin menghapus mentor "${m.name}"?`, { title: 'Hapus Mentor', okText: 'Hapus', danger: true }).then(ok => {
      if (ok) {
        MAKARA_STORE.deleteMentor(id);
        MAKARA_UTILS.toast('Mentor dihapus.', 'success');
        renderMentorsTable();
      }
    });
  }

  /* ---------- Certificates Management ---------- */
  function renderCertificatesTable() {
    const root = document.querySelector('[data-section="certificates"]');
    if (!root) return;
    const certs = MAKARA_STORE.getCertificates();
    root.innerHTML = `
      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari sertifikat..." data-cert-search>
        </div>
        <button class="btn btn-primary" data-cert-new>${MAKARA_UTILS.icon('plus')} Terbitkan Sertifikat</button>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Sertifikat</th>
                <th>Penerima</th>
                <th>Program</th>
                <th class="hide-mobile">Tanggal</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody data-cert-tbody>
              ${certs.length ? certs.map(renderCertRow).join('') : `<tr><td colspan="5"><div class="empty-state" style="padding:24px;"><h3>Belum ada sertifikat diterbitkan</h3><p>Terbitkan sertifikat untuk peserta yang telah menyelesaikan program.</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
    const tbody = root.querySelector('[data-cert-tbody]');
    const search = root.querySelector('[data-cert-search]');
    search.addEventListener('input', () => {
      const q = search.value.toLowerCase();
      const list = MAKARA_STORE.getCertificates().filter(c => {
        const u = MAKARA_STORE.getUser(c.userId);
        return (c.certificateNumber || '').toLowerCase().includes(q) ||
               (u && u.name.toLowerCase().includes(q)) ||
               (c.programTitle || '').toLowerCase().includes(q);
      });
      tbody.innerHTML = list.length ? list.map(renderCertRow).join('') : '<tr><td colspan="5" class="text-muted text-center" style="padding:16px;">Tidak ditemukan</td></tr>';
    });
    root.querySelector('[data-cert-new]').addEventListener('click', () => openCertModal(null));
    document.querySelectorAll('[data-delete-cert]').forEach(b => b.onclick = () => {
      MAKARA_UTILS.confirmDialog('Yakin ingin menghapus sertifikat ini?', { title: 'Hapus Sertifikat', okText: 'Hapus', danger: true }).then(ok => {
        if (ok) {
          MAKARA_STORE.deleteCertificate(b.dataset.deleteCert);
          MAKARA_UTILS.toast('Sertifikat dihapus.', 'success');
          renderCertificatesTable();
        }
      });
    });
  }

  function renderCertRow(c) {
    const u = MAKARA_STORE.getUser(c.userId);
    return `<tr>
      <td><span class="cert-id" style="font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:11px;">${MAKARA_UTILS.escape(c.certificateNumber)}</span></td>
      <td><div class="cell-strong">${MAKARA_UTILS.escape(u ? u.name : '-')}</div><div class="text-muted text-xs">${MAKARA_UTILS.escape(u ? u.email : '')}</div></td>
      <td>${MAKARA_UTILS.escape(c.programTitle)}</td>
      <td class="hide-mobile">${MAKARA_UTILS.formatDate(c.issuedAt, 'short')}</td>
      <td><div class="row-actions"><button class="action-btn delete" data-delete-cert="${c.id}">${MAKARA_UTILS.icon('trash')}</button></div></td>
    </tr>`;
  }

  function openCertModal(cert) {
    const users = MAKARA_STORE.getUsers().filter(u => u.role !== 'admin');
    const programs = MAKARA_STORE.getPrograms();
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Terbitkan Sertifikat Demonstrasi</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="cert-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Penerima <span class="req">*</span></label>
              <select class="form-control" name="userId" required>
                <option value="">Pilih peserta...</option>
                ${users.map(u => `<option value="${u.id}">${MAKARA_UTILS.escape(u.name)} (${MAKARA_UTILS.escape(u.email)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Program <span class="req">*</span></label>
              <select class="form-control" name="programId" required>
                <option value="">Pilih program...</option>
                ${programs.map(p => `<option value="${p.id}">${MAKARA_UTILS.escape(p.title)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Tanggal Terbit</label>
              <input type="date" class="form-control" name="issuedAt" value="${new Date().toISOString().slice(0,10)}">
            </div>
            <div class="form-group">
              <label class="form-label">Skor/Hasil</label>
              <input class="form-control" name="score" value="Lulus" placeholder="cth: Lulus, 95/100">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Skills yang Diperoleh (pisahkan koma)</label>
            <input class="form-control" name="skills" placeholder="cth: Branding, Visual Design">
          </div>
          <div class="form-hint">Nomor sertifikat akan di-generate otomatis dengan format KRT-YYYY-XXX-INI.</div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>Terbitkan Sertifikat</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#cert-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const userId = f.userId.value;
      const programId = f.programId.value;
      const user = MAKARA_STORE.getUser(userId);
      const prog = MAKARA_STORE.getProgram(programId);
      if (!user || !prog) { MAKARA_UTILS.toast('Penerima atau program tidak valid.', 'error'); return; }
      const year = new Date().getFullYear();
      const existingCount = MAKARA_STORE.getCertificates().length;
      const certNumber = `KRT-${year}-${String(existingCount + 1).padStart(3, '0')}-${user.avatarInitials || 'XX'}`;
      const skills = f.skills.value.split(',').map(s => s.trim()).filter(Boolean);
      const data = {
        userId,
        programId,
        programTitle: prog.title,
        issuedAt: f.issuedAt.value,
        certificateNumber: certNumber,
        trainer: prog.trainer || '-',
        score: f.score.value.trim(),
        skills,
      };
      MAKARA_STORE.saveCertificate(data);
      // Also bump enrollment to completed if active
      const enr = MAKARA_STORE.getEnrollment(userId, programId);
      if (enr && enr.status !== 'completed') {
        enr.status = 'completed';
        enr.progress = 100;
        enr.completedAt = f.issuedAt.value;
        MAKARA_STORE.saveEnrollment(enr);
      }
      MAKARA_UTILS.toast('Sertifikat demonstrasi diterbitkan.', 'success');
      close();
      renderCertificatesTable();
    });
  }

  /* ---------- Settings ---------- */
  function renderSettings() {
    const root = document.querySelector('[data-section="settings"]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    const storeInfo = Object.entries(MAKARA_STORE.KEYS).map(([k, v]) => {
      const data = localStorage.getItem(v);
      const count = data ? (() => { try { const j = JSON.parse(data); return Array.isArray(j) ? j.length : Object.keys(j).length; } catch { return 1; } })() : 0;
      return `<div class="detail-side-row"><span class="label">${k}</span><span class="value">${count} record</span></div>`;
    }).join('');

    root.innerHTML = `
      <div class="grid-2">
        <div class="panel">
          <div class="panel-head"><h3>Informasi Sistem</h3></div>
          <div class="panel-body">
            <div class="detail-side-row"><span class="label">Versi Skema Data</span><span class="value">${MAKARA_STORE.SCHEMA_VERSION}</span></div>
            <div class="detail-side-row"><span class="label">Admin Aktif</span><span class="value">${MAKARA_UTILS.escape(user ? user.email : '-')}</span></div>
            <div class="detail-side-row"><span class="label">WebGPU Didukung</span><span class="value">${MAKARA_ANIM.detectWebGPU() ? 'Ya' : 'Tidak'}</span></div>
            <div class="detail-side-row"><span class="label">Penyimpanan</span><span class="value">localStorage (frontend)</span></div>
            <div style="margin-top:12px;padding:12px;border-radius:var(--r-md);background:rgba(192,71,58,0.08);border:1px solid rgba(192,71,58,0.2);font-size:var(--fs-xs);">
              <strong>Catatan keamanan:</strong> Autentikasi pada platform demonstrasi ini menggunakan localStorage dan tidak aman untuk produksi. Pada implementasi produksi, gunakan server-side authentication, database, dan authorization yang sesuai.
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Manajemen Data</h3></div>
          <div class="panel-body">
            <p class="text-sm text-muted mb-4">Semua data platform tersimpan di browser localStorage. Kamu dapat mereset ke data awal kapan saja.</p>
            <div style="display:grid;gap:10px;">
              <button class="btn btn-outline" data-reset-demo>${MAKARA_UTILS.icon('trash')} Reset ke Data Awal</button>
              <button class="btn btn-outline" data-export-json>${MAKARA_UTILS.icon('download')} Ekspor Data (JSON)</button>
            </div>
          </div>
        </div>
      </div>

      <div class="panel mt-4">
        <div class="panel-head"><h3>Penyimpanan localStorage</h3></div>
        <div class="panel-body">
          <div>${storeInfo}</div>
        </div>
      </div>
    `;
    root.querySelector('[data-reset-demo]').addEventListener('click', () => {
      MAKARA_UTILS.confirmDialog('Semua perubahan akan hilang dan data dikembalikan ke kondisi awal. Lanjutkan?', {
        title: 'Reset Data Demonstrasi', okText: 'Reset', danger: true,
      }).then(ok => {
        if (ok) {
          MAKARA_STORE.resetAll();
          MAKARA_UTILS.toast('Data berhasil direset.', 'success');
          setTimeout(() => location.reload(), 800);
        }
      });
    });
    root.querySelector('[data-export-json]').addEventListener('click', () => {
      const data = {};
      Object.entries(MAKARA_STORE.KEYS).forEach(([k, v]) => {
        try { data[k] = JSON.parse(localStorage.getItem(v) || 'null'); } catch { data[k] = null; }
      });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kreativa-export-' + new Date().toISOString().slice(0,10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
      MAKARA_UTILS.toast('Data diekspor sebagai JSON.', 'success');
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    // If not logged in, show login form
    if (!MAKARA_AUTH.isLoggedIn() || !MAKARA_AUTH.isAdmin()) {
      renderLoginForm();
      return;
    }
    // Hide login, show app
    const login = document.querySelector('[data-admin-login]');
    if (login) login.classList.add('hidden');
    const app = document.querySelector('[data-admin-app]');
    if (app) app.classList.remove('hidden');

    renderLayout('overview');
    if (window.matchMedia('(max-width: 768px)').matches) {
      document.querySelector('.admin-layout')?.classList.add('sidebar-closed');
    }
    // Initial tab from URL hash
    const tab = (location.hash || '#overview').slice(1);
    switchTab(['overview','programs','events','mentors','announcements','participants','certificates','settings'].includes(tab) ? tab : 'overview');
  }

  function renderLoginForm() {
    const login = document.querySelector('[data-admin-login]');
    const app = document.querySelector('[data-admin-app]');
    if (app) app.classList.add('hidden');
    if (!login) return;
    login.classList.remove('hidden');
    login.innerHTML = `
      <div class="auth-page" style="min-height:100vh;">
        <aside class="auth-aside">
          <div>
            <div class="brand" style="margin-bottom:32px;">
              <div class="brand-mark">M</div>
              <div class="brand-text">
                <span class="brand-name">MAKARA</span>
                <span class="brand-sub">Admin • Makassar Kreatif</span>
              </div>
            </div>
            <h2>Panel Administrasi Platform</h2>
            <p>Kelola program pelatihan, acara, pengumuman, dan peserta dari satu dasbor terpadu.</p>
            <div class="auth-features">
              <div class="auth-feature">
                <div class="auth-feature-icon">${MAKARA_UTILS.icon('grid')}</div>
                <div>CRUD program, acara, dan pengumuman</div>
              </div>
              <div class="auth-feature">
                <div class="auth-feature-icon">${MAKARA_UTILS.icon('chart')}</div>
                <div>Analitik pendaftaran dan kategori populer</div>
              </div>
              <div class="auth-feature">
                <div class="auth-feature-icon">${MAKARA_UTILS.icon('shield')}</div>
                <div>Demonstration-only authentication</div>
              </div>
            </div>
          </div>
          <p class="text-xs" style="opacity:0.6;">Konsep demonstrasi. Bukan layanan resmi Kemenekraf.</p>
        </aside>
        <main class="auth-main">
          <div class="auth-card">
            <h1>Masuk ke Panel Admin</h1>
            <p class="auth-sub">Gunakan kredensial demonstrasi berikut untuk mengakses panel.</p>
            <form id="admin-login-form">
              <div class="form-group">
                <label class="form-label">Email</label>
                <input class="form-control" type="email" name="email" required value="admin@makara.demo">
              </div>
              <div class="form-group">
                <label class="form-label">Kata Sandi</label>
                <input class="form-control" type="password" name="password" required value="admin123">
              </div>
              <button type="submit" class="btn btn-primary btn-block btn-lg">Masuk sebagai Admin</button>
            </form>
            <div class="auth-demo-creds">
              <strong>Kredensial Demo:</strong>
              Email: <code>admin@makara.demo</code><br>
              Kata sandi: <code>admin123</code>
              <div style="margin-top:8px;font-style:italic;">Autentikasi berbasis localStorage, tidak aman untuk produksi.</div>
            </div>
            <a href="index.html" style="display:block;text-align:center;margin-top:16px;font-size:var(--fs-sm);color:var(--muted-gray);">&larr; Kembali ke situs publik</a>
          </div>
        </main>
      </div>`;
    const form = login.querySelector('#admin-login-form');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const res = MAKARA_AUTH.login(form.email.value, form.password.value);
      if (!res.ok) {
        MAKARA_UTILS.toast(res.error, 'error');
        return;
      }
      if (res.user.role !== 'admin') {
        MAKARA_AUTH.logout();
        MAKARA_UTILS.toast('Akun ini bukan admin. Gunakan kredensial admin.', 'error');
        return;
      }
      MAKARA_UTILS.toast('Selamat datang, ' + res.user.name, 'success');
      setTimeout(() => location.reload(), 600);
    });
  }

  // Listen for hash changes to support tab navigation via URL
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', () => {
      if (!MAKARA_AUTH.isLoggedIn() || !MAKARA_AUTH.isAdmin()) return;
      const tab = (location.hash || '#overview').slice(1);
      const allowed = ['overview','programs','events','mentors','announcements','participants','certificates','settings'];
      if (allowed.includes(tab)) switchTab(tab);
    });
  }

  return { boot, switchTab };
})();
