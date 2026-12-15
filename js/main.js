/* =============================================================
   MAKARA — main.js
   Shared utilities: icons, toasts, modal, formatting, header,
   mobile nav, scroll reveal.
   ============================================================= */

/* ---------- SVG icon library ---------- */
const MAKARA_ICONS = {
  // UI icons
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
  chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  chevronLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
  user: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  users: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  location: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  video: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
  book: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  award: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
  bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  checkCircle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>',
  view: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  logout: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  grid: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  graduation: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5"/></svg>',
  layout: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
  megaphone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z"/></svg>',
  target: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  compass: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',

  // Category icons
  game: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.419 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.582-.685-7.258A4 4 0 0 0 17.32 5z"/></svg>',
  building: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>',
  sofa: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0z"/><path d="M6 18v2M18 18v2"/></svg>',
  palette: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/></svg>',
  shirt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
  film: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>',
  camera: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  craft: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  utensils: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  music: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  bookCat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  megaphoneCat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  mask: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12a3 3 0 0 0 3 3 4 4 0 0 0 4-4 4 4 0 0 0 4 4 4 4 0 0 0 4-4 3 3 0 0 0 3-3"/><path d="M2 12V8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v4"/></svg>',
  brush: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9 5.5 15.5a2.83 2.83 0 0 0 4 4l3.6-3.56"/><path d="M21 3c-1.5 1.5-3 3-7 7l-3-3c4-4 5.5-5.5 7-7z"/></svg>',
  broadcast: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9a7 7 0 0 1 14 0"/><path d="M2 9a10 10 0 0 1 20 0"/><circle cx="12" cy="9" r="1"/><path d="M12 10v11"/></svg>',

  // social
  instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  twitter: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>',
  youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>',
  linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
};

/* ---------- Utilities ---------- */
const MAKARA_UTILS = {
  /* Icons */
  icon(name) { return MAKARA_ICONS[name] || ''; },
  categoryIcon(id) {
    const map = { book: 'bookCat', megaphone: 'megaphoneCat' };
    return MAKARA_ICONS[map[id] || id] || MAKARA_ICONS.palette;
  },

  /* Escape HTML to prevent injection in demo */
  escape(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  },

  /* Date formatting in Indonesian */
  formatDate(dateStr, opts) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    const monthsShort = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    if (opts === 'short') return `${d.getDate()} ${monthsShort[d.getMonth()]} ${d.getFullYear()}`;
    if (opts === 'day') return { day: d.getDate(), month: monthsShort[d.getMonth()] };
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  },
  relativeTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'baru saja';
    if (diff < 3600) return Math.floor(diff/60) + ' menit lalu';
    if (diff < 86400) return Math.floor(diff/3600) + ' jam lalu';
    if (diff < 604800) return Math.floor(diff/86400) + ' hari lalu';
    return this.formatDate(dateStr, 'short');
  },

  /* URL params */
  param(name) {
    return new URLSearchParams(window.location.search).get(name);
  },

  /* Status labels */
  programTypeLabel(type) {
    const map = { bootcamp: 'Bootcamp', workshop: 'Workshop', webinar: 'Webinar', seminar: 'Seminar', mentoring: 'Mentoring', certification: 'Sertifikasi', incubation: 'Inkubasi' };
    return map[type] || type;
  },
  statusLabel(status) {
    const map = { open: 'Pendaftaran Dibuka', closed: 'Pendaftaran Ditutup', draft: 'Draf' };
    return map[status] || status;
  },
  methodLabel(method) {
    return method === 'online' ? 'Online' : (method === 'offline' ? 'Offline' : method);
  },

  /* Thumbnail SVG generator — rich, category-aware illustration.
   * No external images needed. Each call produces a unique-ish illustration
   * seeded by the program id so the same program always shows the same art. */
  thumbSVG(color, categoryIcon, label, seedStr) {
    const c = color || '#8B865C';
    const safeLabel = this.escape(label || '');
    // Pseudo-random seed from string
    let seed = 0;
    const s = seedStr || (safeLabel + c);
    for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    // Pick a pattern style from 0-3 based on seed
    const style = Math.floor(rnd() * 4);
    // Random accent shapes
    const circles = [];
    for (let i = 0; i < 3; i++) {
      circles.push({
        cx: Math.floor(rnd() * 320),
        cy: Math.floor(rnd() * 200),
        r: Math.floor(rnd() * 60) + 20,
        o: 0.06 + rnd() * 0.08,
      });
    }
    // Random geometric accents
    const accents = [];
    for (let i = 0; i < 4; i++) {
      accents.push({
        x: Math.floor(rnd() * 280) + 20,
        y: Math.floor(rnd() * 160) + 20,
        size: Math.floor(rnd() * 14) + 6,
        type: Math.floor(rnd() * 3),
        o: 0.12 + rnd() * 0.12,
      });
    }
    const patterns = {
      0: `<pattern id="dots${seed}" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="rgba(255,255,255,0.22)"/></pattern>`,
      1: `<pattern id="dots${seed}" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 0 L24 12 L12 24 L0 12 Z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1"/></pattern>`,
      2: `<pattern id="dots${seed}" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="6" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/></pattern>`,
      3: `<pattern id="dots${seed}" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="32" y2="32" stroke="rgba(255,255,255,0.12)" stroke-width="1"/><line x1="32" y1="0" x2="0" y2="32" stroke="rgba(255,255,255,0.12)" stroke-width="1"/></pattern>`,
    };
    return `<svg class="thumb-art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g${seed}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${c}" stop-opacity="1"/>
          <stop offset="1" stop-color="${c}" stop-opacity="0.72"/>
        </linearGradient>
        ${patterns[style]}
      </defs>
      <rect width="320" height="200" fill="url(#g${seed})"/>
      <rect width="320" height="200" fill="url(#dots${seed})"/>
      ${circles.map(cir => `<circle cx="${cir.cx}" cy="${cir.cy}" r="${cir.r}" fill="rgba(255,255,255,${cir.o})"/>`).join('')}
      ${accents.map(a => {
        if (a.type === 0) return `<rect x="${a.x}" y="${a.y}" width="${a.size}" height="${a.size}" rx="3" fill="rgba(255,255,255,${a.o})" transform="rotate(15 ${a.x + a.size/2} ${a.y + a.size/2})"/>`;
        if (a.type === 1) return `<circle cx="${a.x}" cy="${a.y}" r="${a.size/2}" fill="none" stroke="rgba(255,255,255,${a.o + 0.1})" stroke-width="2"/>`;
        return `<polygon points="${a.x},${a.y - a.size/2} ${a.x + a.size/2},${a.y + a.size/2} ${a.x - a.size/2},${a.y + a.size/2}" fill="rgba(255,255,255,${a.o})"/>`;
      }).join('')}
      <g transform="translate(24,150)" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        ${categoryIcon || '<circle cx="11" cy="11" r="9"/>'}
      </g>
      <text x="24" y="50" fill="rgba(255,255,255,0.95)" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700">${safeLabel}</text>
      <rect x="0" y="0" width="6" height="200" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  },

  /* Simple CSS-art QR placeholder for certificate verification */
  qrSVG(seedStr) {
    const size = 12;
    let cells = '';
    // pseudo-random based on seed string
    let seed = 0;
    for (let i = 0; i < (seedStr || '').length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    function rand() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // corner markers
        const inCorner = (x < 3 && y < 3) || (x >= size-3 && y < 3) || (x < 3 && y >= size-3);
        if (inCorner) {
          const cx = x < 3 ? 1 : size-2;
          const cy = y < 3 ? 1 : size-2;
          const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
          const isEdge = (dx === 1 && dy <= 1) || (dy === 1 && dx <= 1);
          const isCenter = dx === 0 && dy === 0;
          if (isEdge || isCenter) {
            cells += `<rect x="${x*8}" y="${y*8}" width="8" height="8" fill="#0F1B36"/>`;
          }
          continue;
        }
        if (rand() > 0.55) {
          cells += `<rect x="${x*8}" y="${y*8}" width="8" height="8" fill="#0F1B36"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${size*8} ${size*8}" xmlns="http://www.w3.org/2000/svg"><rect width="${size*8}" height="${size*8}" fill="#fff"/>${cells}</svg>`;
  },

  /* Toast */
  toast(message, type, duration) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    const iconMap = { success: 'checkCircle', error: 'close', info: 'bell' };
    t.innerHTML = `<span style="color: var(--accent-terracotta)">${this.icon(iconMap[type] || 'bell')}</span><span>${this.escape(message)}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 300);
    }, duration || 3200);
  },

  /* Modal */
  openModal(contentNode, opts) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    const modal = document.createElement('div');
    modal.className = 'modal ' + (opts && opts.large ? 'modal-lg' : '');
    modal.appendChild(contentNode);
    overlay.appendChild(modal);
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);
    // focus first input
    setTimeout(() => {
      const f = modal.querySelector('input, select, textarea, button');
      if (f) f.focus();
    }, 50);
    return { overlay, modal, close() { overlay.remove(); } };
  },
  closeModal() {
    document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
  },
  confirmDialog(message, opts) {
    return new Promise(resolve => {
      const card = document.createElement('div');
      card.innerHTML = `
        <div class="modal-head">
          <h3>${this.escape(opts && opts.title || 'Konfirmasi')}</h3>
          <button class="modal-close" data-act="cancel" aria-label="Tutup">${this.icon('close')}</button>
        </div>
        <div class="modal-body"><p>${this.escape(message)}</p></div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-act="cancel">Batal</button>
          <button class="btn ${(opts && opts.danger) ? 'btn-primary' : 'btn-secondary'}" data-act="ok">${this.escape(opts && opts.okText || 'Konfirmasi')}</button>
        </div>`;
      const { overlay, close } = this.openModal(card, { large: false });
      card.querySelectorAll('[data-act]').forEach(b => {
        b.addEventListener('click', () => {
          const ok = b.dataset.act === 'ok';
          close();
          resolve(ok);
        });
      });
    });
  },

  /* Reveal on scroll */
  initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    els.forEach(el => io.observe(el));
  },

  /* Header behavior */
  initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      if (window.scrollY > 8) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile nav toggle
    const toggle = header.querySelector('.menu-toggle');
    const nav = header.querySelector('.main-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('open');
        nav.classList.toggle('open');
      });
      nav.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          toggle.classList.remove('open');
          nav.classList.remove('open');
        });
      });
    }

    // Personalized auth area
    this.renderHeaderAuth();
  },
  renderHeaderAuth() {
    const authArea = document.querySelector('[data-header-auth]');
    if (!authArea) return;
    const user = MAKARA_AUTH.getCurrentUser();
    if (user) {
      const dashHref = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
      authArea.innerHTML = `
        <a href="${dashHref}" class="btn btn-outline btn-sm" aria-label="Dashboard">
          <span>${this.icon('layout')}</span>
          <span class="hide-mobile">Dashboard</span>
        </a>
        <div class="sidebar-user" style="padding: 6px 10px; border-radius: 999px; cursor: pointer;" data-user-menu>
          <div class="sidebar-user-avatar" style="width: 32px; height: 32px; font-size: 12px;">${this.escape(user.avatarInitials || user.name.slice(0,2).toUpperCase())}</div>
          <span class="hide-mobile" style="font-family: var(--font-head); font-weight: 600; font-size: 13px;">${this.escape(user.name.split(' ')[0])}</span>
        </div>`;
      const menu = authArea.querySelector('[data-user-menu]');
      menu.addEventListener('click', () => {
        MAKARA_AUTH.logout();
        MAKARA_UTILS.toast('Anda telah keluar dari akun.', 'success');
        setTimeout(() => window.location.href = 'index.html', 600);
      });
    } else {
      authArea.innerHTML = `
        <a href="login.html" class="btn btn-outline btn-sm">Masuk</a>
        <a href="training.html" class="btn btn-primary btn-sm">Jelajahi Pelatihan</a>`;
    }
  },

  /* Render footer (shared) */
  renderFooter() {
    const footers = document.querySelectorAll('[data-site-footer]');
    if (!footers.length) return;
    const cats = MAKARA_STORE.CATEGORIES.slice(0, 6);
    const year = new Date().getFullYear();
    footers.forEach(f => {
      f.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="brand">
              <div class="brand-mark">M</div>
              <div class="brand-text">
                <span class="brand-name">MAKARA</span>
                <span class="brand-sub">Makassar Kreatif</span>
              </div>
            </div>
            <p>Ruang digital terpadu untuk masyarakat Makassar dan Sulawesi Selatan — akses pelatihan, seminar, workshop, dan program pengembangan kompetensi ekonomi kreatif daerah.</p>
            <div class="footer-social">
              <a href="#" aria-label="Instagram">${this.icon('instagram')}</a>
              <a href="#" aria-label="Twitter">${this.icon('twitter')}</a>
              <a href="#" aria-label="YouTube">${this.icon('youtube')}</a>
              <a href="#" aria-label="LinkedIn">${this.icon('linkedin')}</a>
            </div>
          </div>
          <div class="footer-col">
            <h5>Platform</h5>
            <ul>
              <li><a href="index.html">Beranda</a></li>
              <li><a href="training.html">Program Pelatihan</a></li>
              <li><a href="events.html">Acara</a></li>
              <li><a href="index.html#about">Tentang Kami</a></li>
              <li><a href="register.html">Daftar Akun</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Kategori</h5>
            <ul>
              ${cats.map(c => `<li><a href="training.html?cat=${c.id}">${this.escape(c.name)}</a></li>`).join('')}
              <li><a href="training.html">Lihat semua &rarr;</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Kontak</h5>
            <ul>
              <li>Email: halo@makara-makassar.demo</li>
              <li>Telepon: (0411) 000-0000</li>
              <li>Lokasi: Makassar, Sulawesi Selatan</li>
              <li>Jam layanan: 08.00 - 17.00 WITA</li>
            </ul>
          </div>
        </div>
        <div class="footer-note">
          <strong>Catatan demonstrasi:</strong> Platform ini adalah konsep demonstrasi pengembangan kompetensi ekonomi kreatif untuk masyarakat Makassar dan Sulawesi Selatan, bukan layanan resmi yang diluncurkan oleh Pemkot Makassar, Pemprov Sulsel, atau Kementerian Ekonomi Kreatif Republik Indonesia. Seluruh data, pelatihan, sertifikat, dan testimoni pada platform ini adalah konten ilustratif.
        </div>
        <div class="footer-bottom">
          <span>&copy; ${year} MAKARA Makassar — Konsep Demonstrasi Platform Ekonomi Kreatif Sulawesi Selatan.</span>
          <span>Dibangun dengan HTML, CSS, dan JavaScript murni.</span>
        </div>
      </div>`;
    });
  },

  /* Render header (shared) */
  renderHeader(activeKey) {
    const headers = document.querySelectorAll('[data-site-header]');
    if (!headers.length) return;
    const links = [
      { key: 'home', label: 'Beranda', href: 'index.html' },
      { key: 'training', label: 'Program Pelatihan', href: 'training.html' },
      { key: 'events', label: 'Acara', href: 'events.html' },
      { key: 'about', label: 'Tentang Kami', href: 'index.html#about' },
    ];
    headers.forEach(h => {
      h.innerHTML = `
      <div class="header-inner">
        <a href="index.html" class="brand" aria-label="MAKARA Beranda">
          <div class="brand-mark">M</div>
          <div class="brand-text">
            <span class="brand-name">MAKARA</span>
            <span class="brand-sub">Makassar Kreatif</span>
          </div>
        </a>
        <nav class="main-nav" aria-label="Navigasi utama">
          ${links.map(l => `<a href="${l.href}" class="nav-link ${activeKey === l.key ? 'active' : ''}">${l.label}</a>`).join('')}
        </nav>
        <div class="header-actions" data-header-auth></div>
        <button class="menu-toggle" aria-label="Buka menu" aria-expanded="false"><span></span></button>
      </div>`;
    });
    this.initHeader();
  },

  /* Boot */
  boot(pageKey) {
    MAKARA_STORE.initialize();
    this.renderHeader(pageKey);
    this.renderFooter();
    this.initReveal();
  },
};

/* Auto-boot for public pages */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page) MAKARA_UTILS.boot(page);
});

/* Expose globally */
window.MAKARA_ICONS = MAKARA_ICONS;
window.MAKARA_UTILS = MAKARA_UTILS;
window.MAKARA_STORE = MAKARA_STORE;
window.MAKARA_AUTH = MAKARA_AUTH;
