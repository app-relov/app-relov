/* RELOV — Vercel Function: proxy ke Google Apps Script Web App.
   Environment variables (Vercel > Project > Settings > Environment Variables):
     GAS_URL       = https://script.google.com/macros/s/XXXX/exec
     PROXY_SECRET  = string acak panjang, sama dengan Script Property PROXY_SECRET di GAS
   - GET  /api/gas?action=home&lang=id         → data publik, di-cache CDN 60 detik
   - POST /api/gas  body {action, token, data} → aksi yang mengubah data
   - POST /api/gas?action=midtrans.notify      → Notification URL Midtrans */
module.exports = async (req, res) => {
  const base = process.env.GAS_URL;
  const secret = process.env.PROXY_SECRET || '';
  if (!base) return res.status(500).json({ ok: false, error: 'GAS_URL belum diisi' });

  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query || {})) q.set(k, Array.isArray(v) ? v[0] : v);
  q.set('k', secret);
  // IP pembeli untuk rate limit per orang (bukan per server Vercel)
  q.set('ip', String(req.headers['x-forwarded-for'] || '').split(',')[0].trim().slice(0, 45));

  const isPost = req.method === 'POST';
  if (!isPost && req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  let body;
  if (isPost) body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});

  try {
    // Apps Script membalas 302 ke googleusercontent.com; fetch mengikutinya di server.
    const r = await fetch(base + '?' + q.toString(), {
      method: isPost ? 'POST' : 'GET',
      headers: isPost ? { 'Content-Type': 'text/plain;charset=utf-8' } : {},
      body,
      redirect: 'follow'
    });
    const text = await r.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', isPost ? 'no-store' : 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).send(text);
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'Backend tidak bisa dihubungi' });
  }
};
