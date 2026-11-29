/* Дело №2, Тэцумити: фоны сюжетных страниц, места от первого лица, портреты, вещдоки.
   Все места — viewBox 0 0 960 540. Локальные id начинаются с «t-» и делаются уникальными. */
(function () {
  const { svg, INK } = Art;
  const VB = '0 0 960 540';
  let UQ = 0;
  const uniq = str => { const n = ++UQ; return str.replace(/id="(t[a-z]?-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#(t[a-z]?-[\w-]+)\)/g, (m, id) => `url(#${id}_${n})`); };
  const rnd = seed => { let k = seed || 1; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
  const rain = (x, y, w, h, n, col, seed) => Art.rainLines(x, y, w, h, n, col, seed);
  const place = (svgStr, x, y, w, h) => Art.put(Art.inner(svgStr), (/viewBox="([^"]+)"/.exec(svgStr) || [0, '0 0 240 300'])[1], x, y, w, h);
  const vignette = id => `<radialGradient id="${id}" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".75"/></radialGradient>`;

  /* ---------- общие детали ---------- */
  // фасад вокзала: красный кирпич, белые пояса, купола из граней (без кругов)
  function stationFacade(x, y, w, h) {
    const r = rnd(7);
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#t-brick)" stroke="${INK}" stroke-width="3"/>`;
    for (let yy = y + 10; yy < y + h; yy += 9) s += `<path d="M${x} ${yy} H${x + w}" stroke="#5a2a1e" stroke-width="1" opacity=".5"/>`;
    [y + h * 0.32, y + h * 0.62].forEach(yy => { s += `<rect x="${x - 4}" y="${yy}" width="${w + 8}" height="8" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/>`; });
    const n = Math.floor(w / 46);
    for (let i = 0; i < n; i++) {
      const wx = x + 14 + i * 46;
      [y + 18, y + h * 0.4, y + h * 0.7].forEach((wy, j) => {
        const lit = r() < 0.6;
        s += `<path d="M${wx} ${wy + 34} V${wy + 8} L${wx + 12} ${wy} L${wx + 24} ${wy + 8} V${wy + 34}Z" fill="${lit ? '#f2c46b' : '#1c2440'}" stroke="#e9e2cf" stroke-width="3"/>`;
        if (lit) s += `<path d="M${wx + 12} ${wy + 2} V${wy + 34}M${wx} ${wy + 18} H${wx + 24}" stroke="#7a4a26" stroke-width="2"/>`;
        else s += `<path d="M${wx + 12} ${wy + 2} V${wy + 34}" stroke="#2a3256" stroke-width="2"/>`;
      });
    }
    return s;
  }
  // гранёный купол: восьмиугольный, с медной патиной
  const dome = (cx, y, w, h) => `<path d="M${cx - w / 2} ${y + h} L${cx - w * 0.46} ${y + h * 0.55} L${cx - w * 0.3} ${y + h * 0.2} L${cx - w * 0.1} ${y + 2} L${cx + w * 0.1} ${y + 2} L${cx + w * 0.3} ${y + h * 0.2} L${cx + w * 0.46} ${y + h * 0.55} L${cx + w / 2} ${y + h}Z" fill="#3e6a62" stroke="${INK}" stroke-width="3"/>
    <path d="M${cx - w * 0.3} ${y + h * 0.2} L${cx - w * 0.2} ${y + h}M${cx - w * 0.1} ${y + 2} L${cx - w * 0.06} ${y + h}M${cx + w * 0.1} ${y + 2} L${cx + w * 0.06} ${y + h}M${cx + w * 0.3} ${y + h * 0.2} L${cx + w * 0.2} ${y + h}" stroke="#2a4a44" stroke-width="2"/>
    <path d="M${cx - w * 0.46} ${y + h * 0.55} L${cx - w * 0.3} ${y + h * 0.2} L${cx - w * 0.1} ${y + 2}" stroke="#7aa89c" stroke-width="2" fill="none"/>
    <path d="M${cx - 3} ${y + 2} L${cx} ${y - 22} L${cx + 3} ${y + 2}Z" fill="#c9a24a" stroke="${INK}" stroke-width="1.5"/>`;
  // часы вокзала: восьмиугольный циферблат
  const clock = (cx, cy, r, hh, mm) => {
    const oct = k => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}`; }).join(' L');
    const ha = (hh % 12 + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mm / 60 * Math.PI * 2 - Math.PI / 2;
    let s = `<path d="M${oct(r + 6)}Z" fill="#2a2018" stroke="${INK}" stroke-width="3"/><path d="M${oct(r)}Z" fill="#f4ead0" stroke="#7a5a2a" stroke-width="2"/>`;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<path d="M${(cx + Math.cos(a) * r * 0.78).toFixed(1)} ${(cy + Math.sin(a) * r * 0.78).toFixed(1)} L${(cx + Math.cos(a) * r * 0.92).toFixed(1)} ${(cy + Math.sin(a) * r * 0.92).toFixed(1)}" stroke="#2a2018" stroke-width="${i % 3 ? 1.5 : 3}"/>`; }
    s += `<path d="M${cx} ${cy} L${(cx + Math.cos(ha) * r * 0.5).toFixed(1)} ${(cy + Math.sin(ha) * r * 0.5).toFixed(1)}" stroke="#1a1410" stroke-width="4" stroke-linecap="round"/><path d="M${cx} ${cy} L${(cx + Math.cos(ma) * r * 0.78).toFixed(1)} ${(cy + Math.sin(ma) * r * 0.78).toFixed(1)}" stroke="#1a1410" stroke-width="2.5" stroke-linecap="round"/>`;
    return s + `<path d="M${oct(r)}Z" fill="#ffe8a0" opacity=".25" filter="url(#g-soft3)"/>`;
  };
  // шлагбаум переезда: красно-белые полосы
  const barrier = (x, y, len, ang, broken) => {
    let s = `<g transform="translate(${x} ${y}) rotate(${ang})">`;
    const L = broken ? len * 0.55 : len;
    s += `<rect x="0" y="-5" width="${L}" height="10" fill="#f2efe6" stroke="${INK}" stroke-width="2"/>`;
    for (let k = 10; k < L - 6; k += 24) s += `<rect x="${k}" y="-5" width="12" height="10" fill="#c8302a"/>`;
    if (broken) s += `<path d="M${L} -5 L${L + 8} -2 L${L + 3} 1 L${L + 10} 5 L${L} 5Z" fill="#f2efe6" stroke="${INK}" stroke-width="1.5"/>`;
    return s + '</g>';
  };
  // сигнал переезда: два красных фонаря крест-накрест
  const xsignal = (x, y, on, k) => {
    k = k || 1;
    return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="0" width="8" height="150" fill="#2a2a30" stroke="${INK}" stroke-width="2"/>
      <path d="M-34 10 L34 34 M-34 34 L34 10" stroke="#f2c522" stroke-width="10"/><path d="M-34 10 L34 34 M-34 34 L34 10" stroke="${INK}" stroke-width="10" stroke-dasharray="6 6"/>
      <rect x="-40" y="48" width="80" height="12" fill="#1a1a20" stroke="${INK}" stroke-width="2"/>
      ${[-24, 24].map((dx, i) => `<path d="M${dx - 14} 62 L${dx - 10} 76 L${dx} 80 L${dx + 10} 76 L${dx + 14} 62 L${dx + 10} 48 L${dx} 44 L${dx - 10} 48Z" fill="#111" stroke="${INK}" stroke-width="2"/>
        <path d="M${dx - 9} 62 L${dx - 6} 71 L${dx} 74 L${dx + 6} 71 L${dx + 9} 62 L${dx + 6} 53 L${dx} 50 L${dx - 6} 53Z" fill="${on === i ? '#ff3a2a' : '#4a1210'}"/>${on === i ? `<circle cx="${dx}" cy="62" r="26" fill="#ff3a2a" opacity=".3" filter="url(#g-soft6)"/>` : ''}`).join('')}
      <path d="M-12 96 L12 96 L18 116 L-18 116Z" fill="#1a1a20" stroke="${INK}" stroke-width="2"/><path d="M-8 104 H8" stroke="#555" stroke-width="2"/></g>`;
  };
  const GDEFS = `<linearGradient id="t-brick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a28"/><stop offset="1" stop-color="#5a2418"/></linearGradient>`;


  /* ---------- тоннель в перспективе: кольца к точке схода, кафель, рельсы, лампы ---------- */
  // o.light — горят ли лампы; o.platform — старая платформа слева; o.extra — что дорисовать поверх
  function tunnelView(o) {
    const VX = 480, VY = 250;
    // контур сечения: стены, гранёный свод (без дуг), пол; s — масштаб глубины
    const ring = sc => {
      const pts = [[-430, 290], [-430, -40]];
      for (let i = 1; i < 8; i++) { const a = Math.PI - i * Math.PI / 8; pts.push([Math.cos(a) * 430, -40 - Math.sin(a) * 190]); }
      pts.push([430, -40], [430, 290]);
      return pts.map(([x, y]) => [VX + x * sc, VY + y * sc]);
    };
    const path = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + 'Z';
    const D = [1, 0.72, 0.52, 0.37, 0.26, 0.18, 0.12, 0.08];
    let h = `<defs><radialGradient id="t-deep" cx="50%" cy="46%" r="55%"><stop offset="0" stop-color="#000"/><stop offset=".35" stop-color="#07090a"/><stop offset="1" stop-color="#2a302a"/></radialGradient>
      <radialGradient id="t-lmp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd89a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd89a" stop-opacity="0"/></radialGradient>
      <linearGradient id="t-flr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a241e"/><stop offset="1" stop-color="#0a0908"/></linearGradient>${vignette('t-vg2')}</defs>
      <rect width="960" height="540" fill="#1e231f"/><path d="${path(ring(1.06))}" fill="url(#t-deep)"/>`;
    // кафель: продольные швы к точке схода
    const near = ring(1.06), far = ring(0.08);
    for (let i = 0; i < near.length - 1; i++) {
      const [a, b] = [near[i], near[i + 1]], [fa, fb] = [far[i], far[i + 1]];
      const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24));
      for (let j = 0; j <= n; j++) {
        const t = j / n, x0 = a[0] + (b[0] - a[0]) * t, y0 = a[1] + (b[1] - a[1]) * t, x1 = fa[0] + (fb[0] - fa[0]) * t, y1 = fa[1] + (fb[1] - fa[1]) * t;
        h += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="#6a7062" stroke-width="${i === 0 || i === near.length - 2 ? 1.6 : 1}" opacity=".35"/>`;
      }
    }
    // поперечные кольца-тюбинги
    D.forEach((sc, k) => { h += `<path d="${path(ring(sc))}" fill="none" stroke="${k % 2 ? '#4a5048' : '#3a3f38'}" stroke-width="${Math.max(1.2, 14 * sc)}" opacity="${(0.9 - k * 0.1).toFixed(2)}"/>`; });
    // пол: балласт, шпалы, рельсы
    const fl = sc => VY + 290 * sc;
    h += `<path d="M${VX - 430 * 1.06} 540 L${VX - 430 * 0.08} ${fl(0.08)} L${VX + 430 * 0.08} ${fl(0.08)} L${VX + 430 * 1.06} 540Z" fill="url(#t-flr)"/>`;
    for (let k = 0; k < 18; k++) { const sc = 1.02 * Math.pow(0.84, k), y = fl(sc), w = 260 * sc; h += `<rect x="${(VX - w).toFixed(1)}" y="${y.toFixed(1)}" width="${(w * 2).toFixed(1)}" height="${Math.max(1, 14 * sc).toFixed(1)}" fill="#3a2a1e" stroke="#120c08" stroke-width="${Math.max(0.4, sc * 2).toFixed(1)}"/>`; }
    [-150, 150].forEach(x => { h += `<path d="M${VX + x * 1.06} 540 L${VX + x * 0.08} ${fl(0.08)}" stroke="#7a5a44" stroke-width="9"/><path d="M${VX + x * 1.06 - 3} 540 L${VX + x * 0.08} ${fl(0.08)}" stroke="#a88a6a" stroke-width="2.5"/>`; });
    // кабели вдоль правой стены
    [0, 18, 32].forEach(dy => { h += `<path d="M960 ${180 + dy} Q${VX + 430 * 0.4} ${VY - 10 + dy * 0.4 + 26} ${VX + 430 * 0.08} ${VY - 2 + dy * 0.08}" stroke="#14110e" stroke-width="${5 - dy / 12}" fill="none"/>`; });
    // лампы в решётках на своде
    [0.9, 0.52, 0.3, 0.18].forEach((sc, k) => {
      [-1, 1].forEach(side => {
        const x = VX + side * 300 * sc, y = VY - 150 * sc;
        if (o.light !== false || k > 1) h += `<ellipse cx="${x}" cy="${y + 40 * sc}" rx="${160 * sc}" ry="${110 * sc}" fill="url(#t-lmp)"/>`;
        h += `<path d="M${x - 14 * sc} ${y - 8 * sc} L${x + 14 * sc} ${y - 8 * sc} L${x + 18 * sc} ${y + 8 * sc} L${x - 18 * sc} ${y + 8 * sc}Z" fill="${o.light === false && k < 2 ? '#3a3a30' : '#ffe2a0'}" stroke="#111" stroke-width="${Math.max(1, 3 * sc)}"/>`;
        h += `<path d="M${x - 10 * sc} ${y - 8 * sc} V${y + 8 * sc}M${x} ${y - 8 * sc} V${y + 8 * sc}M${x + 10 * sc} ${y - 8 * sc} V${y + 8 * sc}" stroke="#111" stroke-width="${Math.max(0.6, 2 * sc)}"/>`;
      });
    });
    if (o.platform !== false) {
      // старая платформа слева: бетон, жёлтая кромка, табличка станции
      h += `<path d="M0 360 L${VX - 430 * 0.37} ${VY + 100 * 0.37} L${VX - 430 * 0.37} ${fl(0.37) - 10} L${VX - 190 * 0.37} ${fl(0.37) - 10} L${VX - 190 * 1.06} 540 L0 540Z" fill="#4a4a44" stroke="#111" stroke-width="2"/>`;
      h += `<path d="M${VX - 190 * 1.06} 540 L${VX - 190 * 0.37} ${fl(0.37) - 10} L${VX - 190 * 0.37} ${fl(0.37) + 6} L${VX - 150 * 1.06} 560Z" fill="#26261f" stroke="#111" stroke-width="2"/>`;
      h += `<path d="M${VX - 190 * 1.06} 540 L${VX - 190 * 0.37} ${fl(0.37) - 10}" stroke="#d8b02a" stroke-width="7" opacity=".8"/>`;
      for (let k = 0; k < 6; k++) { const t = k / 6, xx = 0 + t * (VX - 430 * 0.37), yy = 360 - t * (360 - VY - 37); h += `<path d="M${xx.toFixed(1)} ${yy.toFixed(1)} L${(VX - 190 * 1.06 + t * (190 * 1.06 - 190 * 0.37)).toFixed(1)} ${(540 - t * (540 - fl(0.37) + 10)).toFixed(1)}" stroke="#3a3a34" stroke-width="1.5"/>`; }
      h += `<path d="M24 190 L170 206 L170 250 L24 238Z" fill="#e9e2cf" stroke="#111" stroke-width="3"/><text x="96" y="230" text-anchor="middle" font-family="Oswald, sans-serif" font-size="17" fill="#1d3a6a" transform="rotate(6 96 230)">ГЛУБОКАЯ</text><path d="M30 244 L164 256" stroke="#1d4a8a" stroke-width="5"/>`;
    }
    h += o.extra || '';
    h += `<rect width="960" height="540" fill="url(#t-vg2)"/>`;
    return h;
  }


  /* ---------- переезд глазами того, кто стоит на дороге ----------
     Дорога уходит к точке схода, пути идут поперёк. o.lights — мигают ли фонари; o.extra — поверх. */
  function crossingView(o) {
    o = o || {};
    const VX = 480, VY = 236;
    const r = rnd(41);
    let h = `<defs><linearGradient id="t-csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1c"/><stop offset=".8" stop-color="#2e2440"/><stop offset="1" stop-color="#5a3040"/></linearGradient>
      <linearGradient id="t-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14151c"/><stop offset="1" stop-color="#262830"/></linearGradient>
      <linearGradient id="t-rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced8"/><stop offset="1" stop-color="#5a6070"/></linearGradient>
      <radialGradient id="t-red" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff3a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a2a" stop-opacity="0"/></radialGradient>${vignette('t-cvg')}</defs>
      <rect width="960" height="540" fill="url(#t-csky)"/>`;
    // город за переездом
    let x = 0;
    while (x < 960) { const bw = 30 + r() * 50, bh = 30 + r() * 120; h += `<rect x="${x.toFixed(0)}" y="${(VY - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${(bh + 4).toFixed(0)}" fill="${r() < 0.5 ? '#171a38' : '#1c2044'}"/>`; for (let i = 0; i < 5; i++) if (r() < 0.6) h += `<rect x="${(x + 4 + r() * (bw - 10)).toFixed(0)}" y="${(VY - 8 - r() * bh * 0.8).toFixed(0)}" width="4" height="6" fill="#e2ad58" opacity=".8"/>`; x += bw + 3; }
    h += `<path d="M560 96 H880 V150 H560Z" fill="#0f1230" stroke="#2a2f50" stroke-width="3"/><text x="720" y="133" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="26" fill="#ff4a4a" opacity=".85">РЮТО · ТРАНЗИТ</text><path d="M600 150 V${VY} M840 150 V${VY}" stroke="#14163a" stroke-width="5"/>`;
    // земля и дорога к точке схода
    h += `<rect y="${VY}" width="960" height="${540 - VY}" fill="#121318"/><path d="M60 540 L${VX - 30} ${VY} L${VX + 30} ${VY} L900 540Z" fill="url(#t-road)"/>`;
    h += `<path d="M${VX} ${VY + 4} L${VX} 540" stroke="#d8b02a" stroke-width="3" stroke-dasharray="30 26" opacity=".7"/>`;
    // насыпь с путями поперёк дороги: две колеи
    const tr = (y, k) => {
      let s = `<path d="M0 ${y - 10 * k} H960 V${y + 26 * k} H0Z" fill="#2a2420"/>`;
      for (let i = -2; i < 40; i++) { const xx = i * 30 * k + (480 % (30 * k)); s += `<path d="M${(xx - 6 * k).toFixed(1)} ${y - 4 * k} L${(xx + 18 * k).toFixed(1)} ${y - 4 * k} L${(xx + 24 * k).toFixed(1)} ${y + 20 * k} L${(xx - 12 * k).toFixed(1)} ${y + 20 * k}Z" fill="#4a3628" stroke="#180f0a" stroke-width="1"/>`; }
      [[y, 5], [y + 13 * k, 6]].forEach(([yy, w]) => { s += `<path d="M0 ${yy} H960" stroke="#5a6070" stroke-width="${w * k}"/><path d="M0 ${yy - w * k * 0.3} H960" stroke="#c9ced8" stroke-width="${1.6 * k}"/>`; });
      // резиновый настил переезда
      s += `<path d="M${VX - 150 * k} ${y - 6 * k} L${VX + 150 * k} ${y - 6 * k} L${VX + 170 * k} ${y + 22 * k} L${VX - 170 * k} ${y + 22 * k}Z" fill="#1e1e22" opacity=".85"/>`;
      s += `<path d="M${VX - 150 * k} ${y} H${VX + 150 * k}M${VX - 160 * k} ${y + 13 * k} H${VX + 160 * k}" stroke="#9aa0b0" stroke-width="${3 * k}"/>`;
      return s;
    };
    h += tr(300, 0.9) + tr(352, 1.15);
    // сигналы по обе стороны дороги
    h += xsignal(250, 150, o.lights ? 0 : -1, 1.05) + xsignal(720, 150, o.lights ? 1 : -1, 1.05);
    if (o.lights) h += `<ellipse cx="225" cy="215" rx="80" ry="60" fill="url(#t-red)"/><ellipse cx="745" cy="215" rx="80" ry="60" fill="url(#t-red)"/>`;
    // шлагбаумы: левый сломан, правый поднят
    h += barrier(268, 266, 210, 2, true) + barrier(700, 262, 170, -80);
    h += o.extra || '';
    h += rain(0, 0, 960, 540, 120, '#b9c8ff', 31) + `<rect width="960" height="540" fill="url(#t-cvg)"/>`;
    return h;
  }

  /* ================= ФОНЫ СЮЖЕТНЫХ СТРАНИЦ ================= */
  const BG2 = {
    // главный вокзал Тэцумити ночью
    station: () => `<defs>${GDEFS}<linearGradient id="t-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080b22"/><stop offset=".7" stop-color="#2a2348"/><stop offset="1" stop-color="#6a3a3a"/></linearGradient></defs>
      <rect width="960" height="540" fill="url(#t-sky)"/>
      <path d="M0 330 H960" stroke="#ff9a4a" stroke-width="120" opacity=".08"/>
      ${stationFacade(140, 190, 680, 210)}
      <path d="M130 194 H830 L810 176 H150Z" fill="#3a2a24" stroke="${INK}" stroke-width="3"/>
      ${dome(220, 110, 120, 70)}${dome(740, 110, 120, 70)}
      <rect x="160" y="176" width="120" height="16" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/><rect x="680" y="176" width="120" height="16" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/>
      <path d="M400 190 V96 L480 54 L560 96 V190Z" fill="url(#t-brick)" stroke="${INK}" stroke-width="3"/><path d="M392 100 L480 50 L568 100" stroke="#e9e2cf" stroke-width="6" fill="none"/>
      ${clock(480, 128, 30, 11, 52)}
      <rect x="380" y="330" width="200" height="70" fill="#f2c46b" stroke="${INK}" stroke-width="3"/><path d="M380 330 L480 300 L580 330" fill="#3a2a24" stroke="${INK}" stroke-width="3"/>
      ${[420, 480, 540].map(x => `<path d="M${x} 334 V400" stroke="#7a4a26" stroke-width="3"/>`).join('')}
      <rect x="0" y="400" width="960" height="140" fill="#1a1c24"/><path d="M0 400 H960" stroke="#5a6070" stroke-width="3"/>
      ${[[120, 430], [300, 450], [640, 440]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M0 30 L10 10 Q20 0 40 0 L80 0 Q96 0 104 10 L118 30Z" fill="${i === 1 ? '#f2c522' : '#e9e9ee'}" stroke="${INK}" stroke-width="2.5"/><rect x="-6" y="28" width="130" height="22" rx="3" fill="${i === 1 ? '#f2c522' : '#d9d9df'}" stroke="${INK}" stroke-width="2.5"/><path d="M22 10 L36 2 H58 V22 H18Z M64 2 H82 L98 22 H64Z" fill="#1c2a44"/><rect x="10" y="48" width="18" height="10" fill="#111"/><rect x="92" y="48" width="18" height="10" fill="#111"/></g>`).join('')}
      <path d="M760 400 V300 L780 290 L800 300 V400Z" fill="#1d4a8a" stroke="${INK}" stroke-width="2"/><path d="M768 306 L780 330 L792 306 M768 330 V306 M792 330 V306" stroke="#fff" stroke-width="3" fill="none"/><text x="780" y="356" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#fff">МЕТРО</text>
      ${rain(0, 0, 960, 540, 150, '#b9c8ff', 23)}`,
    // железнодорожный переезд, где разбился Ютака
    crossing: () => crossingView({}),
    // кабинет Рюто: панорамное окно на пути
    ryutoOffice: () => `<defs><linearGradient id="t-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e26"/><stop offset="1" stop-color="#3a2a40"/></linearGradient>
      <linearGradient id="t-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a18"/><stop offset="1" stop-color="#22120a"/></linearGradient></defs>
      <rect width="960" height="540" fill="#16141a"/>
      <rect x="60" y="40" width="840" height="340" fill="url(#t-win)" stroke="#0a0a0c" stroke-width="10"/>
      ${Art.BG.city ? '' : ''}
      <g opacity=".9">${Array.from({ length: 14 }, (_, i) => `<rect x="${70 + i * 60}" y="${180 + (i * 37) % 80}" width="50" height="${200 - (i * 37) % 80}" fill="#141a38"/>`).join('')}</g>
      <g fill="#f2c46b" opacity=".7">${Array.from({ length: 60 }, (_, i) => `<rect x="${80 + (i * 97) % 800}" y="${200 + (i * 53) % 150}" width="4" height="6"/>`).join('')}</g>
      ${Array.from({ length: 6 }, (_, i) => `<path d="M60 ${330 + i * 8} Q480 ${300 + i * 6} 900 ${326 + i * 8}" stroke="#ff9a4a" stroke-width="1.5" opacity="${0.5 - i * 0.06}" fill="none"/>`).join('')}
      ${[240, 480, 720].map(x => `<path d="M${x} 40 V380" stroke="#0a0a0c" stroke-width="8"/>`).join('')}
      <path d="M0 380 H960 V540 H0Z" fill="#221a18"/>
      <path d="M180 420 L780 420 L820 540 H140Z" fill="url(#t-wood)" stroke="${INK}" stroke-width="3"/><path d="M180 420 H780" stroke="#7a4a2a" stroke-width="3"/>
      <!-- модель поезда на столе -->
      <path d="M300 410 H520" stroke="#8a90a0" stroke-width="3"/><g transform="translate(330 390)"><rect width="56" height="18" rx="3" fill="#c9ced8" stroke="${INK}" stroke-width="2"/><rect y="6" width="56" height="3" fill="#c8302a"/>${[6, 18, 30, 42].map(x => `<rect x="${x}" y="2" width="8" height="5" fill="#1c2a44"/>`).join('')}</g>
      <rect x="600" y="370" width="110" height="50" fill="#2a2a30" stroke="${INK}" stroke-width="2"/><path d="M610 380 H700M610 392 H690M610 404 H680" stroke="#8a8f9a" stroke-width="2"/>
      <path d="M560 410 Q570 380 590 380 Q606 380 610 410Z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/>`,
    // старый тоннель метро: кафель, лампы, ржавые рельсы
    tunnel: () => tunnelView({})
  };
  Object.assign(Art.BG, BG2);

  Object.assign(window.Art, { tStationFacade: stationFacade, tTunnel: tunnelView, tCrossing: crossingView, tDome: dome, tClock: clock, tBarrier: barrier, tXsignal: xsignal, tGDEFS: GDEFS, tUniq: uniq, tPlace: place, tVignette: vignette, tRnd: rnd });
})();

/* ================= ПОРТРЕТЫ ДЕЛА №2 (viewBox 0 0 240 300, свет слева сверху) ================= */
(function () {
  const { svg, INK } = Art, uniq = Art.tUniq;
  // голова: макушка top, ширина w, высота h, jaw — ширина челюсти (0.2 узкая … 0.42 квадратная)
  const head = (cx, top, w, h, jaw, fill) => {
    const L = cx - w / 2, R = cx + w / 2, j = w * (jaw || 0.3), b = top + h;
    return `<path d="M${L} ${top + h * 0.42} C${L} ${top + h * 0.04} ${cx - w * 0.28} ${top} ${cx} ${top} C${cx + w * 0.28} ${top} ${R} ${top + h * 0.04} ${R} ${top + h * 0.42} C${R} ${top + h * 0.7} ${cx + j + 6} ${b - 10} ${cx + j * 0.6} ${b - 3} Q${cx} ${b + 3} ${cx - j * 0.6} ${b - 3} C${cx - j - 6} ${b - 10} ${L} ${top + h * 0.7} ${L} ${top + h * 0.42}Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
  };
  // тень на правой щеке
  const cheekShade = (cx, top, w, h, col) => `<path d="M${cx + w * 0.3} ${top + h * 0.16} C${cx + w * 0.46} ${top + h * 0.36} ${cx + w * 0.44} ${top + h * 0.7} ${cx + w * 0.2} ${top + h * 0.94} C${cx + w * 0.32} ${top + h * 0.66} ${cx + w * 0.36} ${top + h * 0.4} ${cx + w * 0.3} ${top + h * 0.16}Z" fill="${col}" opacity=".5"/>`;
  const ears = (cx, y, w, fill) => `<path d="M${cx - w / 2 + 2} ${y - 10} Q${cx - w / 2 - 10} ${y - 12} ${cx - w / 2 - 8} ${y + 2} Q${cx - w / 2 - 6} ${y + 14} ${cx - w / 2 + 4} ${y + 14}Z" fill="${fill}" stroke="${INK}" stroke-width="2"/><path d="M${cx + w / 2 - 2} ${y - 10} Q${cx + w / 2 + 10} ${y - 12} ${cx + w / 2 + 8} ${y + 2} Q${cx + w / 2 + 6} ${y + 14} ${cx + w / 2 - 4} ${y + 14}Z" fill="${fill}" stroke="${INK}" stroke-width="2"/><path d="M${cx - w / 2 - 4} ${y - 4} Q${cx - w / 2 - 2} ${y + 4} ${cx - w / 2 + 1} ${y + 8}" stroke="${INK}" stroke-width="1.3" fill="none" opacity=".5"/>`;
  // глаз: форма open / narrow / down / closed / wide, цвет радужки, покрасневшее веко
  const eye = (x, y, o) => {
    o = o || {};
    const w = o.w || 9, iris = o.iris || '#2a1f19', red = o.red ? `<path d="M${x - w} ${y + 1} Q${x} ${y + 5} ${x + w} ${y + 1}" stroke="#d86a6a" stroke-width="1.6" fill="none"/>` : '';
    if (o.shape === 'closed') return `<path d="M${x - w} ${y} Q${x} ${y + 4} ${x + w} ${y}" stroke="#1a1416" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (o.shape === 'down') return `<path d="M${x - w} ${y} Q${x} ${y - 3} ${x + w} ${y} Q${x} ${y + 4} ${x - w} ${y}Z" fill="#f2ece2"/><path d="M${x - w + 2} ${y + 1} Q${x} ${y + 3.6} ${x + w - 2} ${y + 1}" fill="${iris}"/><path d="M${x - w} ${y} Q${x} ${y - 3} ${x + w} ${y}" stroke="#1a1416" stroke-width="2.8" fill="none"/>${red}`;
    const top = o.shape === 'narrow' ? 2.4 : o.shape === 'wide' ? 6 : 4.2, bot = o.shape === 'wide' ? 5 : 3.4, dx = o.look || 0;
    return `<path d="M${x - w} ${y} Q${x} ${y - top * 1.6} ${x + w} ${y} Q${x} ${y + bot} ${x - w} ${y}Z" fill="#f6f1ea" stroke="#1a1416" stroke-width="1.6"/>
      <circle cx="${x + dx}" cy="${y + 0.4}" r="${Math.min(top, 3.8)}" fill="${iris}"/><circle cx="${x + dx - 1}" cy="${y - 1}" r="1" fill="#fff"/>
      <path d="M${x - w} ${y} Q${x} ${y - top * 1.6} ${x + w} ${y}" stroke="#1a1416" stroke-width="2.6" fill="none" stroke-linecap="round"/>${red}`;
  };
  const brow = (x1, y1, x2, y2, w, col, arch) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - (arch || 2)} ${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const nose = (x, y, l, col) => `<path d="M${x + 1} ${y} Q${x - 2} ${y + l * 0.7} ${x - 4} ${y + l} Q${x} ${y + l + 4} ${x + 5} ${y + l}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x - 5} ${y + l + 1} Q${x - 3} ${y + l + 3} ${x - 1} ${y + l + 2}" stroke="${col}" stroke-width="1.4" fill="none" opacity=".7"/>`;
  const ht = (o) => `<rect y="200" width="240" height="100" fill="url(#g-ht)" opacity="${o || 0.12}"/>`;
  const neck = (cx, y1, y2, w, fill) => `<path d="M${cx - w / 2} ${y1} L${cx - w / 2} ${y2} Q${cx} ${y2 + 8} ${cx + w / 2} ${y2} L${cx + w / 2} ${y1}Z" fill="${fill}" stroke="${INK}" stroke-width="2"/><path d="M${cx + w / 2 - 6} ${y1 + 2} L${cx + w / 2 - 4} ${y2 - 2}" stroke="#000" stroke-width="5" opacity=".12"/>`;
  // сакура из ткани: пять лепестков-капель
  const sakura = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})">${[0, 72, 144, 216, 288].map(a => `<path d="M0 0 Q-5 -7 0 -12 Q5 -7 0 0Z" fill="#f6c8d4" stroke="#a8586e" stroke-width="1" transform="rotate(${a})"/>`).join('')}<circle r="2.2" fill="#e8a23a"/><path d="M0 6 L-3 16 M0 6 L3 16" stroke="#a8586e" stroke-width="1.6"/></g>`;
  // костюм: плечи, лацканы, рубашка, галстук
  const suit = (col, shade, lapel, tie, wide) => {
    const s = wide || 0;
    return `<path d="M${4 - s} 300 L${16 - s} 238 Q${36 - s} 212 ${86} 204 L120 220 L154 204 Q${204 + s} 212 ${224 + s} 238 L${236 + s} 300Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
      <path d="M${4 - s} 300 L${16 - s} 238 Q${26 - s} 224 ${46 - s} 214 L${40 - s} 300Z" fill="#fff" opacity=".07"/><path d="M${196 + s} 300 L${190 + s} 214 Q${212 + s} 222 ${224 + s} 238 L${236 + s} 300Z" fill="#000" opacity=".25"/>
      <path d="M98 206 L120 268 L142 206 L132 198 L108 198Z" fill="#f2f0ea" stroke="${INK}" stroke-width="2"/>
      ${tie ? `<path d="M114 214 L126 214 L130 260 L120 274 L110 260Z" fill="${tie}" stroke="${INK}" stroke-width="2"/><path d="M114 214 L126 214 L124 224 L116 224Z" fill="#fff" opacity=".12"/>` : ''}
      <path d="M86 204 L68 166 L98 194 L108 210 L120 296 L98 300 L72 244 L88 230Z" fill="${lapel}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M154 204 L172 166 L142 194 L132 210 L120 296 L142 300 L168 244 L152 230Z" fill="${shade}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M74 176 L94 198" stroke="#fff" stroke-width="1.6" opacity=".25"/>`;
  };

  /* ---------- Сэйдзи Рюто: хозяин вокзала. Траур, сакура сына, золотые часы ---------- */
  function ryuto(o) {
    const grief = o && o.mood === 'grief';
    const cx = 120, top = 66, w = 84, h = 120;
    return uniq(svg(`<defs><radialGradient id="t-rs" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#e2b894"/><stop offset=".7" stop-color="#c49470"/><stop offset="1" stop-color="#9a6e50"/></radialGradient></defs>
      ${suit('#18181d', '#101014', '#22222a', '#0c0c10', 6)}
      ${sakura(170, 248, 1.15)}
      ${ht()}
      ${neck(cx, 168, 210, 34, '#b8896a')}
      ${ears(cx, 126, w, '#c8987a')}
      ${head(cx, top, w, h, 0.4, 'url(#t-rs)')}
      ${cheekShade(cx, top, w, h, '#8a5e42')}
      <!-- седой ёжик -->
      <path d="M78 104 C76 74 92 58 120 58 C148 58 164 74 162 104 Q160 90 150 84 Q120 76 90 84 Q80 90 78 104Z" fill="#b9b6b0" stroke="${INK}" stroke-width="2.5"/>
      <g stroke="#8a8780" stroke-width="1.4">${Array.from({ length: 22 }, (_, i) => `<path d="M${86 + i * 3.4} ${66 + Math.abs(i - 11) * 1.4} l${(i - 11) * 0.12} -4"/>`).join('')}</g>
      ${brow(90, 116, 112, 112, 6.5, '#151312', 3)}${brow(128, 112, 150, 116, 6.5, '#151312', 3)}
      ${grief ? eye(102, 128, { shape: 'down', red: true, iris: '#2a1f19' }) + eye(138, 128, { shape: 'down', red: true }) : eye(102, 128, { shape: 'narrow', red: true }) + eye(138, 128, { shape: 'narrow', red: true })}
      <path d="M92 136 Q102 141 112 137M128 137 Q138 141 148 136" stroke="#7a4a34" stroke-width="1.6" fill="none" opacity=".7"/>
      ${nose(120, 128, 22, '#8a5a3e')}
      <path d="M100 150 Q96 166 102 176M140 150 Q144 166 138 176" stroke="#7a4a34" stroke-width="2.4" fill="none" opacity=".8"/>
      <path d="M106 168 Q120 ${grief ? 170 : 165} 134 168" stroke="#5a2a22" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M86 148 Q90 160 96 166M154 148 Q150 160 144 166" stroke="#7a4a34" stroke-width="1.4" fill="none" opacity=".5"/>
      ${grief
        ? `<path d="M150 300 Q146 264 160 240 Q172 232 184 240 Q194 252 190 266 L176 300Z" fill="#c49470" stroke="${INK}" stroke-width="2.4"/><path d="M160 244 Q166 252 166 262M170 240 Q178 248 178 258M180 242 Q186 250 186 258" stroke="#8a5e42" stroke-width="1.6" fill="none"/>`
        : `<g transform="translate(64 262)"><path d="M-22 38 Q-24 14 -8 6 Q6 2 16 10 L18 38Z" fill="#c49470" stroke="${INK}" stroke-width="2.4"/>
          <path d="M-12 -12 L-10 -2 L-2 -2 L0 -12Z" fill="#c9a24a" stroke="${INK}" stroke-width="1.6"/>
          <path d="M-22 -2 L-6 -18 L10 -2 L-6 14Z" fill="#e2bd5a" stroke="${INK}" stroke-width="2.2"/><path d="M-16 -2 L-6 -12 L4 -2 L-6 8Z" fill="#f6efd8" stroke="#8a6a2a" stroke-width="1"/>
          <path d="M-6 -2 L-6 -9 M-6 -2 L-1 -2" stroke="#2a2018" stroke-width="1.6"/>
          <path d="M-14 10 Q-4 14 8 10" stroke="#8a5e42" stroke-width="1.4" fill="none"/></g>`}`));
  }

  /* ---------- Гоу Кумагаи: начальник охраны. Огромный, бритый, шрам через бровь ---------- */
  function kumagai(o) {
    const tired = o && o.mood === 'tired';
    const cx = 120, top = 62, w = 92, h = 118;
    return uniq(svg(`<defs><radialGradient id="t-ks" cx="38%" cy="30%" r="72%"><stop offset="0" stop-color="#d8a882"/><stop offset=".7" stop-color="#b48460"/><stop offset="1" stop-color="#8a5e42"/></radialGradient></defs>
      <path d="M-20 300 L-4 232 Q20 200 80 196 L120 214 L160 196 Q220 200 244 232 L260 300Z" fill="#5a5e68" stroke="${INK}" stroke-width="3"/>
      <path d="M-20 300 L-4 232 Q8 214 34 206 L22 300Z" fill="#7a7e88" opacity=".5"/><path d="M206 300 L210 204 Q236 214 244 232 L260 300Z" fill="#3a3e46" opacity=".7"/>
      <path d="M98 202 L120 262 L142 202 L132 194 L108 194Z" fill="#f2f0ea" stroke="${INK}" stroke-width="2"/>
      <path d="M114 210 L126 210 L130 256 L120 270 L110 256Z" fill="#2a2e3a" stroke="${INK}" stroke-width="2"/>
      <path d="M80 196 L58 156 L96 186 L108 206 L120 296 L94 300 L64 240 L84 226Z" fill="#6a6e78" stroke="${INK}" stroke-width="2.5"/>
      <path d="M160 196 L182 156 L144 186 L132 206 L120 296 L146 300 L176 240 L156 226Z" fill="#4a4e58" stroke="${INK}" stroke-width="2.5"/>
      <path d="M52 236 Q60 246 56 262M188 236 Q180 248 184 262" stroke="#3a3e46" stroke-width="2" fill="none"/>
      ${ht(0.14)}
      ${neck(cx, 166, 206, 52, '#b48460')}
      <!-- витой провод наушника -->
      <path d="M168 132 Q176 150 170 164 Q166 176 172 190 Q176 200 168 210" stroke="#1a1a1e" stroke-width="2.4" fill="none"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${168 + Math.sin(i) * 3} ${140 + i * 8} q4 2 0 5" stroke="#3a3a40" stroke-width="1.4" fill="none"/>`).join('')}
      ${ears(cx, 128, w, '#c09070')}<path d="M164 122 Q172 122 172 130 Q170 136 164 134Z" fill="#1a1a1e" stroke="${INK}" stroke-width="1.6"/>
      ${head(cx, top, w, h, 0.42, 'url(#t-ks)')}
      ${cheekShade(cx, top, w, h, '#7a4e34')}
      <path d="M82 92 Q120 58 158 92" stroke="#fff" stroke-width="3" opacity=".22" fill="none"/>
      <path d="M86 100 Q96 70 120 66" stroke="#6a4a3a" stroke-width="1" opacity=".35" fill="none"/>
      <!-- тёмные очки на лбу -->
      <path d="M84 92 Q102 86 116 92 L114 102 Q100 106 88 100Z M124 92 Q138 86 156 92 L152 100 Q140 106 126 102Z" fill="#14161c" stroke="${INK}" stroke-width="2"/><path d="M116 94 L124 94" stroke="${INK}" stroke-width="2.4"/><path d="M90 92 L98 90M130 91 L138 89" stroke="#5a6a8a" stroke-width="1.6"/>
      ${brow(92, 114, 112, 114, 5, '#2a2018', 1)}${brow(128, 114, 148, 114, 5, '#2a2018', 1)}
      <!-- шрам через левую бровь -->
      <path d="M100 104 L108 132" stroke="#8a4a3a" stroke-width="3" stroke-linecap="round"/><path d="M100 104 L108 132" stroke="#e8b8a0" stroke-width="1" />
      ${tired ? eye(104, 126, { shape: 'down' }) + eye(136, 126, { shape: 'down' }) : eye(104, 126, { shape: 'narrow', iris: '#3a2a20' }) + eye(136, 126, { shape: 'narrow', iris: '#3a2a20' })}
      ${nose(120, 124, 24, '#7a4e34')}
      <path d="M104 168 L136 168" stroke="#4a2420" stroke-width="3" stroke-linecap="round"/><path d="M108 174 Q120 176 132 174" stroke="#7a4e34" stroke-width="1.4" fill="none" opacity=".6"/>
      <!-- обёртка имбирного леденца в пальцах -->
      <g transform="translate(44 270)"><path d="M-16 30 Q-18 6 -4 0 Q10 -2 18 8 L20 30Z" fill="#b48460" stroke="${INK}" stroke-width="2.4"/><path d="M0 -6 L14 -10 L18 2 L4 6Z" fill="#e8c24a" stroke="${INK}" stroke-width="1.4"/><path d="M4 -4 L14 -7" stroke="#c8302a" stroke-width="1.4"/></g>`));
  }

  /* ---------- Рокуро Ямабуки: главный инженер службы пути ---------- */
  function yamabuki(o) {
    const caught = o && o.mood === 'caught';
    const cx = 120, top = 74, w = 88, h = 110;
    return uniq(svg(`<defs><radialGradient id="t-ys" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#f0a888"/><stop offset=".7" stop-color="#d8806a"/><stop offset="1" stop-color="#a85a48"/></radialGradient>
      <filter id="t-yg" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <!-- оранжевая куртка со светоотражающими полосами -->
      <path d="M4 300 L14 238 Q34 210 84 202 L120 218 L156 202 Q206 210 226 238 L236 300Z" fill="#e8781e" stroke="${INK}" stroke-width="3"/>
      <path d="M4 300 L14 238 Q24 222 44 212 L38 300Z" fill="#fff" opacity=".12"/><path d="M198 300 L194 212 Q214 222 226 238 L236 300Z" fill="#000" opacity=".2"/>
      <path d="M10 268 L230 268" stroke="#d8dde4" stroke-width="10"/><path d="M10 268 L230 268" stroke="#9aa0a8" stroke-width="1"/><path d="M10 288 L230 288" stroke="#d8dde4" stroke-width="8"/>
      <path d="M84 202 L120 236 L156 202 L150 196 L120 222 L90 196Z" fill="#c45a12" stroke="${INK}" stroke-width="2.5"/>
      <path d="M120 236 L120 300" stroke="#8a3a0a" stroke-width="3"/><path d="M114 240 L114 300" stroke="#9aa0a8" stroke-width="2" stroke-dasharray="3 3"/>
      ${ht(0.1)}
      ${neck(cx, 172, 214, 40, '#c87a62')}
      ${ears(cx, 132, w, '#d88a70')}
      ${!caught ? '<path d="M164 112 L172 110 L170 140 L162 142Z" fill="#e8c24a" stroke="#0e0f18" stroke-width="1.6"/><path d="M168 108 L170 104" stroke="#555" stroke-width="2"/>' : ''}
      ${head(cx, top, w, h, 0.36, 'url(#t-ys)')}
      ${cheekShade(cx, top, w, h, '#8a4a38')}
      <ellipse cx="96" cy="150" rx="11" ry="7" fill="#ff7a6a" opacity=".35"/><ellipse cx="144" cy="150" rx="11" ry="7" fill="#ff7a6a" opacity=".35"/>
      ${caught
        ? `<path d="M76 118 C72 86 94 66 122 66 C150 66 168 86 164 118 Q162 104 154 96 L150 110 L144 94 L136 108 L128 92 L120 106 L110 92 L104 108 L96 94 L90 110 Q82 104 76 118Z" fill="#2a2420" stroke="${INK}" stroke-width="2.5"/>
           <path d="M100 74 Q104 88 98 100M128 70 Q132 84 128 96" stroke="#6a6460" stroke-width="1.6" fill="none"/>`
        : `<path d="M70 108 Q72 58 120 56 Q168 58 170 108Z" fill="#f2c522" stroke="${INK}" stroke-width="3"/><path d="M66 106 L174 106 L178 116 Q120 108 62 116Z" fill="#d9a812" stroke="${INK}" stroke-width="2.5"/>
           <path d="M120 58 L120 104M96 64 Q92 84 94 104M144 64 Q148 84 146 104" stroke="#d9a812" stroke-width="3" fill="none"/>
           <path d="M84 72 Q100 60 116 60" stroke="#fff6c0" stroke-width="3" fill="none" stroke-linecap="round"/>
           <rect x="108" y="76" width="24" height="16" rx="3" fill="#3a3a40" stroke="${INK}" stroke-width="2"/><rect x="112" y="79" width="16" height="10" rx="2" fill="#fff6d6"/><ellipse cx="120" cy="84" rx="26" ry="16" fill="#fff6d6" opacity=".3" filter="url(#t-yg)"/>`}
      ${brow(94, 122, 112, 119, 5, '#1a1612', 3)}${brow(128, 119, 146, 122, 5, '#1a1612', 3)}
      ${caught ? eye(104, 132, { shape: 'wide' }) + eye(136, 132, { shape: 'wide' }) : `<path d="M96 133 Q104 126 112 133M128 133 Q136 126 144 133" stroke="#1a1416" stroke-width="3" fill="none" stroke-linecap="round"/>`}
      ${nose(120, 130, 18, '#8a4a38')}
      <!-- щётка усов -->
      <path d="M98 158 Q108 150 120 154 Q132 150 142 158 Q140 166 130 164 Q120 160 110 164 Q100 166 98 158Z" fill="#2a2622" stroke="${INK}" stroke-width="1.6"/>
      <g stroke="#7a7470" stroke-width="1">${[102, 108, 114, 126, 132, 138].map(x => `<path d="M${x} 156 l-1 6"/>`).join('')}</g>
      ${caught ? `<ellipse cx="120" cy="172" rx="7" ry="5" fill="#5a2020" stroke="${INK}" stroke-width="1.4"/>` : `<path d="M108 170 Q120 178 132 170" stroke="#6a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
      <!-- карандаш за ухом -->
      ${!caught ? `<path d="M70 120 L62 96" stroke="#e8c24a" stroke-width="5" stroke-linecap="round"/><path d="M62 96 L60 90" stroke="#3a3a40" stroke-width="3"/>` : ''}
      ${caught ? `<g filter="url(#t-yg)" opacity=".9"><path d="M92 140 Q94 156 90 170M148 138 Q144 152 150 166M112 160 Q110 170 114 178" stroke="#6af0a0" stroke-width="5" fill="none"/></g><path d="M92 140 Q94 156 90 170M148 138 Q144 152 150 166" stroke="#b8ffd0" stroke-width="1.6" fill="none"/>` : ''}
      <!-- рука с зелёными пальцами -->
      <g transform="translate(176 262)"><path d="M-18 40 Q-22 10 -6 0 Q10 -6 20 4 L22 40Z" fill="#d88a70" stroke="${INK}" stroke-width="2.4"/>
        ${[-10, -3, 4, 11].map((x, i) => `<path d="M${x} 2 L${x - 1} ${-14 - (i === 1 || i === 2 ? 4 : 0)}" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M${x} 2 L${x - 1} ${-14 - (i === 1 || i === 2 ? 4 : 0)}" stroke="#d88a70" stroke-width="4" stroke-linecap="round"/><circle cx="${x - 1}" cy="${-14 - (i === 1 || i === 2 ? 4 : 0)}" r="3" fill="#6af0a0" opacity=".85" filter="url(#t-yg)"/><circle cx="${x - 1}" cy="${-14 - (i === 1 || i === 2 ? 4 : 0)}" r="1.8" fill="#9affc0"/>`).join('')}
        <path d="M18 6 Q26 0 26 -8" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M18 6 Q26 0 26 -8" stroke="#d88a70" stroke-width="3.6" stroke-linecap="round" fill="none"/></g>
      <!-- связка ключей -->
      <g transform="translate(70 284)"><circle r="9" fill="none" stroke="#9aa0a8" stroke-width="2.4"/>${[[-6, 10, 20], [2, 12, -10], [8, 8, 40]].map(([x, y, a]) => `<path d="M${x} ${y} l0 14 l4 0 l0 -3 l-2 0 l0 -2 l2 0" stroke="#c9cdd2" stroke-width="2.4" fill="none" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`));
  }

  /* ---------- Дзюкити Хаттори: бывший дежурный переезда ---------- */
  function hattori() {
    const cx = 120, top = 96, w = 78, h = 100;
    return uniq(svg(`<defs><radialGradient id="t-hs" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#e0b490"/><stop offset=".7" stop-color="#bc8c68"/><stop offset="1" stop-color="#8a6248"/></radialGradient>
      <radialGradient id="t-hl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff5a3a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a3a" stop-opacity="0"/></radialGradient></defs>
      <!-- сутулые плечи, стёганая жилетка поверх форменной рубашки -->
      <path d="M14 300 L26 248 Q44 222 88 214 L120 226 L152 214 Q196 222 214 248 L226 300Z" fill="#6a7a98" stroke="${INK}" stroke-width="3"/>
      <path d="M40 300 L48 244 L90 220 L104 300ZM200 300 L192 244 L150 220 L136 300Z" fill="#7a7c80" stroke="${INK}" stroke-width="2.5"/>
      ${[250, 266, 282].map(y => `<path d="M46 ${y} L100 ${y + 4}M194 ${y} L140 ${y + 4}" stroke="#5a5c60" stroke-width="1.6"/>`).join('')}
      <path d="M100 218 L120 240 L140 218" stroke="${INK}" stroke-width="2" fill="#8a9ab8"/>
      ${ht(0.12)}
      ${neck(cx, 180, 222, 30, '#b48464')}
      ${ears(cx, 150, w, '#c49474')}
      ${head(cx, top, w, h, 0.3, 'url(#t-hs)')}
      ${cheekShade(cx, top, w, h, '#7a5038')}
      <!-- белая щетина -->
      <g fill="#f2f0ea" opacity=".75">${(() => { const r = Art.tRnd(17); let o = ''; for (let i = 0; i < 90; i++) { const x = 92 + r() * 56, y = 160 + r() * 36, dx = (x - 120) / 30, dy = (y - 196) / 40; if (dx * dx + dy * dy < 1 && !(y < 172 && Math.abs(x - 120) < 10)) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".8"/>`; } return o; })()}</g>
      <path d="M90 166 Q96 186 120 196 Q144 186 150 166" stroke="#e8e4dc" stroke-width="1" fill="none" opacity=".5"/>
      ${brow(96, 142, 112, 136, 4.4, '#e8e4dc', 1)}${brow(128, 136, 144, 142, 4.4, '#e8e4dc', 1)}
      <path d="M100 134 L110 140M140 134 L130 140" stroke="#5a3a2a" stroke-width="1.2" opacity=".6"/>
      ${eye(104, 150, { shape: 'narrow', iris: '#3a2a1e', w: 8 })}${eye(136, 150, { shape: 'narrow', iris: '#3a2a1e', w: 8 })}
      <path d="M94 158 Q100 162 108 160M132 160 Q140 162 146 158M96 162 Q100 166 106 166" stroke="#7a5038" stroke-width="1.2" fill="none"/>
      ${nose(120, 150, 18, '#7a5038')}
      <path d="M108 182 Q120 178 132 183" stroke="#5a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <!-- выцветшая железнодорожная фуражка -->
      <path d="M78 130 Q80 94 120 92 Q160 94 162 130Z" fill="#3a4e78" stroke="${INK}" stroke-width="3"/><path d="M84 108 Q120 96 156 108" stroke="#5a6e98" stroke-width="2" fill="none"/>
      <path d="M78 124 L162 124 L162 132 L78 132Z" fill="#2a3a5a" stroke="${INK}" stroke-width="2"/>
      <path d="M74 130 L166 130 L174 142 Q120 134 66 142Z" fill="#1a2238" stroke="${INK}" stroke-width="2.5"/>
      <path d="M112 104 L120 98 L128 104 L126 116 L114 116Z" fill="#a8946a" stroke="${INK}" stroke-width="1.5"/><path d="M116 108 H124" stroke="#6a5a3a" stroke-width="1.4"/>
      <!-- рука в белой нитяной перчатке держит дужку латунного фонаря; фонарь висит под кулаком -->
      <ellipse cx="70" cy="278" rx="56" ry="40" fill="url(#t-hl)"/>
      <path d="M4 300 Q20 270 52 246 L68 262 Q42 280 32 300Z" fill="#6a7a98" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M44 252 L62 238 L72 252 L56 266Z" fill="#5a6a88" stroke="${INK}" stroke-width="2"/>
      <path d="M62 236 Q70 220 80 238" stroke="#8a6a2a" stroke-width="3" fill="none"/>
      <g transform="translate(71 262)">
        <path d="M-12 -24 L12 -24 L10 -19 L-10 -19Z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/>
        <path d="M-10 -19 L10 -19 L12 14 L-12 14Z" fill="#e8402c" stroke="${INK}" stroke-width="2"/><path d="M-5 -17 L-6 12" stroke="#ffb0a0" stroke-width="2.2" opacity=".7"/>
        <path d="M-10 -19 L-12 14M10 -19 L12 14M0 -19 V14" stroke="#8a6a2a" stroke-width="2"/>
        <path d="M-14 14 L14 14 L12 22 L-12 22Z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/></g>
      <path d="M58 226 Q56 214 66 212 L82 214 Q90 218 86 228 Q80 236 66 236 Q58 234 58 226Z" fill="#f2f0ea" stroke="${INK}" stroke-width="2.2"/>
      <path d="M64 216 Q70 222 64 230M72 214 Q78 222 72 232M80 216 Q85 222 80 230" stroke="#c9c6be" stroke-width="1.4" fill="none"/>`));
  }

  /* ---------- Тиё Мацуока: соба-лавка №8 ---------- */
  function chiyo(o) {
    const cx = 120, top = 86, w = 84, h = 104, smile = !o || o.mood !== 'stern';
    return uniq(svg(`<defs><radialGradient id="t-cs" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#ecc2a0"/><stop offset=".7" stop-color="#cc9a78"/><stop offset="1" stop-color="#9a6e52"/></radialGradient>
      <radialGradient id="t-st" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="40" cy="90" rx="50" ry="70" fill="url(#t-st)"/><ellipse cx="200" cy="70" rx="44" ry="60" fill="url(#t-st)"/>
      <!-- кимоно и тёмно-синий фартук с фамилией -->
      <path d="M6 300 L18 244 Q36 218 86 210 L120 226 L154 210 Q204 218 222 244 L234 300Z" fill="#8a6a5a" stroke="${INK}" stroke-width="3"/>
      <path d="M92 212 L120 246 L148 212" fill="#e8e2d6" stroke="${INK}" stroke-width="2"/>
      <path d="M58 300 L66 236 Q120 250 174 236 L182 300Z" fill="#1d2a4e" stroke="${INK}" stroke-width="3"/>
      <path d="M66 236 L56 214M174 236 L184 214" stroke="#1d2a4e" stroke-width="6"/>
      <text x="120" y="282" text-anchor="middle" font-family="'Noto Serif JP', serif" font-size="26" fill="#f2efe6">松岡</text>
      <!-- закатанные рукава, половник -->
      <path d="M18 270 Q22 256 40 252 L52 268 Q34 276 22 284Z" fill="#cc9a78" stroke="${INK}" stroke-width="2"/><path d="M14 262 Q26 250 44 248" stroke="#e8e2d6" stroke-width="6" stroke-linecap="round"/>
      <path d="M40 258 L70 186" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round"/><path d="M60 186 Q70 172 84 182 Q80 196 66 196Z" fill="#b48a5a" stroke="${INK}" stroke-width="2"/>
      ${ht(0.1)}
      ${neck(cx, 176, 216, 30, '#b8866a')}
      ${ears(cx, 140, w, '#c49070')}
      ${head(cx, top, w, h, 0.28, 'url(#t-cs)')}
      ${cheekShade(cx, top, w, h, '#8a5a40')}
      <ellipse cx="98" cy="156" rx="9" ry="6" fill="#e87a6a" opacity=".3"/><ellipse cx="142" cy="156" rx="9" ry="6" fill="#e87a6a" opacity=".3"/>
      ${brow(96, 128, 112, 126, 3.6, '#6a6460', 2)}${brow(128, 126, 144, 128, 3.6, '#6a6460', 2)}
      ${eye(104, 140, { shape: 'narrow', iris: '#2a1a12', w: 8 })}${eye(136, 140, { shape: 'narrow', iris: '#2a1a12', w: 8 })}
      <path d="M96 146 Q104 150 110 148M130 148 Q136 150 144 146M94 136 L90 132M146 136 L150 132" stroke="#8a5a40" stroke-width="1.2" fill="none"/>
      ${nose(120, 140, 16, '#8a5a40')}
      ${smile ? `<path d="M106 170 Q120 182 134 170 Q120 176 106 170Z" fill="#5a2020" stroke="${INK}" stroke-width="1.6"/><rect x="124" y="171" width="5" height="4" fill="#e8c24a" stroke="#8a6a2a" stroke-width=".8"/>` : `<path d="M108 172 L132 172" stroke="#5a2a22" stroke-width="2.6"/>`}
      <path d="M100 162 Q98 170 102 176M140 162 Q142 170 138 176" stroke="#8a5a40" stroke-width="1.4" fill="none" opacity=".6"/>
      <!-- седые волосы и тэнугуи с синим узором -->
      <path d="M78 132 C74 104 90 84 120 84 C150 84 166 104 162 132 Q158 112 148 106 Q120 100 92 106 Q82 112 78 132Z" fill="#c9c6c0" stroke="${INK}" stroke-width="2.4"/>
      <path d="M74 112 Q76 70 120 68 Q164 70 166 112 Q120 96 74 112Z" fill="#f2f0ea" stroke="${INK}" stroke-width="3"/>
      <g fill="#2a4a8a">${[[92, 90], [108, 80], [126, 78], [144, 84], [100, 100], [118, 92], [138, 96], [154, 100], [84, 102]].map(([x, y]) => `<path d="M${x} ${y} l4 -4 l4 4 l-4 4Z"/>`).join('')}</g>
      <path d="M160 96 Q178 92 182 104 Q172 106 164 108Z" fill="#f2f0ea" stroke="${INK}" stroke-width="2"/>`));
  }

  /* ---------- Хару Кисараги: однокурсник Ютаки ---------- */
  function haru() {
    const cx = 120, top = 70, w = 80, h = 112;
    return uniq(svg(`<defs><radialGradient id="t-hr" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#f0caa8"/><stop offset=".7" stop-color="#d4a682"/><stop offset="1" stop-color="#a87a5a"/></radialGradient></defs>
      <!-- прозрачный зонт: купол над головой, трость сбоку от головы, держит правой рукой -->
      ${Art.rainLines(0, 70, 240, 230, 22, '#b9c8ff', 3)}
      <g transform="rotate(-9 184 6)">
        <path d="M10 62 Q184 -52 358 62 Q184 30 10 62Z" fill="#dfe8f0" opacity=".38" stroke="#8aa0b8" stroke-width="2"/>
        <path d="M10 62 Q32 70 54 58 Q76 68 98 54 Q120 64 142 50 Q164 60 184 46" stroke="#8aa0b8" stroke-width="1.6" fill="none"/>
        ${[22, 64, 106, 146].map(x => `<path d="M184 4 Q${(184 + x) / 2} ${8 + (184 - x) * 0.06} ${x} ${60 - (184 - x) * 0.02 - (x > 140 ? 6 : 0)}" stroke="#8aa0b8" stroke-width="1.2" fill="none" opacity=".75"/>`).join('')}
        <path d="M184 -2 V8" stroke="#5a5e66" stroke-width="4" stroke-linecap="round"/></g>
      <!-- чёрный гакуран, ворот расстёгнут -->
      <path d="M8 300 L20 244 Q38 216 88 208 L120 222 L152 208 Q202 216 220 244 L232 300Z" fill="#14141a" stroke="${INK}" stroke-width="3"/>
      <path d="M8 300 L20 244 Q30 228 50 218 L44 300Z" fill="#3a3a46" opacity=".5"/>
      <path d="M92 208 L104 230 L120 222 L136 230 L148 208" fill="#22222a" stroke="${INK}" stroke-width="2"/><path d="M106 224 L120 300 L134 224" fill="#f2f0ea" stroke="${INK}" stroke-width="1.6"/>
      <g fill="#c9a24a" stroke="${INK}" stroke-width="1">${[250, 272, 294].map(y => `<circle cx="${116 - (y - 250) * 0.02}" cy="${y}" r="3"/>`).join('')}</g>
      ${sakura(70, 250, 1)}
      ${ht(0.12)}
      ${neck(cx, 170, 214, 26, '#c49470')}
      ${ears(cx, 130, w, '#d4a07c')}
      ${head(cx, top, w, h, 0.24, 'url(#t-hr)')}
      ${cheekShade(cx, top, w, h, '#8a5e44')}
      ${eye(104, 132, { iris: '#2a1f19', red: true })}${eye(136, 132, { iris: '#2a1f19', red: true })}
      ${brow(94, 120, 112, 124, 3.4, '#1a1416', 1)}${brow(128, 124, 146, 120, 3.4, '#1a1416', 1)}
      <path d="M96 140 Q104 144 112 141M128 141 Q136 144 144 140" stroke="#c87a6a" stroke-width="1.6" fill="none"/>
      ${nose(120, 132, 18, '#9a6a4a')}
      <path d="M110 166 Q120 163 130 166" stroke="#7d3f33" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- мокрые чёрные волосы -->
      <path d="M78 134 C70 88 92 62 122 62 C154 62 170 90 162 134 L156 112 L152 124 L146 100 L138 118 L132 96 L122 116 L112 96 L104 118 L96 100 L90 124 Z" fill="#14121a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M96 76 Q110 68 126 70M140 78 Q150 88 154 104" stroke="#4a4a62" stroke-width="2" fill="none"/>
      <path d="M150 104 l2 8M98 110 l-2 8" stroke="#9fd7ff" stroke-width="2" stroke-linecap="round"/>
      <!-- трость зонта идёт вдоль правого плеча к кулаку, мимо головы -->
      <path d="M184 6 L186 262" stroke="#c9cdd2" stroke-width="3.4"/><path d="M182 6 L184 262" stroke="#ffffff" stroke-width="1" opacity=".6"/>
      <path d="M186 268 Q187 290 176 292 Q166 292 166 282" stroke="#2a2a30" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M236 300 Q226 276 206 262 L190 276 Q206 288 210 300Z" fill="#1c1c24" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M200 252 Q210 248 212 258 L210 272 Q200 280 188 276 Q176 270 176 260 Q178 250 190 248Z" fill="#d4a682" stroke="${INK}" stroke-width="2.2"/>
      <path d="M180 256 Q186 254 194 256M180 263 Q186 261 194 264M182 270 Q188 269 194 271" stroke="#9a6a4a" stroke-width="1.3" fill="none"/>`));
  }

  /* ---------- Гото: сапожник ---------- */
  function goto() {
    const cx = 120, top = 80, w = 82, h = 108;
    return uniq(svg(`<defs><radialGradient id="t-gs" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#e2b08c"/><stop offset=".7" stop-color="#c08a64"/><stop offset="1" stop-color="#8e6044"/></radialGradient></defs>
      <path d="M6 300 L18 242 Q36 216 86 208 L120 222 L154 208 Q204 216 222 242 L234 300Z" fill="#5a6a5a" stroke="${INK}" stroke-width="3"/>
      <!-- кожаный фартук в пятнах ваксы -->
      <path d="M62 300 L68 232 Q120 246 172 232 L178 300Z" fill="#7a4a2a" stroke="${INK}" stroke-width="3"/><path d="M68 232 L58 210M172 232 L182 210" stroke="#5a3418" stroke-width="5"/>
      ${[[90, 262, 9], [140, 276, 7], [116, 290, 6], [154, 252, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#1a120c" opacity=".55"/>`).join('')}
      <path d="M80 246 Q120 256 160 246" stroke="#9a6a42" stroke-width="2" fill="none"/>
      ${ht(0.12)}
      ${neck(cx, 172, 214, 30, '#b4825e')}
      ${ears(cx, 136, w, '#c49070')}
      ${head(cx, top, w, h, 0.3, 'url(#t-gs)')}
      ${cheekShade(cx, top, w, h, '#7a4e34')}
      ${brow(94, 124, 112, 122, 4, '#6a625a', 2)}${brow(128, 122, 146, 124, 4, '#6a625a', 2)}
      <path d="M94 134 Q104 128 112 134M128 134 Q136 128 146 134" stroke="#1a1416" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M92 140 Q98 144 106 142M134 142 Q142 144 148 140" stroke="#7a4e34" stroke-width="1.2" fill="none"/>
      ${nose(120, 134, 18, '#7a4e34')}
      <path d="M106 166 Q120 174 134 166" stroke="#6a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M100 150 Q96 162 102 172M140 150 Q144 162 138 172" stroke="#7a4e34" stroke-width="1.6" fill="none" opacity=".6"/>
      <!-- плоская кепка и очки-лупы на лбу -->
      <path d="M76 112 Q76 78 120 76 Q160 78 166 104 L180 112 Q150 116 76 116Z" fill="#4a4a52" stroke="${INK}" stroke-width="3"/>
      <path d="M88 86 Q120 78 152 90" stroke="#6a6a74" stroke-width="2" fill="none"/><path d="M118 78 L120 112" stroke="#3a3a42" stroke-width="2"/>
      <g transform="translate(0 0)"><circle cx="102" cy="114" r="10" fill="#9fd7ff" opacity=".45" stroke="${INK}" stroke-width="2.4"/><circle cx="138" cy="114" r="10" fill="#9fd7ff" opacity=".45" stroke="${INK}" stroke-width="2.4"/><path d="M112 114 L128 114M92 114 L80 112M148 114 L160 112" stroke="${INK}" stroke-width="2.4"/><path d="M96 110 Q100 106 104 108" stroke="#fff" stroke-width="1.6" fill="none"/></g>
      <!-- щётка в руке -->
      <g transform="translate(184 262) rotate(-20)"><path d="M-20 40 Q-24 12 -8 4 Q8 0 18 10 L20 40Z" fill="#c08a64" stroke="${INK}" stroke-width="2.4"/><rect x="-14" y="-18" width="32" height="14" rx="3" fill="#8a5a2a" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-12 + i * 4} -4 v8" stroke="#2a1a10" stroke-width="2"/>`).join('')}</g>`));
  }

  /* ---------- Дзюн: служащий станции ---------- */
  function jun() {
    const cx = 120, top = 74, w = 78, h = 112;
    return uniq(svg(`<defs><radialGradient id="t-js" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#f2cca8"/><stop offset=".7" stop-color="#d6a682"/><stop offset="1" stop-color="#a87a5a"/></radialGradient></defs>
      ${suit('#1d2a4e', '#141e3a', '#24335c', '#c8302a')}
      <path d="M150 232 L172 228 L174 240 L152 244Z" fill="#d9b44a" stroke="${INK}" stroke-width="1.6"/>
      ${ht(0.12)}
      ${neck(cx, 172, 212, 26, '#c49470')}
      ${ears(cx, 132, w, '#d4a07c')}
      ${head(cx, top, w, h, 0.26, 'url(#t-js)')}
      ${cheekShade(cx, top, w, h, '#8a5e44')}
      ${eye(104, 134, { shape: 'wide', iris: '#2a1f19', look: 2 })}${eye(136, 134, { shape: 'wide', iris: '#2a1f19', look: 2 })}
      ${brow(94, 120, 112, 116, 3.6, '#1a1416', 3)}${brow(128, 116, 146, 120, 3.6, '#1a1416', 3)}
      ${nose(120, 134, 18, '#9a6a4a')}
      <path d="M110 166 Q115 162 120 165 Q125 162 130 166" stroke="#7d3f33" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M150 112 Q156 120 152 126 Q146 122 150 112Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width="1.4"/>
      <path d="M84 120 Q82 104 92 98 L148 98 Q158 104 156 120" fill="#1a1416" stroke="${INK}" stroke-width="2"/>
      <!-- фуражка с красным кантом -->
      <path d="M76 104 Q80 64 120 62 Q160 64 164 104Z" fill="#1d2a4e" stroke="${INK}" stroke-width="3"/><path d="M78 96 L162 96" stroke="#c8302a" stroke-width="4"/>
      <path d="M72 104 L168 104 L176 116 Q120 108 64 116Z" fill="#0e1428" stroke="${INK}" stroke-width="2.5"/>
      <path d="M110 70 L120 64 L130 70 L128 84 L112 84Z" fill="#d9b44a" stroke="${INK}" stroke-width="1.5"/>
      <!-- мегафон опущен к бедру: рука в белой перчатке держит пистолетную рукоять -->
      <path d="M2 300 Q14 280 44 266 L60 282 Q34 290 26 300Z" fill="#1d2a4e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <g transform="translate(78 250) rotate(14)">
        <path d="M-4 -8 L-58 -24 L-58 24 L-4 8Z" fill="#f2f2f2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M-52 -22 L-52 22" stroke="#d8d8d8" stroke-width="2"/>
        <ellipse cx="-60" cy="0" rx="6" ry="25" fill="#c8302a" stroke="${INK}" stroke-width="2"/><ellipse cx="-61" cy="0" rx="3" ry="19" fill="#5a1410"/>
        <rect x="-4" y="-9" width="16" height="18" rx="4" fill="#e0e0e0" stroke="${INK}" stroke-width="2"/>
        <path d="M-14 8 L-10 30 L-2 30 L-4 8Z" fill="#2a2a30" stroke="${INK}" stroke-width="1.8"/></g>
      <path d="M50 270 Q50 258 60 256 L76 258 Q84 262 82 274 Q78 286 64 286 Q52 284 50 270Z" fill="#fbfbf8" stroke="${INK}" stroke-width="2.2"/>
      <path d="M58 262 Q64 266 60 274M66 260 Q72 266 68 276M74 262 Q79 268 75 276" stroke="#c9c6be" stroke-width="1.3" fill="none"/>`));
  }

  /* ---------- Фонарщик: шинель дежурного 1950-х, светящаяся маска, цепь, красный фонарь ---------- */
  function lantern() {
    return uniq(svg(`<defs><radialGradient id="t-lg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6af0a0" stop-opacity=".55"/><stop offset="1" stop-color="#6af0a0" stop-opacity="0"/></radialGradient>
      <radialGradient id="t-lr" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff3a2a" stop-opacity=".75"/><stop offset="1" stop-color="#ff3a2a" stop-opacity="0"/></radialGradient>
      <linearGradient id="t-lc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3a5a"/><stop offset=".5" stop-color="#1a2440"/><stop offset="1" stop-color="#0c1222"/></linearGradient>
      <filter id="t-lb" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <rect width="240" height="300" fill="#05070c" opacity=".35"/>
      <ellipse cx="120" cy="120" rx="80" ry="90" fill="url(#t-lg)"/>
      <!-- шинель с рваными краями -->
      <path d="M0 300 L10 236 Q30 206 84 198 L120 214 L156 198 Q210 206 230 236 L240 300Z" fill="url(#t-lc)" stroke="${INK}" stroke-width="3"/>
      <path d="M84 198 L100 300M156 198 L140 300" stroke="#0a0e1a" stroke-width="3"/><g fill="#c9a24a" stroke="${INK}" stroke-width="1">${[234, 256, 278].map(y => `<circle cx="104" cy="${y}" r="3.4"/><circle cx="136" cy="${y}" r="3.4"/>`).join('')}</g>
      <path d="M86 198 L120 226 L154 198 L146 192 L120 212 L94 192Z" fill="#22304e" stroke="${INK}" stroke-width="2"/>
      <path d="M112 226 L128 226 L126 240 L114 240Z" fill="#e8781e"/><path d="M112 232 H128" stroke="#d8dde4" stroke-width="2"/>
      <!-- цепь на плечах -->
      ${Array.from({ length: 14 }, (_, i) => { const t = i / 13, x = 24 + t * 192, y = 230 - Math.sin(t * Math.PI) * 26; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="4.2" fill="none" stroke="#8a8f98" stroke-width="2.6" transform="rotate(${(i % 2 ? 60 : 0) + (t - 0.5) * 50} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')}
      <!-- маска: гладкое белое лицо, пустые глазницы, нарисованный рот; всё светится -->
      <path d="M120 74 C150 74 164 96 164 126 C164 160 146 184 120 186 C94 184 76 160 76 126 C76 96 90 74 120 74Z" fill="#e8f6ee" stroke="${INK}" stroke-width="3"/>
      <path d="M120 74 C150 74 164 96 164 126 C164 160 146 184 120 186" fill="none" stroke="#6af0a0" stroke-width="6" opacity=".5" filter="url(#t-lb)"/>
      <path d="M96 120 Q104 110 114 120 Q104 132 96 120Z M126 120 Q136 110 144 120 Q136 132 126 120Z" fill="#020304"/>
      <path d="M104 160 Q120 164 136 160" stroke="#2a3a32" stroke-width="2" fill="none"/>
      <path d="M118 128 Q116 142 120 146" stroke="#b8d8c8" stroke-width="1.6" fill="none"/>
      <path d="M86 112 Q90 92 104 86" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none"/>
      <!-- фуражка дежурного -->
      <path d="M74 98 Q78 60 120 58 Q162 60 166 98Z" fill="#1a2440" stroke="${INK}" stroke-width="3"/>
      <path d="M70 98 L170 98 L178 110 Q120 102 62 110Z" fill="#0c1222" stroke="${INK}" stroke-width="2.5"/>
      <path d="M110 66 L120 60 L130 66 L128 80 L112 80Z" fill="#8a7a5a" stroke="${INK}" stroke-width="1.5"/>
      <!-- поднятый красный фонарь: свет ровный -->
      <ellipse cx="196" cy="96" rx="58" ry="58" fill="url(#t-lr)"/>
      <path d="M168 300 L180 200 Q184 170 196 150" stroke="${INK}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M168 300 L180 200 Q184 170 196 150" stroke="#1a2440" stroke-width="17" stroke-linecap="round" fill="none"/>
      <path d="M186 150 Q186 136 200 136 Q212 138 208 152Z" fill="#e8f6ee" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(198 104)"><path d="M-8 -22 Q0 -34 8 -22" stroke="#5a5e66" stroke-width="3" fill="none"/>
        <path d="M-13 -20 L13 -20 L11 -15 L-11 -15Z" fill="#3a3e46" stroke="${INK}" stroke-width="2"/>
        <path d="M-11 -15 L11 -15 L13 16 L-13 16Z" fill="#ff3a2a" stroke="${INK}" stroke-width="2"/><path d="M-5 -13 L-6 14" stroke="#ffc0b0" stroke-width="2.4"/>
        <path d="M-15 16 L15 16 L13 24 L-13 24Z" fill="#3a3e46" stroke="${INK}" stroke-width="2"/><path d="M14 20 L18 24" stroke="#5a5e66" stroke-width="2"/></g>`));
  }

  Object.assign(window.Art, { ryuto, kumagai, yamabuki, hattori, chiyo, haru, goto, jun, lantern, tSakura: sakura });
})();

/* ================= МЕСТО 1: ПЕРЕЕЗД ВАТАРИ-ДООРИ, СХЕМА ДТП, БУДКА ПОД УЛЬТРАФИОЛЕТОМ ================= */
(function () {
  const { svg, INK } = Art, uniq = Art.tUniq, VB = '0 0 960 540';
  const seg = (...a) => Art.seg(...a);

  // маленький сутулый Хаттори у дзидзо: шагающий силуэт из «мышц», фонарь низко
  function hattoriSmall(x, y, k) {
    const sk = '#c49474';
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <ellipse cx="0" cy="118" rx="30" ry="5" fill="#000" opacity=".4"/>
      ${seg(-6, 62, -8, 116, 11, 9, 1, '#3a3e48', '#22242c', '#5a5e6a', 2)}${seg(6, 62, 8, 116, 11, 9, 1, '#34383f', '#1e2026', null, 2)}
      <path d="M-12 116 L-2 116 L-1 121 L-15 121Z M4 116 L14 116 L16 121 L3 121Z" fill="#141416" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-16 22 Q-20 44 -14 66 L14 66 Q20 44 16 22 Q0 14 -16 22Z" fill="#7a7c80" stroke="${INK}" stroke-width="2"/>
      <path d="M-10 26 L-8 64M10 26 L8 64" stroke="#5a5c60" stroke-width="1.4"/>
      ${seg(-14, 26, -20, 52, 9, 7, 1, '#6a7a98', '#4a5a78', null, 1.8)}${seg(-20, 52, -18, 74, 7, 6, 0, '#6a7a98', '#4a5a78', null, 1.8)}
      <path d="M-22 74 Q-18 70 -14 74 L-14 80 L-22 80Z" fill="#f2f0ea" stroke="${INK}" stroke-width="1.4"/>
      <g transform="translate(-18 84)"><path d="M-5 -4 Q0 -10 5 -4" stroke="#8a6a2a" stroke-width="1.6" fill="none"/><rect x="-6" y="-4" width="12" height="16" fill="#ff3a2a" stroke="${INK}" stroke-width="1.5"/><rect x="-7" y="12" width="14" height="3" fill="#c9a24a"/></g>
      <circle cx="-18" cy="92" r="22" fill="#ff3a2a" opacity=".25" filter="url(#g-soft6)"/>
      ${seg(14, 26, 18, 52, 9, 7, 1, '#5a6a88', '#3a4a68', null, 1.8)}
      <path d="M-4 10 L4 10 L4 20 L-4 20Z" fill="${sk}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-2 -10 C8 -10 12 -2 11 6 C10 14 4 18 0 18 C-6 18 -11 12 -11 4 C-11 -4 -8 -10 -2 -10Z" fill="${sk}" stroke="${INK}" stroke-width="2"/>
      <path d="M-14 -6 Q-12 -20 0 -20 Q12 -20 14 -6Z" fill="#3a4e78" stroke="${INK}" stroke-width="2"/><path d="M-16 -6 L16 -6 L18 -2 Q0 -4 -18 -2Z" fill="#1a2238" stroke="${INK}" stroke-width="1.5"/>
      <path d="M4 4 l3 0" stroke="#111" stroke-width="1.6"/><path d="M-4 12 Q0 14 5 12" stroke="#e8e4dc" stroke-width="1.6" fill="none"/></g>`;
  }
  // дзидзо: каменная фигурка, красная шапочка и слюнявчик
  const jizo = (x, y) => `<g transform="translate(${x} ${y})">
    <path d="M-30 74 L30 74 L26 84 L-26 84Z" fill="#6a6a64" stroke="${INK}" stroke-width="2"/>
    <path d="M-18 74 Q-22 30 -14 14 Q0 4 14 14 Q22 30 18 74Z" fill="#9a9890" stroke="${INK}" stroke-width="2.4"/>
    <path d="M-14 14 Q-16 -6 0 -8 Q16 -6 14 14 Q0 20 -14 14Z" fill="#a8a69e" stroke="${INK}" stroke-width="2.4"/>
    <path d="M-6 4 Q-3 2 0 4M3 4 Q6 2 9 4" stroke="#4a4a44" stroke-width="1.6" fill="none"/><path d="M-2 10 Q1 12 4 10" stroke="#4a4a44" stroke-width="1.4" fill="none"/>
    <path d="M-16 -2 Q-16 -18 0 -20 Q16 -18 16 -2 Q0 -6 -16 -2Z" fill="#c8302a" stroke="${INK}" stroke-width="2"/>
    <path d="M-16 18 L16 18 L4 44 L-4 44Z" fill="#c8302a" stroke="${INK}" stroke-width="2"/><path d="M-10 22 L10 22" stroke="#e8605a" stroke-width="2"/>
    <rect x="-24" y="58" width="16" height="12" fill="#e9e2cf" stroke="${INK}" stroke-width="1.4"/><path d="M-21 62 H-11M-21 66 H-14" stroke="#555" stroke-width="1"/></g>`;

  function crossingScene(sol) {
    sol = sol || {};
    const extra = `
      <!-- будка дежурного во весь рост -->
      <path d="M22 84 L218 84 L226 74 L14 74Z" fill="#4a4e54" stroke="${INK}" stroke-width="3"/>
      <rect x="30" y="84" width="182" height="318" fill="url(#t-booth)" stroke="${INK}" stroke-width="3"/>
      ${Array.from({ length: 14 }, (_, i) => `<path d="M30 ${100 + i * 22} H212" stroke="#5a5e64" stroke-width="1.2" opacity=".6"/>`).join('')}
      <rect x="40" y="90" width="150" height="38" rx="3" fill="#e9e6dc" stroke="${INK}" stroke-width="2.4"/><rect x="44" y="94" width="142" height="30" fill="none" stroke="#1d4a8a" stroke-width="1.6"/>
      <text x="115" y="106" text-anchor="middle" font-family="Oswald, sans-serif" font-size="9" fill="#1d4a8a">ПЕРЕЕЗД АВТОМАТИЗИРОВАН</text><text x="115" y="119" text-anchor="middle" font-family="Oswald, sans-serif" font-size="9" fill="#1d4a8a">РЮТО ХОЛДИНГС · 2019</text>
      <text x="56" y="142" font-family="Caveat, cursive" font-size="13" fill="#f2f0ea" opacity=".85" transform="rotate(-3 56 142)">Хаттори-сан, возвращайтесь!</text>
      <!-- заколоченное окно -->
      <rect x="42" y="186" width="58" height="72" fill="#14161c" stroke="${INK}" stroke-width="2.4"/>
      ${[0, 1, 2, 3].map(i => `<path d="M36 ${194 + i * 17} L106 ${190 + i * 17} L106 ${202 + i * 17} L36 ${206 + i * 17}Z" fill="${i % 2 ? '#7a5a3a' : '#8a6a44'}" stroke="${INK}" stroke-width="1.6"/><circle cx="42" cy="${200 + i * 17}" r="1.4" fill="#333"/><circle cx="100" cy="${196 + i * 17}" r="1.4" fill="#333"/>`).join('')}
      <!-- дверь, косяк с трафаретом, навесной замок на петле -->
      <rect x="114" y="168" width="82" height="234" fill="#3a3e46" stroke="${INK}" stroke-width="2.4"/><rect x="120" y="174" width="70" height="228" fill="#5a5e66" stroke="${INK}" stroke-width="2"/>
      <path d="M124 180 H186 V250 H124Z M124 262 H186 V396 H124Z" fill="none" stroke="#4a4e56" stroke-width="2"/>
      <text x="108" y="300" font-family="Oswald, sans-serif" font-size="9" fill="#e9e6dc" opacity=".8" transform="rotate(-90 108 300)">ПРОЁМ 1900 мм</text>
      <rect x="180" y="276" width="20" height="8" fill="#8a8f98" stroke="${INK}" stroke-width="1.6"/><rect x="196" y="272" width="10" height="16" fill="#8a8f98" stroke="${INK}" stroke-width="1.6"/>
      <path d="M198 288 Q198 280 204 280 Q210 280 210 288" stroke="#c9cdd2" stroke-width="2.6" fill="none"/><rect x="196" y="288" width="16" height="14" rx="2" fill="#c9a24a" stroke="${INK}" stroke-width="1.6"/>
      <path d="M204 302 L212 322 L200 324Z" fill="#f2c522" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="132" cy="290" r="4" fill="#8a8f98" stroke="${INK}" stroke-width="1.4"/>
      <!-- релейный шкаф на столбе -->
      <rect x="634" y="292" width="10" height="70" fill="#4a4e56" stroke="${INK}" stroke-width="2"/>
      <rect x="598" y="186" width="82" height="112" rx="4" fill="url(#t-cab)" stroke="${INK}" stroke-width="3"/>
      <rect x="606" y="194" width="66" height="96" rx="2" fill="none" stroke="#5a6068" stroke-width="2"/><path d="M639 194 V290" stroke="#5a6068" stroke-width="2"/>
      <rect x="610" y="204" width="26" height="12" fill="#f2c522" stroke="${INK}" stroke-width="1.4"/><text x="623" y="213" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" fill="#111">П-3</text>
      <path d="M612 230 L632 230M612 236 L628 236" stroke="#3a3e46" stroke-width="2"/><path d="M646 260 Q652 252 658 260" stroke="#c9cdd2" stroke-width="2.6" fill="none"/>
      <path d="M598 186 L680 186 L676 178 L602 178Z" fill="#6a7078" stroke="${INK}" stroke-width="2"/>
      <!-- следы шин и меловые номерки -->
      <path d="M236 452 Q300 436 380 414 L392 422 Q312 446 244 462Z" fill="#050506" opacity=".85"/>
      <path d="M266 472 Q340 452 420 430 L434 438 Q352 462 274 482Z" fill="#050506" opacity=".85"/>
      ${[[262, 430, 1], [352, 406, 2], [420, 458, 3]].map(([x, y, n]) => `<g transform="translate(${x} ${y}) rotate(-12)"><path d="M-12 -10 H12 V10 H-12Z" fill="none" stroke="#f2f0ea" stroke-width="2.4" opacity=".85"/><text y="6" text-anchor="middle" font-family="Caveat, cursive" font-size="18" fill="#f2f0ea" opacity=".9">${n}</text></g>`).join('')}
      <!-- цветы, банка колы и фото в рамке -->
      <g transform="translate(790 470)">
        <path d="M-40 50 L40 50 L30 62 L-30 62Z" fill="#000" opacity=".3"/>
        ${[[-24, -30, '#f2f0ea'], [-10, -40, '#e8e2f0'], [6, -34, '#f6f2e6'], [-30, -16, '#f2c8d4'], [16, -20, '#f2f0ea'], [-4, -24, '#fff6d6']].map(([x, y, c]) => `<path d="M${x} ${y} l-8 -6 l4 -10 l8 2 l6 -8 l6 8 l-2 10Z" fill="${c}" stroke="${INK}" stroke-width="1.4"/><circle cx="${x + 4}" cy="${y - 6}" r="2" fill="#e8a23a"/>`).join('')}
        <path d="M-14 -10 L-6 40M0 -14 L0 40M10 -10 L6 40" stroke="#2f6a3a" stroke-width="3"/><path d="M-22 18 L20 18 L14 40 L-16 40Z" fill="#f2efe6" stroke="${INK}" stroke-width="1.6"/>
        <rect x="30" y="10" width="14" height="28" rx="2" fill="#c8302a" stroke="${INK}" stroke-width="1.6"/><path d="M32 20 Q37 16 42 20" stroke="#fff" stroke-width="1.6" fill="none"/>
        <g transform="translate(-74 2) rotate(-6)"><rect x="0" y="0" width="38" height="46" fill="#2a2018" stroke="${INK}" stroke-width="2"/><rect x="4" y="4" width="30" height="38" fill="#9ab0c8"/><circle cx="19" cy="18" r="7" fill="#d4a682"/><path d="M12 14 Q19 6 26 14" fill="#5a3a24"/><path d="M8 42 Q19 28 30 42Z" fill="#14141a"/><path d="M0 0 L38 46" stroke="#0e0f18" stroke-width="5"/></g>
      </g>
      <!-- через дорогу: дзидзо и Хаттори -->
      ${jizo(862, 316)}${hattoriSmall(924, 296, 0.86)}`;
    return uniq(svg(`<defs><linearGradient id="t-booth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8e94"/><stop offset=".7" stop-color="#70747a"/><stop offset="1" stop-color="#55595e"/></linearGradient>
      <linearGradient id="t-cab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa0a8"/><stop offset="1" stop-color="#6a7078"/></linearGradient></defs>
      ${Art.tCrossing({ extra })}`, VB));
  }

  /* ---------- схема ДТП дорожного отдела (вид сверху) ---------- */
  function skidMap() {
    return uniq(svg(`<rect width="640" height="400" fill="#f4efe0"/><rect x="8" y="8" width="624" height="384" fill="none" stroke="#2a2a2a" stroke-width="2"/>
      <text x="20" y="32" font-family="Oswald, sans-serif" font-size="15" fill="#1a1a1a">СХЕМА ДТП · ПЕРЕЕЗД П-3 ВАТАРИ-ДООРИ · 09.11 · 0:20</text>
      <!-- пути поперёк -->
      <rect x="20" y="70" width="600" height="58" fill="#d8cfbc"/>
      ${Array.from({ length: 30 }, (_, i) => `<rect x="${24 + i * 20}" y="72" width="8" height="54" fill="#a89a80"/>`).join('')}
      ${[82, 98, 104, 120].map(y => `<path d="M20 ${y} H620" stroke="#4a4a4a" stroke-width="2.4"/>`).join('')}
      <!-- дорога к путям -->
      <rect x="230" y="128" width="150" height="250" fill="#d9d6ce" stroke="#555" stroke-width="1.6"/><path d="M305 140 V370" stroke="#c9a24a" stroke-width="2" stroke-dasharray="12 10"/>
      <!-- шлагбаумы -->
      <path d="M226 140 L300 140" stroke="#c8302a" stroke-width="5" stroke-dasharray="10 8"/><circle cx="226" cy="140" r="5" fill="#2a2a2a"/>
      <path d="M262 140 L282 128 M282 128 L300 148" stroke="#c8302a" stroke-width="3"/>
      <text x="166" y="146" font-family="Oswald, sans-serif" font-size="12" fill="#c8302a">В-1</text>
      <path d="M384 140 L320 140" stroke="#c8302a" stroke-width="5" stroke-dasharray="10 8"/><circle cx="384" cy="140" r="5" fill="#2a2a2a"/>
      <!-- будка справа от дороги -->
      <rect x="392" y="190" width="56" height="56" fill="#8a8e94" stroke="#2a2a2a" stroke-width="2"/><text x="420" y="223" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#fff">БУДКА</text>
      <!-- где стояла машина: пунктир, сухое пятно -->
      <defs><pattern id="t-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V8" stroke="#8a7a5a" stroke-width="2"/></pattern></defs>
      <rect x="318" y="196" width="52" height="104" fill="url(#t-hatch)" opacity=".8"/>
      <rect x="320" y="198" width="48" height="100" rx="8" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-dasharray="6 4"/>
      <path d="M344 198 L344 186" stroke="#1a1a1a" stroke-width="1.4"/><text x="344" y="182" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#1a1a1a">нос</text>
      <path d="M470 198 V140" stroke="#1a1a1a" stroke-width="1.2"/><path d="M466 146 L470 140 L474 146M466 192 L470 198 L474 192" stroke="#1a1a1a" stroke-width="1.2" fill="none"/><text x="478" y="174" font-family="Oswald, sans-serif" font-size="12" fill="#1a1a1a">8 м</text>
      <text x="450" y="270" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#5a4a2a">сухое пятно 2×4 м</text><path d="M448 266 L372 254" stroke="#5a4a2a" stroke-width="1"/>
      <!-- пробуксовка -->
      <rect x="324" y="300" width="6" height="26" fill="#1a1a1a"/><rect x="358" y="300" width="6" height="26" fill="#1a1a1a"/>
      <text x="380" y="322" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#1a1a1a">пробуксовка, 3 м</text>
      <text x="236" y="176" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#1a1a1a" transform="rotate(-90 236 176)"> </text>
      <text x="80" y="200" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#1a1a1a">тормозного</text><text x="80" y="215" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#1a1a1a">следа нет</text><path d="M146 206 L318 180" stroke="#1a1a1a" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="20" y="360" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" fill="#5a5a5a">* Дождь — с 23:40 (метеопост вокзала)</text>
      <rect x="430" y="330" width="190" height="52" fill="#fff" stroke="#c8302a" stroke-width="2"/><text x="440" y="348" font-family="Oswald, sans-serif" font-size="11" fill="#c8302a">ВЫВОД ДОРОЖНОГО ОТДЕЛА:</text>
      <text x="440" y="362" font-family="Zen Kaku Gothic New, sans-serif" font-size="10.5" fill="#1a1a1a">водитель в нетрезвом виде пытался</text><text x="440" y="375" font-family="Zen Kaku Gothic New, sans-serif" font-size="10.5" fill="#1a1a1a">проскочить перед поездом</text>`, '0 0 640 400'));
  }

  /* ---------- будка изнутри под ультрафиолетом ---------- */
  const BOOTH_MARKS = [{ x: 88, y: 218, r: 18 }, { x: 228, y: 362, r: 34 }, { x: 410, y: 300, r: 18 }, { x: 92, y: 168, r: 16 }];
  function boothUV(lit) {
    const g = lit ? '#7affb0' : 'none';
    const glow = (s) => lit ? `<g filter="url(#g-glow)">${s}</g>` : '';
    return uniq(svg(`<defs><linearGradient id="t-bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit ? '#1a1240' : '#4a4e56'}"/><stop offset="1" stop-color="${lit ? '#0c0820' : '#2a2c32'}"/></linearGradient></defs>
      <rect width="560" height="420" fill="url(#t-bw)"/>
      <path d="M0 330 L560 330 L560 420 L0 420Z" fill="${lit ? '#120c2a' : '#3a3a3e'}"/>
      <!-- открытая дверь слева, ручка изнутри, замок на внешней петле -->
      <path d="M20 40 L120 60 L120 380 L20 410Z" fill="${lit ? '#241a4a' : '#5a5e66'}" stroke="${INK}" stroke-width="3"/>
      <rect x="70" y="212" width="30" height="12" rx="4" fill="${lit ? '#3a2a6a' : '#8a8f98'}" stroke="${INK}" stroke-width="2"/>
      <rect x="80" y="150" width="22" height="8" fill="${lit ? '#3a2a6a' : '#8a8f98'}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M86 158 Q86 150 92 150 Q98 150 98 158" stroke="${lit ? '#5a4a8a' : '#c9cdd2'}" stroke-width="2.6" fill="none"/><rect x="84" y="158" width="16" height="14" rx="2" fill="${lit ? '#4a3a1a' : '#c9a24a'}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M92 172 L104 196 L86 198Z" fill="${lit ? '#4a4a1a' : '#f2c522'}" stroke="${INK}" stroke-width="1.4"/><text x="95" y="190" text-anchor="middle" font-family="Oswald, sans-serif" font-size="5" fill="#111" transform="rotate(20 95 190)">РЮТО-СЭН</text>
      <!-- стол дежурного, крючок, телефон, заколоченное окно -->
      <rect x="400" y="90" width="130" height="90" fill="${lit ? '#120a24' : '#1a1c22'}" stroke="${INK}" stroke-width="2"/>${[0, 1, 2].map(i => `<rect x="396" y="${98 + i * 26}" width="138" height="14" fill="${lit ? '#2a1a3a' : '#7a5a3a'}" stroke="${INK}" stroke-width="1.4"/>`).join('')}
      <rect x="420" y="230" width="130" height="14" fill="${lit ? '#2a1a3a' : '#5a3a24'}" stroke="${INK}" stroke-width="2"/><path d="M430 244 V330M540 244 V330" stroke="${lit ? '#2a1a3a' : '#4a2a18'}" stroke-width="6"/>
      <path d="M470 210 Q470 196 484 196 L496 196 Q506 196 506 210 L506 230 L470 230Z" fill="${lit ? '#1a1030' : '#1a1a1a'}" stroke="${INK}" stroke-width="2"/>
      <path d="M300 120 L300 138 Q300 144 306 144" stroke="${lit ? '#3a2a5a' : '#9aa0a8'}" stroke-width="3" fill="none"/>
      <!-- люк в полу со скобами -->
      <ellipse cx="330" cy="356" rx="90" ry="30" fill="${lit ? '#0a0614' : '#141418'}" stroke="${INK}" stroke-width="3"/>
      <path d="M248 346 Q330 300 420 340 L412 352 Q330 318 256 356Z" fill="${lit ? '#2a1a4a' : '#5a5e66'}" stroke="${INK}" stroke-width="2.4"/>
      ${[0, 1, 2].map(i => `<path d="M${304 + i * 4} ${362 + i * 8} h${50 - i * 8}" stroke="${lit ? '#3a2a5a' : '#8a8f98'}" stroke-width="3"/>`).join('')}
      <!-- светящиеся следы -->
      ${glow(`<path d="M74 214 q6 -12 10 -2 q2 -14 8 -2 q4 -10 7 2 q4 -6 4 6 q-2 12 -14 14 q-12 -2 -15 -18Z" fill="${g}" opacity=".9"/>`)}
      ${glow([[300, 340], [262, 350], [226, 360], [190, 370], [156, 380]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${7 - i * 0.6}" ry="${3.5 - i * 0.3}" fill="${g}" opacity=".85"/>`).join('') + `<ellipse cx="330" cy="352" rx="0" ry="0" fill="${g}"/>`)}
      ${glow(`<path d="M396 300 q14 -6 22 0 q-6 6 -22 4Z" fill="${g}"/><path d="M402 294 l4 -8 M410 294 l3 -9 M416 296 l4 -7" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`)}
      ${glow(`<ellipse cx="88" cy="166" rx="4" ry="3" fill="${g}"/><ellipse cx="96" cy="164" rx="4" ry="3" fill="${g}"/><ellipse cx="94" cy="172" rx="3.4" ry="2.6" fill="${g}"/>`)}
      ${lit ? `<g data-mark="0" filter="url(#g-glow)"><path d="M74 214 q6 -12 10 -2 q2 -14 8 -2 q4 -10 7 2 q4 -6 4 6 q-2 12 -14 14 q-12 -2 -15 -18Z" fill="${g}"/></g><g data-mark="1" filter="url(#g-glow)">${[[300, 340], [262, 350], [226, 360], [190, 370], [156, 380]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="${g}"/>`).join('')}</g><g data-mark="2" filter="url(#g-glow)"><path d="M396 300 q14 -6 22 0 q-6 6 -22 4Z" fill="${g}"/></g><g data-mark="3" filter="url(#g-glow)"><ellipse cx="88" cy="166" rx="4" ry="3" fill="${g}"/><ellipse cx="96" cy="164" rx="4" ry="3" fill="${g}"/></g>` : ''}
      ${lit ? '<rect width="560" height="420" fill="#5a2aff" opacity=".12"/>' : ''}`, '0 0 560 420'));
  }

  Object.assign(window.Art, { tCrossingScene: crossingScene, tSkidMap: skidMap, tBoothUV: boothUV, tBoothMarks: BOOTH_MARKS, tHattoriSmall: hattoriSmall, tJizo: jizo });
})();

/* ================= МЕСТО 2: ГАРАЖ БАШНИ РЮТО, МАШИНА, КАДРЫ КАМЕРЫ ================= */
(function () {
  const { svg, INK } = Art, uniq = Art.tUniq, VB = '0 0 960 540';

  // красный «Тайфун GT» сзади в три четверти; k — масштаб, x/y — центр заднего бампера внизу
  function typhoon(x, y, k, o) {
    o = o || {};
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <ellipse cx="10" cy="4" rx="240" ry="18" fill="#000" opacity=".5"/>
      <!-- правый бок, уходящий вглубь (три четверти) -->
      <path d="M150 -10 L250 -40 L262 -86 L232 -122 L150 -118Z" fill="#8a1410" stroke="${INK}" stroke-width="3"/>
      <path d="M160 -60 L250 -80" stroke="#c8302a" stroke-width="2"/><path d="M168 -112 L232 -118 L244 -96 L170 -92Z" fill="#141c2a" stroke="${INK}" stroke-width="2"/>
      <!-- смятый передок угадывается вдали -->
      <path d="M232 -122 L262 -86 L270 -96 L258 -112 L266 -118 L246 -128Z" fill="#6a0e0a" stroke="${INK}" stroke-width="2"/>
      <path d="M244 -110 L254 -100 L250 -94" stroke="#2a0402" stroke-width="2" fill="none"/>
      <!-- колёса -->
      <path d="M-170 -36 L-132 -36 L-128 4 L-174 4Z" fill="#0c0c0e" stroke="${INK}" stroke-width="2"/><path d="M120 -36 L160 -36 L164 4 L118 4Z" fill="#0c0c0e" stroke="${INK}" stroke-width="2"/>
      <path d="M214 -58 L236 -62 L240 -22 L218 -18Z" fill="#0c0c0e" stroke="${INK}" stroke-width="2"/><path d="M220 -50 L232 -52 L234 -30 L222 -28Z" fill="#5a5e66"/>
      <!-- задняя часть кузова -->
      <path d="M-186 -20 L-190 -78 Q-186 -96 -150 -104 L150 -104 Q186 -96 186 -78 L182 -20 Q0 -8 -186 -20Z" fill="url(#t-red)" stroke="${INK}" stroke-width="3"/>
      <path d="M-186 -20 L-182 -6 Q0 6 178 -6 L182 -20 Q0 -8 -186 -20Z" fill="#1a1a1e" stroke="${INK}" stroke-width="2.4"/>
      ${[-120, -100, 80, 100].map(xx => `<path d="M${xx} -4 L${xx + 8} -4 L${xx + 10} 2 L${xx - 2} 2Z" fill="#3a3a40"/>`).join('')}
      <ellipse cx="-130" cy="-10" rx="12" ry="6" fill="#2a2a2e" stroke="#8a8f98" stroke-width="2.4"/><ellipse cx="-104" cy="-10" rx="12" ry="6" fill="#2a2a2e" stroke="#8a8f98" stroke-width="2.4"/>
      <!-- фонари-полоса -->
      <path d="M-178 -70 L-40 -66 L40 -66 L176 -70 L174 -58 L40 -56 L-40 -56 L-176 -58Z" fill="#5a0806" stroke="${INK}" stroke-width="2"/>
      <path d="M-170 -66 L-60 -63M60 -63 L168 -66" stroke="#ff4a3a" stroke-width="3"/>
      <rect x="-34" y="-50" width="68" height="18" rx="2" fill="#f2f0ea" stroke="${INK}" stroke-width="1.6"/><text x="0" y="-37" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#1a1a1a">ТЭЦ 18-09</text>
      <text x="120" y="-80" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#f2c522" letter-spacing="2">TYPHOON GT</text>
      <!-- спойлер -->
      <path d="M-160 -112 L160 -112 L164 -102 L-164 -102Z" fill="#6a0e0a" stroke="${INK}" stroke-width="2"/><path d="M-120 -104 L-116 -100M120 -104 L116 -100" stroke="${INK}" stroke-width="5"/>
      <!-- крыша и заднее стекло с паутиной трещин на лобовом вдали -->
      <path d="M-150 -104 L-110 -168 Q0 -182 110 -168 L150 -104Z" fill="#a8160e" stroke="${INK}" stroke-width="3"/>
      <path d="M-128 -110 L-96 -160 Q0 -172 96 -160 L128 -110Z" fill="url(#t-glass)" stroke="${INK}" stroke-width="2.4"/>
      <path d="M-40 -150 L-60 -128M-40 -150 L-20 -126M-40 -150 L-34 -168M-40 -150 L-70 -150" stroke="#cfe0f0" stroke-width="1" opacity=".5"/>
      <path d="M-20 -166 L8 -166 L6 -158 L-18 -158Z" fill="#1a1a1e" stroke="#555" stroke-width="1"/>
      <rect x="72" y="-160" width="12" height="8" rx="2" fill="#1a1a1e" stroke="#8a8f98" stroke-width="1"/>
      <path d="M-110 -168 Q0 -182 110 -168" stroke="#ff6a5a" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M-180 -86 Q-100 -92 -40 -92" stroke="#ff8a7a" stroke-width="2.4" fill="none" opacity=".55"/>
      ${o.album ? `<g transform="translate(116 -142) rotate(-8)"><rect x="0" y="0" width="56" height="40" rx="2" fill="#1d3a6a" stroke="${INK}" stroke-width="2"/><rect x="6" y="6" width="44" height="28" fill="none" stroke="#c9a24a" stroke-width="1.4"/><text x="28" y="25" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" fill="#c9a24a">СЭЙРЁ</text></g>` : ''}
    </g>`;
  }
  const CAR_DEFS = `<linearGradient id="t-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e83a2a"/><stop offset=".5" stop-color="#b8180e"/><stop offset="1" stop-color="#6a0806"/></linearGradient>
    <linearGradient id="t-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a5a"/><stop offset="1" stop-color="#0c1220"/></linearGradient>`;

  // Кумагаи в полный рост: голова и плечи — портрет, ниже пиджак, брюки, туфли
  function kumagaiStanding(x, y, w) {
    const k = w / 240, X = v => (x + v * k).toFixed(1), Y = v => (y + v * k).toFixed(1);
    const seg = (x1, y1, x2, y2, w1, w2, b, c, sh, hi) => Art.seg(+X(x1), +Y(y1), +X(x2), +Y(y2), w1 * k, w2 * k, b * k, c, sh, hi, 2.4);
    const shoe = (cx, dir, col) => `<path d="M${X(cx - 26 * dir)} ${Y(536)} Q${X(cx - 30 * dir)} ${Y(522)} ${X(cx - 14 * dir)} ${Y(518)} L${X(cx + 14 * dir)} ${Y(516)} Q${X(cx + 40 * dir)} ${Y(520)} ${X(cx + 44 * dir)} ${Y(534)} L${X(cx + 42 * dir)} ${Y(542)} L${X(cx - 26 * dir)} ${Y(542)}Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/><path d="M${X(cx - 10 * dir)} ${Y(522)} Q${X(cx + 14 * dir)} ${Y(520)} ${X(cx + 32 * dir)} ${Y(528)}" stroke="#5a5e6a" stroke-width="1.6" fill="none"/>`;
    return `<g>
      <ellipse cx="${X(120)}" cy="${Y(546)}" rx="${(120 * k).toFixed(1)}" ry="${(10 * k).toFixed(1)}" fill="#000" opacity=".45"/>
      <!-- брюки: сужаются к щиколотке, стрелка, складка у колена -->
      ${seg(92, 346, 86, 520, 64, 46, 3, '#4a4e58', '#2e3138', '#6a6e7a')}${seg(150, 346, 156, 520, 64, 46, 3, '#3e424b', '#262930', null)}
      <path d="M${X(90)} ${Y(360)} L${X(86)} ${Y(516)}M${X(152)} ${Y(360)} L${X(156)} ${Y(516)}" stroke="#7a7e8a" stroke-width="1.4"/>
      <path d="M${X(72)} ${Y(440)} q14 6 30 0M${X(138)} ${Y(442)} q14 6 30 0" stroke="#2a2c34" stroke-width="1.6" fill="none"/>
      ${shoe(86, -1, '#101012')}${shoe(156, 1, '#0c0c0e')}
      <!-- пиджак от плеч портрета до бёдер: приталенный, полы расходятся -->
      <path d="M${X(4)} ${Y(282)} L${X(236)} ${Y(282)} Q${X(222)} ${Y(320)} ${X(214)} ${Y(352)} L${X(206)} ${Y(372)} L${X(126)} ${Y(368)} L${X(120)} ${Y(352)} L${X(114)} ${Y(368)} L${X(34)} ${Y(372)} L${X(26)} ${Y(352)} Q${X(18)} ${Y(320)} ${X(4)} ${Y(282)}Z" fill="#5a5e68" stroke="${INK}" stroke-width="2.6"/>
      <path d="M${X(120)} ${Y(282)} L${X(120)} ${Y(352)}" stroke="${INK}" stroke-width="2"/><circle cx="${X(126)}" cy="${Y(318)}" r="${(4 * k).toFixed(1)}" fill="#2a2c34"/>
      <path d="M${X(178)} ${Y(282)} Q${X(206)} ${Y(320)} ${X(206)} ${Y(368)} L${X(126)} ${Y(368)}" fill="#3a3e46" opacity=".55"/>
      <path d="M${X(40)} ${Y(326)} L${X(84)} ${Y(322)}M${X(156)} ${Y(322)} L${X(200)} ${Y(326)}" stroke="#3a3e46" stroke-width="2.4"/>
      <!-- руки: правая вдоль тела, левая уходит в карман -->
      ${seg(222, 250, 230, 330, 46, 40, 3, '#4a4e58', '#33363e', null)}${seg(230, 330, 222, 392, 40, 34, 2, '#4a4e58', '#33363e', null)}
      <path d="M${X(204)} ${Y(388)} Q${X(222)} ${Y(380)} ${X(238)} ${Y(390)} L${X(236)} ${Y(408)} Q${X(222)} ${Y(420)} ${X(208)} ${Y(408)}Z" fill="#b48460" stroke="${INK}" stroke-width="2"/>
      <path d="M${X(212)} ${Y(404)} L${X(212)} ${Y(414)}M${X(220)} ${Y(408)} L${X(220)} ${Y(418)}M${X(228)} ${Y(406)} L${X(228)} ${Y(416)}" stroke="#7a4e34" stroke-width="1.6"/>
      ${seg(18, 250, 8, 330, 46, 40, 3, '#6a6e78', '#4a4e58', '#8a8e98')}${seg(8, 330, 34, 356, 40, 34, 2, '#6a6e78', '#4a4e58', null)}
      <path d="M${X(24)} ${Y(346)} L${X(58)} ${Y(342)} L${X(60)} ${Y(354)} L${X(26)} ${Y(360)}Z" fill="#3a3e46" stroke="${INK}" stroke-width="1.6"/>
      ${Art.put(Art.inner(Art.kumagai()), '0 0 240 290', x, y, w, w * 290 / 240)}</g>`;
  }
  window.Art.tKumagaiStanding = kumagaiStanding;
  function garage(sol) {
    sol = sol || {};
    const pillar = (x, w, n) => `<rect x="${x}" y="0" width="${w}" height="470" fill="url(#t-pil)" stroke="${INK}" stroke-width="2.4"/><path d="M${x} 300 H${x + w}" stroke="#f2c522" stroke-width="10" stroke-dasharray="14 14"/><text x="${x + w / 2}" y="120" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${w * 0.4}" fill="#2a2c34">${n}</text>`;
    const blackCar = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="2" rx="110" ry="8" fill="#000" opacity=".5"/>
      <path d="M-100 -14 L-102 -60 Q-96 -74 -70 -78 L70 -78 Q96 -74 100 -60 L98 -14Z" fill="#14151a" stroke="#000" stroke-width="2"/><path d="M-74 -78 L-52 -120 L52 -120 L74 -78Z" fill="#1a1c24" stroke="#000" stroke-width="2"/>
      <path d="M-60 -82 L-44 -112 L44 -112 L60 -82Z" fill="#232a38"/><path d="M-94 -54 L-50 -52M50 -52 L94 -54" stroke="#6a1410" stroke-width="4"/><path d="M-100 -14 L-98 0 L98 0 L98 -14Z" fill="#0a0a0c"/>
      <path d="M-90 -62 Q0 -68 90 -62" stroke="#3a3e4c" stroke-width="2" fill="none"/></g>`;
    return uniq(svg(`<defs>${CAR_DEFS}
      <linearGradient id="t-gwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3e46"/><stop offset="1" stop-color="#22252c"/></linearGradient>
      <linearGradient id="t-gfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2c32"/><stop offset="1" stop-color="#4a4c52"/></linearGradient>
      <linearGradient id="t-pil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8e96"/><stop offset=".6" stop-color="#6a6e76"/><stop offset="1" stop-color="#4a4e56"/></linearGradient>
      <radialGradient id="t-spot" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#f6f8ff" stop-opacity=".55"/><stop offset="1" stop-color="#f6f8ff" stop-opacity="0"/></radialGradient>
      ${Art.tVignette('t-gv')}</defs>
      <rect width="960" height="540" fill="url(#t-gwall)"/>
      <path d="M0 300 L960 300 L960 540 L0 540Z" fill="url(#t-gfloor)"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 140 - 60} 540 L${i * 120 + 40} 300" stroke="#f2efe6" stroke-width="3" opacity=".25"/>`).join('')}
      <!-- потолок, трубы, длинные лампы -->
      <path d="M0 0 H960 V40 H0Z" fill="#1a1c22"/>${[[0, 24], [0, 34]].map(([x, y]) => `<path d="M0 ${y} H960" stroke="#4a4e58" stroke-width="5"/>`).join('')}
      ${[200, 460, 720].map(x => `<rect x="${x}" y="44" width="140" height="8" fill="#eef2ff" stroke="#111" stroke-width="1.6"/>`).join('')}
      <!-- ряд чёрных машин в полумраке слева -->
      <rect x="0" y="150" width="240" height="160" fill="#0c0d12" opacity=".6"/>
      ${blackCar(70, 322, 0.62)}${blackCar(190, 316, 0.5)}${blackCar(-40, 330, 0.78)}
      ${pillar(232, 30, 'B1')}${pillar(890, 70, 'B1')}
      <!-- щит с ключами -->
      <rect x="40" y="78" width="112" height="104" fill="#5a4a3a" stroke="${INK}" stroke-width="3"/><rect x="46" y="84" width="100" height="92" fill="#6a5a46"/>
      ${Array.from({ length: 13 }, (_, i) => { const cx = 56 + (i % 5) * 20, cy = 96 + Math.floor(i / 5) * 30; return `<path d="M${cx} ${cy} v4" stroke="#c9cdd2" stroke-width="2"/><path d="M${cx - 2} ${cy + 4} h4 v12 h-4Z" fill="#9aa0a8"/><rect x="${cx - 4}" y="${cy + 14}" width="8" height="8" rx="2" fill="${i === 12 ? '#c8302a' : '#111'}" stroke="#000"/>`; }).join('')}
      <!-- свет над красной машиной -->
      <path d="M300 52 L560 52 L700 470 L180 470Z" fill="url(#t-spot)"/>
      ${typhoon(430, 404, 1.0, { album: true })}
      <!-- полка с лупой, линейкой и распечаткой -->
      <path d="M100 380 L230 380 L236 396 L94 396Z" fill="#8a8c90" stroke="${INK}" stroke-width="2.4"/><path d="M94 396 L236 396 L236 430 L94 430Z" fill="#6a6c72" stroke="${INK}" stroke-width="2.4"/>
      <rect x="112" y="356" width="46" height="30" fill="#f2f0ea" stroke="${INK}" stroke-width="1.6" transform="rotate(-6 135 371)"/><rect x="118" y="360" width="34" height="20" fill="#2a3040" transform="rotate(-6 135 371)"/>
      <rect x="152" y="372" width="70" height="8" fill="#e8c24a" stroke="${INK}" stroke-width="1.4" transform="rotate(4 187 376)"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${156 + i * 5} 372 v3" stroke="#333" stroke-width="1" transform="rotate(4 187 376)"/>`).join('')}
      <circle cx="196" cy="358" r="13" fill="#9fd7ff" opacity=".5" stroke="${INK}" stroke-width="3"/><path d="M206 368 L222 384" stroke="#3a2a1a" stroke-width="6" stroke-linecap="round"/>
      <!-- тележка с инструментами и планшетом -->
      <rect x="612" y="378" width="112" height="70" fill="#c8302a" stroke="${INK}" stroke-width="2.6"/><path d="M612 400 H724M612 424 H724" stroke="#8a1a14" stroke-width="2"/>${[400, 424, 448].map(y => `<rect x="656" y="${y - 12}" width="24" height="5" rx="2" fill="#d8dde4" stroke="${INK}"/>`).join('')}
      <circle cx="624" cy="456" r="8" fill="#111"/><circle cx="712" cy="456" r="8" fill="#111"/>
      <path d="M622 378 L630 352 L714 352 L708 378Z" fill="#1a1a1e" stroke="${INK}" stroke-width="2.4"/><path d="M634 358 L708 358 L704 374 L630 374Z" fill="#2a3a5a"/><path d="M646 370 L660 362 L672 368 L690 360" stroke="#9fd7ff" stroke-width="2" fill="none"/>
      <rect x="690" y="364" width="10" height="6" fill="#1d4a8a"/>
      ${kumagaiStanding(742, 108, 140)}
      <rect width="960" height="540" fill="url(#t-gv)"/>`, VB));
  }

  /* ---------- машина крупно: фото полиции (after=false) и гараж сейчас (after=true) ---------- */
  const CAR_DIFFS = [{ x: 328, y: 66, r: 18 }, { x: 200, y: 104, r: 18 }, { x: 116, y: 164, r: 24 }];
  function carRear(after) {
    return uniq(svg(`<defs>${CAR_DEFS}</defs>
      <rect width="400" height="280" fill="${after ? '#3a3e46' : '#14182a'}"/>
      ${after ? '' : Art.rainLines(0, 0, 400, 280, 40, '#b9c8ff', 9)}
      <!-- рамка заднего стекла -->
      <path d="M10 270 L40 30 Q200 4 360 30 L390 270Z" fill="#a8160e" stroke="${INK}" stroke-width="3"/>
      <path d="M40 250 L64 46 Q200 24 336 46 L360 250Z" fill="url(#t-glass)" stroke="${INK}" stroke-width="3"/>
      <!-- салон сквозь стекло: подголовники, панель, лобовое в трещинах -->
      <path d="M72 140 Q200 120 328 140 L330 156 Q200 138 70 156Z" fill="#0a0e18" opacity=".8"/>
      <path d="M90 150 L94 120 Q110 112 126 120 L130 150Z M270 150 L274 120 Q290 112 306 120 L310 150Z" fill="#1a1a1e" stroke="#000" stroke-width="1.6"/>
      <path d="M76 176 Q200 158 324 176 L320 196 Q200 180 80 196Z" fill="#1a1c22" stroke="#000" stroke-width="2"/>
      <path d="M120 70 L170 60 M180 56 L150 100 M200 52 L230 92 M240 58 L280 70 M210 60 L196 110" stroke="#cfe0f0" stroke-width="1" opacity=".35"/>
      <!-- внутреннее зеркало -->
      <path d="M200 58 V74" stroke="#2a2a30" stroke-width="3"/><rect x="176" y="74" width="48" height="14" rx="4" fill="#2a2c34" stroke="#000" stroke-width="1.6"/><rect x="180" y="77" width="40" height="8" rx="2" fill="#4a5a78"/>
      ${after ? '' : `<path d="M200 88 V100" stroke="#e8a8b8" stroke-width="1.4"/>${Art.tSakura(200, 106, 0.8)}`}
      <!-- держатель телефона на панели -->
      <path d="M104 176 L128 176 L126 186 L106 186Z" fill="#2a2a30" stroke="#000" stroke-width="1.6"/><path d="M100 148 L100 176M132 148 L132 176" stroke="#2a2a30" stroke-width="4"/>
      ${after ? '' : `<rect x="102" y="146" width="28" height="32" rx="3" fill="#0c0c10" stroke="#5a5e66" stroke-width="1.6"/><path d="M106 152 L126 172 M124 150 L110 168 M108 162 L128 158" stroke="#9ab0c8" stroke-width="1"/>`}
      <!-- задняя камера: огонёк и карта памяти (на фото полиции) -->
      <rect x="298" y="52" width="40" height="22" rx="4" fill="#1a1a1e" stroke="#5a5e66" stroke-width="2"/><circle cx="310" cy="63" r="7" fill="#0a0c14" stroke="#3a3e46" stroke-width="2"/><circle cx="308" cy="61" r="2" fill="#5a7aa8"/>
      ${after ? `<path d="M326 72 L338 72 L340 80 L328 82Z" fill="#2a2a30" stroke="#8a8f98" stroke-width="1"/><rect x="324" y="74" width="12" height="2" fill="#000"/>` : `<circle cx="330" cy="58" r="2.4" fill="#ff3a2a"/><circle cx="330" cy="58" r="6" fill="#ff3a2a" opacity=".35"/><rect x="324" y="72" width="12" height="6" fill="#2a6ae8" stroke="#111" stroke-width="1"/>`}
      <!-- верх багажника и полоса фонарей -->
      <path d="M10 250 Q200 236 390 250 L392 270 L8 270Z" fill="#8a1410" stroke="${INK}" stroke-width="2"/><path d="M20 262 L380 262" stroke="#ff4a3a" stroke-width="3"/>
      ${after ? '' : '<text x="14" y="20" font-family="Oswald, sans-serif" font-size="11" fill="#ffe08a">09.11 · 0:20 · ДО</text>'}`, '0 0 400 280'));
  }

  /* ---------- шесть кадров задней камеры: вид назад вдоль дороги ---------- */
  // f: { door: 'closed'|'open', glow: bool, ghost: 'none'|'door'|'step'|'near', yutaka: 'film'|'turn'|'gone'|'frozen', hat: 'low'|'up', smear, palm, hotel }
  function camFrame(label, f) {
    const W = 240, H = 150;
    let h = `<rect width="${W}" height="${H}" fill="#0c0f18"/>`;
    if (f.hotel) {
      h += `<rect width="${W}" height="70" fill="#1a1c34"/><rect x="20" y="10" width="200" height="56" fill="#2a2a44"/>${Array.from({ length: 18 }, (_, i) => `<rect x="${28 + (i % 9) * 21}" y="${16 + Math.floor(i / 9) * 24}" width="12" height="14" fill="#f2c46b"/>`).join('')}
        <rect x="118" y="2" width="100" height="12" fill="#0c0d16"/><text x="168" y="11" text-anchor="middle" font-family="Oswald, sans-serif" font-size="9" fill="#f2c46b">ОТЕЛЬ «СЭЙРЁ»</text>
        <path d="M0 70 H240 V150 H0Z" fill="#4a4c54"/>${[30, 90, 150, 210].map(x => `<path d="M${x} 150 L${x + 10} 70" stroke="#f2efe6" stroke-width="2" opacity=".5"/>`).join('')}
        <g transform="translate(150 132)"><path d="M-6 0 L-4 -26 L4 -26 L6 0Z" fill="#14141a"/><path d="M-8 -26 Q0 -34 8 -26 L6 -46 L-6 -46Z" fill="#14141a"/><circle cy="-52" r="6" fill="#d4a682"/><path d="M-6 -56 Q0 -62 6 -56" fill="#6a3a1a"/><path d="M6 -40 L14 -30" stroke="#14141a" stroke-width="3"/><path d="M14 -34 L16 -22" stroke="#3a8a4a" stroke-width="3"/><circle cx="-3" cy="-40" r="1.6" fill="#f6c8d4"/></g>
        <path d="M60 110 L110 104 L112 120 L58 124Z" fill="#c8302a" stroke="#000"/>`;
    } else {
      h += `<path d="M0 60 H240 V150 H0Z" fill="#1a1c22"/><path d="M0 150 L110 60 L130 60 L240 150Z" fill="#26282e"/><path d="M120 62 V150" stroke="#b8912a" stroke-width="2" stroke-dasharray="8 8" opacity=".6"/>`;
      // будка справа
      h += `<rect x="168" y="26" width="64" height="90" fill="#6a6e74" stroke="#000" stroke-width="1.6"/><rect x="186" y="46" width="30" height="70" fill="${f.door === 'open' ? '#050608' : '#4a4e56'}" stroke="#000" stroke-width="1.4"/>`;
      if (f.door === 'open') h += `<path d="M216 46 L228 42 L228 120 L216 116Z" fill="#5a5e66" stroke="#000"/>`;
      if (f.glow) h += `<rect x="168" y="26" width="64" height="90" fill="#ff3a2a" opacity=".22"/><path d="M172 34 L180 34M200 30 L212 30M174 80 L182 80" stroke="#ff5a4a" stroke-width="3"/>`;
      // дзидзо и Хаттори через дорогу слева
      h += `<path d="M20 70 Q16 52 24 46 Q32 52 28 70Z" fill="#7a7870"/><path d="M19 50 Q24 42 29 50" fill="#c8302a"/>`;
      h += `<g transform="translate(40 72)"><path d="M-3 0 L-3 -14 L3 -14 L3 0Z" fill="#3a3e48"/><path d="M-4 -14 L-4 -24 L4 -24 L4 -14Z" fill="#7a7c80"/><circle cy="-27" r="3" fill="#c49474"/><path d="M-4 -29 L4 -29 L4 -31 L-4 -31Z" fill="#3a4e78"/>
        ${f.hat === 'up' ? '<path d="M4 -22 L9 -30" stroke="#7a7c80" stroke-width="2"/><rect x="7" y="-36" width="5" height="7" fill="#ff3a2a"/><circle cx="9" cy="-32" r="7" fill="#ff3a2a" opacity=".3"/>' : '<rect x="-8" y="-8" width="4" height="6" fill="#ff3a2a"/>'}</g>`;
      // Фонарщик
      const ghost = (x, y, s, raise) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-36" r="30" fill="#6af0a0" opacity=".18"/><path d="M-10 0 L-12 -40 Q0 -46 12 -40 L10 0Z" fill="#1a2440" stroke="#6af0a0" stroke-width="1"/><circle cy="-48" r="7" fill="#dcfbe8"/><path d="M-3 -49 h2M2 -49 h2" stroke="#000" stroke-width="1.6"/><path d="M-9 -54 L9 -54 L8 -58 L-8 -58Z" fill="#1a2440"/>
        ${raise ? '<path d="M10 -38 L18 -56" stroke="#1a2440" stroke-width="4"/><rect x="15" y="-66" width="7" height="10" fill="#ff3a2a"/><circle cx="18" cy="-61" r="12" fill="#ff3a2a" opacity=".35"/>' : '<rect x="10" y="-26" width="6" height="9" fill="#ff3a2a"/>'}${f.ghostReach ? '<path d="M-10 -36 L-34 -30" stroke="#1a2440" stroke-width="5"/><path d="M-34 -30 l-6 -3 m6 3 l-6 2 m6 -2 l-5 6" stroke="#6af0a0" stroke-width="2"/>' : ''}</g>`;
      if (f.ghost === 'door') h += ghost(201, 116, 0.95, true);
      if (f.ghost === 'step') h += ghost(176, 122, 1.05, true);
      if (f.ghost === 'near') h += ghost(150, 150, 1.9, false);
      // Ютака
      const yut = (x, y, pose) => {
        let s = `<g transform="translate(${x} ${y})"><path d="M-5 0 L-4 -22 L4 -22 L5 0Z" fill="#14141a"/><path d="M-7 -22 L-6 -40 L6 -40 L7 -22Z" fill="#1a1a22"/><circle cy="-46" r="6" fill="#d4a682"/><path d="M-6 -50 Q0 -56 6 -50" fill="#6a3a1a"/>`;
        if (pose === 'film' || pose === 'frozen') s += `<path d="M6 -36 L24 -46" stroke="#1a1a22" stroke-width="3"/><path d="M24 -46 L32 -54" stroke="#8a8f98" stroke-width="1.6"/><rect x="30" y="-60" width="6" height="9" fill="#0c0c10" stroke="#9ab0c8" stroke-width=".8"/>`;
        if (pose === 'turn') s += `<path d="M-6 -36 L-20 -26" stroke="#1a1a22" stroke-width="3"/><path d="M6 -34 L18 -24" stroke="#1a1a22" stroke-width="3"/>`;
        return s + '</g>';
      };
      if (f.yutaka === 'film') h += yut(96, 140, 'film');
      if (f.yutaka === 'frozen') h += yut(108, 138, 'frozen');
      if (f.yutaka === 'turn') h += yut(86, 146, 'turn');
      if (f.palm) h += `<path d="M110 96 q8 -20 14 -4 q4 -22 10 -2 q6 -18 10 2 q6 -12 6 8 q-2 20 -20 22 q-18 -2 -20 -26Z" fill="#7affb0" opacity=".75"/>`;
      if (f.smear) h = `<g filter="url(#g-soft3)" transform="translate(-6 0)">${h}</g><g opacity=".5" transform="translate(8 2)">${h}</g>` + (f.palm ? `<path d="M110 96 q8 -20 14 -4 q4 -22 10 -2 q6 -18 10 2 q6 -12 6 8 q-2 20 -20 22 q-18 -2 -20 -26Z" fill="#7affb0" opacity=".8"/>` : '');
      // капли на объективе
      h += Array.from({ length: 7 }, (_, i) => `<circle cx="${(i * 67) % 230 + 6}" cy="${(i * 41) % 140 + 6}" r="${3 + (i % 3)}" fill="#cfe0f0" opacity=".25"/>`).join('');
    }
    h += `<rect width="${W}" height="${H}" fill="url(#g-scan)" opacity=".35"/><text x="6" y="12" font-family="IBM Plex Mono, monospace" font-size="9" fill="#ffe08a">REAR · --:--:--</text><circle cx="230" cy="9" r="3" fill="#ff3a2a"/>`;
    return `<figure class="camf"><figcaption>${label}</figcaption>${svg(h, `0 0 ${W} ${H}`)}</figure>`;
  }
  function camFrames() {
    const F = [
      ['КАДР А', { door: 'closed', ghost: 'none', yutaka: 'film', hat: 'low' }],
      ['КАДР Б', { door: 'open', glow: true, ghost: 'near', ghostReach: true, yutaka: 'gone', hat: 'up' }],
      ['КАДР В', { door: 'open', glow: true, ghost: 'step', yutaka: 'turn', hat: 'up' }],
      ['КАДР Г', { hotel: true }],
      ['КАДР Д', { door: 'open', glow: true, ghost: 'none', yutaka: 'gone', hat: 'up', smear: true, palm: true }],
      ['КАДР Е', { door: 'open', ghost: 'door', yutaka: 'frozen', hat: 'low' }]
    ];
    return `<div class="camgrid">${F.map(([l, f]) => camFrame(l, f)).join('')}</div>`;
  }
  // кадр Е крупно с линейкой и пометками карандашом
  function frameE() {
    return `<div class="frameE">${svg(`<rect width="600" height="300" fill="#f2efe6"/>
      <g transform="translate(20 20) scale(1.6)"><g>${camFrame('', { door: 'open', ghost: 'door', yutaka: 'frozen', hat: 'low' }).replace(/^<figure[^>]*><figcaption><\/figcaption>/, '').replace(/<\/figure>$/, '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>
      <text x="316" y="80" font-family="Oswald, sans-serif" font-size="6" fill="#e9e6dc" transform="rotate(-90 316 80)">ПРОЁМ 1900 мм</text>
      <!-- линейка и карандашные пометки -->
      <rect x="470" y="40" width="22" height="240" fill="#e8c24a" stroke="#1a1a1a" stroke-width="1.4"/>${Array.from({ length: 24 }, (_, i) => `<path d="M470 ${44 + i * 9.6} h${i % 5 ? 6 : 12}" stroke="#1a1a1a" stroke-width="1"/>`).join('')}
      <path d="M368 94 H396 M368 206 H396 M384 94 V206" stroke="#2a2a2a" stroke-width="1.6"/><path d="M342 104 H366 M342 206 H366 M352 104 V206" stroke="#c8302a" stroke-width="1.6"/>
      <text x="500" y="110" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" fill="#2a2a2a">проём двери</text><text x="500" y="132" font-family="Caveat, cursive" font-size="22" fill="#2a2a2a">38 мм</text>
      <text x="500" y="176" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" fill="#c8302a">он, с фуражкой</text><text x="500" y="198" font-family="Caveat, cursive" font-size="22" fill="#c8302a">35 мм</text>
      <path d="M496 126 L398 150 M496 192 L368 186" stroke="#888" stroke-width=".8" stroke-dasharray="2 2"/>`, '0 0 600 300')}</div>`;
  }

  Object.assign(window.Art, { tGarage: garage, tCarRear: carRear, tCarDiffs: CAR_DIFFS, tCamFrames: camFrames, tFrameE: frameE, tTyphoon: typhoon, tCarDefs: CAR_DEFS });
})();

/* ================= МЕСТО 3: МУКАСИ-ГАЙ, ПЛАН ПЕРЕХОДА ================= */
(function () {
  const { svg, INK } = Art, uniq = Art.tUniq, VB = '0 0 960 540';
  const yT = x => 96 * x / 350, yB = x => 540 - 210 * x / 350, rT = x => 96 * (960 - x) / 340, rB = x => 540 - 210 * (960 - x) / 340;
  // опущенная ставня лавки на левой стене (x1 ближе, x2 дальше) с жёлтой биркой
  const shutterL = (x1, x2, n, tag) => {
    const a = yT(x1) + 26, b = yT(x2) + 18, c = yB(x2) - 24, d = yB(x1) - 34;
    let s = `<path d="M${x1} ${a} L${x2} ${b} L${x2} ${c} L${x1} ${d}Z" fill="#6a6e72" stroke="${INK}" stroke-width="2"/>`;
    for (let k = 1; k < 16; k++) { const t = k / 16; s += `<path d="M${x1} ${a + (d - a) * t} L${x2} ${b + (c - b) * t}" stroke="#4a4e52" stroke-width="1.2"/>`; }
    s += `<path d="M${x1} ${a - 10} L${x2} ${b - 6}" stroke="#2a2420" stroke-width="${(x2 - x1) * 0.1 + 6}"/>`;
    const mx = (x1 + x2) / 2, my = (a + b) / 2 + 2;
    s += `<text x="${mx}" y="${my}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${Math.max(7, (x2 - x1) * 0.16)}" fill="#e9dcb0">№${n}</text>`;
    if (tag) { const ty = (a + d) / 2; s += `<path d="M${mx - (x2 - x1) * 0.26} ${ty} L${mx + (x2 - x1) * 0.26} ${ty - 3} L${mx + (x2 - x1) * 0.26} ${ty + (x2 - x1) * 0.18} L${mx - (x2 - x1) * 0.26} ${ty + (x2 - x1) * 0.2}Z" fill="#f2c522" stroke="${INK}" stroke-width="1.2"/>${x2 - x1 > 40 ? `<text x="${mx}" y="${ty + (x2 - x1) * 0.12}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${(x2 - x1) * 0.075}" fill="#111">ПРОДАНО · КАГЭ-ЭСТЕЙТ</text>` : ''}`; }
    return s;
  };
  const shutterR = (x1, x2, n, tag) => {
    const a = rT(x1) + 18, b = rT(x2) + 26, c = rB(x2) - 34, d = rB(x1) - 24;
    let s = `<path d="M${x1} ${a} L${x2} ${b} L${x2} ${c} L${x1} ${d}Z" fill="#5e6266" stroke="${INK}" stroke-width="2"/>`;
    for (let k = 1; k < 16; k++) { const t = k / 16; s += `<path d="M${x1} ${a + (d - a) * t} L${x2} ${b + (c - b) * t}" stroke="#44484c" stroke-width="1.2"/>`; }
    s += `<path d="M${x1} ${a - 6} L${x2} ${b - 10}" stroke="#2a2420" stroke-width="${(x2 - x1) * 0.1 + 6}"/>`;
    const mx = (x1 + x2) / 2, my = (a + b) / 2 + 2;
    s += `<text x="${mx}" y="${my}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${Math.max(7, (x2 - x1) * 0.14)}" fill="#e9dcb0">№${n}</text>`;
    if (tag) { const ty = (a + d) / 2; s += `<path d="M${mx - (x2 - x1) * 0.26} ${ty - 3} L${mx + (x2 - x1) * 0.26} ${ty} L${mx + (x2 - x1) * 0.26} ${ty + (x2 - x1) * 0.2} L${mx - (x2 - x1) * 0.26} ${ty + (x2 - x1) * 0.18}Z" fill="#f2c522" stroke="${INK}" stroke-width="1.2"/>${x2 - x1 > 40 ? `<text x="${mx}" y="${ty + (x2 - x1) * 0.12}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${(x2 - x1) * 0.075}" fill="#111">ПРОДАНО · КАГЭ-ЭСТЕЙТ</text>` : ''}`; }
    return s;
  };
  // эмалевая схема метро на дальней стене: одна линия закрашена серым
  const metroMap = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f1ead6" stroke="${INK}" stroke-width="3"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="none" stroke="#8a7a5a" stroke-width="1.4"/>
    <text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#1a1a1a">МЕТРОПОЛИТЕН ХОСИГАВЫ · 1952</text>
    <path d="M${x + 14} ${y + 40} L${x + w - 14} ${y + 70}" stroke="#c8302a" stroke-width="5"/><path d="M${x + 20} ${y + 92} L${x + w - 20} ${y + 40}" stroke="#2a6aaa" stroke-width="5"/>
    <path d="M${x + w / 2} ${y + 24} L${x + w / 2 - 10} ${y + h - 12}" stroke="#2fae5a" stroke-width="5"/><path d="M${x + 14} ${y + 64} Q${x + w / 2} ${y + 40} ${x + w - 14} ${y + 92}" stroke="#e98a2a" stroke-width="5" fill="none"/>
    <path d="M${x + 10} ${y + 80} L${x + w - 10} ${y + 82}" stroke="#9a5ad8" stroke-width="5"/>
    <path d="M${x + 24} ${y + 30} L${x + w - 30} ${y + h - 16}" stroke="#7a7e84" stroke-width="9" opacity=".9"/><path d="M${x + 24} ${y + 30} L${x + w - 30} ${y + h - 16}" stroke="#9a9ea4" stroke-width="3" stroke-dasharray="2 4"/>
    ${[[0.5, 0.5], [0.3, 0.55], [0.7, 0.62], [0.45, 0.3], [0.62, 0.42]].map(([a, b]) => `<circle cx="${x + w * a}" cy="${y + h * b}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`).join('')}
    <text x="${x + w - 34}" y="${y + h - 20}" font-family="Oswald, sans-serif" font-size="9" fill="#5a5e64">0</text>`;

  function arcade(sol) {
    sol = sol || {};
    const r = Art.tRnd(52);
    let floor = '';
    for (let k = 0; k < 14; k++) { const t = k / 14, t2 = (k + 1) / 14, y1 = 330 + 210 * t * t, y2 = 330 + 210 * t2 * t2; const xl1 = 350 - 350 * t * t, xr1 = 620 + 340 * t * t, xl2 = 350 - 350 * t2 * t2, xr2 = 620 + 340 * t2 * t2; if (k % 2) floor += `<path d="M${xl1} ${y1} L${xr1} ${y1} L${xr2} ${y2} L${xl2} ${y2}Z" fill="#000" opacity=".12"/>`; }
    for (let k = 0; k <= 10; k++) { const fx = 350 + 27 * k, nx = -200 + 136 * k; floor += `<path d="M${fx} 330 L${nx} 540" stroke="#1a1612" stroke-width="1.2" opacity=".6"/>`; }
    return uniq(svg(`<defs>
      <linearGradient id="t-aw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a3e34"/><stop offset="1" stop-color="#2a221c"/></linearGradient>
      <linearGradient id="t-awr" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#3e342c"/><stop offset="1" stop-color="#241e18"/></linearGradient>
      <radialGradient id="t-soba" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#ffd890" stop-opacity=".55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
      <radialGradient id="t-room" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#5a4a32"/><stop offset="1" stop-color="#1a140c"/></radialGradient>
      ${Art.tVignette('t-av')}</defs>
      <rect width="960" height="540" fill="#1a1612"/>
      <!-- потолок, пол, стены -->
      <path d="M0 0 H960 L620 96 L350 96Z" fill="#2a241e"/>
      <path d="M0 540 H960 L620 330 L350 330Z" fill="#5a5048"/>${floor}
      <path d="M0 0 L350 96 L350 330 L0 540Z" fill="url(#t-aw)"/><path d="M960 0 L620 96 L620 330 L960 540Z" fill="url(#t-awr)"/>
      <!-- дальняя стена: кафель, схема, ворота Б -->
      <rect x="350" y="96" width="270" height="234" fill="#c9c2a8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M350 ${104 + i * 19} H620" stroke="#a8a088" stroke-width="1"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<path d="M${356 + i * 19} 96 V330" stroke="#a8a088" stroke-width="1" opacity=".6"/>`).join('')}
      ${metroMap(386, 110, 150, 104)}
      <rect x="548" y="168" width="66" height="162" fill="#2a2e34" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${554 + i * 9} 172 V326" stroke="#4a4e56" stroke-width="3"/>`).join('')}<path d="M548 200 H614 M548 290 H614" stroke="#4a4e56" stroke-width="4"/>
      <text x="581" y="162" text-anchor="middle" font-family="Oswald, sans-serif" font-size="14" fill="#2a2a2a">Б</text>
      <rect x="574" y="244" width="14" height="16" rx="2" fill="#c9a24a" stroke="${INK}" stroke-width="1.6"/><path d="M576 244 Q576 236 581 236 Q586 236 586 244" stroke="#c9cdd2" stroke-width="2.4" fill="none"/><path d="M581 260 L588 276 L576 278Z" fill="#f2c522" stroke="${INK}" stroke-width="1.2"/>
      <!-- левые лавки: №5, №7 далеко, №9 близко с поднятой до половины ставней -->
      ${shutterL(330, 350, 5, true)}${shutterL(312, 330, 7, true)}
      <path d="M60 ${yT(60) + 20} L312 ${yT(312) + 16} L312 ${yB(312) - 20} L60 ${yB(60) - 30}Z" fill="url(#t-room)" stroke="${INK}" stroke-width="2.4"/>
      <!-- задняя стена лавки №9 и приколотый план -->
      <path d="M92 150 L300 160 L300 300 L92 300Z" fill="#6a5a40" opacity=".6"/>
      <g transform="rotate(2 172 210)"><rect x="118" y="174" width="110" height="74" fill="#e8e2d0" stroke="${INK}" stroke-width="2"/><path d="M124 190 H222M124 208 H222" stroke="#6a6a6a" stroke-width="1.2"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${126 + i * 13}" y="182" width="10" height="8" fill="none" stroke="#555" stroke-width=".8"/><rect x="${126 + i * 13}" y="210" width="10" height="8" fill="none" stroke="#555" stroke-width=".8"/>`).join('')}<path d="M150 178 L190 178 L196 224 L156 224Z" fill="#c8302a" opacity=".35"/><text x="173" y="240" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" fill="#c8302a">СЕКРЕТНО</text><circle cx="122" cy="178" r="2.4" fill="#c8302a"/><circle cx="224" cy="178" r="2.4" fill="#c8302a"/></g>
      <!-- стол «Кагэ-Эстейт»: промокашка, визитница -->
      <path d="M96 296 L316 294 L316 338 L90 344Z" fill="#5a3a24" stroke="${INK}" stroke-width="2.4"/><path d="M90 344 L316 338 L316 356 L90 362Z" fill="#3a2414" stroke="${INK}" stroke-width="2"/>
      <path d="M120 300 L236 298 L238 330 L116 334Z" fill="#3a6a4a" stroke="${INK}" stroke-width="1.8"/>${[[136, 312, 40], [150, 320, 56], [180, 308, 34]].map(([x, y, w]) => `<path d="M${x} ${y} h${w}" stroke="#1a2a3a" stroke-width="2" opacity=".7"/>`).join('')}
      <path d="M256 306 L300 304 L302 330 L254 332Z" fill="#1a1a1e" stroke="${INK}" stroke-width="1.8"/><path d="M260 308 L296 306 L296 314 L260 316Z" fill="#2a2a30"/>
      <!-- ставня №9 поднята до половины -->
      <path d="M60 ${yT(60) + 20} L312 ${yT(312) + 16} L312 168 L60 160Z" fill="#6a6e72" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 6 }, (_, i) => `<path d="M60 ${yT(60) + 20 + i * 22} L312 ${yT(312) + 16 + i * 12}" stroke="#4a4e52" stroke-width="1.2"/>`).join('')}
      <path d="M60 160 L312 168" stroke="${INK}" stroke-width="4"/><text x="170" y="${yT(170) + 34}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="18" fill="#e9dcb0">№9</text>
      <path d="M120 ${yT(120) + 44} L190 ${yT(190) + 40} L190 ${yT(190) + 58} L120 ${yT(120) + 62}Z" fill="#f2c522" stroke="${INK}" stroke-width="1.6"/><text x="155" y="${yT(155) + 54}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" fill="#111">ПРОДАНО · КАГЭ-ЭСТЕЙТ</text>
      <!-- правые лавки: №6 далеко, №8 — соба Тиё, светится; №10 близко -->
      ${shutterR(620, 652, 6, true)}
      <path d="M652 ${rT(652) + 18} L820 ${rT(820) + 22} L820 ${rB(820) - 26} L652 ${rB(652) - 22}Z" fill="#3a2a1a" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="740" cy="250" rx="140" ry="120" fill="url(#t-soba)"/>
      <path d="M660 ${rT(660) + 40} L812 ${rT(812) + 46} L812 ${rB(812) - 80} L660 ${rB(660) - 66}Z" fill="#f6d08a" opacity=".85"/>
      ${Art.put(Art.inner(Art.chiyo()), '30 60 180 200', 676, 214, 112, 124)}
      <path d="M656 ${rB(656) - 70} L816 ${rB(816) - 84} L816 ${rB(816) - 64} L656 ${rB(656) - 52}Z" fill="#6a4a2a" stroke="${INK}" stroke-width="2"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${662 + i * 38} ${rT(662 + i * 38) + 44} L${696 + i * 38} ${rT(696 + i * 38) + 46} L${696 + i * 38} ${rT(696 + i * 38) + 92} L${662 + i * 38} ${rT(662 + i * 38) + 90}Z" fill="#1d2a4e" stroke="${INK}" stroke-width="1.4"/>`).join('')}
      <path d="M694 162 L784 168 L784 226 L694 224Z" fill="#c9a46a" stroke="${INK}" stroke-width="2"/>${['СОБА С ЛУКОМ · 450', 'СОБА «СПЕКТР» · 450', 'с 1979'].map((t, i) => `<text x="700" y="${184 + i * 16}" font-family="Zen Kaku Gothic New, sans-serif" font-size="9.5" font-weight="700" fill="#2a1a0e">${t}</text>`).join('')}
      <g transform="translate(830 150)"><path d="M-10 0 Q-14 20 0 34 Q14 20 10 0Z" fill="#e8402c" stroke="${INK}" stroke-width="2"/><path d="M-8 6 H8M-9 14 H9M-8 22 H8" stroke="#8a1a14" stroke-width="1.4"/><path d="M-6 -4 H6 V0 H-6Z M-6 34 H6 V38 H-6Z" fill="#1a1a1a"/></g>
      ${[0, 1, 2].map(i => `<path d="M${720 + i * 24} 300 Q${712 + i * 24} 280 ${724 + i * 24} 262 Q${734 + i * 24} 244 ${724 + i * 24} 226" stroke="#fff" stroke-width="6" fill="none" opacity=".25" stroke-linecap="round"/>`).join('')}
      ${shutterR(820, 960, 10, true)}
      <!-- балка через проход «1,80 м» и часы 1952 года -->
      <path d="M150 58 L812 58 L812 84 L150 84Z" fill="#3a2e24" stroke="${INK}" stroke-width="2.4"/><path d="M150 84 L812 84" stroke="#120e0a" stroke-width="3"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M${420 + i * 16} 60 L${428 + i * 16} 60 L${420 + i * 16} 82 L${412 + i * 16} 82Z" fill="${i % 2 ? '#111' : '#f2c522'}"/>`).join('')}
      <rect x="460" y="62" width="48" height="16" fill="#f2efe6" stroke="${INK}" stroke-width="1.4"/><text x="484" y="74" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" font-weight="600" fill="#111">1,80 м</text>
      <path d="M660 84 V92" stroke="#222" stroke-width="2"/><path d="M646 92 L674 92 L682 100 L682 120 L674 128 L646 128 L638 120 L638 100Z" fill="#f4ead0" stroke="${INK}" stroke-width="2.4"/><path d="M660 110 L660 98 M660 110 L670 112" stroke="#1a1410" stroke-width="2"/><text x="660" y="124" text-anchor="middle" font-family="Oswald, sans-serif" font-size="5" fill="#5a4a2a">1952</text>
      <!-- лампы под потолком -->
      ${[[250, 30], [480, 40], [760, 30]].map(([x, y]) => `<path d="M${x} 0 V${y}" stroke="#222" stroke-width="2"/><path d="M${x - 14} ${y} L${x + 14} ${y} L${x + 8} ${y + 10} L${x - 8} ${y + 10}Z" fill="#2a2a2a"/><ellipse cx="${x}" cy="${y + 12}" rx="10" ry="4" fill="#ffe2a0"/>`).join('')}
      ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${380 + r() * 200}" cy="${400 + r() * 100}" rx="${20 + r() * 30}" ry="${3 + r() * 4}" fill="#8a9ab0" opacity=".18"/>`).join('')}
      <rect width="960" height="540" fill="url(#t-av)"/>`, VB));
  }

  /* ---------- план «Гранд-терминал»: вид сверху ---------- */
  function mukashiPlan() {
    // нечётные лавки — верхний ряд, чётные — нижний, ряды сдвинуты на полмодуля; ворота Б справа
    const W = 66, odd = k => 34 + (k - 1) / 2 * W, even = n => 34 + W * 0.55 + (n - 2) / 2 * W;
    const cell = (x, y, n) => `<rect x="${x}" y="${y}" width="${W - 4}" height="66" fill="#fff" stroke="#2a2a2a" stroke-width="1.6"/><text x="${x + (W - 4) / 2}" y="${y + 40}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="15" fill="#1a1a1a">№${n}</text>`;
    let cells = '';
    for (let k = 1; k <= 13; k += 2) cells += cell(odd(k), 60, k);
    for (let n = 2; n <= 14; n += 2) cells += cell(even(n), 174, n);
    // переход: косая полоса через №5–№9 сверху и №6–№10 снизу
    const hx0 = odd(5) - 4, hx1 = odd(9) + W, lx0 = even(6) - 4, lx1 = even(10) + W;
    return Art.tUniq(Art.svg(`<defs><pattern id="t-ph" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V10" stroke="#c8302a" stroke-width="3"/></pattern></defs>
      <rect width="600" height="320" fill="#e8e2d0"/><rect x="8" y="8" width="584" height="304" fill="none" stroke="#2a2a2a" stroke-width="2"/>
      <text x="20" y="34" font-family="Oswald, sans-serif" font-size="15" fill="#1a1a1a">МУКАСИ-ГАЙ · ПРОЕКТ «ГРАНД-ТЕРМИНАЛ»</text>
      <rect x="28" y="130" width="${even(14) + W - 26}" height="40" fill="#d8d0bc"/><text x="300" y="155" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" fill="#5a5040">проход</text>
      ${cells}
      <path d="M${hx0} 52 L${hx1} 52 L${lx1} 248 L${lx0} 248Z" fill="url(#t-ph)" opacity=".55" stroke="#c8302a" stroke-width="2.4"/>
      <text x="${(lx0 + lx1) / 2}" y="266" text-anchor="middle" font-family="Oswald, sans-serif" font-size="12" fill="#c8302a">ПЕРЕХОД К ЛИНИИ 0</text>
      <path d="M${even(14) + W + 2} 150 L586 150" stroke="#2a2a2a" stroke-width="4"/><text x="${(even(14) + W + 586) / 2}" y="124" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#1a1a1a">ворота Б</text>
      <g transform="rotate(-4 450 282)"><rect x="300" y="264" width="280" height="34" fill="none" stroke="#1d4a8a" stroke-width="2.4"/><text x="440" y="278" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#1d4a8a">СЕКРЕТНО · 3 ЭКЗ.</text><text x="440" y="292" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="8" fill="#1d4a8a">1 — С. Рюто · 2 — служба безопасности · 3 — служба пути</text></g>`, '0 0 600 320'));
  }

  Object.assign(window.Art, { tArcade: arcade, tMukashiPlan: mukashiPlan });
})();

/* ================= МЕСТО 4: ЛИНИЯ НОЛЬ, РЯД ПОДОЗРЕВАЕМЫХ ================= */
(function () {
  const { svg, INK } = Art, uniq = Art.tUniq, VB = '0 0 960 540';
  const seg = (...a) => Art.seg(...a);
  // дрезина: платформа на колёсах, коромысло-рычаг на стойке
  const draisine = (x, y, k, tilt) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-70 0 L70 0 L64 16 L-64 16Z" fill="#5a4a3a" stroke="${INK}" stroke-width="2.4"/>${[-50, -20, 10, 40].map(xx => `<path d="M${xx} 2 V14" stroke="#3a2a1e" stroke-width="2"/>`).join('')}
    ${[-46, 46].map(xx => `<path d="M${xx - 14} 14 L${xx + 14} 14 L${xx + 18} 26 L${xx + 10} 34 L${xx - 10} 34 L${xx - 18} 26Z" fill="#2a2a2e" stroke="${INK}" stroke-width="2"/><path d="M${xx - 4} 22 h8 v6 h-8Z" fill="#6a6e76"/>`).join('')}
    <path d="M-8 0 L-4 -56 L4 -56 L8 0Z" fill="#3a3e46" stroke="${INK}" stroke-width="2"/>
    <g transform="rotate(${tilt || 0} 0 -58)"><path d="M-74 -62 L74 -62 L74 -54 L-74 -54Z" fill="#6a4a2a" stroke="${INK}" stroke-width="2"/><path d="M-74 -66 L-62 -66 L-62 -50 L-74 -50Z M62 -66 L74 -66 L74 -50 L62 -50Z" fill="#2a2a2e" stroke="${INK}" stroke-width="1.6"/></g>
    <circle cy="-58" r="6" fill="#8a8f98" stroke="${INK}" stroke-width="2"/></g>`;
  // Сан держит Фонарщика за ворот: две фигуры у зева тоннеля
  function caught(x, y, k) {
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <ellipse cx="0" cy="2" rx="60" ry="6" fill="#000" opacity=".5"/>
      <!-- Фонарщик: шинель, маска набок, оранжевый жилет -->
      ${seg(14, -70, 20, 0, 13, 10, 1, '#1a2440', '#0c1222', null, 2)}${seg(30, -70, 38, 0, 13, 10, 1, '#16203a', '#0c1222', null, 2)}
      <path d="M6 -140 Q0 -100 4 -64 L48 -60 Q52 -100 46 -140 Q26 -150 6 -140Z" fill="#1a2440" stroke="${INK}" stroke-width="2.2"/>
      <path d="M18 -132 L34 -132 L36 -100 L16 -100Z" fill="#e8781e"/><path d="M16 -114 H36" stroke="#d8dde4" stroke-width="3"/>
      <path d="M4 -66 L-2 -50 L8 -56 L14 -48 L20 -58 L30 -48 L38 -58 L46 -50 L48 -62Z" fill="#1a2440" stroke="${INK}" stroke-width="1.6"/>
      ${seg(46, -136, 62, -110, 11, 9, 1, '#1a2440', '#0c1222', null, 2)}${seg(62, -110, 56, -84, 9, 8, 0, '#1a2440', '#0c1222', null, 2)}
      <path d="M20 -170 C34 -170 40 -160 38 -148 C36 -138 30 -134 24 -134 C14 -134 8 -142 8 -152 C8 -162 12 -170 20 -170Z" fill="#e09a7a" stroke="${INK}" stroke-width="2"/>
      <path d="M12 -156 Q20 -160 28 -154 M18 -146 Q24 -144 30 -146" stroke="#2a2622" stroke-width="2.4" fill="none"/>
      <g transform="rotate(38 36 -158)"><path d="M30 -176 C44 -176 50 -166 48 -152 C46 -140 40 -136 34 -136 C24 -136 18 -144 18 -154 C18 -166 22 -176 30 -176Z" fill="#e8f6ee" stroke="${INK}" stroke-width="2"/><path d="M24 -160 l6 0 M34 -160 l6 0" stroke="#020304" stroke-width="3.4"/><circle cx="33" cy="-156" r="16" fill="#6af0a0" opacity=".25" filter="url(#g-soft3)"/></g>
      <path d="M-2 -168 Q8 -186 32 -180 L36 -172 Q14 -176 2 -164Z" fill="#1a2440" stroke="${INK}" stroke-width="1.6"/>
      <!-- Сан: красная куртка, тянет за ворот -->
      ${seg(-40, -66, -48, 0, 12, 10, 1, '#2c303a', '#1a1c22', null, 2)}${seg(-24, -66, -18, 0, 12, 10, 1, '#262a32', '#1a1c22', null, 2)}
      <path d="M-56 2 L-40 2 L-40 -4 L-54 -4Z M-26 2 L-10 2 L-12 -4 L-24 -4Z" fill="#f2f2f2" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-52 -128 Q-58 -96 -50 -64 L-16 -62 Q-10 -96 -16 -128 Q-34 -138 -52 -128Z" fill="#c8432f" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-46 -126 L-34 -116 L-22 -126" fill="#1f4f52" stroke="${INK}" stroke-width="1.6"/><path d="M-34 -116 V-66" stroke="#c9c9c9" stroke-width="2"/>
      ${seg(-18, -124, 4, -138, 10, 8, 1, '#c8432f', '#8d2a1c', null, 2)}<path d="M2 -144 L12 -142 L12 -132 L2 -134Z" fill="#e8c3a0" stroke="${INK}" stroke-width="1.4"/>
      ${seg(-50, -122, -60, -96, 10, 8, 1, '#c8432f', '#8d2a1c', null, 2)}<path d="M-64 -96 L-56 -96 L-56 -86 L-64 -86Z" fill="#e8c3a0" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-42 -160 C-30 -160 -26 -150 -27 -142 C-28 -134 -34 -130 -38 -130 C-46 -130 -50 -138 -50 -146 C-50 -154 -48 -160 -42 -160Z" fill="#e8c3a0" stroke="${INK}" stroke-width="2"/>
      <path d="M-30 -146 l-5 -1" stroke="#1a1416" stroke-width="2"/><path d="M-36 -138 Q-32 -136 -29 -138" stroke="#7d3f33" stroke-width="1.6" fill="none"/>
      <path d="M-54 -146 C-56 -164 -44 -172 -34 -170 C-24 -168 -22 -160 -24 -150 L-28 -156 L-32 -150 L-36 -158 L-40 -150 L-44 -158 L-48 -148Z" fill="#1c1a24" stroke="${INK}" stroke-width="1.8"/>
      <!-- сломанные наушники на рельсах -->
      <path d="M-80 0 Q-74 -10 -66 -4" stroke="#1b1d22" stroke-width="3" fill="none"/><ellipse cx="-82" cy="0" rx="5" ry="6" fill="#22252b" stroke="#2bb3a3" stroke-width="1.4"/><ellipse cx="-60" cy="2" rx="5" ry="6" fill="#22252b" stroke="#2bb3a3" stroke-width="1.4" transform="rotate(30 -60 2)"/>
    </g>`;
  }

  function line0(sol) {
    sol = sol || {};
    const tiles = (x0, y0, w, h, s) => { let o = ''; for (let y = y0; y < y0 + h; y += s) o += `<path d="M${x0} ${y} H${x0 + w}" stroke="#bdb8a4" stroke-width="1"/>`; for (let x = x0; x < x0 + w; x += s * 2) o += `<path d="M${x} ${y0} V${y0 + h}" stroke="#bdb8a4" stroke-width="1" opacity=".6"/>`; return o; };
    return uniq(svg(`<defs>
      <linearGradient id="t-lw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcab4"/><stop offset="1" stop-color="#9a9684"/></linearGradient>
      <radialGradient id="t-lamp0" cx="30%" cy="45%" r="70%"><stop offset="0" stop-color="#ffe8b0" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="t-red0" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff3a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a2a" stop-opacity="0"/></radialGradient>
      ${Art.tVignette('t-lv')}</defs>
      <rect width="960" height="540" fill="#0c0d10"/>
      <!-- свод и дальняя стена из кафеля -->
      <path d="M0 0 H960 V40 Q480 6 0 40Z" fill="#1a1c1e"/>
      <rect x="0" y="40" width="960" height="292" fill="url(#t-lw)"/>${tiles(0, 40, 960, 292, 14)}
      <path d="M0 40 Q480 6 960 40" stroke="#5a5a50" stroke-width="5" fill="none"/>
      <rect x="0" y="292" width="960" height="12" fill="#1d4a8a" opacity=".85"/>
      <!-- афиша 1977 года -->
      <g transform="rotate(-2 306 156)"><rect x="252" y="98" width="110" height="116" fill="#d9c89a" stroke="${INK}" stroke-width="2"/><rect x="258" y="104" width="98" height="104" fill="#c8b07a"/>
        <text x="307" y="120" text-anchor="middle" font-family="Oswald, sans-serif" font-size="9" fill="#5a1a12">ВЕЛИКИЙ СПЕКТР</text><text x="307" y="131" text-anchor="middle" font-family="Oswald, sans-serif" font-size="6.5" fill="#3a2a1a">РАССКАЗЫВАЕТ</text>
        <g transform="translate(278 132) scale(.24)">${Art.inner(Art.spectre())}</g>
        <path d="M296 162 Q302 166 310 162" stroke="#2a1a10" stroke-width="2" fill="none"/>
        <text x="307" y="204" text-anchor="middle" font-family="Oswald, sans-serif" font-size="6" fill="#3a2a1a">ДЕПО ЛИНИИ НОЛЬ · 50 ИЕН</text></g>
      <!-- колонна с календарём -->
      <rect x="432" y="40" width="40" height="292" fill="#e2dcc6" stroke="${INK}" stroke-width="2"/><path d="M432 40 H472M462 40 V332" stroke="#bdb8a4" stroke-width="2"/>
      <rect x="436" y="176" width="32" height="42" fill="#f2efe6" stroke="${INK}" stroke-width="1.6"/><rect x="436" y="176" width="32" height="10" fill="#c8302a"/><text x="452" y="184" text-anchor="middle" font-family="Oswald, sans-serif" font-size="7" fill="#fff">1979</text>
      <text x="452" y="198" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" fill="#1a1a1a">МАРТ</text>${Array.from({ length: 12 }, (_, i) => `<rect x="${439 + (i % 4) * 7}" y="${202 + Math.floor(i / 4) * 5}" width="4" height="3" fill="#5a5a5a"/>`).join('')}
      <!-- вывеска -->
      <rect x="352" y="62" width="256" height="48" rx="4" fill="#1d4a8a" stroke="${INK}" stroke-width="3"/><rect x="358" y="68" width="244" height="36" rx="2" fill="none" stroke="#e9e2cf" stroke-width="2"/>
      <text x="480" y="96" text-anchor="middle" font-family="Dela Gothic One, Oswald, sans-serif" font-size="24" fill="#f2efe6" letter-spacing="2">ТЭЦУМИТИ-0</text>
      <!-- рубильник на стене -->
      <rect x="640" y="176" width="34" height="52" fill="#3a3e46" stroke="${INK}" stroke-width="2"/><path d="M650 220 L664 186" stroke="#c8302a" stroke-width="5" stroke-linecap="round"/><circle cx="650" cy="220" r="4" fill="#8a8f98"/><rect x="644" y="168" width="26" height="8" fill="#f2c522"/>
      <!-- зев тоннеля справа: красная лампа -->
      <path d="M836 332 L836 190 L852 160 L888 148 L924 160 L944 190 L944 332Z" fill="#030304" stroke="#3a3a34" stroke-width="10"/>
      <ellipse cx="890" cy="220" rx="40" ry="40" fill="url(#t-red0)"/><rect x="884" y="212" width="12" height="10" fill="#ff3a2a"/>
      <!-- путевое полотно, рельсы -->
      <rect x="0" y="332" width="960" height="138" fill="#1a1614"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 34} 372 L${i * 34 + 22} 372 L${i * 34 + 30} 448 L${i * 34 - 6} 448Z" fill="#3a2a1e" stroke="#120c08" stroke-width="1"/>`).join('')}
      <path d="M0 384 H960" stroke="#7a5a44" stroke-width="6"/><path d="M0 382 H960" stroke="#a88a6a" stroke-width="1.6"/><path d="M0 436 H960" stroke="#7a5a44" stroke-width="8"/><path d="M0 433 H960" stroke="#a88a6a" stroke-width="2"/>
      ${draisine(410, 420, 0.9, -8)}${draisine(560, 430, 1.0, 10)}
      <!-- край платформы: бетон и жёлтая полоса -->
      <rect x="0" y="470" width="960" height="70" fill="#4a4a44"/><rect x="0" y="470" width="960" height="8" fill="#d8b02a"/><path d="M0 478 H960" stroke="#111" stroke-width="2"/>
      <!-- площадка стрелочного поста и рама с рычагами -->
      <path d="M672 400 L846 400 L846 470 L672 470Z" fill="#3a3a36" stroke="${INK}" stroke-width="2.4"/><path d="M672 400 H846" stroke="#5a5a52" stroke-width="4"/>
      <rect x="684" y="380" width="152" height="22" fill="#2a2e34" stroke="${INK}" stroke-width="2"/>
      ${[0, 1, 2, 3].map(i => { const lx = 704 + i * 36, tilt = -9; return `<g transform="rotate(${tilt} ${lx} 384)"><rect x="${lx - 4}" y="226" width="8" height="160" fill="#8a8f98" stroke="${INK}" stroke-width="1.6"/><rect x="${lx - 7}" y="222" width="14" height="16" rx="3" fill="#c8302a" stroke="${INK}" stroke-width="1.6"/></g>
        <rect x="${lx - 14}" y="352" width="28" height="18" fill="#e9e2cf" stroke="${INK}" stroke-width="1.4"/><text x="${lx}" y="365" text-anchor="middle" font-family="'Noto Serif JP', serif" font-size="11" fill="#1a1a1a">${['定', '定', '定', '定'][i]}</text><text x="${lx}" y="${398}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#f2efe6">С${i + 1}</text>`; }).join('')}
      <!-- будка кассира с новой фанерой; слева — свой кусок пола -->
      <path d="M0 378 L250 378 L250 540 L0 540Z" fill="#555248"/><path d="M0 378 H250" stroke="#d8b02a" stroke-width="5"/>${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${400 + i * 24} H250" stroke="#4a4840" stroke-width="1.4"/>`).join('')}
      <path d="M36 162 L214 162 L214 380 L36 380Z" fill="#8a7a5a" stroke="${INK}" stroke-width="3"/><path d="M30 162 L220 162 L214 148 L36 148Z" fill="#5a4a34" stroke="${INK}" stroke-width="2.4"/>
      <rect x="48" y="176" width="154" height="70" fill="#c9a46a" stroke="${INK}" stroke-width="2"/>${[0, 1, 2].map(i => `<path d="M48 ${190 + i * 20} H202" stroke="#a8844a" stroke-width="1.4"/>`).join('')}<path d="M52 180 L198 242M198 180 L52 242" stroke="#a8844a" stroke-width="1.4" opacity=".5"/>
      ${[[52, 180], [198, 180], [52, 242], [198, 242]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#c9cdd2"/>`).join('')}
      <text x="125" y="268" text-anchor="middle" font-family="Oswald, sans-serif" font-size="13" fill="#2a1a0e">КАССА</text>
      <path d="M48 280 L202 280 L202 378 L48 378Z" fill="#6a5a40" stroke="${INK}" stroke-width="2"/><path d="M60 290 L190 290 L190 368 L60 368Z" fill="none" stroke="#4a3a24" stroke-width="2"/>
      <!-- эмалевая дужка под будкой -->
      <g transform="translate(124 412) rotate(-14)"><path d="M-18 -4 Q0 -14 18 -4 L14 4 Q0 -4 -14 4Z" fill="#14141a" stroke="#c9a24a" stroke-width="1.6"/><path d="M0 -9 L0 0" stroke="#c9a24a" stroke-width="1.6"/><circle cx="0" cy="-4" r="8" fill="#c9a24a" opacity=".15"/></g>
      <!-- фонарь Спектра бросает свет -->
      <rect width="960" height="540" fill="url(#t-lamp0)"/>
      ${sol.chase ? caught(880, 332, 0.95) : ''}
      <rect width="960" height="540" fill="url(#t-lv)"/>`, VB));
  }

  /* ---------- ряд подозреваемых и силуэт в маске ---------- */
  function suspects() {
    const fig = (svgStr, name, filt) => `<figure><div style="${filt ? 'filter:sepia(1) contrast(.9)' : ''}">${svgStr}</div><figcaption>${name}</figcaption></figure>`;
    return `<div class="suspects">${fig(Art.hattori(), 'Хаттори')}${fig(Art.kumagai(), 'Кумагаи')}${fig(Art.yamabuki(), 'Ямабуки')}${fig(Art.ryuto(), 'Рюто')}${fig(Art.hattori(), 'Кихэй, 1961', true)}
      <figure class="silh"><div style="filter:brightness(.55)">${Art.lantern()}</div><figcaption>Фонарщик · около 175 см</figcaption></figure></div>`;
  }

  Object.assign(window.Art, { tLine0: line0, tSuspects: suspects, tDraisine: draisine, tCaught: caught });
})();

/* ================= ФОНЫ СЮЖЕТНЫХ СТРАНИЦ ДЕЛА №2 ================= */
(function () {
  const { INK } = Art, rnd = Art.tRnd, rain = Art.rainLines;
  const sky = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const towers = (seed, base, col, lit) => { const r = rnd(seed); let s = '', x = 0; while (x < 960) { const w = 30 + r() * 60, h = 60 + r() * 200; s += `<rect x="${x.toFixed(0)}" y="${(base - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${col}"/>`; if (lit) for (let i = 0; i < 6; i++) if (r() < 0.55) s += `<rect x="${(x + 5 + r() * (w - 12)).toFixed(0)}" y="${(base - 10 - r() * h * 0.85).toFixed(0)}" width="4" height="6" fill="${lit}" opacity=".8"/>`; if (r() < 0.25) { const bx = x + 6; s += `<path d="M${bx} ${base - h} v-8 M${bx + 18} ${base - h} v-8" stroke="${col}" stroke-width="2"/><path d="M${bx - 2} ${base - h - 8} h22 v-14 q-11 -6 -22 0Z" fill="${col}"/>`; } x += w + 3; } return s; };
  // эстакада на бетонных арках с поездом
  const viaduct = (y, trainX) => `<path d="M0 ${y} H960 V${y + 18} H0Z" fill="#3a3f58" stroke="${INK}" stroke-width="2"/><path d="M0 ${y - 6} H960" stroke="#5a6080" stroke-width="3"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 120 - 10} ${y + 18} L${i * 120 - 10} 540 L${i * 120 + 14} 540 L${i * 120 + 14} ${y + 60} Q${i * 120 + 62} ${y + 24} ${i * 120 + 110} ${y + 60} L${i * 120 + 110} 540 L${i * 120 + 134} 540 L${i * 120 + 134} ${y + 18}Z" fill="#2a2e46" stroke="${INK}" stroke-width="2"/>`).join('')}
    ${trainX != null ? `<g transform="translate(${trainX} ${y - 34})">${[0, 1, 2, 3].map(k => `<rect x="${k * 118}" y="0" width="114" height="30" rx="4" fill="#c9ced8" stroke="${INK}" stroke-width="2"/><rect x="${k * 118}" y="8" width="114" height="4" fill="#2fae5a"/>${Array.from({ length: 6 }, (_, j) => `<rect x="${k * 118 + 8 + j * 17}" y="14" width="12" height="10" fill="#ffe3a0"/>`).join('')}`).join('')}</g>` : ''}`;

  const BG3 = {
    tetsumichi: () => `<defs>${sky('t-ts', '#070a1e', '#2a2348', '#6a3a3a')}</defs><rect width="960" height="540" fill="url(#t-ts)"/>
      ${towers(3, 330, '#151a38', '#e2ad58')}
      <!-- башня Рюто: стекло, красный неон -->
      <path d="M690 330 V60 L740 40 L790 60 V330Z" fill="#1c2440" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 40 }, (_, i) => `<path d="M694 ${70 + i * 6.5} H786" stroke="${i % 5 ? '#26305a' : '#3a4a80'}" stroke-width="2"/>`).join('')}
      <rect x="752" y="80" width="26" height="150" fill="#0e1228"/>${['Р', 'Ю', 'Т', 'О'].map((c, i) => `<text x="765" y="${112 + i * 34}" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="28" fill="#ff4a4a">${c}</text>`).join('')}
      <circle cx="740" cy="36" r="5" fill="#ff3a2a"/><circle cx="740" cy="36" r="16" fill="#ff3a2a" opacity=".3"/>
      ${Art.tStationFacade(120, 250, 460, 150)}<path d="M112 254 H588 L572 240 H128Z" fill="#3a2a24" stroke="${INK}" stroke-width="2"/>
      ${Art.tDome(170, 196, 80, 46)}${Art.tDome(530, 196, 80, 46)}
      <path d="M310 250 V150 L350 120 L390 150 V250Z" fill="url(#t-brick2)" stroke="${INK}" stroke-width="2.4"/>${Art.tClock(350, 180, 20, 23, 5)}
      ${['#c8302a', '#2a6aaa', '#2fae5a', '#e98a2a', '#9a5ad8'].map((c, i) => `<circle cx="${270 + i * 40}" cy="388" r="10" fill="${c}" stroke="${INK}" stroke-width="2"/><text x="${270 + i * 40}" y="392" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#fff">${i + 1}</text>`).join('')}
      ${viaduct(400, 520)}
      <rect y="470" width="960" height="70" fill="#14151c"/>
      ${rain(0, 0, 960, 540, 150, '#b9c8ff', 41)}
      <defs><linearGradient id="t-brick2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a28"/><stop offset="1" stop-color="#5a2418"/></linearGradient></defs>`,
    plaza: () => plaza(false),
    plazaDawn: () => plaza(true),
    deadEnd3: () => Art.tTunnel({ light: false, platform: false, extra: `
      <path d="M360 380 L600 380 L600 400 L360 400Z" fill="#5a2a1a" stroke="${INK}" stroke-width="2"/><path d="M380 330 L580 330 L580 380 L380 380Z" fill="#7a4a2a" stroke="${INK}" stroke-width="2.4"/>${[0, 1, 2, 3].map(i => `<path d="M${380 + i * 50} 330 L${400 + i * 50} 380" stroke="#c9a24a" stroke-width="6"/><path d="M${380 + i * 50} 330 L${400 + i * 50} 380" stroke="#111" stroke-width="6" stroke-dasharray="6 6"/>`).join('')}
      <path d="M380 240 L380 330M580 240 L580 330" stroke="#5a4a3a" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M386 ${246 + i * 10} H574" stroke="#6a3a26" stroke-width="7"/>`).join('')}
      ${Art.tDraisine(330, 470, 1.2, -8)}${Art.tDraisine(650, 490, 1.35, 12)}
      <path d="M520 120 L520 186" stroke="#3a3a40" stroke-width="2.4"/><g transform="rotate(14 520 186)"><path d="M512 186 Q520 176 528 186" stroke="#8a6a2a" stroke-width="2" fill="none"/><rect x="510" y="186" width="20" height="26" fill="#ff3a2a" stroke="${INK}" stroke-width="2"/><rect x="508" y="212" width="24" height="5" fill="#c9a24a"/><circle cx="520" cy="200" r="46" fill="#ff3a2a" opacity=".25" filter="url(#g-soft6)"/></g>` }),
    stationRoof: () => `<defs>${sky('t-rs', '#9ab0d8', '#f2c8b0', '#f6e2c0')}</defs><rect width="960" height="540" fill="url(#t-rs)"/>
      <circle cx="160" cy="300" r="50" fill="#fff2d0" opacity=".8"/>
      ${towers(9, 360, '#8a90b0', null)}${towers(17, 400, '#6a7094', null)}
      <!-- крыша: плитка, баки, антенны -->
      <path d="M0 380 H960 V540 H0Z" fill="#5a4a44"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 42} 380 L${i * 42 - 60} 540" stroke="#4a3a34" stroke-width="2"/>`).join('')}<path d="M0 380 H960" stroke="#7a6a5a" stroke-width="4"/>
      ${[[120, 300], [740, 290]].map(([x, y]) => `<path d="M${x + 6} ${y + 60} v22 M${x + 54} ${y + 60} v22" stroke="#3a2f2a" stroke-width="5"/><path d="M${x} ${y} h60 v60 h-60Z" fill="#6a5442" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 4} ${y} L${x + 30} ${y - 20} L${x + 64} ${y}Z" fill="#5a4636" stroke="${INK}" stroke-width="2.4"/>${[14, 30, 46].map(yy => `<path d="M${x} ${y + yy} h60" stroke="#4a3a2a" stroke-width="2"/>`).join('')}`).join('')}
      <path d="M600 380 V250 M590 262 h20 M584 280 h32" stroke="#3a3a44" stroke-width="3"/>
      <!-- обратная сторона больших часов -->
      <path d="M300 380 V230 L340 210 L380 230 V380Z" fill="#7a3424" stroke="${INK}" stroke-width="2.4"/><circle cx="340" cy="270" r="24" fill="#3a2a20" stroke="${INK}" stroke-width="2"/><path d="M340 270 L340 252 M340 270 L352 276" stroke="#8a8f98" stroke-width="3"/>
      <!-- маленький человек в чёрном на краю -->
      <g transform="translate(860 380)"><ellipse cx="0" cy="0" rx="14" ry="3" fill="#000" opacity=".3"/><path d="M-5 0 L-4 -26 L4 -26 L5 0Z" fill="#0b0b0f"/><path d="M-8 -26 L-7 -48 L7 -48 L8 -26Z" fill="#101016"/><path d="M-1 -46 L0 -30 L1 -46Z" fill="#e9e8e4"/><circle cx="0" cy="-37" r="2" fill="#c9a24a"/><circle cx="0" cy="-37" r="6" fill="#c9a24a" opacity=".3"/>
        <path d="M-6 -48 C-6 -58 6 -58 6 -48 Z" fill="#7a2a24"/><path d="M-5 -55 L-9 -64 L-3 -57Z M5 -55 L9 -64 L3 -57Z" fill="#e9e2cf"/><path d="M-3 -51 h2 M1 -51 h2" stroke="#000" stroke-width="1.4"/></g>`
  };
  function plaza(dawn) {
    const r = rnd(dawn ? 61 : 63);
    const umb = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M-22 0 Q0 -22 22 0Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/><path d="M0 -2 V30" stroke="#222" stroke-width="2"/><path d="M-6 30 L-5 56 L5 56 L6 30Z" fill="#2a2a32"/><path d="M-5 56 L-6 78 M5 56 L6 78" stroke="#1a1a20" stroke-width="5"/></g>`;
    return `<defs>${dawn ? sky('t-pd', '#5a6aa8', '#e8a8a8', '#f6d8b0') : sky('t-pn', '#080b22', '#2a2348', '#6a3a3a')}<linearGradient id="t-brick3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a28"/><stop offset="1" stop-color="#5a2418"/></linearGradient></defs>
      <rect width="960" height="540" fill="url(#${dawn ? 't-pd' : 't-pn'})"/>
      ${towers(dawn ? 5 : 7, 300, dawn ? '#7a7aa0' : '#151a38', dawn ? null : '#e2ad58')}
      ${Art.tStationFacade(260, 200, 440, 170)}<path d="M252 204 H708 L692 190 H268Z" fill="#3a2a24" stroke="${INK}" stroke-width="2"/>
      <path d="M440 200 V110 L480 84 L520 110 V200Z" fill="url(#t-brick3)" stroke="${INK}" stroke-width="2.4"/>${Art.tClock(480, 146, 24, dawn ? 6 : 9, dawn ? 2 : 0)}
      <path d="M0 370 H960 V540 H0Z" fill="${dawn ? '#6a6070' : '#1a1c24'}"/><path d="M0 370 H960" stroke="${dawn ? '#9a90a0' : '#5a6070'}" stroke-width="3"/>
      ${dawn ? Array.from({ length: 7 }, () => `<ellipse cx="${(r() * 960).toFixed(0)}" cy="${(400 + r() * 120).toFixed(0)}" rx="${(30 + r() * 60).toFixed(0)}" ry="${(4 + r() * 6).toFixed(0)}" fill="#f6c8c0" opacity=".55"/>`).join('') : ''}
      <!-- лестница в Мукаси-гай -->
      <g transform="translate(300 0)"><path d="M90 370 L230 370 L214 330 L106 330Z" fill="#22263a" stroke="${INK}" stroke-width="2"/><rect x="96" y="300" width="128" height="26" fill="#e9dcb0" stroke="${INK}" stroke-width="2"/><text x="160" y="318" text-anchor="middle" font-family="Oswald, sans-serif" font-size="13" fill="#2a1a0e">МУКАСИ-ГАЙ · 1952</text>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M${112 + i * 2} ${336 + i * 7} H${208 - i * 2}" stroke="#3a3f52" stroke-width="3"/>`).join('')}</g>
      ${dawn ? '' : [[760, 404, '#f2c522'], [600, 420, '#e9e9ee']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 30 L10 10 Q20 0 40 0 L80 0 Q96 0 104 10 L118 30Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-6" y="28" width="130" height="22" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M22 10 L36 2 H58 V22 H18Z M64 2 H82 L98 22 H64Z" fill="#1c2a44"/></g>`).join('')}
      ${dawn ? '' : [[300, 380, '#c8302a'], [380, 392, '#2a4a8a'], [460, 384, '#e8e2d0'], [880, 390, '#3a3a40']].map(([x, y, c]) => umb(x, y, c)).join('')}
      ${dawn ? '' : rain(0, 0, 960, 540, 140, '#b9c8ff', 47)}`;
  }
  Object.assign(Art.BG, BG3);
  // кабинет Рюто: фото сына с траурной лентой, нетронутая чашка, макет «Рюто-Экспресс»
  const office = Art.BG.ryutoOffice;
  Art.BG.ryutoOffice = () => office() + `
    <g transform="translate(720 300)"><rect x="0" y="0" width="70" height="88" fill="#1a1410" stroke="${INK}" stroke-width="3"/><rect x="6" y="6" width="58" height="76" fill="#9ab0c8"/><circle cx="35" cy="34" r="13" fill="#d4a682"/><path d="M22 28 Q35 12 48 28" fill="#6a3a1a"/><path d="M14 82 Q35 52 56 82Z" fill="#14141a"/>${Art.tSakura(26, 66, 0.5)}<path d="M0 0 L22 0 L0 22Z" fill="#0a0a0c"/><path d="M48 88 L70 66 L70 88Z" fill="#0a0a0c"/></g>
    <g transform="translate(270 404)"><path d="M0 0 Q2 16 14 18 Q26 16 28 0Z" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/><ellipse cx="14" cy="1" rx="14" ry="3" fill="#7a8a3a"/><path d="M-10 18 H38" stroke="#c9c2b0" stroke-width="4"/></g>`;
})();
