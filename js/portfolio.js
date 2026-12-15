/* =============================================================
   MAKARA — portfolio.js
   Creative portfolio CRUD with localStorage cover storage.
   ============================================================= */

const MAKARA_PORTFOLIO = (function () {
  function boot() {
    const root = document.querySelector('[data-portfolio]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    render(root, user);
  }

  function render(root, user) {
    const portfolios = MAKARA_STORE.getPortfoliosByUser(user.id);
    root.innerHTML = `
      <div class="bento-card mb-5">
        <div class="bento-card-head">
          <h3>Portofolio Kreatif Kamu</h3>
          <button class="btn btn-primary btn-sm" data-new>${MAKARA_UTILS.icon('plus')} Tambah Karya</button>
        </div>
        <p class="text-sm text-muted">Bangun portofolio profesional dari proyek, karya, dan pencapaian kamu. Portofolio dapat dijadikan referensi saat mendaftar program mentoring atau peluang kerja kreatif.</p>
      </div>
      <div data-portfolio-grid></div>`;

    root.querySelector('[data-new]').addEventListener('click', () => openModal(null, user, root));
    renderGrid(root.querySelector('[data-portfolio-grid]'), portfolios, user, root);
  }

  function renderGrid(container, portfolios, user, root) {
    if (!portfolios.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${MAKARA_UTILS.icon('book')}</div>
          <h3>Portofolio masih kosong</h3>
          <p>Mulai dokumentasikan karya dan proyek kreatifmu. Portofolio yang baik membuka peluang kolaborasi dan karier.</p>
          <button class="btn btn-primary mt-4" data-new>Tambah Karya Pertama</button>
        </div>`;
      container.querySelector('[data-new]').addEventListener('click', () => openModal(null, user, root));
      return;
    }
    container.innerHTML = `<div class="training-grid">${portfolios.map(p => renderCard(p, user, root)).join('')}</div>`;
    container.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const p = portfolios.find(x => x.id === b.dataset.edit);
      if (p) openModal(p, user, root);
    }));
    container.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => {
      MAKARA_UTILS.confirmDialog('Yakin ingin menghapus karya ini dari portofolio?', { title: 'Hapus Karya', okText: 'Hapus', danger: true }).then(ok => {
        if (ok) {
          MAKARA_STORE.deletePortfolio(b.dataset.delete);
          MAKARA_UTILS.toast('Karya dihapus dari portofolio.', 'success');
          render(root, user);
        }
      });
    }));
    MAKARA_UTILS.initReveal();
  }

  function renderCard(p, user, root) {
    const cat = MAKARA_STORE.getCategory(p.category);
    return `<article class="training-card reveal">
      <div class="card-thumb">${MAKARA_UTILS.thumbSVG(p.coverColor, MAKARA_UTILS.icon("book"), MAKARA_UTILS.escape(cat ? cat.name : ""), p.id)}</div>
      <div class="card-body">
        <div class="card-cat">${MAKARA_UTILS.escape(p.type || 'Personal Project')}</div>
        <h3 class="card-title">${MAKARA_UTILS.escape(p.title)}</h3>
        <p class="card-desc">${MAKARA_UTILS.escape(p.description)}</p>
        ${p.skills && p.skills.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${p.skills.map(s => `<span class="badge badge-olive">${MAKARA_UTILS.escape(s)}</span>`).join('')}</div>` : ''}
        ${p.tools && p.tools.length ? `<div class="text-xs text-muted mt-2">Tools: ${p.tools.map(MAKARA_UTILS.escape).join(', ')}</div>` : ''}
        <div class="card-footer">
          <span class="text-xs text-muted">${MAKARA_UTILS.formatDate(p.createdAt, 'short')}</span>
          <div class="flex gap-2">
            <button class="action-btn edit" data-edit="${p.id}">${MAKARA_UTILS.icon('edit')}</button>
            <button class="action-btn delete" data-delete="${p.id}">${MAKARA_UTILS.icon('trash')}</button>
          </div>
        </div>
      </div>
    </article>`;
  }

  function openModal(portfolio, user, root) {
    const cats = MAKARA_STORE.CATEGORIES;
    const p = portfolio || {};
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="modal-head">
        <h3>${portfolio ? 'Edit Karya' : 'Tambah Karya Portofolio'}</h3>
        <button class="modal-close">${MAKARA_UTILS.icon('close')}</button>
      </div>
      <div class="modal-body">
        <form id="portfolio-form">
          <div class="form-group">
            <label class="form-label">Judul Karya <span class="req">*</span></label>
            <input class="form-control" name="title" required value="${MAKARA_UTILS.escape(p.title || '')}" placeholder="cth: Redesain Identitas Visual Studio X">
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi <span class="req">*</span></label>
            <textarea class="form-control" name="description" rows="4" required placeholder="Jelaskan proyek, tujuan, dan hasil...">${MAKARA_UTILS.escape(p.description || '')}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Subsektor</label>
              <select class="form-control" name="category">
                ${cats.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${MAKARA_UTILS.escape(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tipe Proyek</label>
              <select class="form-control" name="type">
                ${['Personal Project','Proyek Klien','Bootcamp Project','Kompetisi','Kolaborasi'].map(t => `<option value="${t}" ${p.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Skills yang Digunakan (pisahkan koma)</label>
            <input class="form-control" name="skills" value="${MAKARA_UTILS.escape((p.skills || []).join(', '))}" placeholder="Branding, Tipografi, UI Design">
          </div>
          <div class="form-group">
            <label class="form-label">Tools yang Digunakan (pisahkan koma)</label>
            <input class="form-control" name="tools" value="${MAKARA_UTILS.escape((p.tools || []).join(', '))}" placeholder="Figma, Adobe Illustrator, Photoshop">
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Tanggal Karya</label>
              <input type="date" class="form-control" name="createdAt" value="${p.createdAt || new Date().toISOString().slice(0,10)}">
            </div>
            <div class="form-group">
              <label class="form-label">Warna Cover</label>
              <select class="form-control" name="coverColor">
                ${['#D87355','#8B865C','#36856B','#0F1B36','#D3BBA3'].map(c => `<option value="${c}" ${p.coverColor === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-hint">Pada versi produksi, fitur unggah gambar cover akan tersedia. Untuk demonstrasi, cover diwakili oleh warna pilihan.</div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close>Batal</button>
        <button class="btn btn-primary" data-save>${portfolio ? 'Simpan' : 'Tambah Karya'}</button>
      </div>`;
    const { overlay, close } = MAKARA_UTILS.openModal(card, { large: true });
    card.querySelectorAll('[data-close], .modal-close').forEach(b => b.addEventListener('click', close));
    card.querySelector('[data-save]').addEventListener('click', () => {
      const f = card.querySelector('#portfolio-form');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const data = {
        id: portfolio ? portfolio.id : undefined,
        userId: user.id,
        title: f.title.value.trim(),
        description: f.description.value.trim(),
        category: f.category.value,
        type: f.type.value,
        skills: f.skills.value.split(',').map(s => s.trim()).filter(Boolean),
        tools: f.tools.value.split(',').map(s => s.trim()).filter(Boolean),
        createdAt: f.createdAt.value,
        coverColor: f.coverColor.value,
      };
      MAKARA_STORE.savePortfolio(data);
      MAKARA_UTILS.toast(portfolio ? 'Karya diperbarui.' : 'Karya ditambahkan ke portofolio.', 'success');
      close();
      render(root, user);
    });
  }

  return { boot };
})();
