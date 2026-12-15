# MAKARA Makassar — Platform Pengembangan Kompetensi Ekonomi Kreatif Sulawesi Selatan

> Konsep demonstrasi platform pengembangan kompetensi ekonomi kreatif untuk masyarakat Makassar dan Sulawesi Selatan.
> **Bukan layanan resmi Pemkot Makassar, Pemprov Sulsel, atau Kementerian Ekonomi Kreatif (Kemenekraf) Republik Indonesia.**

MAKARA adalah platform pengembangan kompetensi yang membantu masyarakat
menemukan program pelatihan sesuai profil, mengikuti pembelajaran terstruktur,
memantau perkembangan, dan membangun portofolio profesional — dalam satu
ekosistem digital. Dibangun sepenuhnya dengan **vanilla JavaScript (ES6+)**,
**HTML5**, dan **CSS3** — tanpa React, Vue, Angular, build step, atau
dependency backend.

---

## Daftar Isi

1. [Ringkasan Proyek](#ringkasan-proyek)
2. [Pembeda Utama MAKARA](#pembeda-utama-kreativa)
3. [Fitur Utama](#fitur-utama)
4. [Struktur Halaman](#struktur-halaman)
5. [Struktur Folder](#struktur-folder)
6. [Setup Lokal](#setup-lokal)
7. [Kredensial Demo](#kredensial-demo)
8. [Alur Pengguna](#alur-pengguna)
9. [Penjelasan localStorage](#penjelasan-localstorage)
10. [Deployment](#deployment)
11. [Limitasi & Rekomendasi Produksi](#limitasi--rekomendasi-produksi)
12. [Catatan Hukum & Etis](#catatan-hukum--etis)

---

## Ringkasan Proyek

MAKARA dirancang sebagai platform pendukung ekosistem pengembangan
kompetensi ekonomi kreatif Indonesia. Platform ini berfokus pada perjalanan
pengembangan kompetensi pengguna — bukan sekadar katalog pelatihan.

Target pengguna:
- **Peserta / Masyarakat** — pelaku kreatif, mahasiswa, UMKM, pekerja profesional.
- **Administrator** — pengelola data platform.
- **Mentor / Instruktur** — pemberi materi dan pendampingan.
- **Penyelenggara Pelatihan** — lembaga/komunitas mitra (per admin).

Platform mendukung **17 subsektor ekonomi kreatif** Indonesia:
Aplikasi, Pengembangan Permainan, Arsitektur, Desain Interior, Desain
Komunikasi Visual, Desain Produk, Fashion, Film/Animasi/Video, Fotografi,
Kriya, Kuliner, Musik, Penerbitan, Periklanan, Seni Pertunjukan, Seni Rupa,
Televisi dan Radio.

## Pembeda Utama MAKARA

1. **Personalized Learning Path** — Jalur pembelajaran berdasarkan kebutuhan kompetensi pengguna.
2. **Skill Gap Assessment** — Identifikasi kemampuan awal dan keterampilan yang perlu ditingkatkan (berbasis aturan, bukan AI).
3. **Unified Learning Calendar** — Seluruh jadwal program, acara, dan sesi mentoring terkumpul dalam satu kalender.
4. **Learning Progress Tracking** — Pemantauan perkembangan kompetensi dengan visualisasi Chart.js.
5. **Digital Competency Portfolio** — Riwayat pelatihan, pencapaian, sertifikat, dan karya dalam satu profil.
6. **Talent Development Analytics** — Administrator memperoleh gambaran kebutuhan kompetensi peserta berdasarkan data sistem.

## Fitur Utama

### Situs Publik
- Hero section dengan headline "Kembangkan Potensi Kreatifmu, Bangun Masa Depanmu."
- 17 subsektor ekonomi kreatif (grid interaktif).
- Program pelatihan pilihan.
- Alur penggunaan platform 5 langkah.
- Keunggulan MAKARA (Personalized Learning, Integrated Training, Digital Certificate, Professional Development).
- Acara mendatang (webinar, seminar, workshop, mentoring).
- Microblog pengumuman dengan modal baca.
- Testimoni ilustratif (jelas berlabel demonstrasi).
- **FAQ** interaktif (6 pertanyaan).
- Final CTA "Mulai Perjalanan Kreatifmu Hari Ini."
- Footer komprehensif dengan catatan demonstrasi.
- Animasi Three.js ringan di hero section dengan CSS fallback.

### Otentikasi & Onboarding
- Registrasi dengan validasi input.
- Login dengan akun demo (peserta & admin).
- **Onboarding multi-langkah (5 step)**: profil kompetensi lengkap (domisili, status, minat, skill, level, tujuan).
- Skill Assessment berbasis aturan dengan 8 pertanyaan per subsektor.
- Hasil asesmen: skor, level, saran jalur pembelajaran, detail per subsektor.

### Dashboard Peserta
- Welcome banner dengan statistik personal.
- **Next-steps prompt** untuk lengkapi profil/asesmen/portofolio.
- Rekomendasi pelatihan personal (rule-based dengan alasan).
- My Learning (program aktif, mendatang, selesai).
- **Kalender pembelajaran** (bulanan & mingguan).
- **Progres kompetensi** dengan grafik Chart.js (bar, line, doughnut).
- Sertifikat digital dengan QR verifikasi visual & cetak PDF.
- **Portofolio kreatif** (CRUD proyek/karya).
- **Mentoring & konsultasi** (daftar mentor, booking sesi, riwayat).
- **Komunitas kreatif** (daftar komunitas, diskusi, posting baru).
- Notifikasi dengan modal.
- Profil lengkap dengan minat, skills, tujuan profesional.

### Panel Admin
- Login admin terpisah dengan kredensial demo.
- **Analytics dashboard**: 4 stat card, chart pendaftaran 6 bulan, donut kategori populer.
- CRUD Program Pelatihan (form lengkap).
- CRUD Acara & Seminar.
- **CRUD Mentor** (tambah/edit/hapus mentor).
- CRUD Pengumuman / Microblog.
- Manajemen Peserta (profil, program terdaftar, sertifikat).
- **Manajemen Sertifikat** (terbitkan sertifikat demonstrasi).
- Settings: reset data, ekspor JSON, info localStorage.
- Modal form, dialog konfirmasi sebelum hapus, toast notifikasi, empty state, loading state.

## Struktur Halaman

| Halaman | Fungsi |
|---|---|
| `index.html` | Landing page publik. |
| `login.html` | Login peserta & admin. |
| `register.html` | Registrasi akun baru. |
| `onboarding.html` | Onboarding profil kompetensi (5 langkah). |
| `assessment.html` | Skill Assessment. |
| `dashboard.html` | Dashboard peserta (overview). |
| `programs.html` / `training.html` | Katalog program. |
| `program-detail.html` / `training-detail.html` | Detail program. |
| `recommendations.html` | Rekomendasi program personal. |
| `my-learning.html` | Program yang diikuti. |
| `calendar.html` | Kalender pembelajaran. |
| `progress.html` | Progres kompetensi (Chart.js). |
| `certificates.html` | Sertifikat & pencapaian. |
| `portfolio.html` | Portofolio karya kreatif. |
| `mentoring.html` | Mentoring & konsultasi. |
| `community.html` | Komunitas kreatif. |
| `events.html` | Acara & seminar publik. |
| `admin.html` | Dashboard administrator. |

## Struktur Folder

```
makara-platform/
├── index.html, login.html, register.html
├── onboarding.html, assessment.html
├── dashboard.html, my-learning.html
├── training.html, training-detail.html
├── recommendations.html, calendar.html, progress.html
├── certificates.html, portfolio.html
├── mentoring.html, community.html
├── events.html, admin.html
│
├── css/
│   ├── style.css           # Design tokens + situs publik
│   ├── dashboard.css       # Dashboard peserta
│   ├── admin.css           # Panel admin
│   └── responsive.css      # Breakpoint tablet/mobile
│
├── js/
│   ├── storage.js          # localStorage + 17 kategori + seed data + CRUD
│   ├── auth.js             # Otentikasi demo
│   ├── main.js             # Utilities, icons, header, footer, toast, modal
│   ├── training.js         # Katalog & detail pelatihan
│   ├── events.js           # Acara
│   ├── announcements.js    # Microblog
│   ├── dashboard.js        # Dashboard peserta + shared sidebar
│   ├── admin.js            # Panel admin (CRUD + analytics)
│   ├── assessment.js       # Skill assessment
│   ├── recommendations.js  # Rule-based recommendations + reasons
│   ├── calendar.js         # Kalender pembelajaran (bulan/minggu)
│   ├── progress.js         # Progres kompetensi (Chart.js)
│   ├── portfolio.js        # Portofolio CRUD
│   ├── mentoring.js        # Mentor list + booking
│   ├── community.js        # Komunitas & diskusi
│   └── animations.js       # Three.js hero (WebGL + fallback)
│
├── assets/
│   ├── logo/{logo.svg, favicon.svg}
│   └── README.md
│
├── vercel.json             # Konfigurasi Vercel
├── netlify.toml            # Konfigurasi Netlify
├── .nojekyll               # Nonaktifkan Jekyll untuk GitHub Pages
└── README.md               # Dokumen ini
```

## Setup Lokal

Tidak ada build step. Dua cara untuk menjalankan:

### Cara 1 — Buka langsung
1. Ekstrak `makara-platform.zip`.
2. Buka `index.html` di browser modern (Chrome, Firefox, Edge, Safari).

### Cara 2 — Static server (direkomendasikan)
```bash
cd makara-platform
python3 -m http.server 8000
# Buka http://localhost:8000
```

VS Code: instal ekstensi **Live Server**, klik kanan `index.html` → "Open with Live Server".

## Kredensial Demo

Platform sudah berisi data demonstrasi yang otomatis di-seed pada kunjungan pertama.

### Akun Peserta
| Email                  | Kata Sandi |
|------------------------|------------|
| `andi@makara.demo`   | `demo123`  |
| `sari@makara.demo`   | `demo123`  |

### Akun Admin
Buka `admin.html`:
| Email                  | Kata Sandi |
|------------------------|------------|
| `admin@makara.demo`  | `admin123` |

### Reset Data
Di panel admin → Settings → "Reset ke Data Awal", atau jalankan di console browser:
```js
MAKARA_STORE.resetAll();
location.reload();
```

## Alur Pengguna

Perjalanan lengkap peserta di MAKARA:

1. **Daftar akun** (`register.html`) → otomatis login.
2. **Onboarding profil kompetensi** (`onboarding.html`) — 5 langkah: domisili, status, minat 17 subsektor, skill yang dimiliki, level, skill target, tujuan profesional.
3. **Skill Assessment** (`assessment.html`) — 8 pertanyaan, identifikasi skill gap, saran jalur pembelajaran.
4. **Rekomendasi program** (`recommendations.html`) — rule-based, setiap rekomendasi disertai alasan.
5. **Daftar program** (`training-detail.html`) → pendaftaran satu klik.
6. **My Learning** (`my-learning.html`) — pantau program aktif, mendatang, selesai.
7. **Kalender pembelajaran** (`calendar.html`) — semua jadwal dalam satu tampilan (bulanan/mingguan).
8. **Progres kompetensi** (`progress.html`) — visualisasi Chart.js (bar, line, doughnut).
9. **Sertifikat** (`certificates.html`) — QR verifikasi visual, unduh PDF.
10. **Portofolio** (`portfolio.html`) — dokumentasi karya dan proyek.
11. **Mentoring** (`mentoring.html`) — booking sesi dengan mentor.
12. **Komunitas** (`community.html`) — diskusi dan kolaborasi.

## Penjelasan localStorage

Seluruh data platform disimpan di `localStorage` browser pengguna:

| Key                          | Isi                                   |
|------------------------------|---------------------------------------|
| `kreativa_users`             | Akun pengguna & admin                 |
| `kreativa_session`           | Sesi login aktif                      |
| `kreativa_programs`          | Program pelatihan                     |
| `kreativa_events`            | Acara & seminar                       |
| `kreativa_announcements`     | Pengumuman/microblog                  |
| `kreativa_enrollments`       | Pendaftaran peserta ke program        |
| `kreativa_certificates`      | Sertifikat yang diterbitkan           |
| `kreativa_notifications`     | Notifikasi per pengguna               |
| `kreativa_mentors`           | Daftar mentor                         |
| `kreativa_mentor_sessions`   | Sesi mentoring yang dijadwalkan       |
| `kreativa_communities`       | Komunitas ekonomi kreatif             |
| `kreativa_community_posts`   | Postingan komunitas                   |
| `kreativa_assessments`       | Hasil skill assessment                |
| `kreativa_portfolios`        | Portofolio karya pengguna             |
| `kreativa_schema_version`    | Versi schema data (2.0.0)             |

**PENTING:**
- localStorage hanya untuk **frontend demonstration**.
- Data per-browser dan per-perangkat — tidak sinkron antar perangkat.
- **Tidak aman** untuk produksi: kredensial tersimpan plain-text, tidak ada server-side validation.
- Untuk produksi: gunakan backend, database, dan authentication server-side (JWT, OAuth, dll).

## Deployment

### Deploy ke Vercel
1. Buat akun di [vercel.com](https://vercel.com).
2. Install Vercel CLI: `npm i -g vercel`.
3. Di folder proyek:
   ```bash
   cd makara-platform
   vercel
   ```
4. Vercel akan mendeteksi `vercel.json` dan langsung mendeploy sebagai static site.
5. Atau via dashboard web: New Project → import repository → deploy.

### Deploy ke Netlify
1. Buat akun di [netlify.com](https://netlify.com).
2. Drag-and-drop folder `makara-platform/` ke dashboard Netlify, atau:
   ```bash
   npm i -g netlify-cli
   cd makara-platform
   netlify deploy --prod
   ```
3. Pilih publish directory: `.` (root proyek).
4. Tidak ada build command.

`netlify.toml` sudah mengaktifkan security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`.

### Deploy ke GitHub Pages
1. Buat repository GitHub baru (cth: `makara-platform`).
2. Upload seluruh isi folder:
   ```bash
   cd makara-platform
   git init
   git add .
   git commit -m "Initial MAKARA platform"
   git branch -M main
   git remote add origin https://github.com/USERNAME/makara-platform.git
   git push -u origin main
   ```
3. Buka repository di GitHub → **Settings** → **Pages**.
4. Source: **Deploy from a branch**.
5. Branch: **main**, folder: **/(root)**.
6. Klik **Save**.
7. Tunggu 1-2 menit, akses di `https://USERNAME.github.io/makara-platform/`.

`.nojekyll` sudah disertakan agar GitHub Pages tidak memproses folder dengan Jekyll.

## Limitasi & Rekomendasi Produksi

### Limitasi
- Autentikasi berbasis localStorage — **tidak aman** untuk produksi.
- Data per-browser, tidak sinkron antar pengguna/perangkat.
- Tidak ada otorisasi server-side.
- Sertifikat adalah dokumen demonstrasi — **bukan** dokumen resmi Kemenekraf.
- Tautan Google Meet / Zoom adalah URL demo.
- Testimoni dan mentor adalah konten ilustratif.
- Rekomendasi pelatihan berbasis aturan sederhana, bukan model machine learning.
- Skill assessment berbasis pilihan pengguna, bukan model AI.

### Rekomendasi Produksi
- Implementasikan backend (Node.js/Express, Django, Fastify, dll.) dengan database (PostgreSQL).
- Gunakan authentication server-side (Argon2/bcrypt, JWT atau session cookie HttpOnly).
- Tambahkan rate limiting, CSRF protection, input sanitization server-side.
- Integrasi payment gateway untuk program berbayar.
- Integrasi video platform API (Zoom OAuth, Google Meet API) untuk auto-generate meeting.
- Integrasi skema sertifikasi nasional (LSP, BNSP) untuk sertifikat resmi.
- Verifikasi sertifikat via QR code yang resolve ke endpoint server.
- Implementasikan RBAC yang lebih ketat dan audit log.
- Backup & disaster recovery untuk database.
- Tambahkan analytics service (Posthog, Plausible).
- Pertimbangkan integrasi dengan ekosistem seperti EKRAF Hub melalui mekanisme resmi.

## Catatan Hukum & Etis

- Platform ini adalah **konsep demonstrasi** untuk tujuan portfolio/edukasi/UI-UX showcase.
- **Bukan** layanan resmi yang diluncurkan atau didukung oleh Kementerian Ekonomi Kreatif Republik Indonesia atau pemerintah Indonesia.
- Seluruh nama pelatihan, pembicara, mentor, tanggal, lokasi, dan testimoni adalah **konten ilustratif**.
- Logo "K" pada platform adalah logo demonstrasi, bukan logo resmi Kemenekraf.
- Jangan pernah menyatakan atau menyiratkan bahwa platform ini adalah layanan resmi pemerintah.
- Sertifikat demonstrasi tidak boleh diklaim sebagai sertifikasi kompetensi resmi.

---

© 2026 MAKARA — Konsep Demonstrasi Platform Pengembangan Kompetensi Ekonomi Kreatif.
