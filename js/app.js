/* ReLov — js/app.js
   Router (#hash di pratinjau, URL bersih di Vercel), render halaman, interaksi.
   Semua data lewat API (js/api.js): backend GAS di Vercel, atau DemoApi di pratinjau. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('relov.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('relov.' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
};
const FRESH = { q: '', sp: '', type: '', sex: '', price: '', sort: 'new', fav: false };
const S = {
  lang: store.get('lang', 'id'),
  cart: store.get('cart', []).filter(c => typeof c.id === 'string'),
  favs: new Set(store.get('favs', []).map(String)),
  user: store.get('user', null),
  set: { ship: { animal: 42000, reg: 18000, pick: 0 }, bank: '', wa: '', instagram: '', basecamp: '', hours: '09.00–21.00 WIB', payHours: 24 },
  orders: [], addresses: [], chat: [], chatLast: 0, chatRef: '', room: '', rooms: [],
  admin: null, adminOrders: [], adminFilter: '', settings: [],
  shipOpts: null, notifN: 0, incoming: 0, col: null, colCur: null, colDepth: 4, certCache: {},
  adm: {}, admQ: {}, admF: {}, admTab: 'morph', form: null, integ: null, addrPick: null, afterAddr: '',
  ship: 'animal', f: { ...FRESH }, msp: '', mq: '', after: '', ready: false, busy: false,
  calc: { m: [{ g: 'Pastel', s: 1 }, { g: 'Clown', s: 1 }], f: [{ g: 'Clown', s: 2 }] }
};
const save = () => { store.set('lang', S.lang); store.set('cart', S.cart); store.set('favs', [...S.favs]); store.set('user', S.user); };
const isStaff = u => !!u && (u.role === 'staff' || u.role === 'admin');

const L = x => Array.isArray(x) ? x[S.lang === 'en' ? 1 : 0] : x;
const t = k => T[k] ? T[k][S.lang === 'en' ? 1 : 0] : k;
const rp = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fd = s => s ? pd(s).toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fdt = ms => new Date(ms).toLocaleString(S.lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const ageM = s => { if (!s) return 0; const a = pd(s), n = new Date(); let m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth(); if (n.getDate() < a.getDate()) m--; return Math.max(0, m); };
let ALL = [];
const refreshAll = () => { ALL = [...LISTINGS, ...SUPPLIES]; };
const byId = id => ALL.find(x => String(x.id) === String(id));
const fp = it => Math.round(it.price * (1 - (it.disc || 0) / 100));
const topBid = a => a.bids.length ? a.bids[0].v : a.start;
const minBid = a => a.bids.length ? topBid(a) + a.step : a.start;
const sexL = s => s === 'M' ? '♂ ' + t('male') : s === 'F' ? '♀ ' + t('female') : t('unsexed');
const spName = it => it.sp && SPECIES[it.sp] ? L(SPECIES[it.sp].n) : t('supply');
const packing = it => it.packing != null ? it.packing : (it.sp ? 25000 : 0);
const SHIP = () => S.set.ship || { animal: 42000, reg: 18000, pick: 0 };
const spLabel = sp => SPECIES[sp] ? L(SPECIES[sp].n) : sp || '—';
const route2hash = link => '#' + String(link || '').replace(/^\/+/, '').replace('/', '-');
const ST_LABEL = {
  menunggu_bayar: ['Menunggu pembayaran', 'Awaiting payment'], verifikasi: ['Bukti bayar dicek', 'Proof being checked'], dibayar: ['Dibayar', 'Paid'],
  dikemas: ['Dikemas', 'Packed'], dikirim: ['Dikirim', 'Shipped'], diterima: ['Diterima', 'Received'], komplain: ['Komplain', 'Claim'],
  selesai: ['Selesai', 'Completed'], batal: ['Dibatalkan', 'Cancelled']
};

const ic = p => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  search: ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  heart: ic('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>'),
  cart: ic('<path d="M3 4h2.2l2.3 11h10.8L21 7.5H6.4"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),
  home: ic('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  grid: ic('<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'),
  gavel: ic('<path d="M13.5 4.5l6 6M10.5 7.5l6 6M12 6l-4.5 4.5 4.5 4.5L16.5 10.5M9.5 13L3.5 19M4 21h9"/>'),
  egg: ic('<path d="M12 3c4 3.2 6.5 7 6.5 10.5a6.5 6.5 0 0 1-13 0C5.5 10 8 6.2 12 3z"/><path d="M9 14l2 2 4-4"/>'),
  dna: ic('<path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9M8.5 6.5h7M8.5 17.5h7"/>'),
  book: ic('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8"/>'),
  chat: ic('<path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9.5h8M8 12.5h5"/>'),
  truck: ic('<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5v3h-7"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  shield: ic('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  clock: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  cert: ic('<rect x="4" y="3" width="16" height="12.5" rx="1.5"/><circle cx="12" cy="17" r="3"/><path d="M10.2 19.5L9.5 22M13.8 19.5l.7 2.5M8 7h8M8 10.5h5"/>'),
  scale: ic('<path d="M4 20h16l-2-11H6z"/><circle cx="12" cy="5.5" r="2"/><path d="M12 7.5V9"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  send: ic('<path d="M4 12l16-8-6 16-2.5-6.5z"/>'),
  info: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  gear: ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  card: ic('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
  qr: ic('<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 19v1M19 14h1"/>'),
  bank: ic('<path d="M3 9.5L12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
  wallet: ic('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12.5h3M3 9h15V6"/>'),
  upload: ic('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
  arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>')
};

/* ---------- small renderers ---------- */
const cdf = ms => {
  if (ms <= 0) return t('ended');
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  const p = n => String(n).padStart(2, '0');
  return (d ? d + t('d_short') + ' ' : '') + p(h) + ':' + p(m) + ':' + p(x);
};
const tick = () => $$('[data-end]').forEach(el => {
  const ms = +el.dataset.end - Date.now(), sp = el.querySelector('span');
  if (sp) sp.textContent = cdf(ms);
  el.classList.toggle('hot', ms > 0 && ms < HOUR);
});
const cd = end => `<span class="cd" data-end="${end}">${I.clock}<span>${cdf(end - Date.now())}</span></span>`;

const card = it => {
  const a = AUCTIONS[it.id];
  const tags = (a ? `<span class="tag live">${t('auction')}</span>` : '') + (it.disc ? `<span class="tag disc">-${it.disc}%</span>` : '') + (it.sex ? `<span class="tag sx">${it.sex === 'M' ? '♂' : it.sex === 'F' ? '♀' : '?'}</span>` : '');
  const price = a ? `<div class="price"><small>${t('top_bid')}</small>${rp(topBid(a))}</div>`
    : `<div class="price">${it.disc ? `<span class="was">${rp(it.price)}</span>` : ''}${rp(fp(it))}</div>`;
  return `<article class="card"><a class="art" href="#hewan-${it.id}" tabindex="-1" aria-hidden="true">${Art.item(it)}<span class="tags">${tags}</span></a>
    <button class="ibtn fav" type="button" data-act="fav" data-id="${it.id}" aria-pressed="${S.favs.has(it.id)}" aria-label="${t('favorite')}">${I.heart}</button>
    <div class="cbody"><a class="ctitle" href="#hewan-${it.id}">${esc(L(it.name))}</a>
    <div class="csp">${esc(spName(it))}${it.w ? ' · ' + it.w + ' g' : ''}${it.stock != null ? ' · ' + t('stock') + ' ' + it.stock : ''}</div>
    ${a ? cd(a.end) : ''}${price}</div></article>`;
};
const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;
const sec = (title, link, body, alt) => `<section class="band${alt ? ' alt' : ''}"><div class="wrap"><div class="sh"><h2>${title}</h2>${link ? `<a class="more" href="${link}">${t('see_all')} →</a>` : ''}</div>${body}</div></section>`;
const empty = (msg, extra = '') => `<div class="empty">${Art.turtle()}<p>${msg}</p>${extra}</div>`;
const page = (inner, cls = '') => `<section class="band ${cls}"><div class="wrap">${inner}</div></section>`;
const ph = (title, sub, crumb) => `<div class="ph">${crumb ? `<div class="crumb">${crumb}</div>` : ''}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`;

/* ---------- pages ---------- */
function pHome() {
  const live = LISTINGS.filter(x => AUCTIONS[x.id]).sort((a, b) => AUCTIONS[a.id].end - AUCTIONS[b.id].end);
  const discA = LISTINGS.filter(x => x.disc && !AUCTIONS[x.id]);
  const discS = SUPPLIES.filter(x => x.disc);
  const cheap = ALL.filter(x => !AUCTIONS[x.id] && fp(x) < 500000).sort((a, b) => (b.sp ? 1 : 0) - (a.sp ? 1 : 0) || fp(b) - fp(a)).slice(0, 4);
  const fresh = LISTINGS.filter(x => !AUCTIONS[x.id]).sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4);
  const cats = Object.entries(SPECIES).map(([k, s]) => `<a class="cat" href="#katalog" data-act="gocat" data-sp="${k}"><span class="mini">${Art.species(k)}</span><span><b>${esc(L(s.n))}</b><span>${LISTINGS.filter(x => x.sp === k).length} ${S.lang === 'en' ? 'animals' : 'hewan'}</span></span></a>`).join('') +
    `<a class="cat" href="#katalog" data-act="gocat" data-sp="supply"><span class="mini">${Art.item(SUPPLIES[0])}</span><span><b>${t('sec_supply')}</b><span>${SUPPLIES.length} ${S.lang === 'en' ? 'items' : 'produk'}</span></span></a>`;
  const steps = [['safe1', I.search], ['safe2', I.card], ['safe3', I.truck], ['safe4', I.cert]].map(([k, i]) => `<div class="step"><span class="ic">${i}</span><h3>${t(k)}</h3><p>${t(k + 'd')}</p></div>`).join('');
  const why = ['why1', 'why2', 'why3', 'why4'].map(k => `<div><h3>${t(k)}</h3><p>${t(k + 'd')}</p></div>`).join('');
  return `<section class="hero"><div class="wrap">
      <div class="t"><h1>${t('hero_title')}</h1><p>${t('hero_sub')}</p></div>
      <div class="p">${Art.hero()}</div>
      <div class="c"><div class="ctas"><a class="btn pri" href="#katalog">${t('hero_cta1')} ${I.arrow}</a><a class="btn" href="#lelang">${I.gavel}${t('hero_cta2')}</a></div>
      <div class="feats"><span>${I.check}${t('hero_f1')}</span><span>${I.cert}${t('hero_f2')}</span><span>${I.shield}${t('hero_f3')}</span></div></div>
    </div></section>
    ${sec(t('sec_ending'), '#lelang', grid(live))}
    ${Art.rule()}
    <section class="band"><div class="wrap"><div class="sh"><h2>${t('sec_disc')}</h2><div class="seg" role="group" aria-label="${t('sec_disc')}">
      <button type="button" data-act="dtab" data-v="a" aria-pressed="true">${t('tab_animals')}</button><button type="button" data-act="dtab" data-v="s" aria-pressed="false">${t('tab_supplies')}</button></div></div>
      <div id="dtab-a">${grid(discA)}</div><div id="dtab-s" hidden>${grid(discS)}</div></div></section>
    ${sec(t('sec_cheap'), '#katalog', grid(cheap), true)}
    ${sec(t('sec_new'), '#katalog', grid(fresh))}
    ${sec(t('sec_supply'), '#katalog', grid(SUPPLIES.slice(0, 4)), true)}
    ${sec(t('sec_cat'), '', `<div class="cats">${cats}</div>`)}
    ${Art.rule()}
    ${sec(t('safe_title'), '', `<div class="steps">${steps}</div>`)}
    ${sec(t('why_title'), '#tentang', `<div class="feat4">${why}</div>`, true)}`;
}

function results() {
  const f = S.f;
  let list = ALL.filter(it => {
    const a = AUCTIONS[it.id];
    if (f.fav && !S.favs.has(it.id)) return false;
    if (f.q) {
      const hay = [L(it.name), (it.genes || []).join(' '), it.code || '', it.sp ? L(SPECIES[it.sp].n) : t('supply')].join(' ').toLowerCase();
      if (!f.q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w))) return false;
    }
    if (f.sp === 'supply' ? it.sp : f.sp && it.sp !== f.sp) return false;
    if (f.type === 'buy' && (a || !it.sp)) return false;
    if (f.type === 'auc' && !a) return false;
    if (f.type === 'sup' && it.sp) return false;
    if (f.sex && it.sex !== f.sex) return false;
    const p = a ? topBid(a) : fp(it);
    if (f.price === '1' && p >= 500000) return false;
    if (f.price === '2' && (p < 500000 || p > 2000000)) return false;
    if (f.price === '3' && p <= 2000000) return false;
    return true;
  });
  const pr = it => AUCTIONS[it.id] ? topBid(AUCTIONS[it.id]) : fp(it);
  const sorts = { new: (a, b) => b.added.localeCompare(a.added), low: (a, b) => pr(a) - pr(b), high: (a, b) => pr(b) - pr(a),
    end: (a, b) => (AUCTIONS[a.id] ? AUCTIONS[a.id].end : 9e15) - (AUCTIONS[b.id] ? AUCTIONS[b.id].end : 9e15) };
  list = list.sort(sorts[f.sort] || sorts.new);
  return `<div class="resline"><b>${list.length} ${t('results')}${f.fav ? ' · ' + t('favorite') : ''}</b><button class="btn sm ghost" type="button" data-act="reset">${t('reset')}</button></div>` +
    (list.length ? grid(list) : empty(t('empty_res')));
}
function pCatalog() {
  const f = S.f;
  const opt = (v, label, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
  const spOpts = opt('', t('f_all'), f.sp) + Object.entries(SPECIES).map(([k, s]) => opt(k, L(s.n), f.sp)).join('') + opt('supply', t('sec_supply'), f.sp);
  return page(`${ph(t('cat_title'))}
    <div class="toolbar">
      <div class="field" style="flex:2 1 220px"><label for="fq">${t('nav_catalog')}</label><input class="inp" id="fq" data-f="q" type="search" value="${esc(f.q)}" placeholder="${t('search_ph')}"></div>
      <div class="field"><label for="fsp">${t('f_species')}</label><select class="inp" id="fsp" data-f="sp">${spOpts}</select></div>
      <div class="field"><label for="ftype">${t('f_type')}</label><select class="inp" id="ftype" data-f="type">${opt('', t('f_all'), f.type)}${opt('buy', t('f_buy'), f.type)}${opt('auc', t('f_auc'), f.type)}${opt('sup', t('f_sup'), f.type)}</select></div>
      <div class="field"><label for="fsex">${t('f_sex')}</label><select class="inp" id="fsex" data-f="sex">${opt('', t('f_all'), f.sex)}${opt('M', t('male'), f.sex)}${opt('F', t('female'), f.sex)}${opt('U', t('unsexed'), f.sex)}</select></div>
      <div class="field"><label for="fprice">${t('f_price')}</label><select class="inp" id="fprice" data-f="price">${opt('', t('f_all'), f.price)}${opt('1', t('f_p1'), f.price)}${opt('2', t('f_p2'), f.price)}${opt('3', t('f_p3'), f.price)}</select></div>
      <div class="field"><label for="fsort">${t('f_sort')}</label><select class="inp" id="fsort" data-f="sort">${opt('new', t('s_new'), f.sort)}${opt('low', t('s_low'), f.sort)}${opt('high', t('s_high'), f.sort)}${opt('end', t('s_end'), f.sort)}</select></div>
    </div><div id="cres">${results()}</div>`);
}

function auctionBox(it, a) {
  const min = minBid(a);
  const hist = a.bids.length ? a.bids.map(b => `<li><b>${esc(b.u)}</b><span class="nowrap">${rp(b.v)}</span><span class="muted nowrap">${b.m ? b.m + ' ' + t('min_ago') : L(['baru saja', 'just now'])}</span></li>`).join('') : `<li class="muted">${t('bid_none')}</li>`;
  return `<div class="pbox auc"><div class="row"><div><div class="small muted">${t('top_bid')} · ${a.count != null ? a.count : a.bids.length} ${t('bids')}</div><div class="pbig">${rp(topBid(a))}</div></div>
    <div><div class="small muted">${t('ends_in')}</div>${cd(a.end)}</div></div>
    <form class="bidin" data-form="bid" data-id="${esc(it.id)}"><label class="sr" for="bidv">${t('bid_now')}</label>
      <input class="inp" id="bidv" type="number" inputmode="numeric" min="${min}" step="${a.step}" value="${min}">
      <button class="btn sm" type="button" data-act="bidplus" data-v="${a.step}">+${rp(a.step)}</button>
      <button class="btn dark" type="submit">${I.gavel}${t('bid_now')}</button></form>
    <div class="small muted">${t('bid_min')} ${rp(min)} · ${t('bid_step')} ${rp(a.step)} · ${t('start_bid')} ${rp(a.start)}</div>
    <h3>${t('bid_history')}</h3><ul class="hist">${hist}</ul></div>`;
}
function pDetail(id) {
  const it = byId(id);
  if (!it) return page(empty(L(['Hewan ini sudah terjual atau tidak tersedia.', 'This animal is sold or unavailable.']), `<a class="btn" href="#katalog">${t('nav_catalog')}</a>`));
  const a = AUCTIONS[it.id], sp = it.sp && SPECIES[it.sp];
  const photos = (it.photos || []).slice(0, 8);
  const views = ['none', 'scale(1.7) translate(4%,22%)', 'scale(1.3) translate(-10%,-8%)', 'scaleX(-1)'];
  const thumbs = photos.length
    ? photos.map((u, i) => `<button type="button" data-act="thumb" aria-pressed="${i === 0}" aria-label="Foto ${i + 1}"><img class="ph" src="${esc(u)}" alt="" loading="lazy"></button>`).join('')
    : views.map((v, i) => `<button type="button" data-act="thumb" aria-pressed="${i === 0}" aria-label="Foto ${i + 1}"><span style="display:block;width:100%;height:100%;transform:${v}">${Art.item(it)}</span></button>`).join('');
  const chips = (it.genes || []).map(g => `<a class="chip" href="#morphpedia" data-act="gomorph" data-q="${esc(g.replace('het ', ''))}">${esc(g)}</a>`).join('');
  const spec = it.sp ? [
    [t('code'), esc(it.code || it.id)], [t('f_species'), `${esc(sp ? L(sp.n) : it.sp)}${sp ? ` <span class="muted">(<i>${esc(sp.latin)}</i>)</span>` : ''}`], [t('morph'), esc((it.genes || []).join(', '))],
    [t('sex'), sexL(it.sex)], [t('weight'), it.w + ' g'], [t('hatch'), fd(it.hatch)], [t('age'), ageM(it.hatch) + ' ' + t('months')],
    [t('parents'), `♂ ${esc(it.sire)} · ♀ ${esc(it.dam)}`], [t('origin'), t('origin_gbp')], [t('packing'), rp(packing(it))]
  ] : [[t('f_type'), t('supply')], [t('stock'), esc(it.stock)]];
  const buy = `<div class="pbox"><div>${it.disc ? `<span class="was">${rp(it.price)}</span><span class="tag disc">-${it.disc}%</span>` : ''}<div class="pbig">${rp(fp(it))}</div></div>
    <div class="btnrow"><button class="btn pri" type="button" data-act="addcart" data-id="${esc(it.id)}"${!it.sp && !it.stock ? ' disabled' : ''}>${I.cart}${t('add_cart')}</button><button class="btn dark" type="button" data-act="buynow" data-id="${esc(it.id)}"${!it.sp && !it.stock ? ' disabled' : ''}>${t('buy_now')}</button></div>
    <a class="btn ghost" href="#chat" data-act="askchat" data-id="${esc(it.id)}">${I.chat}${t('ask_chat')}</a></div>`;
  const similar = ALL.filter(x => x.id !== it.id && (it.sp ? x.sp === it.sp : !x.sp)).slice(0, 4);
  return page(`<div class="crumb"><a href="#beranda">${t('nav_home')}</a> / <a href="#katalog">${t('nav_catalog')}</a> / <span>${esc(L(it.name))}</span></div>
    <div class="detail" style="margin-top:14px">
      <div class="gallery"><div class="main" id="gmain">${photos.length ? `<img class="ph" src="${esc(photos[0])}" alt="${esc(L(it.name))}">` : `<span style="display:block;width:100%;height:100%">${Art.item(it)}</span>`}</div><div class="thumbs">${thumbs}</div></div>
      <div class="info">
        <div style="display:grid;gap:8px">${a ? `<span class="tag live" style="justify-self:start">${t('auction')}</span>` : ''}<h1>${esc(L(it.name))}</h1>
        <div class="muted">${esc(spName(it))}${it.w ? ' · ' + sexL(it.sex) + ' · ' + it.w + ' g' : ''}</div>${chips ? `<div class="chips">${chips}</div>` : ''}</div>
        ${a ? `<div id="aucbox" data-id="${esc(it.id)}">${auctionBox(it, a)}</div>` : buy}
        <dl class="spec">${spec.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
        ${it.desc && L(it.desc) ? `<div style="display:grid;gap:6px"><h3>${t('about_animal')}</h3><p>${esc(L(it.desc))}</p></div>` : ''}
        ${it.sp ? `<button class="btn ghost" type="button" data-act="ped" data-code="${esc(it.code || it.id)}">${I.dna}${L(['Lihat silsilah', 'View lineage'])}</button>` : ''}
        ${it.sp ? `<div class="note">${I.truck}<span>${t('c_animal')}: ${t('c_animal_d')}. ${t('weather')}.</span></div>` : ''}
      </div></div>`) +
    (similar.length ? sec(t('similar'), '#katalog', grid(similar), true) : '');
}

function pAuctions() {
  const live = LISTINGS.filter(x => AUCTIONS[x.id]).sort((a, b) => AUCTIONS[a.id].end - AUCTIONS[b.id].end);
  return page(`${ph(t('auc_title'), t('auc_sub'))}
    <ul class="rules" style="margin-bottom:22px">${['auc_r1', 'auc_r2', 'auc_r3'].map(k => `<li>${I.check}<span>${t(k)}</span></li>`).join('')}</ul>${grid(live)}`);
}

const typeL = ty => t('t_' + ty);
function morphGrid() {
  const q = S.mq.toLowerCase();
  const list = MORPHS.map((m, i) => ({ m, i })).filter(({ m }) => (!S.msp || m.sp === S.msp) && (!q || (m.n + ' ' + L(SPECIES[m.sp].n)).toLowerCase().includes(q)));
  if (!list.length) return empty(t('empty_res'));
  return `<div class="grid">${list.map(({ m, i }) => `<button class="card mcard" type="button" data-act="morph" data-i="${i}"><span class="art">${Art.species(m.sp, m.col)}</span>
    <span class="cbody"><span class="mtype ${m.t}">${typeL(m.t)}</span><span class="ctitle">${esc(m.n)}</span><span class="csp">${esc(L(SPECIES[m.sp].n))}</span></span></button>`).join('')}</div>`;
}
function pMorph() {
  const sps = [...new Set(MORPHS.map(m => m.sp))];
  const chip = (v, label) => `<button class="fchip" type="button" data-act="msp" data-v="${v}" aria-pressed="${S.msp === v}">${esc(label)}</button>`;
  return page(`${ph(t('morph_title'), t('morph_sub'))}
    <div class="field" style="max-width:420px;margin-bottom:12px"><label for="mq2">${t('nav_morph')}</label><input class="inp" id="mq2" type="search" value="${esc(S.mq)}" placeholder="Pastel, Clown, Mack Snow…"></div>
    <div class="chiprow">${chip('', t('f_all'))}${sps.map(k => chip(k, L(SPECIES[k].n))).join('')}</div><div id="mres">${morphGrid()}</div>`);
}
function morphModal(i) {
  const m = MORPHS[i];
  const n = LISTINGS.filter(x => x.sp === m.sp && (x.genes || []).some(g => g.replace('het ', '') === m.n)).length;
  modal(`<div class="mh"><h2 id="mt">${esc(m.n)}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <div class="pic" style="border-radius:14px;overflow:hidden;aspect-ratio:16/9">${Art.species(m.sp, m.col)}</div>
    <div class="chips"><span class="mtype ${m.t}">${typeL(m.t)}</span><span class="chip">${esc(L(SPECIES[m.sp].n))}</span></div>
    <p>${esc(L(m.d))}</p>
    <a class="btn pri" href="#katalog" data-act="morphgo" data-q="${esc(m.n)}" data-sp="${m.sp}">${t('see_animals')} (${n})</a>`);
}

/* Genetic calculator */
const stOpts = ty => ty === 'rec' ? [[1, t('st_het')], [2, t('st_vis')]] : ty === 'codom' ? [[1, t('st_vis')], [2, t('st_super')]] : [[1, t('st_vis')], [2, t('st_homo')]];
function calcRun() {
  const keys = [...new Set([...S.calc.m, ...S.calc.f].map(x => x.g))];
  let dist = [{ p: 1, g: {} }];
  for (const k of keys) {
    const gm = S.calc.m.find(x => x.g === k), gf = S.calc.f.find(x => x.g === k);
    const a = (gm ? gm.s : 0) / 2, b = (gf ? gf.s : 0) / 2;
    const o = [(1 - a) * (1 - b), a * (1 - b) + (1 - a) * b, a * b];
    const nd = [];
    for (const d of dist) o.forEach((p, n) => { if (p > 0) nd.push({ p: d.p * p, g: { ...d.g, [k]: n } }); });
    dist = nd;
  }
  const name = g => {
    const vis = [], het = [];
    for (const [k, n] of Object.entries(g)) {
      if (!n) continue;
      const G = GENES.find(x => x.k === k);
      if (G.t === 'rec') (n === 2 ? vis : het).push(k);
      else if (G.t === 'codom') vis.push(n === 2 ? G.sup : k);
      else vis.push(n === 2 ? k + ' (homo)' : k);
    }
    return (vis.length ? vis.join(' ') : t('normal')) + (het.length ? ' het ' + het.join(' het ') : '');
  };
  const map = new Map();
  for (const d of dist) { const nm = name(d.g); map.set(nm, (map.get(nm) || 0) + d.p); }
  const D = Math.pow(4, keys.length);
  const gcd = (x, y) => y ? gcd(y, x % y) : x;
  return [...map].map(([n, p]) => { const num = Math.round(p * D), g = gcd(num, D) || 1; return { n, p, fr: num / g + '/' + D / g }; }).sort((x, y) => y.p - x.p || x.n.localeCompare(y.n));
}
function calcResults() {
  const r = calcRun();
  return `<div class="sh" style="margin:0"><h2>${t('offspring')}</h2><button class="btn sm ghost" type="button" data-act="copyres">${t('copy_link')}</button></div>
    ${r.map(x => `<div class="res"><b>${esc(x.n)}</b><span class="fr">${x.fr}</span><span class="bar"><i style="width:${(x.p * 100).toFixed(2)}%"></i></span><span class="pc">${(x.p * 100).toFixed(x.p * 100 % 1 ? 2 : 0)}%</span></div>`).join('')}
    <p class="small muted">${t('calc_note')}</p>`;
}
function parentPanel(w) {
  const list = S.calc[w];
  const rows = list.map((x, i) => {
    const G = GENES.find(g => g.k === x.g);
    return `<div class="gene"><select class="inp" aria-label="Gen" data-calc="${w}" data-i="${i}" data-k="g">${GENES.map(g => `<option${g.k === x.g ? ' selected' : ''}>${esc(g.k)}</option>`).join('')}</select>
      <select class="inp" aria-label="Status" data-calc="${w}" data-i="${i}" data-k="s">${stOpts(G.t).map(([v, l]) => `<option value="${v}"${v === x.s ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <button class="ibtn" type="button" data-act="rmgene" data-w="${w}" data-i="${i}" aria-label="${t('remove')}">${I.x}</button></div>`;
  }).join('');
  return `<div class="parent"><h3><span class="sexdot ${w}">${w === 'm' ? '♂' : '♀'}</span>${w === 'm' ? t('sire') : t('dam')}</h3>${rows || `<p class="muted small">${t('normal')}</p>`}
    ${list.length < 4 ? `<button class="btn sm ghost" type="button" data-act="addgene" data-w="${w}">${I.plus}${t('add_gene')}</button>` : ''}</div>`;
}
function pCalc() {
  return page(`${ph(t('calc_title'), t('calc_sub'))}
    <div class="field" style="max-width:320px;margin-bottom:16px"><label for="csp">${t('f_species')}</label><select class="inp" id="csp"><option>Ball Python</option><option disabled>Leopard Gecko · ${t('calc_sp_note')}</option></select></div>
    <div class="calc" id="calc">${parentPanel('m')}${parentPanel('f')}<div class="results" id="cres2">${calcResults()}</div></div>`);
}

function pGuide(slug) {
  const a = ARTICLES.find(x => x.slug === slug);
  if (a) {
    const body = a.body[S.lang === 'en' ? 1 : 0];
    return page(`<div class="crumb"><a href="#panduan">${t('nav_guide')}</a> / <span>${esc(L(a.t))}</span></div>
      <article class="article" style="margin-top:12px"><h1>${esc(L(a.t))}</h1><p class="muted">${a.min} ${t('read_min')} · ${a.sp ? esc(L(SPECIES[a.sp].n)) : t('general')}</p>
      <div class="pic" style="border-radius:16px;overflow:hidden;aspect-ratio:21/9;border:1px solid var(--line)">${a.sp ? Art.species(a.sp) : Art.item(SUPPLIES[6])}</div>
      ${body.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
      <a class="btn" href="#panduan">← ${t('back')}</a></article>`);
  }
  return page(`${ph(t('guide_title'), t('guide_sub'))}<div class="alist">${ARTICLES.map(x => `<a class="acard" href="#panduan-${x.slug}"><span class="art">${x.sp ? Art.species(x.sp) : Art.item(SUPPLIES[6])}</span>
    <div class="b"><span class="small muted">${x.min} ${t('read_min')} · ${x.sp ? esc(L(SPECIES[x.sp].n)) : t('general')}</span><h3>${esc(L(x.t))}</h3><p class="small muted">${esc(L(x.s))}</p></div></a>`).join('')}</div>`);
}

function pAbout() {
  const why = ['why1', 'why2', 'why3', 'why4'].map(k => `<div><h3>${t(k)}</h3><p>${t(k + 'd')}</p></div>`).join('');
  const val = v => v ? `<dd>${esc(v)}</dd>` : `<dd class="muted">${t('wa_blank')}</dd>`;
  return page(`${ph(t('about_title'))}<div class="about"><div style="display:grid;gap:14px"><p style="font-size:17px">${t('about_p1')}</p><p style="font-size:17px">${t('about_p2')}</p>
      ${API.demo ? `<p class="small muted">${t('sample_text')}</p>` : ''}
      <h3 style="margin-top:8px">${t('contact')}</h3>
      <dl class="kv"><dt>Instagram</dt>${val(S.set.instagram)}<dt>WhatsApp</dt>${val(S.set.wa)}<dt>Basecamp</dt>${val(S.set.basecamp)}</dl>
      <div class="btnrow"><a class="btn pri" href="#katalog">${t('hero_cta1')}</a><a class="btn" href="#chat">${I.chat}${t('ask_chat')}</a></div></div>
      <div class="logo-big">${Art.logo()}</div></div>`) +
    sec(t('why_title'), '', `<div class="feat4">${why}</div>`, true) +
    page(`<div class="note">${I.shield}<span>${t('legal_note')}</span></div>`);
}

/* ---------- halaman info: FAQ, syarat, privasi ---------- */
const INFO = {
  faq: [['FAQ', 'FAQ'], [
    [['Bagaimana cara membeli?', 'How do I buy?'], ['Pilih hewan atau perlengkapan, masukkan ke keranjang, isi alamat, pilih pengiriman, lalu bayar. Status pesanan bisa dipantau di halaman Pesanan.', 'Pick an animal or supply, add it to the cart, enter your address, choose shipping, then pay. Track the order on the Orders page.']],
    [['Metode pembayaran apa saja?', 'Which payment methods?'], ['Virtual account bank, QRIS, e-wallet, dan kartu lewat Midtrans. Bila pembayaran otomatis belum aktif, transfer bank lalu upload bukti di halaman Pesanan.', 'Bank virtual account, QRIS, e-wallets and cards via Midtrans. If automatic payment is not active yet, transfer and upload the proof on the Orders page.']],
    [['Bagaimana hewan dikirim?', 'How are animals shipped?'], ['Hewan hidup dikirim dengan kurir hewan (travel) setelah cuaca kota tujuan dicek, atau diambil sendiri di Basecamp ReLov. Kurir paket biasa hanya untuk perlengkapan.', 'Live animals travel with a live-animal courier after a weather check at the destination, or you can pick up at the ReLov Basecamp. Regular parcel couriers are for supplies only.']],
    [['Bagaimana lelang bekerja?', 'How do auctions work?'], ['Pasang bid minimal sebesar kelipatan di atas bid tertinggi. Bid di menit terakhir memperpanjang waktu lelang. Pemenang mendapat pesanan otomatis dan wajib membayar sebelum batas waktu.', 'Bid at least one step above the top bid. Last-minute bids extend the auction. The winner gets an order automatically and must pay before the deadline.']],
    [['Apa itu sertifikat ReLov?', 'What is the ReLov certificate?'], ['Setiap hewan dari ReLov mendapat sertifikat digital berisi data induk dan tanggal tetas. Keasliannya bisa dicek siapa pun lewat kode atau QR di halaman Verifikasi sertifikat.', 'Every ReLov animal gets a digital certificate with parent data and hatch date. Anyone can verify it with the code or QR on the certificate page.']],
    [['Bagaimana kalau hewan bermasalah saat tiba?', 'What if the animal arrives with a problem?'], ['Rekam video unboxing dari paket masih tertutup, lalu ajukan komplain dari halaman Pesanan sebelum menekan "Konfirmasi terima".', 'Record an unboxing video from the sealed parcel, then file a claim on the Orders page before pressing "Confirm receipt".']]
  ]],
  syarat: [['Syarat & Ketentuan', 'Terms'], [
    [['Akun', 'Account'], ['Data akun harus benar dan aktif. Kamu bertanggung jawab atas aktivitas di akunmu.', 'Account details must be accurate. You are responsible for activity on your account.']],
    [['Harga & pembayaran', 'Prices & payment'], ['Harga dalam Rupiah. Pesanan yang tidak dibayar sampai batas waktu dibatalkan otomatis dan hewan kembali dijual.', 'Prices are in Rupiah. Orders unpaid by the deadline are cancelled automatically and the animal goes back on sale.']],
    [['Lelang', 'Auctions'], ['Bid bersifat mengikat. Pemenang yang tidak membayar dapat dibatasi dari lelang berikutnya.', 'Bids are binding. Winners who do not pay may be barred from future auctions.']],
    [['Pengiriman & komplain', 'Shipping & claims'], ['Risiko pengiriman ditanggung sesuai kebijakan kurir. Komplain hewan hidup wajib disertai video unboxing utuh dan diajukan sebelum pesanan dikonfirmasi diterima.', 'Shipping risk follows the courier policy. Live-animal claims need a full unboxing video and must be filed before confirming receipt.']],
    [['Satwa dilindungi', 'Protected species'], ['ReLov tidak menjual satwa dilindungi sesuai UU 5/1990 jo. UU 32/2024.', 'ReLov does not sell protected species under Law 5/1990 as amended by Law 32/2024.']],
    [['Catatan', 'Note'], ['Teks ini contoh awal. Sesuaikan dengan kebijakan resmi ReLov sebelum dipakai.', 'This text is a starting template. Adjust it to ReLov\'s official policy before use.']]
  ]],
  privasi: [['Kebijakan Privasi', 'Privacy'], [
    [['Data yang dikumpulkan', 'Data we collect'], ['Nama, email, nomor WhatsApp, alamat pengiriman, riwayat pesanan, chat, dan catatan koleksi.', 'Name, email, WhatsApp number, shipping address, order history, chats and collection records.']],
    [['Untuk apa', 'Why'], ['Memproses pesanan, pengiriman, notifikasi status, sertifikat, dan layanan pelanggan.', 'To process orders, shipping, status notifications, certificates and customer service.']],
    [['Pihak ketiga', 'Third parties'], ['Midtrans (pembayaran), kurir & RajaOngkir (ongkir dan resi), Fonnte (WhatsApp), dan Google (penyimpanan data). ReLov tidak menyimpan data kartu.', 'Midtrans (payments), couriers & RajaOngkir (rates and tracking), Fonnte (WhatsApp) and Google (data storage). ReLov never stores card data.']],
    [['Hak kamu', 'Your rights'], ['Kamu bisa meminta salinan atau penghapusan data lewat chat, sesuai UU 27/2022 tentang Pelindungan Data Pribadi.', 'You can request a copy or deletion of your data via chat, in line with Law 27/2022 on Personal Data Protection.']],
    [['Catatan', 'Note'], ['Teks ini contoh awal. Sesuaikan dengan kebijakan resmi ReLov sebelum dipakai.', 'This text is a starting template. Adjust it to ReLov\'s official policy before use.']]
  ]]
};
function pInfo(kind) {
  const d = INFO[kind] || INFO.faq;
  return page(`${ph(L(d[0]))}<div class="article" style="max-width:780px">${d[1].map(([h, p]) => `<h2>${esc(L(h))}</h2><p>${esc(L(p))}</p>`).join('')}
    <div class="btnrow"><a class="btn" href="#chat">${I.chat}${t('ask_chat')}</a></div></div>`);
}

/* ---------- silsilah ---------- */
/** Pohon silsilah per kolom generasi. node = {code, m, name, sex, sire, dam, unknown} */
function pedTree(root, depth) {
  if (!root) return `<p class="muted small">${L(['Data induk belum tercatat.', 'No parent records yet.'])}</p>`;
  const cols = [];
  let level = [{ n: root, p: true }];
  for (let g = 0; g < depth; g++) {
    cols.push(level);
    level = level.flatMap(x => [{ n: x.n ? x.n.sire : null, p: !!x.n }, { n: x.n ? x.n.dam : null, p: !!x.n }]);
  }
  while (cols.length > 1 && cols[cols.length - 1].every(x => !x.n)) cols.pop();
  const node = (x, g, i) => {
    if (!x.n) return `<div class="pn ${x.p ? 'miss' : 'blank'}">${x.p ? `<small>${g ? (i % 2 ? '♀' : '♂') + ' ' : ''}${L(['tidak tercatat', 'not on record'])}</small>` : ''}</div>`;
    const n = x.n;
    return `<div class="pn${g === 0 ? ' me' : ''}${n.unknown ? ' unk' : ''}"><b>${g ? `<span class="sx ${i % 2 ? 'f' : 'm'}">${i % 2 ? '♀' : '♂'}</span>` : ''}${esc(n.m || n.code)}</b><small>${esc(n.code)}${n.name ? ' · ' + esc(n.name) : ''}${n.hatch ? ' · ' + esc(String(n.hatch).slice(0, 4)) : ''}</small></div>`;
  };
  const head = g => g === 0 ? L(['Hewan', 'Animal']) : g === 1 ? L(['Induk', 'Parents']) : g === 2 ? L(['Kakek-nenek', 'Grandparents']) : L(['Generasi', 'Generation']) + ' ' + (g + 1);
  return `<div class="ped2" style="--gen:${cols.length}">${cols.map((c, g) => `<span class="pgh">${head(g)}</span>`).join('')}${cols.map((c, g) => `<div class="pcol">${c.map((x, i) => node(x, g, i)).join('')}</div>`).join('')}</div>`;
}

/* ---------- sertifikat ---------- */
const CERT_ST = { valid: ['Sertifikat valid', 'Valid certificate'], dialihkan: ['Sudah dialihkan ke pemilik baru', 'Transferred to a new owner'], dicabut: ['Dicabut oleh ReLov', 'Revoked by ReLov'], diganti: ['Diganti sertifikat baru', 'Replaced by a new certificate'] };
function certView(code) {
  const c = S.certCache[code];
  if (!c) return `<p class="note">${I.info}<span>${t('cert_notfound')}</span></p>`;
  const a = c.animal || {};
  const sp = a.spName ? L(a.spName) : spLabel(a.sp);
  const rows = [[t('code'), esc(a.code)], [t('f_species'), esc(sp) + (a.latin ? ` <span class="muted">(<i>${esc(a.latin)}</i>)</span>` : '')], [t('morph'), esc(a.morph)], [t('sex'), sexL(a.sex)], [t('hatch'), fd(a.hatch)],
    [t('parents'), a.sire || a.dam ? `♂ ${esc(a.sire || '—')} · ♀ ${esc(a.dam || '—')}` : '—'], [t('owner'), esc(c.owner)], [t('issued'), fd(c.issued)]];
  const ok = c.status === 'valid';
  return `<div class="cert"><div class="ch"><span class="clogo">${Art.logo()}</span>
    <span class="valid${ok ? '' : ' bad'}" style="margin-left:auto">${ok ? I.check : I.info}${L(CERT_ST[c.status] || [c.status, c.status])}</span></div>
    <h2>${t('cert_head')}</h2>
    <div class="cb"><dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><div style="display:grid;justify-items:center;gap:4px">${Art.qr(code, c.url)}<code class="small">${esc(code)}</code></div></div>
    ${ok ? '' : `<p class="note">${I.info}<span>${L(['Sertifikat ini tidak berlaku lagi. Minta pemilik menunjukkan sertifikat terbarunya.', 'This certificate is no longer valid. Ask the owner for the latest certificate.'])}</span></p>`}
    ${ok && S.user ? `<div class="btnrow"><button class="btn sm" type="button" data-act="certpdf" data-code="${esc(code)}">${I.upload}${L(['Unduh PDF (pemilik)', 'Download PDF (owner)'])}</button></div>` : ''}</div>`;
}
function pCert(code) {
  code = String(code || '').toUpperCase();
  let body = '';
  if (code) body = need('cert:' + code, () => API.get('certificate.verify', { code: code }).then(r => { S.certCache[code] = r; })) ? certView(code) : loading();
  return page(`${ph(t('cert_title'), t('cert_sub'))}
    <form class="bidin" data-form="cert" style="max-width:520px;margin-bottom:10px"><label class="sr" for="ccode">Kode</label><input class="inp" id="ccode" value="${esc(code)}" placeholder="RLV7Q2K9XA" maxlength="12" style="text-transform:uppercase"><button class="btn dark" type="submit">${I.qr}${t('cert_check')}</button></form>
    ${code || !API.demo ? '' : `<p class="small muted" style="margin-bottom:16px">${t('cert_sample')}: <a href="#sertifikat-RLV7Q2K9XA">RLV7Q2K9XA</a></p>`}
    ${body}`);
}

function pLogin() {
  const demo = API.demo ? `<div class="or">demo</div>
    <p class="small muted">${L(['Akun contoh di pratinjau: rara@contoh.id (pembeli) dan admin@contoh.id (admin), password demo123.', 'Sample accounts in the preview: rara@contoh.id (buyer) and admin@contoh.id (admin), password demo123.'])}</p>
    <button class="btn pri block" type="button" data-act="demo" data-v="buyer">${t('demo_buyer')}</button>
    <button class="btn block" type="button" data-act="demo" data-v="admin">${t('demo_admin')}</button>` : '';
  return page(`<div class="auth"><div class="head"><img src="assets/relov-icon.png" alt="" width="44" height="44"><h1 style="font-size:28px">${t('login_title')}</h1></div>
    <div class="seg" role="group"><button type="button" data-act="authtab" data-v="in" aria-pressed="true">${t('login')}</button><button type="button" data-act="authtab" data-v="up" aria-pressed="false">${t('register')}</button></div>
    <form id="f-in" class="stack-form" data-form="login">
      <div class="field"><label for="le">${t('email')}</label><input class="inp" id="le" type="email" autocomplete="email" required></div>
      <div class="field"><label for="lp">${t('password')}</label><input class="inp" id="lp" type="password" autocomplete="current-password" required minlength="6"></div>
      <button class="btn dark block" type="submit">${t('login')}</button><a class="small" href="#masuk" data-act="forgot">${t('forgot')}</a></form>
    <form id="f-up" class="stack-form" data-form="register" hidden>
      <div class="field"><label for="rn">${t('name')}</label><input class="inp" id="rn" autocomplete="name" required maxlength="80"></div>
      <div class="field"><label for="re">${t('email')}</label><input class="inp" id="re" type="email" autocomplete="email" required></div>
      <div class="field"><label for="rw">${t('wa')}</label><input class="inp" id="rw" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xx" required></div>
      <div class="field"><label for="rp">${t('password')}</label><input class="inp" id="rp" type="password" autocomplete="new-password" required minlength="6"></div>
      <p class="small muted">${L(['Dengan mendaftar kamu menyetujui', 'By registering you agree to the'])} <a href="#syarat">${t('terms')}</a> ${L(['dan', 'and'])} <a href="#privasi">${t('privacy')}</a>.</p>
      <button class="btn dark block" type="submit">${t('register')}</button></form>
    ${demo}</div>`);
}

/* ---------- keranjang, ongkir, checkout ---------- */
const mainAddr = () => S.addresses.find(a => a.main) || S.addresses[0] || null;
const cartSig = () => S.cart.map(c => c.id + 'x' + c.qty).join(',');
const shipKey = () => 'ship:' + ((mainAddr() || {}).id || '-') + ':' + cartSig();
async function loadShipOpts() { S.shipOpts = await API.post('ship.options', { address_id: (mainAddr() || {}).id || '' }); }
const resetShip = () => { Object.keys(LOAD).forEach(k => { if (k.indexOf('ship:') === 0) delete LOAD[k]; }); S.shipOpts = null; };
function guestShip(hasAnimal) {
  const f = SHIP();
  return (hasAnimal ? [{ code: 'animal', label: T.c_animal, cost: f.animal }] : [{ code: 'reg', label: T.c_reg, cost: f.reg }]).concat([{ code: 'pick', label: T.c_pick, cost: 0 }]);
}
function cartTotals(opts) {
  const items = S.cart.map(c => ({ ...c, it: byId(c.id) })).filter(c => c.it);
  const sub = items.reduce((s, c) => s + fp(c.it) * c.qty, 0);
  const pack = items.reduce((s, c) => s + packing(c.it) * c.qty, 0);
  const hasAnimal = items.some(c => c.it.sp);
  opts = opts || guestShip(hasAnimal);
  if (!opts.some(o => o.code === S.ship)) S.ship = opts[0] ? opts[0].code : 'pick';
  const sel = opts.find(o => o.code === S.ship);
  const ship = items.length && sel ? sel.cost : 0;
  return { items, sub, pack, ship, total: sub + pack + ship, hasAnimal, opts, sel };
}
const addrText = a => a ? `<b>${esc(a.name)}</b> · ${esc(a.wa)}<br><span class="muted">${esc(a.street)}, ${a.district ? esc(a.district) + ', ' : ''}${esc(a.city)}, ${esc(a.province)} ${esc(a.zip || '')}</span>` : '';
const etdText = e => e ? L(['Estimasi ', 'Estimate ']) + esc(String(e).replace(/days?/i, L(['hari', 'days'])).trim()) : '';
function weatherBox(c) {
  if (!c.hasAnimal || S.ship !== 'animal') return '';
  const w = S.shipOpts && S.shipOpts.weather;
  if (w && w.days && w.days.length) {
    const days = w.days.map(d => `${fd(d.d)}: ${Math.round(d.min)}–${Math.round(d.max)} °C${d.rain >= 1 ? ', ' + L(['hujan', 'rain']) + ' ' + Math.round(d.rain) + ' mm' : ''}`).join(' · ');
    return `<div class="note${w.ok ? '' : ' warn'}">${I.sun}<span><b>${t('weather')} · ${esc(w.city)}:</b> ${w.ok ? L(['Aman untuk pengiriman hewan.', 'Safe to ship live animals.']) : L(['Perlu waspada, admin bisa menunda pengiriman: ', 'Caution, the admin may delay shipping: ']) + esc(w.warn.join('; '))}<br><span class="small">${days}</span></span></div>`;
  }
  return `<div class="note">${I.sun}<span><b>${t('weather')}:</b> ${S.set.weather ? L(['Dicek otomatis setelah alamat diisi.', 'Checked automatically once the address is set.']) : L(['Admin mengecek cuaca kota tujuan sebelum mengirim hewan dan menunda bila terlalu panas atau dingin.', 'An admin checks the destination weather before shipping and delays it when too hot or cold.'])}</span></div>`;
}
function pCart() {
  let opts = null, loadingShip = false;
  if (S.user && S.cart.length) { if (need(shipKey(), loadShipOpts) && S.shipOpts) opts = S.shipOpts.options; else loadingShip = true; }
  const c = cartTotals(opts);
  if (!c.items.length) return page(`${ph(t('cart_title'))}${empty(t('cart_empty'), `<a class="btn pri" href="#katalog">${t('hero_cta1')}</a>`)}`);
  const rows = c.items.map(x => `<div class="ci"><a class="mini" href="#hewan-${esc(x.it.id)}">${Art.item(x.it)}</a>
    <div><a class="ctitle" href="#hewan-${esc(x.it.id)}">${esc(L(x.it.name))}</a><div class="csp">${esc(spName(x.it))}${x.it.code ? ' · ' + esc(x.it.code) : ''}</div><div class="price" style="font-size:16px;margin-top:4px">${rp(fp(x.it))}</div></div>
    <div style="display:grid;gap:6px;justify-items:end">${x.it.sp ? `<span class="small muted">${t('qty')} 1</span>` : `<span class="qty"><button type="button" data-act="qty" data-id="${esc(x.it.id)}" data-d="-1" aria-label="-">−</button><span>${x.qty}</span><button type="button" data-act="qty" data-id="${esc(x.it.id)}" data-d="1" aria-label="+">+</button></span>`}
    <button class="btn sm ghost" type="button" data-act="rmcart" data-id="${esc(x.it.id)}">${t('remove')}</button></div></div>`).join('');
  const desc = o => o.code === 'animal' ? t('c_animal_d') : o.code === 'pick' ? (S.set.basecamp ? esc(S.set.basecamp) : t('c_pick_d')) : o.code === 'reg' ? t('c_reg_d') : etdText(o.etd);
  const opt = o => `<label class="opt"><input type="radio" name="ship" value="${esc(o.code)}"${S.ship === o.code ? ' checked' : ''}><span><b>${esc(L(o.label))}</b><small>${desc(o)}</small></span><b class="nowrap">${o.cost ? rp(o.cost) : (S.lang === 'en' ? 'Free' : 'Gratis')}</b></label>`;
  const addr = mainAddr();
  const shipBox = S.ship === 'pick'
    ? `<p class="muted">${t('c_pick')}${S.set.basecamp ? ': ' + esc(S.set.basecamp) : ''}. ${t('c_pick_d')}.</p>`
    : addr ? `<p>${addrText(addr)}</p>${S.set.rajaongkir && !addr.city_id && !c.hasAnimal ? `<p class="small muted">${L(['Pilih kecamatan dari daftar supaya ongkir kurir dihitung otomatis.', 'Pick a district from the list so courier rates are calculated.'])}</p>` : ''}` : `<p class="muted">${L(['Belum ada alamat pengiriman.', 'No shipping address yet.'])}</p>`;
  const payNote = S.set.midtrans
    ? `<div class="pms"><span>${I.bank}${t('pm_va')}</span><span>${I.qr}${t('pm_qris')}</span><span>${I.wallet}${t('pm_ew')}</span><span>${I.card}${t('pm_cc')}</span></div><p class="small muted">${t('pay_note')}</p>`
    : `<p class="small muted">${L(['Pembayaran: transfer bank lalu upload bukti di halaman Pesanan. Admin memverifikasi di jam kerja.', 'Payment: bank transfer, then upload the proof on the Orders page. An admin verifies it during working hours.'])}</p>`;
  return page(`${ph(t('cart_title'))}<div class="cartg"><div style="display:grid;gap:16px">
      <div class="box"><h3>${t('cart')} (${c.items.length})</h3>${rows}</div>
      <div class="box"><div class="sh" style="margin:0"><h3>${t('ship_to')}</h3>${S.ship === 'pick' ? '' : `<button class="btn sm ghost" type="button" data-act="addr">${addr ? t('change') : L(['Tambah alamat', 'Add address'])}</button>`}</div>${shipBox}</div>
      <div class="box"><h3>${t('courier')}</h3>${loadingShip ? `<p class="muted small">${L(['Menghitung ongkir…', 'Calculating shipping…'])}</p>` : c.opts.map(opt).join('')}
        ${c.hasAnimal ? `<p class="small muted">${L(['Hewan hidup hanya lewat kurir hewan atau ambil di Basecamp.', 'Live animals ship only by live-animal courier or Basecamp pickup.'])}</p>` : ''}${weatherBox(c)}</div>
    </div>
    <div class="box sticky"><h3>${t('total')}</h3><div class="sum"><span>${t('subtotal')}</span><b class="nowrap">${rp(c.sub)}</b><span>${t('packing')}</span><b class="nowrap">${rp(c.pack)}</b><span>${t('shipping')}</span><b class="nowrap">${rp(c.ship)}</b>
      <span style="border-top:1px solid var(--line);padding-top:8px">${t('total')}</span><span class="tot nowrap" style="border-top:1px solid var(--line);padding-top:8px">${rp(c.total)}</span></div>
      <button class="btn pri block" type="button" data-act="checkout"${loadingShip ? ' disabled' : ''}>${I.shield}${S.set.midtrans ? t('pay_now') : L(['Buat pesanan', 'Place order'])}</button>
      ${payNote}</div></div>`);
}
function addrModal(orderId) {
  const a = mainAddr() || {};
  S.afterAddr = orderId || '';
  S.addrPick = a.city_id ? { id: a.city_id, city: a.city, district: a.district || '', province: a.province, zip: a.zip, label: [a.district, a.city, a.province].filter(Boolean).join(', ') } : null;
  const f = (id, k, label, v, type, ph) => `<div class="field"><label for="${id}">${label}</label><input class="inp" id="${id}" data-k="${k}" type="${type || 'text'}" value="${esc(v || '')}" ${ph ? `placeholder="${ph}"` : ''} required></div>`;
  const ro = S.set.rajaongkir;
  modal(`<div class="mh"><h2 id="mt">${t('ship_to')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <form data-form="addr" data-id="${esc(a.id || '')}" class="stack-form">
      ${f('ad1', 'name', L(['Nama penerima', 'Recipient name']), a.name || (S.user && S.user.name))}${f('ad2', 'wa', t('wa'), a.wa || (S.user && S.user.wa), 'tel', '08xx')}
      ${f('ad3', 'street', L(['Alamat lengkap (jalan, nomor, RT/RW)', 'Street address']), a.street)}
      ${ro ? `<div class="field"><label for="adq">${L(['Kecamatan / kota', 'District / city'])}</label><input class="inp" id="adq" autocomplete="off" placeholder="${L(['Ketik min. 3 huruf, mis. Coblong', 'Type 3+ letters, e.g. Coblong'])}" value="${esc(S.addrPick ? S.addrPick.label : '')}"><div class="sug" id="adres" role="listbox"></div><span class="small muted">${L(['Pilih dari daftar supaya ongkir dihitung otomatis.', 'Pick from the list so shipping is calculated automatically.'])}</span></div>`
        : `${f('ad4', 'city', L(['Kota / kabupaten', 'City']), a.city)}${f('ad5', 'province', L(['Provinsi', 'Province']), a.province)}`}
      <div class="field"><label for="ad6">${L(['Kode pos', 'Postal code'])}</label><input class="inp" id="ad6" data-k="zip" inputmode="numeric" value="${esc(a.zip || '')}"></div>
      <button class="btn dark" type="submit">${t('save')}</button></form>`);
}
function orderPlacedModal(o, bank) {
  modal(`<div class="mh"><h2 id="mt">${L(['Pesanan dibuat', 'Order placed'])}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <p><b>${esc(o.id)}</b> · ${t('total')} <b>${rp(o.total)}</b></p>
    <div class="note">${I.bank}<span>${L(['Transfer ke', 'Transfer to'])}: <b>${esc(bank || S.set.bank || L(['rekening diisi admin di Pengaturan', 'account set by admin in Settings']))}</b><br>${t('pay_before')} ${fdt(o.due)}</span></div>
    <p class="small muted">${L(['Setelah transfer, upload bukti di halaman Pesanan. Admin akan memverifikasi lalu mengemas pesananmu.', 'After transferring, upload the proof on the Orders page. An admin will verify it and pack your order.'])}</p>
    <a class="btn pri" href="#pesanan" data-act="closego">${I.upload}${L(['Upload bukti transfer', 'Upload transfer proof'])}</a>`);
}

/* ---------- Midtrans Snap ---------- */
let snapLoading = null;
function loadSnap(key, prod) {
  if (window.snap) return Promise.resolve();
  if (snapLoading) return snapLoading;
  const urls = (window.RELOV_CONFIG || {}).MIDTRANS_SNAP_JS || {};
  snapLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = prod ? urls.production : urls.sandbox;
    s.setAttribute('data-client-key', key);
    s.onload = res;
    s.onerror = () => { snapLoading = null; rej(new Error(L(['Gagal memuat Midtrans. Periksa koneksi lalu coba lagi.', 'Could not load Midtrans. Check your connection and try again.']))); };
    document.head.appendChild(s);
  });
  return snapLoading;
}
async function payAfter(oid, msg) {
  const u = await act(() => API.post('pay.check', { order_id: oid }));
  if (u) { putOrder(u); toast(u.status === 'dibayar' ? t('pay_ok') : msg); }
  if (S.route === 'pesanan') render(true); else go('pesanan');
}
async function paySnap(o) {
  const r = await act(() => API.post('pay.snap', { order_id: o.id }));
  if (!r) return;
  if (API.demo) { snapSim(o); return; }
  try { await loadSnap(r.client_key, r.prod); } catch (e) { toast(e.message); return; }
  window.snap.pay(r.token, {
    onSuccess: () => payAfter(o.id, t('pay_ok')),
    onPending: () => payAfter(o.id, L(['Menunggu pembayaran. Selesaikan sesuai instruksi Midtrans.', 'Waiting for payment. Follow the Midtrans instructions.'])),
    onError: () => payAfter(o.id, L(['Pembayaran gagal. Coba lagi atau pilih metode lain.', 'Payment failed. Try again or pick another method.'])),
    onClose: () => payAfter(o.id, L(['Jendela pembayaran ditutup. Kamu bisa membayar lagi dari halaman Pesanan.', 'Payment window closed. You can pay again from the Orders page.']))
  });
}
/** Pratinjau saja: pengganti popup Snap. */
function snapSim(o) {
  const m = [['va', I.bank, 'pm_va'], ['qris', I.qr, 'pm_qris'], ['ew', I.wallet, 'pm_ew'], ['cc', I.card, 'pm_cc']];
  modal(`<div class="mh"><h2 id="mt">${t('pay_title')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <p><b>${esc(o.id)}</b> · ${rp(o.total)}</p>
    ${m.map(([v, i, k], n) => `<label class="opt"><input type="radio" name="pm" value="${v}"${n ? '' : ' checked'}><span>${i}</span><b>${t(k)}</b></label>`).join('')}
    <p class="small muted">${t('pay_sim')}</p>
    <div class="btnrow"><button class="btn pri" type="button" data-act="simpay" data-o="${esc(o.id)}">${I.check}${L(['Bayar (simulasi)', 'Pay (simulation)'])}</button><button class="btn ghost" type="button" data-act="simclose" data-o="${esc(o.id)}">${L(['Tutup', 'Close'])}</button></div>`);
}

/* ---------- pesanan ---------- */
const statusPill = o => { const st = typeof o === 'object' ? o.st : o, s = typeof o === 'object' ? o.status : ''; return `<span class="pill ${st >= 5 ? 'ok' : st < 0 ? '' : st === 0 ? 'wait' : 'go'}">${L(ST_LABEL[s] || ORDER_STEPS[Math.max(0, st)])}</span>`; };
function trackList(o) {
  const tr = (o.track || []).slice().sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return tr.length ? `<ul class="trk">${tr.map(([w, x]) => `<li><time>${esc(w)}</time>${esc(L(x))}</li>`).join('')}</ul>`
    : `<p class="small muted">${L(['Status perjalanan muncul di sini setelah kurir memindai paket.', 'Tracking updates appear here once the courier scans the parcel.'])}</p>`;
}
function payBox(o) {
  const switcher = o.source === 'lelang' && o.items.some(x => x.sp)
    ? `<div class="btnrow small"><span class="muted">${t('courier')}:</span><button class="fchip" type="button" data-act="setship" data-v="animal" data-o="${esc(o.id)}" aria-pressed="${o.method !== 'pick'}">${t('c_animal')}</button><button class="fchip" type="button" data-act="setship" data-v="pick" data-o="${esc(o.id)}" aria-pressed="${o.method === 'pick'}">${t('c_pick')}</button></div>` : '';
  if (o.method !== 'pick' && !o.address) return `<div class="note warn">${I.info}<span>${L(['Lengkapi alamat pengiriman atau pilih ambil di Basecamp sebelum membayar.', 'Add a shipping address or pick Basecamp pickup before paying.'])}</span></div>${switcher}<button class="btn pri" type="button" data-act="addrfor" data-o="${esc(o.id)}">${L(['Isi alamat', 'Add address'])}</button>`;
  if (o.pay === 'midtrans' && S.set.midtrans) return `<div class="note">${I.card}<span>${L(['Bayar lewat Midtrans: VA, QRIS, e-wallet, atau kartu.', 'Pay via Midtrans: VA, QRIS, e-wallet or card.'])} ${t('pay_before')} <b>${fdt(o.due)}</b></span></div>${switcher}
    <div class="btnrow"><button class="btn pri" type="button" data-act="pay" data-o="${esc(o.id)}">${I.card}${t('pay_now')}</button><button class="btn ghost" type="button" data-act="paycheck" data-o="${esc(o.id)}">${L(['Sudah bayar? Cek status', 'Paid? Check status'])}</button></div>`;
  return `<div class="note">${I.bank}<span>${L(['Transfer ke', 'Transfer to'])}: <b>${esc(S.set.bank || L(['rekening diisi admin', 'account set by admin']))}</b> · ${t('pay_before')} ${fdt(o.due)}${o.proof === 'ditolak' ? '<br><b>' + L(['Bukti sebelumnya ditolak, silakan upload ulang.', 'Previous proof was rejected, please upload again.']) + '</b>' : ''}</span></div>${switcher}
    <label class="btn pri" style="cursor:pointer">${I.upload}${L(['Upload bukti transfer', 'Upload transfer proof'])}<input type="file" accept="image/*" data-proof="${esc(o.id)}" hidden></label>`;
}
function pOrders() {
  const list = S.orders;
  if (!list.length) return page(`${ph(t('orders_title'))}${empty(L(['Belum ada pesanan.', 'No orders yet.']), `<a class="btn pri" href="#katalog">${t('hero_cta1')}</a>`)}`);
  return page(`${ph(t('orders_title'))}<div style="display:grid;gap:16px">${list.map(o => {
    const steps = ORDER_STEPS.map((s, i) => `<li class="${o.st < 0 ? '' : i < o.st ? 'done' : i === o.st ? 'now' : ''}">${L(i === 0 && o.status === 'verifikasi' ? ST_LABEL.verifikasi : s)}</li>`).join('');
    const items = o.items.map(x => `<div class="ci" style="grid-template-columns:56px minmax(0,1fr) auto"><span class="mini" style="width:56px;height:56px">${Art.item(x)}</span><span><b>${esc(L(x.name))}</b><span class="csp" style="display:block">× ${x.qty}</span></span><b class="nowrap">${rp(x.price * x.qty)}</b></div>`).join('');
    const pay = o.status === 'menunggu_bayar' ? payBox(o)
      : o.status === 'verifikasi' ? `<div class="note">${I.clock}<span>${L(['Bukti transfer sudah diterima dan sedang dicek admin.', 'Your transfer proof was received and is being checked.'])}</span></div>` : '';
    const ship = ['dikirim', 'diterima'].includes(o.status)
      ? `<div><h3 style="margin-bottom:10px">${o.method === 'pick' ? L(['Siap diambil di Basecamp ReLov', 'Ready for pickup at ReLov Basecamp']) : t('track') + ` · <span class="small muted">${t('resi')} ${esc(o.resi)}</span>`}</h3>
          ${o.method === 'pick' ? '' : trackList(o)}${o.method !== 'pick' && o.resi ? `<button class="btn sm ghost" type="button" data-act="track" data-o="${esc(o.id)}" style="margin-top:10px">${L(['Perbarui status kiriman', 'Refresh tracking'])}</button>` : ''}</div>
        <div class="btnrow"><button class="btn pri" type="button" data-act="confirm" data-o="${esc(o.id)}">${I.check}${t('confirm_recv')}</button><button class="btn" type="button" data-act="complain" data-o="${esc(o.id)}">${t('complain')}</button></div>` : '';
    const done = o.status === 'selesai' && o.items.some(x => x.sp) ? `<a class="btn ghost" href="#koleksi">${I.egg}${L(['Lihat di Koleksi + sertifikat', 'See in Collection + certificate'])}</a>` : '';
    return `<article class="order"><div class="ohead"><div><b>${esc(o.id)}</b><div class="small muted">${fd(o.date)} · ${esc(L(o.courier))}${o.etd ? ' · ' + etdText(o.etd) : ''}${o.payType ? ' · ' + esc(o.payType.replace(/_/g, ' ')) : ''}</div></div>${statusPill(o)}</div>
      ${o.st >= 0 ? `<ol class="stepper" aria-label="${t('status')}">${steps}</ol>` : ''}
      ${items}
      <div class="ohead"><span class="muted">${t('total')} (${t('shipping').toLowerCase()} ${rp(o.ship)}${o.packing ? ' · packing ' + rp(o.packing) : ''})</span><b class="price">${rp(o.total)}</b></div>
      ${pay}${ship}${done}</article>`;
  }).join('')}</div>`);
}

/* ---------- chat ---------- */
const hm = ms => new Date(ms).toLocaleTimeString(S.lang === 'en' ? 'en-GB' : 'id-ID', { hour: '2-digit', minute: '2-digit' });
function msgsHTML() {
  if (!S.chat.length) return `<p class="muted small" style="text-align:center;margin:auto">${L(['Belum ada pesan. Tanyakan apa saja tentang hewan atau pesananmu.', 'No messages yet. Ask anything about an animal or your order.'])}</p>`;
  return S.chat.map(m => {
    const ref = m.ref ? byId(m.ref) : null;
    return `<div class="msg${m.me ? ' me' : ''}">${ref ? `<a class="ref" href="#hewan-${esc(ref.id)}"><span class="mini">${Art.item(ref)}</span><span><b>${esc(L(ref.name))}</b><br><span class="small">${AUCTIONS[ref.id] ? rp(topBid(AUCTIONS[ref.id])) : rp(fp(ref))}</span></span></a>` : ''}${esc(L(m.x))}<time>${hm(m.t)}</time></div>`;
  }).join('');
}
function pChat() {
  const staff = isStaff(S.user);
  if (staff && !need('rooms', loadRooms)) return page(loading());
  if (!staff || S.room) { if (!need('chat:' + (S.room || 'me'), loadChat)) return page(loading()); }
  const roomList = S.rooms.map(r => `<button type="button" class="room${r.room === S.room ? ' on' : ''}" data-act="room" data-v="${esc(r.room)}"><img src="assets/relov-icon.png" alt=""><span><b>${esc(r.name)}${r.unread ? ` <span class="cnt" style="position:static">${r.unread}</span>` : ''}</b><small>${esc(r.last)}</small></span></button>`).join('') || `<p class="small muted" style="padding:14px">${L(['Belum ada chat masuk.', 'No chats yet.'])}</p>`;
  const cur = S.rooms.find(r => r.room === S.room);
  const head = staff ? (cur ? esc(cur.name) : L(['Pilih percakapan', 'Pick a conversation'])) : 'ReLov';
  const ref = S.chatRef && byId(S.chatRef);
  const mobileRooms = staff ? `<select class="inp mroom" data-act-change="room" aria-label="Room"><option value="">${L(['Pilih percakapan', 'Pick a conversation'])}</option>${S.rooms.map(r => `<option value="${esc(r.room)}"${r.room === S.room ? ' selected' : ''}>${esc(r.name)}${r.unread ? ' (' + r.unread + ')' : ''}</option>`).join('')}</select>` : '';
  return page(`${ph(staff ? L(['Inbox chat', 'Chat inbox']) : t('chat_title'))}<div class="chat${staff ? ' staff' : ''}"><div class="rooms">${staff ? roomList : `<div class="room on"><img src="assets/relov-icon.png" alt=""><span><b>ReLov</b><small>${esc(S.set.hours || t('online_hours'))}</small></span></div>`}</div>
    <div class="pane"><div class="ptop"><img src="assets/relov-icon.png" alt="" width="36" height="36"><span style="flex:1"><b>${head}</b><br><span class="small muted">${staff ? '' : esc(S.set.hours || t('online_hours'))}</span></span>${mobileRooms}</div>
    <div class="msgs" id="msgs">${staff && !S.room ? '' : msgsHTML()}</div>
    ${staff && !S.room ? '' : `<form class="compose" data-form="chat">${ref ? `<span class="chip" title="${esc(L(ref.name))}">${esc(ref.code || ref.id)} <button type="button" data-act="unref" aria-label="${t('remove')}" style="border:0;background:none;cursor:pointer">×</button></span>` : ''}<label class="sr" for="cm">${t('chat_ph')}</label><input class="inp" id="cm" autocomplete="off" placeholder="${t('chat_ph')}" maxlength="1000"><button class="btn dark" type="submit" aria-label="${t('send')}">${I.send}</button></form>`}</div></div>`);
}

/* ---------- koleksi ---------- */
const LT = () => ({ weight: t('l_weight'), feed: t('l_feed'), shed: t('l_shed'), note: t('l_note') });
const colArt = c => c.photo ? `<img class="ph" src="${esc(c.photo)}" alt="${esc(c.nick)}" loading="lazy">` : Art.species(c.sp, c.col && c.col.length >= 2 ? c.col : undefined);
async function loadCol() { S.col = await API.post('col.list'); S.incoming = S.col.incoming.length; }
async function loadColCur() { S.colCur = await API.post('col.get', { id: S.arg, depth: S.colDepth }); }
function pCollection() {
  if (!need('col', loadCol)) return page(loading());
  const C = S.col;
  const inc = C.incoming.length ? `<div class="box" style="margin-bottom:18px"><h3>${L(['Permintaan transfer masuk', 'Incoming transfer requests'])}</h3>${C.incoming.map(x => `<div class="ci" style="grid-template-columns:56px minmax(0,1fr) auto"><span class="mini" style="width:56px;height:56px">${Art.species(x.sp)}</span>
      <span><b>${esc(x.nick || x.code)}</b><span class="csp" style="display:block">${esc(x.code)} · ${esc(x.morph)} · ${L(['dari', 'from'])} ${esc(x.from)}</span></span>
      <span class="btnrow" style="gap:6px"><button class="btn sm pri" type="button" data-act="tresp" data-id="${esc(x.id)}" data-v="1">${L(['Terima', 'Accept'])}</button><button class="btn sm ghost" type="button" data-act="tresp" data-id="${esc(x.id)}" data-v="0">${L(['Tolak', 'Decline'])}</button></span></div>`).join('')}</div>` : '';
  const cards = C.items.map(c => `<article class="card"><a class="art" href="#koleksi-${esc(c.id)}" style="aspect-ratio:4/3">${colArt(c)}<span class="tags"><span class="tag${c.src === 'relov' ? ' live' : ''}">${c.src === 'relov' ? t('from_gbp') : t('from_out')}</span>${c.cert ? `<span class="tag">${I.cert}</span>` : ''}</span></a>
      <div class="cbody"><a class="ctitle" href="#koleksi-${esc(c.id)}">${esc(c.nick)}</a><div class="csp">${esc(c.morph)} · ${esc(spLabel(c.sp))} · ${c.sex === 'M' ? '♂' : c.sex === 'F' ? '♀' : '?'}</div>
      <div class="mini-stats"><span>${t('last_weight')}<b>${c.lastW ? c.lastW.v + ' g' : '—'}</b></span><span>${t('last_feed')}<b>${c.lastF ? fd(c.lastF.d) : '—'}</b></span></div></div></article>`).join('');
  return page(`<div class="sh">${ph(t('col_title'), t('col_sub'))}<button class="btn pri" type="button" data-act="coladd">${I.plus}${t('col_add')}</button></div>${inc}
    ${C.items.length ? `<div class="colg">${cards}</div>` : empty(L(['Belum ada hewan. Hewan yang kamu beli di ReLov otomatis masuk setelah pesanan selesai.', 'No animals yet. Animals bought at ReLov appear here once the order is complete.']), `<a class="btn pri" href="#katalog">${t('hero_cta1')}</a>`)}`);
}
function pColDetail(id) {
  const ck = 'col:' + id + ':' + S.colDepth;
  if (LOAD[ck] === 'done' && (!S.colCur || S.colCur.id !== id)) delete LOAD[ck];
  if (!need(ck, loadColCur) || !S.colCur || S.colCur.id !== id) return page(loading());
  const c = S.colCur, lt = LT();
  const ws = c.logs.filter(l => l.t === 'weight').slice().sort((a, b) => a.d.localeCompare(b.d));
  const gain = ws.length > 1 ? ws[ws.length - 1].v - ws[0].v : 0;
  const tr = c.transfer ? `<div class="note">${I.info}<span>${L(['Menunggu persetujuan transfer ke', 'Waiting for transfer approval from'])} <b>${esc(c.transfer.to)}</b>. <button class="btn sm ghost" type="button" data-act="tcancel" data-id="${esc(c.transfer.id)}">${L(['Batalkan', 'Cancel'])}</button></span></div>` : '';
  return page(`<div class="crumb"><a href="#koleksi">${t('col_title')}</a> / <span>${esc(c.nick)}</span></div>
    <div class="cdetail" style="margin-top:14px"><div style="display:grid;gap:14px">
      <div class="pic" style="border-radius:18px;overflow:hidden;border:1px solid var(--line);aspect-ratio:4/3">${colArt(c)}</div>
      <div><h1>${esc(c.nick)}</h1><div class="muted">${esc(c.morph)} · ${esc(spLabel(c.sp))}</div></div>
      <dl class="spec"><dt>${t('code')}</dt><dd>${esc(c.code)}</dd><dt>${t('sex')}</dt><dd>${sexL(c.sex)}</dd><dt>${t('hatch')}</dt><dd>${c.hatch ? fd(c.hatch) + ' · ' + ageM(c.hatch) + ' ' + t('months') : '—'}</dd>
        <dt>${t('parents')}</dt><dd>♂ ${esc(c.sire || '—')} · ♀ ${esc(c.dam || '—')}</dd><dt>${t('origin')}</dt><dd>${c.src === 'relov' ? t('origin_gbp') : t('from_out')}</dd></dl>
      <div class="btnrow">${c.cert ? `<a class="btn pri" href="#sertifikat-${esc(c.cert)}">${I.cert}${t('view_cert')}</a><button class="btn" type="button" data-act="certpdf" data-code="${esc(c.cert)}">${I.upload}PDF</button>` : ''}
        <button class="btn" type="button" data-act="coledit">${L(['Ubah data', 'Edit'])}</button>${c.transfer ? '' : `<button class="btn" type="button" data-act="transfer">${t('transfer')}</button>`}
        ${c.src === 'luar' ? `<button class="btn ghost" type="button" data-act="colarch">${L(['Hapus dari koleksi', 'Remove'])}</button>` : ''}</div>
      ${tr}${c.cert ? '' : `<p class="small muted">${t('no_cert')}</p>`}
    </div>
    <div style="display:grid;gap:16px">
      <div class="box"><div class="sh" style="margin:0"><h3>${t('growth')}</h3>${ws.length > 1 ? `<span class="pill ok">${gain >= 0 ? '+' : ''}${gain} g ${t('since')} ${fd(ws[0].d)}</span>` : ''}</div>${ws.length > 1 ? `<div class="fig" id="wfig"><svg id="wsvg" role="img" aria-label="${t('growth')}"></svg></div>` : `<p class="small muted">${L(['Catat berat minimal 2 kali untuk melihat grafik.', 'Log the weight at least twice to see the chart.'])}</p>`}</div>
      <div class="box"><h3>${t('log_add')}</h3>
        <form class="logform" data-form="log">
          <div class="field"><label for="ld">${t('date')}</label><input class="inp" id="ld" type="date" value="${today()}" max="${today()}" required></div>
          <div class="field"><label for="lty">${t('type')}</label><select class="inp" id="lty">${Object.entries(lt).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
          <div class="field"><label for="lv">${t('value')}</label><input class="inp" id="lv" placeholder="${L(['gram / catatan', 'grams / note'])}" maxlength="300"></div>
          <button class="btn dark" type="submit">${t('save')}</button></form></div>
      <div class="box"><h3>${t('log')} (${c.logs.length})</h3>${c.logs.length ? `<ul class="loglist">${c.logs.map(l => `<li><span class="muted nowrap">${fd(l.d)}</span><span class="ltype ${l.t}">${lt[l.t] || l.t}</span><span>${l.t === 'weight' ? `<b>${esc(l.v)} g</b>${l.n ? ' · ' + esc(l.n) : ''}` : esc(l.n || '—')}</span><button class="ibtn sm" type="button" data-act="logdel" data-id="${esc(l.id)}" aria-label="${t('remove')}">${I.x}</button></li>`).join('')}</ul>` : `<p class="small muted">${L(['Belum ada catatan.', 'No entries yet.'])}</p>`}</div>
    </div></div>
    <div class="box" style="margin-top:16px"><div class="sh" style="margin:0"><h3>${t('pedigree')}</h3><select class="inp" style="width:auto" data-act-change="pdepth" aria-label="${L(['Jumlah generasi', 'Generations'])}">${[3, 4, 5, 6, 8].map(n => `<option value="${n}"${n === S.colDepth ? ' selected' : ''}>${n} ${L(['generasi', 'generations'])}</option>`).join('')}</select></div>${pedTree(c.ped, S.colDepth)}</div>`);
}
function drawWeight(c) {
  const svg = $('#wsvg'), fig = $('#wfig');
  if (!svg || !fig) return;
  const ws = c.logs.filter(l => l.t === 'weight').slice().sort((a, b) => a.d.localeCompare(b.d));
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight;
    if (!W || ws.length < 2) { svg.innerHTML = ''; return; }
    const m = { l: 46, r: 56, t: 14, b: 28 };
    const x0 = pd(ws[0].d).getTime(), x1 = pd(ws[ws.length - 1].d).getTime();
    const max = Math.max(...ws.map(w => +w.v));
    const step = [10, 20, 25, 50, 100, 200, 250, 500].find(s => max / s <= 5) || 1000;
    const top = Math.ceil(max * 1.08 / step) * step;
    const X = d => m.l + (pd(d).getTime() - x0) / (x1 - x0 || 1) * (W - m.l - m.r);
    const Y = v => H - m.b - v / top * (H - m.t - m.b);
    let g = '';
    for (let v = 0; v <= top; v += step) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ECE9E2"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    const every = W < 520 ? 2 : 1;
    let lastM = '';
    ws.forEach((w, i) => { const mk = w.d.slice(0, 7); if ((i % every === 0 || i === ws.length - 1) && mk !== lastM) { lastM = mk; g += `<text x="${X(w.d)}" y="${H - 8}" text-anchor="middle">${pd(w.d).toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'id-ID', { month: 'short' })}</text>`; } });
    const line = ws.map((w, i) => (i ? 'L' : 'M') + X(w.d).toFixed(1) + ' ' + Y(+w.v).toFixed(1)).join('');
    const area = line + `L${X(ws[ws.length - 1].d).toFixed(1)} ${Y(0)}L${X(ws[0].d).toFixed(1)} ${Y(0)}Z`;
    const last = ws[ws.length - 1];
    svg.innerHTML = g + `<path d="${area}" fill="#F6EDD2"/><path d="${line}" fill="none" stroke="#9A7B14" stroke-width="2.5" stroke-linejoin="round"/>` +
      ws.map(w => `<circle cx="${X(w.d)}" cy="${Y(+w.v)}" r="3.5" fill="#fff" stroke="#9A7B14" stroke-width="2"/>`).join('') +
      `<text x="${X(last.d) + 8}" y="${Y(+last.v) + 4}" style="font-weight:800;fill:#17150F">${esc(last.v)} g</text>`;
  };
  roW = new ResizeObserver(draw);
  roW.observe(fig);
}
function colFormModal(c) {
  const edit = !!c, luar = !c || c.src === 'luar';
  const sexO = [['M', t('male')], ['F', t('female')], ['U', t('unsexed')]];
  const fld = (id, label, inner) => `<div class="field"><label for="${id}">${label}</label>${inner}</div>`;
  modal(`<div class="mh"><h2 id="mt">${edit ? L(['Ubah data hewan', 'Edit animal']) : t('col_add')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <form data-form="coladd" class="stack-form">
      ${fld('cn', L(['Nama panggilan', 'Nickname']), `<input class="inp" id="cn" required maxlength="40" value="${esc(c ? c.nick : '')}">`)}
      ${edit ? '' : fld('cs', t('f_species'), `<select class="inp" id="cs">${Object.entries(SPECIES).map(([k, s]) => `<option value="${k}">${esc(L(s.n))}</option>`).join('')}</select>`)}
      ${luar ? fld('cmo', t('morph'), `<input class="inp" id="cmo" maxlength="120" placeholder="Normal" value="${esc(c ? c.morph : '')}">`) : ''}
      ${luar || (c && c.sex === 'U') ? fld('cse', t('sex'), `<select class="inp" id="cse">${sexO.map(([v, l]) => `<option value="${v}"${c && c.sex === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`) : ''}
      ${luar ? fld('cht', t('hatch'), `<input class="inp" id="cht" type="date" max="${today()}" value="${esc(c ? c.hatch : '')}">`) +
        `<div class="two">${fld('csi', L(['Kode induk jantan', 'Sire code']), `<input class="inp" id="csi" maxlength="40" placeholder="${L(['opsional', 'optional'])}" value="${esc(c ? c.sire : '')}">`)}${fld('cda', L(['Kode induk betina', 'Dam code']), `<input class="inp" id="cda" maxlength="40" placeholder="${L(['opsional', 'optional'])}" value="${esc(c ? c.dam : '')}">`)}</div>` : ''}
      ${fld('cph', L(['Foto (opsional)', 'Photo (optional)']), `<input class="inp" id="cph" type="file" accept="image/*">`)}
      <button class="btn dark" type="submit">${t('save')}</button></form>`);
}
function transferModal() {
  modal(`<div class="mh"><h2 id="mt">${t('transfer')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <form data-form="transfer" class="stack-form"><div class="field"><label for="te">${t('transfer_to')}</label><input class="inp" id="te" type="email" required></div>
    <p class="small muted">${t('transfer_note')}</p><button class="btn dark" type="submit">${t('send')}</button></form>`);
}

/* ---------- admin ---------- */
const ADMIN_ACT = {
  verify: ['Terima bayar', 'Accept payment'], reject: ['Tolak', 'Reject'], pack: ['Kemas', 'Pack'],
  ship: ['Kirim', 'Ship'], complete: ['Selesaikan', 'Complete'], cancel: ['Batalkan', 'Cancel'], track: ['Catatan kirim', 'Tracking note']
};
function adminActions(o) {
  const b = (act, cls) => `<button class="btn sm ${cls || 'ghost'}" type="button" data-act="adm" data-v="${act}" data-o="${esc(o.id)}">${L(ADMIN_ACT[act])}</button>`;
  if (o.status === 'verifikasi') return (o.proofUrl ? `<a class="btn sm ghost" href="${esc(o.proofUrl)}" target="_blank" rel="noopener">${L(['Lihat bukti', 'View proof'])}</a>` : '') + b('verify', 'pri') + b('reject');
  if (o.status === 'menunggu_bayar') return b('verify') + b('cancel');
  if (o.status === 'dibayar') return b('pack', 'pri') + b('ship');
  if (o.status === 'dikemas') return b('ship', 'pri');
  if (o.status === 'dikirim') return (o.method !== 'pick' ? b('track') : '') + b('complete');
  if (o.status === 'diterima' || o.status === 'komplain') return b('complete') + (o.status === 'komplain' ? b('cancel') : '');
  return '';
}
const ADM_NAV = [['', 'admin_title', 'grid'], ['pesanan', 'adm_orders', 'truck'], ['katalog', 'adm_catalog', 'egg'], ['induk', 'adm_breeders', 'dna'], ['lelang', 'nav_auction', 'gavel'],
  ['sertifikat', 'adm_certs', 'cert'], ['konten', 'adm_content', 'book'], ['chat', ['Chat', 'Chat'], 'chat'], ['pengguna', ['Pengguna & staf', 'Users & staff'], 'user', 1], ['pengaturan', 'adm_settings', 'gear', 1], ['integrasi', ['Integrasi', 'Integrations'], 'wallet', 1]];
function adminSide(cur) {
  const admin = S.user && S.user.role === 'admin';
  return `<nav class="side" aria-label="Admin">${ADM_NAV.filter(x => admin || !x[3]).map(([r, k, i]) => {
    const href = r === 'chat' ? '#chat' : '#admin' + (r ? '-' + r : '');
    return `<a href="${href}"${r === cur ? ' class="on" aria-current="page"' : ''}>${I[i]}${Array.isArray(k) ? L(k) : t(k)}</a>`;
  }).join('')}</nav>`;
}
const admWrap = (cur, title, sub, body) => page(`<div class="adm">${adminSide(cur)}<div style="display:grid;gap:16px;min-width:0">${ph(title, sub)}${body}</div></div>`);
function ordersTable(list) {
  if (!list.length) return `<p class="muted">${L(['Tidak ada pesanan.', 'No orders.'])}</p>`;
  return `<div class="scroll"><table class="tbl"><thead><tr><th>ID</th><th>${t('buyer')}</th><th>${L(['Barang', 'Items'])}</th><th class="r">${t('total')}</th><th>${t('status')}</th><th>${L(['Aksi', 'Action'])}</th></tr></thead><tbody>${list.map(o => `<tr>
    <td><b>${esc(o.id)}</b><br><span class="small muted">${fd(o.date)} · ${esc(L(o.courier))}${o.pay === 'midtrans' ? ' · Midtrans' : ''}</span></td>
    <td>${o.buyer ? esc(o.buyer.name) + (o.buyer.wa ? `<br><span class="small muted">${esc(o.buyer.wa)}</span>` : '') : '—'}${o.address ? `<br><span class="small muted">${esc(o.address.city)}</span>` : ''}</td>
    <td>${o.items.map(x => esc(L(x.name)) + (x.qty > 1 ? ' ×' + x.qty : '')).join('<br>')}</td>
    <td class="r">${rp(o.total)}</td><td>${statusPill(o)}${o.resi ? `<br><span class="small muted">${t('resi')} ${esc(o.resi)}</span>` : ''}${o.weather ? `<br><span class="small muted">${I.sun} ${esc(o.weather)}</span>` : ''}</td>
    <td><div class="btnrow" style="gap:6px">${adminActions(o)}</div></td></tr>`).join('')}</tbody></table></div>`;
}

/* CRUD generik: definisi tabel + form per data */
const SEX_O = () => [['M', t('male')], ['F', t('female')], ['U', t('unsexed')]];
const SP_O = blank => (blank ? [['', L(['Umum', 'General'])]] : []).concat(Object.entries(SPECIES).map(([k, s]) => [k, L(s.n)]));
const KIND_O = [['frozen', 'Frozen feeder'], ['insect', L(['Serangga hidup', 'Live insects'])], ['thermo', 'Thermostat'], ['mat', 'Heat mat'], ['rack', L(['Rak', 'Rack'])], ['hide', 'Hide'], ['substrate', L(['Substrat', 'Substrate'])]];
const thumbOf = r => r.photoUrls && r.photoUrls[0] ? `<img class="ph" src="${esc(r.photoUrls[0])}" alt="">` : r.type === 'hewan' ? Art.species(r.sp) : Art.item({ kind: r.kind || 'hide', id: r.id });
const stPill = (s, okv) => `<span class="pill ${s === okv ? 'ok' : s === 'terjual' || s === 'selesai' ? 'go' : s === 'berjalan' ? 'wait' : ''}">${esc(s)}</span>`;
const ENT = {
  katalog: {
    title: () => t('adm_catalog'), list: 'admin.listings', save: 'admin.listing.save', boot: true,
    blank: () => ({ type: 'hewan', sp: Object.keys(SPECIES)[0], sex: 'U', status: 'aktif', mode: 'jual', photos: [], photoUrls: [] }),
    search: r => [r.name_id, r.name_en, r.code, r.id, r.genes].join(' '),
    filters: () => [['', t('f_all')], ['hewan', t('tab_animals')], ['perlengkapan', t('tab_supplies')]], fkey: 'type',
    cols: () => [
      [L(['Barang', 'Item']), r => `<div class="trow"><span class="mini">${thumbOf(r)}</span><span><b>${esc(r.name_id)}</b><br><span class="small muted">${esc(r.code || r.id)} · ${r.type === 'hewan' ? esc(spLabel(r.sp)) + ' · ' + sexL(r.sex) : esc(r.kind) + ' · ' + t('stock') + ' ' + r.stock}</span></span></div>`],
      [L(['Harga', 'Price']), r => rp(r.price) + (r.disc ? ` <span class="tag disc">-${r.disc}%</span>` : ''), 'r'],
      [t('status'), r => stPill(r.status, 'aktif') + (r.auction ? ` <span class="tag live">${t('auction')}</span>` : '')]
    ],
    acts: r => r.type === 'hewan' && !r.auction && ['aktif', 'nonaktif', 'draft'].includes(r.status) ? [['aucnew', L(['Lelangkan', 'Auction'])]] : [],
    fields: r => [
      ['type', L(['Tipe', 'Type']), 'sel', [['hewan', L(['Hewan', 'Animal'])], ['perlengkapan', t('supply')]], { re: 1, lock: !!r.id }],
      ...(r.type === 'hewan' ? [
        ['sp', t('f_species'), 'sel', SP_O()], ['genes', L(['Morph / gen (pisahkan koma)', 'Morph / genes (comma separated)']), 'text', null, { ph: 'Pastel, Clown' }],
        ['sex', t('sex'), 'sel', SEX_O()], ['weight', L(['Berat (gram)', 'Weight (g)']), 'num'], ['hatch', t('hatch'), 'date'],
        ['packing', L(['Biaya packing (kosong = default)', 'Packing fee (blank = default)']), 'num'],
        ['sire', L(['Kode induk jantan', 'Sire code']), 'text', null, { ph: 'RLV-B01', dl: 'dl-m' }], ['dam', L(['Kode induk betina', 'Dam code']), 'text', null, { ph: 'RLV-B02', dl: 'dl-f' }]
      ] : [
        ['kind', L(['Jenis', 'Kind']), 'sel', KIND_O], ['stock', t('stock'), 'num'], ['weight', L(['Berat kirim per item (gram)', 'Shipping weight per item (g)']), 'num', null, { help: L(['Dipakai menghitung ongkir RajaOngkir.', 'Used for RajaOngkir rates.']) }]
      ]),
      ['name_id', L(['Judul (ID)', 'Title (ID)']), 'text', null, { req: 1 }], ['name_en', L(['Judul (EN)', 'Title (EN)']), 'text'],
      ['price', L(['Harga (Rp)', 'Price (Rp)']), 'num', null, { req: 1 }], ['disc', L(['Diskon %', 'Discount %']), 'num'], ['disc_until', L(['Diskon sampai', 'Discount until']), 'date'],
      ['status', t('status'), 'sel', [['aktif', 'aktif'], ['draft', 'draft'], ['nonaktif', 'nonaktif'], ['terjual', 'terjual']]],
      ['desc_id', L(['Deskripsi (ID)', 'Description (ID)']), 'area'], ['desc_en', L(['Deskripsi (EN)', 'Description (EN)']), 'area'],
      ['photos', L(['Foto (maks. 8, foto pertama jadi sampul)', 'Photos (max 8, first is the cover)']), 'photos'],
      ['colors', L(['Warna ilustrasi bila tanpa foto (2 kode hex)', 'Illustration colours without photos (2 hex codes)']), 'text', null, { ph: '#E8C25A,#6B4423' }]
    ]
  },
  induk: {
    title: () => t('adm_breeders'), sub: () => L(['Kode induk dipakai di kolom induk hewan & koleksi. Silsilah terbentuk otomatis sampai 8 generasi.', 'Breeder codes are referenced by animals and collections. Lineage builds itself up to 8 generations.']),
    list: 'admin.breeders', save: 'admin.breeder.save', del: 'admin.breeder.delete',
    blank: () => ({ sp: Object.keys(SPECIES)[0], sex: 'M', status: 'aktif' }), search: r => [r.code, r.name, r.genes].join(' '),
    filters: () => [['', t('f_all')], ...SP_O()], fkey: 'sp',
    cols: () => [[L(['Kode', 'Code']), r => `<b>${esc(r.code)}</b><br><span class="small muted">${esc(r.name)}</span>`], [t('morph'), r => esc(r.genes) + '<br><span class="small muted">' + esc(spLabel(r.sp)) + ' · ' + sexL(r.sex) + '</span>'],
      [t('parents'), r => `♂ ${esc(r.sire || '—')}<br>♀ ${esc(r.dam || '—')}`], [t('status'), r => stPill(r.status, 'aktif')]],
    acts: r => [['pedv', L(['Silsilah', 'Lineage'])]],
    fields: r => [['code', L(['Kode induk', 'Breeder code']), 'text', null, { req: 1, ph: 'RLV-B30' }], ['name', L(['Nama', 'Name']), 'text'], ['sp', t('f_species'), 'sel', SP_O()],
      ['genes', t('morph'), 'text', null, { ph: 'Pastel het Clown' }], ['sex', t('sex'), 'sel', SEX_O()], ['hatch', t('hatch'), 'date'],
      ['sire', L(['Kode induk jantan', 'Sire code']), 'text', null, { dl: 'dl-m' }], ['dam', L(['Kode induk betina', 'Dam code']), 'text', null, { dl: 'dl-f' }],
      ['status', t('status'), 'sel', [['aktif', L(['aktif', 'active'])], ['pensiun', L(['pensiun', 'retired'])]]]]
  },
  morph: {
    title: () => 'Morph', list: 'admin.morphs', save: 'admin.morph.save', del: 'admin.morph.delete', boot: true,
    blank: () => ({ sp: Object.keys(SPECIES)[0], type: 'rec' }), search: r => [r.name, r.alias].join(' '),
    filters: () => [['', t('f_all')], ...SP_O()], fkey: 'sp',
    cols: () => [['Morph', r => `<b>${esc(r.name)}</b><br><span class="small muted">${esc(spLabel(r.sp))}</span>`], [L(['Pewarisan', 'Inheritance']), r => `<span class="mtype ${r.type}">${typeL(r.type)}</span>`], [L(['Deskripsi', 'Description']), r => `<span class="small">${esc(String(r.desc_id).slice(0, 90))}</span>`]],
    fields: r => [['sp', t('f_species'), 'sel', SP_O()], ['name', L(['Nama morph', 'Morph name']), 'text', null, { req: 1 }], ['type', L(['Pewarisan', 'Inheritance']), 'sel', [['rec', typeL('rec')], ['codom', typeL('codom')], ['dom', typeL('dom')], ['poly', typeL('poly')]]],
      ['alias', 'Alias', 'text'], ['colors', L(['Warna ilustrasi (2 hex)', 'Illustration colours (2 hex)']), 'text', null, { ph: '#E3C15A,#5E3E1E' }], ['health', L(['Catatan kesehatan', 'Health note']), 'text'],
      ['desc_id', L(['Deskripsi (ID)', 'Description (ID)']), 'area'], ['desc_en', L(['Deskripsi (EN)', 'Description (EN)']), 'area']]
  },
  artikel: {
    title: () => L(['Artikel panduan', 'Care guides']), list: 'admin.articles', save: 'admin.article.save', del: 'admin.article.delete', boot: true,
    blank: () => ({ status: 'draft', sp: '', cat: 'perawatan' }), search: r => [r.title_id, r.slug].join(' '),
    cols: () => [[L(['Judul', 'Title']), r => `<b>${esc(r.title_id)}</b><br><span class="small muted">/${esc(r.slug)} · ${r.sp ? esc(spLabel(r.sp)) : t('general')}</span>`], [L(['Menit baca', 'Read time']), r => r.min, 'r'], [t('status'), r => stPill(r.status, 'terbit')]],
    fields: r => [['title_id', L(['Judul (ID)', 'Title (ID)']), 'text', null, { req: 1 }], ['title_en', L(['Judul (EN)', 'Title (EN)']), 'text'], ['slug', L(['Slug URL (kosong = otomatis)', 'URL slug (blank = auto)']), 'text'],
      ['sp', t('f_species'), 'sel', SP_O(true)], ['min', L(['Menit baca (kosong = otomatis)', 'Read time (blank = auto)']), 'num'], ['status', t('status'), 'sel', [['draft', 'draft'], ['terbit', L(['terbit', 'published'])]]],
      ['sum_id', L(['Ringkasan (ID)', 'Summary (ID)']), 'text'], ['sum_en', L(['Ringkasan (EN)', 'Summary (EN)']), 'text'],
      ['body_id', L(['Isi (ID)', 'Body (ID)']), 'area', null, { rows: 10, help: L(['Awali setiap bagian dengan "## Judul bagian" di baris sendiri.', 'Start each section with "## Section title" on its own line.']) }], ['body_en', L(['Isi (EN)', 'Body (EN)']), 'area', null, { rows: 10 }]]
  },
  spesies: {
    title: () => t('f_species'), list: 'admin.species', save: 'admin.species.save', boot: true,
    blank: () => ({ cat: 'ular', kind: 'snake', legal: 'bebas' }), search: r => [r.name_id, r.name_en, r.latin].join(' '),
    cols: () => [[t('f_species'), r => `<b>${esc(r.name_id)}</b><br><span class="small muted"><i>${esc(r.latin)}</i> · ${esc(r.id)}</span>`], [L(['Kategori', 'Category']), r => esc(r.cat)], [L(['Status hukum', 'Legal status']), r => `<span class="pill ${r.legal === 'bebas' ? 'ok' : r.legal === 'dilindungi' ? '' : 'wait'}">${esc(r.legal)}</span>`]],
    fields: r => [['name_id', L(['Nama (ID)', 'Name (ID)']), 'text', null, { req: 1 }], ['name_en', L(['Nama (EN)', 'Name (EN)']), 'text', null, { lock: !!r.id, help: r.id ? 'ID: ' + esc(r.id) : L(['ID dibuat dari nama EN, tidak bisa diubah.', 'The ID is made from the EN name and cannot change.']) }], ['latin', L(['Nama latin', 'Latin name']), 'text'],
      ['cat', L(['Kategori', 'Category']), 'sel', [['ular', 'Ular'], ['gecko', 'Gecko'], ['kadal', 'Kadal'], ['kura', 'Kura-kura'], ['lainnya', 'Lainnya']]], ['kind', L(['Gambar', 'Drawing']), 'sel', [['snake', 'snake'], ['gecko', 'gecko'], ['lizard', 'lizard'], ['turtle', 'turtle']]],
      ['colors', L(['Warna (2 hex)', 'Colours (2 hex)']), 'text', null, { ph: '#8A5A2B,#2E2117' }], ['legal', L(['Status hukum', 'Legal status']), 'sel', [['bebas', 'bebas'], ['terbatas', 'terbatas'], ['dilindungi', L(['dilindungi (tidak bisa dijual)', 'protected (cannot be sold)'])]]], ['note', L(['Catatan', 'Note']), 'text']]
  },
  lelang: {
    title: () => t('nav_auction'), list: 'admin.auctions', search: r => [r.name, r.listing_id].join(' '),
    filters: () => [['', t('f_all')], ['berjalan', 'berjalan'], ['terjadwal', 'terjadwal'], ['selesai', 'selesai'], ['batal', 'batal']], fkey: 'status',
    top: () => `<button class="btn pri" type="button" data-act="aucnew">${I.plus}${L(['Buat lelang', 'New auction'])}</button>`,
    cols: () => [[L(['Hewan', 'Animal']), r => `<b>${esc(r.name)}</b><br><span class="small muted">${esc(r.listing_id)}</span>`], [L(['Bid', 'Bid']), r => `${rp(r.top || r.start)}<br><span class="small muted">${r.count} bid${r.leader ? ' · ' + esc(r.leader) : ''}</span>`, 'r'],
      [L(['Waktu', 'Time']), r => `<span class="small">${fdt(r.begin)}<br>→ ${fdt(r.end)}</span>`], [t('status'), r => stPill(r.status, 'selesai')]],
    acts: r => ['berjalan', 'terjadwal'].includes(r.status) ? [['auccancel', L(['Batalkan', 'Cancel'])]] : []
  },
  sertifikat: {
    title: () => t('adm_certs'), sub: () => L(['Sertifikat terbit otomatis saat pesanan hewan selesai dan saat transfer kepemilikan diterima.', 'Certificates are issued automatically when an animal order completes and when an ownership transfer is accepted.']),
    list: 'admin.certs', key: 'code', search: r => [r.code, r.animal, r.owner, r.morph].join(' '),
    filters: () => [['', t('f_all')], ['valid', 'valid'], ['dialihkan', 'dialihkan'], ['dicabut', 'dicabut'], ['diganti', 'diganti']], fkey: 'status',
    cols: () => [[L(['Kode', 'Code']), r => `<a href="#sertifikat-${esc(r.code)}"><b>${esc(r.code)}</b></a><br><span class="small muted">${fd(r.issued)}</span>`], [L(['Hewan', 'Animal']), r => `${esc(r.animal)}<br><span class="small muted">${esc(r.morph)}</span>`], [t('owner'), r => esc(r.owner)], [t('status'), r => stPill(r.status, 'valid')]],
    acts: r => (r.pdf ? [['pdfopen', 'PDF']] : []).concat(S.user.role === 'admin' ? (r.status === 'valid' ? [['crevoke', L(['Cabut', 'Revoke'])], ['creissue', L(['Terbitkan ulang', 'Reissue'])]] : r.status === 'dicabut' ? [['creissue', L(['Terbitkan ulang', 'Reissue'])]] : []) : [])
  },
  pengguna: {
    title: () => L(['Pengguna & staf', 'Users & staff']), list: 'admin.users', search: r => [r.name, r.email, r.wa].join(' '),
    filters: () => [['', t('f_all')], ['buyer', L(['pembeli', 'buyer'])], ['staff', 'staff'], ['admin', 'admin']], fkey: 'role',
    top: () => `<button class="btn pri" type="button" data-act="usernew">${I.plus}${L(['Tambah staf', 'Add staff'])}</button>`,
    cols: () => [[L(['Nama', 'Name']), r => `<b>${esc(r.name)}</b><br><span class="small muted">${esc(r.email)}${r.wa ? ' · ' + esc(r.wa) : ''}</span>`], [L(['Daftar', 'Joined']), r => fd(r.created)],
      [L(['Peran', 'Role']), r => r.id === S.user.id ? esc(r.role) : `<select class="inp sm" data-act-change="urole" data-id="${esc(r.id)}">${['buyer', 'staff', 'admin'].map(v => `<option${v === r.role ? ' selected' : ''}>${v}</option>`).join('')}</select>`], [t('status'), r => stPill(r.status, 'aktif')]],
    acts: r => r.id === S.user.id ? [] : [['ustatus', r.status === 'aktif' ? L(['Nonaktifkan', 'Deactivate']) : L(['Aktifkan', 'Activate'])]]
  }
};
async function admLoad(key) { S.adm[key] = await API.post(ENT[key].list); }
function admTable(key) {
  const E = ENT[key], kf = E.key || 'id';
  const q = (S.admQ[key] || '').toLowerCase(), f = S.admF[key] || '';
  let list = S.adm[key] || [];
  if (q) list = list.filter(r => E.search(r).toLowerCase().includes(q));
  if (E.fkey && f) list = list.filter(r => String(r[E.fkey]) === f);
  const cols = E.cols();
  return `<div class="scroll"><table class="tbl"><thead><tr>${cols.map(c => `<th${c[2] ? ' class="r"' : ''}>${c[0]}</th>`).join('')}<th>${L(['Aksi', 'Action'])}</th></tr></thead><tbody>${list.slice(0, 300).map(r => `<tr>${cols.map(c => `<td${c[2] ? ' class="r"' : ''}>${c[1](r)}</td>`).join('')}
    <td><div class="btnrow" style="gap:6px">${E.save ? `<button class="btn sm ghost" type="button" data-act="admedit" data-e="${key}" data-id="${esc(r[kf])}">${t('change')}</button>` : ''}${(E.acts ? E.acts(r) : []).map(([a, l]) => `<button class="btn sm ghost" type="button" data-act="${a}" data-e="${key}" data-id="${esc(r[kf])}">${l}</button>`).join('')}${E.del && S.user.role === 'admin' ? `<button class="btn sm ghost" type="button" data-act="admdel" data-e="${key}" data-id="${esc(r[kf])}">${t('remove')}</button>` : ''}</div></td></tr>`).join('') || `<tr><td colspan="${cols.length + 1}" class="muted">${t('empty_res')}</td></tr>`}</tbody></table></div>
    ${list.length > 300 ? `<p class="small muted">${L(['Menampilkan 300 pertama. Persempit dengan pencarian.', 'Showing the first 300. Narrow it with search.'])}</p>` : ''}`;
}
function admCrud(key) {
  const E = ENT[key];
  if (!need('adm:' + key, () => admLoad(key))) return loading();
  const f = S.admF[key] || '';
  return `<div class="toolbar"><div class="field" style="flex:1 1 220px"><label for="aq-${key}">${L(['Cari', 'Search'])}</label><input class="inp" id="aq-${key}" type="search" data-admq="${key}" value="${esc(S.admQ[key] || '')}"></div>
      ${E.save ? `<button class="btn pri" type="button" data-act="admnew" data-e="${key}">${I.plus}${L(['Tambah', 'Add'])}</button>` : ''}${E.top ? E.top() : ''}</div>
    ${E.filters ? `<div class="chiprow">${E.filters().map(([v, l]) => `<button class="fchip" type="button" data-act="admf" data-e="${key}" data-v="${esc(v)}" aria-pressed="${f === v}">${esc(l)}</button>`).join('')}</div>` : ''}
    <div class="box" id="admres-${key}">${admTable(key)}</div>`;
}
/* form modal generik */
const dtLocal = ms => { const d = new Date(+ms); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
function fieldHTML([k, label, type, opts, x], rec) {
  x = x || {};
  const v = rec[k] == null ? '' : rec[k], id = 'af-' + k;
  const at = `id="${id}" data-fk="${k}" data-ft="${type}"${x.req ? ' required' : ''}${x.lock ? ' disabled' : ''}${x.re ? ' data-re="1"' : ''}`;
  let inp;
  if (type === 'sel') inp = `<select class="inp" ${at}>${opts.map(([ov, ol]) => `<option value="${esc(ov)}"${String(ov) === String(v) ? ' selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
  else if (type === 'area') inp = `<textarea class="inp" ${at} rows="${x.rows || 4}">${esc(v)}</textarea>`;
  else if (type === 'photos') {
    const urls = rec.photoUrls || [];
    inp = `<div class="phs">${urls.map((u, i) => `<span class="phi"><img src="${esc(u)}" alt=""><button type="button" class="ibtn" data-act="phdel" data-i="${i}" aria-label="${t('remove')}">${I.x}</button></span>`).join('')}${urls.length < 8 ? `<label class="phadd">${I.upload}<span>${L(['Tambah foto', 'Add photo'])}</span><input type="file" accept="image/*" multiple data-phup="1" hidden></label>` : ''}</div>`;
  } else if (type === 'dt') inp = `<input class="inp" type="datetime-local" ${at} value="${v ? dtLocal(v) : ''}">`;
  else inp = `<input class="inp" type="${type === 'num' ? 'number' : type === 'date' ? 'date' : 'text'}" ${at} value="${esc(v)}"${x.ph ? ` placeholder="${esc(x.ph)}"` : ''}${type === 'num' ? ' step="any"' : ''}${x.dl ? ` list="${x.dl}"` : ''}>`;
  return `<div class="field${type === 'area' || type === 'photos' ? ' full' : ''}"><label for="${id}">${label}</label>${inp}${x.help ? `<span class="small muted">${x.help}</span>` : ''}</div>`;
}
function breederLists() {
  const b = S.adm.induk || [];
  return `<datalist id="dl-m">${b.filter(x => x.sex === 'M').map(x => `<option value="${esc(x.code)}">${esc(x.genes)}</option>`).join('')}</datalist><datalist id="dl-f">${b.filter(x => x.sex === 'F').map(x => `<option value="${esc(x.code)}">${esc(x.genes)}</option>`).join('')}</datalist>`;
}
function drawForm() {
  const { key, rec } = S.form, E = ENT[key];
  modal(`<div class="mh"><h2 id="mt">${rec.id ? t('change') : L(['Tambah', 'Add'])} · ${E.title()}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <form data-form="adm" class="stack-form admform">${E.fields(rec).map(fl => fieldHTML(fl, rec)).join('')}${breederLists()}<button class="btn dark" type="submit">${t('save')}</button></form>`, true);
}
function readForm() {
  const rec = S.form.rec;
  $$('[data-fk]', $('#modal')).forEach(el => {
    if (el.disabled) return;
    let v = el.value;
    if (el.dataset.ft === 'num') v = v === '' ? '' : Number(v);
    if (el.dataset.ft === 'dt') v = v ? new Date(v).getTime() : '';
    rec[el.dataset.fk] = v;
  });
  return rec;
}
function admForm(key, rec) {
  S.form = { key, rec: JSON.parse(JSON.stringify(rec)) };
  if ((key === 'katalog' || key === 'induk') && !S.adm.induk) admLoad('induk').then(() => { if (S.form && $('#modal').innerHTML) { readForm(); drawForm(); } }).catch(() => { });
  drawForm();
}
function aucModal(listingId) {
  const opts = listingId ? [] : LISTINGS.filter(x => !AUCTIONS[x.id]);
  const now = Date.now(), H = 3600e3;
  modal(`<div class="mh"><h2 id="mt">${L(['Buat lelang', 'New auction'])}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    <form data-form="auction" class="stack-form admform">
      <div class="field full"><label for="au1">${L(['Hewan', 'Animal'])}</label>${listingId ? `<input class="inp" id="au1" value="${esc(listingId)}" disabled>` : `<select class="inp" id="au1" required>${opts.map(x => `<option value="${esc(x.id)}">${esc(x.code || x.id)} · ${esc(L(x.name))}</option>`).join('')}</select>`}</div>
      <div class="field"><label for="au2">${t('start_bid')} (Rp)</label><input class="inp" id="au2" type="number" min="1000" required value="${listingId && byId(listingId) ? byId(listingId).price : ''}"></div>
      <div class="field"><label for="au3">${t('bid_step')} (Rp)</label><input class="inp" id="au3" type="number" min="1000" value="50000" required></div>
      <div class="field"><label for="au4">${L(['Mulai', 'Starts'])}</label><input class="inp" id="au4" type="datetime-local" value="${dtLocal(now)}" required></div>
      <div class="field"><label for="au5">${L(['Berakhir', 'Ends'])}</label><input class="inp" id="au5" type="datetime-local" value="${dtLocal(now + 48 * H)}" required></div>
      <p class="small muted full">${L(['Hewan otomatis berpindah ke mode lelang. Bid di menit terakhir memperpanjang waktu sesuai pengaturan anti-sniping.', 'The animal switches to auction mode. Last-minute bids extend the end time per the anti-sniping setting.'])}</p>
      <button class="btn dark" type="submit" data-l="${esc(listingId || '')}">${t('save')}</button></form>`, true);
}

/* integrasi */
async function loadInteg() { S.integ = await API.post('admin.integrations'); }
function integPage() {
  if (!need('integ', loadInteg)) return loading();
  const g = S.integ, k = g.keys, st = g.settings;
  const on = v => `<span class="pill ${v ? 'ok' : ''}">${v ? L(['aktif', 'active']) : L(['belum aktif', 'not active'])}</span>`;
  const key = (id, label, help, type) => `<div class="field"><label for="ik-${id}">${label}</label><input class="inp" id="ik-${id}" data-ik="${id}" type="${type || 'password'}" autocomplete="off" placeholder="${esc(k[id] || L(['belum diisi', 'not set']))}">${help ? `<span class="small muted">${help}</span>` : ''}</div>`;
  const set = (id, label, val, help) => `<div class="field"><label for="is-${id}">${label}</label><input class="inp" id="is-${id}" data-ik="${id}" value="${esc(val)}">${help ? `<span class="small muted">${help}</span>` : ''}</div>`;
  const test = v => `<button class="btn sm ghost" type="button" data-act="itest" data-v="${v}">${L(['Tes koneksi', 'Test connection'])}</button>`;
  const keep = L(['Kosongkan = tidak diubah. Isi tanda - untuk menghapus.', 'Leave blank = unchanged. Enter - to remove.']);
  return `<form class="stack-form" data-form="integ" style="gap:16px">
    <div class="box stack-form"><div class="sh" style="margin:0"><h3>Midtrans ${on(g.active.midtrans)}</h3>${test('midtrans')}</div>
      <p class="small muted">${L(['Selama Server Key dan Client Key kosong, checkout memakai transfer manual + upload bukti (Tahap A). Begitu diisi, pembeli langsung bayar lewat VA, QRIS, e-wallet, atau kartu.', 'While the Server Key and Client Key are empty, checkout uses manual transfer + proof upload (Stage A). Once set, buyers pay by VA, QRIS, e-wallet or card.'])}</p>
      <div class="admform">${key('MIDTRANS_SERVER_KEY', 'Server Key', keep)}${key('MIDTRANS_CLIENT_KEY', 'Client Key', '', 'text')}
      <div class="field"><label for="ik-MP">${L(['Mode', 'Mode'])}</label><select class="inp" id="ik-MP" data-ik="MIDTRANS_PRODUCTION"><option value="false"${k.MIDTRANS_PRODUCTION !== 'true' ? ' selected' : ''}>Sandbox (uji coba)</option><option value="true"${k.MIDTRANS_PRODUCTION === 'true' ? ' selected' : ''}>Production</option></select></div>
      <div class="field"><label for="ik-nu">Notification URL</label><input class="inp" id="ik-nu" readonly value="${esc(g.notifyUrl)}"><span class="small muted">${L(['Salin ke dashboard Midtrans → Settings → Payment → Notification URL.', 'Copy into Midtrans dashboard → Settings → Payment → Notification URL.'])}</span></div></div></div>
    <div class="box stack-form"><div class="sh" style="margin:0"><h3>RajaOngkir (Komerce) ${on(g.active.rajaongkir)}</h3>${test('rajaongkir')}</div>
      <p class="small muted">${L(['Menghitung ongkir kurir paket (perlengkapan) dan melacak resi otomatis. Hewan hidup tetap memakai tarif kurir hewan di Pengaturan.', 'Calculates parcel courier rates (supplies) and tracks waybills. Live animals still use the courier rate in Settings.'])}</p>
      <div class="admform">${key('RAJAONGKIR_KEY', 'API key', keep)}${set('kurir_rajaongkir', L(['Kurir (pisahkan :)', 'Couriers (separate with :)']), st.kurir_rajaongkir || 'jne:sicepat:jnt:anteraja:pos')}
      <div class="field full"><label for="orq">${L(['Lokasi asal (Basecamp)', 'Origin (Basecamp)'])}</label><input class="inp" id="orq" autocomplete="off" placeholder="${L(['Ketik kecamatan, mis. Coblong', 'Type a district, e.g. Coblong'])}" value="${esc(st.rajaongkir_origin_label || '')}"><div class="sug" id="orres"></div>
        <input type="hidden" data-ik="rajaongkir_origin_id" id="orid" value="${esc(st.rajaongkir_origin_id || '')}"><input type="hidden" data-ik="rajaongkir_origin_label" id="orlb" value="${esc(st.rajaongkir_origin_label || '')}">
        <span class="small muted">${st.rajaongkir_origin_id ? 'ID ' + esc(st.rajaongkir_origin_id) : L(['Isi API key & simpan dulu, lalu cari lokasi asal.', 'Save the API key first, then search the origin.'])}</span></div></div></div>
    <div class="box stack-form"><div class="sh" style="margin:0"><h3>WhatsApp · Fonnte ${on(g.active.fonnte)}</h3>${test('fonnte')}</div>
      <p class="small muted">${L(['Notifikasi pesanan, pembayaran, pengiriman, dan lelang ke WhatsApp pembeli. Tes dikirim ke nomor wa_admin di Pengaturan.', 'Order, payment, shipping and auction notifications to the buyer\'s WhatsApp. The test goes to wa_admin in Settings.'])}</p>
      <div class="admform">${key('FONNTE_TOKEN', 'Token', keep)}<div class="field"><label for="is-nw">${L(['Kirim WhatsApp', 'Send WhatsApp'])}</label><select class="inp" id="is-nw" data-ik="notif_wa"><option value="ya"${st.notif_wa !== 'tidak' ? ' selected' : ''}>ya</option><option value="tidak"${st.notif_wa === 'tidak' ? ' selected' : ''}>tidak</option></select></div></div></div>
    <div class="box stack-form"><div class="sh" style="margin:0"><h3>${L(['Cek cuaca (Open-Meteo)', 'Weather check (Open-Meteo)'])} ${on(g.active.weather)}</h3>${test('weather')}</div>
      <p class="small muted">${L(['Isi "free" untuk tier gratis (hanya untuk pemakaian non-komersial) atau API key langganan Open-Meteo untuk toko. Kosong = cek cuaca mati.', 'Enter "free" for the free tier (non-commercial use only) or a paid Open-Meteo API key for the shop. Empty = weather check off.'])}</p>
      <div class="admform">${key('WEATHER_KEY', 'WEATHER_KEY', keep, 'text')}${set('cuaca_batas_panas', L(['Batas panas (°C)', 'Hot limit (°C)']), st.cuaca_batas_panas || '33')}${set('cuaca_batas_dingin', L(['Batas dingin (°C)', 'Cold limit (°C)']), st.cuaca_batas_dingin || '18')}</div></div>
    <button class="btn dark" type="submit">${t('save')}</button></form>`;
}

function pAdmin(sub) {
  sub = sub || '';
  const admin = S.user.role === 'admin';
  const adminOnly = () => admWrap(sub, t('adm_settings'), '', empty(L(['Hanya admin yang bisa membuka halaman ini.', 'Only admins can open this page.'])));
  if (sub === 'pengaturan') {
    if (!admin) return adminOnly();
    if (!need('settings', loadSettings)) return admWrap(sub, t('adm_settings'), '', loading());
    const pick = ['toko_nama', 'rekening_manual', 'wa_admin', 'instagram', 'alamat_basecamp', 'jam_balas_chat', 'ongkir_kurir_hewan', 'ongkir_reg', 'biaya_packing_default', 'berat_default_gram', 'batas_bayar_jam', 'konfirmasi_terima_jam', 'anti_sniping_menit', 'url_frontend'];
    const rows = pick.map(k => S.settings.find(s => s.key === k)).filter(Boolean);
    return admWrap(sub, t('adm_settings'), L(['Nilai ini dipakai di checkout, halaman Tentang, dan aturan pesanan. Kunci API ada di menu Integrasi.', 'These values drive checkout, the About page and order rules. API keys live under Integrations.']),
      `<form class="box stack-form admform" data-form="settings">${rows.map(s => `<div class="field"><label for="set-${esc(s.key)}">${esc(s.key)}</label><input class="inp" id="set-${esc(s.key)}" data-k="${esc(s.key)}" value="${esc(s.value)}"><span class="small muted">${esc(s.note || '')}</span></div>`).join('')}
      <button class="btn dark" type="submit">${t('save')}</button></form>`);
  }
  if (sub === 'integrasi') return admin ? admWrap(sub, L(['Integrasi', 'Integrations']), L(['Kunci disimpan di Script Properties Apps Script (tidak di spreadsheet) dan ditampilkan tersamar.', 'Keys are stored in Apps Script Script Properties (not the spreadsheet) and shown masked.']), integPage()) : adminOnly();
  if (sub === 'pengguna') return admin ? admWrap(sub, ENT.pengguna.title(), '', admCrud('pengguna')) : adminOnly();
  if (sub === 'konten') {
    const tabs = [['morph', 'Morph'], ['artikel', L(['Artikel', 'Articles'])], ['spesies', t('f_species')]];
    return admWrap(sub, t('adm_content'), '', `<div class="seg" role="group">${tabs.map(([v, l]) => `<button type="button" data-act="admtab" data-v="${v}" aria-pressed="${S.admTab === v}">${l}</button>`).join('')}</div>${admCrud(S.admTab)}`);
  }
  if (ENT[sub]) return admWrap(sub, ENT[sub].title(), ENT[sub].sub ? ENT[sub].sub() : '', admCrud(sub));
  if (sub === 'pesanan') {
    if (!need('aorders', loadAdminOrders)) return admWrap(sub, t('adm_orders'), '', loading());
    const f = S.adminFilter;
    const filters = [['', t('f_all')], ['verifikasi', L(ST_LABEL.verifikasi)], ['menunggu_bayar', L(ST_LABEL.menunggu_bayar)], ['dibayar', L(ST_LABEL.dibayar)], ['dikemas', L(ST_LABEL.dikemas)], ['dikirim', L(ST_LABEL.dikirim)], ['diterima', L(ST_LABEL.diterima)], ['komplain', L(ST_LABEL.komplain)], ['selesai', L(ST_LABEL.selesai)], ['batal', L(ST_LABEL.batal)]];
    const list = S.adminOrders.filter(o => !f || o.status === f);
    return admWrap(sub, t('adm_orders'), '', `<div class="chiprow">${filters.map(([v, l]) => `<button class="fchip" type="button" data-act="afilter" data-v="${v}" aria-pressed="${f === v}">${esc(l)} (${S.adminOrders.filter(o => !v || o.status === v).length})</button>`).join('')}</div>
      <div class="box">${ordersTable(list)}</div>`);
  }
  if (!need('admin', loadAdmin)) return admWrap('', t('admin_title'), '', loading());
  const A = S.admin;
  const max = Math.max(1, ...A.weeks.map(w => w[1]));
  const integ = S.set.midtrans ? '' : `<div class="note">${I.info}<span>${L(['Pembayaran masih transfer manual (Tahap A). Isi kunci Midtrans di menu Integrasi untuk mengaktifkan pembayaran otomatis.', 'Payments are still manual transfers (Stage A). Add the Midtrans keys under Integrations to enable automatic payments.'])}${admin ? ` <a href="#admin-integrasi">${L(['Buka Integrasi', 'Open Integrations'])} →</a>` : ''}</span></div>`;
  return admWrap('', t('admin_title'), '', `${integ}
      <div class="kpis">${A.kpi.map(k => `<div class="kpi"><small>${esc(L(k.k))}</small><span class="v">${esc(k.v)}</span><small>${esc(L(k.c))}</small></div>`).join('')}</div>
      <div class="two"><div class="box"><h3>${t('admin_sales')}</h3><div class="hbars">${A.weeks.map(([w, v]) => `<div class="hb"><span>${esc(L(w))}</span><span class="bar"><i style="width:${(v / max * 100).toFixed(1)}%"></i></span><span>${Number(v).toLocaleString('id-ID')}</span></div>`).join('')}</div></div>
        <div class="box"><h3>${t('admin_todo')}</h3>${A.todo.length ? `<ul class="todo">${A.todo.map(([c, x, k]) => `<li><a href="${k === 'auction' ? '#admin-lelang' : '#admin-pesanan'}"><code>${esc(c)}</code></a><span>${esc(L(x))}</span></li>`).join('')}</ul>` : `<p class="muted small">${L(['Tidak ada yang perlu ditindaklanjuti.', 'Nothing needs action.'])}</p>`}</div></div>
      <div class="box"><div class="sh" style="margin:0"><h3>${t('adm_recent')}</h3><a class="more" href="#admin-pesanan">${t('see_all')} →</a></div><div class="scroll"><table class="tbl"><thead><tr><th>ID</th><th>${t('buyer')}</th><th class="r">${t('total')}</th><th>${t('status')}</th></tr></thead>
        <tbody>${A.recent.map(([id, b, v, st, s]) => `<tr><td><b>${esc(id)}</b></td><td>${esc(b)}</td><td class="r">${rp(v)}</td><td>${statusPill({ st: st, status: s })}</td></tr>`).join('')}</tbody></table></div></div>
      ${API.demo ? `<p class="small muted">${t('sample_data')}</p>` : ''}`);
}

function needLogin(admin) {
  const demoBtn = API.demo ? `<button class="btn pri" type="button" data-act="demo" data-v="${admin ? 'admin' : 'buyer'}">${admin ? t('demo_admin') : t('demo_buyer')}</button>` : '';
  return page(empty(t('need_login') + (admin ? ' (admin)' : ''), `<div class="btnrow" style="justify-content:center">${demoBtn}<a class="btn${API.demo ? '' : ' pri'}" href="#masuk">${t('login')}</a></div>`));
}
const gate = (fn, admin) => () => { if (!S.user || (admin && !isStaff(S.user))) { S.after = curRoute(); return needLogin(admin); } return fn(); };
const loading = () => `<div class="empty">${Art.chameleon()}<p>${t('loading')}</p></div>`;

/* ---------- pemuat data async (dipanggil dari halaman, lalu halaman di-render ulang) ---------- */
let LOAD = {};
function need(key, fn) {
  if (LOAD[key] === 'done') return true;
  if (LOAD[key] !== 'busy') {
    LOAD[key] = 'busy';
    const route = S.route;
    fn().then(() => { LOAD[key] = 'done'; if (S.route === route) render(true); })
      .catch(e => { LOAD[key] = 'err'; apiErr(e); if (S.route === route) $('#app').innerHTML = page(empty(esc(e.message), `<button class="btn pri" type="button" data-act="retry">${L(['Coba lagi', 'Try again'])}</button>`)); });
  }
  return false;
}
async function loadAdmin() { S.admin = await API.post('admin.dashboard'); }
async function loadAdminOrders() { S.adminOrders = await API.post('admin.orders'); }
async function loadSettings() { S.settings = await API.post('admin.settings'); }
async function loadRooms() { S.rooms = await API.post('chat.rooms'); }
async function loadChat() {
  const r = await API.post('chat.messages', S.room ? { room: S.room } : {});
  S.chat = r.messages; S.chatLast = S.chat.length ? S.chat[S.chat.length - 1].t : r.now;
}

/* ---------- chrome ---------- */
const NAV = [['beranda', 'nav_home'], ['katalog', 'nav_catalog'], ['lelang', 'nav_auction'], ['morphpedia', 'nav_morph'], ['kalkulator', 'nav_calc'], ['panduan', 'nav_guide'], ['tentang', 'nav_about'], ['koleksi', 'nav_collection']];
const ROUTE_NAV = { hewan: 'katalog', sertifikat: 'koleksi', pesanan: 'koleksi', chat: 'koleksi', keranjang: '', masuk: '', admin: '', faq: 'tentang', syarat: 'tentang', privasi: 'tentang' };
function chrome() {
  document.documentElement.lang = S.lang;
  const cur = ROUTE_NAV[S.route] !== undefined ? ROUTE_NAV[S.route] : S.route;
  $('#nav').innerHTML = NAV.map(([r, k]) => `<a href="#${r}"${r === cur ? ' class="on" aria-current="page"' : ''}>${t(k)}</a>`).join('') + (isStaff(S.user) ? `<a href="#admin"${S.route === 'admin' ? ' class="on"' : ''}>Admin</a>` : '');
  const tb = [['beranda', I.home, 'nav_home'], ['katalog', I.grid, 'nav_catalog'], ['lelang', I.gavel, 'nav_auction'], ['koleksi', I.egg, 'nav_collection'], [S.user ? 'akun' : 'masuk', I.user, 'nav_account']];
  $('#tabbar').innerHTML = tb.map(([r, i, k]) => r === 'akun' ? `<a href="#${S.route}" data-act="account">${i}${t(k)}</a>` : `<a href="#${r}"${r === cur || (r === 'masuk' && S.route === 'masuk') ? ' class="on"' : ''}>${i}${t(k)}</a>`).join('');
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === S.lang)));
  const n = S.cart.reduce((s, c) => s + c.qty, 0);
  $('#cartbtn').innerHTML = I.cart + (n ? `<span class="cnt">${n}</span>` : '');
  $('#cartbtn').setAttribute('aria-label', t('cart') + ' (' + n + ')');
  $('#favbtn').innerHTML = I.heart + (S.favs.size ? `<span class="cnt">${S.favs.size}</span>` : '');
  $('#favbtn').setAttribute('aria-label', t('favorite'));
  const badge = S.notifN + S.incoming;
  $('#accbtn').innerHTML = S.user ? `<span class="avatar">${esc(S.user.name[0])}</span>${badge ? `<span class="cnt">${badge}</span>` : ''}` : I.user;
  $('#accbtn').setAttribute('aria-label', S.user ? S.user.name + (badge ? ' (' + badge + ')' : '') : t('login'));
  $('#q').placeholder = $('#mq').placeholder = t('search_ph');
  $('#sbtn').innerHTML = $('#msbtn').innerHTML = I.search;
  $('#footer').innerHTML = `<div class="band"><div class="wrap"><div class="fgrid">
    <div style="display:grid;gap:10px;align-content:start"><a class="brand" href="#beranda" aria-label="ReLov">${Art.logo()}</a><p class="small muted">${t('footer_about')}</p><p class="small muted">${t('legal_note')}</p></div>
    <div><h3>${t('f_shop')}</h3><ul><li><a href="#katalog">${t('nav_catalog')}</a></li><li><a href="#lelang">${t('nav_auction')}</a></li><li><a href="#keranjang">${t('cart')}</a></li><li><a href="#pesanan">${t('orders_title')}</a></li></ul></div>
    <div><h3>${t('f_learn')}</h3><ul><li><a href="#morphpedia">Morphpedia</a></li><li><a href="#kalkulator">${t('nav_calc')}</a></li><li><a href="#panduan">${t('nav_guide')}</a></li><li><a href="#sertifikat">${t('cert_title')}</a></li></ul></div>
    <div><h3>${t('f_help')}</h3><ul><li><a href="#tentang">${t('nav_about')}</a></li><li><a href="#chat">Chat</a></li><li><a href="#faq">${t('faq')}</a></li><li><a href="#syarat">${t('terms')}</a></li><li><a href="#privasi">${t('privacy')}</a></li>${isStaff(S.user) ? '<li><a href="#admin">Admin</a></li>' : ''}</ul></div>
    </div><div class="fbot"><span>© ${new Date().getFullYear()} ReLov</span>${API.demo ? `<span>${t('sample_data')}</span>` : ''}</div></div></div>`;
  $('#loader').innerHTML = Art.chameleon() + t('loading');
}

/* ---------- modal & toast ---------- */
let lastFocus = null, tt = 0;
function modal(html, wide) {
  lastFocus = document.activeElement;
  $('#modal').innerHTML = `<div class="modal-bg" data-act="closebg"><div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="mt">${html}</div></div>`;
  fixLinks();
  const f = $('#modal .modal input:not([disabled]):not([type=hidden]), #modal .modal select, #modal .modal textarea') || $('#modal .modal button');
  if (f) f.focus();
}
function closeModal() { $('#modal').innerHTML = ''; S.form = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3200); }
function infoModal(title, body) {
  modal(`<div class="mh"><h2 id="mt">${title}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>${body}`);
}

/* ---------- router ---------- */
let roW = null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function render(keepScroll) {
  const h = curRoute() || 'beranda';
  const i = h.indexOf('-'), base = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1);
  const R = {
    beranda: pHome, katalog: pCatalog, lelang: pAuctions, hewan: () => pDetail(arg), morphpedia: pMorph, kalkulator: pCalc,
    panduan: () => pGuide(arg), tentang: pAbout, sertifikat: () => pCert(arg), masuk: pLogin, keranjang: pCart,
    faq: () => pInfo('faq'), syarat: () => pInfo('syarat'), privasi: () => pInfo('privasi'),
    pesanan: gate(pOrders), chat: gate(pChat), koleksi: arg ? gate(() => pColDetail(arg)) : gate(pCollection), admin: gate(() => pAdmin(arg), true)
  };
  S.route = R[base] ? base : 'beranda';
  S.arg = arg;
  if (roW) { roW.disconnect(); roW = null; }
  $('#app').innerHTML = S.ready ? (R[base] || pHome)() : page(loading());
  chrome();
  fixLinks();
  tick();
  if (S.route === 'koleksi' && arg && S.colCur && S.colCur.id === arg) drawWeight(S.colCur);
  if (S.route === 'chat') { const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight; }
  if (reduce.matches) $$('svg').forEach(s => s.pauseAnimations && s.pauseAnimations());
  if (!keepScroll) window.scrollTo(0, 0);
}
const PATH = (window.RELOV_CONFIG || {}).ROUTER === 'path';
function curRoute() {
  if (!PATH) return decodeURIComponent(location.hash.slice(1));
  const p = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, '');
  const i = p.indexOf('/');
  return i < 0 ? p : p.slice(0, i) + '-' + p.slice(i + 1);
}
const toPath = r => { if (!r || r === 'beranda') return '/'; const i = r.indexOf('-'); return '/' + (i < 0 ? r : r.slice(0, i) + '/' + r.slice(i + 1)); };
function navTo() {
  const ld = $('#loader'); ld.classList.add('on');
  setTimeout(() => { render(); ld.classList.remove('on'); }, 160);
}
function go(r) {
  if (curRoute() === r) { render(); return; }
  if (PATH) { history.pushState(null, '', toPath(r)); navTo(); } else location.hash = r;
}
function fixLinks() {
  if (!PATH) return;
  $$('a[href^="#"]').forEach(a => a.setAttribute('href', toPath(a.getAttribute('href').slice(1))));
}
window.addEventListener('hashchange', navTo);
window.addEventListener('popstate', navTo);

/* ---------- data & sesi ---------- */
function replaceArr(arr, list) { arr.splice(0, arr.length, ...(list || [])); }
function replaceObj(obj, src) { Object.keys(obj).forEach(k => delete obj[k]); Object.assign(obj, src || {}); }
function applyBoot(b) {
  replaceObj(SPECIES, b.species); replaceArr(LISTINGS, b.listings); replaceArr(SUPPLIES, b.supplies);
  replaceObj(AUCTIONS, b.auctions); replaceArr(MORPHS, b.morphs); replaceArr(ARTICLES, b.articles);
  if (b.settings) S.set = Object.assign({}, S.set, b.settings);
  refreshAll();
}
function applyMe(m) {
  S.user = m.user; S.cart = m.cart || []; S.favs = new Set((m.favs || []).map(String));
  S.addresses = m.addresses || []; S.orders = m.orders || []; S.notifN = m.notif || 0; S.incoming = m.incoming || 0;
  save();
}
async function reloadBoot() { try { applyBoot(await API.get('bootstrap')); } catch (e) { /* biarkan data lama */ } }
function clearSession() {
  API.setToken(''); S.user = null; S.orders = []; S.addresses = []; S.chat = []; S.rooms = []; S.room = ''; S.admin = null; S.adminOrders = [];
  S.col = null; S.colCur = null; S.adm = {}; S.integ = null; S.shipOpts = null; S.notifN = 0; S.incoming = 0;
  S.favs = new Set(); S.cart = []; LOAD = {}; save();
}
function apiErr(e) {
  if (e && e.code === 401) { clearSession(); toast(t('need_login')); S.after = curRoute(); go('masuk'); return; }
  toast((e && e.message) || 'Error');
}
async function act(fn) {
  if (S.busy) return;
  S.busy = true; $('#loader').classList.add('on');
  try { return await fn(); } catch (e) { apiErr(e); } finally { S.busy = false; $('#loader').classList.remove('on'); }
}
async function afterLogin(res) {
  API.setToken(res.token); S.user = res.user;
  const local = S.cart.slice();
  try {
    if (local.length) await API.post('cart.merge', { items: local });
    applyMe(await API.post('me.bootstrap'));
  } catch (e) { apiErr(e); }
  LOAD = {}; save(); toast(t('login_ok'));
  const dest = S.after && S.after !== 'masuk' ? S.after : (isStaff(S.user) ? 'admin' : 'beranda');
  S.after = ''; go(dest);
}
/** Perkecil foto (maks. 1280 px, JPEG) sebelum dikirim supaya cepat dan hemat kuota. */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) { reject(new Error(L(['Pilih file gambar (JPG/PNG).', 'Choose an image file (JPG/PNG).']))); return; }
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(L(['Gambar tidak bisa dibaca.', 'Cannot read the image.']))); };
    img.src = url;
  });
}
const putOrder = o => { const i = S.orders.findIndex(x => x.id === o.id); if (i >= 0) S.orders[i] = o; else S.orders.unshift(o); };

/* ---------- keranjang ---------- */
async function addCart(id) {
  const it = byId(id);
  if (!it) return;
  if (AUCTIONS[it.id]) { toast(L(['Hewan ini dijual lewat lelang.', 'This animal is sold by auction.'])); return; }
  if (S.user) { const r = await act(() => API.post('cart.add', { id: it.id })); if (!r) return false; S.cart = r; }
  else { const c = S.cart.find(x => x.id === it.id); if (c) { if (!it.sp) c.qty = Math.min(it.stock || 99, c.qty + 1); } else S.cart.push({ id: it.id, qty: 1 }); }
  save(); chrome(); fixLinks(); toast(t('added_cart'));
  return true;
}
async function setQty(id, qty) {
  if (S.user) { const r = await act(() => API.post('cart.setQty', { id: id, qty: qty })); if (r) S.cart = r; }
  else { const c = S.cart.find(x => x.id === id), it = byId(id); if (c) c.qty = Math.max(1, Math.min(it && it.stock ? it.stock : 99, qty)); }
  save(); render(true);
}
async function rmCart(id) {
  if (S.user) { const r = await act(() => API.post('cart.remove', { id: id })); if (r) S.cart = r; }
  else S.cart = S.cart.filter(x => x.id !== id);
  save(); render(true);
}

/* ---------- polling: chat 5 detik, lelang di halaman detail 10 detik ---------- */
let pollN = 0;
setInterval(async () => {
  pollN++;
  if (!S.ready || document.hidden) return;
  try {
    if (S.route === 'chat' && S.user && (!isStaff(S.user) || S.room) && LOAD['chat:' + (S.room || 'me')] === 'done') {
      const r = await API.post('chat.messages', Object.assign({ since: S.chatLast }, S.room ? { room: S.room } : {}));
      if (r.messages.length) {
        const ids = new Set(S.chat.map(m => m.id));
        r.messages.forEach(m => { if (!ids.has(m.id)) S.chat.push(m); });
        S.chatLast = S.chat[S.chat.length - 1].t;
        const box = $('#msgs'); if (box) { box.innerHTML = msgsHTML(); fixLinks(); box.scrollTop = box.scrollHeight; }
      }
      if (isStaff(S.user) && pollN % 3 === 0) { S.rooms = await API.post('chat.rooms'); }
    }
    if (S.route === 'hewan' && AUCTIONS[S.arg] && pollN % 2 === 0) {
      const a = await API.post('auctions.live', { id: S.arg });
      const box = $('#aucbox');
      if (a && box && document.activeElement !== $('#bidv')) { AUCTIONS[S.arg] = a; box.innerHTML = auctionBox(byId(S.arg), a); tick(); }
    }
  } catch (e) { if (e.code === 401) apiErr(e); }
}, 5000);

/* ---------- pencarian kota (RajaOngkir) ---------- */
let sugT = 0, sugList = [];
function citySearch(inputId, boxId) {
  const q = $('#' + inputId).value.trim();
  clearTimeout(sugT);
  const box = $('#' + boxId);
  if (q.length < 3) { box.innerHTML = ''; return; }
  sugT = setTimeout(async () => {
    try {
      sugList = await API.post('ship.search', { q: q });
      box.innerHTML = sugList.length ? sugList.map((x, i) => `<button type="button" role="option" data-act="sugpick" data-box="${boxId}" data-i="${i}">${esc(x.label)}</button>`).join('') : `<span class="small muted">${t('empty_res')}</span>`;
    } catch (e) { box.innerHTML = `<span class="small muted">${esc(e.message)}</span>`; }
  }, 350);
}

/* ---------- events ---------- */
const orderOf = id => S.orders.find(x => x.id === id);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'lang': S.lang = el.dataset.v; save(); render(true); break;
    case 'retry': LOAD = {}; if (!S.ready) boot(); else render(true); break;
    case 'fav': {
      const n = String(id), on = !S.favs.has(n);
      if (on) S.favs.add(n); else S.favs.delete(n);
      el.setAttribute('aria-pressed', String(on)); save(); chrome(); fixLinks(); toast(on ? t('fav_on') : t('fav_off'));
      if (S.user) API.post('fav.toggle', { id: n }).catch(err => { if (on) S.favs.delete(n); else S.favs.add(n); save(); apiErr(err); });
      break;
    }
    case 'favlist': e.preventDefault(); S.f = { ...FRESH, fav: true }; go('katalog'); break;
    case 'gocat': e.preventDefault(); S.f = { ...FRESH, sp: el.dataset.sp }; go('katalog'); break;
    case 'gomorph': e.preventDefault(); S.mq = el.dataset.q; S.msp = ''; go('morphpedia'); break;
    case 'morphgo': e.preventDefault(); closeModal(); S.f = { ...FRESH, q: el.dataset.q, sp: el.dataset.sp }; go('katalog'); break;
    case 'reset': S.f = { ...FRESH }; render(true); break;
    case 'dtab': $$('[data-act=dtab]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); $('#dtab-a').hidden = el.dataset.v !== 'a'; $('#dtab-s').hidden = el.dataset.v !== 's'; break;
    case 'thumb': $$('[data-act=thumb]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); $('#gmain').innerHTML = el.innerHTML; break;
    case 'bidplus': { const inp = $('#bidv'); inp.value = (+inp.value || 0) + +el.dataset.v; break; }
    case 'addcart': addCart(id); break;
    case 'buynow': addCart(id).then(okk => { if (okk) go('keranjang'); }); break;
    case 'askchat': e.preventDefault(); S.chatRef = id; go('chat'); break;
    case 'unref': S.chatRef = ''; render(true); break;
    case 'ped': act(async () => {
      const p = await API.get('pedigree', { code: el.dataset.code, depth: 5 });
      infoModal(t('pedigree') + ' · ' + esc(el.dataset.code), `<div class="pedwrap">${pedTree(p, 5)}</div><p class="small muted">${L(['Disusun dari catatan induk ReLov. Kode yang tidak tercatat tidak bisa ditelusuri lebih jauh.', 'Built from ReLov parent records. Codes not on record cannot be traced further.'])}</p>`);
      $('#modal .modal').classList.add('wide');
    }); break;
    case 'msp': S.msp = el.dataset.v; $$('[data-act=msp]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); $('#mres').innerHTML = morphGrid(); fixLinks(); break;
    case 'morph': morphModal(+el.dataset.i); break;
    case 'closemodal': closeModal(); break;
    case 'closebg': if (e.target === el) closeModal(); break;
    case 'closego': closeModal(); break;
    case 'addgene': { const w = el.dataset.w, used = S.calc[w].map(x => x.g), g = GENES.find(x => !used.includes(x.k)); if (g) S.calc[w].push({ g: g.k, s: 1 }); render(true); break; }
    case 'rmgene': S.calc[el.dataset.w].splice(+el.dataset.i, 1); render(true); break;
    case 'copyres': {
      const txt = calcRun().map(x => `${(x.p * 100).toFixed(1)}% ${x.n}`).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast(t('copied')), () => toast(txt.split('\n')[0]));
      break;
    }
    case 'authtab': $$('[data-act=authtab]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); $('#f-in').hidden = el.dataset.v !== 'in'; $('#f-up').hidden = el.dataset.v !== 'up'; break;
    case 'forgot': e.preventDefault(); forgotModal(1, ''); break;
    case 'demo': act(async () => afterLogin(await API.post('auth.login', { email: el.dataset.v === 'admin' ? 'admin@contoh.id' : 'rara@contoh.id', password: 'demo123' }))); break;
    case 'account': {
      e.preventDefault();
      if (!S.user) { go('masuk'); break; }
      modal(`<div class="mh"><h2 id="mt">${esc(S.user.name)}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
        <p class="muted small">${esc(S.user.email)}${S.user.wa ? ' · ' + esc(S.user.wa) : ''}</p>
        <div class="acclinks"><a class="btn ghost" href="#pesanan" data-act="closego">${I.truck}${t('orders_title')}</a><a class="btn ghost" href="#koleksi" data-act="closego">${I.egg}${t('col_title')}${S.incoming ? ` <span class="cnt" style="position:static">${S.incoming}</span>` : ''}</a><a class="btn ghost" href="#chat" data-act="closego">${I.chat}Chat</a>
        ${isStaff(S.user) ? `<a class="btn ghost" href="#admin" data-act="closego">${I.gear}Admin</a>` : ''}</div>
        <h3>${L(['Notifikasi', 'Notifications'])}</h3><div id="ntf"><p class="small muted">${t('loading')}</p></div>
        <details><summary>${L(['Ubah profil', 'Edit profile'])}</summary><form data-form="profile" class="stack-form" style="margin-top:10px">
          <div class="field"><label for="pn">${t('name')}</label><input class="inp" id="pn" required maxlength="80" value="${esc(S.user.name)}"></div>
          <div class="field"><label for="pw">${t('wa')}</label><input class="inp" id="pw" type="tel" value="${esc(S.user.wa || '')}"></div>
          <button class="btn" type="submit">${t('save')}</button></form></details>
        <button class="btn dark" type="button" data-act="logout">${t('logout')}</button>`);
      API.post('notif.list').then(list => {
        S.notifN = 0; chrome(); fixLinks();
        const box = $('#ntf'); if (!box) return;
        box.innerHTML = list.length ? `<ul class="ntfl">${list.slice(0, 8).map(n => `<li class="${n.read ? '' : 'new'}"><a href="${route2hash(n.link)}" data-act="closego"><b>${esc(n.title)}</b><span>${esc(n.text)}</span><time>${fdt(n.t)}</time></a></li>`).join('')}</ul>` : `<p class="small muted">${L(['Belum ada notifikasi.', 'No notifications yet.'])}</p>`;
        fixLinks();
      }).catch(() => { const box = $('#ntf'); if (box) box.innerHTML = ''; });
      break;
    }
    case 'logout': API.post('auth.logout').catch(() => { }); clearSession(); closeModal(); go('beranda'); break;
    case 'qty': { const c = S.cart.find(x => x.id === id); if (c) setQty(id, c.qty + +el.dataset.d); break; }
    case 'rmcart': rmCart(id); break;
    case 'addr': addrModal(); break;
    case 'addrfor': addrModal(el.dataset.o); break;
    case 'sugpick': {
      const x = sugList[+el.dataset.i]; if (!x) break;
      if (el.dataset.box === 'adres') { S.addrPick = x; $('#adq').value = x.label; if (x.zip) $('#ad6').value = x.zip; }
      else { $('#orq').value = x.label; $('#orid').value = x.id; $('#orlb').value = x.label; }
      $('#' + el.dataset.box).innerHTML = '';
      break;
    }
    case 'checkout': {
      if (!S.user) { S.after = 'keranjang'; toast(t('need_login')); go('masuk'); break; }
      const addr = mainAddr();
      if (S.ship !== 'pick' && !addr) { addrModal(); break; }
      act(async () => {
        const r = await API.post('checkout', { ship: S.ship, address_id: addr ? addr.id : '' });
        putOrder(r.order); S.cart = []; resetShip(); save();
        await reloadBoot();
        if (r.midtrans) { go('pesanan'); setTimeout(() => paySnap(r.order), 250); }
        else { render(true); orderPlacedModal(r.order, r.bank); }
      });
      break;
    }
    case 'pay': { const o = orderOf(el.dataset.o); if (o) paySnap(o); break; }
    case 'paycheck': payAfter(el.dataset.o, L(['Pembayaran belum diterima. Selesaikan pembayaran lalu cek lagi.', 'Payment not received yet. Finish paying, then check again.'])); break;
    case 'simpay': act(async () => { await API.post('demo.settle', { order_id: el.dataset.o }); closeModal(); }).then(() => payAfter(el.dataset.o, t('pay_ok'))); break;
    case 'simclose': closeModal(); payAfter(el.dataset.o, L(['Jendela pembayaran ditutup. Kamu bisa membayar lagi dari halaman Pesanan.', 'Payment window closed. You can pay again from the Orders page.'])); break;
    case 'setship': {
      const o = el.dataset.o, v = el.dataset.v;
      if (v === 'animal' && !mainAddr()) { addrModal(o); break; }
      act(async () => { putOrder(await API.post('orders.setShip', { order_id: o, ship: v, address_id: (mainAddr() || {}).id || '' })); render(true); });
      break;
    }
    case 'track': act(async () => { putOrder(await API.post('orders.track', { order_id: el.dataset.o })); render(true); }); break;
    case 'confirm': act(async () => { putOrder(await API.post('orders.confirm', { order_id: el.dataset.o })); delete LOAD.col; toast(t('recv_ok')); render(true); }); break;
    case 'complain': modal(`<div class="mh"><h2 id="mt">${t('complain')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
        <form data-form="complain" data-o="${esc(el.dataset.o)}" class="stack-form"><div class="field"><label for="cmp">${L(['Ceritakan masalahnya', 'Describe the problem'])}</label><textarea class="inp" id="cmp" required maxlength="1000"></textarea></div>
        <p class="small muted">${L(['Siapkan video unboxing; admin akan memintanya lewat chat.', 'Have your unboxing video ready; an admin will ask for it in chat.'])}</p><button class="btn dark" type="submit">${t('send')}</button></form>`); break;
    case 'room': S.room = el.dataset.v; S.chat = []; LOAD['chat:' + S.room] = ''; render(true); break;
    /* koleksi */
    case 'coladd': colFormModal(null); break;
    case 'coledit': colFormModal(S.colCur); break;
    case 'transfer': transferModal(); break;
    case 'colarch': if (!confirmAct(el)) break; act(async () => { await API.post('col.update', { id: S.colCur.id, archive: true }); delete LOAD.col; toast(t('saved')); go('koleksi'); }); break;
    case 'tcancel': act(async () => { S.colCur = await API.post('col.transfer.cancel', { transfer_id: id }); render(true); }); break;
    case 'tresp': act(async () => { S.col = await API.post('col.transfer.respond', { transfer_id: id, accept: el.dataset.v === '1' }); S.incoming = S.col.incoming.length; toast(el.dataset.v === '1' ? L(['Hewan masuk ke koleksimu.', 'The animal joined your collection.']) : L(['Transfer ditolak.', 'Transfer declined.'])); render(true); }); break;
    case 'logdel': if (!confirmAct(el)) break; act(async () => { S.colCur = await API.post('col.log.remove', { id: S.colCur.id, log_id: id, depth: S.colDepth }); delete LOAD.col; render(true); }); break;
    case 'certpdf': act(async () => { const r = await API.post('cert.pdf', { code: el.dataset.code }); window.open(r.url, '_blank', 'noopener'); }); break;
    /* admin */
    case 'afilter': S.adminFilter = el.dataset.v; render(true); break;
    case 'admtab': S.admTab = el.dataset.v; render(true); break;
    case 'admf': S.admF[el.dataset.e] = el.dataset.v; render(true); break;
    case 'admnew': admForm(el.dataset.e, ENT[el.dataset.e].blank()); break;
    case 'admedit': { const E = ENT[el.dataset.e], r = (S.adm[el.dataset.e] || []).find(x => String(x[E.key || 'id']) === id); if (r) admForm(el.dataset.e, r); break; }
    case 'admdel': {
      if (!confirmAct(el)) break;
      const k = el.dataset.e;
      act(async () => { S.adm[k] = await API.post(ENT[k].del, { id: id }); if (ENT[k].boot) await reloadBoot(); toast(t('saved')); render(true); });
      break;
    }
    case 'phdel': readForm(); S.form.rec.photos.splice(+el.dataset.i, 1); S.form.rec.photoUrls.splice(+el.dataset.i, 1); drawForm(); break;
    case 'aucnew': aucModal(id || ''); break;
    case 'auccancel': {
      const r = (S.adm.lelang || []).find(x => x.id === id);
      if (r && r.count > 0) { infoModal(L(['Batalkan lelang', 'Cancel auction']), `<form data-form="auccancel" data-id="${esc(id)}" class="stack-form"><div class="field"><label for="acr">${L(['Alasan (dikirim ke penawar)', 'Reason (sent to bidders)'])}</label><input class="inp" id="acr" required maxlength="200"></div><button class="btn dark" type="submit">${L(['Batalkan lelang', 'Cancel auction'])}</button></form>`); break; }
      if (!confirmAct(el)) break;
      act(async () => { S.adm.lelang = await API.post('admin.auction.cancel', { id: id }); await reloadBoot(); render(true); });
      break;
    }
    case 'pedv': act(async () => { const p = await API.get('pedigree', { code: id ? (S.adm.induk.find(x => x.id === id) || {}).code : '', depth: 6 }); infoModal(t('pedigree'), `<div class="pedwrap">${pedTree(p, 6)}</div>`); $('#modal .modal').classList.add('wide'); }); break;
    case 'pdfopen': { const r = (S.adm.sertifikat || []).find(x => x.code === id); if (r && r.pdf) window.open(r.pdf, '_blank', 'noopener'); break; }
    case 'crevoke': case 'creissue': if (!confirmAct(el)) break; act(async () => { S.adm.sertifikat = await API.post('admin.cert.update', { code: id, action: a === 'crevoke' ? 'revoke' : 'reissue' }); S.certCache = {}; Object.keys(LOAD).forEach(k => { if (k.indexOf('cert:') === 0) delete LOAD[k]; }); toast(t('saved')); render(true); }); break;
    case 'usernew': infoModal(L(['Tambah staf', 'Add staff']), `<form data-form="usernew" class="stack-form"><div class="field"><label for="un1">${t('name')}</label><input class="inp" id="un1" required maxlength="80"></div>
        <div class="field"><label for="un2">${t('email')}</label><input class="inp" id="un2" type="email" required></div>
        <div class="field"><label for="un3">${L(['Peran', 'Role'])}</label><select class="inp" id="un3"><option value="staff">staff</option><option value="admin">admin</option></select></div>
        <p class="small muted">${L(['Password awal dibuat acak dan ditampilkan sekali. Minta staf menggantinya lewat "Lupa password".', 'A random first password is shown once. Ask the staff member to change it via "Forgot password".'])}</p><button class="btn dark" type="submit">${t('save')}</button></form>`); break;
    case 'ustatus': { const r = (S.adm.pengguna || []).find(x => x.id === id); if (!r) break; act(async () => { S.adm.pengguna = await API.post('admin.users', { id: id, status: r.status === 'aktif' ? 'nonaktif' : 'aktif' }); render(true); }); break; }
    case 'itest': act(async () => { const r = await API.post('admin.integrations', { test: el.dataset.v }); S.integ = r; infoModal(L(['Hasil tes', 'Test result']), `<div class="note${r.test.ok ? '' : ' warn'}">${r.test.ok ? I.check : I.info}<span>${esc(r.test.msg)}</span></div>`); }); break;
    case 'adm': {
      const o = el.dataset.o, v = el.dataset.v;
      const ord = S.adminOrders.find(x => x.id === o);
      if (v === 'ship' && ord && ord.method !== 'pick') {
        const animal = ord.items.some(x => x.sp);
        modal(`<div class="mh"><h2 id="mt">${L(['Kirim pesanan', 'Ship order'])} ${esc(o)}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
          ${ord.address ? `<p class="small">${addrText(ord.address)}</p>` : ''}
          ${animal && S.set.weather ? `<div id="wxbox"><p class="small muted">${t('weather')}…</p></div>` : ''}
          <form data-form="ship" data-o="${esc(o)}" class="stack-form"><div class="field"><label for="rs1">${t('resi')}</label><input class="inp" id="rs1" required maxlength="40"></div>
          <div class="field"><label for="rs2">${L(['Kode kurir', 'Courier code'])}</label><input class="inp" id="rs2" list="couriers" value="${esc(ord.courierCode || (animal ? 'travel' : 'jne'))}" maxlength="40"><datalist id="couriers">${['jne', 'sicepat', 'jnt', 'anteraja', 'pos', 'tiki', 'ninja', 'lion', 'travel'].map(c => `<option value="${c}">`).join('')}</datalist>
            <span class="small muted">${L(['Kode kurir RajaOngkir (jne, sicepat, jnt…) membuat resi terlacak otomatis. Kurir hewan/travel: isi "travel" lalu tambah catatan perjalanan manual.', 'RajaOngkir courier codes (jne, sicepat, jnt…) make the waybill track itself. Live-animal/travel couriers: enter "travel" and add manual tracking notes.'])}</span></div>
          <button class="btn dark" type="submit">${L(['Tandai dikirim', 'Mark as shipped'])}</button></form>`);
        if (animal && S.set.weather) API.post('ship.weather', { order_id: o }).then(w => {
          const box = $('#wxbox'); if (!box || !w || w.off) return;
          box.innerHTML = `<div class="note${w.ok ? '' : ' warn'}">${I.sun}<span><b>${esc(w.city || '')}:</b> ${w.ok ? L(['aman dikirim', 'safe to ship']) : esc((w.warn || []).join('; '))}<br><span class="small">${(w.days || []).map(d => fd(d.d) + ' ' + Math.round(d.min) + '–' + Math.round(d.max) + '°C').join(' · ')}</span></span></div>`;
        }).catch(() => { });
        break;
      }
      if (v === 'track') {
        modal(`<div class="mh"><h2 id="mt">${L(ADMIN_ACT.track)} ${esc(o)}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
          <form data-form="tnote" data-o="${esc(o)}" class="stack-form"><div class="field"><label for="tn1">${L(['Catatan (tampil ke pembeli + WhatsApp)', 'Note (shown to the buyer + WhatsApp)'])}</label><input class="inp" id="tn1" required maxlength="200" placeholder="${L(['mis. Paket naik travel Bekasi–Bandung pukul 20.00', 'e.g. Parcel on the 8 pm Bekasi–Bandung shuttle'])}"></div>
          <button class="btn dark" type="submit">${t('save')}</button></form>`);
        break;
      }
      if ((v === 'cancel' || v === 'reject') && !confirmAct(el)) break;
      adminUpdate({ order_id: o, action: v });
      break;
    }
  }
});
/** Konfirmasi dua klik (pengganti confirm() yang diblokir di beberapa browser). */
function confirmAct(el) {
  if (el.dataset.sure) return true;
  el.dataset.sure = '1'; const old = el.innerHTML; el.textContent = el.classList.contains('ibtn') ? '?' : L(['Klik lagi untuk yakin', 'Click again to confirm']);
  setTimeout(() => { delete el.dataset.sure; el.innerHTML = old; }, 3000);
  return false;
}
function adminUpdate(data) {
  act(async () => {
    const o = await API.post('admin.order.update', data);
    const i = S.adminOrders.findIndex(x => x.id === o.id);
    if (i >= 0) S.adminOrders[i] = Object.assign({}, S.adminOrders[i], o);
    LOAD.admin = ''; closeModal(); toast(L(ST_LABEL[o.status] || ['OK', 'OK'])); render(true);
  });
}
function forgotModal(step, email) {
  modal(`<div class="mh"><h2 id="mt">${t('forgot')}</h2><button class="ibtn" type="button" data-act="closemodal" aria-label="${t('close')}">${I.x}</button></div>
    ${step === 1 ? `<form data-form="forgot" class="stack-form"><div class="field"><label for="fe">${t('email')}</label><input class="inp" id="fe" type="email" required value="${esc(email)}"></div>
      <button class="btn dark" type="submit">${L(['Kirim kode', 'Send code'])}</button></form>`
    : `<p class="small muted">${L(['Kode 6 digit sudah dikirim ke email (berlaku 30 menit).', 'A 6-digit code was sent to your email (valid 30 minutes).'])}${API.demo ? ' Demo: 123456' : ''}</p>
      <form data-form="reset" data-email="${esc(email)}" class="stack-form"><div class="field"><label for="fc">${L(['Kode', 'Code'])}</label><input class="inp" id="fc" inputmode="numeric" maxlength="6" required></div>
      <div class="field"><label for="fp">${L(['Password baru', 'New password'])}</label><input class="inp" id="fp" type="password" minlength="6" required autocomplete="new-password"></div>
      <button class="btn dark" type="submit">${t('save')}</button></form>`}`);
}
document.addEventListener('click', e => {
  if (!PATH || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href^="/"]');
  if (!a || a.target === '_blank') return;
  e.preventDefault();
  const dest = a.getAttribute('href');
  if (location.pathname === dest) { render(); return; }
  history.pushState(null, '', dest); navTo();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').innerHTML) closeModal(); });
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.f === 'q') { S.f.q = el.value; $('#cres').innerHTML = results(); fixLinks(); tick(); }
  if (el.id === 'mq2') { S.mq = el.value; $('#mres').innerHTML = morphGrid(); fixLinks(); }
  if (el.dataset.admq) { const k = el.dataset.admq; S.admQ[k] = el.value; const box = $('#admres-' + k); if (box) { box.innerHTML = admTable(k); fixLinks(); } }
  if (el.id === 'adq') { S.addrPick = null; citySearch('adq', 'adres'); }
  if (el.id === 'orq') { $('#orid').value = ''; citySearch('orq', 'orres'); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.f && el.dataset.f !== 'q') { S.f[el.dataset.f] = el.value; $('#cres').innerHTML = results(); fixLinks(); tick(); }
  if (el.dataset.calc) {
    const row = S.calc[el.dataset.calc][+el.dataset.i];
    if (el.dataset.k === 'g') { row.g = el.value; row.s = 1; render(true); } else { row.s = +el.value; $('#cres2').innerHTML = calcResults(); }
  }
  if (el.name === 'ship') { S.ship = el.value; render(true); }
  if (el.dataset.actChange === 'room') { S.room = el.value; S.chat = []; LOAD['chat:' + S.room] = ''; render(true); }
  if (el.dataset.actChange === 'pdepth') { S.colDepth = +el.value; render(true); }
  if (el.dataset.actChange === 'urole') act(async () => { S.adm.pengguna = await API.post('admin.users', { id: el.dataset.id, role: el.value }); toast(t('saved')); render(true); });
  if (el.dataset.re && S.form) { readForm(); drawForm(); }
  if (el.dataset.phup && S.form) {
    const files = [...(el.files || [])].slice(0, 8 - (S.form.rec.photoUrls || []).length);
    readForm();
    act(async () => {
      for (const file of files) {
        const data = await compressImage(file);
        const r = await API.post('media.upload', { file: data, mime: 'image/jpeg', name: file.name });
        S.form.rec.photos = (S.form.rec.photos || []).concat(r.id); S.form.rec.photoUrls = (S.form.rec.photoUrls || []).concat(r.url);
      }
    }).then(() => { if (S.form) drawForm(); });
  }
  if (el.dataset.proof) {
    const file = el.files && el.files[0], oid = el.dataset.proof;
    act(async () => {
      const data = await compressImage(file);
      putOrder(await API.post('orders.uploadProof', { order_id: oid, file: data, mime: 'image/jpeg' }));
      toast(L(['Bukti transfer terkirim. Admin akan mengecek.', 'Transfer proof sent. An admin will check it.'])); render(true);
    });
  }
});
document.addEventListener('submit', e => {
  const f = e.target;
  e.preventDefault();
  if (f.id === 'sform' || f.id === 'mform') { S.f = { ...FRESH, q: (f.id === 'sform' ? $('#q') : $('#mq')).value.trim() }; go('katalog'); return; }
  const val = sel => { const x = $(sel); return x ? x.value.trim() : ''; };
  switch (f.dataset.form) {
    case 'bid': {
      if (!S.user) { S.after = curRoute(); toast(t('need_login')); go('masuk'); return; }
      const lid = f.dataset.id, v = Math.round(+$('#bidv').value), a = AUCTIONS[lid];
      if (a && !(v >= minBid(a))) { toast(t('bid_low') + ' ' + rp(minBid(a))); return; }
      act(async () => {
        const r = await API.post('bids.place', { id: lid, amount: v });
        AUCTIONS[lid] = r.auction; toast(r.extended ? t('bid_ext') : t('bid_ok')); render(true);
      });
      return;
    }
    case 'cert': { const c = val('#ccode').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c) delete LOAD['cert:' + c]; go(c ? 'sertifikat-' + c : 'sertifikat'); return; }
    case 'login': act(async () => afterLogin(await API.post('auth.login', { email: val('#le'), password: $('#lp').value }))); return;
    case 'register': act(async () => afterLogin(await API.post('auth.register', { name: val('#rn'), email: val('#re'), wa: val('#rw'), password: $('#rp').value }))); return;
    case 'forgot': { const em = val('#fe'); act(async () => { await API.post('auth.forgot', { email: em }); forgotModal(2, em); }); return; }
    case 'reset': act(async () => { const r = await API.post('auth.reset', { email: f.dataset.email, code: val('#fc'), password: $('#fp').value }); closeModal(); await afterLogin(r); }); return;
    case 'profile': act(async () => { const u = await API.post('profile.update', { name: val('#pn'), wa: val('#pw') }); S.user = Object.assign({}, S.user, u); save(); closeModal(); toast(t('saved')); render(true); }); return;
    case 'addr': {
      const d = { id: f.dataset.id }; $$('[data-k]', f).forEach(x => { d[x.dataset.k] = x.value.trim(); });
      if (S.set.rajaongkir) {
        const p = S.addrPick;
        if (!p) { toast(L(['Pilih kecamatan/kota dari daftar.', 'Pick a district/city from the list.'])); $('#adq').focus(); return; }
        Object.assign(d, { city: p.city, city_id: p.id, district: p.district, province: p.province, zip: d.zip || p.zip });
      }
      const oid = S.afterAddr;
      act(async () => {
        S.addresses = await API.post('address.save', d); resetShip(); closeModal(); toast(t('saved'));
        if (oid) putOrder(await API.post('orders.setShip', { order_id: oid, ship: 'animal', address_id: (mainAddr() || {}).id }));
        render(true);
      });
      return;
    }
    case 'complain': act(async () => { putOrder(await API.post('orders.complain', { order_id: f.dataset.o, text: val('#cmp') })); closeModal(); toast(t('saved')); render(true); }); return;
    case 'ship': adminUpdate({ order_id: f.dataset.o, action: 'ship', resi: val('#rs1'), courier: val('#rs2') }); return;
    case 'tnote': adminUpdate({ order_id: f.dataset.o, action: 'track', note: val('#tn1') }); return;
    case 'settings': {
      const values = {}; $$('[data-k]', f).forEach(x => { values[x.dataset.k] = x.value.trim(); });
      act(async () => { S.settings = await API.post('admin.settings', { values: values }); await reloadBoot(); toast(t('saved')); render(true); });
      return;
    }
    case 'integ': {
      const values = {}; $$('[data-ik]', f).forEach(x => { const v = x.value.trim(); if (v !== '' || x.type === 'hidden' || x.tagName === 'SELECT' || !/^[A-Z_]+$/.test(x.dataset.ik)) values[x.dataset.ik] = v; });
      act(async () => { S.integ = await API.post('admin.integrations', { values: values }); await reloadBoot(); resetShip(); toast(t('saved')); render(true); });
      return;
    }
    case 'adm': {
      const rec = readForm(), k = S.form.key, E = ENT[k];
      act(async () => {
        await API.post(E.save, rec);
        if (E.boot) await reloadBoot();
        delete LOAD['adm:' + k]; closeModal(); toast(t('saved')); render(true);
      });
      return;
    }
    case 'auction': {
      const lid = f.querySelector('[type=submit]').dataset.l || val('#au1');
      act(async () => {
        await API.post('admin.auction.save', { listing_id: lid, start: +val('#au2'), step: +val('#au3'), begin: new Date(val('#au4')).getTime(), end: new Date(val('#au5')).getTime() });
        await reloadBoot(); delete LOAD['adm:lelang']; delete LOAD['adm:katalog']; closeModal(); toast(t('saved')); render(true);
      });
      return;
    }
    case 'auccancel': act(async () => { S.adm.lelang = await API.post('admin.auction.cancel', { id: f.dataset.id, reason: val('#acr') }); await reloadBoot(); closeModal(); render(true); }); return;
    case 'usernew': act(async () => {
      const r = await API.post('admin.user.create', { name: val('#un1'), email: val('#un2'), role: val('#un3') });
      S.adm.pengguna = r.users; render(true);
      infoModal(L(['Akun dibuat', 'Account created']), `<p>${esc(val('#un2') || '')}</p><div class="note">${I.info}<span>${L(['Password awal', 'First password'])}: <code style="font-size:18px">${esc(r.password)}</code><br>${L(['Catat sekarang, tidak ditampilkan lagi.', 'Note it now; it will not be shown again.'])}</span></div>`);
    }); return;
    case 'chat': {
      const inp = $('#cm'), v = inp.value.trim(); if (!v) return;
      const ref = S.chatRef; inp.value = '';
      API.post('chat.send', Object.assign({ text: v, ref: ref }, S.room ? { room: S.room } : {})).then(m => {
        S.chat.push(m); S.chatLast = m.t; S.chatRef = '';
        const box = $('#msgs'); if (box) { box.innerHTML = msgsHTML(); fixLinks(); box.scrollTop = box.scrollHeight; }
        if (ref) render(true);
      }).catch(err => { inp.value = v; apiErr(err); });
      return;
    }
    case 'transfer': act(async () => { S.colCur = await API.post('col.transfer', { id: S.colCur.id, email: val('#te') }); closeModal(); toast(t('transfer_sent')); render(true); }); return;
    case 'coladd': {
      const edit = !!S.colCur && S.route === 'koleksi' && S.arg;
      const file = $('#cph') && $('#cph').files[0];
      const d = { nick: val('#cn') };
      if ($('#cs')) d.sp = $('#cs').value;
      if ($('#cmo')) d.morph = val('#cmo');
      if ($('#cse')) d.sex = $('#cse').value;
      if ($('#cht')) d.hatch = val('#cht');
      if ($('#csi')) { d.sire = val('#csi').toUpperCase(); d.dam = val('#cda').toUpperCase(); }
      act(async () => {
        if (file) d.photo = await compressImage(file);
        if (edit) { d.id = S.colCur.id; d.depth = S.colDepth; S.colCur = await API.post('col.update', d); }
        else { const c = await API.post('col.add', d); delete LOAD.col; closeModal(); toast(t('saved')); go('koleksi-' + c.id); return; }
        delete LOAD.col; closeModal(); toast(t('saved')); render(true);
      });
      return;
    }
    case 'log': {
      const ty = $('#lty').value, v = val('#lv'), d = $('#ld').value || today();
      if (ty === 'weight' && !(parseFloat(v.replace(',', '.')) > 0)) { toast(L(['Isi berat dalam gram.', 'Enter the weight in grams.'])); return; }
      act(async () => { S.colCur = await API.post('col.log.add', { id: S.colCur.id, t: ty, v: ty === 'weight' ? v : '', n: ty === 'weight' ? '' : v, d: d, depth: S.colDepth }); delete LOAD.col; toast(t('saved')); render(true); });
      return;
    }
  }
});

/* ---------- mulai ---------- */
async function boot() {
  S.ready = false;
  render(true);
  try { applyBoot(await API.get('bootstrap')); }
  catch (e) { $('#app').innerHTML = page(empty(esc(e.message), `<button class="btn pri" type="button" data-act="retry">${L(['Coba lagi', 'Try again'])}</button>`)); return; }
  if (API.hasToken()) {
    try { applyMe(await API.post('me.bootstrap')); }
    catch (e) { if (e.code === 401) clearSession(); }
  } else if (S.user) { S.user = null; save(); }
  S.ready = true;
  render(true);
}
setInterval(tick, 1000);
$('#logo').innerHTML = Art.logo();
refreshAll();
boot();
}
