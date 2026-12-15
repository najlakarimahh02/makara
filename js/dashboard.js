/* =============================================================
   MAKARA — dashboard.js
   User dashboard: overview, my learning, certificates, profile,
   notifications. Shared sidebar renderer for all dashboard pages.
   ============================================================= */

const MAKARA_DASH = (function () {

  /* ---------- Shared sidebar ---------- */
  function renderSidebar(activeKey) {
    const sidebars = document.querySelectorAll('[data-dash-sidebar]');
    if (!sidebars.length) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;

    const navItems = [
      { key: 'overview', label: 'Dashboard', href: 'dashboard.html', icon: 'home' },
      { key: 'recommendations', label: 'Rekomendasi', href: 'recommendations.html', icon: 'sparkles' },
      { key: 'learning', label: 'My Learning', href: 'my-learning.html', icon: 'graduation' },
      { key: 'calendar', label: 'Kalender', href: 'calendar.html', icon: 'calendar' },
      { key: 'progress', label: 'Progres Kompetensi', href: 'progress.html', icon: 'chart' },
      { key: 'assessment', label: 'Skill Assessment', href: 'assessment.html', icon: 'target' },
      { key: 'certs', label: 'Sertifikat', href: 'certificates.html', icon: 'award' },
      { key: 'portfolio', label: 'Portofolio', href: 'portfolio.html', icon: 'book' },
      { key: 'mentoring', label: 'Mentoring', href: 'mentoring.html', icon: 'users' },
      { key: 'community', label: 'Komunitas', href: 'community.html', icon: 'megaphone' },
      { key: 'catalog', label: 'Katalog Pelatihan', href: 'training.html', icon: 'grid' },
      { key: 'events', label: 'Acara Mendatang', href: 'events.html', icon: 'calendar' },
    ];
    const adminItems = user.role === 'admin' ? [
      { key: 'admin', label: 'Panel Admin', href: 'admin.html', icon: 'shield' },
    ] : [];

    sidebars.forEach(s => {
      s.innerHTML = `
        <div class="sidebar-brand">
          <a href="index.html" class="brand" style="gap:8px;">
            <div class="brand-mark">M</div>
            <div class="brand-text">
              <span class="brand-name">MAKARA</span>
              <span class="brand-sub">Makassar Kreatif</span>
            </div>
          </a>
        </div>
        <div class="sidebar-section">
          <div class="sidebar-label">Menu Utama</div>
          <nav class="sidebar-nav">
            ${navItems.map(i => `
              <a href="${i.href}" class="sidebar-link ${activeKey === i.key ? 'active' : ''}">${MAKARA_UTILS.icon(i.icon)} <span>${i.label}</span></a>`).join('')}
            ${adminItems.map(i => `
              <a href="${i.href}" class="sidebar-link ${activeKey === i.key ? 'active' : ''}">${MAKARA_UTILS.icon(i.icon)} <span>${i.label}</span></a>`).join('')}
          </nav>
        </div>
        <div class="sidebar-section">
          <div class="sidebar-label">Akun</div>
          <nav class="sidebar-nav">
            <a href="#" class="sidebar-link" data-profile>${MAKARA_UTILS.icon('user')} <span>Profil Saya</span></a>
            <a href="index.html" class="sidebar-link">${MAKARA_UTILS.icon('home')} <span>Kembali ke Situs</span></a>
            <a href="#" class="sidebar-link" data-logout>${MAKARA_UTILS.icon('logout')} <span>Keluar</span></a>
          </nav>
        </div>
        <div class="sidebar-foot">
          <div class="sidebar-user" data-user-menu>
            <div class="sidebar-user-avatar">${MAKARA_UTILS.escape(user.avatarInitials || user.name.slice(0,2).toUpperCase())}</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${MAKARA_UTILS.escape(user.name)}</div>
              <div class="sidebar-user-email">${MAKARA_UTILS.escape(user.email)}</div>
            </div>
          </div>
        </div>`;
    });

    // Logout handlers
    document.querySelectorAll('[data-logout]').forEach(b => {
      b.addEventListener('click', e => {
        e.preventDefault();
        MAKARA_AUTH.logout();
        MAKARA_UTILS.toast('Anda telah keluar dari akun.', 'success');
        setTimeout(() => window.location.href = 'index.html', 600);
      });
    });

    // Profile handler
    document.querySelectorAll('[data-profile]').forEach(b => {
      b.addEventListener('click', e => {
        e.preventDefault();
        openProfileModal();
      });
    });

    // User menu — toggle small menu (just logout)
    document.querySelectorAll('[data-user-menu]').forEach(b => {
      b.addEventListener('click', () => {
        MAKARA_AUTH.logout();
        MAKARA_UTILS.toast('Anda telah keluar dari akun.', 'success');
        setTimeout(() => window.location.href = 'index.html', 600);
      });
    });
  }

  function renderTopbar(activeKey, pageTitle) {
    const topbars = document.querySelectorAll('[data-dash-topbar]');
    if (!topbars.length) return;
    const user = MAKARA_AUTH.getCurrentUser();
    topbars.forEach(t => {
      t.innerHTML = `
        <button class="icon-btn mobile-menu-btn" data-sidebar-toggle aria-label="Toggle menu">${MAKARA_UTILS.icon('menu')}</button>
        <div class="dash-search">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari pelatihan, acara, materi..." aria-label="Cari" data-dash-search-input>
        </div>
        <div class="dash-topbar-actions">
          <button class="icon-btn" data-notif-btn aria-label="Notifikasi">
            ${MAKARA_UTILS.icon('bell')}
            <span class="dot" data-notif-dot></span>
          </button>
          <a href="index.html" class="icon-btn" aria-label="Beranda">${MAKARA_UTILS.icon('home')}</a>
        </div>`;
    });

    // Sidebar toggle (mobile)
    document.querySelectorAll('[data-sidebar-toggle]').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelector('.dash-layout')?.classList.toggle('sidebar-closed');
        document.querySelector('.admin-layout')?.classList.toggle('sidebar-closed');
        document.querySelector('.sidebar-backdrop')?.classList.toggle('show');
      });
    });
    const backdrop = document.querySelector('.sidebar-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', () => {
        document.querySelector('.dash-layout')?.classList.add('sidebar-closed');
        document.querySelector('.admin-layout')?.classList.add('sidebar-closed');
        backdrop.classList.remove('show');
      });
    }

    // Dash search → redirect to catalog with query
    document.querySelectorAll('[data-dash-search-input]').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' && inp.value.trim()) {
          window.location.href = 'training.html?q=' + encodeURIComponent(inp.value.trim());
        }
      });
    });

    // Notif button → open notifications modal
    document.querySelectorAll('[data-notif-btn]').forEach(b => {
      b.addEventListener('click', () => openNotificationsModal(user ? user.id : null));
    });
    updateNotifDot(user ? user.id : null);
  }

  function updateNotifDot(userId) {
    if (!userId) return;
    const unread = MAKARA_STORE.getNotifications(userId).filter(n => !n.read).length;
    document.querySelectorAll('[data-notif-dot]').forEach(d => {
      d.style.display = unread > 0 ? 'block' : 'none';
    });
  }

  /* ---------- Notifications modal ---------- */
  function openNotificationsModal(userId) {
    if (!userId) return;
    const list = MAKARA_STORE.getNotifications(userId);
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Notifikasi</h3>
        <button class="modal-close" aria-label="Tutup">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body" style="max-height:60vh;overflow:auto;">
        ${list.length ? list.map(n => `
          <div class="notif-item">
            <div class="notif-icon ${n.type === 'cert' ? 'terra' : n.type === 'session' ? '' : n.type === 'material' ? 'green' : ''}">${MAKARA_UTILS.icon(n.type === 'cert' ? 'award' : n.type === 'session' ? 'video' : n.type === 'material' ? 'book' : 'bell')}</div>
            <div class="notif-content">
              <h5>${MAKARA_UTILS.escape(n.title)}</h5>
              <p>${MAKARA_UTILS.escape(n.body)}</p>
              <div class="notif-time">${MAKARA_UTILS.escape(n.time)}</div>
            </div>
          </div>`).join('') : `<div class="empty-state"><h3>Tidak ada notifikasi</h3></div>`}
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
        ${list.length ? '<button class="btn btn-primary" data-mark-all>Tandai semua dibaca</button>' : ''}
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    const markAll = card.querySelector('[data-mark-all]');
    if (markAll) {
      markAll.addEventListener('click', () => {
        MAKARA_STORE.markAllNotificationsRead(userId);
        updateNotifDot(userId);
        close();
        MAKARA_UTILS.toast('Semua notifikasi ditandai dibaca.', 'success');
      });
    }
  }

  /* ---------- Profile modal ---------- */
  function openProfileModal() {
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    const cats = MAKARA_STORE.CATEGORIES;
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Profil Saya</h3>
        <button class="modal-close" aria-label="Tutup">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div class="profile-header" style="margin-bottom:18px;border:none;padding:0;">
          <div class="profile-avatar-lg">${MAKARA_UTILS.escape(user.avatarInitials)}</div>
          <div>
            <div class="profile-name">${MAKARA_UTILS.escape(user.name)}</div>
            <div class="profile-role">${MAKARA_UTILS.escape(user.email)}</div>
            <div class="profile-meta">
              ${user.location ? `<span>${MAKARA_UTILS.icon('location')} ${MAKARA_UTILS.escape(user.location)}</span>` : ''}
              <span>${MAKARA_UTILS.icon('calendar')} Bergabung sejak ${MAKARA_UTILS.formatDate(user.joinedAt, 'short')}</span>
            </div>
          </div>
        </div>
        <form id="profile-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nama Lengkap <span class="req">*</span></label>
              <input class="form-control" name="name" required value="${MAKARA_UTILS.escape(user.name)}">
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-control" name="email" value="${MAKARA_UTILS.escape(user.email)}" disabled>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Lokasi</label>
              <input class="form-control" name="location" value="${MAKARA_UTILS.escape(user.location || '')}" placeholder="Kota, Indonesia">
            </div>
            <div class="form-group">
              <label class="form-label">Level Skill Saat Ini</label>
              <select class="form-control" name="currentLevel">
                <option value="Pemula" ${user.currentLevel === 'Pemula' ? 'selected' : ''}>Pemula</option>
                <option value="Menengah" ${user.currentLevel === 'Menengah' ? 'selected' : ''}>Menengah</option>
                <option value="Lanjutan" ${user.currentLevel === 'Lanjutan' ? 'selected' : ''}>Lanjutan</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Bio Singkat</label>
            <textarea class="form-control" name="bio" rows="3" placeholder="Ceritakan sedikit tentang dirimu...">${MAKARA_UTILS.escape(user.bio || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Subsektor Ekonomi Kreatif Diminati</label>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
              ${cats.map(c => `
                <label style="display:flex;gap:8px;align-items:center;font-size:var(--fs-sm);padding:6px;border-radius:6px;cursor:pointer;">
                  <input type="checkbox" name="interests" value="${c.id}" ${(user.interests||[]).includes(c.id) ? 'checked' : ''}>
                  <span>${MAKARA_UTILS.escape(c.name)}</span>
                </label>`).join('')}
            </div>
            <div class="form-hint">Digunakan untuk rekomendasi pelatihan personal.</div>
          </div>
          <div class="form-group">
            <label class="form-label">Tujuan Profesional</label>
            <textarea class="form-control" name="goals" rows="2" placeholder="Apa tujuan profesional kamu?">${MAKARA_UTILS.escape(user.goals || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Skills yang Ingin Dikembangkan (pisahkan dengan koma)</label>
            <input class="form-control" name="desiredSkills" value="${MAKARA_UTILS.escape((user.desiredSkills || []).join(', '))}" placeholder="UI Design, Branding, Storytelling">
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>Simpan Perubahan</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const form = card.querySelector('#profile-form');
      const interests = Array.from(form.querySelectorAll('input[name="interests"]:checked')).map(i => i.value);
      const desiredSkills = form.querySelector('[name="desiredSkills"]').value.split(',').map(s => s.trim()).filter(Boolean);
      const res = MAKARA_AUTH.updateProfile(user.id, {
        name: form.querySelector('[name="name"]').value.trim(),
        location: form.querySelector('[name="location"]').value.trim(),
        currentLevel: form.querySelector('[name="currentLevel"]').value,
        bio: form.querySelector('[name="bio"]').value.trim(),
        goals: form.querySelector('[name="goals"]').value.trim(),
        interests,
        desiredSkills,
        avatarInitials: form.querySelector('[name="name"]').value.trim().split(/\s+/).slice(0,2).map(w => w[0]).join('').toUpperCase() || 'KR',
      });
      if (res.ok) {
        MAKARA_UTILS.toast('Profil berhasil diperbarui.', 'success');
        close();
        // Re-render sidebar
        renderSidebar(document.body.dataset.dashPage);
        // Reload page-specific bits if needed
        if (typeof onPageProfileUpdate === 'function') onPageProfileUpdate();
      } else {
        MAKARA_UTILS.toast(res.error || 'Gagal menyimpan profil.', 'error');
      }
    });
  }

  /* ---------- Recommendation engine (rule-based) ---------- */
  function recommendPrograms(user, limit) {
    if (!user) return [];
    const programs = MAKARA_STORE.getPrograms();
    const enrolledIds = MAKARA_STORE.getEnrollmentsByUser(user.id).map(e => e.programId);
    const scored = programs
      .filter(p => !enrolledIds.includes(p.id) && p.status === 'open')
      .map(p => {
        let score = 0;
        if ((user.interests || []).includes(p.category)) score += 50;
        if (user.currentLevel && p.level === user.currentLevel) score += 20;
        if (user.currentLevel === 'Pemula' && p.level === 'Pemula') score += 10;
        if ((p.tags || []).some(t => (user.desiredSkills || []).some(s => t.toLowerCase().includes(s.toLowerCase())))) score += 30;
        if (p.featured) score += 5;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, limit || 3).map(s => s.p);
  }

  /* ---------- Dashboard overview render ---------- */
  function renderOverview() {
    const root = document.querySelector('[data-dash-overview]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;

    const enrolls = MAKARA_STORE.getEnrollmentsByUser(user.id);
    const active = enrolls.filter(e => e.status === 'active');
    const completed = enrolls.filter(e => e.status === 'completed');
    const upcoming = enrolls.filter(e => e.status === 'upcoming');
    const certs = MAKARA_STORE.getCertificatesByUser(user.id);
    const recs = recommendPrograms(user, 3);
    const assessment = MAKARA_STORE.getAssessmentByUser(user.id);
    const portfolios = MAKARA_STORE.getPortfoliosByUser(user.id);

    const firstName = user.name.split(' ')[0];
    const avgProgress = active.length ? Math.round(active.reduce((s, e) => s + (e.progress || 0), 0) / active.length) : 0;

    // Build next-steps prompt if profile is incomplete
    const needsOnboarding = !user.location || !user.interests || !user.interests.length;
    const needsAssessment = !assessment;
    const needsPortfolio = !portfolios.length;

    const nextStepsHtml = (needsOnboarding || needsAssessment || needsPortfolio) ? `
      <div class="bento-card mb-5" style="background: linear-gradient(135deg, rgba(216,115,85,0.06), rgba(139,134,92,0.04)); border: 1px solid rgba(216,115,85,0.2);">
        <div class="bento-card-head">
          <h3>Lanjutkan Perjalananmu</h3>
        </div>
        <p class="text-sm text-muted mb-4">Lengkapi langkah-langkah berikut untuk memaksimalkan pengalaman belajar di MAKARA.</p>
        <div class="grid-3">
          ${needsOnboarding ? `
            <div style="padding:14px;background:var(--white);border-radius:var(--r-md);border:1px solid var(--border-soft);">
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                <div class="stat-icon navy" style="width:36px;height:36px;">${MAKARA_UTILS.icon('user')}</div>
                <strong style="font-family:var(--font-head);font-size:var(--fs-sm);">Lengkapi Profil</strong>
              </div>
              <p class="text-xs text-muted mb-3">Tambahkan minat, level, dan tujuan profesional untuk rekomendasi yang relevan.</p>
              <a href="onboarding.html" class="btn btn-primary btn-sm btn-block">Mulai Onboarding</a>
            </div>` : ''}
          ${needsAssessment ? `
            <div style="padding:14px;background:var(--white);border-radius:var(--r-md);border:1px solid var(--border-soft);">
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                <div class="stat-icon terra" style="width:36px;height:36px;">${MAKARA_UTILS.icon('target')}</div>
                <strong style="font-family:var(--font-head);font-size:var(--fs-sm);">Skill Assessment</strong>
              </div>
              <p class="text-xs text-muted mb-3">Identifikasi tingkat keterampilan dan kesenjangan kompetensi kamu.</p>
              <a href="assessment.html" class="btn btn-primary btn-sm btn-block">Ikuti Asesmen</a>
            </div>` : ''}
          ${needsPortfolio ? `
            <div style="padding:14px;background:var(--white);border-radius:var(--r-md);border:1px solid var(--border-soft);">
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                <div class="stat-icon olive" style="width:36px;height:36px;">${MAKARA_UTILS.icon('book')}</div>
                <strong style="font-family:var(--font-head);font-size:var(--fs-sm);">Portofolio Pertama</strong>
              </div>
              <p class="text-xs text-muted mb-3">Dokumentasikan karya atau proyek kreatif pertamamu.</p>
              <a href="portfolio.html" class="btn btn-primary btn-sm btn-block">Tambah Karya</a>
            </div>` : ''}
        </div>
      </div>` : '';

    root.innerHTML = `
      <div class="welcome-banner">
        <h1>Selamat datang kembali, ${MAKARA_UTILS.escape(firstName)}!</h1>
        <p>Lanjutkan perjalanan belajarmu hari ini. Kamu memiliki ${active.length} program aktif dan ${certs.length} sertifikat yang telah diterbitkan.</p>
        <div class="welcome-stats">
          <div class="welcome-stat">
            <div class="welcome-stat-num">${active.length}</div>
            <div class="welcome-stat-label">Program Aktif</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-num">${upcoming.length}</div>
            <div class="welcome-stat-label">Sesi Mendatang</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-num">${avgProgress}%</div>
            <div class="welcome-stat-label">Rata-rata Progres</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-num">${certs.length}</div>
            <div class="welcome-stat-label">Sertifikat</div>
          </div>
        </div>
      </div>

      ${nextStepsHtml}

      <div class="bento">
        <div class="bento-card bento-col-span-2">
          <div class="bento-card-head">
            <h3>Rekomendasi Pelatihan untukmu</h3>
            <a href="training.html">Lihat semua</a>
          </div>
          ${recs.length ? `
            <div class="training-grid">
              ${recs.map(p => MAKARA_TRAINING.renderCard(p)).join('')}
            </div>` : `
            <div class="empty-state">
              <div class="empty-state-icon">${MAKARA_UTILS.icon('sparkles')}</div>
              <h3>Lengkapi profilmu untuk rekomendasi</h3>
              <p>Pilih subsektor ekonomi kreatif yang diminati di profilmu untuk mendapatkan rekomendasi pelatihan yang relevan.</p>
              <button class="btn btn-primary mt-4" data-profile>Lengkapi Profil</button>
            </div>`}
        </div>

        <div class="bento-card">
          <div class="bento-card-head">
            <h3>Jadwal Mendatang</h3>
          </div>
          ${renderUpcomingSchedule(user)}
        </div>

        <div class="bento-card bento-col-span-2">
          <div class="bento-card-head">
            <h3>Belajar Aktif</h3>
            <a href="my-learning.html">Lihat semua</a>
          </div>
          ${active.length ? active.slice(0, 3).map(e => renderLearningItem(e)).join('') : `
            <div class="empty-state">
              <div class="empty-state-icon">${MAKARA_UTILS.icon('graduation')}</div>
              <h3>Belum ada program aktif</h3>
              <p>Mulai jelajahi katalog pelatihan dan daftar program pertamamu.</p>
              <a href="training.html" class="btn btn-primary mt-4">Jelajahi Katalog</a>
            </div>`}
        </div>

        <div class="bento-card">
          <div class="bento-card-head">
            <h3>Sertifikat Terbaru</h3>
            <a href="certificates.html">Lihat semua</a>
          </div>
          ${certs.length ? certs.slice(0, 2).map(renderCertItem).join('') : `
            <div class="empty-state">
              <div class="empty-state-icon">${MAKARA_UTILS.icon('award')}</div>
              <h3>Belum ada sertifikat</h3>
              <p>Selesaikan program pelatihan untuk mendapatkan sertifikat digital.</p>
            </div>`}
        </div>
      </div>`;

    // Bind profile buttons rendered in empty states
    root.querySelectorAll('[data-profile]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); openProfileModal();
    }));
    // Bind meeting link buttons
    root.querySelectorAll('[data-meeting-link]').forEach(b => {
      b.addEventListener('click', () => {
        MAKARA_UTILS.toast('Membuka tautan demo sesi...', 'info');
      });
    });

    MAKARA_UTILS.initReveal();
  }

  function renderLearningItem(enr) {
    const prog = MAKARA_STORE.getProgram(enr.programId);
    if (!prog) return '';
    const cat = MAKARA_STORE.getCategory(prog.category);
    return `<div class="learning-item">
      <div class="learning-thumb">${MAKARA_UTILS.categoryIcon(prog.category)}</div>
      <div class="learning-info">
        <h4>${MAKARA_UTILS.escape(prog.title)}</h4>
        <div class="learning-meta">${MAKARA_UTILS.escape(cat ? cat.name : '')} • ${MAKARA_UTILS.formatDate(prog.startDate, 'short')} • ${enr.materialsCompleted}/${enr.materialsTotal} materi</div>
        <div class="learning-progress">
          <div class="progress"><div class="progress-bar" style="width:${enr.progress}%"></div></div>
        </div>
      </div>
      <div class="learning-actions">
        ${prog.meetingLink ? `<a href="${prog.meetingLink}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" data-meeting-link>${MAKARA_UTILS.icon('video')} Gabung</a>` : ''}
        <a href="training-detail.html?id=${prog.id}" class="btn btn-outline btn-sm">Detail</a>
      </div>
    </div>`;
  }

  function renderUpcomingSchedule(user) {
    // Combine upcoming sessions from enrolled programs (simple demo)
    const enrolls = MAKARA_STORE.getEnrollmentsByUser(user.id);
    const items = enrolls
      .filter(e => e.status === 'active' || e.status === 'upcoming')
      .map(e => {
        const p = MAKARA_STORE.getProgram(e.programId);
        if (!p) return null;
        return { date: p.startDate, time: p.schedule || '', title: p.title, type: p.method };
      })
      .filter(Boolean)
      .sort((a,b) => new Date(a.date) - new Date(b.date))
      .slice(0, 4);

    if (!items.length) {
      return `<div class="empty-state">
        <div class="empty-state-icon">${MAKARA_UTILS.icon('calendar')}</div>
        <h3>Tidak ada jadwal mendatang</h3>
        <p>Jadwal sesi akan muncul di sini setelah kamu terdaftar program aktif.</p>
      </div>`;
    }

    return `<div>${items.map(it => `
      <div class="schedule-item">
        <div class="schedule-time">${MAKARA_UTILS.formatDate(it.date, 'short').split(' ').slice(0,2).join(' ')}</div>
        <div class="schedule-info">
          <h5>${MAKARA_UTILS.escape(it.title)}</h5>
          <p>${MAKARA_UTILS.escape(it.time || it.type || '')}</p>
        </div>
      </div>`).join('')}</div>`;
  }

  function renderCertItem(cert) {
    return `<div class="cert-card">
      <div class="cert-seal">${MAKARA_UTILS.icon('award')}</div>
      <div class="cert-info">
        <h4>${MAKARA_UTILS.escape(cert.programTitle)}</h4>
        <div class="cert-meta">Diterbitkan ${MAKARA_UTILS.formatDate(cert.issuedAt, 'short')}</div>
        <div class="cert-meta cert-id">No: ${MAKARA_UTILS.escape(cert.certificateNumber)}</div>
      </div>
    </div>`;
  }

  /* ---------- My Learning page ---------- */
  function renderMyLearning() {
    const root = document.querySelector('[data-my-learning]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    const enrolls = MAKARA_STORE.getEnrollmentsByUser(user.id);
    const active = enrolls.filter(e => e.status === 'active');
    const upcoming = enrolls.filter(e => e.status === 'upcoming');
    const completed = enrolls.filter(e => e.status === 'completed');

    root.innerHTML = `
      <div class="bento-card mb-6">
        <div class="bento-card-head">
          <h3>Ringkasan Belajar</h3>
        </div>
        <div class="welcome-stats" style="margin-top:0;">
          <div class="welcome-stat" style="background: var(--surface-2);">
            <div class="welcome-stat-num" style="color: var(--text-dark);">${active.length}</div>
            <div class="welcome-stat-label" style="color: var(--muted-gray);">Aktif</div>
          </div>
          <div class="welcome-stat" style="background: var(--surface-2);">
            <div class="welcome-stat-num" style="color: var(--text-dark);">${upcoming.length}</div>
            <div class="welcome-stat-label" style="color: var(--muted-gray);">Mendatang</div>
          </div>
          <div class="welcome-stat" style="background: var(--surface-2);">
            <div class="welcome-stat-num" style="color: var(--text-dark);">${completed.length}</div>
            <div class="welcome-stat-label" style="color: var(--muted-gray);">Selesai</div>
          </div>
          <div class="welcome-stat" style="background: var(--surface-2);">
            <div class="welcome-stat-num" style="color: var(--text-dark);">${enrolls.length}</div>
            <div class="welcome-stat-label" style="color: var(--muted-gray);">Total</div>
          </div>
        </div>
      </div>

      <div class="panel mb-6">
        <div class="panel-head"><h3>Belajar Aktif</h3></div>
        <div class="panel-body">
          ${active.length ? active.map(renderLearningItem).join('') : `
            <div class="empty-state">
              <div class="empty-state-icon">${MAKARA_UTILS.icon('graduation')}</div>
              <h3>Belum ada program aktif</h3>
              <p>Jelajahi katalog dan mulai program pelatihan baru.</p>
              <a href="training.html" class="btn btn-primary mt-4">Jelajahi Katalog</a>
            </div>`}
        </div>
      </div>

      ${upcoming.length ? `
        <div class="panel mb-6">
          <div class="panel-head"><h3>Akan Datang</h3></div>
          <div class="panel-body">${upcoming.map(renderLearningItem).join('')}</div>
        </div>` : ''}

      ${completed.length ? `
        <div class="panel">
          <div class="panel-head"><h3>Selesai</h3></div>
          <div class="panel-body">${completed.map(e => {
            const p = MAKARA_STORE.getProgram(e.programId);
            if (!p) return '';
            return `<div class="learning-item">
              <div class="learning-thumb" style="background: var(--success-green);">${MAKARA_UTILS.icon('check')}</div>
              <div class="learning-info">
                <h4>${MAKARA_UTILS.escape(p.title)}</h4>
                <div class="learning-meta">Selesai pada ${MAKARA_UTILS.formatDate(e.completedAt || p.endDate, 'short')}</div>
              </div>
              <div class="learning-actions">
                <a href="certificates.html" class="btn btn-outline btn-sm">Lihat Sertifikat</a>
              </div>
            </div>`;
          }).join('')}</div>
        </div>` : ''}
    `;
  }

  /* ---------- Certificates page ---------- */
  function renderCertificates() {
    const root = document.querySelector('[data-certificates]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    const certs = MAKARA_STORE.getCertificatesByUser(user.id);

    if (!certs.length) {
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('award')}</div>
          <h3>Belum ada sertifikat</h3>
          <p>Sertifikat digital akan diterbitkan setelah kamu menyelesaikan program pelatihan tertentu.</p>
          <a href="training.html" class="btn btn-primary mt-4">Jelajahi Pelatihan</a>
        </div>`;
      return;
    }

    root.innerHTML = certs.map(c => {
      const prog = MAKARA_STORE.getProgram(c.programId);
      return `
        <div class="cert-card reveal">
          <div class="cert-seal">${MAKARA_UTILS.icon('award')}</div>
          <div class="cert-info">
            <h4>${MAKARA_UTILS.escape(c.programTitle)}</h4>
            <div class="cert-meta">Pembicara: ${MAKARA_UTILS.escape(c.trainer)}</div>
            <div class="cert-meta">Diterbitkan: ${MAKARA_UTILS.formatDate(c.issuedAt)}</div>
            <div class="cert-meta cert-id">Nomor Sertifikat: ${MAKARA_UTILS.escape(c.certificateNumber)}</div>
            ${c.skills && c.skills.length ? `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">${c.skills.map(s => `<span class="badge badge-olive">${MAKARA_UTILS.escape(s)}</span>`).join('')}</div>` : ''}
          </div>
          <div class="cert-actions">
            <button class="btn btn-outline btn-sm" data-view-cert="${c.id}">${MAKARA_UTILS.icon('view')} Lihat</button>
            <button class="btn btn-secondary btn-sm" data-download-cert="${c.id}">${MAKARA_UTILS.icon('download')} PDF</button>
          </div>
        </div>`;
    }).join('');

    MAKARA_UTILS.initReveal();

    root.querySelectorAll('[data-view-cert]').forEach(b => {
      b.addEventListener('click', () => openCertModal(b.dataset.viewCert));
    });
    root.querySelectorAll('[data-download-cert]').forEach(b => {
      b.addEventListener('click', () => downloadCert(b.dataset.downloadCert));
    });
  }

  function openCertModal(certId) {
    const cert = MAKARA_STORE.getCertificates().find(c => c.id === certId);
    if (!cert) return;
    const user = MAKARA_AUTH.getCurrentUser();
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Sertifikat Demonstrasi</h3>
        <button class="modal-close" aria-label="Tutup">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div style="background: linear-gradient(135deg, var(--bg-base), var(--surface-3)); border: 2px solid var(--surface-olive); border-radius: var(--r-lg); padding: 28px; text-align:center;">
          <div style="font-family: var(--font-head); font-size: 11px; letter-spacing: 0.16em; color: var(--surface-olive); text-transform: uppercase; margin-bottom: 8px;">MAKARA • Creative Learning Platform</div>
          <div style="font-size: var(--fs-xs); color: var(--muted-gray); margin-bottom: 18px;">Sertifikat Demonstrasi</div>
          <div style="font-size: var(--fs-xs); color: var(--muted-gray);">Diberikan kepada</div>
          <div style="font-family: var(--font-head); font-weight: 800; font-size: var(--fs-xl); margin: 8px 0 4px;">${MAKARA_UTILS.escape(user.name)}</div>
          <div style="font-size: var(--fs-sm); color: var(--muted-gray); margin-bottom: 18px;">atas penyelesaian program</div>
          <div style="font-family: var(--font-head); font-weight: 700; font-size: var(--fs-md); color: var(--accent-terracotta); margin-bottom: 18px;">${MAKARA_UTILS.escape(cert.programTitle)}</div>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px dashed var(--border-strong);padding-top:14px;">
            <div style="text-align:left;">
              <div style="font-size: var(--fs-xs); color: var(--muted-gray);">Pembicara</div>
              <div style="font-family: var(--font-head); font-weight: 600; font-size: var(--fs-sm);">${MAKARA_UTILS.escape(cert.trainer)}</div>
            </div>
            <div class="qr-visual" style="width:80px;height:80px;">${MAKARA_UTILS.qrSVG(cert.certificateNumber)}</div>
          </div>
          <div style="margin-top: 12px; font-size: 11px; color: var(--muted-gray); font-family: 'SFMono-Regular', Menlo, Consolas, monospace;">${MAKARA_UTILS.escape(cert.certificateNumber)}</div>
        </div>
        <div class="form-hint text-center mt-3">Sertifikat ini adalah demonstrasi dan bukan dokumen resmi yang diterbitkan atau diverifikasi oleh Kemenekraf.</div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
        <button class="btn btn-primary" data-download-cert="${cert.id}">${MAKARA_UTILS.icon('download')} Unduh PDF</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-download-cert]').addEventListener('click', () => {
      close();
      downloadCert(cert.id);
    });
  }

  function downloadCert(certId) {
    const cert = MAKARA_STORE.getCertificates().find(c => c.id === certId);
    if (!cert) return;
    const user = MAKARA_AUTH.getCurrentUser();
    // Build a printable HTML page and trigger print-to-PDF via new window
    const w = window.open('', '_blank');
    if (!w) {
      MAKARA_UTILS.toast('Pop-up diblokir. Izinkan pop-up untuk mengunduh.', 'error');
      return;
    }
    const qr = MAKARA_UTILS.qrSVG(cert.certificateNumber);
    w.document.write(`<!doctype html><html><head><title>Sertifikat ${MAKARA_UTILS.escape(cert.certificateNumber)}</title>
    <meta charset="utf-8">
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Inter:wght@400;500&display=swap');
      * { box-sizing: border-box; }
      body { margin: 0; padding: 24px; font-family: 'Inter', sans-serif; background: #F5F1E8; color: #0F1B36; }
      .cert { max-width: 800px; margin: 0 auto; background: #FFFFFF; border: 2px solid #8B865C; border-radius: 16px; padding: 48px; text-align: center; box-shadow: 0 12px 32px rgba(15,27,54,0.08); }
      .brand { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 14px; letter-spacing: 0.16em; color: #8B865C; text-transform: uppercase; }
      .label { font-size: 11px; color: #858585; margin: 24px 0 6px; text-transform: uppercase; letter-spacing: 0.06em; }
      .name { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 32px; margin: 6px 0; }
      .program { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 18px; color: #D87355; margin-top: 18px; }
      .meta { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px dashed rgba(15,27,54,0.16); padding-top: 24px; margin-top: 32px; text-align: left; }
      .meta .sub-label { font-size: 11px; color: #858585; }
      .meta .sub-val { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 14px; margin-top: 4px; }
      .qr { width: 90px; height: 90px; }
      .qr svg { width: 100%; height: 100%; }
      .id { margin-top: 16px; font-size: 11px; color: #858585; font-family: SFMono-Regular, Menlo, Consolas, monospace; }
      .note { max-width: 800px; margin: 16px auto 0; font-size: 11px; color: #858585; text-align: center; }
      @media print { body { padding: 0; background: white; } .cert { box-shadow: none; border-color: #8B865C; } .note { display: none; } }
    </style></head><body>
      <div class="cert">
        <div class="brand">MAKARA • Creative Learning Platform</div>
        <div class="label">Sertifikat Demonstrasi</div>
        <div class="label">Diberikan kepada</div>
        <div class="name">${MAKARA_UTILS.escape(user.name)}</div>
        <div class="label">atas penyelesaian program</div>
        <div class="program">${MAKARA_UTILS.escape(cert.programTitle)}</div>
        <div class="meta">
          <div>
            <div class="sub-label">Pembicara</div>
            <div class="sub-val">${MAKARA_UTILS.escape(cert.trainer)}</div>
            <div class="sub-label" style="margin-top:14px;">Tanggal</div>
            <div class="sub-val">${MAKARA_UTILS.formatDate(cert.issuedAt)}</div>
          </div>
          <div class="qr">${qr}</div>
        </div>
        <div class="id">No. Sertifikat: ${MAKARA_UTILS.escape(cert.certificateNumber)}</div>
      </div>
      <div class="note">Sertifikat ini adalah demonstrasi dan bukan dokumen resmi yang diterbitkan atau diverifikasi oleh Kementerian Ekonomi Kreatif Republik Indonesia.</div>
      <script>window.onload = function() { setTimeout(function() { window.print(); }, 400); };<\/script>
    </body></html>`);
    w.document.close();
    MAKARA_UTILS.toast('Membuka sertifikat untuk dicetak/diunduh sebagai PDF.', 'success');
  }

  /* ---------- Boot ---------- */
  function boot(pageKey) {
    if (!MAKARA_AUTH.requireAuth('login.html')) return;
    renderSidebar(pageKey);
    renderTopbar(pageKey);

    // Default mobile sidebar closed
    if (window.matchMedia('(max-width: 768px)').matches) {
      document.querySelector('.dash-layout')?.classList.add('sidebar-closed');
    }

    if (pageKey === 'overview') renderOverview();
    else if (pageKey === 'learning') renderMyLearning();
    else if (pageKey === 'certs') renderCertificates();
  }

  return {
    boot, renderSidebar, renderTopbar,
    renderOverview, renderMyLearning, renderCertificates,
    recommendPrograms, openProfileModal,
  };
})();
