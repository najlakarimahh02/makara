/* =============================================================
   MAKARA — assessment.js
   Skill-gap assessment with rule-based scoring.
   Not AI — transparent rule-based scoring.
   ============================================================= */

const MAKARA_ASSESSMENT = (function () {
  function boot() {
    const root = document.querySelector('[data-assessment]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    const existing = MAKARA_STORE.getAssessmentByUser(user.id);
    renderIntro(root, existing);
  }

  function renderIntro(root, existing) {
    root.innerHTML = `
      <div class="bento-card mb-5">
        <span class="eyebrow">Skill Assessment</span>
        <h2 class="section-title" style="font-size:var(--fs-xl);margin-top:8px;">Penilaian Keterampilan Awal</h2>
        <p class="section-sub" style="margin-top:8px;">Jawab ${MAKARA_STORE.getAssessmentQuestions().length} pertanyaan singkat tentang kemampuan kamu di berbagai subsektor kreatif. Sistem akan menghitung skor, mengidentifikasi kesenjangan keterampilan, dan memberikan saran jalur pembelajaran. <strong>Catatan:</strong> Penilaian ini berbasis aturan sederhana, bukan AI.</p>
        ${existing ? `
          <div style="margin-top:16px;padding:14px 16px;border-radius:var(--r-md);background:rgba(54,133,107,0.1);border:1px solid rgba(54,133,107,0.24);font-size:var(--fs-sm);">
            Kamu sudah pernah mengikuti asesmen pada ${MAKARA_UTILS.formatDate(existing.takenAt)}. Skor kamu: <strong>${existing.overallScore}/${existing.maxScore}</strong> (${existing.level}). <button class="btn btn-ghost btn-sm" data-retake style="margin-left:8px;">Ikuti ulang</button>
          </div>` : ''}
        <button class="btn btn-primary btn-lg mt-4" data-start>Mulai Asesmen</button>
      </div>
      <div data-assessment-quiz></div>
      <div data-assessment-result></div>
    `;
    if (existing) renderResult(root.querySelector('[data-assessment-result]'), existing);
    root.querySelector('[data-start]').addEventListener('click', () => startQuiz(root));
    const retake = root.querySelector('[data-retake]');
    if (retake) retake.addEventListener('click', () => startQuiz(root));
  }

  function startQuiz(root) {
    const questions = MAKARA_STORE.getAssessmentQuestions();
    const quizRoot = root.querySelector('[data-assessment-quiz]');
    root.querySelector('[data-assessment-result]').innerHTML = '';
    let idx = 0;
    const answers = {};
    function renderQuestion() {
      if (idx >= questions.length) {
        finishQuiz(root, answers);
        return;
      }
      const q = questions[idx];
      const cat = MAKARA_STORE.getCategory(q.category);
      quizRoot.innerHTML = `
        <div class="panel">
          <div class="panel-head" style="display:block;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="badge badge-olive">${MAKARA_UTILS.escape(cat ? cat.name : q.category)}</span>
              <span class="text-sm text-muted">Pertanyaan ${idx + 1} dari ${questions.length}</span>
            </div>
            <div class="progress" style="margin-top:8px;"><div class="progress-bar" style="width:${(idx / questions.length) * 100}%;"></div></div>
          </div>
          <div class="panel-body">
            <h3 style="font-size:var(--fs-md);margin-bottom:16px;">${MAKARA_UTILS.escape(q.question)}</h3>
            <div style="display:grid;gap:10px;">
              ${q.options.map((opt, i) => `
                <label style="display:flex;gap:12px;align-items:center;padding:14px;border:2px solid var(--border-soft);border-radius:var(--r-md);cursor:pointer;transition:border-color var(--dur) var(--ease),background var(--dur) var(--ease);" data-opt>
                  <input type="radio" name="q${q.id}" value="${opt.score}" style="accent-color:var(--accent-terracotta);">
                  <span style="font-size:var(--fs-sm);">${MAKARA_UTILS.escape(opt.label)}</span>
                </label>`).join('')}
            </div>
            <div style="display:flex;gap:10px;margin-top:18px;justify-content:space-between;">
              <button class="btn btn-ghost" data-prev ${idx === 0 ? 'disabled' : ''}>Sebelumnya</button>
              <button class="btn btn-primary" data-next disabled>${idx === questions.length - 1 ? 'Selesai' : 'Lanjut'}</button>
            </div>
          </div>
        </div>`;
      const opts = quizRoot.querySelectorAll('[data-opt]');
      const nextBtn = quizRoot.querySelector('[data-next]');
      opts.forEach(label => {
        const input = label.querySelector('input');
        label.addEventListener('click', () => {
          opts.forEach(l => { l.style.borderColor = 'var(--border-soft)'; l.style.background = 'transparent'; });
          input.checked = true;
          label.style.borderColor = 'var(--accent-terracotta)';
          label.style.background = 'rgba(216,115,85,0.06)';
          nextBtn.disabled = false;
        });
      });
      // Restore previous answer if exists
      if (answers[q.id] !== undefined) {
        opts.forEach(label => {
          const input = label.querySelector('input');
          if (parseInt(input.value) === answers[q.id]) {
            input.checked = true;
            label.style.borderColor = 'var(--accent-terracotta)';
            label.style.background = 'rgba(216,115,85,0.06)';
            nextBtn.disabled = false;
          }
        });
      }
      nextBtn.addEventListener('click', () => {
        const selected = quizRoot.querySelector(`input[name="q${q.id}"]:checked`);
        if (!selected) return;
        answers[q.id] = parseInt(selected.value);
        idx++;
        renderQuestion();
      });
      const prevBtn = quizRoot.querySelector('[data-prev]');
      if (prevBtn && !prevBtn.disabled) {
        prevBtn.addEventListener('click', () => { idx--; renderQuestion(); });
      }
    }
    renderQuestion();
  }

  function finishQuiz(root, answers) {
    const user = MAKARA_AUTH.getCurrentUser();
    const questions = MAKARA_STORE.getAssessmentQuestions();
    const results = questions.map(q => ({
      category: q.category,
      skill: q.skill,
      score: answers[q.id] || 0,
      maxScore: 3,
    }));
    const overall = results.reduce((s, r) => s + r.score, 0);
    const maxScore = results.reduce((s, r) => s + r.maxScore, 0);
    const pct = overall / maxScore;
    let level = 'Pemula';
    if (pct >= 0.65) level = 'Menengah';
    if (pct >= 0.85) level = 'Lanjutan';

    // Recommend path based on user's interests + weakest categories
    const sorted = results.slice().sort((a, b) => a.score - b.score);
    const weakest = sorted.slice(0, 3).map(r => MAKARA_STORE.getCategory(r.category)?.name).filter(Boolean);
    const recommendedPath = `Fokus pengembangan: ${weakest.join(', ') || 'eksplorasi berbagai bidang kreatif'}`;

    const assessment = {
      userId: user.id,
      takenAt: new Date().toISOString().slice(0, 10),
      results,
      overallScore: overall,
      maxScore,
      level,
      recommendedPath,
    };
    const saved = MAKARA_STORE.saveAssessment(assessment);
    MAKARA_UTILS.toast('Asesmen selesai! Skor kamu: ' + overall + '/' + maxScore, 'success');

    // Update user's currentLevel
    MAKARA_AUTH.updateProfile(user.id, { currentLevel: level });

    // Clear quiz section
    root.querySelector('[data-assessment-quiz]').innerHTML = '';
    renderResult(root.querySelector('[data-assessment-result]'), saved);
  }

  function renderResult(container, assessment) {
    if (!container || !assessment) return;
    const pct = Math.round((assessment.overallScore / assessment.maxScore) * 100);
    container.innerHTML = `
      <div class="bento-card">
        <div class="bento-card-head">
          <h3>Hasil Asesmen Skill</h3>
          <span class="badge badge-success">${assessment.level}</span>
        </div>
        <div class="welcome-stats" style="margin-top:0;">
          <div class="welcome-stat" style="background:var(--surface-2);">
            <div class="welcome-stat-num" style="color:var(--text-dark);">${assessment.overallScore}/${assessment.maxScore}</div>
            <div class="welcome-stat-label" style="color:var(--muted-gray);">Total Skor</div>
          </div>
          <div class="welcome-stat" style="background:var(--surface-2);">
            <div class="welcome-stat-num" style="color:var(--text-dark);">${pct}%</div>
            <div class="welcome-stat-label" style="color:var(--muted-gray);">Pencapaian</div>
          </div>
          <div class="welcome-stat" style="background:var(--surface-2);">
            <div class="welcome-stat-num" style="color:var(--text-dark);">${assessment.level}</div>
            <div class="welcome-stat-label" style="color:var(--muted-gray);">Level Saat Ini</div>
          </div>
          <div class="welcome-stat" style="background:var(--surface-2);">
            <div class="welcome-stat-num" style="color:var(--text-dark);font-size:var(--fs-md);">${MAKARA_UTILS.formatDate(assessment.takenAt, 'short')}</div>
            <div class="welcome-stat-label" style="color:var(--muted-gray);">Diambil Pada</div>
          </div>
        </div>
        <div style="margin-top:18px;padding:14px 16px;border-radius:var(--r-md);background:rgba(216,115,85,0.08);border:1px solid rgba(216,115,85,0.2);">
          <strong style="font-family:var(--font-head);font-size:var(--fs-sm);">Saran Jalur Pembelajaran:</strong>
          <p style="margin-top:4px;color:var(--text-dark);font-size:var(--fs-sm);">${MAKARA_UTILS.escape(assessment.recommendedPath)}</p>
        </div>
        <h4 style="margin:24px 0 12px;font-size:var(--fs-sm);">Detail Per Subsektor</h4>
        <div style="display:grid;gap:10px;">
          ${assessment.results.map(r => {
            const cat = MAKARA_STORE.getCategory(r.category);
            const p = Math.round((r.score / r.maxScore) * 100);
            return `<div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm);margin-bottom:4px;">
                <span>${MAKARA_UTILS.escape(cat ? cat.name : r.category)} — ${MAKARA_UTILS.escape(r.skill)}</span>
                <span class="text-muted">${r.score}/${r.maxScore}</span>
              </div>
              <div class="progress"><div class="progress-bar ${p >= 66 ? 'green' : p >= 33 ? '' : 'olive'}" style="width:${p}%;"></div></div>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap;">
          <a href="recommendations.html" class="btn btn-primary">Lihat Rekomendasi Program</a>
          <a href="dashboard.html" class="btn btn-outline">Ke Dashboard</a>
        </div>
        <p class="form-hint mt-3">Catatan: Penilaian berbasis aturan sederhana (rule-based), bukan model AI.</p>
      </div>`;
  }

  return { boot, renderResult };
})();
