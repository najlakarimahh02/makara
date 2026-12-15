/* =============================================================
   MAKARA — progress.js
   Learning progress tracking with Chart.js visualizations.
   Falls back to simple bars if Chart.js is unavailable.
   ============================================================= */

const MAKARA_PROGRESS = (function () {
  function boot() {
    const root = document.querySelector('[data-progress]');
    if (!root) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (!user) return;
    render(root, user);
  }

  function render(root, user) {
    const enrolls = MAKARA_STORE.getEnrollmentsByUser(user.id);
    const certs = MAKARA_STORE.getCertificatesByUser(user.id);
    const active = enrolls.filter(e => e.status === 'active');
    const completed = enrolls.filter(e => e.status === 'completed');
    const avgProgress = active.length ? Math.round(active.reduce((s, e) => s + (e.progress || 0), 0) / active.length) : 0;

    // Skill competency from assessment
    const assessment = MAKARA_STORE.getAssessmentByUser(user.id);

    // Learning hours estimate (1 session = 2 hours estimate)
    const totalSessionsAttended = enrolls.reduce((s, e) => s + (e.attendance || 0), 0);
    const learningHours = totalSessionsAttended * 2;

    root.innerHTML = `
      <div class="stat-grid mb-5">
        <div class="stat-card">
          <div class="stat-icon navy">${MAKARA_UTILS.icon('graduation')}</div>
          <div class="stat-info">
            <div class="label">Program Aktif</div>
            <div class="num">${active.length}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon terra">${MAKARA_UTILS.icon('checkCircle')}</div>
          <div class="stat-info">
            <div class="label">Program Selesai</div>
            <div class="num">${completed.length}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">${MAKARA_UTILS.icon('chart')}</div>
          <div class="stat-info">
            <div class="label">Rata-rata Progres</div>
            <div class="num">${avgProgress}%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon olive">${MAKARA_UTILS.icon('clock')}</div>
          <div class="stat-info">
            <div class="label">Jam Belajar</div>
            <div class="num">${learningHours} jam</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-5">
        <div class="panel">
          <div class="panel-head"><h3>Progres per Program Aktif</h3></div>
          <div class="panel-body">
            ${active.length ? active.map(e => {
              const p = MAKARA_STORE.getProgram(e.programId);
              if (!p) return '';
              return `<div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm);margin-bottom:6px;">
                  <span style="font-family:var(--font-head);font-weight:600;">${MAKARA_UTILS.escape(p.title)}</span>
                  <span class="text-muted">${e.progress}%</span>
                </div>
                <div class="progress"><div class="progress-bar" style="width:${e.progress}%;"></div></div>
                <div class="text-xs text-muted mt-2">${e.materialsCompleted}/${e.materialsTotal} materi • ${e.attendance}/${e.totalSessions} sesi</div>
              </div>`;
            }).join('') : '<div class="empty-state"><h3>Belum ada program aktif</h3></div>'}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Kompetensi per Subsektor</h3></div>
          <div class="panel-body">
            <canvas id="competencyChart" height="220"></canvas>
            <div data-competency-fallback></div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-5">
        <div class="panel">
          <div class="panel-head"><h3>Tren Pembelajaran 6 Bulan</h3></div>
          <div class="panel-body">
            <canvas id="trendChart" height="220"></canvas>
            <div data-trend-fallback></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Distribusi Pencapaian</h3></div>
          <div class="panel-body">
            <canvas id="achievementChart" height="220"></canvas>
            <div data-achievement-fallback></div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Riwayat Pembelajaran</h3></div>
        <div class="panel-body">
          ${enrolls.length ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Program</th><th class="hide-mobile">Tanggal Daftar</th><th>Status</th><th class="hide-mobile">Progres</th><th class="hide-mobile">Sertifikat</th></tr></thead>
            <tbody>
              ${enrolls.slice().sort((a,b) => (b.enrolledAt||'').localeCompare(a.enrolledAt||'')).map(e => {
                const p = MAKARA_STORE.getProgram(e.programId);
                if (!p) return '';
                const hasCert = certs.some(c => c.programId === e.programId);
                const statusLabel = { active: 'Aktif', completed: 'Selesai', upcoming: 'Mendatang' }[e.status] || e.status;
                const statusClass = e.status === 'completed' ? 'success' : e.status === 'active' ? 'open' : 'draft';
                return `<tr>
                  <td><div class="cell-strong">${MAKARA_UTILS.escape(p.title)}</div></td>
                  <td class="hide-mobile">${MAKARA_UTILS.formatDate(e.enrolledAt, 'short')}</td>
                  <td><span class="status-pill ${statusClass}">${statusLabel}</span></td>
                  <td class="hide-mobile">${e.progress}%</td>
                  <td class="hide-mobile">${hasCert ? '<span class="badge badge-success">Ada</span>' : '<span class="text-muted">-</span>'}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table></div>` : '<div class="empty-state"><h3>Belum ada riwayat pembelajaran</h3></div>'}
        </div>
      </div>`;

    // Render charts
    renderCompetencyChart(assessment);
    renderTrendChart(enrolls);
    renderAchievementChart(enrolls, certs);
  }

  function renderCompetencyChart(assessment) {
    const canvas = document.getElementById('competencyChart');
    const fallback = document.querySelector('[data-competency-fallback]');
    if (!assessment || !assessment.results) {
      if (fallback) fallback.innerHTML = '<div class="empty-state"><h3>Belum ada asesmen</h3><p>Ikuti asesmen skill untuk melihat kompetensi per subsektor.</p><a href="assessment.html" class="btn btn-primary btn-sm mt-3">Ikuti Asesmen</a></div>';
      if (canvas) canvas.style.display = 'none';
      return;
    }
    const labels = assessment.results.map(r => {
      const c = MAKARA_STORE.getCategory(r.category);
      return c ? c.name : r.category;
    });
    const data = assessment.results.map(r => Math.round((r.score / r.maxScore) * 100));
    if (typeof Chart === 'undefined') {
      // Fallback to bars
      if (canvas) canvas.style.display = 'none';
      if (fallback) {
        fallback.innerHTML = `<div class="bar-chart">${data.map((v, i) => `<div class="bar" style="height:${Math.max(8, v)}%;background:var(--accent-terracotta);" data-label="${labels[i].slice(0, 4)}" data-value="${v}%"></div>`).join('')}</div>`;
      }
      return;
    }
    new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Skor (%)',
          data,
          backgroundColor: '#D87355',
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } },
          x: { ticks: { font: { size: 9 } } },
        },
      },
    });
  }

  function renderTrendChart(enrolls) {
    const canvas = document.getElementById('trendChart');
    const fallback = document.querySelector('[data-trend-fallback]');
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
    const labels = months.map(m => m.label);
    const data = months.map(m => m.count);
    if (typeof Chart === 'undefined') {
      if (canvas) canvas.style.display = 'none';
      if (fallback) {
        const max = Math.max(1, ...data);
        fallback.innerHTML = `<div class="bar-chart">${data.map((v, i) => `<div class="bar" style="height:${Math.max(8, (v/max)*100)}%;" data-label="${labels[i]}" data-value="${v}"></div>`).join('')}</div>`;
      }
      return;
    }
    new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Pendaftaran',
          data,
          borderColor: '#D87355',
          backgroundColor: 'rgba(216,115,85,0.12)',
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#D87355',
          pointRadius: 5,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    });
  }

  function renderAchievementChart(enrolls, certs) {
    const canvas = document.getElementById('achievementChart');
    const fallback = document.querySelector('[data-achievement-fallback]');
    const active = enrolls.filter(e => e.status === 'active').length;
    const completed = enrolls.filter(e => e.status === 'completed').length;
    const upcoming = enrolls.filter(e => e.status === 'upcoming').length;
    const data = [active, completed, upcoming];
    const labels = ['Aktif', 'Selesai', 'Mendatang'];
    const colors = ['#D87355', '#36856B', '#8B865C'];
    if (typeof Chart === 'undefined') {
      if (canvas) canvas.style.display = 'none';
      if (fallback) {
        const total = data.reduce((s, v) => s + v, 0) || 1;
        fallback.innerHTML = `<div class="legend">${labels.map((l, i) => `<div class="legend-item"><div class="legend-dot" style="background:${colors[i]}"></div><span>${l}</span><span class="val">${data[i]}</span></div>`).join('')}</div>`;
      }
      return;
    }
    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 12 } } },
        cutout: '60%',
      },
    });
  }

  return { boot };
})();
