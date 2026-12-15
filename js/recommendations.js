/* =============================================================
   MAKARA — recommendations.js
   Enhanced rule-based recommendation engine with reasons.
   Each recommendation includes WHY it's recommended.
   ============================================================= */

const MAKARA_RECOMMEND = (function () {
  function boot() {
    const root = document.querySelector('[data-recommendations]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    render(root, user);
  }

  function render(root, user) {
    const assessment = MAKARA_STORE.getAssessmentByUser(user.id);
    const enrolledIds = MAKARA_STORE.getEnrollmentsByUser(user.id).map(e => e.programId);
    const programs = MAKARA_STORE.getPrograms().filter(p => !enrolledIds.includes(p.id) && p.status === 'open');

    // Score every program with reasons
    const scored = programs.map(p => {
      const reasons = [];
      let score = 0;
      if ((user.interests || []).includes(p.category)) {
        score += 50;
        const cat = MAKARA_STORE.getCategory(p.category);
        reasons.push({ icon: 'target', text: `Sesuai minat di ${cat ? cat.name : p.category}` });
      }
      if (assessment) {
        const ar = assessment.results.find(r => r.category === p.category);
        if (ar) {
          if (ar.score < 2) {
            score += 30;
            reasons.push({ icon: 'compass', text: `Mengisi kesenjangan keterampilan di bidang ini (skor asesmen ${ar.score}/${ar.maxScore})` });
          } else if (ar.score >= 2 && p.level === 'Lanjutan') {
            score += 15;
            reasons.push({ icon: 'sparkles', text: 'Lanjutan dari kompetensi yang sudah kamu kuasai' });
          }
        }
      }
      if (user.currentLevel && p.level === user.currentLevel) {
        score += 15;
        reasons.push({ icon: 'check', text: `Sesuai level saat ini (${user.currentLevel})` });
      }
      if ((p.tags || []).some(t => (user.desiredSkills || []).some(s => t.toLowerCase().includes(s.toLowerCase())))) {
        score += 25;
        const matched = (p.tags || []).filter(t => (user.desiredSkills || []).some(s => t.toLowerCase().includes(s.toLowerCase())));
        reasons.push({ icon: 'sparkles', text: `Mengembangkan skill yang kamu targetkan: ${matched.join(', ')}` });
      }
      if (p.featured) {
        score += 5;
        reasons.push({ icon: 'award', text: 'Program pilihan featured' });
      }
      if (reasons.length === 0) {
        reasons.push({ icon: 'compass', text: 'Eksplorasi bidang baru untuk memperluas wawasan kreatif' });
      }
      return { p, score, reasons };
    }).sort((a, b) => b.score - a.score);

    const top = scored.slice(0, 6);

    // Profile summary
    const profileSummary = `
      <div class="bento-card mb-5">
        <div class="bento-card-head">
          <h3>Profil Rekomendasi Kamu</h3>
          <a href="onboarding.html" class="btn btn-ghost btn-sm">Perbarui Profil</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
          <div style="padding:14px;background:var(--surface-2);border-radius:var(--r-md);">
            <div class="text-xs text-muted" style="text-transform:uppercase;letter-spacing:0.06em;">Minat Subsektor</div>
            <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
              ${(user.interests || []).length ? user.interests.map(i => {
                const c = MAKARA_STORE.getCategory(i);
                return c ? `<span class="badge badge-olive">${MAKARA_UTILS.escape(c.name)}</span>` : '';
              }).join('') : '<span class="text-muted text-sm">Belum dipilih</span>'}
            </div>
          </div>
          <div style="padding:14px;background:var(--surface-2);border-radius:var(--r-md);">
            <div class="text-xs text-muted" style="text-transform:uppercase;letter-spacing:0.06em;">Level Saat Ini</div>
            <div style="margin-top:6px;font-family:var(--font-head);font-weight:700;">${MAKARA_UTILS.escape(user.currentLevel || '-')}</div>
          </div>
          <div style="padding:14px;background:var(--surface-2);border-radius:var(--r-md);">
            <div class="text-xs text-muted" style="text-transform:uppercase;letter-spacing:0.06em;">Skill Target</div>
            <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
              ${(user.desiredSkills || []).length ? user.desiredSkills.map(s => `<span class="badge badge-terra">${MAKARA_UTILS.escape(s)}</span>`).join('') : '<span class="text-muted text-sm">Belum dipilih</span>'}
            </div>
          </div>
          <div style="padding:14px;background:var(--surface-2);border-radius:var(--r-md);">
            <div class="text-xs text-muted" style="text-transform:uppercase;letter-spacing:0.06em;">Asesmen Skill</div>
            <div style="margin-top:6px;font-family:var(--font-head);font-weight:700;">
              ${assessment ? `${assessment.overallScore}/${assessment.maxScore} (${assessment.level})` : '<span class="text-muted text-sm font-normal">Belum diambil</span>'}
            </div>
            ${!assessment ? `<a href="assessment.html" class="text-xs" style="color:var(--accent-terracotta);">Ikuti asesmen &rarr;</a>` : ''}
          </div>
        </div>
      </div>`;

    const recsHtml = top.length ? `
      <div class="section-head left" style="display:flex;justify-content:space-between;align-items:flex-end;max-width:none;">
        <div>
          <span class="eyebrow">Personalized untuk Kamu</span>
          <h2 class="section-title" style="font-size:var(--fs-xl);">Rekomendasi Program</h2>
          <p class="section-sub">Sistem merekomendasikan ${top.length} program berdasarkan profil dan asesmen kamu. Setiap rekomendasi disertai alasan.</p>
        </div>
      </div>
      <div style="display:grid;gap:18px;">
        ${top.map(({ p, reasons, score }) => renderRecommendCard(p, reasons, score)).join('')}
      </div>` : `
      <div class="empty-state">
        <div class="empty-state-icon">${MAKARA_UTILS.icon('sparkles')}</div>
        <h3>Belum ada rekomendasi tersedia</h3>
        <p>Lengkapi profil dan ikuti asesmen untuk mendapatkan rekomendasi program yang dipersonalisasi.</p>
        <a href="onboarding.html" class="btn btn-primary mt-4">Lengkapi Profil</a>
      </div>`;

    root.innerHTML = profileSummary + recsHtml + `
      <div class="form-hint text-center mt-5">Sistem rekomendasi menggunakan pendekatan berbasis aturan (rule-based), bukan AI. Setiap rekomendasi disertai alasan yang transparan.</div>
    `;
    MAKARA_UTILS.initReveal();
  }

  function renderRecommendCard(prog, reasons, score) {
    const cat = MAKARA_STORE.getCategory(prog.category);
    const quota = prog.quota - (prog.registered || 0);
    const matchPct = Math.min(100, Math.round((score / 100) * 100));
    return `<article class="training-card reveal" style="grid-template-columns: 1fr;">
      <div style="display:grid;grid-template-columns:160px 1fr;gap:0;">
        <a href="training-detail.html?id=${prog.id}" class="card-thumb" style="aspect-ratio:1;">
          ${MAKARA_UTILS.thumbSVG(prog.thumbColor, MAKARA_UTILS.categoryIcon(prog.category), MAKARA_UTILS.escape(cat ? cat.name : ""), prog.id)}
        </a>
        <div class="card-body">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <div class="card-cat">${MAKARA_UTILS.escape(cat ? cat.name : '')}</div>
              <h3 class="card-title" style="margin-top:4px;"><a href="training-detail.html?id=${prog.id}">${MAKARA_UTILS.escape(prog.title)}</a></h3>
            </div>
            <span class="badge badge-terra">${matchPct}% match</span>
          </div>
          <p class="card-desc" style="margin-top:8px;">${MAKARA_UTILS.escape(prog.description)}</p>
          <div style="margin-top:12px;padding:12px 14px;background:var(--surface-2);border-radius:var(--r-md);border-left:3px solid var(--accent-terracotta);">
            <div style="font-family:var(--font-head);font-weight:600;font-size:var(--fs-xs);text-transform:uppercase;letter-spacing:0.06em;color:var(--accent-terracotta);margin-bottom:8px;">Mengapa direkomendasikan</div>
            <ul style="display:grid;gap:6px;font-size:var(--fs-sm);">
              ${reasons.map(r => `<li style="display:flex;gap:8px;align-items:flex-start;">${MAKARA_UTILS.icon(r.icon)}<span>${MAKARA_UTILS.escape(r.text)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="card-footer" style="margin-top:12px;">
            <span class="card-quota"><strong>${quota}</strong> kuota tersisa • ${MAKARA_UTILS.formatDate(prog.startDate, 'short')}</span>
            <a href="training-detail.html?id=${prog.id}" class="btn btn-secondary btn-sm">Lihat Program</a>
          </div>
        </div>
      </div>
    </article>`;
  }

  return { boot, renderRecommendCard };
})();
