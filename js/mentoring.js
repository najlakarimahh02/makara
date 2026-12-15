/* =============================================================
   MAKARA — mentoring.js
   Mentor listing, detail, and session booking (demonstration).
   ============================================================= */

const MAKARA_MENTORING = (function () {
  function boot() {
    const root = document.querySelector('[data-mentoring]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    render(root, user);
  }

  function render(root, user) {
    const mentors = MAKARA_STORE.getMentors();
    const mySessions = user ? MAKARA_STORE.getMentorSessionsByUser(user.id) : [];

    root.innerHTML = `
      <div class="bento-card mb-5">
        <div class="bento-card-head">
          <h3>Sesi Mentoring Mendatang</h3>
        </div>
        ${mySessions.filter(s => s.status === 'upcoming').length ? `
          <div style="display:grid;gap:12px;">
            ${mySessions.filter(s => s.status === 'upcoming').map(s => {
              const m = MAKARA_STORE.getMentor(s.mentorId);
              return `<div class="learning-item">
                <div class="learning-thumb" style="background:var(--surface-olive);">${MAKARA_UTILS.icon('user')}</div>
                <div class="learning-info">
                  <h4>${MAKARA_UTILS.escape(s.topic)}</h4>
                  <div class="learning-meta">Bersama ${MAKARA_UTILS.escape(m ? m.name : 'Mentor')} • ${MAKARA_UTILS.formatDate(s.date)} • ${MAKARA_UTILS.escape(s.time)}</div>
                </div>
                <div class="learning-actions">
                  ${s.link ? `<a href="${s.link}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${MAKARA_UTILS.icon('video')} Gabung</a>` : ''}
                  <span class="badge badge-light">${MAKARA_UTILS.escape(s.platform || s.method)}</span>
                </div>
              </div>`;
            }).join('')}
          </div>` : `
            <div class="empty-state" style="padding:24px;">
              <div class="empty-state-icon">${MAKARA_UTILS.icon('user')}</div>
              <h3>Belum ada sesi mendatang</h3>
              <p>Pilih mentor di bawah ini dan jadwalkan sesi konsultasi pertamamu.</p>
            </div>`}
      </div>

      <div class="admin-toolbar">
        <div class="search-box">
          ${MAKARA_UTILS.icon('search')}
          <input type="search" placeholder="Cari mentor berdasarkan nama atau keahlian..." data-mentor-search>
        </div>
        <select class="filter-select" data-mentor-filter-cat>
          <option value="all">Semua Bidang</option>
          ${MAKARA_STORE.CATEGORIES.map(c => `<option value="${c.id}">${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
        </select>
      </div>

      <div class="training-grid" data-mentor-grid></div>

      ${user && mySessions.length ? `
        <div class="panel mt-5">
          <div class="panel-head"><h3>Riwayat Sesi Mentoring</h3></div>
          <div class="panel-body">
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Mentor</th><th>Topik</th><th class="hide-mobile">Tanggal</th><th>Status</th></tr></thead>
              <tbody>
                ${mySessions.slice().sort((a,b) => b.date.localeCompare(a.date)).map(s => {
                  const m = MAKARA_STORE.getMentor(s.mentorId);
                  return `<tr>
                    <td><div class="cell-strong">${MAKARA_UTILS.escape(m ? m.name : '-')}</div></td>
                    <td>${MAKARA_UTILS.escape(s.topic)}</td>
                    <td class="hide-mobile">${MAKARA_UTILS.formatDate(s.date, 'short')}</td>
                    <td><span class="status-pill ${s.status === 'completed' ? 'closed' : 'open'}">${s.status === 'completed' ? 'Selesai' : 'Mendatang'}</span></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table></div>
          </div>
        </div>` : ''}
    `;

    const grid = root.querySelector('[data-mentor-grid]');
    const search = root.querySelector('[data-mentor-search]');
    const catFilter = root.querySelector('[data-mentor-filter-cat]');
    function rerender() {
      let list = MAKARA_STORE.getMentors();
      const q = (search.value || '').toLowerCase();
      if (q) list = list.filter(m => m.name.toLowerCase().includes(q) || (m.role || '').toLowerCase().includes(q) || (m.skillsOffered || []).some(s => s.toLowerCase().includes(q)));
      if (catFilter.value !== 'all') list = list.filter(m => (m.expertise || []).includes(catFilter.value));
      grid.innerHTML = list.length ? list.map(renderCard).join('') : '<div class="empty-state" style="grid-column:1/-1;"><h3>Tidak ada mentor ditemukan</h3></div>';
      grid.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => openBookingModal(b.dataset.book, user)));
      grid.querySelectorAll('[data-detail]').forEach(b => b.addEventListener('click', () => openDetailModal(b.dataset.detail)));
    }
    search.addEventListener('input', rerender);
    catFilter.addEventListener('change', rerender);
    rerender();
  }

  function renderCard(m) {
    const cats = (m.expertise || []).map(id => MAKARA_STORE.getCategory(id)).filter(Boolean);
    return `<article class="training-card reveal">
      <div class="card-body" style="padding: 20px;">
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">
          <div class="sidebar-user-avatar" style="width:54px;height:54px;font-size:18px;background:var(--surface-olive);">${MAKARA_UTILS.escape(m.avatarInitials)}</div>
          <div>
            <h3 class="card-title" style="font-size:var(--fs-md);">${MAKARA_UTILS.escape(m.name)}</h3>
            <div class="text-xs text-muted">${MAKARA_UTILS.escape(m.role || '')}</div>
          </div>
        </div>
        <p class="card-desc">${MAKARA_UTILS.escape(m.bio || '')}</p>
        <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
          ${(m.skillsOffered || []).slice(0,3).map(s => `<span class="badge badge-olive">${MAKARA_UTILS.escape(s)}</span>`).join('')}
        </div>
        <div class="card-meta" style="margin-top:12px;">
          <div class="card-meta-row">${MAKARA_UTILS.icon('star')}<span>Rating ${m.rating || 4.8} • ${m.sessionsCount || 0} sesi</div>
          <div class="card-meta-row">${MAKARA_UTILS.icon('location')}<span>${MAKARA_UTILS.escape(m.location || '-')}</div>
          <div class="card-meta-row">${MAKARA_UTILS.icon('clock')}<span>${MAKARA_UTILS.escape((m.available || []).slice(0,1).join('') || '-')}</div>
        </div>
        <div class="card-footer" style="margin-top:14px;">
          <span class="card-quota">${MAKARA_UTILS.escape(m.hourlyRate || 'Gratis')}</span>
          <div class="flex gap-2">
            <button class="action-btn view" data-detail="${m.id}" aria-label="Lihat">${MAKARA_UTILS.icon('view')}</button>
            <button class="btn btn-primary btn-sm" data-book="${m.id}">Jadwalkan Sesi</button>
          </div>
        </div>
      </div>
    </article>`;
  }

  function openDetailModal(mentorId) {
    const m = MAKARA_STORE.getMentor(mentorId);
    if (!m) return;
    const cats = (m.expertise || []).map(id => MAKARA_STORE.getCategory(id)).filter(Boolean);
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Profil Mentor</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div class="profile-header" style="border:none;padding:0;margin-bottom:18px;">
          <div class="profile-avatar-lg" style="background:var(--surface-olive);">${MAKARA_UTILS.escape(m.avatarInitials)}</div>
          <div>
            <div class="profile-name" style="font-size:var(--fs-lg);">${MAKARA_UTILS.escape(m.name)}</div>
            <div class="profile-role">${MAKARA_UTILS.escape(m.role || '')}</div>
            <div class="profile-meta">
              <span>${MAKARA_UTILS.icon('location')} ${MAKARA_UTILS.escape(m.location || '-')}</span>
              <span>${MAKARA_UTILS.icon('star')} Rating ${m.rating || 4.8}</span>
              <span>${MAKARA_UTILS.icon('users')} ${m.sessionsCount || 0} sesi</span>
            </div>
          </div>
        </div>
        <p style="color:var(--muted-gray);line-height:1.65;margin-bottom:16px;">${MAKARA_UTILS.escape(m.bio || '')}</p>
        <div class="form-section-title">Bidang Keahlian</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${cats.map(c => `<span class="badge badge-olive">${MAKARA_UTILS.escape(c.name)}</span>`).join('')}
        </div>
        <div class="form-section-title">Skills yang Disediakan</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${(m.skillsOffered || []).map(s => `<span class="badge badge-terra">${MAKARA_UTILS.escape(s)}</span>`).join('')}
        </div>
        <div class="form-section-title">Jadwal Tersedia</div>
        <div style="display:grid;gap:6px;">
          ${(m.available || []).map(a => `<div style="padding:10px 14px;background:var(--surface-2);border-radius:var(--r-md);font-size:var(--fs-sm);">${MAKARA_UTILS.escape(a)}</div>`).join('')}
        </div>
        <div class="form-section-title">Tarif</div>
        <div style="font-family:var(--font-head);font-weight:700;font-size:var(--fs-md);color:var(--accent-terracotta);">${MAKARA_UTILS.escape(m.hourlyRate || 'Gratis')}</div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
        <button class="btn btn-primary" data-book>Jadwalkan Sesi</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-book]').addEventListener('click', () => {
      close();
      const user = MAKARA_AUTH.getCurrentUser();
      openBookingModal(mentorId, user);
    });
  }

  function openBookingModal(mentorId, user) {
    const m = MAKARA_STORE.getMentor(mentorId);
    if (!m) return;
    if (!user) {
      MAKARA_UTILS.toast('Silakan masuk akun untuk menjadwalkan sesi.', 'info');
      setTimeout(() => window.location.href = 'login.html?next=mentoring.html', 800);
      return;
    }
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Jadwalkan Sesi Mentoring</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;gap:12px;align-items:center;padding:12px;background:var(--surface-2);border-radius:var(--r-md);margin-bottom:16px;">
          <div class="sidebar-user-avatar" style="width:40px;height:40px;">${MAKARA_UTILS.escape(m.avatarInitials)}</div>
          <div>
            <div style="font-family:var(--font-head);font-weight:700;font-size:var(--fs-sm);">${MAKARA_UTILS.escape(m.name)}</div>
            <div class="text-xs text-muted">${MAKARA_UTILS.escape(m.role || '')}</div>
          </div>
        </div>
        <form id="booking-form">
          <div class="form-group">
            <label class="form-label">Topik Sesi <span class="req">*</span></label>
            <input class="form-control" name="topic" required placeholder="cth: Review portfolio UI/UX saya">
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Tanggal <span class="req">*</span></label>
              <input type="date" class="form-control" name="date" required min="${new Date().toISOString().slice(0,10)}">
            </div>
            <div class="form-group">
              <label class="form-label">Waktu</label>
              <input class="form-control" name="time" placeholder="cth: 19.00 - 20.00 WIB" value="${MAKARA_UTILS.escape((m.available || [])[0] || '')}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Metode</label>
            <select class="form-control" name="method">
              <option value="online" selected>Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Platform</label>
            <select class="form-control" name="platform">
              <option value="Google Meet" selected>Google Meet</option>
              <option value="Zoom">Zoom</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Catatan untuk Mentor</label>
            <textarea class="form-control" name="notes" rows="3" placeholder="Hal-hal yang ingin dibahas..."></textarea>
          </div>
          <div class="form-hint">Tautan meeting demo akan di-generate otomatis setelah pendaftaran (URL simulasi).</div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>Jadwalkan</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#booking-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const data = {
        userId: user.id,
        mentorId,
        topic: f.topic.value.trim(),
        date: f.date.value,
        time: f.time.value.trim(),
        method: f.method.value,
        platform: f.platform.value,
        link: f.platform.value === 'Zoom' ? 'https://zoom.us/j/demo-makara-mentoring' : 'https://meet.google.com/demo-makara-mentoring',
        status: 'upcoming',
        notes: f.notes.value.trim(),
      };
      MAKARA_STORE.saveMentorSession(data);
      MAKARA_UTILS.toast('Sesi mentoring dijadwalkan! Lihat di kalender kamu.', 'success');
      close();
      // Re-render mentoring page
      const root = document.querySelector('[data-mentoring]');
      if (root) render(root, user);
    });
  }

  return { boot };
})();
