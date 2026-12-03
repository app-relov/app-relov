/* ReLov — js/api.js
   Satu pintu ke backend. Di Vercel: fetch ke /api/gas (Vercel Function → Google Apps Script).
   Di pratinjau (USE_SAMPLE_DATA = true): memakai DemoApi (server tiruan di browser). */
const API = (() => {
  const cfg = window.RELOV_CONFIG || {};
  const KEY = 'relov.token';
  let token = '';
  try { token = localStorage.getItem(KEY) || ''; } catch (e) { token = ''; }

  function setToken(t) {
    token = t || '';
    try { if (token) localStorage.setItem(KEY, token); else localStorage.removeItem(KEY); } catch (e) { /* storage off */ }
  }
  function lang() { try { return JSON.parse(localStorage.getItem('relov.lang') || '"id"'); } catch (e) { return 'id'; } }

  async function call(method, action, data) {
    if (cfg.USE_SAMPLE_DATA || !cfg.API_URL) return window.DemoApi.handle(action, data || {}, token);
    let res;
    try {
      if (method === 'GET') {
        const qs = Object.keys(data || {}).map(k => '&' + encodeURIComponent(k) + '=' + encodeURIComponent(data[k])).join('');
        res = await fetch(cfg.API_URL + '?action=' + encodeURIComponent(action) + qs + '&lang=' + lang());
      } else {
        res = await fetch(cfg.API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // text/plain: tanpa preflight CORS
          body: JSON.stringify({ action: action, data: data || {}, token: token, lang: lang() })
        });
      }
    } catch (e) {
      const err = new Error(lang() === 'en' ? 'Cannot reach the server. Check your connection.' : 'Tidak bisa terhubung ke server. Periksa koneksi internet.');
      err.code = 0;
      throw err;
    }
    let j;
    try { j = await res.json(); } catch (e) { const err = new Error('Respons server tidak valid (' + res.status + ').'); err.code = res.status; throw err; }
    if (!j.success) { const err = new Error(j.message || 'Terjadi kesalahan.'); err.code = j.code || res.status; throw err; }
    return j.data;
  }

  return {
    get: (action, params) => call('GET', action, params),
    post: (action, data) => call('POST', action, data),
    setToken: setToken,
    hasToken: () => !!token,
    demo: !!(cfg.USE_SAMPLE_DATA || !cfg.API_URL)
  };
})();
