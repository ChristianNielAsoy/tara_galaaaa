// Bundle budget — CLAUDE.md hard rule 7 (offline-friendly, phone-first).
//
// Enforced at `npm run size:check`. Wire into CI (GitHub Actions / Vercel
// preview) after the first green run.
//
// Numbers are gzipped sizes, picked from the actual Phase 7a baseline so
// we can only shrink, not drift upward. All heavy libs (Leaflet, Tesseract,
// jsPDF, qrcode) live in dynamic chunks and are allowed to exceed these
// budgets individually — the limits here cover first-paint only.

export default [
  {
    name: 'App shell (first paint)',
    path: 'dist/spa/assets/index-*.js',
    limit: '180 KB',
    gzip: true,
  },
  {
    name: 'App shell CSS',
    path: 'dist/spa/assets/index-*.css',
    limit: '45 KB',
    gzip: true,
  },
  {
    name: 'Trip-page route (dynamic)',
    path: 'dist/spa/assets/TripPage-*.js',
    limit: '80 KB',
    gzip: true,
  },
  {
    name: 'Pera-page route (dynamic)',
    path: 'dist/spa/assets/PeraPage-*.js',
    limit: '90 KB',
    gzip: true,
  },
]
