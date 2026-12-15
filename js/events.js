/* =============================================================
   MAKARA — events.js
   Events page rendering.
   ============================================================= */

const MAKARA_EVENTS = (function () {
  function renderRow(evt) {
    const date = MAKARA_UTILS.formatDate(evt.date, 'day');
    const methodBadge = evt.method === 'online'
      ? '<span class="badge badge-online badge-light">Online</span>'
      : '<span class="badge badge-offline badge-light">Offline</span>';
    const typeLabel = { webinar: 'Webinar', seminar: 'Seminar', workshop: 'Workshop', mentoring: 'Mentoring', talkshow: 'Talkshow', info_session: 'Info Session' }[evt.type] || evt.type;
    const statusBadge = evt.status === 'open'
      ? '<span class="badge badge-success">Buka</span>'
      : '<span class="badge badge-danger">Tutup</span>';
    const user = MAKARA_AUTH.getCurrentUser();
    const registered = user && MAKARA_STORE.isEnrolled(user.id, evt.id);
    const quota = evt.quota - (evt.registered || 0);

    return `<div class="event-row reveal">
      <div class="event-date">
        <div class="event-date-day">${date.day}</div>
        <div class="event-date-mon">${date.month}</div>
      </div>
      <div class="event-info">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
          <span class="badge badge-olive">${typeLabel}</span>
          ${methodBadge}
          ${statusBadge}
        </div>
        <h4>${MAKARA_UTILS.escape(evt.title)}</h4>
        <p>${MAKARA_UTILS.escape(evt.description)}</p>
        <div class="event-meta">
          <span style="display:flex;align-items:center;gap:6px;">${MAKARA_UTILS.icon('clock')} ${MAKARA_UTILS.escape(evt.time)}</span>
          <span style="display:flex;align-items:center;gap:6px;">${MAKARA_UTILS.icon('location')} ${MAKARA_UTILS.escape(evt.location)}</span>
          <span style="display:flex;align-items:center;gap:6px;">${MAKARA_UTILS.icon('user')} ${MAKARA_UTILS.escape(evt.speaker)}</span>
        </div>
      </div>
      <div style="text-align:right;display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
        <span class="card-quota">${quota > 0 ? quota + ' kuota tersisa' : 'Kuota penuh'}</span>
        ${registered
          ? (evt.link ? `<a href="${evt.link}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Gabung (Demo)</a>` : '<span class="badge badge-light">Terdaftar</span>')
          : evt.status === 'open' && quota > 0
            ? `<button class="btn btn-primary btn-sm" data-register-event="${evt.id}">Daftar</button>`
            : '<span class="badge badge-light">Penuh</span>'}
      </div>
    </div>`;
  }

  function renderList(container, opts) {
    if (!container) return;
    let events = MAKARA_STORE.getEvents().slice().sort((a,b) => new Date(a.date) - new Date(b.date));
    if (opts && opts.upcomingOnly) {
      events = events.filter(e => new Date(e.date) >= new Date(Date.now() - 86400000));
    }
    if (opts && opts.limit) events = events.slice(0, opts.limit);
    if (!events.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('calendar')}</div>
          <h3>Belum ada acara mendatang</h3>
          <p>Acara baru akan ditampilkan di sini segera setelah ditambahkan oleh administrator.</p>
        </div>`;
      return;
    }
    container.innerHTML = events.map(renderRow).join('');
    MAKARA_UTILS.initReveal();

    container.querySelectorAll('[data-register-event]').forEach(btn => {
      btn.addEventListener('click', () => {
        const user = MAKARA_AUTH.getCurrentUser();
        if (!user) {
          MAKARA_UTILS.toast('Silakan masuk akun untuk mendaftar acara.', 'info');
          setTimeout(() => window.location.href = 'login.html?next=events.html', 800);
          return;
        }
        const id = btn.dataset.registerEvent;
        const evt = MAKARA_STORE.getEvent(id);
        // Treat event registration as a lightweight enrollment record (no progress)
        MAKARA_STORE.saveEnrollment({
          userId: user.id,
          programId: id,
          enrolledAt: new Date().toISOString().slice(0,10),
          status: 'upcoming',
          progress: 0, attendance: 0, totalSessions: 1, materialsCompleted: 0, materialsTotal: 0,
        });
        // bump event registered count
        evt.registered = (evt.registered || 0) + 1;
        MAKARA_STORE.saveEvent(evt);
        MAKARA_UTILS.toast('Berhasil mendaftar acara!', 'success');
        renderList(container, opts);
      });
    });
  }

  function bootEventsPage() {
    const container = document.querySelector('[data-events-list]');
    if (!container) return;
    renderList(container, {});
  }

  return { renderRow, renderList, bootEventsPage };
})();
