/* RELOV — konfigurasi frontend.
   API_URL menunjuk ke Vercel Function (api/gas.js), bukan langsung ke Apps Script:
   URL Web App GAS disimpan sebagai environment variable GAS_URL di dashboard Vercel. */
window.RELOV_CONFIG = {
  API_URL: '/api/gas',
  ROUTER: window.RELOV_ROUTER || 'hash',          // 'path' di Vercel, 'hash' di pratinjau
  // Kunci Midtrans TIDAK diisi di sini: Client Key dikirim backend (Admin → Integrasi).
  // Selama kunci belum diisi, checkout otomatis memakai transfer manual (Tahap A).
  MIDTRANS_SNAP_JS: { sandbox: 'https://app.sandbox.midtrans.com/snap/snap.js', production: 'https://app.midtrans.com/snap/snap.js' },
  // true  = pakai server tiruan (js/demo-api.js) + data contoh — untuk pratinjau/slice UI.
  // false = pakai backend asli lewat /api/gas. Otomatis false di Vercel / relov.id.
  USE_SAMPLE_DATA: window.RELOV_ROUTER !== 'path'
};
