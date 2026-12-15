/* =============================================================
   MAKARA — storage.js
   localStorage-based data layer for the demonstration platform.
   All data here is SAMPLE/DEMO data. NOT production-secure.
   ============================================================= */

const MAKARA_STORE = (function () {
  const PREFIX = 'makara_';
  const VERSION_KEY = PREFIX + 'schema_version';
  const SCHEMA_VERSION = '4.0.0';

  const KEYS = {
    users: PREFIX + 'users',
    session: PREFIX + 'session',
    programs: PREFIX + 'programs',
    events: PREFIX + 'events',
    announcements: PREFIX + 'announcements',
    enrollments: PREFIX + 'enrollments',
    certificates: PREFIX + 'certificates',
    notifications: PREFIX + 'notifications',
    profile: PREFIX + 'profile_prefs',
    mentors: PREFIX + 'mentors',
    communities: PREFIX + 'communities',
    communityPosts: PREFIX + 'community_posts',
    assessments: PREFIX + 'assessment_results',
    portfolios: PREFIX + 'portfolios',
    mentorSessions: PREFIX + 'mentor_sessions',
  };

  /* ---------- Low-level helpers ---------- */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('MAKARA storage: failed to read', key, e);
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('MAKARA storage: failed to write', key, e);
      return false;
    }
  }
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Seed data: categories (17 subsektor ekonomi kreatif) ---------- */
  const CATEGORIES = [
    { id: 'aplikasi', name: 'Aplikasi', icon: 'game' },
    { id: 'pengembangan_permainan', name: 'Pengembangan Permainan', icon: 'game' },
    { id: 'arsitektur', name: 'Arsitektur', icon: 'building' },
    { id: 'interior', name: 'Desain Interior', icon: 'sofa' },
    { id: 'dkv', name: 'Desain Komunikasi Visual', icon: 'palette' },
    { id: 'desain_produk', name: 'Desain Produk', icon: 'craft' },
    { id: 'fashion', name: 'Fashion', icon: 'shirt' },
    { id: 'film', name: 'Film, Animasi, dan Video', icon: 'film' },
    { id: 'fotografi', name: 'Fotografi', icon: 'camera' },
    { id: 'kriya', name: 'Kriya', icon: 'craft' },
    { id: 'kuliner', name: 'Kuliner', icon: 'utensils' },
    { id: 'musik', name: 'Musik', icon: 'music' },
    { id: 'penerbitan', name: 'Penerbitan', icon: 'book' },
    { id: 'periklanan', name: 'Periklanan', icon: 'megaphone' },
    { id: 'seni_pertunjukan', name: 'Seni Pertunjukan', icon: 'mask' },
    { id: 'seni_rupa', name: 'Seni Rupa', icon: 'brush' },
    { id: 'tv_radio', name: 'Televisi dan Radio', icon: 'broadcast' },
  ];

  /* ---------- Seed data: programs ---------- */
  const SEED_PROGRAMS = [
    {
      id: 'prog_001',
      title: 'Digital Marketing untuk UMKM Kreatif',
      category: 'dkv',
      type: 'bootcamp',
      method: 'online',
      description: 'Program bootcamp intensif selama 4 minggu yang membekali pelaku UMKM kreatif dengan strategi pemasaran digital, mulai dari riset pasar, manajemen media sosial, hingga iklan berbayar yang efektif.',
      trainer: 'Rizki Amelia Putri, M.M.',
      trainerRole: 'Digital Marketing Strategist',
      startDate: '2026-01-12',
      endDate: '2026-02-09',
      duration: '4 minggu',
      schedule: 'Senin & Rabu, 19.00 - 21.00 WITA',
      quota: 40,
      registered: 28,
      deadline: '2026-01-08',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-dmk',
      meetingPlatform: 'Google Meet',
      tags: ['Digital Marketing', 'UMKM', 'Media Sosial'],
      level: 'Pemula',
      price: 'Gratis',
      featured: true,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_002',
      title: 'Branding dan Identitas Visual Produk',
      category: 'dkv',
      type: 'workshop',
      method: 'offline',
      description: 'Workshop tatap muka yang membahas proses membangun identitas merek yang kuat, dari riset positioning, naming, hingga eksekusi logo dan sistem visual yang konsisten.',
      trainer: 'Bima Saputra',
      trainerRole: 'Creative Director, Studio Palapa',
      startDate: '2026-01-20',
      endDate: '2026-01-21',
      duration: '2 hari',
      schedule: 'Sabtu & Minggu, 09.00 - 16.00 WITA',
      quota: 25,
      registered: 22,
      deadline: '2026-01-15',
      status: 'open',
      location: 'Titik Koha Creative Space, Makassar',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Branding', 'Identitas Visual', 'Desain'],
      level: 'Menengah',
      price: 'Rp 150.000',
      featured: true,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_003',
      title: 'UI/UX Design Fundamental',
      category: 'aplikasi',
      type: 'bootcamp',
      method: 'online',
      description: 'Pelatihan dasar desain pengalaman dan antarmuka pengguna, mencakup riset pengguna, pembuatan wireframe, prototyping dengan Figma, hingga dasar usability testing.',
      trainer: 'Anindita Chandra',
      trainerRole: 'Senior Product Designer',
      startDate: '2026-02-03',
      endDate: '2026-03-03',
      duration: '4 minggu',
      schedule: 'Selasa & Kamis, 20.00 - 22.00 WITA',
      quota: 50,
      registered: 41,
      deadline: '2026-01-30',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-uiux',
      meetingPlatform: 'Zoom',
      tags: ['UI', 'UX', 'Figma', 'Product Design'],
      level: 'Pemula',
      price: 'Gratis',
      featured: true,
      thumbColor: '#36856B',
    },
    {
      id: 'prog_004',
      title: 'Fotografi Produk Profesional',
      category: 'fotografi',
      type: 'workshop',
      method: 'offline',
      description: 'Workshop praktik fotografi produk untuk kebutuhan e-commerce dan katalog, mencakup pencahayaan, komposisi, styling, hingga editing dasar menggunakan Lightroom.',
      trainer: 'Hendra Wijaya',
      trainerRole: 'Commercial Photographer',
      startDate: '2026-02-15',
      endDate: '2026-02-16',
      duration: '2 hari',
      schedule: 'Sabtu & Minggu, 10.00 - 17.00 WITA',
      quota: 20,
      registered: 18,
      deadline: '2026-02-10',
      status: 'open',
      location: 'Studio Lensa Kreatif Makassar, Pettarani',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Fotografi', 'Produk', 'Lightroom'],
      level: 'Menengah',
      price: 'Rp 250.000',
      featured: true,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_005',
      title: 'Pengembangan Bisnis Kreatif',
      category: 'periklanan',
      type: 'mentoring',
      method: 'online',
      description: 'Sesi mentoring bulanan untuk founder dan pemilik usaha kreatif, membahas strategi pertumbuhan, model bisnis, pendanaan, dan ekspansi pasar.',
      trainer: 'Sari Mahendra, MBA',
      trainerRole: 'Venture Builder & Mentor',
      startDate: '2026-01-25',
      endDate: '2026-06-25',
      duration: '6 bulan',
      schedule: 'Sabtu, 09.00 - 11.00 WITA (bulanan)',
      quota: 15,
      registered: 12,
      deadline: '2026-01-20',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-bisnis',
      meetingPlatform: 'Google Meet',
      tags: ['Bisnis', 'Mentoring', 'Startup'],
      level: 'Lanjutan',
      price: 'Gratis',
      featured: false,
      thumbColor: '#0F1B36',
    },
    {
      id: 'prog_006',
      title: 'Dasar Pengembangan Aplikasi Mobile',
      category: 'pengembangan_permainan',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 6 minggu pengembangan aplikasi mobile dengan React Native, dari setup environment, komponen UI, navigasi, hingga publikasi aplikasi sederhana.',
      trainer: 'Reza Pratama',
      trainerRole: 'Mobile Engineer & Educator',
      startDate: '2026-03-02',
      endDate: '2026-04-13',
      duration: '6 minggu',
      schedule: 'Senin, Rabu, Jumat, 19.30 - 21.30 WITA',
      quota: 35,
      registered: 9,
      deadline: '2026-02-25',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-mobile',
      meetingPlatform: 'Zoom',
      tags: ['Mobile', 'React Native', 'JavaScript'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_007',
      title: 'Storytelling untuk Film Pendek',
      category: 'film',
      type: 'seminar',
      method: 'online',
      description: 'Seminar online tentang seni storytelling dalam film pendek, mencakup struktur naratif, pengembangan karakter, dan teknik visual storytelling.',
      trainer: 'Lukman Hakim',
      trainerRole: 'Film Director & Screenwriter',
      startDate: '2026-01-30',
      endDate: '2026-01-30',
      duration: '3 jam',
      schedule: 'Jumat, 19.00 - 22.00 WITA',
      quota: 200,
      registered: 156,
      deadline: '2026-01-28',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-film',
      meetingPlatform: 'Zoom',
      tags: ['Film', 'Storytelling', 'Naskah'],
      level: 'Menengah',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_008',
      title: 'Pengantar Produksi Musik Digital',
      category: 'musik',
      type: 'workshop',
      method: 'offline',
      description: 'Workshop dasar produksi musik dengan DAW, mencakup arrangement, mixing dasar, dan pengenalan instrumen virtual untuk musisi pemula.',
      trainer: 'Bayu Setiawan',
      trainerRole: 'Music Producer',
      startDate: '2026-02-22',
      endDate: '2026-02-23',
      duration: '2 hari',
      schedule: 'Sabtu & Minggu, 13.00 - 18.00 WITA',
      quota: 18,
      registered: 15,
      deadline: '2026-02-18',
      status: 'open',
      location: 'Rumah Musik Kreatif Makassar, Rappocini',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Musik', 'Produksi', 'DAW'],
      level: 'Pemula',
      price: 'Rp 200.000',
      featured: false,
      thumbColor: '#36856B',
    },
    {
      id: 'prog_009',
      title: 'Fashion Sustainability & Upcycling',
      category: 'fashion',
      type: 'workshop',
      method: 'offline',
      description: 'Workshop fashion berkelanjutan dan teknik upcycling untuk perancang busana, mencakup pemilihan bahan, teknik rekonstruksi, dan praktik produksi ramah lingkungan.',
      trainer: 'Maya Lestari',
      trainerRole: 'Sustainable Fashion Designer',
      startDate: '2026-03-08',
      endDate: '2026-03-09',
      duration: '2 hari',
      schedule: 'Sabtu & Minggu, 10.00 - 16.00 WITA',
      quota: 22,
      registered: 7,
      deadline: '2026-03-03',
      status: 'open',
      location: 'Fashion Hub Makassar, Panakkukang',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Fashion', 'Sustainability', 'Upcycling'],
      level: 'Menengah',
      price: 'Rp 175.000',
      featured: false,
      thumbColor: '#D3BBA3',
    },
    {
      id: 'prog_010',
      title: 'Kuliner Kreatif: Plating & Branding',
      category: 'kuliner',
      type: 'workshop',
      method: 'offline',
      description: 'Workshop kuliner kreatif yang memadukan teknik plating profesional dengan strategi branding untuk pelaku usaha makanan dan restoran.',
      trainer: 'Chef Anton Wibowo',
      trainerRole: 'Executive Chef & Culinary Consultant',
      startDate: '2026-02-28',
      endDate: '2026-03-01',
      duration: '2 hari',
      schedule: 'Sabtu & Minggu, 09.00 - 15.00 WITA',
      quota: 24,
      registered: 24,
      deadline: '2026-02-20',
      status: 'closed',
      location: 'Pendopo Kuliner Makassar, Losari',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Kuliner', 'Plating', 'Branding'],
      level: 'Menengah',
      price: 'Rp 300.000',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_011',
      title: 'Animasi 2D dengan Perangkat Open Source',
      category: 'film',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp animasi 2D menggunakan perangkat lunak open source, mencakup prinsip animasi, rigging, hingga produksi klip animasi pendek.',
      trainer: 'Dewi Anggraini',
      trainerRole: 'Animator & Educator',
      startDate: '2026-03-10',
      endDate: '2026-04-21',
      duration: '6 minggu',
      schedule: 'Selasa & Kamis, 20.00 - 22.00 WITA',
      quota: 30,
      registered: 5,
      deadline: '2026-03-05',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-anim',
      meetingPlatform: 'Google Meet',
      tags: ['Animasi', '2D', 'Open Source'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_012',
      title: 'Kriya Tangan: Inovasi Produk Berbasis Budaya',
      category: 'kriya',
      type: 'mentoring',
      method: 'offline',
      description: 'Program mentoring pengembangan produk kriya berbasis kearifan lokal, mencakup desain produk, manajemen produksi, dan strategi pemasaran.',
      trainer: 'Pak Sadino',
      trainerRole: 'Master Craftsman',
      startDate: '2026-02-01',
      endDate: '2026-05-01',
      duration: '3 bulan',
      schedule: 'Sabtu, 10.00 - 12.00 WITA (bulanan)',
      quota: 12,
      registered: 8,
      deadline: '2026-01-25',
      status: 'open',
      location: 'Sanggar Tenun Bugis, Wajo Makassar',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Kriya', 'Budaya', 'Mentoring'],
      level: 'Menengah',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D3BBA3',
    },
    {
      id: 'prog_013',
      title: 'Bootcamp Fullstack Web Developer Kreatif',
      category: 'aplikasi',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp intensif 12 minggu untuk membangun aplikasi web fullstack modern dengan React, Node.js, dan database PostgreSQL. Cocok untuk calon developer yang ingin masuk industri tech kreatif.',
      trainer: 'Dimas Pratama',
      trainerRole: 'Senior Fullstack Engineer',
      startDate: '2026-02-10',
      endDate: '2026-04-30',
      duration: '12 minggu',
      schedule: 'Senin, Rabu, Jumat, 19.30 - 22.00 WITA',
      quota: 30,
      registered: 14,
      deadline: '2026-02-05',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-fullstack',
      meetingPlatform: 'Zoom',
      tags: ['Web Development', 'React', 'Node.js', 'PostgreSQL'],
      level: 'Menengah',
      price: 'Gratis',
      featured: true,
      thumbColor: '#0F1B36',
    },
    {
      id: 'prog_014',
      title: 'Bootcamp Game Development dengan Unity',
      category: 'pengembangan_permainan',
      type: 'bootcamp',
      method: 'online',
      description: 'Pelatihan 8 minggu pengembangan game 2D dan 3D menggunakan Unity Engine, dari dasar C# scripting hingga publikasi game ke Google Play Store.',
      trainer: 'Reza Fadillah',
      trainerRole: 'Game Developer & Studio Founder',
      startDate: '2026-03-15',
      endDate: '2026-05-10',
      duration: '8 minggu',
      schedule: 'Selasa & Kamis, 20.00 - 22.30 WITA',
      quota: 25,
      registered: 11,
      deadline: '2026-03-10',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-game-dev',
      meetingPlatform: 'Zoom',
      tags: ['Game Development', 'Unity', 'C#', 'Game Design'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_015',
      title: 'Bootcamp Data Visualization untuk Jurnalisme Kreatif',
      category: 'dkv',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 6 minggu menguasai data visualization untuk kebutuhan jurnalisme dan storytelling kreatif, dengan tools seperti D3.js, Figma, dan Tableau.',
      trainer: 'Lestari Wijayanti',
      trainerRole: 'Data Journalist & Visual Designer',
      startDate: '2026-02-20',
      endDate: '2026-04-03',
      duration: '6 minggu',
      schedule: 'Senin & Kamis, 19.00 - 21.00 WITA',
      quota: 35,
      registered: 19,
      deadline: '2026-02-15',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-dataviz',
      meetingPlatform: 'Google Meet',
      tags: ['Data Visualization', 'D3.js', 'Storytelling', 'Journalism'],
      level: 'Menengah',
      price: 'Gratis',
      featured: true,
      thumbColor: '#36856B',
    },
    {
      id: 'prog_016',
      title: 'Bootcamp Fashion Digital Entrepreneur',
      category: 'fashion',
      type: 'bootcamp',
      method: 'hybrid',
      description: 'Program 10 minggu membangun brand fashion digital dari nol — dari riset pasar, desain koleksi, produksi small batch, hingga strategi e-commerce dan social commerce.',
      trainer: 'Maya Lestari',
      trainerRole: 'Sustainable Fashion Designer',
      startDate: '2026-03-01',
      endDate: '2026-05-10',
      duration: '10 minggu',
      schedule: 'Sabtu, 10.00 - 13.00 WITA (online + 2 sesi offline)',
      quota: 20,
      registered: 8,
      deadline: '2026-02-24',
      status: 'open',
      location: 'Fashion Hub Makassar (sesi offline)',
      meetingLink: 'https://zoom.us/j/demo-makara-fashion',
      meetingPlatform: 'Zoom',
      tags: ['Fashion', 'Brand Building', 'E-commerce', 'Entrepreneurship'],
      level: 'Menengah',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_017',
      title: 'Bootcamp Mobile Photography untuk Konten Kreator',
      category: 'fotografi',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 4 minggu fotografi profesional menggunakan kamera HP — komposisi, pencahayaan alami, editing dengan Lightroom Mobile, dan strategi konten visual.',
      trainer: 'Hendra Wijaya',
      trainerRole: 'Commercial Photographer',
      startDate: '2026-02-05',
      endDate: '2026-03-05',
      duration: '4 minggu',
      schedule: 'Rabu & Jumat, 19.00 - 21.00 WITA',
      quota: 50,
      registered: 38,
      deadline: '2026-02-01',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-mobphoto',
      meetingPlatform: 'Google Meet',
      tags: ['Fotografi', 'Mobile', 'Lightroom', 'Content Creation'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D3BBA3',
    },
    {
      id: 'prog_018',
      title: 'Bootcamp Film Documentary Production',
      category: 'film',
      type: 'bootcamp',
      method: 'offline',
      description: 'Bootcamp intensif 5 minggu produksi film dokumenter pendek — dari riset cerita, pre-production, shooting, hingga post-production. Setiap peserta menghasilkan 1 film pendek.',
      trainer: 'Lukman Hakim',
      trainerRole: 'Film Director & Screenwriter',
      startDate: '2026-03-20',
      endDate: '2026-04-24',
      duration: '5 minggu',
      schedule: 'Sabtu & Minggu, 09.00 - 17.00 WITA',
      quota: 15,
      registered: 9,
      deadline: '2026-03-15',
      status: 'open',
      location: 'Rumah Film Sulawesi, Mariso Makassar',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Film', 'Documentary', 'Production', 'Editing'],
      level: 'Lanjutan',
      price: 'Rp 500.000',
      featured: false,
      thumbColor: '#0F1B36',
    },
    {
      id: 'prog_019',
      title: 'Bootcamp Music Production & Beat Making',
      category: 'musik',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 6 minggu produksi musik digital dengan Ableton Live — dari dasar music theory, beat making, arrangement, hingga mixing dan mastering dasar.',
      trainer: 'Bayu Setiawan',
      trainerRole: 'Music Producer',
      startDate: '2026-02-15',
      endDate: '2026-03-29',
      duration: '6 minggu',
      schedule: 'Selasa & Kamis, 20.00 - 22.00 WITA',
      quota: 30,
      registered: 22,
      deadline: '2026-02-10',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-music-prod',
      meetingPlatform: 'Zoom',
      tags: ['Musik', 'Ableton', 'Beat Making', 'Mixing'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_020',
      title: 'Bootcamp Culinary Business untuk UMKM',
      category: 'kuliner',
      type: 'bootcamp',
      method: 'hybrid',
      description: 'Program 8 minggu membangun usaha kuliner dari konsep hingga scaling — menu engineering, food cost, brand, online presence, dan ekspansi multi-cabang.',
      trainer: 'Chef Anton Wibowo',
      trainerRole: 'Executive Chef & Culinary Consultant',
      startDate: '2026-03-10',
      endDate: '2026-05-05',
      duration: '8 minggu',
      schedule: 'Sabtu, 13.00 - 16.00 WITA (online + 2 sesi dapur)',
      quota: 25,
      registered: 17,
      deadline: '2026-03-05',
      status: 'open',
      location: 'Pendopo Kuliner Makassar (sesi dapur)',
      meetingLink: 'https://meet.google.com/demo-makara-culinary',
      meetingPlatform: 'Google Meet',
      tags: ['Kuliner', 'Bisnis', 'UMKM', 'F&B'],
      level: 'Menengah',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_021',
      title: 'Bootcamp Interior Design untuk Rumah Tinggal',
      category: 'interior',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 6 minggu desain interior ruang tinggal — dari konsep, space planning, pemilihan material, hingga presentasi 3D render dengan SketchUp.',
      trainer: 'Arini Kusuma',
      trainerRole: 'Interior Designer',
      startDate: '2026-02-25',
      endDate: '2026-04-08',
      duration: '6 minggu',
      schedule: 'Senin & Rabu, 19.30 - 21.30 WITA',
      quota: 30,
      registered: 12,
      deadline: '2026-02-20',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-interior',
      meetingPlatform: 'Zoom',
      tags: ['Interior Design', 'SketchUp', '3D Render', 'Residential'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#D3BBA3',
    },
    {
      id: 'prog_022',
      title: 'Bootcamp Architecture Visualization & Rendering',
      category: 'arsitektur',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 7 minggu architectural visualization profesional — modeling dengan Revit/Rhino, rendering dengan Lumion/V-Ray, hingga animasi walkthrough.',
      trainer: 'Bima Saputra',
      trainerRole: 'Architectural Visualizer',
      startDate: '2026-03-05',
      endDate: '2026-04-23',
      duration: '7 minggu',
      schedule: 'Selasa & Jumat, 20.00 - 22.00 WITA',
      quota: 20,
      registered: 6,
      deadline: '2026-02-28',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-archviz',
      meetingPlatform: 'Zoom',
      tags: ['Architecture', 'Visualization', 'Lumion', 'V-Ray'],
      level: 'Lanjutan',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
    {
      id: 'prog_023',
      title: 'Bootcamp Product Design & Manufacturing',
      category: 'desain_produk',
      type: 'bootcamp',
      method: 'offline',
      description: 'Bootcamp intensif 4 minggu desain produk dan prototyping — dari riset, sketching, CAD modeling dengan Fusion 360, hingga 3D printing prototype.',
      trainer: 'Nadia Kusuma',
      trainerRole: 'Industrial Product Designer',
      startDate: '2026-03-22',
      endDate: '2026-04-19',
      duration: '4 minggu',
      schedule: 'Sabtu & Minggu, 10.00 - 16.00 WITA',
      quota: 18,
      registered: 7,
      deadline: '2026-03-17',
      status: 'open',
      location: 'Makerspace Makassar, Tamalanrea',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Product Design', 'Fusion 360', '3D Printing', 'Prototyping'],
      level: 'Menengah',
      price: 'Rp 350.000',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_024',
      title: 'Bootcamp Brand Strategist Profesional',
      category: 'periklanan',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 8 minggu strategi brand profesional — brand audit, positioning, narrative, identity system, brand activation, dan brand measurement.',
      trainer: 'Sari Mahendra, MBA',
      trainerRole: 'Venture Builder & Mentor',
      startDate: '2026-02-12',
      endDate: '2026-04-09',
      duration: '8 minggu',
      schedule: 'Kamis, 19.00 - 21.30 WITA',
      quota: 25,
      registered: 18,
      deadline: '2026-02-07',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-brand',
      meetingPlatform: 'Google Meet',
      tags: ['Branding', 'Strategy', 'Marketing', 'Brand Identity'],
      level: 'Lanjutan',
      price: 'Gratis',
      featured: true,
      thumbColor: '#0F1B36',
    },
    {
      id: 'prog_025',
      title: 'Bootcamp Performing Arts Management',
      category: 'seni_pertunjukan',
      type: 'bootcamp',
      method: 'offline',
      description: 'Bootcamp 5 minggu manajemen seni pertunjukan — produksi, kurasi, sponsorship, marketing pertunjukan, dan manajemen tim kreatif.',
      trainer: 'Teguh Aribowo',
      trainerRole: 'Performing Arts Producer',
      startDate: '2026-03-12',
      endDate: '2026-04-16',
      duration: '5 minggu',
      schedule: 'Sabtu, 10.00 - 14.00 WITA',
      quota: 20,
      registered: 5,
      deadline: '2026-03-07',
      status: 'open',
      location: 'Teater Fort Rotterdam, Makassar',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Performing Arts', 'Production', 'Management', 'Curation'],
      level: 'Menengah',
      price: 'Rp 200.000',
      featured: false,
      thumbColor: '#D3BBA3',
    },
    {
      id: 'prog_026',
      title: 'Bootcamp Visual Arts Studio Practice',
      category: 'seni_rupa',
      type: 'bootcamp',
      method: 'offline',
      description: 'Bootcamp studio 4 minggu untuk seniman muda — pengembangan karya, eksplorasi medium (lukis, instalasi, mixed media), dan persiapan pameran.',
      trainer: 'Aldo Hermawan',
      trainerRole: 'Visual Artist & Curator',
      startDate: '2026-02-18',
      endDate: '2026-03-19',
      duration: '4 minggu',
      schedule: 'Sabtu & Minggu, 11.00 - 16.00 WITA',
      quota: 15,
      registered: 9,
      deadline: '2026-02-13',
      status: 'open',
      location: 'Studio Seni Rupa Makassar, Biringkanaya',
      meetingLink: '',
      meetingPlatform: '',
      tags: ['Seni Rupa', 'Studio Practice', 'Lukis', 'Mixed Media'],
      level: 'Menengah',
      price: 'Rp 300.000',
      featured: false,
      thumbColor: '#D87355',
    },
    {
      id: 'prog_027',
      title: 'Bootcamp Broadcasting & Content Radio Modern',
      category: 'tv_radio',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 5 minggu broadcasting dan content creation untuk radio modern — announcing, content planning, podcast integration, dan social media amplification.',
      trainer: 'Maya Anggini',
      trainerRole: 'Broadcaster & Radio Producer',
      startDate: '2026-02-08',
      endDate: '2026-03-15',
      duration: '5 minggu',
      schedule: 'Senin & Rabu, 19.00 - 21.00 WITA',
      quota: 30,
      registered: 14,
      deadline: '2026-02-03',
      status: 'open',
      meetingLink: 'https://zoom.us/j/demo-makara-broadcast',
      meetingPlatform: 'Zoom',
      tags: ['Broadcasting', 'Radio', 'Podcast', 'Content'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#36856B',
    },
    {
      id: 'prog_028',
      title: 'Bootcamp Publishing & Editorial Digital',
      category: 'penerbitan',
      type: 'bootcamp',
      method: 'online',
      description: 'Bootcamp 6 minggu publishing digital — editorial planning, content strategy, layout dengan Adobe InDesign, dan distribusi via platform digital.',
      trainer: 'Putri Anjani',
      trainerRole: 'Editorial Director',
      startDate: '2026-03-01',
      endDate: '2026-04-12',
      duration: '6 minggu',
      schedule: 'Selasa & Kamis, 19.30 - 21.30 WITA',
      quota: 25,
      registered: 8,
      deadline: '2026-02-24',
      status: 'open',
      meetingLink: 'https://meet.google.com/demo-makara-publishing',
      meetingPlatform: 'Google Meet',
      tags: ['Publishing', 'Editorial', 'InDesign', 'Digital Media'],
      level: 'Pemula',
      price: 'Gratis',
      featured: false,
      thumbColor: '#8B865C',
    },
  ];

  /* ---------- Seed data: events ---------- */
  const SEED_EVENTS = [
    {
      id: 'evt_001',
      title: 'Webinar: Masa Depan Ekonomi Kreatif Makassar & Sulsel',
      type: 'webinar',
      method: 'online',
      date: '2026-01-22',
      time: '19.00 - 21.30 WITA',
      location: 'Online via Zoom',
      link: 'https://zoom.us/j/demo-makara-webinar-mks',
      platform: 'Zoom',
      speaker: 'Dr. Ir. Budi Hartono, M.Si.',
      speakerRole: 'Pakar Ekonomi Kreatif Sulsel',
      description: 'Webinar membaca peluang dan tantangan ekonomi kreatif Makassar di tahun 2026, dengan fokus pada adaptasi teknologi dan ekspansi pasar global untuk produk khas Sulsel seperti tenun songket, kuliner Coto/Konro, dan kerajinan phinisi.',
      quota: 500,
      registered: 312,
      status: 'open',
    },
    {
      id: 'evt_002',
      title: 'Seminar Publik: Kebijakan Pemkot Makassar untuk Industri Kreatif',
      type: 'seminar',
      method: 'offline',
      date: '2026-02-05',
      time: '09.00 - 12.00 WITA',
      location: 'Auditorium Pemkot Makassar, Baruga',
      link: '',
      platform: '',
      speaker: 'Panel Lintas Lembaga',
      speakerRole: 'Pemkot Makassar & Asosiasi Industri',
      description: 'Seminar publik yang membahas kebijakan terbaru Pemkot Makassar dan Pemprov Sulsel dalam mendukung pertumbuhan industri kreatif daerah.',
      quota: 300,
      registered: 187,
      status: 'open',
    },
    {
      id: 'evt_003',
      title: 'Workshop: Pengembangan Portofolio Kreatif',
      type: 'workshop',
      method: 'online',
      date: '2026-02-12',
      time: '14.00 - 17.00 WITA',
      location: 'Online via Google Meet',
      link: 'https://meet.google.com/demo-makara-portofolio',
      platform: 'Google Meet',
      speaker: 'Nadia Kusuma',
      speakerRole: 'Creative Recruiter',
      description: 'Workshop membangun portofolio kreatif yang menarik untuk melamar peluang kerja dan proyek di industri kreatif.',
      quota: 80,
      registered: 64,
      status: 'open',
    },
    {
      id: 'evt_004',
      title: 'Mentoring Session: Karier di Industri Game',
      type: 'mentoring',
      method: 'online',
      date: '2026-02-19',
      time: '19.30 - 21.00 WITA',
      location: 'Online via Zoom',
      link: 'https://zoom.us/j/demo-makara-game',
      platform: 'Zoom',
      speaker: 'Aditya Rahman',
      speakerRole: 'Game Studio Founder',
      description: 'Sesi mentoring karier untuk profesional muda yang ingin masuk industri pengembangan game.',
      quota: 30,
      registered: 27,
      status: 'open',
    },
    {
      id: 'evt_005',
      title: 'Talkshow: Perempuan di Industri Kreatif',
      type: 'talkshow',
      method: 'offline',
      date: '2026-03-07',
      time: '13.00 - 16.00 WITA',
      location: 'Creative Hub Makassar, Losari',
      link: '',
      platform: '',
      speaker: 'Panel Perempuan Kreatif',
      speakerRole: 'Praktisi Industri Kreatif',
      description: 'Talkshow inspiratif bersama perempuan-perempuan yang berkiprah di berbagai subsektor ekonomi kreatif.',
      quota: 150,
      registered: 98,
      status: 'open',
    },
    {
      id: 'evt_006',
      title: 'Bootcamp Info Session: MAKARA Cohort 2026',
      type: 'info_session',
      method: 'online',
      date: '2026-01-18',
      time: '20.00 - 21.00 WITA',
      location: 'Online via YouTube Live',
      link: 'https://youtube.com/demo-makara',
      platform: 'YouTube',
      speaker: 'Tim MAKARA',
      speakerRole: 'Platform Curator',
      description: 'Sesi informasi tentang program bootcamp MAKARA Cohort 2026, termasuk cara pendaftaran dan kurikulum.',
      quota: 1000,
      registered: 542,
      status: 'open',
    },
  ];

  /* ---------- Seed data: announcements ---------- */
  const SEED_ANNOUNCEMENTS = [
    {
      id: 'ann_001',
      title: 'Pendaftaran Bootcamp UI/UX Design Fundamental Telah Dibuka',
      excerpt: 'Pelatihan gratis selama 4 minggu untuk mempersiapkan talenta digital Makassar memasuki industri product design. Pendaftaran ditutup 30 Januari 2026.',
      content: 'MAKARA membuka pendaftaran untuk bootcamp UI/UX Design Fundamental yang akan dimulai pada 3 Februari 2026. Program ini cocok untuk pemula di Makassar dan Sulawesi Selatan yang ingin memahami dasar-dasar desain pengalaman dan antarmuka pengguna. Materi mencakup riset pengguna, wireframing, prototyping dengan Figma, dan dasar usability testing. Pendaftaran gratis dan dibuka hingga 30 Januari 2026 pukul 23.59 WITA.',
      date: '2026-01-10',
      category: 'Pengumuman Pelatihan',
      thumbColor: '#D87355',
      featured: true,
    },
    {
      id: 'ann_002',
      title: 'Webinar Nasional: Masa Depan Ekonomi Kreatif Indonesia',
      excerpt: 'Bergabunglah dalam webinar nasional bersama pakar ekonomi kreatif untuk membaca peluang dan tantangan industri di tahun 2026.',
      content: 'MAKARA menggelar webinar nasional pada 22 Januari 2026 pukul 19.00 WITA, membahas masa depan ekonomi kreatif Indonesia. Pembicara utama adalah Dr. Ir. Budi Hartono, M.Si., pakar ekonomi kreatif yang akan membahas adaptasi teknologi dan ekspansi pasar global. Pendaftaran gratis terbuka hingga kuota 500 peserta terpenuhi.',
      date: '2026-01-08',
      category: 'Event',
      thumbColor: '#8B865C',
      featured: true,
    },
    {
      id: 'ann_003',
      title: 'Tips: Cara Memaksimalkan Profil Kreatifmu di Platform MAKARA',
      excerpt: 'Lengkapi minat dan tujuan profesionalmu untuk mendapatkan rekomendasi pelatihan yang paling relevan dengan kebutuhanmu.',
      content: 'Profil yang lengkap membantu sistem rekomendasi MAKARA menampilkan pelatihan yang paling sesuai dengan minat dan tujuan profesionalmu. Pastikan kamu memilih subsektor ekonomi kreatif utama, level skill saat ini, dan skills yang ingin dikembangkan. Sistem rekomendasi berbasis aturan akan terus diperbarui seiring interaksi kamu di platform.',
      date: '2026-01-05',
      category: 'Tips Belajar',
      thumbColor: '#36856B',
      featured: false,
    },
    {
      id: 'ann_004',
      title: 'Pembaruan Platform MAKARA Versi 1.0',
      excerpt: 'Kini tersedia fitur rekomendasi pelatihan personal, manajemen jadwal belajar, dan akses sertifikat digital dalam satu dashboard.',
      content: 'Versi 1.0 platform MAKARA memperkenalkan dashboard pengguna yang baru dengan rekomendasi pelatihan personal, manajemen jadwal belajar terintegrasi, serta manajemen sertifikat digital. Tim produk terus mengumpulkan masukan dari komunitas untuk iterasi berikutnya.',
      date: '2026-01-03',
      category: 'Pembaruan Platform',
      thumbColor: '#0F1B36',
      featured: false,
    },
    {
      id: 'ann_005',
      title: 'Peluang Inkubasi Bisnis Kreatif 2026 Telah Dibuka',
      excerpt: 'Program inkubasi bisnis kreatif tahun 2026 membuka pendaftaran untuk founder startup dan pelaku UMKM di 15 subsektor ekonomi kreatif.',
      content: 'Program inkubasi bisnis kreatif 2026 membuka pendaftaran bagi founder startup dan pelaku UMKM di 15 subsektor ekonomi kreatif. Program berlangsung selama 6 bulan dan mencakup mentoring, workshop, akses jaringan industri, serta potensi pendanaan. Informasi lengkap dapat dilihat di katalog program pelatihan.',
      date: '2026-01-12',
      category: 'Peluang',
      thumbColor: '#D3BBA3',
      featured: false,
    },
    {
      id: 'ann_006',
      title: 'Studi Kasus: Kisah Founder UMKM yang Naik Kelas Lewat Pelatihan Digital',
      excerpt: 'Pelajari bagaimana pelatihan digital marketing MAKARA membantu seorang pelaku UMKM fashion mengembangkan pasar hingga ke luar negeri.',
      content: 'Sebuah studi kasus terbaru mengulas perjalanan seorang pelaku UMKM fashion yang berhasil mengembangkan pasar hingga ke luar negeri setelah mengikuti pelatihan digital marketing di platform MAKARA. Kisah ini bagian dari seri studi kasus yang mendokumentasikan dampak nyata program pengembangan kompetensi ekonomi kreatif.',
      date: '2026-01-15',
      category: 'Studi Kasus',
      thumbColor: '#D87355',
      featured: false,
    },
  ];

  /* ---------- Seed data: testimonials (DEMO) ---------- */
  const SEED_TESTIMONIALS = [
    {
      name: 'Andi Mappangara',
      role: 'Founder, Tenun Bugis Wajo',
      location: 'Makassar, Sulawesi Selatan',
      initials: 'AM',
      quote: 'Pelatihan branding di MAKARA membantu saya merumuskan ulang positioning usaha tenun songket kami. Sekarang produk songket Wajo kami lebih mudah dikenali dan pesanan meningkat dua kali lipat dalam tiga bulan.',
    },
    {
      name: 'Sitti Hairani',
      role: 'Mobile Developer',
      location: 'Makassar, Sulawesi Selatan',
      initials: 'SH',
      quote: 'Bootcamp pengembangan aplikasi mobile sangat terstruktur. Mentor responsif dan materi langsung bisa diterapkan di proyek nyata. Saya berhasil merilis aplikasi pertama untuk UMKM kuliner Coto Makassar dua minggu setelah bootcamp selesai.',
    },
    {
      name: 'Rahmat Tahir',
      role: 'Independent Photographer',
      location: 'Makassar, Sulawesi Selatan',
      initials: 'RT',
      quote: 'Sebagai fotografer yang seringdokumentasi budaya Makassar dan Pantai Losari, saya butuh upgrade skill secara fleksibel. MAKARA memungkinkan saya belajar dari praktisi berpengalaman tanpa harus meninggalkan pekerjaan klien.',
    },
  ];

  /* ---------- Seed data: users ---------- */
  const SEED_USERS = [
    {
      id: 'user_demo',
      name: 'Andi Pratama',
      email: 'andi@makara.demo',
      password: 'demo123',
      role: 'user',
      bio: 'Desainer grafis independen yang sedang memperluas keahlian ke UI/UX dan pengembangan produk digital.',
      location: 'Makassar, Sulawesi Selatan',
      interests: ['dkv', 'apps_game', 'fotografi'],
      currentLevel: 'Menengah',
      desiredSkills: ['UI Design', 'UX Research', 'Product Strategy'],
      goals: 'Berpindah karier dari desainer grafis menjadi product designer.',
      joinedAt: '2025-12-01',
      avatarInitials: 'AP',
    },
    {
      id: 'user_sari',
      name: 'Sari Indah',
      email: 'sari@makara.demo',
      password: 'demo123',
      role: 'user',
      bio: 'Pemilik UMKM fashion yang sedang mempelajari digital marketing dan branding untuk mengembangkan bisnis.',
      location: 'Makassar, Sulawesi Selatan',
      interests: ['fashion', 'dkv'],
      currentLevel: 'Pemula',
      desiredSkills: ['Digital Marketing', 'Branding'],
      goals: 'Mengembangkan pasar UMKM fashion ke kanal online.',
      joinedAt: '2025-11-15',
      avatarInitials: 'SI',
    },
    {
      id: 'admin_demo',
      name: 'Admin MAKARA',
      email: 'admin@makara.demo',
      password: 'admin123',
      role: 'admin',
      bio: 'Administrator platform demonstrasi MAKARA.',
      location: 'Makassar, Sulawesi Selatan',
      interests: [],
      currentLevel: '',
      desiredSkills: [],
      goals: '',
      joinedAt: '2025-10-01',
      avatarInitials: 'AK',
    },
  ];

  /* ---------- Seed data: enrollments ---------- */
  const SEED_ENROLLMENTS = [
    {
      id: 'enr_001',
      userId: 'user_demo',
      programId: 'prog_003',
      enrolledAt: '2026-01-05',
      status: 'active',
      progress: 35,
      attendance: 3,
      totalSessions: 8,
      materialsCompleted: 3,
      materialsTotal: 8,
    },
    {
      id: 'enr_002',
      userId: 'user_demo',
      programId: 'prog_001',
      enrolledAt: '2026-01-08',
      status: 'active',
      progress: 18,
      attendance: 1,
      totalSessions: 8,
      materialsCompleted: 1,
      materialsTotal: 8,
    },
    {
      id: 'enr_003',
      userId: 'user_demo',
      programId: 'prog_007',
      enrolledAt: '2026-01-12',
      status: 'completed',
      progress: 100,
      attendance: 1,
      totalSessions: 1,
      materialsCompleted: 3,
      materialsTotal: 3,
      completedAt: '2026-01-30',
    },
    {
      id: 'enr_004',
      userId: 'user_sari',
      programId: 'prog_001',
      enrolledAt: '2026-01-07',
      status: 'active',
      progress: 22,
      attendance: 2,
      totalSessions: 8,
      materialsCompleted: 2,
      materialsTotal: 8,
    },
    {
      id: 'enr_005',
      userId: 'user_sari',
      programId: 'prog_002',
      enrolledAt: '2026-01-15',
      status: 'upcoming',
      progress: 0,
      attendance: 0,
      totalSessions: 2,
      materialsCompleted: 0,
      materialsTotal: 4,
    },
  ];

  /* ---------- Seed data: certificates ---------- */
  const SEED_CERTIFICATES = [
    {
      id: 'cert_001',
      userId: 'user_demo',
      programId: 'prog_007',
      programTitle: 'Storytelling untuk Film Pendek',
      issuedAt: '2026-01-30',
      certificateNumber: 'KRT-2026-001-AP',
      trainer: 'Lukman Hakim',
      score: 'Lulus',
      skills: ['Storytelling', 'Visual Narrative', 'Screenwriting'],
    },
  ];

  /* ---------- Seed data: mentors ---------- */
  const SEED_MENTORS = [
    {
      id: 'mentor_001',
      name: 'Anindita Chandra',
      role: 'Senior Product Designer',
      expertise: ['dkv', 'aplikasi'],
      skillsOffered: ['UI Design', 'UX Research', 'Design System', 'Prototyping'],
      bio: 'Product designer dengan 8 tahun pengalaman di produk digital konsumen. Sebelumnya bekerja di beberapa unicorn Indonesia.',
      location: 'Makassar',
      method: 'online',
      rating: 4.9,
      sessionsCount: 47,
      hourlyRate: 'Gratis (demonstrasi)',
      avatarInitials: 'AC',
      available: ['Senin 19.00-21.00', 'Rabu 19.00-21.00'],
    },
    {
      id: 'mentor_002',
      name: 'Sari Mahendra, MBA',
      role: 'Venture Builder & Mentor',
      expertise: ['periklanan', 'fashion'],
      skillsOffered: ['Business Model', 'Fundraising', 'Growth Strategy', 'Market Expansion'],
      bio: 'Mentor bisnis untuk founder startup dan UMKM kreatif. Aktif di beberapa program inkubasi nasional.',
      location: 'Makassar',
      method: 'online',
      rating: 4.8,
      sessionsCount: 62,
      hourlyRate: 'Gratis (demonstrasi)',
      avatarInitials: 'SM',
      available: ['Selasa 18.00-20.00', 'Jumat 16.00-18.00'],
    },
    {
      id: 'mentor_003',
      name: 'Hendra Wijaya',
      role: 'Commercial Photographer',
      expertise: ['fotografi', 'film'],
      skillsOffered: ['Product Photography', 'Lighting', 'Composition', 'Post-Processing'],
      bio: 'Fotografer komersial untuk brand fashion dan kuliner. Pengajar tamu di beberapa institusi desain.',
      location: 'Makassar',
      method: 'offline',
      rating: 4.9,
      sessionsCount: 28,
      hourlyRate: 'Rp 250.000/sesi',
      avatarInitials: 'HW',
      available: ['Sabtu 10.00-12.00', 'Minggu 14.00-16.00'],
    },
    {
      id: 'mentor_004',
      name: 'Maya Lestari',
      role: 'Sustainable Fashion Designer',
      expertise: ['fashion', 'kriya'],
      skillsOffered: ['Fashion Design', 'Sustainability', 'Upcycling', 'Brand Building'],
      bio: 'Perancang busana ramah lingkungan yang fokus pada praktik produksi etis dan material berkelanjutan.',
      location: 'Makassar',
      method: 'hybrid',
      rating: 4.7,
      sessionsCount: 19,
      hourlyRate: 'Rp 200.000/sesi',
      avatarInitials: 'ML',
      available: ['Kamis 19.00-21.00'],
    },
    {
      id: 'mentor_005',
      name: 'Lukman Hakim',
      role: 'Film Director & Screenwriter',
      expertise: ['film', 'seni_pertunjukan'],
      skillsOffered: ['Storytelling', 'Visual Narrative', 'Screenwriting', 'Directing'],
      bio: 'Sutradara film pendek yang karyanya masuk seleksi festival internasional. Pengajar tamu senior.',
      location: 'Makassar',
      method: 'online',
      rating: 4.8,
      sessionsCount: 34,
      hourlyRate: 'Gratis (demonstrasi)',
      avatarInitials: 'LH',
      available: ['Rabu 20.00-22.00', 'Sabtu 19.00-21.00'],
    },
    {
      id: 'mentor_006',
      name: 'Chef Anton Wibowo',
      role: 'Executive Chef & Culinary Consultant',
      expertise: ['kuliner'],
      skillsOffered: ['Culinary Arts', 'Menu Development', 'Plating', 'F&B Business'],
      bio: 'Chef konsultan untuk restoran dan hotel. Spesialisasi pada modern Indonesian cuisine.',
      location: 'Makassar',
      method: 'offline',
      rating: 4.9,
      sessionsCount: 22,
      hourlyRate: 'Rp 300.000/sesi',
      avatarInitials: 'AW',
      available: ['Sabtu 09.00-11.00'],
    },
  ];

  /* ---------- Seed data: communities ---------- */
  const SEED_COMMUNITIES = [
    {
      id: 'comm_001',
      name: 'UI/UX Designer Makassar',
      category: 'dkv',
      description: 'Komunitas product designer Makassar untuk berbagi insight, karya, dan peluang kolaborasi kreatif di Sulawesi Selatan.',
      members: 1248,
      posts: 89,
      color: '#D87355',
      tags: ['UI', 'UX', 'Product Design'],
    },
    {
      id: 'comm_002',
      name: 'Kreator Film Sulsel',
      category: 'film',
      description: 'Jaringan sineas muda Sulawesi Selatan untuk berkolaborasi produksi film pendek dan dokumenter budaya lokal.',
      members: 856,
      posts: 142,
      color: '#8B865C',
      tags: ['Film', 'Animasi', 'Video'],
    },
    {
      id: 'comm_003',
      name: 'Fashionpreneur Songket Sulsel',
      category: 'fashion',
      description: 'Komunitas pelaku fashion Makassar yang fokus pada tenun songket Bugis-Makassar, sutra, dan praktik produksi berkelanjutan.',
      members: 432,
      posts: 67,
      color: '#36856B',
      tags: ['Fashion', 'Sustainability', 'UMKM'],
    },
    {
      id: 'comm_004',
      name: 'Fotografer Makassar Creative',
      category: 'fotografi',
      description: 'Wadah bertukar teknik fotografi produk dan peluang klien untuk fotografer profesional se-Makassar dan Sulsel.',
      members: 612,
      posts: 95,
      color: '#D3BBA3',
      tags: ['Fotografi', 'Produk', 'E-commerce'],
    },
    {
      id: 'comm_005',
      name: 'Game Developer Makassar',
      category: 'pengembangan_permainan',
      description: 'Komunitas developer game Makassar — dari indie hingga studio menengah, saling dukung ekosistem game Sulsel.',
      members: 384,
      posts: 71,
      color: '#0F1B36',
      tags: ['Game', 'Indie', 'Dev'],
    },
    {
      id: 'comm_006',
      name: 'UMKM Kuliner Khas Makassar',
      category: 'kuliner',
      description: 'Jaringan pelaku usaha kuliner khas Makassar — Coto, Konro, Pisang Epe, Pallubasa — untuk berbagi strategi bisnis dan inovasi menu.',
      members: 928,
      posts: 156,
      color: '#D87355',
      tags: ['Kuliner', 'UMKM', 'Bisnis'],
    },
  ];

  /* ---------- Seed data: community posts ---------- */
  const SEED_COMMUNITY_POSTS = [
    {
      id: 'post_001',
      communityId: 'comm_001',
      author: 'Citra Larasati',
      authorInitials: 'CL',
      title: 'Tips: Cara menyusun design system dari nol untuk startup',
      body: 'Setelah bekerja di beberapa startup, saya pelajari bahwa design system tidak harus kompleks di awal. Mulai dari tokens (warna, spacing, typography), lalu komponen inti (Button, Input, Card). Tools seperti Figma Variables sangat membantu. Ada yang mau share pengalaman juga?',
      createdAt: '2026-01-12T10:30:00',
      likes: 47,
      comments: 12,
    },
    {
      id: 'post_002',
      communityId: 'comm_002',
      author: 'Rafi Anugrah',
      authorInitials: 'RA',
      title: 'Open call: Kolaborasi film pendek bertema budaya lokal',
      body: 'Saya sedang menyusun produksi film pendek 8 menit bertema tradisi batik Jawa. Butuh: 1 DOP, 1 sound designer, 2 editor. Lokasi syuting Makassar. Budget ada, alokasi adil. DM kalau tertarik.',
      createdAt: '2026-01-14T15:00:00',
      likes: 89,
      comments: 24,
    },
    {
      id: 'post_003',
      communityId: 'comm_003',
      author: 'Mira Wulandari',
      authorInitials: 'MW',
      title: 'Studi kasus: Naik 2x penjualan setelah pivot ke sustainable fashion',
      body: 'Setelah 6 bulan pivot ke material ramah lingkungan dan ceritakan di setiap produk, repeat customer kami naik 2x lipat. Tantangan: biaya material lebih tinggi tapi margin justru membaik karena positioning. Happy to share journey-nya!',
      createdAt: '2026-01-15T09:15:00',
      likes: 124,
      comments: 38,
    },
    {
      id: 'post_004',
      communityId: 'comm_006',
      author: 'Budi Santoso',
      authorInitials: 'BS',
      title: 'Pengalaman: Plating sederhana naikkan harga menu 30%',
      body: 'Tidak perlu teknik rumit. Cukup perhatikan: negative space, height, color contrast. Saya coba praktik di restoran kami dan average order value naik signifikan. Diskusi yuk siapa yang sudah coba.',
      createdAt: '2026-01-13T11:45:00',
      likes: 67,
      comments: 19,
    },
  ];

  /* ---------- Seed data: assessment questions ---------- */
  const ASSESSMENT_QUESTIONS = [
    {
      id: 'q1',
      category: 'dkv',
      skill: 'Desain Komunikasi Visual',
      question: 'Seberapa nyaman kamu menggunakan tools desain profesional (Figma, Adobe Illustrator, Photoshop)?',
      options: [
        { label: 'Belum pernah menggunakan', score: 0 },
        { label: 'Pernah coba tapi masih bingung', score: 1 },
        { label: 'Bisa membuat desain sederhana', score: 2 },
        { label: 'Mahir untuk proyek profesional', score: 3 },
      ],
    },
    {
      id: 'q2',
      category: 'dkv',
      skill: 'Tipografi & Komposisi',
      question: 'Seberapa paham kamu prinsip tipografi, hirarki visual, dan komposisi layout?',
      options: [
        { label: 'Belum memahami', score: 0 },
        { label: 'Tahu istilahnya saja', score: 1 },
        { label: 'Bisa menerapkan dasar-dasarnya', score: 2 },
        { label: 'Paham dan bisa mengajarkan', score: 3 },
      ],
    },
    {
      id: 'q3',
      category: 'aplikasi',
      skill: 'Pengembangan Aplikasi',
      question: 'Seberapa nyaman kamu menulis kode untuk membangun aplikasi web atau mobile?',
      options: [
        { label: 'Belum pernah coding', score: 0 },
        { label: 'Bisa HTML/CSS dasar', score: 1 },
        { label: 'Bisa membangun aplikasi sederhana', score: 2 },
        { label: 'Mahir dan pernah rilis produk', score: 3 },
      ],
    },
    {
      id: 'q4',
      category: 'fotografi',
      skill: 'Fotografi',
      question: 'Seberapa paham kamu konsep pencahayaan, komposisi, dan editing foto?',
      options: [
        { label: 'Hanya foto dengan HP', score: 0 },
        { label: 'Paham komposisi dasar', score: 1 },
        { label: 'Bisa produksi foto produk sederhana', score: 2 },
        { label: 'Mahir untuk klien profesional', score: 3 },
      ],
    },
    {
      id: 'q5',
      category: 'periklanan',
      skill: 'Digital Marketing',
      question: 'Seberapa nyaman kamu menjalankan iklan berbayar (Meta Ads, Google Ads) dan menganalisis hasilnya?',
      options: [
        { label: 'Belum pernah', score: 0 },
        { label: 'Pernah coba otodidak', score: 1 },
        { label: 'Bisa menjalankan kampanye sederhana', score: 2 },
        { label: 'Mahir dan bisa optimasi ROI', score: 3 },
      ],
    },
    {
      id: 'q6',
      category: 'fashion',
      skill: 'Desain Fashion',
      question: 'Seberapa nyaman kamu merancang pola, memilih material, dan memproduksi busana?',
      options: [
        { label: 'Belum pernah', score: 0 },
        { label: 'Bisa sketsa dasar', score: 1 },
        { label: 'Bisa produksi sederhana', score: 2 },
        { label: 'Mahir untuk koleksi profesional', score: 3 },
      ],
    },
    {
      id: 'q7',
      category: 'kuliner',
      skill: 'Kuliner Profesional',
      question: 'Seberapa nyaman kamu mengembangkan menu, plating, dan mengelola operasional dapur?',
      options: [
        { label: 'Hanya masak rumahan', score: 0 },
        { label: 'Paham teknik dasar', score: 1 },
        { label: 'Bisa produksi untuk acara kecil', score: 2 },
        { label: 'Mahir operasional restoran', score: 3 },
      ],
    },
    {
      id: 'q8',
      category: 'film',
      skill: 'Film & Animasi',
      question: 'Seberapa nyaman kamu dengan produksi video: scripting, shooting, dan editing?',
      options: [
        { label: 'Belum pernah', score: 0 },
        { label: 'Bisa shoot & edit sederhana', score: 1 },
        { label: 'Bisa produksi konten profesional', score: 2 },
        { label: 'Mahir naratif sinematik', score: 3 },
      ],
    },
  ];

  /* ---------- Seed data: assessment results (for demo user) ---------- */
  const SEED_ASSESSMENTS = [
    {
      id: 'asmt_demo_001',
      userId: 'user_demo',
      takenAt: '2025-12-05',
      results: [
        { category: 'dkv', skill: 'Desain Komunikasi Visual', score: 2, maxScore: 3 },
        { category: 'aplikasi', skill: 'Pengembangan Aplikasi', score: 1, maxScore: 3 },
        { category: 'fotografi', skill: 'Fotografi', score: 2, maxScore: 3 },
        { category: 'periklanan', skill: 'Digital Marketing', score: 1, maxScore: 3 },
        { category: 'fashion', skill: 'Desain Fashion', score: 0, maxScore: 3 },
        { category: 'kuliner', skill: 'Kuliner Profesional', score: 0, maxScore: 3 },
        { category: 'film', skill: 'Film & Animasi', score: 1, maxScore: 3 },
      ],
      overallScore: 7,
      maxScore: 21,
      level: 'Menengah',
      recommendedPath: 'Fokus pengembangan: Branding & UI/UX Design',
    },
  ];

  /* ---------- Seed data: portfolios ---------- */
  const SEED_PORTFOLIOS = [
    {
      id: 'port_demo_001',
      userId: 'user_demo',
      title: 'Redesain Identitas Visual Setempat Studio',
      description: 'Proyek rebranding studio kriya Makassar. Mencakup logo baru, sistem warna, tipografi, dan aplikasi pada kemasan produk.',
      category: 'dkv',
      skills: ['Branding', 'Identitas Visual', 'Tipografi'],
      tools: ['Figma', 'Adobe Illustrator'],
      createdAt: '2025-11-20',
      coverColor: '#D87355',
      type: 'Proyek Klien',
    },
    {
      id: 'port_demo_002',
      userId: 'user_demo',
      title: 'UI Concept: Aplikasi Marketplace UMKM',
      description: 'Eksplorasi desain UI untuk aplikasi marketplace khusus UMKM kreatif. Mencakup 12 screen utama dengan design system yang konsisten.',
      category: 'aplikasi',
      skills: ['UI Design', 'Design System', 'Prototyping'],
      tools: ['Figma'],
      createdAt: '2025-12-01',
      coverColor: '#8B865C',
      type: 'Personal Project',
    },
  ];

  /* ---------- Seed data: mentor sessions ---------- */
  const SEED_MENTOR_SESSIONS = [
    {
      id: 'msess_001',
      userId: 'user_demo',
      mentorId: 'mentor_001',
      topic: 'Persiapan transisi karier dari graphic designer ke product designer',
      date: '2026-01-15',
      time: '19.00 - 20.00 WITA',
      method: 'online',
      platform: 'Google Meet',
      link: 'https://meet.google.com/demo-makara-mentor',
      status: 'completed',
      notes: 'Diskusi strategi portfolio dan target role.',
    },
    {
      id: 'msess_002',
      userId: 'user_demo',
      mentorId: 'mentor_001',
      topic: 'Review portfolio UI/UX dan saran improvement',
      date: '2026-02-10',
      time: '19.00 - 20.00 WITA',
      method: 'online',
      platform: 'Zoom',
      link: 'https://zoom.us/j/demo-makara-mentor-2',
      status: 'upcoming',
      notes: 'Bawa 3 case study terbaru.',
    },
  ];

  /* ---------- Seed data: notifications ---------- */
  const SEED_NOTIFICATIONS = {
    user_demo: [
      { id: 'ntf_1', type: 'session', title: 'Sesi UI/UX Design hari ini', body: 'Bootcamp UI/UX Design Fundamental, pukul 20.00 WITA via Zoom.', time: '2 jam lalu', read: false },
      { id: 'ntf_2', type: 'cert', title: 'Sertifikat baru tersedia', body: 'Sertifikat Storytelling untuk Film Pendek telah diterbitkan.', time: '1 hari lalu', read: false },
      { id: 'ntf_3', type: 'material', title: 'Materi baru ditambahkan', body: 'Materi minggu ke-3 Digital Marketing untuk UMKM Kreatif kini tersedia.', time: '2 hari lalu', read: true },
      { id: 'ntf_4', type: 'announce', title: 'Pengumuman platform baru', body: 'MAKARA versi 2.0 telah dirilis dengan dashboard baru.', time: '5 hari lalu', read: true },
      { id: 'ntf_7', type: 'mentor', title: 'Sesi mentoring mendatang', body: 'Sesi review portfolio dengan Anindita Chandra pada 10 Februari 2026.', time: '4 hari lalu', read: false },
    ],
    user_sari: [
      { id: 'ntf_5', type: 'session', title: 'Pengingat sesi pelatihan', body: 'Workshop Branding dan Identitas Visual Produk dimulai Sabtu, 09.00 WITA.', time: '3 hari lalu', read: false },
    ],
    admin_demo: [
      { id: 'ntf_6', type: 'system', title: 'Pendaftaran baru', body: '12 peserta baru mendaftar dalam 24 jam terakhir.', time: '1 jam lalu', read: false },
    ],
  };

  /* ---------- Initialization ---------- */
  function initialize(force) {
    const currentVersion = read(VERSION_KEY, null);
    if (currentVersion !== SCHEMA_VERSION || force) {
      write(KEYS.users, SEED_USERS);
      write(KEYS.programs, SEED_PROGRAMS);
      write(KEYS.events, SEED_EVENTS);
      write(KEYS.announcements, SEED_ANNOUNCEMENTS);
      write(KEYS.enrollments, SEED_ENROLLMENTS);
      write(KEYS.certificates, SEED_CERTIFICATES);
      write(KEYS.notifications, SEED_NOTIFICATIONS);
      write(KEYS.mentors, SEED_MENTORS);
      write(KEYS.communities, SEED_COMMUNITIES);
      write(KEYS.communityPosts, SEED_COMMUNITY_POSTS);
      write(KEYS.assessments, SEED_ASSESSMENTS);
      write(KEYS.portfolios, SEED_PORTFOLIOS);
      write(KEYS.mentorSessions, SEED_MENTOR_SESSIONS);
      write(VERSION_KEY, SCHEMA_VERSION);
    }
  }
  function resetAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    initialize(true);
  }

  /* ---------- Public CRUD API ---------- */
  return {
    KEYS, CATEGORIES, SCHEMA_VERSION,
    initialize, resetAll, uid,

    /* Programs */
    getPrograms() { return read(KEYS.programs, []); },
    getProgram(id) { return this.getPrograms().find(p => p.id === id); },
    saveProgram(prog) {
      const list = this.getPrograms();
      if (prog.id && list.some(p => p.id === prog.id)) {
        const idx = list.findIndex(p => p.id === prog.id);
        list[idx] = { ...list[idx], ...prog };
      } else {
        prog.id = prog.id || uid('prog');
        list.unshift(prog);
      }
      write(KEYS.programs, list);
      return prog;
    },
    deleteProgram(id) {
      const list = this.getPrograms().filter(p => p.id !== id);
      write(KEYS.programs, list);
      // cascade: remove enrollments & certificates referencing this program
      const enrs = read(KEYS.enrollments, []).filter(e => e.programId !== id);
      write(KEYS.enrollments, enrs);
      const certs = read(KEYS.certificates, []).filter(c => c.programId !== id);
      write(KEYS.certificates, certs);
    },

    /* Events */
    getEvents() { return read(KEYS.events, []); },
    getEvent(id) { return this.getEvents().find(e => e.id === id); },
    saveEvent(evt) {
      const list = this.getEvents();
      if (evt.id && list.some(e => e.id === evt.id)) {
        const idx = list.findIndex(e => e.id === evt.id);
        list[idx] = { ...list[idx], ...evt };
      } else {
        evt.id = evt.id || uid('evt');
        list.unshift(evt);
      }
      write(KEYS.events, list);
      return evt;
    },
    deleteEvent(id) {
      write(KEYS.events, this.getEvents().filter(e => e.id !== id));
    },

    /* Announcements */
    getAnnouncements() { return read(KEYS.announcements, []); },
    getAnnouncement(id) { return this.getAnnouncements().find(a => a.id === id); },
    saveAnnouncement(ann) {
      const list = this.getAnnouncements();
      if (ann.id && list.some(a => a.id === ann.id)) {
        const idx = list.findIndex(a => a.id === ann.id);
        list[idx] = { ...list[idx], ...ann };
      } else {
        ann.id = ann.id || uid('ann');
        list.unshift(ann);
      }
      write(KEYS.announcements, list);
      return ann;
    },
    deleteAnnouncement(id) {
      write(KEYS.announcements, this.getAnnouncements().filter(a => a.id !== id));
    },

    /* Users */
    getUsers() { return read(KEYS.users, []); },
    getUser(id) { return this.getUsers().find(u => u.id === id); },
    findUserByEmail(email) {
      return this.getUsers().find(u => u.email.toLowerCase() === (email || '').toLowerCase());
    },
    saveUser(user) {
      const list = this.getUsers();
      if (user.id && list.some(u => u.id === user.id)) {
        const idx = list.findIndex(u => u.id === user.id);
        list[idx] = { ...list[idx], ...user };
      } else {
        user.id = user.id || uid('user');
        user.joinedAt = user.joinedAt || new Date().toISOString().slice(0, 10);
        list.push(user);
      }
      write(KEYS.users, list);
      return user;
    },
    deleteUser(id) {
      write(KEYS.users, this.getUsers().filter(u => u.id !== id));
    },

    /* Enrollments */
    getEnrollments() { return read(KEYS.enrollments, []); },
    getEnrollmentsByUser(userId) { return this.getEnrollments().filter(e => e.userId === userId); },
    getEnrollment(userId, programId) {
      return this.getEnrollments().find(e => e.userId === userId && e.programId === programId);
    },
    isEnrolled(userId, programId) { return !!this.getEnrollment(userId, programId); },
    saveEnrollment(enr) {
      const list = this.getEnrollments();
      if (enr.id && list.some(e => e.id === enr.id)) {
        const idx = list.findIndex(e => e.id === enr.id);
        list[idx] = { ...list[idx], ...enr };
      } else {
        enr.id = enr.id || uid('enr');
        // bump program registered count
        const programs = this.getPrograms();
        const p = programs.find(pp => pp.id === enr.programId);
        if (p) {
          p.registered = (p.registered || 0) + 1;
          write(KEYS.programs, programs);
        }
        list.push(enr);
      }
      write(KEYS.enrollments, list);
      return enr;
    },
    deleteEnrollment(id) {
      write(KEYS.enrollments, this.getEnrollments().filter(e => e.id !== id));
    },

    /* Certificates */
    getCertificates() { return read(KEYS.certificates, []); },
    getCertificatesByUser(userId) { return this.getCertificates().filter(c => c.userId === userId); },
    saveCertificate(cert) {
      const list = this.getCertificates();
      if (cert.id && list.some(c => c.id === cert.id)) {
        const idx = list.findIndex(c => c.id === cert.id);
        list[idx] = { ...list[idx], ...cert };
      } else {
        cert.id = cert.id || uid('cert');
        list.unshift(cert);
      }
      write(KEYS.certificates, list);
      return cert;
    },
    deleteCertificate(id) {
      write(KEYS.certificates, this.getCertificates().filter(c => c.id !== id));
    },

    /* Notifications */
    getNotifications(userId) {
      const all = read(KEYS.notifications, {});
      return all[userId] || [];
    },
    markNotificationRead(userId, notifId) {
      const all = read(KEYS.notifications, {});
      if (all[userId]) {
        const n = all[userId].find(x => x.id === notifId);
        if (n) n.read = true;
        write(KEYS.notifications, all);
      }
    },
    markAllNotificationsRead(userId) {
      const all = read(KEYS.notifications, {});
      if (all[userId]) {
        all[userId].forEach(n => n.read = true);
        write(KEYS.notifications, all);
      }
    },

    /* Testimonials (static demo) */
    getTestimonials() { return SEED_TESTIMONIALS; },

    /* Mentors */
    getMentors() { return read(KEYS.mentors, []); },
    getMentor(id) { return this.getMentors().find(m => m.id === id); },
    saveMentor(m) {
      const list = this.getMentors();
      if (m.id && list.some(x => x.id === m.id)) {
        const idx = list.findIndex(x => x.id === m.id);
        list[idx] = { ...list[idx], ...m };
      } else {
        m.id = m.id || uid('mentor');
        list.unshift(m);
      }
      write(KEYS.mentors, list);
      return m;
    },
    deleteMentor(id) { write(KEYS.mentors, this.getMentors().filter(m => m.id !== id)); },

    /* Mentor sessions */
    getMentorSessions() { return read(KEYS.mentorSessions, []); },
    getMentorSessionsByUser(userId) { return this.getMentorSessions().filter(s => s.userId === userId); },
    saveMentorSession(s) {
      const list = this.getMentorSessions();
      if (s.id && list.some(x => x.id === s.id)) {
        const idx = list.findIndex(x => x.id === s.id);
        list[idx] = { ...list[idx], ...s };
      } else {
        s.id = s.id || uid('msess');
        list.unshift(s);
      }
      write(KEYS.mentorSessions, list);
      return s;
    },
    deleteMentorSession(id) { write(KEYS.mentorSessions, this.getMentorSessions().filter(s => s.id !== id)); },

    /* Communities */
    getCommunities() { return read(KEYS.communities, []); },
    getCommunity(id) { return this.getCommunities().find(c => c.id === id); },
    saveCommunity(c) {
      const list = this.getCommunities();
      if (c.id && list.some(x => x.id === c.id)) {
        const idx = list.findIndex(x => x.id === c.id);
        list[idx] = { ...list[idx], ...c };
      } else {
        c.id = c.id || uid('comm');
        list.unshift(c);
      }
      write(KEYS.communities, list);
      return c;
    },
    deleteCommunity(id) { write(KEYS.communities, this.getCommunities().filter(c => c.id !== id)); },

    /* Community posts */
    getCommunityPosts() { return read(KEYS.communityPosts, []); },
    getCommunityPostsByCommunity(commId) { return this.getCommunityPosts().filter(p => p.communityId === commId); },
    saveCommunityPost(p) {
      const list = this.getCommunityPosts();
      p.id = p.id || uid('post');
      p.createdAt = p.createdAt || new Date().toISOString();
      p.likes = p.likes || 0;
      p.comments = p.comments || 0;
      list.unshift(p);
      write(KEYS.communityPosts, list);
      return p;
    },
    deleteCommunityPost(id) { write(KEYS.communityPosts, this.getCommunityPosts().filter(p => p.id !== id)); },

    /* Assessment questions (static) */
    getAssessmentQuestions() { return ASSESSMENT_QUESTIONS; },

    /* Assessment results */
    getAssessments() { return read(KEYS.assessments, []); },
    getAssessmentByUser(userId) { return this.getAssessments().find(a => a.userId === userId); },
    getAssessmentsByUser(userId) { return this.getAssessments().filter(a => a.userId === userId); },
    saveAssessment(a) {
      const list = this.getAssessments();
      if (a.id && list.some(x => x.id === a.id)) {
        const idx = list.findIndex(x => x.id === a.id);
        list[idx] = { ...list[idx], ...a };
      } else {
        a.id = a.id || uid('asmt');
        list.unshift(a);
      }
      write(KEYS.assessments, list);
      return a;
    },
    deleteAssessment(id) { write(KEYS.assessments, this.getAssessments().filter(a => a.id !== id)); },

    /* Portfolios */
    getPortfolios() { return read(KEYS.portfolios, []); },
    getPortfoliosByUser(userId) { return this.getPortfolios().filter(p => p.userId === userId); },
    savePortfolio(p) {
      const list = this.getPortfolios();
      if (p.id && list.some(x => x.id === p.id)) {
        const idx = list.findIndex(x => x.id === p.id);
        list[idx] = { ...list[idx], ...p };
      } else {
        p.id = p.id || uid('port');
        p.createdAt = p.createdAt || new Date().toISOString().slice(0,10);
        list.unshift(p);
      }
      write(KEYS.portfolios, list);
      return p;
    },
    deletePortfolio(id) { write(KEYS.portfolios, this.getPortfolios().filter(p => p.id !== id)); },

    /* Helpers */
    getCategory(id) { return CATEGORIES.find(c => c.id === id); },
  };
})();
