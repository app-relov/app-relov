/* RELOV — ilustrasi & animasi reptil (SVG original, digambar khusus untuk RELOV).
   Di frontend final dipindah ke assets/reptil/*.svg + js/art.js. */
const Art = (() => {
  let uid = 0, seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const INK = '#17150F';

  const frame = (inner, bg = true) => {
    const id = 'ag' + (++uid);
    return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">` +
      (bg ? `<defs><radialGradient id="${id}" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="#FFFDF7"/><stop offset="1" stop-color="#F2E7C9"/></radialGradient></defs><rect width="200" height="200" fill="url(#${id})"/>` : '') +
      `<ellipse cx="100" cy="172" rx="72" ry="9" fill="${INK}" opacity=".08"/>${inner}</svg>`;
  };

  /* Ular melingkar (ball python, hognose, corn snake) */
  const snake = c => {
    const b = 'M38 150C38 188 164 188 164 148C164 110 62 108 62 142C62 168 140 168 140 142C140 122 106 120 99 98';
    return `<path d="${b}" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="27" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${c[0]}" stroke-width="23" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${c[1]}" stroke-width="13" stroke-linecap="round" stroke-dasharray="10 13"/>
      <path d="${b}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3.5" stroke-linecap="round" transform="translate(-2 -6)"/>
      <g transform="translate(97 88) rotate(-104)">
        <path d="M18 0h9m0 0l4-3m-4 3l4 3" stroke="#B8392B" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <ellipse rx="18" ry="12.5" fill="${c[0]}" stroke="${INK}" stroke-opacity=".28" stroke-width="2"/>
        <path d="M-12 0q8-6 18 0q-8 6-18 0z" fill="${c[1]}" opacity=".75"/>
        <circle cx="7" cy="-7" r="2.7" fill="${INK}"/><circle cx="7" cy="7" r="2.7" fill="${INK}"/>
        <circle cx="7.8" cy="-7.8" r=".8" fill="#fff"/><circle cx="7.8" cy="6.2" r=".8" fill="#fff"/></g>`;
  };

  /* Gecko / kadal tampak atas */
  const gecko = (c, lizard, s) => {
    seed = s || 7;
    const bw = lizard ? 30 : 23, bh = lizard ? 44 : 40;
    let spots = '';
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, r = rnd() * 0.8;
      spots += `<circle cx="${(100 + Math.cos(a) * r * (bw - 6)).toFixed(1)}" cy="${(106 + Math.sin(a) * r * (bh - 8)).toFixed(1)}" r="${(2 + rnd() * 2.6).toFixed(1)}" fill="${c[1]}" opacity=".85"/>`;
    }
    for (let i = 0; i < 6; i++) spots += `<circle cx="${(90 + rnd() * 20).toFixed(1)}" cy="${(46 + rnd() * 18).toFixed(1)}" r="${(1.5 + rnd() * 1.5).toFixed(1)}" fill="${c[1]}" opacity=".8"/>`;
    const leg = (x1, y1, x2, y2, x3, y3) => `<path d="M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}" fill="none" stroke="${c[0]}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x3}" cy="${y3}" r="2.6" fill="${c[0]}"/><circle cx="${x3 + (x3 > 100 ? 5 : -5)}" cy="${y3 - 3}" r="2.2" fill="${c[0]}"/><circle cx="${x3 + (x3 > 100 ? 3 : -3)}" cy="${y3 + 4}" r="2.2" fill="${c[0]}"/>`;
    const spikes = lizard ? [0, 1, 2, 3, 4].map(i => `<path d="M${100 - bw + 2} ${86 + i * 9}l-7 3l7 3zM${100 + bw - 2} ${86 + i * 9}l7 3l-7 3z" fill="${c[1]}"/>`).join('') : '';
    return `<path d="M100 140C100 172 128 186 150 170C160 162 156 150 146 154" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="${lizard ? 15 : 19}" stroke-linecap="round"/>
      <path d="M100 140C100 172 128 186 150 170C160 162 156 150 146 154" fill="none" stroke="${c[0]}" stroke-width="${lizard ? 12 : 16}" stroke-linecap="round"/>
      <path d="M102 150C104 170 124 180 142 172" fill="none" stroke="${c[1]}" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 7"/>
      ${leg(84, 84, 62, 74, 52, 60)}${leg(116, 84, 138, 74, 148, 60)}${leg(84, 128, 60, 136, 50, 150)}${leg(116, 128, 140, 136, 150, 150)}
      ${spikes}
      <ellipse cx="100" cy="106" rx="${bw}" ry="${bh}" fill="${c[0]}" stroke="${INK}" stroke-opacity=".22" stroke-width="2"/>
      <ellipse cx="100" cy="56" rx="${lizard ? 22 : 19}" ry="${lizard ? 20 : 21}" fill="${c[0]}" stroke="${INK}" stroke-opacity=".22" stroke-width="2"/>
      ${spots}
      <ellipse cx="94" cy="96" rx="${bw * 0.4}" ry="${bh * 0.55}" fill="#fff" opacity=".18"/>
      <circle cx="86" cy="50" r="5.5" fill="${INK}"/><circle cx="114" cy="50" r="5.5" fill="${INK}"/>
      <circle cx="87.5" cy="48.5" r="1.6" fill="#fff"/><circle cx="115.5" cy="48.5" r="1.6" fill="#fff"/>`;
  };

  const supply = k => {
    const G = '#C9A227', S = '#9A7B14';
    const m = {
      frozen: `<rect x="56" y="44" width="88" height="118" rx="12" fill="#E6EEF2" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>
        <rect x="56" y="44" width="88" height="22" rx="10" fill="${INK}"/><rect x="66" y="80" width="68" height="34" rx="6" fill="${G}"/>
        <ellipse cx="94" cy="134" rx="16" ry="9" fill="#E9B8AA"/><circle cx="110" cy="130" r="6" fill="#E9B8AA"/><path d="M78 136q-10 4-14-4" stroke="#E9B8AA" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M100 86v22M90 92l20 10M110 92l-20 10" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
      insect: `<rect x="48" y="58" width="104" height="92" rx="10" fill="#fff" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>
        <path d="M58 70h84" stroke="${G}" stroke-width="5"/>
        <g transform="translate(100 112)"><ellipse rx="26" ry="11" fill="#6B4A2B"/><circle cx="26" cy="-3" r="8" fill="#5A3C22"/>
        <path d="M30 -9q14-18 26-14M28 -8q8-20 22-20M-6 8l-12 16M8 8l-6 18M-18 -6l-22-12l-8 22" stroke="#5A3C22" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`,
      thermo: `<rect x="52" y="54" width="96" height="104" rx="12" fill="${INK}"/><rect x="64" y="68" width="72" height="34" rx="5" fill="#2B2720"/>
        <text x="100" y="93" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="20" fill="#F5B800">31.5°</text>
        <circle cx="80" cy="128" r="9" fill="${G}"/><circle cx="120" cy="128" r="9" fill="#5E5A52"/><path d="M100 158v12q0 8 10 8h30" stroke="${INK}" stroke-width="4" fill="none"/>`,
      mat: `<rect x="40" y="66" width="120" height="78" rx="8" fill="#2B2720" transform="rotate(-6 100 105)"/>
        <path d="M58 86h84M58 98h84M58 110h84M58 122h84" stroke="${G}" stroke-width="3" transform="rotate(-6 100 105)"/><path d="M150 132q16 10 24 26" stroke="${INK}" stroke-width="4" fill="none"/>`,
      rack: `<rect x="44" y="40" width="112" height="128" rx="6" fill="${INK}"/>
        ${[0, 1, 2].map(i => `<rect x="54" y="${50 + i * 38}" width="92" height="30" rx="4" fill="#E9E6DE"/><rect x="88" y="${61 + i * 38}" width="24" height="7" rx="3" fill="${G}"/>`).join('')}`,
      hide: `<path d="M40 158C44 100 76 70 104 70S160 104 162 158z" fill="#B9B2A2"/><path d="M40 158C44 100 76 70 104 70C86 92 80 124 82 158z" fill="#CFC9BB"/>
        <path d="M86 158c2-24 10-36 22-36s20 12 22 36z" fill="#3A342A"/>`,
      substrate: `<path d="M60 52h80l8 108H52z" fill="#CDB38A" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/><rect x="66" y="78" width="68" height="30" rx="5" fill="${INK}"/>
        <rect x="74" y="88" width="52" height="10" rx="3" fill="${G}"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${64 + i * 13}" y="${122 + (i % 2) * 10}" width="9" height="4" rx="1" fill="${S}" transform="rotate(${i * 25} ${68 + i * 13} ${124 + (i % 2) * 10})"/>`).join('')}`
    };
    return m[k] || m.hide;
  };

  const escA = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const item = it => {
    if (it.photos && it.photos.length) return `<img class="ph" src="${escA(it.photos[0])}" alt="" loading="lazy">`;
    if (it.kind) return frame(supply(it.kind));
    const sp = SPECIES[it.sp] || { kind: 'snake', col: ['#8A5A2B', '#2E2117'] }, c = (it.col && it.col.length >= 2) ? it.col : (sp.col && sp.col.length >= 2 ? sp.col : ['#8A5A2B', '#2E2117']);
    return frame(sp.kind === 'snake' ? snake(c) : gecko(c, sp.kind === 'lizard', (it.id || 3) * 97));
  };
  const species = (key, col) => {
    const sp = SPECIES[key] || { kind: 'snake', col: ['#8A5A2B', '#2E2117'] }, c = (col && col.length >= 2) ? col : (sp.col && sp.col.length >= 2 ? sp.col : ['#8A5A2B', '#2E2117']);
    return frame(sp.kind === 'snake' ? snake(c) : gecko(c, sp.kind === 'lizard', key.length * 131));
  };

  /* Logo ReLov: gambar asli + kelopak mata (warna kuning logo) yang menutup sebentar = berkedip.
     Posisi mata diukur dari file logo (viewBox 941 x 297). */
  const logo = () => `<svg class="logo" viewBox="0 0 941 297" role="img" aria-label="ReLov">
    <image href="assets/relov-logo.png" width="941" height="297"/>
    <ellipse class="lid" cx="566.5" cy="121" rx="32" ry="35" fill="#EBB121"/><ellipse class="lid" cx="671.5" cy="121" rx="32" ry="35" fill="#EBB121"/>
    <path class="lash" d="M538 128q28.5 12 57 0M643 128q28.5 12 57 0" fill="none" stroke="#111" stroke-width="8" stroke-linecap="round"/></svg>`;

  /* Hero: python di dahan, matahari emas, gecko berjalan di batu */
  const hero = () => {
    const body = 'M112 214C150 168 196 262 246 214S338 156 386 196S468 252 506 188';
    const body2 = 'M112 214C150 176 196 254 246 210S338 164 386 200S468 244 506 188';
    return `<svg class="hero-svg" viewBox="0 0 600 440" role="img" aria-label="Ilustrasi ball python di dahan dan leopard gecko di atas batu">
      <defs><radialGradient id="sun" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#F8E7AE"/><stop offset="1" stop-color="#E2C060"/></radialGradient>
      <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DAD4C6"/><stop offset="1" stop-color="#BDB5A3"/></linearGradient></defs>
      <rect width="600" height="440" fill="#FBF3DA"/><circle cx="372" cy="186" r="158" fill="url(#sun)"/>
      <circle cx="372" cy="186" r="158" fill="none" stroke="#C9A227" stroke-width="2" stroke-dasharray="2 10" opacity=".7"/>
      <path d="M0 360C120 318 220 340 320 330S520 300 600 318V440H0z" fill="#EFEBE1"/>
      <path d="M0 392C140 372 260 384 380 378S540 360 600 370V440H0z" fill="#E4DFD2"/>
      <g class="prints" fill="#C9BFA8">${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${60 + i * 46} ${410 - (i % 2) * 12}) rotate(${-8 + i * 3})"><circle r="3.4"/><circle cx="-5" cy="-6" r="1.8"/><circle cx="0" cy="-8" r="1.8"/><circle cx="5" cy="-6" r="1.8"/></g>`).join('')}</g>
      <path d="M-10 236C120 222 260 214 400 198S560 170 620 160" stroke="#3A3224" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M-10 236C120 222 260 214 400 198S560 170 620 160" stroke="#5B4D36" stroke-width="6" stroke-linecap="round" fill="none" transform="translate(0 -6)"/>
      <path d="M430 194C452 160 470 150 500 140" stroke="#3A3224" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M500 140c10-14 30-16 40-6c-14 2-26 8-40 6z" fill="#7A8F4E"/><path d="M470 150c-2-18 10-30 26-30c-6 12-14 22-26 30z" fill="#93A866"/>
      <g class="python">
        <path d="${body}" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="34" stroke-linecap="round"/>
        <path d="${body}" fill="none" stroke="#E3C15A" stroke-width="29" stroke-linecap="round"/>
        <path d="${body}" fill="none" stroke="#6B4423" stroke-width="16" stroke-linecap="round" stroke-dasharray="14 18"><animate attributeName="stroke-dashoffset" from="0" to="-64" dur="6s" repeatCount="indefinite"/></path>
        <path d="${body2}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-linecap="round" transform="translate(-2 -9)"/>
        <g transform="translate(518 176) rotate(-38)">
          <path class="tongue" d="M22 0h14m0 0l6-4m-6 4l6 4" stroke="#B8392B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse rx="24" ry="16" fill="#E3C15A" stroke="${INK}" stroke-opacity=".25" stroke-width="2.5"/>
          <path d="M-16 0q10-8 24 0q-10 8-24 0z" fill="#6B4423" opacity=".7"/>
          <circle cx="9" cy="-9" r="3.6" fill="${INK}"/><circle cx="10" cy="-10" r="1.1" fill="#fff"/></g>
      </g>
      <path d="M352 380C360 330 400 306 452 306S540 336 548 380z" fill="url(#rock)"/>
      <path d="M352 380C360 330 400 306 452 306C420 322 404 350 402 380z" fill="#E7E2D6"/>
      <g class="walker"><g transform="translate(0 296) rotate(90) scale(.6) translate(-100 -110)">${gecko(['#F2C14E', '#3B2F23'], false, 41)}</g></g>
    </svg>`;
  };

  /* Ular kecil yang melata di garis pembatas seksi */
  const rule = () => `<div class="rule" aria-hidden="true"><svg class="slither" viewBox="0 0 170 30" width="170" height="30">
    <path fill="none" stroke="#C9A227" stroke-width="8" stroke-linecap="round" d="M6 15Q26 5 46 15T86 15T126 15"><animate attributeName="d" dur="1s" repeatCount="indefinite" values="M6 15Q26 5 46 15T86 15T126 15;M6 15Q26 25 46 15T86 15T126 15;M6 15Q26 5 46 15T86 15T126 15"/></path>
    <path fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="5 9" d="M6 15Q26 5 46 15T86 15T126 15"><animate attributeName="d" dur="1s" repeatCount="indefinite" values="M6 15Q26 5 46 15T86 15T126 15;M6 15Q26 25 46 15T86 15T126 15;M6 15Q26 5 46 15T86 15T126 15"/></path>
    <ellipse cx="136" cy="15" rx="11" ry="7.5" fill="#C9A227"/><circle cx="141" cy="12" r="1.8" fill="${INK}"/>
    <path d="M147 15h8m0 0l3-2.5m-3 2.5l3 2.5" stroke="#B8392B" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg></div>`;

  /* Kura-kura berjalan untuk empty state */
  const turtle = () => `<svg class="turtle" viewBox="0 0 160 90" width="160" height="90" aria-hidden="true">
    <ellipse cx="80" cy="82" rx="54" ry="5" fill="${INK}" opacity=".08"/>
    <g class="legs" fill="#8C8B6A"><rect x="46" y="58" width="12" height="20" rx="6"><animateTransform attributeName="transform" type="rotate" values="-12 52 58;12 52 58;-12 52 58" dur="1s" repeatCount="indefinite"/></rect>
    <rect x="98" y="58" width="12" height="20" rx="6"><animateTransform attributeName="transform" type="rotate" values="12 104 58;-12 104 58;12 104 58" dur="1s" repeatCount="indefinite"/></rect></g>
    <circle cx="128" cy="54" r="11" fill="#8C8B6A"/><circle cx="132" cy="51" r="2" fill="${INK}"/>
    <path d="M36 64C36 30 58 16 80 16S124 30 124 64z" fill="#C9A227"/>
    <path d="M60 24l-8 20l16 18h24l16-18l-8-20M52 44H36M108 44h16M68 62V64M92 62v2" stroke="#9A7B14" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <rect x="34" y="60" width="92" height="7" rx="3.5" fill="#9A7B14"/></svg>`;

  /* Bunglon pemuat (berganti warna emas ke abu-abu) */
  const chameleon = () => `<svg class="cham" viewBox="0 0 64 40" width="44" height="28" aria-hidden="true">
    <path class="cbody" d="M10 26C10 12 24 6 36 8S56 18 54 26C50 32 40 30 34 28C30 34 22 36 16 34C8 38 2 30 8 28" fill="#C9A227"/>
    <circle cx="46" cy="16" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="47" cy="16" r="2" fill="${INK}"/>
    <path d="M20 32v6M38 30v6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`;

  /* QR sertifikat yang bisa dipindai (pustaka js/vendor/qrcode.js). Isi: alamat halaman verifikasi. */
  const qr = (code, url) => {
    const text = url || (location.origin + (window.RELOV_ROUTER === 'path' ? '/sertifikat/' : location.pathname + '#sertifikat-') + code);
    if (window.qrcode) {
      try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'QR ' + code }).replace('<svg ', '<svg class="qr" width="120" height="120" '); } catch (e) { /* teks terlalu panjang */ }
    }
    return `<svg viewBox="0 0 92 92" width="104" height="104" role="img" aria-label="QR"><rect width="92" height="92" fill="#fff" stroke="${INK}"/><text x="46" y="50" text-anchor="middle" font-size="10">${code}</text></svg>`;
  };

  return { item, species, logo, hero, rule, turtle, chameleon, qr };
})();
