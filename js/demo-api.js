/* ReLov — js/demo-api.js
   Server tiruan untuk pratinjau (USE_SAMPLE_DATA = true).
   Menjawab action yang sama dengan backend GAS memakai data contoh di js/data.js.
   Semua perubahan hanya di memori browser dan hilang saat halaman dimuat ulang.
   Di Vercel (USE_SAMPLE_DATA = false) file ini tidak dipakai.
   Midtrans, RajaOngkir, Fonnte dan cuaca di sini hanya simulasi. */
window.DemoApi = (() => {
  const clone = o => JSON.parse(JSON.stringify(o));
  const err = (m, c) => { const e = new Error(m); e.code = c || 400; return e; };
  const ST = { menunggu_bayar: 0, verifikasi: 0, dibayar: 1, dikemas: 2, dikirim: 3, diterima: 4, komplain: 4, selesai: 5, batal: -1 };
  const STATUS = ['menunggu_bayar', 'dibayar', 'dikemas', 'dikirim', 'diterima', 'selesai'];
  const COURIER = { animal: ['Kurir hewan (travel)', 'Live-animal courier (travel)'], reg: ['JNE REG', 'JNE REG'], pick: ['Ambil di Basecamp ReLov', 'Pick up at ReLov Basecamp'] };
  const today = () => new Date().toLocaleDateString('sv-SE');
  const rid = (p, n) => p + '-' + Math.random().toString(36).slice(2, 2 + (n || 6)).toUpperCase();
  const SETTINGS = { shop: 'ReLov', bank: 'BCA 1234567890 a.n. ReLov (contoh)', wa: '', instagram: '', basecamp: '', hours: '09.00–21.00 WIB', ship: { animal: 42000, reg: 18000, pick: 0 }, payHours: 24, snipeMin: 2,
    midtrans: true, midtransClientKey: 'SB-Mid-client-DEMO', midtransProd: false, rajaongkir: true, weather: true };
  const KEYS = { MIDTRANS_SERVER_KEY: 'SB-M••••DEMO', MIDTRANS_CLIENT_KEY: 'SB-Mid-client-DEMO', MIDTRANS_PRODUCTION: 'false', RAJAONGKIR_KEY: 'demo••••key1', FONNTE_TOKEN: '', WEATHER_KEY: 'free' };
  const ISET = { rajaongkir_origin_id: '31555', rajaongkir_origin_label: 'BEKASI SELATAN, BEKASI, JAWA BARAT', kurir_rajaongkir: 'jne:sicepat:jnt:anteraja:pos', notif_wa: 'ya', cuaca_batas_panas: '33', cuaca_batas_dingin: '18' };
  const SETROWS = [
    ['toko_nama', 'ReLov', 'Nama toko'], ['rekening_manual', SETTINGS.bank, 'Tampil saat transfer manual'], ['wa_admin', '', 'Nomor WhatsApp admin'], ['instagram', '', 'Akun Instagram'],
    ['alamat_basecamp', '', 'Alamat Basecamp ReLov'], ['jam_balas_chat', SETTINGS.hours, 'Teks jam balas chat'], ['ongkir_kurir_hewan', 42000, 'Ongkir kurir hewan hidup (tarif datar)'],
    ['ongkir_reg', 18000, 'Ongkir perlengkapan bila RajaOngkir belum aktif'], ['biaya_packing_default', 25000, 'Biaya packing hewan default'], ['berat_default_gram', 500, 'Berat perlengkapan default (gram)'],
    ['batas_bayar_jam', 24, 'Batas waktu bayar (jam)'], ['konfirmasi_terima_jam', 48, 'Otomatis selesai setelah dikirim (jam)'], ['anti_sniping_menit', 2, 'Perpanjangan lelang (menit)'], ['url_frontend', 'https://app-relov.vercel.app', 'Alamat frontend']
  ].map(([key, value, note]) => ({ key, value, note }));
  const users = [
    { id: 'USR-DEMO-RARA', name: 'Rara Wijaya', email: 'rara@contoh.id', wa: '081200001234', role: 'buyer', pw: 'demo123', status: 'aktif', created: '2026-05-02' },
    { id: 'USR-DEMO-ADMN', name: 'Admin ReLov', email: 'admin@contoh.id', wa: '', role: 'admin', pw: 'demo123', status: 'aktif', created: '2026-01-10' },
    { id: 'USR-DEMO-BUDI', name: 'Budi Santoso', email: 'budi@contoh.id', wa: '081311112222', role: 'buyer', pw: 'demo123', status: 'aktif', created: '2026-09-14' }
  ];
  const sessions = {};
  const carts = {}, favs = { 'USR-DEMO-RARA': ['RLV-LG-26-0031', 'RLV-CG-26-0007'] };
  const addresses = { 'USR-DEMO-RARA': [{ id: 'ADR-1', name: 'Rara Wijaya', wa: '081200001234', street: 'Jl. Contoh Raya No. 12', district: 'COBLONG', city: 'BANDUNG', city_id: '17473', province: 'JAWA BARAT', zip: '40132', main: true }] };
  const CITIES = [['17473', 'COBLONG', 'BANDUNG', 'JAWA BARAT', '40132'], ['17480', 'LENGKONG', 'BANDUNG', 'JAWA BARAT', '40262'], ['31555', 'BEKASI SELATAN', 'BEKASI', 'JAWA BARAT', '17146'],
    ['1360', 'KEBAYORAN BARU', 'JAKARTA SELATAN', 'DKI JAKARTA', '12110'], ['1391', 'TEBET', 'JAKARTA SELATAN', 'DKI JAKARTA', '12810'], ['69335', 'GUBENG', 'SURABAYA', 'JAWA TIMUR', '60281'],
    ['55022', 'DEPOK', 'SLEMAN', 'DI YOGYAKARTA', '55281'], ['22611', 'BOGOR TENGAH', 'BOGOR', 'JAWA BARAT', '16124'], ['40211', 'SEMARANG TENGAH', 'SEMARANG', 'JAWA TENGAH', '50132'], ['88231', 'DENPASAR SELATAN', 'DENPASAR', 'BALI', '80225']]
    .map(([id, district, city, province, zip]) => ({ id, district, city, province, zip, label: [district, city, province, zip].join(', ') }));
  const extra = []; // listing nonaktif/terjual (edit shape) — tidak tampil di katalog publik
  const all = () => LISTINGS.concat(SUPPLIES);
  const byId = id => all().find(x => String(x.id) === String(id));
  const price = it => Math.round(it.price * (1 - (it.disc || 0) / 100));
  const pack = it => it.sp ? (it.packing != null ? it.packing : 25000) : 0;
  const itemOf = (id, qty, p) => { const it = clone(byId(id) || extra.map(fromEdit).find(x => x.id === id) || { id: id, name: [id, id] }); it.qty = qty; it.price = p != null ? p : price(it); return it; };
  const orders = ORDERS.map(o => {
    const items = o.items.map(x => itemOf(x.id, x.qty));
    const sub = items.reduce((s, x) => s + x.price * x.qty, 0), pk = items.reduce((s, x) => s + pack(x) * x.qty, 0);
    return { buyer: 'USR-DEMO-RARA', id: o.id, date: o.date, created: new Date(o.date).getTime(), status: STATUS[o.st], st: o.st, items: items, subtotal: sub, packing: pk, ship: o.ship, total: sub + pk + o.ship,
      method: o.ship === 18000 ? 'reg' : 'animal', courier: o.courier, courierCode: o.ship === 18000 ? 'jne' : 'travel', etd: '', weather: o.st >= 3 ? 'aman · Bandung' : '', resi: o.resi, track: o.track,
      due: new Date(o.date).getTime() + 86400000 * 1.5, proof: '', pay: 'midtrans', payType: o.st >= 1 ? 'qris' : '', source: 'beli', address: addresses['USR-DEMO-RARA'][0] };
  });
  const chats = { 'USR-DEMO-RARA': CHAT.map((m, i) => ({ id: 'MSG-' + i, me: m.me, x: m.x, ref: m.ref || null, t: Date.now() - m.m * 60000, staff: !m.me })) };
  const notifs = { 'USR-DEMO-RARA': [
    { id: 'N1', title: 'Pesanan dikirim', text: 'ORD-261128-K2QZ sudah dikirim. Resi TRV-88231904.', link: '/pesanan', read: false, t: Date.now() - 20 * 3600e3 },
    { id: 'N2', title: 'Bid kamu terlampaui', text: 'Ada bid baru Rp3.400.000 untuk RLV-BP-26-0140.', link: '/hewan/RLV-BP-26-0140', read: false, t: Date.now() - 12 * 60000 },
    { id: 'N3', title: 'Pembayaran diterima', text: 'Pembayaran ORD-261128-K2QZ (QRIS) sudah kami terima.', link: '/pesanan', read: true, t: Date.now() - 4 * 86400e3 }] };

  /* koleksi, sertifikat, induk */
  const cols = COLLECTION.map(c => Object.assign(clone(c), { owner: 'USR-DEMO-RARA', photo: '', logs: c.logs.map((l, i) => ({ id: c.id + '-L' + i, d: l.d, t: l.t, v: l.v, n: l.n || '' })) }));
  const certs = Object.keys(CERTS).map(k => ({ code: k, col: CERTS[k].col, owner: 'USR-DEMO-RARA', issued: CERTS[k].issued, status: CERTS[k].status }));
  const transfers = [];
  const breeders = BREEDERS.map(([code, name, sp, genes, sex, hatch, sire, dam], i) => ({ id: 'BRD-' + (i + 1), code, name, sp, genes, sex, hatch, sire, dam, photo: '', status: 'aktif' }));
  const shortName = n => { const p = String(n || '').split(' '); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0]; };
  function codeIndex() {
    const idx = {};
    cols.forEach(c => { idx[c.code] = { m: c.morph, sex: c.sex, hatch: c.hatch, sire: c.sire, dam: c.dam }; });
    LISTINGS.forEach(l => { idx[l.code || l.id] = { m: (l.genes || []).join(' ') || l.name[0], sex: l.sex, hatch: l.hatch, sire: l.sire, dam: l.dam }; });
    breeders.forEach(b => { idx[b.code] = { m: b.genes, name: b.name, sex: b.sex, hatch: b.hatch, sire: b.sire, dam: b.dam }; });
    return idx;
  }
  function ped(code, depth, idx) {
    code = String(code || '').trim();
    if (!code || code === '-') return null;
    const x = idx[code];
    if (!x) return { code, m: '', unknown: true, sire: null, dam: null };
    return { code, m: x.m, name: x.name || '', sex: x.sex, hatch: x.hatch, sire: depth > 1 ? ped(x.sire, depth - 1, idx) : null, dam: depth > 1 ? ped(x.dam, depth - 1, idx) : null };
  }
  const certOf = c => (certs.filter(x => x.col === c.id && x.status === 'valid').pop() || {}).code || null;
  function colDTO(c, full, depth) {
    const logs = c.logs.slice().sort((a, b) => b.d.localeCompare(a.d));
    const w = logs.find(l => l.t === 'weight'), f = logs.find(l => l.t === 'feed');
    const o = { id: c.id, code: c.code, nick: c.nick, sp: c.sp, morph: c.morph, sex: c.sex, hatch: c.hatch, src: c.src, cert: certOf(c), photo: c.photo, col: c.col || (SPECIES[c.sp] || {}).col, lastW: w ? { d: w.d, v: w.v } : null, lastF: f ? { d: f.d } : null };
    if (full) {
      o.logs = logs; o.sire = c.sire || ''; o.dam = c.dam || '';
      o.ped = ped(c.code, Math.min(8, Math.max(2, depth || 4)), codeIndex());
      const tr = transfers.find(t => t.col === c.id && t.status === 'menunggu');
      o.transfer = tr ? { id: tr.id, to: (users.find(u => u.id === tr.to) || {}).email.replace(/^(..).*@/, '$1***@') } : null;
    }
    return o;
  }
  const myCol = (u, id) => { const c = cols.find(x => x.id === id && x.owner === u.id && !x.arch); if (!c) throw err('Hewan tidak ditemukan di koleksimu.', 404); return c; };
  const incoming = u => transfers.filter(t => t.to === u.id && t.status === 'menunggu').map(t => { const c = cols.find(x => x.id === t.col), f = users.find(x => x.id === t.from); return { id: t.id, from: f ? f.name : '', code: c.code, nick: c.nick, sp: c.sp, morph: c.morph }; });
  function issueCert(c) { const code = 'RLV' + Math.random().toString(36).slice(2, 9).toUpperCase().replace(/[^A-Z0-9]/g, 'X').padEnd(7, 'K'); certs.push({ code, col: c.id, owner: c.owner, issued: today(), status: 'valid' }); return code; }
  function certDTO(x) {
    const c = cols.find(y => y.id === x.col) || {}, u = users.find(y => y.id === x.owner) || {}, sp = SPECIES[c.sp] || {};
    return { code: x.code, status: x.status, issued: x.issued, owner: shortName(u.name), animal: { code: c.code, sp: c.sp, spName: sp.n, latin: sp.latin, morph: c.morph, sex: c.sex, hatch: c.hatch, sire: c.sire, dam: c.dam } };
  }
  function collect(o) {
    o.items.filter(x => x.sp).forEach(x => {
      if (cols.some(c => c.listing === x.id)) return;
      const c = { id: rid('COL', 5), code: x.code || x.id, listing: x.id, owner: o.buyer, nick: x.name[0], sp: x.sp, morph: (x.genes || []).join(' '), sex: x.sex, hatch: x.hatch, src: 'relov', col: x.col, sire: x.sire, dam: x.dam, photo: (x.photos || [])[0] || '',
        logs: x.w ? [{ id: rid('L'), d: o.date, t: 'weight', v: x.w, n: 'Berat saat dikirim ReLov' }] : [] };
      cols.unshift(c); issueCert(c);
      const i = LISTINGS.findIndex(l => l.id === x.id); if (i >= 0) LISTINGS.splice(i, 1);
      if (!extra.some(e => e.id === x.id)) extra.push(Object.assign(toEdit(x), { status: 'terjual' }));
    });
  }

  /* bentuk data form admin ↔ bentuk katalog */
  function toEdit(it) {
    const a = AUCTIONS[it.id];
    return { id: it.id, code: it.code || '', type: it.sp ? 'hewan' : 'perlengkapan', kind: it.kind || '', sp: it.sp || '', name_id: it.name[0], name_en: it.name[1], desc_id: (it.desc || ['', ''])[0], desc_en: (it.desc || ['', ''])[1],
      genes: (it.genes || []).join(', '), sex: it.sex || '', weight: it.w || it.weight || '', hatch: it.hatch || '', sire: it.sire || '', dam: it.dam || '', price: it.price, disc: it.disc || '', disc_until: '',
      packing: it.sp ? (it.packing != null ? it.packing : '') : '', stock: it.stock || 0, photos: (it.photos || []).slice(), photoUrls: (it.photos || []).slice(), colors: (it.col || []).join(','), mode: a ? 'lelang' : 'jual', status: it.status || 'aktif', auction: a ? 'berjalan' : '' };
  }
  function fromEdit(r) {
    const base = { id: r.id, name: [r.name_id, r.name_en || r.name_id], price: +r.price || 0, disc: +r.disc || 0, added: r.added || today(), photos: (r.photoUrls || []).slice(), status: r.status };
    if (r.type !== 'hewan') return Object.assign(base, { kind: r.kind || 'hide', stock: +r.stock || 0, weight: +r.weight || '' });
    const col = String(r.colors || '').split(',').map(s => s.trim()).filter(Boolean);
    return Object.assign(base, { code: r.code || r.id, sp: r.sp, genes: String(r.genes || '').split(',').map(s => s.trim()).filter(Boolean), sex: r.sex || 'U', w: +r.weight || 0, hatch: r.hatch || '', sire: r.sire || '-', dam: r.dam || '-',
      desc: [r.desc_id || '', r.desc_en || r.desc_id || ''], packing: r.packing === '' || r.packing == null ? 25000 : +r.packing, col: col.length >= 2 ? col : (SPECIES[r.sp] || {}).col });
  }
  const pref = { 'ball-python': 'BP', 'leopard-gecko': 'LG', hognose: 'HN', 'crested-gecko': 'CG', 'corn-snake': 'CS', 'bearded-dragon': 'BD' };
  function newCode(sp) {
    const head = 'RLV-' + (pref[sp] || 'RP') + '-' + String(new Date().getFullYear()).slice(2) + '-';
    const max = all().concat(extra).filter(x => String(x.id).indexOf(head) === 0).reduce((m, x) => Math.max(m, +String(x.id).slice(head.length) || 0), 0);
    return head + String(max + 1).padStart(4, '0');
  }
  const artBody = body => body.map(([h, p]) => '## ' + h + '\n' + p).join('\n');
  const parseBody = txt => String(txt || '').split(/^##\s+/m).map(x => x.trim()).filter(Boolean).map(b => { const i = b.indexOf('\n'); return i < 0 ? [b, ''] : [b.slice(0, i).trim(), b.slice(i + 1).trim()]; });
  let morphIds = MORPHS.map((m, i) => 'MRP-' + (i + 1));
  const auctionsLog = [];

  const userOf = token => { const id = sessions[token]; return id ? users.find(u => u.id === id) : null; };
  const pub = u => ({ id: u.id, name: u.name, email: u.email, wa: u.wa, role: u.role, lang: 'id', city: '' });
  const login = u => { if (u.status !== 'aktif') throw err('Akun ini dinonaktifkan.', 403); const tk = 'demo' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); sessions[tk] = u.id; return { token: tk, user: pub(u) }; };
  const cartOf = uid => (carts[uid] = carts[uid] || []);
  const mine = uid => orders.filter(o => o.buyer === uid).sort((a, b) => b.created - a.created);
  const view = o => { const v = clone(o); delete v.buyer; return v; };
  const isStaff = u => u && (u.role === 'staff' || u.role === 'admin');
  const myOrder = (u, id) => { const o = orders.find(x => x.id === id && x.buyer === u.id); if (!o) throw err('Pesanan tidak ditemukan.', 404); return o; };
  const pushNotif = (uid, title, text, link) => { (notifs[uid] = notifs[uid] || []).unshift({ id: rid('N'), title, text, link: link || '', read: false, t: Date.now() }); };

  function addToCart(uid, id, qty) {
    const it = byId(id);
    if (!it) throw err('Barang tidak tersedia.', 409);
    if (AUCTIONS[it.id]) throw err('Hewan ini dijual lewat lelang, silakan pasang bid.', 409);
    const c = cartOf(uid), cur = c.find(x => x.id === it.id);
    const max = it.sp ? 1 : it.stock || 1;
    if (cur) { if (!it.sp) cur.qty = Math.min(max, cur.qty + (qty || 1)); }
    else c.push({ id: it.id, qty: it.sp ? 1 : Math.min(max, qty || 1) });
  }
  function shipOpts(uid, addr) {
    const items = cartOf(uid).map(c => ({ it: byId(c.id), qty: c.qty })).filter(x => x.it);
    const animal = items.some(x => x.it.sp);
    const opts = [];
    if (animal) opts.push({ code: 'animal', label: COURIER.animal, cost: SETTINGS.ship.animal, etd: '' });
    else if (SETTINGS.rajaongkir && addr && addr.city_id) {
      const kg = Math.max(1, Math.ceil(items.reduce((s, x) => s + (x.it.weight || 500) * x.qty, 0) / 1000));
      [['jne', 'REG', 'JNE REG', 9000 * kg, '2-3 day'], ['sicepat', 'BEST', 'SiCepat BEST', 14000 * kg, '1 day'], ['jnt', 'EZ', 'J&T EZ', 9500 * kg, '2-3 day']]
        .forEach(([c, s, l, cost, etd]) => opts.push({ code: 'ro:' + c + ':' + s, label: [l, l], cost, etd, courier: c, service: s }));
    } else opts.push({ code: 'reg', label: COURIER.reg, cost: SETTINGS.ship.reg, etd: '' });
    opts.push({ code: 'pick', label: COURIER.pick, cost: 0, etd: '' });
    return { opts, animal };
  }
  const weather = city => ({ city: city ? city.charAt(0) + city.slice(1).toLowerCase() : 'Bandung', ok: true, warn: [], days: [0, 1, 2].map(i => ({ d: new Date(Date.now() + i * 864e5).toLocaleDateString('sv-SE'), min: 19 + i, max: 27 + i, rain: i === 1 ? 4 : 0 })) });
  function complete(o) { o.status = 'selesai'; o.st = 5; collect(o); pushNotif(o.buyer, 'Pesanan selesai', o.id + ' selesai. Hewan sudah masuk Koleksi + sertifikat.', '/koleksi'); }

  const H = {
    ping: () => ({ app: 'ReLov', demo: true }),
    bootstrap: () => clone({ v: 'demo', species: SPECIES, listings: LISTINGS, supplies: SUPPLIES, auctions: AUCTIONS, morphs: MORPHS, articles: ARTICLES, settings: SETTINGS }),
    'auth.login': d => {
      const u = users.find(x => x.email === String(d.email || '').toLowerCase().trim());
      if (!u || String(d.password) !== u.pw) throw err('Email atau password salah. (Demo: rara@contoh.id / demo123)', 401);
      return login(u);
    },
    'auth.register': d => {
      const email = String(d.email || '').toLowerCase().trim();
      if (!d.name || !email || String(d.password || '').length < 6) throw err('Lengkapi nama, email, dan password (min. 6 karakter).', 422);
      if (users.some(u => u.email === email)) throw err('Email sudah terdaftar. Silakan masuk.', 409);
      const u = { id: rid('USR'), name: String(d.name), email: email, wa: String(d.wa || ''), role: 'buyer', pw: String(d.password), status: 'aktif', created: today() };
      users.push(u);
      return login(u);
    },
    'auth.forgot': () => true,
    'auth.reset': d => { if (String(d.code) !== '123456') throw err('Kode salah. (Demo: 123456)', 400); const u = users.find(x => x.email === String(d.email).toLowerCase()); if (!u) throw err('Kode salah.', 400); u.pw = String(d.password); return login(u); },
    'auth.logout': (d, u, tk) => { delete sessions[tk]; return true; },
    'me.bootstrap': (d, u) => ({ user: pub(u), cart: clone(cartOf(u.id)), favs: (favs[u.id] || []).slice(), addresses: clone(addresses[u.id] || []), orders: mine(u.id).map(view), unread: 0,
      notif: (notifs[u.id] || []).filter(n => !n.read).length, incoming: incoming(u).length }),
    'profile.update': (d, u) => { if (d.name) u.name = String(d.name).slice(0, 80); if (d.wa !== undefined) u.wa = String(d.wa).replace(/[^\d+]/g, ''); return pub(u); },
    'notif.list': (d, u) => { const l = clone(notifs[u.id] || []); (notifs[u.id] || []).forEach(n => { n.read = true; }); return l; },
    'fav.toggle': (d, u) => { const f = favs[u.id] = favs[u.id] || []; const i = f.indexOf(d.id); if (i >= 0) f.splice(i, 1); else f.push(d.id); return { id: d.id, fav: i < 0 }; },
    'cart.get': (d, u) => clone(cartOf(u.id)),
    'cart.add': (d, u) => { addToCart(u.id, d.id, d.qty); return clone(cartOf(u.id)); },
    'cart.setQty': (d, u) => { const it = byId(d.id), c = cartOf(u.id).find(x => x.id === d.id); if (c && it) c.qty = Math.max(1, Math.min(it.sp ? 1 : it.stock || 1, Math.round(d.qty))); return clone(cartOf(u.id)); },
    'cart.remove': (d, u) => { carts[u.id] = cartOf(u.id).filter(x => x.id !== d.id); return clone(carts[u.id]); },
    'cart.merge': (d, u) => { (d.items || []).forEach(x => { try { addToCart(u.id, x.id, x.qty); } catch (e) { /* lewati */ } }); return clone(cartOf(u.id)); },
    'address.save': (d, u) => {
      if (!d.name || !d.wa || !d.street || !d.city || !d.province) throw err('Lengkapi alamat pengiriman.', 422);
      const list = addresses[u.id] = addresses[u.id] || [];
      const rec = { id: d.id || rid('ADR', 4), name: d.name, wa: d.wa, street: d.street, district: d.district || '', city: d.city, city_id: d.city_id || '', province: d.province, zip: d.zip || '', main: list.length === 0 };
      const i = list.findIndex(a => a.id === d.id);
      if (i >= 0) { rec.main = list[i].main; list[i] = rec; } else list.push(rec);
      return clone(list);
    },
    'ship.search': d => { if (!SETTINGS.rajaongkir) throw err('Pencarian kota butuh kunci RajaOngkir.', 409); const q = String(d.q || '').toUpperCase(); return clone(CITIES.filter(c => c.label.includes(q))); },
    'ship.options': (d, u) => {
      const list = addresses[u.id] || [], a = list.find(x => x.id === d.address_id) || list[0];
      const r = shipOpts(u.id, a);
      return { options: r.opts, weather: r.animal && a && SETTINGS.weather ? weather(a.city) : null };
    },
    checkout: (d, u) => {
      const c = cartOf(u.id);
      if (!c.length) throw err('Keranjang kosong.', 422);
      const code = String(d.ship || 'animal');
      const addr = (addresses[u.id] || []).find(a => a.id === d.address_id) || (addresses[u.id] || [])[0] || null;
      if (code !== 'pick' && !addr) throw err('Tambahkan alamat pengiriman dulu.', 422);
      const opt = shipOpts(u.id, addr).opts.find(o => o.code === code);
      if (!opt) throw err('Pilihan pengiriman tidak tersedia. Muat ulang halaman keranjang.', 422);
      const items = c.map(x => itemOf(x.id, x.qty));
      const sub = items.reduce((s, x) => s + x.price * x.qty, 0), pk = items.reduce((s, x) => s + pack(x) * x.qty, 0);
      const now = new Date();
      const o = { buyer: u.id, id: 'ORD-' + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        date: today(), created: Date.now(), status: 'menunggu_bayar', st: 0, items: items, subtotal: sub, packing: pk, ship: opt.cost, total: sub + pk + opt.cost,
        method: COURIER[code] ? code : 'kurir', courier: opt.label, courierCode: opt.courier || (code === 'reg' ? 'jne' : ''), etd: opt.etd || '', weather: '', resi: '', track: [],
        due: Date.now() + SETTINGS.payHours * 3600000, proof: '', pay: SETTINGS.midtrans ? 'midtrans' : 'manual', payType: '', source: 'beli', address: code === 'pick' ? null : addr };
      orders.push(o);
      items.forEach(x => { if (x.sp) { const i = LISTINGS.findIndex(l => l.id === x.id); if (i >= 0) { extra.push(Object.assign(toEdit(LISTINGS[i]), { status: 'dipesan' })); LISTINGS.splice(i, 1); } } else { const s = SUPPLIES.find(l => l.id === x.id); if (s) s.stock = Math.max(0, (s.stock || 0) - x.qty); } });
      carts[u.id] = [];
      pushNotif(u.id, 'Pesanan ' + o.id + ' dibuat', 'Total Rp' + o.total.toLocaleString('id-ID') + '.', '/pesanan');
      return { order: view(o), bank: SETTINGS.bank, midtrans: o.pay === 'midtrans' };
    },
    'orders.mine': (d, u) => mine(u.id).map(view),
    'orders.uploadProof': (d, u) => { const o = myOrder(u, d.order_id); o.status = 'verifikasi'; o.proof = 'menunggu_verifikasi'; return view(o); },
    'orders.confirm': (d, u) => { const o = myOrder(u, d.order_id); if (!['dikirim', 'diterima'].includes(o.status)) throw err('Pesanan belum dikirim.', 409); complete(o); return view(o); },
    'orders.complain': (d, u) => { const o = myOrder(u, d.order_id); o.status = 'komplain'; o.st = 4; return view(o); },
    'orders.setShip': (d, u) => {
      const o = myOrder(u, d.order_id);
      if (o.status !== 'menunggu_bayar') throw err('Pengiriman hanya bisa diubah sebelum pembayaran.', 409);
      const pick = d.ship === 'pick', addr = pick ? null : (addresses[u.id] || []).find(a => a.id === d.address_id) || (addresses[u.id] || [])[0];
      if (!pick && !addr) throw err('Tambahkan alamat pengiriman dulu.', 422);
      o.method = pick ? 'pick' : 'animal'; o.courier = COURIER[o.method]; o.ship = pick ? 0 : SETTINGS.ship.animal; o.total = o.subtotal + o.packing + o.ship; o.address = addr || null;
      return view(o);
    },
    'orders.track': (d, u) => {
      const o = orders.find(x => x.id === d.order_id && (x.buyer === u.id || isStaff(u)));
      if (!o) throw err('Pesanan tidak ditemukan.', 404);
      if (o.status === 'dikirim' && o.courierCode && o.courierCode !== 'travel' && o.track.length < 2) {
        o.track = [[today() + ' 08:12', ['SHIPMENT RECEIVED BY JNE COUNTER — BEKASI', 'SHIPMENT RECEIVED BY JNE COUNTER — BEKASI']], [today() + ' 21:40', ['ON PROCESS AT SORTING CENTER — JAKARTA', 'ON PROCESS AT SORTING CENTER — JAKARTA']]];
      }
      return view(o);
    },
    'pay.snap': (d, u) => {
      if (!SETTINGS.midtrans) throw err('Pembayaran otomatis belum aktif. Gunakan transfer manual.', 409);
      const o = myOrder(u, d.order_id);
      if (o.status !== 'menunggu_bayar') throw err('Pesanan ini tidak menunggu pembayaran.', 409);
      if (o.method !== 'pick' && !o.address) throw err('Lengkapi alamat pengiriman pesanan ini dulu.', 422);
      o.pay = 'midtrans';
      return { token: 'DEMO-' + o.id, redirect_url: '', client_key: SETTINGS.midtransClientKey, prod: false };
    },
    'demo.settle': (d, u) => { const o = myOrder(u, d.order_id); o.settled = true; return true; },
    'pay.check': (d, u) => {
      const o = myOrder(u, d.order_id);
      if (o.settled && o.status === 'menunggu_bayar') { o.status = 'dibayar'; o.st = 1; o.payType = 'qris'; pushNotif(u.id, 'Pembayaran diterima', o.id + ' lunas via QRIS.', '/pesanan'); }
      return view(o);
    },
    'auctions.live': d => AUCTIONS[d.id] ? clone(AUCTIONS[d.id]) : null,
    'bids.place': (d, u) => {
      const a = AUCTIONS[d.id];
      if (!a) throw err('Lelang tidak ditemukan.', 404);
      if (a.end <= Date.now()) throw err('Lelang sudah berakhir.', 409);
      const min = a.bids.length ? a.bids[0].v + a.step : a.start;
      if (!(d.amount >= min)) throw err('Bid minimal Rp' + min.toLocaleString('id-ID') + '.', 422);
      const s = u.name.split(' ')[0];
      a.bids.unshift({ u: s.slice(0, 2) + '***' + s.slice(-1), v: Math.round(d.amount), m: 0 });
      let extended = false;
      if (a.end - Date.now() < SETTINGS.snipeMin * 60000) { a.end = Date.now() + SETTINGS.snipeMin * 60000; extended = true; }
      a.count = a.bids.length;
      return { auction: clone(a), extended: extended };
    },
    'chat.messages': (d, u) => {
      const room = isStaff(u) ? d.room : u.id;
      const list = (chats[room] || []).filter(m => !d.since || m.t > d.since).map(m => Object.assign({}, m, { me: isStaff(u) ? m.staff : !m.staff }));
      return { room: room, messages: clone(list), now: Date.now() };
    },
    'chat.send': (d, u) => {
      const room = isStaff(u) ? d.room : u.id;
      const m = { id: 'MSG-' + Date.now(), me: true, x: String(d.text || '').slice(0, 1000), ref: d.ref || null, t: Date.now(), staff: isStaff(u) };
      (chats[room] = chats[room] || []).push(m);
      if (!isStaff(u)) setTimeout(() => chats[room].push({ id: 'MSG-' + (Date.now() + 1), me: false, x: T.chat_auto, ref: null, t: Date.now(), staff: true }), 900);
      return clone(m);
    },
    'chat.rooms': () => Object.keys(chats).map(k => { const l = chats[k][chats[k].length - 1]; const us = users.find(x => x.id === k); return { room: k, name: us ? us.name : 'Pembeli', last: Array.isArray(l.x) ? l.x[0] : l.x, t: l.t, unread: l.staff ? 0 : 1, fromBuyer: !l.staff }; }),

    /* koleksi & sertifikat */
    'col.list': (d, u) => ({ items: cols.filter(c => c.owner === u.id && !c.arch).map(c => colDTO(c)), incoming: incoming(u) }),
    'col.get': (d, u) => colDTO(myCol(u, d.id), true, d.depth),
    'col.add': (d, u) => {
      if (!d.nick) throw err('Nama panggilan wajib diisi.', 422);
      const c = { id: rid('COL', 5), code: rid('RLV-USR'), owner: u.id, nick: d.nick, sp: d.sp, morph: d.morph || 'Normal', sex: d.sex || 'U', hatch: d.hatch || '', src: 'luar', col: (SPECIES[d.sp] || {}).col, sire: d.sire || '', dam: d.dam || '', photo: d.photo ? 'data:image/jpeg;base64,' + d.photo : '', logs: [] };
      cols.unshift(c); return colDTO(c, true);
    },
    'col.update': (d, u) => {
      const c = myCol(u, d.id);
      if (d.archive) { c.arch = true; return true; }
      if (d.nick) c.nick = d.nick;
      if (d.photo) c.photo = 'data:image/jpeg;base64,' + d.photo;
      if (c.src === 'luar') ['morph', 'hatch', 'sire', 'dam'].forEach(k => { if (d[k] !== undefined) c[k] = d[k]; });
      if (d.sex && (c.src === 'luar' || c.sex === 'U')) c.sex = d.sex;
      return colDTO(c, true, d.depth);
    },
    'col.log.add': (d, u) => {
      const c = myCol(u, d.id);
      if (d.d > today()) throw err('Tanggal tidak boleh di masa depan.', 422);
      const v = d.t === 'weight' ? Math.round(parseFloat(String(d.v).replace(',', '.'))) : '';
      if (d.t === 'weight' && !(v > 0)) throw err('Isi berat dalam gram.', 422);
      c.logs.push({ id: rid('L'), d: d.d || today(), t: d.t, v: v, n: d.n || '' });
      return colDTO(c, true, d.depth);
    },
    'col.log.remove': (d, u) => { const c = myCol(u, d.id); c.logs = c.logs.filter(l => l.id !== d.log_id); return colDTO(c, true, d.depth); },
    'col.transfer': (d, u) => {
      const c = myCol(u, d.id), to = users.find(x => x.email === String(d.email || '').toLowerCase().trim());
      if (!to) throw err('Email ini belum terdaftar di ReLov. (Demo: budi@contoh.id)', 404);
      if (to.id === u.id) throw err('Tidak bisa transfer ke akun sendiri.', 422);
      if (transfers.some(t => t.col === c.id && t.status === 'menunggu')) throw err('Masih ada permintaan transfer yang belum dijawab.', 409);
      transfers.push({ id: rid('TRF'), col: c.id, from: u.id, to: to.id, status: 'menunggu' });
      pushNotif(to.id, 'Permintaan transfer hewan', u.name + ' ingin mengalihkan ' + c.nick + ' ke akunmu.', '/koleksi');
      return colDTO(c, true);
    },
    'col.transfer.respond': (d, u) => {
      const t = transfers.find(x => x.id === d.transfer_id && x.to === u.id && x.status === 'menunggu');
      if (!t) throw err('Permintaan transfer tidak ditemukan.', 404);
      const c = cols.find(x => x.id === t.col);
      if (d.accept) {
        c.owner = u.id; t.status = 'diterima';
        certs.filter(x => x.col === c.id && x.status === 'valid').forEach(x => { x.status = 'dialihkan'; });
        if (c.src === 'relov') issueCert(c);
      } else t.status = 'ditolak';
      return H['col.list'](d, u);
    },
    'col.transfer.cancel': (d, u) => { const t = transfers.find(x => x.id === d.transfer_id && x.from === u.id && x.status === 'menunggu'); if (!t) throw err('Permintaan transfer tidak ditemukan.', 404); t.status = 'batal'; return colDTO(cols.find(x => x.id === t.col), true); },
    'cert.pdf': d => ({ url: location.href.split('#')[0] + '#sertifikat-' + d.code, id: 'DEMO' }),
    'certificate.verify': d => { const x = certs.find(c => c.code === String(d.code || '').toUpperCase()); return x ? certDTO(x) : null; },
    pedigree: d => ped(d.code, Math.min(8, Math.max(2, +d.depth || 4)), codeIndex()),

    /* admin */
    'admin.dashboard': () => {
      const todo = orders.filter(o => o.status === 'verifikasi').map(o => [o.id, ['Cek bukti transfer', 'Check transfer proof'], 'verify'])
        .concat(orders.filter(o => o.status === 'dibayar').map(o => [o.id, ['Sudah dibayar, siap dikemas', 'Paid, ready to pack'], 'pack']))
        .concat(orders.filter(o => o.status === 'dikemas').map(o => [o.id, ['Input resi lalu kirim', 'Enter waybill and ship'], 'ship']))
        .concat(Object.keys(AUCTIONS).filter(k => AUCTIONS[k].end - Date.now() < 3600e3).map(k => [k, ['Lelang berakhir < 1 jam', 'Auction ends in < 1 hour'], 'auction']));
      return { kpi: clone(ADMIN.kpi), weeks: clone(ADMIN.weeks), todo: todo.length ? todo : clone(ADMIN.todo), recent: orders.slice().sort((a, b) => b.created - a.created).map(o => [o.id, 'Ra***a', o.total, o.st, o.status]) };
    },
    'admin.orders': () => orders.slice().sort((a, b) => b.created - a.created).map(o => { const v = view(o); const us = users.find(x => x.id === o.buyer); v.buyer = us ? { id: us.id, name: us.name, wa: us.wa, email: us.email } : null; v.proofUrl = o.proof ? '#' : ''; return v; }),
    'admin.order.update': d => {
      const o = orders.find(x => x.id === d.order_id);
      if (!o) throw err('Pesanan tidak ditemukan.', 404);
      const go = (s, st) => { o.status = s; o.st = st; };
      if (d.action === 'verify') { go('dibayar', 1); o.proof = 'diterima'; }
      else if (d.action === 'reject') { go('menunggu_bayar', 0); o.proof = 'ditolak'; }
      else if (d.action === 'pack') go('dikemas', 2);
      else if (d.action === 'ship') { if (o.method !== 'pick' && !d.resi) throw err('Nomor resi wajib diisi.', 422); o.resi = d.resi || ''; o.courierCode = String(d.courier || o.courierCode || '').toLowerCase(); if (o.items.some(x => x.sp)) o.weather = 'aman · ' + (o.address ? o.address.city : ''); go('dikirim', 3); }
      else if (d.action === 'track') { if (!d.note) throw err('Catatan wajib diisi.', 422); o.track.push([new Date().toLocaleString('sv-SE').slice(0, 16), [d.note, d.note]]); }
      else if (d.action === 'complete') complete(o);
      else if (d.action === 'cancel') go('batal', -1);
      return view(o);
    },
    'ship.weather': d => { const o = orders.find(x => x.id === d.order_id); return weather(o && o.address ? o.address.city : 'Bandung'); },
    'media.upload': d => ({ id: rid('IMG'), url: 'data:' + (d.mime || 'image/jpeg') + ';base64,' + d.file }),
    'admin.listings': () => all().map(toEdit).concat(clone(extra)),
    'admin.listing.save': d => {
      if (!d.name_id) throw err('Judul wajib diisi.', 422);
      const r = Object.assign({}, d);
      if (r.type === 'hewan' && SPECIES[r.sp] && SPECIES[r.sp].legal === 'dilindungi') throw err('Spesies dilindungi tidak boleh dijual (UU 5/1990 jo. UU 32/2024).', 422);
      if (!r.id) { r.id = r.type === 'hewan' ? newCode(r.sp) : 'SUP-' + Math.random().toString(36).slice(2, 7).toUpperCase(); r.code = r.type === 'hewan' ? r.id : ''; r.added = today(); }
      const dto = fromEdit(r);
      [LISTINGS, SUPPLIES].forEach(arr => { const i = arr.findIndex(x => x.id === r.id); if (i >= 0) arr.splice(i, 1); });
      const ei = extra.findIndex(x => x.id === r.id); if (ei >= 0) extra.splice(ei, 1);
      if (r.status === 'aktif') (r.type === 'hewan' ? LISTINGS : SUPPLIES).unshift(dto); else extra.push(Object.assign(toEdit(dto), { status: r.status }));
      return dto;
    },
    'admin.auction.save': d => {
      const it = LISTINGS.find(x => x.id === d.listing_id) || (() => { const e = extra.find(x => x.id === d.listing_id); if (!e) return null; extra.splice(extra.indexOf(e), 1); const dto = fromEdit(Object.assign(e, { status: 'aktif' })); LISTINGS.unshift(dto); return dto; })();
      if (!it) throw err('Hewan tidak ditemukan.', 404);
      if (!(d.end > (d.begin || Date.now()) + 600000)) throw err('Waktu berakhir minimal 10 menit setelah mulai.', 422);
      AUCTIONS[it.id] = { id: rid('AUC'), start: Math.max(1000, +d.start || 0), step: Math.max(1000, +d.step || 50000), begin: d.begin || Date.now(), end: d.end, status: 'berjalan', count: 0, bids: [] };
      return clone(AUCTIONS[it.id]);
    },
    'admin.auctions': () => Object.keys(AUCTIONS).map(k => { const a = AUCTIONS[k], it = byId(k) || { name: [k] }; return { id: k, listing_id: k, name: it.name[0], start: a.start, step: a.step, bin: '', begin: a.begin || NOW - 86400e3, end: a.end, status: a.end > Date.now() ? 'berjalan' : 'selesai', top: a.bids.length ? a.bids[0].v : 0, count: a.bids.length, leader: a.bids.length ? a.bids[0].u : '' }; }).concat(clone(auctionsLog)),
    'admin.auction.cancel': d => {
      const a = AUCTIONS[d.id]; if (!a) throw err('Lelang tidak aktif.', 409);
      if (a.bids.length && !d.reason) throw err('Isi alasan pembatalan karena sudah ada bid.', 422);
      const it = byId(d.id); auctionsLog.push({ id: d.id + '-x', listing_id: d.id, name: it ? it.name[0] : d.id, start: a.start, step: a.step, bin: '', begin: a.begin || NOW, end: Date.now(), status: 'batal', top: a.bids.length ? a.bids[0].v : 0, count: a.bids.length, leader: '' });
      delete AUCTIONS[d.id];
      const i = LISTINGS.findIndex(x => x.id === d.id); if (i >= 0) { extra.push(Object.assign(toEdit(LISTINGS[i]), { status: 'nonaktif', mode: 'lelang', auction: '' })); LISTINGS.splice(i, 1); }
      return H['admin.auctions']();
    },
    'admin.breeders': () => clone(breeders).sort((a, b) => a.code.localeCompare(b.code)),
    'admin.breeder.save': d => {
      const code = String(d.code || '').toUpperCase().replace(/\s+/g, '-');
      if (!code) throw err('Kode induk wajib diisi.', 422);
      if (d.sire === code || d.dam === code) throw err('Induk tidak boleh menjadi induk dirinya sendiri.', 422);
      const dup = breeders.find(b => b.code === code); if (dup && dup.id !== d.id) throw err('Kode induk sudah dipakai.', 409);
      const rec = { code, name: d.name || '', sp: d.sp, genes: d.genes || '', sex: d.sex || 'U', hatch: d.hatch || '', sire: String(d.sire || '').toUpperCase(), dam: String(d.dam || '').toUpperCase(), photo: '', status: d.status || 'aktif' };
      const b = breeders.find(x => x.id === d.id); if (b) Object.assign(b, rec); else breeders.push(Object.assign({ id: rid('BRD') }, rec));
      return H['admin.breeders']();
    },
    'admin.breeder.delete': d => { const i = breeders.findIndex(b => b.id === d.id); if (i >= 0) breeders.splice(i, 1); return H['admin.breeders'](); },
    'admin.species': () => Object.entries(SPECIES).map(([k, s]) => ({ id: k, cat: s.cat || (s.kind === 'snake' ? 'ular' : s.kind === 'gecko' ? 'gecko' : 'kadal'), name_id: s.n[0], name_en: s.n[1], latin: s.latin, kind: s.kind, colors: (s.col || []).join(','), legal: s.legal || 'bebas', note: s.note || '' })),
    'admin.species.save': d => {
      const id = d.id || String(d.name_en || d.name_id || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!id || !d.name_id) throw err('Nama spesies wajib diisi.', 422);
      const col = String(d.colors || '').split(',').map(s => s.trim()).filter(Boolean);
      SPECIES[id] = { n: [d.name_id, d.name_en || d.name_id], latin: d.latin || '', kind: d.kind || 'lizard', col: col.length >= 2 ? col : ['#B98B5E', '#5C3B22'], legal: d.legal || 'bebas', cat: d.cat, note: d.note || '' };
      if (d.legal === 'dilindungi') for (let i = LISTINGS.length - 1; i >= 0; i--) if (LISTINGS[i].sp === id) { extra.push(Object.assign(toEdit(LISTINGS[i]), { status: 'nonaktif' })); LISTINGS.splice(i, 1); }
      return H['admin.species']();
    },
    'admin.morphs': () => MORPHS.map((m, i) => ({ id: morphIds[i], sp: m.sp, name: m.n, type: m.t, alias: '', desc_id: m.d[0], desc_en: m.d[1], colors: (m.col || []).join(','), health: m.health || '' })),
    'admin.morph.save': d => {
      if (!d.name) throw err('Nama morph wajib diisi.', 422);
      const col = String(d.colors || '').split(',').map(s => s.trim()).filter(Boolean);
      const rec = { sp: d.sp, n: d.name, t: d.type || 'rec', col: col.length >= 2 ? col : (SPECIES[d.sp] || {}).col, d: [d.desc_id || '', d.desc_en || d.desc_id || ''], health: d.health || '' };
      const i = morphIds.indexOf(d.id);
      if (i >= 0) MORPHS[i] = rec; else { MORPHS.push(rec); morphIds.push(rid('MRP')); }
      return H['admin.morphs']();
    },
    'admin.morph.delete': d => { const i = morphIds.indexOf(d.id); if (i >= 0) { MORPHS.splice(i, 1); morphIds.splice(i, 1); } return H['admin.morphs'](); },
    'admin.articles': () => ARTICLES.map(a => ({ id: a.slug, slug: a.slug, sp: a.sp || '', cat: 'perawatan', title_id: a.t[0], title_en: a.t[1], sum_id: a.s[0], sum_en: a.s[1], body_id: artBody(a.body[0]), body_en: artBody(a.body[1]), min: a.min, status: a.status || 'terbit' })).concat(clone(H._drafts)),
    _drafts: [],
    'admin.article.save': d => {
      if (!d.title_id) throw err('Judul wajib diisi.', 422);
      const slug = String(d.slug || d.title_id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (ARTICLES.some(a => a.slug === slug && a.slug !== d.id) || H._drafts.some(a => a.slug === slug && a.id !== d.id)) throw err('Slug sudah dipakai artikel lain.', 409);
      [ARTICLES, H._drafts].forEach(arr => { const i = arr.findIndex(a => (a.slug || a.id) === d.id); if (i >= 0) arr.splice(i, 1); });
      const words = String(d.body_id || '').split(/\s+/).length;
      if (d.status === 'terbit') ARTICLES.unshift({ slug, sp: d.sp || null, min: +d.min || Math.max(1, Math.round(words / 200)), t: [d.title_id, d.title_en || d.title_id], s: [d.sum_id || '', d.sum_en || d.sum_id || ''], body: [parseBody(d.body_id), parseBody(d.body_en || d.body_id)] });
      else H._drafts.push(Object.assign({}, d, { id: slug, slug, status: 'draft', min: +d.min || 1 }));
      return H['admin.articles']();
    },
    'admin.article.delete': d => { [ARTICLES, H._drafts].forEach(arr => { const i = arr.findIndex(a => (a.slug || a.id) === d.id); if (i >= 0) arr.splice(i, 1); }); return H['admin.articles'](); },
    'admin.certs': () => certs.slice().reverse().map(x => { const v = certDTO(x); return { code: v.code, status: v.status, issued: v.issued, owner: v.owner, animal: v.animal.code, morph: v.animal.morph, pdf: '' }; }),
    'admin.cert.update': d => {
      const x = certs.find(c => c.code === d.code); if (!x) throw err('Sertifikat tidak ditemukan.', 404);
      if (d.action === 'revoke') x.status = 'dicabut';
      else { certs.filter(c => c.col === x.col && c.status === 'valid').forEach(c => { c.status = 'diganti'; }); issueCert(cols.find(c => c.id === x.col)); }
      return H['admin.certs']();
    },
    'admin.users': d => {
      if (d && d.id) { const u = users.find(x => x.id === d.id); if (u) { if (d.role) u.role = d.role; if (d.status) u.status = d.status; } }
      return users.map(u => ({ id: u.id, name: u.name, email: u.email, wa: u.wa, role: u.role, status: u.status, created: u.created }));
    },
    'admin.user.create': d => {
      const email = String(d.email || '').toLowerCase().trim();
      if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw err('Isi nama dan email yang valid.', 422);
      if (users.some(u => u.email === email)) throw err('Email sudah terdaftar.', 409);
      const pw = Math.random().toString(36).slice(2, 12);
      users.push({ id: rid('USR'), name: d.name, email, wa: '', role: d.role || 'staff', pw, status: 'aktif', created: today() });
      return { password: pw, users: H['admin.users']({}) };
    },
    'admin.settings': d => {
      if (d && d.values) Object.keys(d.values).forEach(k => {
        const r = SETROWS.find(x => x.key === k); if (r) r.value = d.values[k];
        if (k === 'rekening_manual') SETTINGS.bank = d.values[k];
        if (k === 'wa_admin') SETTINGS.wa = d.values[k];
        if (k === 'instagram') SETTINGS.instagram = d.values[k];
        if (k === 'alamat_basecamp') SETTINGS.basecamp = d.values[k];
        if (k === 'jam_balas_chat') SETTINGS.hours = d.values[k];
        if (k === 'ongkir_kurir_hewan') SETTINGS.ship.animal = +d.values[k] || 0;
        if (k === 'ongkir_reg') SETTINGS.ship.reg = +d.values[k] || 0;
        if (k === 'batas_bayar_jam') SETTINGS.payHours = +d.values[k] || 24;
      });
      return clone(SETROWS);
    },
    'admin.integrations': d => {
      if (d && d.values) Object.keys(d.values).forEach(k => {
        const v = String(d.values[k]).trim();
        if (k in ISET) ISET[k] = v;
        else if (k in KEYS && v && v.indexOf('••') < 0) KEYS[k] = v === '-' ? '' : k === 'MIDTRANS_SERVER_KEY' || k === 'RAJAONGKIR_KEY' || k === 'FONNTE_TOKEN' ? v.slice(0, 4) + '••••' + v.slice(-4) : v;
      });
      SETTINGS.midtrans = !!(KEYS.MIDTRANS_SERVER_KEY && KEYS.MIDTRANS_CLIENT_KEY); SETTINGS.midtransClientKey = KEYS.MIDTRANS_CLIENT_KEY;
      SETTINGS.rajaongkir = !!(KEYS.RAJAONGKIR_KEY && ISET.rajaongkir_origin_id); SETTINGS.weather = !!KEYS.WEATHER_KEY;
      const out = { keys: clone(KEYS), settings: clone(ISET), notifyUrl: 'https://app-relov.vercel.app/api/gas?action=midtrans.notify', active: { midtrans: SETTINGS.midtrans, rajaongkir: SETTINGS.rajaongkir, fonnte: !!KEYS.FONNTE_TOKEN, weather: SETTINGS.weather } };
      if (d && d.test) {
        const on = { midtrans: out.active.midtrans, rajaongkir: !!KEYS.RAJAONGKIR_KEY, fonnte: out.active.fonnte, weather: out.active.weather }[d.test];
        out.test = on ? { ok: true, msg: 'Simulasi pratinjau: koneksi ' + d.test + ' berhasil. Di app asli, tes ini benar-benar memanggil layanan tersebut.' } : { ok: false, msg: 'Kunci ' + d.test + ' belum diisi.' };
      }
      return out;
    }
  };
  const PUBLIC = ['ping', 'bootstrap', 'auth.login', 'auth.register', 'auth.forgot', 'auth.reset', 'auctions.live', 'certificate.verify', 'pedigree'];
  const ADMIN_ONLY = ['admin.settings', 'admin.users', 'admin.user.create', 'admin.integrations', 'admin.breeder.delete', 'admin.species.save', 'admin.morph.delete', 'admin.article.delete', 'admin.auction.cancel', 'admin.cert.update'];

  return {
    handle(action, data, token) {
      return new Promise((resolve, reject) => setTimeout(() => {
        try {
          const fn = H[action];
          if (typeof fn !== 'function') throw err('Fitur ini aktif setelah backend tersambung (' + action + ').', 501);
          const u = userOf(token);
          if (PUBLIC.indexOf(action) < 0 && !u) throw err('Sesi berakhir. Silakan masuk lagi.', 401);
          if ((/^admin\./.test(action) || ['chat.rooms', 'ship.weather', 'media.upload'].indexOf(action) >= 0) && !isStaff(u)) throw err('Kamu tidak punya akses ke fitur ini.', 403);
          if (ADMIN_ONLY.indexOf(action) >= 0 && u.role !== 'admin') throw err('Kamu tidak punya akses ke fitur ini.', 403);
          resolve(fn(data || {}, u, token));
        } catch (e) { reject(e); }
      }, 120));
    },
    users: users.map(u => ({ email: u.email, role: u.role }))
  };
})();
