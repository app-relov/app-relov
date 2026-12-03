# App ReLov — frontend

Toko reptil ReLov (satu toko). Frontend statis (HTML/CSS/JS vanilla) untuk Vercel; backend Google Apps Script + Google Sheets ada di paket terpisah (`relov-backend.zip`).

## Struktur
- `index.html`, `css/style.css`, `js/*.js` — aplikasi (SPA)
- `js/vendor/qrcode.js` — pustaka QR (MIT, Kazuhiko Arase)
- `api/gas.js` — Vercel Function: meneruskan permintaan ke Apps Script + webhook Midtrans
- `vercel.json` — URL bersih (/hewan/ID, /koleksi/ID, /sertifikat/KODE)
- `assets/` — logo, ikon, favicon

## Deploy
1. Push folder ini ke GitHub, hubungkan ke Vercel (tanpa build command).
2. Vercel → Settings → Environment Variables: `GAS_URL` (URL /exec Apps Script) dan `PROXY_SECRET` (dari log `setupAppEnvironment`).
3. Redeploy.

Di `*.vercel.app` / relov.id aplikasi otomatis memakai backend asli. Dibuka di tempat lain (pratinjau/lokal) memakai data contoh `js/demo-api.js`.

Kunci Midtrans, RajaOngkir, Fonnte, dan cuaca **tidak** disimpan di frontend: diisi di Admin → Integrasi. Selama kunci Midtrans kosong, pembayaran memakai transfer manual + upload bukti.
