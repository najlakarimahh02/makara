/* =============================================================
   MAKARA — community.js
   Community list, posts, and discussion.
   ============================================================= */

const MAKARA_COMMUNITY = (function () {
  function boot() {
    const root = document.querySelector('[data-community]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    render(root, user);
  }

  function render(root, user) {
    const communities = MAKARA_STORE.getCommunities();
    const posts = MAKARA_STORE.getCommunityPosts();
    root.innerHTML = `
      <div class="grid-2 mb-5">
        <div class="bento-card">
          <div class="bento-card-head">
            <h3>Komunitas Ekonomi Kreatif</h3>
          </div>
          <p class="text-sm text-muted">Bergabung dengan komunitas berdasarkan subsektor yang kamu minati. Berbagi karya, peluang kolaborasi, dan insight industri.</p>
        </div>
        <div class="bento-card">
          <div class="bento-card-head">
            <h3>Diskusi Terbaru</h3>
            <a href="#new-post" data-new-post-link class="btn btn-primary btn-sm">Mulai Diskusi</a>
          </div>
          <p class="text-sm text-muted">Lihat postingan terbaru dari komunitas yang kamu ikuti, atau mulai topik baru.</p>
        </div>
      </div>

      <div class="section-head left" style="display:flex;justify-content:space-between;align-items:flex-end;max-width:none;">
        <div>
          <span class="eyebrow reveal">Komunitas Aktif</span>
          <h2 class="section-title" style="font-size:var(--fs-xl);">Jelajahi Komunitas</h2>
        </div>
      </div>
      <div class="training-grid mb-5" data-communities-grid></div>

      <div class="section-head left" style="display:flex;justify-content:space-between;align-items:flex-end;max-width:none;">
        <div>
          <span class="eyebrow reveal">Diskusi Komunitas</span>
          <h2 class="section-title" style="font-size:var(--fs-xl);">Postingan Terbaru</h2>
        </div>
        <button class="btn btn-primary btn-sm" data-new-post>Tulis Post</button>
      </div>
      <div data-posts-list style="display:grid;gap:14px;"></div>
    `;

    renderCommunities(root.querySelector('[data-communities-grid]'), communities);
    renderPosts(root.querySelector('[data-posts-list]'), posts, user);
    root.querySelector('[data-new-post]').addEventListener('click', () => openNewPostModal(user, root));
    const newPostLink = root.querySelector('[data-new-post-link]');
    if (newPostLink) newPostLink.addEventListener('click', e => { e.preventDefault(); openNewPostModal(user, root); });
  }

  function renderCommunities(container, communities) {
    container.innerHTML = communities.map(c => {
      const cat = MAKARA_STORE.getCategory(c.category);
      return `<article class="training-card reveal">
        <div class="card-thumb">${MAKARA_UTILS.thumbSVG(c.color, MAKARA_UTILS.categoryIcon(c.category), MAKARA_UTILS.escape(cat ? cat.name : ""), c.id)}
          <div class="card-thumb-overlay">
            <div class="card-badges"><span class="badge badge-light">${MAKARA_UTILS.escape(cat ? cat.name : '')}</span></div>
            <div class="card-status-bottom">${c.members} anggota</div>
          </div>
        </div>
        <div class="card-body">
          <h3 class="card-title">${MAKARA_UTILS.escape(c.name)}</h3>
          <p class="card-desc">${MAKARA_UTILS.escape(c.description)}</p>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
            ${(c.tags || []).map(t => `<span class="badge badge-olive">${MAKARA_UTILS.escape(t)}</span>`).join('')}
          </div>
          <div class="card-footer">
            <span class="card-quota"><strong>${c.posts}</strong> diskusi</span>
            <button class="btn btn-secondary btn-sm" data-join="${c.id}">Gabung</button>
          </div>
        </div>
      </article>`;
    }).join('');
    container.querySelectorAll('[data-join]').forEach(b => b.addEventListener('click', () => {
      const c = communities.find(x => x.id === b.dataset.join);
      MAKARA_UTILS.toast('Kamu bergabung dengan komunitas "' + (c ? c.name : '') + '".', 'success');
      b.textContent = 'Terdaftar';
      b.disabled = true;
    }));
    MAKARA_UTILS.initReveal();
  }

  function renderPosts(container, posts, user) {
    if (!posts.length) {
      container.innerHTML = '<div class="empty-state"><h3>Belum ada diskusi</h3><p>Jadilah yang pertama memulai diskusi di komunitas.</p></div>';
      return;
    }
    container.innerHTML = posts.map(p => {
      const comm = MAKARA_STORE.getCommunity(p.communityId);
      const date = new Date(p.createdAt);
      const dateStr = isNaN(date.getTime()) ? p.createdAt : MAKARA_UTILS.relativeTime(p.createdAt);
      return `<article class="training-card reveal" style="grid-template-columns: 1fr;">
        <div class="card-body">
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <div class="sidebar-user-avatar" style="width:36px;height:36px;font-size:12px;">${MAKARA_UTILS.escape(p.authorInitials || 'KR')}</div>
            <div style="flex:1;">
              <div style="font-family:var(--font-head);font-weight:600;font-size:var(--fs-sm);">${MAKARA_UTILS.escape(p.author)}</div>
              <div class="text-xs text-muted">di ${MAKARA_UTILS.escape(comm ? comm.name : '')} • ${MAKARA_UTILS.escape(dateStr)}</div>
            </div>
            <span class="badge badge-olive">${MAKARA_UTILS.escape(comm ? MAKARA_STORE.getCategory(comm.category)?.name || '' : '')}</span>
          </div>
          <h3 class="card-title" style="font-size:var(--fs-md);">${MAKARA_UTILS.escape(p.title)}</h3>
          <p class="card-desc" style="margin-top:8px;-webkit-line-clamp:4;">${MAKARA_UTILS.escape(p.body)}</p>
          <div class="card-footer" style="margin-top:14px;">
            <div style="display:flex;gap:14px;font-size:var(--fs-xs);color:var(--muted-gray);">
              <span style="display:flex;align-items:center;gap:4px;cursor:pointer;" data-like>${MAKARA_UTILS.icon('heart')} ${p.likes}</span>
              <span style="display:flex;align-items:center;gap:4px;">${MAKARA_UTILS.icon('users')} ${p.comments} komentar</span>
            </div>
            <button class="btn btn-outline btn-sm" data-read="${p.id}">Baca Selengkapnya</button>
          </div>
        </div>
      </article>`;
    }).join('');
    container.querySelectorAll('[data-read]').forEach(b => b.addEventListener('click', () => openPostModal(b.dataset.read, user)));
    container.querySelectorAll('[data-like]').forEach(el => {
      el.addEventListener('click', () => {
        MAKARA_UTILS.toast('Kamu menyukai postingan ini (demonstrasi).', 'success');
        const num = el.textContent.trim();
        el.innerHTML = `${MAKARA_UTILS.icon('heart')} ${parseInt(num) + 1}`;
      });
    });
    MAKARA_UTILS.initReveal();
  }

  function openPostModal(postId, user) {
    const p = MAKARA_STORE.getCommunityPosts().find(x => x.id === postId);
    if (!p) return;
    const comm = MAKARA_STORE.getCommunity(p.communityId);
    const date = new Date(p.createdAt);
    const dateStr = isNaN(date.getTime()) ? p.createdAt : MAKARA_UTILS.formatDate(p.createdAt);
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${MAKARA_UTILS.escape(p.title)}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px;">
          <div class="sidebar-user-avatar" style="width:42px;height:42px;">${MAKARA_UTILS.escape(p.authorInitials || 'KR')}</div>
          <div>
            <div style="font-family:var(--font-head);font-weight:700;">${MAKARA_UTILS.escape(p.author)}</div>
            <div class="text-xs text-muted">di ${MAKARA_UTILS.escape(comm ? comm.name : '')} • ${MAKARA_UTILS.escape(dateStr)}</div>
          </div>
        </div>
        <p style="line-height:1.7;color:var(--text-dark);">${MAKARA_UTILS.escape(p.body)}</p>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-soft);">
          <div class="text-sm text-muted mb-3">${p.comments} komentar</div>
          ${user ? `
            <textarea class="form-control" placeholder="Tulis komentar..." rows="2" data-comment-input></textarea>
            <button class="btn btn-primary btn-sm mt-2" data-comment-submit>Kirim Komentar</button>` : '<p class="text-sm text-muted">Masuk akun untuk berkomentar.</p>'}
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Tutup</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    const submitBtn = card.querySelector('[data-comment-submit]');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const input = card.querySelector('[data-comment-input]');
        if (input && input.value.trim()) {
          MAKARA_UTILS.toast('Komentar dikirim (demonstrasi — komentar tidak tersimpan permanen).', 'success');
          input.value = '';
        }
      });
    }
  }

  function openNewPostModal(user, root) {
    if (!user) {
      MAKARA_UTILS.toast('Silakan masuk akun untuk memulai diskusi.', 'info');
      setTimeout(() => window.location.href = 'login.html?next=community.html', 800);
      return;
    }
    const communities = MAKARA_STORE.getCommunities();
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>Mulai Diskusi Baru</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="post-form">
          <div class="form-group">
            <label class="form-label">Komunitas <span class="req">*</span></label>
            <select class="form-control" name="communityId" required>
              ${communities.map(c => `<option value="${c.id}">${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Judul Diskusi <span class="req">*</span></label>
            <input class="form-control" name="title" required placeholder="cth: Tips scaling bisnis UMKM fashion">
          </div>
          <div class="form-group">
            <label class="form-label">Isi Postingan <span class="req">*</span></label>
            <textarea class="form-control" name="body" rows="6" required placeholder="Tulis pertanyaan, insight, atau pengalaman..."></textarea>
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>Publikasikan</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#post-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const data = {
        communityId: f.communityId.value,
        author: user.name,
        authorInitials: user.avatarInitials,
        title: f.title.value.trim(),
        body: f.body.value.trim(),
      };
      MAKARA_STORE.saveCommunityPost(data);
      MAKARA_UTILS.toast('Diskusi dipublikasikan di komunitas.', 'success');
      close();
      render(root, user);
    });
  }

  return { boot };
})();
