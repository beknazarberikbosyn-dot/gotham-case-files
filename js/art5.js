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
