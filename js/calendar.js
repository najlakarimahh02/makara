/* =============================================================
   MAKARA — calendar.js
   Personal learning calendar (monthly + weekly views).
   Shows enrolled program sessions, events, and mentor sessions.
   ============================================================= */

const MAKARA_CALENDAR = (function () {
  let currentView = 'month';
  let currentDate = new Date();

  function boot() {
    const root = document.querySelector('[data-calendar]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    render(root, user);
  }

  function getAllActivities(user) {
    const enrolls = MAKARA_STORE.getEnrollmentsByUser(user.id);
    const items = [];
    enrolls.forEach(e => {
      const p = MAKARA_STORE.getProgram(e.programId);
      if (p) items.push({
        date: p.startDate,
        endDate: p.endDate,
        title: p.title,
        type: 'program',
        method: p.method,
        time: p.schedule || '',
        location: p.location || '',
        link: p.meetingLink || '',
        platform: p.meetingPlatform || '',
        category: p.category,
      });
    });
    MAKARA_STORE.getEvents().forEach(ev => {
      // Show all events; user can register if interested
      items.push({
        date: ev.date,
        title: ev.title,
        type: 'event',
        subtype: ev.type,
        method: ev.method,
        time: ev.time || '',
        location: ev.location || '',
        link: ev.link || '',
        platform: ev.platform || '',
      });
    });
    MAKARA_STORE.getMentorSessionsByUser(user.id).forEach(s => {
      const m = MAKARA_STORE.getMentor(s.mentorId);
      items.push({
        date: s.date,
        title: 'Mentoring: ' + (m ? m.name : 'Mentor'),
        type: 'mentor',
        method: s.method,
        time: s.time || '',
        location: '',
        link: s.link || '',
        platform: s.platform || '',
      });
    });
    return items;
  }

  function render(root, user) {
    const activities = getAllActivities(user);
    root.innerHTML = `
      <div class="bento-card mb-5">
        <div class="bento-card-head">
          <h3>Kalender Pembelajaran</h3>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm ${currentView === 'month' ? 'btn-primary' : 'btn-outline'}" data-view="month">Bulanan</button>
            <button class="btn btn-sm ${currentView === 'week' ? 'btn-primary' : 'btn-outline'}" data-view="week">Mingguan</button>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <button class="icon-btn" data-prev aria-label="Sebelumnya">${'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>'}</button>
          <h4 data-period-label style="font-family:var(--font-head);font-weight:700;font-size:var(--fs-md);"></h4>
          <button class="icon-btn" data-next aria-label="Berikutnya">${'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>'}</button>
        </div>
        <div data-calendar-view></div>
      </div>
      <div class="bento-card">
        <div class="bento-card-head">
          <h3>Kegiatan Mendatang</h3>
        </div>
        <div data-upcoming-list></div>
      </div>`;

    root.querySelectorAll('[data-view]').forEach(b => {
      b.addEventListener('click', () => {
        currentView = b.dataset.view;
        render(root, user);
      });
    });
    root.querySelector('[data-prev]').addEventListener('click', () => {
      if (currentView === 'month') currentDate.setMonth(currentDate.getMonth() - 1);
      else currentDate.setDate(currentDate.getDate() - 7);
      render(root, user);
    });
    root.querySelector('[data-next]').addEventListener('click', () => {
      if (currentView === 'month') currentDate.setMonth(currentDate.getMonth() + 1);
      else currentDate.setDate(currentDate.getDate() + 7);
      render(root, user);
    });

    const viewContainer = root.querySelector('[data-calendar-view]');
    const label = root.querySelector('[data-period-label]');
    if (currentView === 'month') renderMonth(viewContainer, label, activities, user);
    else renderWeek(viewContainer, label, activities, user);

    renderUpcoming(root.querySelector('[data-upcoming-list]'), activities);
  }

  function renderMonth(container, label, activities, user) {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    label.textContent = monthNames[month] + ' ' + year;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday=0
    const totalDays = lastDay.getDate();
    const todayStr = new Date().toISOString().slice(0, 10);

    let cells = '';
    // Header row
    ['Sen','Sel','Rab','Kam','Jum','Sab','Min'].forEach(d => {
      cells += `<div style="text-align:center;font-size:var(--fs-xs);color:var(--muted-gray);font-family:var(--font-head);font-weight:600;padding:6px 0;text-transform:uppercase;letter-spacing:0.06em;">${d}</div>`;
    });
    // Empty cells before first day
    for (let i = 0; i < startWeekday; i++) {
      cells += '<div style="background:var(--surface-2);border-radius:var(--r-sm);"></div>';
    }
    // Day cells
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayActivities = activities.filter(a => a.date === dateStr);
      const isToday = dateStr === todayStr;
      cells += `
        <div style="background:${isToday ? 'rgba(216,115,85,0.06)' : 'var(--surface-2)'};border-radius:var(--r-sm);padding:6px;min-height:84px;border:${isToday ? '2px solid var(--accent-terracotta)' : '1px solid transparent'};">
          <div style="font-size:var(--fs-xs);font-family:var(--font-head);font-weight:${isToday ? '700' : '500'};color:${isToday ? 'var(--accent-terracotta)' : 'var(--text-dark)'};margin-bottom:4px;">${d}</div>
          ${dayActivities.slice(0, 3).map(a => {
            const color = a.type === 'program' ? 'var(--accent-terracotta)' : a.type === 'event' ? 'var(--surface-olive)' : 'var(--success-green)';
            return `<div title="${MAKARA_UTILS.escape(a.title)}" style="font-size:10px;background:${color};color:white;padding:2px 6px;border-radius:3px;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;" data-activity="${MAKARA_UTILS.escape(a.title)}">${MAKARA_UTILS.escape(a.title.slice(0, 22))}</div>`;
          }).join('')}
          ${dayActivities.length > 3 ? `<div style="font-size:10px;color:var(--muted-gray);">+${dayActivities.length - 3} lainnya</div>` : ''}
        </div>`;
    }

    container.innerHTML = `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;">${cells}</div>`;

    container.querySelectorAll('[data-activity]').forEach(el => {
      el.addEventListener('click', () => {
        const title = el.dataset.activity;
        const act = activities.find(a => a.title === title);
        if (act) showActivityModal(act);
      });
    });
  }

  function renderWeek(container, label, activities, user) {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    const fmt = d => `${d.getDate()}/${d.getMonth()+1}`;
    label.textContent = `${fmt(startOfWeek)} - ${fmt(endOfWeek)} ${endOfWeek.getFullYear()}`;

    const days = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
    const todayStr = new Date().toISOString().slice(0, 10);
    let html = '<div style="display:grid;gap:10px;">';
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayActivities = activities.filter(a => a.date === dateStr);
      const isToday = dateStr === todayStr;
      html += `
        <div style="display:grid;grid-template-columns:120px 1fr;gap:14px;padding:12px;background:${isToday ? 'rgba(216,115,85,0.06)' : 'var(--surface-2)'};border-radius:var(--r-md);border-left:${isToday ? '3px solid var(--accent-terracotta)' : '3px solid transparent'};">
          <div>
            <div style="font-family:var(--font-head);font-weight:700;font-size:var(--fs-sm);">${days[i]}</div>
            <div style="font-size:var(--fs-xs);color:var(--muted-gray);">${d.getDate()} ${MAKARA_UTILS.formatDate(dateStr, 'short').split(' ')[1]}</div>
          </div>
          <div>
            ${dayActivities.length ? dayActivities.map(a => {
              const color = a.type === 'program' ? 'var(--accent-terracotta)' : a.type === 'event' ? 'var(--surface-olive)' : 'var(--success-green)';
              return `<div data-activity="${MAKARA_UTILS.escape(a.title)}" style="cursor:pointer;padding:8px 12px;background:var(--white);border-radius:var(--r-sm);margin-bottom:6px;border-left:3px solid ${color};">
                <div style="font-family:var(--font-head);font-weight:600;font-size:var(--fs-sm);">${MAKARA_UTILS.escape(a.title)}</div>
                <div style="font-size:var(--fs-xs);color:var(--muted-gray);margin-top:2px;">${MAKARA_UTILS.escape(a.time || '')} • ${MAKARA_UTILS.methodLabel(a.method)}</div>
              </div>`;
            }).join('') : '<div style="font-size:var(--fs-sm);color:var(--muted-gray);padding:8px 0;">Tidak ada kegiatan</div>'}
          </div>
        </div>`;
    }
    html += '</div>';
    container.innerHTML = html;
    container.querySelectorAll('[data-activity]').forEach(el => {
      el.addEventListener('click', () => {
        const act = activities.find(a => a.title === el.dataset.activity);
        if (act) showActivityModal(act);
      });
    });
  }

  function renderUpcoming(container, activities) {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = activities.filter(a => a.date >= today).slice().sort((a,b) => a.date.localeCompare(b.date)).slice(0, 6);
    if (!upcoming.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('calendar')}</div>
          <h3>Tidak ada kegiatan mendatang</h3>
          <p>Daftar program atau acara untuk mulai mengisi kalender belajarmu.</p>
          <a href="training.html" class="btn btn-primary mt-4">Jelajahi Program</a>
        </div>`;
      return;
    }
    container.innerHTML = upcoming.map(a => `
      <div class="learning-item">
        <div class="learning-thumb" style="background:${a.type === 'program' ? 'var(--accent-terracotta)' : a.type === 'event' ? 'var(--surface-olive)' : 'var(--success-green)'};">
          ${MAKARA_UTILS.icon(a.type === 'program' ? 'graduation' : a.type === 'event' ? 'megaphone' : 'user')}
        </div>
        <div class="learning-info">
          <h4>${MAKARA_UTILS.escape(a.title)}</h4>
          <div class="learning-meta">${MAKARA_UTILS.formatDate(a.date)} • ${MAKARA_UTILS.escape(a.time || '')} • ${MAKARA_UTILS.methodLabel(a.method)}</div>
        </div>
        <div class="learning-actions">
          ${a.link ? `<a href="${a.link}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${MAKARA_UTILS.icon('video')} Gabung</a>` : ''}
          <span class="badge badge-light">${MAKARA_UTILS.methodLabel(a.method)}</span>
        </div>
      </div>
    `).join('');
  }

  function showActivityModal(activity) {
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${MAKARA_UTILS.escape(activity.title)}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div style="display:grid;gap:10px;">
          <div class="detail-side-row"><span class="label">Tanggal</span><span class="value">${MAKARA_UTILS.formatDate(activity.date)}</span></div>
          <div class="detail-side-row"><span class="label">Waktu</span><span class="value">${MAKARA_UTILS.escape(activity.time || '-')}</span></div>
          <div class="detail-side-row"><span class="label">Metode</span><span class="value">${MAKARA_UTILS.methodLabel(activity.method)}</span></div>
          ${activity.location ? `<div class="detail-side-row"><span class="label">Lokasi</span><span class="value">${MAKARA_UTILS.escape(activity.location)}</span></div>` : ''}
          ${activity.platform ? `<div class="detail-side-row"><span class="label">Platform</span><span class="value">${MAKARA_UTILS.escape(activity.platform)}</span></div>` : ''}
        </div>
        ${activity.link ? `<div style="margin-top:14px;"><a href="${activity.link}" target="_blank" rel="noopener" class="btn btn-primary btn-block">${MAKARA_UTILS.icon('video')} Gabung via ${MAKARA_UTILS.escape(activity.platform || 'Link Demo')}</a><p class="form-hint text-center mt-2">Tautan demo untuk demonstrasi platform.</p></div>` : ''}
      </div>
      <div class="modal-foot"><button class="btn btn-ghost" data-close>Tutup</button></div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card);
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
  }

  return { boot };
})();
