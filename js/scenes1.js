/* Места дела №1 в 3D через Kit: кухня Кавабаты, рыбная лавка, закусочная «Свобода», стройка в гавани.
   Ось x — вправо, y — вверх, z — от зрителя; метры. Горячие точки — Art.HOT[место][улика]. */
(function () {
  const K = window.Kit, { INK } = K;
  window.Art.HOT = window.Art.HOT || {};
  const svgWrap = (inner, defs) => `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
  const hotOf = (cam, pts, pad) => {
    const P = pts.map(cam.P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), q = pad || 6;
    const x0 = Math.max(0, Math.min(...xs) - q), x1 = Math.min(960, Math.max(...xs) + q), y0 = Math.max(0, Math.min(...ys) - q), y1 = Math.min(540, Math.max(...ys) + q);
    return { x: +(x0 / 9.6).toFixed(1), y: +(y0 / 5.4).toFixed(1), w: +((x1 - x0) / 9.6).toFixed(1), h: +((y1 - y0) / 5.4).toFixed(1) };
  };
  const bp = (p, s) => { const [x, y, z] = p, [w, h, d] = s; return [[x, y, z], [x + w, y, z], [x, y + h, z], [x + w, y + h, z], [x, y, z + d], [x + w, y, z + d], [x, y + h, z + d], [x + w, y + h, z + d]]; };
  const cutout = art => art.replace(/<rect[^>]*fill="url\(#g-ht\)"[^>]*\/>/g, '');
  const dot = (C, q, r, fill, extra) => { const p = C.P(q), rr = Math.max(0.6, C.px(q, r)); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rr.toFixed(1)}" fill="${fill}"${extra || ''}/>`; };
  const circ = (c, r, n, y) => Array.from({ length: n || 24 }, (_, i) => { const a = i / (n || 24) * Math.PI * 2; return [c[0] + Math.cos(a) * r, y != null ? y : c[1], c[2] + Math.sin(a) * r]; });
  // прямоугольник на стене: LT, RT, RB, LB для стены, обращённой к зрителю (нормаль −z)
  const wallQ = (x0, x1, y0, y1, z) => [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]];
  // на левой стене (нормаль +x): слева — ближе к зрителю
  const leftQ = (x, z0, z1, y0, y1) => [[x, y1, z0], [x, y1, z1], [x, y0, z1], [x, y0, z0]];
  // на правой стене (нормаль −x): слева — дальше от зрителя
  const rightQ = (x, z0, z1, y0, y1) => [[x, y1, z1], [x, y1, z0], [x, y0, z0], [x, y0, z1]];
  const onQ = (C, q, art) => K.onPlane(C, [q[0], q[1], q[3]], art);
  // жёлтый номерок улики: треугольная палатка
  function marker(C, x, z, n, rot, y0) {
    const a = (rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), w = 0.07, d = 0.045, h = 0.1, b = y0 || 0;
    const P = (dx, y, dz) => [x + dx * ca - dz * sa, b + y, z + dx * sa + dz * ca];
    const F = [{ pts: [P(-w, 0, -d), P(w, 0, -d), P(w, h, 0), P(-w, h, 0)], c: '#f2c522' }, { pts: [P(w, 0, d), P(-w, 0, d), P(-w, h, 0), P(w, h, 0)], c: '#d8a812' },
      { pts: [P(-w, 0, d), P(-w, 0, -d), P(-w, h, 0)], c: '#b58f12' }, { pts: [P(w, 0, -d), P(w, 0, d), P(w, h, 0)], c: '#b58f12' }];
    let s = K.mesh(C, F, { sw: 1.2 });
    s += K.label(C, [P(-w * 0.7, h * 0.9, -d * 0.1 - 0.001), P(w * 0.7, h * 0.9, -d * 0.1 - 0.001), P(-w * 0.7, h * 0.1, -d * 0.9 - 0.001)], String(n), { color: INK, size: 0.95, font: 'Oswald, sans-serif', weight: 700, pad: 0.02 });
    return s;
  }
  const vig = (id, k) => `<radialGradient id="${id}" cx="50%" cy="48%" r="74%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${k || 0.66}"/></radialGradient>`;
  const rainSvg = (w, h, n, seed, col) => { let k = seed, s = ''; const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, l = 4 + r() * 8; s += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-l * 0.25).toFixed(1)} ${l.toFixed(1)}`; } return `<path d="${s}" stroke="${col || '#c0d4ff'}" stroke-width=".7" opacity=".5"/>`; };

  /* ============================================================
     КУХНЯ КАВАБАТЫ. Стоим в дверях. Низкий круглый стол-тябудай под лампой,
     мойка и окно на дальней стене, холодильник, телевизор слева, полка с телефоном справа.
     ============================================================ */
  (function () {
    const cam = K.camera({ eye: [0.15, 1.52, -1.15], yaw: -1, pitch: 16, f: 500, light: [0.1, 0.9, -0.3] });
    const X0 = -3.0, X1 = 3.0, Z1 = 4.0, CEIL = 2.4;
    const tbl = { c: [0.1, 0, 1.35], r: 0.64, h: 0.33 };
    const plate = [0.12, tbl.h + 0.004, 1.45];
    const shelf = { x: X1, z0: 2.2, z1: 3.2, y: 1.12 };
    const pad = [[X1 - 0.03, shelf.y + 0.2, 2.56], [X1 - 0.03, shelf.y + 0.2, 2.34], [X1 - 0.12, shelf.y + 0.01, 2.34], [X1 - 0.12, shelf.y + 0.01, 2.56]];
    const folder = { p: [0.42, tbl.h, 0.98], s: [0.34, 0.025, 0.24] };
    const tv = { p: [X0 + 0.05, 0.5, 1.7], s: [0.5, 0.46, 0.62] };
    const photo = wallQ(-2.45, -1.85, 1.45, 1.92, Z1 - 0.02);
    Art.HOT.kitchen = {
      bones: hotOf(cam, circ(plate, 0.2, 12), 6),
      pad: hotOf(cam, pad, 10),
      report: hotOf(cam, bp(folder.p, [folder.s[0], 0.05, folder.s[2]]), 10),
      photo79: hotOf(cam, photo, 4),
      tv: hotOf(cam, bp(tv.p, tv.s), 4)
    };

    (Art.CAM = Art.CAM || {}).kitchen = cam;
    function kitchen(sol) {
      sol = sol || {};
      const C = cam;
      let s = '';
      // стены, потолок, пол
      s += K.face(C, [[X0, CEIL, Z1], [X1, CEIL, Z1], [X1, 0, Z1], [X0, 0, Z1]], '#46585e', { n: [0, 0, -1], sw: 1.6, grime: 0.3 });
      s += K.face(C, [[X0, CEIL, -3], [X0, CEIL, Z1], [X0, 0, Z1], [X0, 0, -3]], '#3e4f55', { n: [1, 0, 0], sw: 1.6, grime: 0.3 });
      s += K.face(C, [[X1, CEIL, Z1], [X1, CEIL, -3], [X1, 0, -3], [X1, 0, Z1]], '#3a4a50', { n: [-1, 0, 0], sw: 1.6, grime: 0.3 });
      s += K.face(C, [[X0, CEIL, -3], [X1, CEIL, -3], [X1, CEIL, Z1], [X0, CEIL, Z1]], '#2a2620', { n: [0, -1, 0], sw: 1.4 });
      s += K.box(C, [X0, CEIL - 0.08, Z1 - 0.04], [X1 - X0, 0.08, 0.04], { c: '#4a3626', sw: 1 });
      s += K.face(C, [[X0, 0, -3], [X1, 0, -3], [X1, 0, Z1], [X0, 0, Z1]], '#5a3c26', { n: [0, 1, 0], sw: 0, tex: 'k-planks', texScale: [6, 7] });
      s += `<path d="${K.d3(C, [[X0, 0.001, -3], [X1, 0.001, -3], [X1, 0.001, Z1], [X0, 0.001, Z1]])}" fill="#000" filter="url(#k-grime)" opacity=".14"/>`;
      // Отблеск мокрого окна на кафеле, плинтус и тени у стены.
      s += K.face(C, wallQ(-1.82, 1.38, .8, 1.31, Z1-.002), '#769195', {tex:'k-tile', texScale:[8, 1.3], sw:1});
      s += K.box(C, [X0,0,Z1-.05], [X1-X0,.09,.05], {c:'#413331', sw:1});
      s += K.glow(...C.P([.12,1.66,Z1]), 230, 135, '#84b9ff', .24);
      s += K.floorShadow(C, -1.86, Z1-.8, 2.3, Z1, .5);
      // окно с ночным городом и дождём
      const win = wallQ(-0.75, 0.95, 1.08, 2.05, Z1 - 0.01);
      s += K.face(C, wallQ(-0.83, 1.03, 1.0, 2.13, Z1 - 0.005), '#3a2718', { n: [0, 0, -1], sw: 1.8 });
      s += onQ(C, win, `<svg viewBox="0 0 170 97"><defs><linearGradient id="kw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset="1" stop-color="#23264a"/></linearGradient></defs><rect width="170" height="97" fill="url(#kw-sky)"/><rect x="8" y="40" width="40" height="57" fill="#141633"/><rect x="56" y="26" width="52" height="71" fill="#0f112a"/><rect x="114" y="46" width="50" height="51" fill="#171a3a"/>${[[14, 48], [24, 62], [14, 78], [64, 34], [80, 52], [96, 34], [122, 56], [140, 72], [150, 54]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="6" fill="#f2c46b" opacity=".85"/>`).join('')}<rect x="66" y="66" width="30" height="10" rx="2" fill="#ff4f8a" opacity=".9"/><rect x="128" y="20" width="10" height="30" rx="2" fill="#33e0d0" opacity=".8"/>${rainSvg(170, 97, 70, 7)}</svg>`);
      s += `<path d="${K.line3(C, [0.1, 1.08, Z1 - 0.02], [0.1, 2.05, Z1 - 0.02])}${K.line3(C, [-0.75, 1.56, Z1 - 0.02], [0.95, 1.56, Z1 - 0.02])}" stroke="#3a2718" stroke-width="4"/>`;
      s += onQ(C, wallQ(-.9, 1.1, .95, 2.18, Z1-.03), `<svg viewBox="0 0 200 123">
        <path d="M12 5H188M12 114H188" stroke="#9fbaca" opacity=".66" stroke-width="2"/>
        ${[1,-1].map(d => `<g transform="translate(${d===1?0:200} 0) scale(${d} 1)">
          <path d="M4 5Q13 43 9 67L3 112Q19 119 33 110L17 68Q41 27 40 5Z" fill="#516077" stroke="#202033" stroke-width="2"/>
          <path d="M10 7L14 53L18 8L18 42L28 6L14 68L12 105L20 90L24 113L27 112L19 70Q44 14 38 6Z" fill="#8193a5"/>
          <path d="M14 69L19 112L21 109L16 72L32 18L17 55Z" fill="#c6d2ca"/>
          <path d="M7 66L21 64L21 70L8 72Z" fill="#c39b5c" stroke="#322134"/>
        </g>`).join('')}
      </svg>`);
      // фото выпуска 1979
      s += K.face(C, wallQ(-2.5, -1.8, 1.4, 1.97, Z1 - 0.015), '#5b3e28', { n: [0, 0, -1], sw: 1.6 });
      s += onQ(C, photo, `<svg viewBox="0 0 60 47"><rect width="60" height="47" fill="#cbbd9a"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${7 + (i % 6) * 9.2}" cy="${14 + Math.floor(i / 6) * 16}" r="3.2" fill="#6e5c44"/><rect x="${4 + (i % 6) * 9.2}" y="${18 + Math.floor(i / 6) * 16}" width="6" height="7" fill="#6e5c44"/>`).join('')}<rect x="2" y="41" width="56" height="4" fill="#a8956e"/></svg>`);
      // столешница с мойкой и тумбами
      s += K.box(C, [-1.8, 0, Z1 - 0.62], [3.15, 0.82, 0.62], { c: { front: '#5b4330', side: '#4a3626', top: '#5b4330' }, sw: 1.6, tex: { front: 'k-wood' }, ao: 'down' });
      [-1.8, -0.75, 0.3].forEach(x => { s += `<path d="${K.line3(C, [x + 1.05, 0.05, Z1 - 0.621], [x + 1.05, 0.8, Z1 - 0.621])}" stroke="${INK}" stroke-width="1.4"/>`; s += K.box(C, [x + 0.42, 0.62, Z1 - 0.64], [0.2, 0.035, 0.02], { c: '#c9b07a', sw: 0.8 }); });
      s += K.box(C, [-1.84, 0.82, Z1 - 0.66], [3.23, 0.05, 0.66], { c: { top: '#9aa2a3', front: '#7a8283', side: '#7a8283' }, sw: 1.4, tex: { top: 'k-metal' } });
      s += K.face(C, [[-0.5, 0.873, Z1 - 0.52], [0.4, 0.873, Z1 - 0.52], [0.4, 0.873, Z1 - 0.12], [-0.5, 0.873, Z1 - 0.12]], '#5a6264', { n: [0, 1, 0], sw: 1.2 });
      s += onQ(C, wallQ(-.38,.18,.87,1.27,Z1-.18), `<svg viewBox="0 0 56 40">
        <path d="M32 39V17C32 0 12 3 12 16V21M31 31L41 26" stroke="#202232" stroke-width="6" fill="none"/>
        <path d="M32 39V17C32 0 12 3 12 16V21M31 31L41 26" stroke="#9ab3ca" stroke-width="3.8" fill="none"/>
        <path d="M31 36V14Q29 3 17 9" fill="none" stroke="#fffce8"/>
      </svg>`);
      // Эмалированный чайник и хлебница.
      s += onQ(C, wallQ(.68,1.23,.86,1.28,Z1-.45), `<svg viewBox="0 0 55 42">
        <path d="M17 24Q16 -8 41 9Q49 14 43 26" fill="none" stroke="#1e1721" stroke-width="4"/>
        <path d="M13 32L2 16L9 17L16 23Q19 15 25 15H37Q52 22 46 38Q28 43 14 38Z" fill="#b94b38" stroke="#211f27" stroke-width="1.8"/>
        <path d="M16 34L20 22Q35 26 45 21L46 36Q25 31 16 34" fill="#f2dcc0"/>
        <path d="M21 17Q27 11 40 17ZM30 15V11" stroke="#2e2731" stroke-width="3"/>
        <path d="M23 21Q19 27 21 31" stroke="white" fill="none" stroke-width="2.6"/>
      </svg>`);
      s += onQ(C, wallQ(-1.57,-1.06,.87,1.12,Z1-.45), `<svg viewBox="0 0 51 25">
        <path d="M1 24V13Q1 2 12 2H38Q50 2 50 14V24Z" fill="#d7c9ad" stroke="#30242a" stroke-width="2"/>
        <path d="M5 22V12Q6 5 15 5H37Q45 5 45 14V22Z" fill="#ac583f"/>
        <path d="M8 10H42M8 13H42M8 16H42" stroke="#682e2a"/><path d="M19 18H31" stroke="#ffe5ba" stroke-width="2"/>
      </svg>`);
      // холодильник
      const fr = { p: [1.5, 0, Z1 - 0.68], s: [0.72, 1.78, 0.66] };
      s += K.box(C, fr.p, fr.s, { c: { front: '#e2dac2', side: '#b9b098', top: '#cfc7ae' }, sw: 1.8, ao: 'down', grime: 0.15 });
      const fz = fr.p[2] - 0.003;
      s += `<path d="${K.line3(C, [fr.p[0], 1.22, fz], [fr.p[0] + fr.s[0], 1.22, fz])}" stroke="${INK}" stroke-width="1.6"/>`;
      s += K.box(C, [fr.p[0] + 0.6, 1.32, fz - 0.03], [0.03, 0.32, 0.03], { c: '#8a826c', sw: 0.8 }) + K.box(C, [fr.p[0] + 0.6, 0.7, fz - 0.03], [0.03, 0.42, 0.03], { c: '#8a826c', sw: 0.8 });
      s += onQ(C, wallQ(fr.p[0] + 0.12, fr.p[0] + 0.24, 1.48, 1.6, fz - 0.002), `<svg viewBox="0 0 20 20"><path d="M10 1 L12.6 7.4 L19 7.6 L14 11.8 L15.8 18.6 L10 14.6 L4.2 18.6 L6 11.8 L1 7.6 L7.4 7.4Z" fill="#e0b52c" stroke="#222" stroke-width="1.2"/></svg>`);
      s += onQ(C, wallQ(fr.p[0] + 0.1, fr.p[0] + 0.3, 1.05, 1.12, fz - 0.002), `<svg viewBox="0 0 40 14"><path d="M2 7 Q14 -1 28 7 Q14 15 2 7Z M28 7 L38 1 L38 13Z" fill="#4b7fb0" stroke="#222" stroke-width="1.2"/><circle cx="8" cy="6" r="1.4" fill="#111"/></svg>`);
      s += onQ(C, wallQ(fr.p[0] + 0.18, fr.p[0] + 0.44, 0.62, 0.96, fz - 0.002), `<svg viewBox="0 0 40 52"><rect width="40" height="52" fill="#f5f1e6" stroke="#333" stroke-width="1"/><path d="M5 10h28M5 18h22M5 26h26M5 34h18" stroke="#888" stroke-width="2"/><circle cx="20" cy="3" r="3" fill="#c8432f"/></svg>`);
      // телевизор на тумбе у левой стены (экран смотрит в комнату)
      s += K.box(C, [X0, 0, 1.6], [0.6, 0.5, 0.82], { c: { front: '#3a2a1d', side: '#4a3626', top: '#2e2016' }, sw: 1.6, tex: { right: 'k-wood' } });
      s += K.box(C, tv.p, tv.s, { c: { front: '#2a2a2c', side: '#333336', top: '#232325' }, sw: 1.8 });
      const sx = tv.p[0] + tv.s[0] + 0.002, scr = leftQ(sx, tv.p[2] + 0.07, tv.p[2] + tv.s[2] - 0.16, tv.p[1] + 0.08, tv.p[1] + tv.s[1] - 0.07);
      s += onQ(C, scr, `<svg viewBox="0 0 104 84"><rect width="104" height="84" rx="12" fill="#3b78c8"/><path d="M8 62 L30 42 L48 50 L70 30 L96 36" stroke="#5a6a7a" stroke-width="5" fill="none"/><path d="M30 42 H70" stroke="#c9cdd2" stroke-width="3"/><rect x="38" y="30" width="18" height="10" fill="#f2c522" stroke="#222" stroke-width="1"/><circle cx="60" cy="22" r="6" fill="#f6e7b0"/><path d="M60 28 V40 M54 34 H66" stroke="#f6e7b0" stroke-width="3"/><rect x="0" y="70" width="104" height="12" fill="#c8432f"/><text x="4" y="79" font-family="Oswald, sans-serif" font-size="7" fill="#fff">ЗЕНИТ СПАСАЕТ АВТОБУС</text><rect width="104" height="84" rx="12" fill="url(#g-scan)" opacity=".5"/></svg>`);
      [[0.08, 0.3], [0.08, 0.18]].forEach(([dz, dy]) => { s += dot(C, [sx + 0.001, tv.p[1] + dy, tv.p[2] + tv.s[2] - dz], 0.022, '#777'); });
      s += K.tube(C, [tv.p[0] + 0.25, tv.p[1] + tv.s[1], tv.p[2] + 0.25], [tv.p[0] + 0.3, tv.p[1] + tv.s[1] + 0.42, tv.p[2] + 0.05], 0.006, '#888', { n: 6, outline: false }) + K.tube(C, [tv.p[0] + 0.25, tv.p[1] + tv.s[1], tv.p[2] + 0.35], [tv.p[0] + 0.32, tv.p[1] + tv.s[1] + 0.4, tv.p[2] + 0.62], 0.006, '#888', { n: 6, outline: false });
      { const c = C.P([sx, tv.p[1] + 0.25, tv.p[2] + 0.3]); s += Live.FX.flicker(K.glow(c[0], c[1], 70, 50, '#7cb4ff', 0.3), 0.6, 2.2); }
      // сёдзи в комнату с татами (правая стена, ближе к зрителю)
      const sh = rightQ(X1 - 0.005, -0.6, 1.8, 0, 2.0);
      s += K.face(C, sh, '#e9e2cc', { n: [-1, 0, 0], sw: 1.8 });
      for (let i = 1; i < 6; i++) s += `<path d="${K.line3(C, [X1 - 0.01, i * 0.34, -0.6], [X1 - 0.01, i * 0.34, 1.8])}" stroke="#7a6a50" stroke-width="1.4"/>`;
      for (let i = 1; i < 4; i++) s += `<path d="${K.line3(C, [X1 - 0.01, 0, -0.6 + i * 0.6], [X1 - 0.01, 2.0, -0.6 + i * 0.6])}" stroke="#7a6a50" stroke-width="1.4"/>`;
      // полка с телефоном и блокнотом (правая стена)
      s += K.box(C, [X1 - 0.3, shelf.y - 0.04, shelf.z0], [0.3, 0.04, shelf.z1 - shelf.z0], { c: { top: '#6b5038', front: '#5b4330', side: '#5b4330' }, sw: 1.4 });
      s += K.box(C, [X1 - 0.27, shelf.y, 2.8], [0.22, 0.1, 0.26], { c: { top: '#cfc5ad', front: '#b9af97', side: '#a89e86' }, sw: 1.4 });
      s += K.tube(C, [X1 - 0.16, shelf.y + 0.14, 2.78], [X1 - 0.16, shelf.y + 0.14, 3.08], 0.035, '#b9af97', { n: 10, sw: 1.2 });
      s += onQ(C, pad, `<svg viewBox="0 0 30 26"><rect width="30" height="26" fill="#f6f1e2" stroke="#333" stroke-width="1"/><path d="M1 3 h28" stroke="#c8432f" stroke-width="2"/><path d="M3 9h24M3 14h24M3 19h24" stroke="#c9c1ae" stroke-width=".8"/></svg>`);
      s += K.tube(C, [X1 - 0.2, shelf.y + 0.01, 2.68], [X1 - 0.06, shelf.y + 0.01, 2.76], 0.008, '#e2b23a', { n: 6 });
      s += `<path d="${K.line3(C, [X1 - 0.05, shelf.y + 0.08, 3.06], [X1 - 0.03, 0.3, 3.15])}" stroke="#2a2a2a" stroke-width="1.6"/>`;
      s += Live.FX.slot('room');
      // меловой контур: человек упал на бок между столом и окном зрителя, рука к столу
      s += K.onPlane(C, [[-2.55, 0.003, 1.75], [-0.75, 0.003, 1.75], [-2.55, 0.003, 0.85]], `<svg viewBox="0 0 200 100"><g fill="none" stroke="#f2efe6" stroke-width="2.6" stroke-dasharray="7 4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><circle cx="174" cy="52" r="12"/><path d="M160 40 Q130 32 102 36 Q92 50 102 66 Q130 70 160 62"/><path d="M156 40 L180 24 L198 20 M198 28 L182 32 L160 46"/><path d="M156 62 L150 82 L136 92 M128 88 L140 78 L146 64"/><path d="M102 38 L58 28 L14 32 L10 40 L56 42 L100 50"/><path d="M100 54 L60 62 L22 76 L26 84 L64 74 L102 66"/></g></svg>`);
      // дзабутоны вокруг стола
      [[-.75,1.35,.5],[.95,1.35,.5],[.1,2.25,.55]].forEach(([x,z,w]) => {
        const a = w / 2;
        s += K.floorShadow(C, x-a-.02,z-a-.02,x+a+.02,z+a,.58);
        s += K.onPlane(C, [[x-a,.07,z+a],[x+a,.07,z+a],[x-a,0,z-a]], `<svg viewBox="0 0 100 100">
          <path d="M2 6Q46 -2 96 4Q103 47 97 94Q44 104 3 95Q-1 58 2 6" fill="#572133" stroke="#1e1220" stroke-width="3"/>
          <path d="M3 6Q48 -2 95 5L91 17Q98 53 94 77Q47 91 4 78L8 67Q3 45 7 15Z" fill="#963c47"/>
          <path d="M5 9L27 22L13 11Q55 6 76 12L94 6Q31 0 5 9M6 75Q14 69 18 45L15 68L32 60Z" fill="#d27a6b"/>
          <path d="M95 74L68 61L89 66L85 40ZM46 36L59 42L45 44Z" fill="#642134"/>
          <path d="M4 86Q50 97 97 85" fill="none" stroke="#e19175" stroke-width="1.5" stroke-dasharray="3 2"/>
        </svg>`);
      });
      // стол-тябудай
      const T = tbl;
      [[0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]].forEach(([dx, dz]) => { s += K.box(C, [T.c[0] + dx - 0.03, 0, T.c[2] + dz - 0.03], [0.06, T.h - 0.04, 0.06], { c: '#3a2414', sw: 1 }); });
      s += `<path d="${K.d3(C, circ([T.c[0], 0, T.c[2]], T.r + 0.08, 28, 0.002))}" fill="#000" opacity=".45" filter="url(#k-blur)"/>`;
      s += K.cyl(C, [T.c[0], T.h - 0.04, T.c[2]], T.r, 0.04, '#5e3a22', { n: 32, capFill: '#7a4f30', sw: 2 });
      s += `<path d="${K.d3(C, circ([T.c[0] - 0.08, 0, T.c[2] - 0.05], T.r * 0.55, 24, T.h + 0.001))}" fill="#c89a6a" opacity=".18"/>`;
      const surface = circ(T.c, T.r-.009, 56, T.h+.002);
      s += K.texture(C, surface, 'k-wood', [.15,.045]);
      s += `<path d="${K.d3(C,surface)}" fill="none" stroke="#ffce8c" stroke-opacity=".55" stroke-width="1.5"/>`;
      for (const [x,z,r] of [[plate[0],plate[2],.21],[-.32,1.5,.08],[.43,1.61,.079]]) {
        s += `<path d="${K.d3(C,circ([x+.016,0,z-.02],r,24,T.h+.003))}" fill="#271629" opacity=".5" filter="url(#k-blur)"/>`;
      }
      // тарелка со скелетом трески
      s += K.cyl(C, [plate[0], T.h, plate[2]], 0.2, 0.018, '#1d2a48', { n: 28, capFill: '#24345a', sw: 1.4 });
      s += `<path d="${K.d3(C, circ(plate, 0.17, 28, T.h + 0.02))}" fill="none" stroke="#c9a066" stroke-width="1.4"/>`;
      s += K.onPlane(C, [[plate[0] - 0.17, T.h + 0.021, plate[2] + 0.07], [plate[0] + 0.17, T.h + 0.021, plate[2] + 0.07], [plate[0] - 0.17, T.h + 0.021, plate[2] - 0.07]], `<svg viewBox="-90 -22 180 44"><g stroke="#f1e8d0" stroke-linecap="round" fill="none"><path d="M-60 0 L58 0" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const x = -48 + i * 9; return `<path d="M${x} -2 L${x + 6} -15M${x} 2 L${x + 4} ${i < 6 ? 17 : 12}" stroke-width="2.6"/>`; }).join('')}<path d="M-60 0 Q-74 -14 -86 -4 Q-80 8 -60 6Z" fill="#e8dcc0" stroke="#6a5a3c" stroke-width="2"/><path d="M58 0 L74 -14 L70 0 L74 14Z" fill="#e8dcc0" stroke-width="2"/></g><circle cx="-74" cy="-4" r="3" fill="#2a2a2a"/></svg>`);
      // соль, рассыпанная от тарелки к краю стола
      [[-0.12, 1.32], [-0.18, 1.27], [-0.24, 1.22], [-0.3, 1.17], [-0.37, 1.12], [0.34, 1.52], [0.4, 1.56]].forEach(([x, z], i) => { s += dot(C, [x, T.h + 0.002, z], 0.008 + (i % 2) * 0.003, '#fbfbf5'); });
      // миска риса
      s += K.cyl(C, [-0.32, T.h, 1.5], 0.06, 0.07, '#2f3a60', { n: 18, r2: 0.085, capFill: '#f4f1ea' });
      // опрокинутая чашка и лужица чая
      s += `<path d="${K.d3(C, circ([0.52, 0, 1.62], 0.1, 18, T.h + 0.002).map(p => [p[0], p[1], 1.62 + (p[2] - 1.62) * 0.6]))}" fill="#9b7a3c" opacity=".55"/>`;
      s += K.tube(C, [0.38, T.h + 0.04, 1.62], [0.48, T.h + 0.04, 1.6], 0.04, '#7e9a7a', { n: 14, r2: 0.035, capFill: '#2a3a2a' });
      // палочки
      [[0, 0], [0.02, 0.025]].forEach(([dx, dz]) => { s += K.tube(C, [0.28 + dx, T.h + 0.008, 1.2 + dz], [0.56 + dx, T.h + 0.008, 1.32 + dz], 0.006, '#c9a66b', { n: 6, r2: 0.004 }); });
      // папка с отчётом
      s += K.box(C, folder.p, folder.s, { c: { top: '#d8b56a', front: '#b8954a', side: '#b8954a' }, sw: 1.4 });
      s += K.plate(C, [[folder.p[0] + 0.06, folder.p[1] + 0.026, folder.p[2] + 0.17], [folder.p[0] + 0.27, folder.p[1] + 0.026, folder.p[2] + 0.17], [folder.p[0] + 0.27, folder.p[1] + 0.026, folder.p[2] + 0.11], [folder.p[0] + 0.06, folder.p[1] + 0.026, folder.p[2] + 0.11]], 'ПОЛИЦИЯ', { bg: '#f6f1e2', color: '#c8432f', size: 0.7, sw: 0.6, font: 'Oswald, sans-serif', n: [0, 1, 0] });
      // номерки улик
      s += marker(C, -0.42, 1.12, 1, -10, T.h) + marker(C, 0.3, 1.0, 2, 8, T.h) + marker(C, 0.98, 0.72, 3, 0);
      // лампа над столом и её свет
      // лампа на шнуре чуть качается от сквозняка из двери, свет дрожит вместе с ней
      { let lamp = `<path d="${K.line3(C, [T.c[0], CEIL, T.c[2]], [T.c[0], 1.92, T.c[2]])}" stroke="#111" stroke-width="1.6"/>`;
        lamp += onQ(C, wallQ(T.c[0]-.33,T.c[0]+.33,1.65,1.99,T.c[2]), `<svg viewBox="0 0 132 68">
          <path d="M54 15L57 3H75L78 15" fill="#44343c" stroke="#140e1b" stroke-width="2"/>
          <path d="M2 56C28 48 19 11 66 10S104 46 130 56Z" fill="#a87542" stroke="#211927" stroke-width="2.5"/>
          <path d="M10 54Q26 43 33 25Q43 11 68 12Q40 22 40 51L67 13L79 51L81 16Q102 30 112 55Z" fill="#ecc27f"/>
          <path d="M25 45Q38 17 55 17Q40 22 34 44Z" fill="#fff5cd"/>
          <ellipse cx="66" cy="56" rx="64" ry="8" fill="#ffdc91" stroke="#452731" stroke-width="2"/>
          <ellipse cx="66" cy="55" rx="31" ry="7" fill="#fffbe5"/>
        </svg>`);
        lamp += Live.FX.flicker(K.cone(C, [T.c[0], 1.7, T.c[2]], 0.3, T.h, 1.0, '#ffd89a', 0.22), 0.12, 0.7);
        const L = C.P([T.c[0], 1.7, T.c[2]]), F = C.P([T.c[0], T.h, T.c[2]]), top = C.P([T.c[0], CEIL, T.c[2]]);
        lamp += K.glow(L[0], L[1] + 6, 70, 22, '#ffe8b8', 0.6);
        s += Live.FX.flicker(K.glow(F[0], F[1], 260, 90, '#ffd89a', 0.22), 0.1, 0.7);
        s += Live.FX.sway(lamp, top[0], top[1], 1.4, 4.2); }
      s += `<rect width="960" height="540" fill="url(#kk-vig)"/>`;
      return svgWrap(s, vig('kk-vig', 0.7));
    }
    Art.kitchen = kitchen;
  })();

  /* ============================================================
     РЫБНАЯ ЛАВКА МУРАКАМИ. Стоим перед прилавком-витриной; за ним — Мураками,
     справа бочки 七 и 六, слева полка с кошкой и кассой, на полу корзина с обрывками.
     ============================================================ */
  (function () {
    const cam = K.camera({ eye: [0.0, 1.72, -2.75], yaw: -2, pitch: 9, f: 540, light: [-0.2, 0.85, -0.45] });
    const X0 = -3.6, X1 = 3.6, Z1 = 2.6, CEIL = 2.75;
    const ctr = { x0: -2.3, x1: 1.5, z0: 0.15, z1: 0.95, h: 1.0 };
    const ledger = { c: [-0.35, ctr.h + 0.01, 0.62], w: 0.5, d: 0.34 };
    const b7 = { c: [2.1, 0, 1.05], r: 0.34, h: 0.78 }, b6 = { c: [2.95, 0, 1.75], r: 0.32, h: 0.82 };
    const side = { p: [-3.45, 0, 1.25], s: [0.95, 0.95, 0.8] };
    const bask = { c: [-1.45, 0, -0.35], r: 0.24 };
    Art.HOT.fishshop = {
      ledger: hotOf(cam, [[ledger.c[0] - ledger.w / 2, ledger.c[1], ledger.c[2] - ledger.d / 2], [ledger.c[0] + ledger.w / 2, ledger.c[1] + 0.03, ledger.c[2] + ledger.d / 2], [ledger.c[0] - ledger.w / 2, ledger.c[1], ledger.c[2] + ledger.d / 2], [ledger.c[0] + ledger.w / 2, ledger.c[1], ledger.c[2] - ledger.d / 2]], 8),
      barrel: hotOf(cam, [...circ(b7.c, b7.r + 0.03, 12, 0), ...circ(b7.c, b7.r, 12, b7.h + 0.25)], 2),
      invoice: hotOf(cam, [...circ(bask.c, bask.r + 0.06, 12, 0), ...circ(bask.c, bask.r + 0.06, 12, 0.48)], 4),
      neko: hotOf(cam, [[side.p[0] + 0.05, side.s[1], side.p[2] + 0.22], [side.p[0] + 0.4, side.s[1] + 0.36, side.p[2] + 0.22]], 6)
    };
    // рыба, лежащая на льду (вид сверху): голова влево
    const fishTop = (col, dark) => `<svg viewBox="0 0 120 40"><path d="M8 20 Q14 4 46 5 Q80 6 96 16 L116 4 Q110 20 116 36 L96 24 Q80 34 46 35 Q14 36 8 20Z" fill="${col}" stroke="#222" stroke-width="2"/><path d="M30 8 Q28 20 30 32" stroke="${dark}" stroke-width="1.6" fill="none"/><path d="M40 20 Q70 16 96 20" stroke="${dark}" stroke-width="1" opacity=".6" fill="none"/><path d="M14 24 Q40 34 80 28" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/><circle cx="18" cy="15" r="3.2" fill="#e9e3c8" stroke="#222"/><circle cx="18" cy="15" r="1.6" fill="#111"/></svg>`;
    (Art.CAM = Art.CAM || {}).fishshop = cam;
    function fishshop(sol) {
      sol = sol || {};
      const C = cam;
      let s = '';
      // стены: тёмные доски, потолок с балками, пол — мокрый бетон
      s += K.face(C, [[X0, CEIL, Z1], [X1, CEIL, Z1], [X1, 0, Z1], [X0, 0, Z1]], '#4a3220', { n: [0, 0, -1], sw: 1.6, tex: 'k-wood', texScale: [1, 9] });
      for (let x = X0 + 0.5; x < X1; x += 0.5) s += `<path d="${K.line3(C, [x, 0, Z1 - 0.002], [x, CEIL, Z1 - 0.002])}" stroke="#2a1a0e" stroke-width="1.6"/>`;
      s += K.face(C, [[X0, CEIL, -3], [X0, CEIL, Z1], [X0, 0, Z1], [X0, 0, -3]], '#3e2a1a', { n: [1, 0, 0], sw: 1.6, tex: 'k-wood' });
      s += K.face(C, [[X1, CEIL, Z1], [X1, CEIL, -3], [X1, 0, -3], [X1, 0, Z1]], '#3a2818', { n: [-1, 0, 0], sw: 1.6, tex: 'k-wood' });
      s += K.face(C, [[X0, CEIL, -3], [X1, CEIL, -3], [X1, CEIL, Z1], [X0, CEIL, Z1]], '#20140b', { n: [0, -1, 0], sw: 1.4 });
      [0.2, 1.4].forEach(z => { s += K.box(C, [X0, CEIL - 0.16, z], [X1 - X0, 0.16, 0.16], { c: '#2a1a0e', sw: 1 }); });
      s += K.face(C, [[X0, 0, -3], [X1, 0, -3], [X1, 0, Z1], [X0, 0, Z1]], '#3a4448', { n: [0, 1, 0], sw: 0, tex: 'k-concrete', texScale: [5, 4] });
      s += `<path d="${K.d3(C, [[X0, 0.001, -3], [X1, 0.001, -3], [X1, 0.001, Z1], [X0, 0.001, Z1]])}" fill="#000" filter="url(#k-grime)" opacity=".35"/>`;
      s += K.face(C, [[-0.6, 0.003, -1.5], [0.6, 0.003, -1.5], [0.6, 0.003, -1.35], [-0.6, 0.003, -1.35]], '#0c0f10', { n: [0, 1, 0], sw: 1 });
      for (let i = 1; i < 12; i++) s += `<path d="${K.line3(C, [-0.6 + i * 0.1, 0.004, -1.5], [-0.6 + i * 0.1, 0.004, -1.35])}" stroke="#30383b" stroke-width="1"/>`;
      // доска бочек: 五, 六, 七
      const bz = Z1 - 0.02, bx0 = -1.0, bx1 = 1.1, by0 = 1.98, by1 = 2.5;
      s += K.box(C, [bx0 - 0.04, by0 - 0.04, bz - 0.04], [bx1 - bx0 + 0.08, by1 - by0 + 0.08, 0.04], { c: '#7a5a32', sw: 1.4 });
      s += K.face(C, wallQ(bx0, bx1, by0, by1, bz - 0.045), '#d9c79c', { n: [0, 0, -1], sw: 1 });
      [['五', 'скумбрия', '#1a1a1a', '#333'], ['六', 'треска · до 12.XI', '#1a1a1a', '#333'], ['七', 'треска · новая соль!', '#b0241c', '#b0241c']].forEach(([k, t, kc, tc], i) => {
        const y1 = by1 - 0.03 - i * 0.155, y0 = y1 - 0.14, z = bz - 0.047;
        s += K.label(C, [[bx0 + 0.04, y1, z], [bx0 + 0.2, y1, z], [bx0 + 0.04, y0, z]], k, { color: kc, size: 0.9, font: "'Noto Serif JP', serif", weight: 700, pad: 0 });
        s += K.label(C, [[bx0 + 0.24, y1, z], [bx1 - 0.05, y1, z], [bx0 + 0.24, y0, z]], t, { color: tc, size: 0.62, font: 'Oswald, sans-serif', align: 'start', pad: 0.02 });
      });
      // полки за прилавком с банками
      [[-2.9, -1.2], [1.45, 3.3]].forEach(([x0, x1], k) => {
        s += K.box(C, [x0, 1.55, Z1 - 0.32], [x1 - x0, 0.04, 0.32], { c: { top: '#3a2414', front: '#2a1a0e', side: '#2a1a0e' }, sw: 1.2 });
        const cols = k ? ['#f0e6cc', '#203a30', '#c8432f', '#f0e6cc', '#3d5a80'] : ['#2f5d3a', '#7a2a24', '#d9c79c', '#2a3f66', '#5d3a6a'];
        cols.forEach((c, i) => { const x = x0 + 0.18 + i * (x1 - x0 - 0.3) / 4; s += i % 2 ? K.cyl(C, [x, 1.59, Z1 - 0.16], 0.07, 0.2 + (i % 3) * 0.04, c, { n: 12 }) : K.box(C, [x - 0.07, 1.59, Z1 - 0.22], [0.14, 0.22 + (i % 3) * 0.03, 0.12], { c, sw: 1.2 }); });
      });
      // флаг тайрё-бата на левой стене
      s += onQ(C, leftQ(X0 + 0.005, 0.0, 0.8, 1.5, 2.3), `<svg viewBox="0 0 80 64"><rect width="80" height="64" fill="#e8e1cf"/><path d="M0 14 H80M0 30 H80" stroke="#c8302a" stroke-width="7"/><circle cx="40" cy="48" r="9" fill="#2a5b9a"/><text x="62" y="58" font-family="'Noto Serif JP', serif" font-size="12" fill="#1a1a1a">大漁</text></svg>`);
      // постер Сумоиста на дальней стене справа
      s += K.face(C, wallQ(2.38, 3.12, 1.55, 2.62, Z1 - 0.012), '#1a1008', { n: [0, 0, -1], sw: 1.4 });
      s += onQ(C, wallQ(2.41, 3.09, 1.58, 2.59, Z1 - 0.015), Art.posterSumo());
      // Мураками за прилавком
      s += Live.FX.slot('counter');
      // весы на цепи
      const sc = [-0.55, 1.62, 1.05], _s0 = s.length;
      s += `<path d="${K.line3(C, [sc[0], CEIL, sc[2]], [sc[0], sc[1] + 0.13, sc[2]])}" stroke="#777" stroke-width="1.4"/>`;
      s += K.cyl(C, [sc[0], sc[1] - 0.12, sc[2] + 0.03], 0.12, 0.05, '#c8c8c0', { n: 20, capFill: '#e8e1cf' });
      { const c = C.P(sc), r = C.px(sc, 0.12); s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#e8e1cf" stroke="${INK}" stroke-width="1.8"/><path d="M${c[0].toFixed(1)} ${c[1].toFixed(1)} l${(r * 0.5).toFixed(1)} ${(-r * 0.6).toFixed(1)}" stroke="#c8302a" stroke-width="2"/>`; }
      s += K.cyl(C, [sc[0], sc[1] - 0.3, sc[2]], 0.16, 0.04, '#9aa2a3', { n: 20, r2: 0.2, capFill: '#b9c1c2' });
      [[-0.12], [0.12]].forEach(([dx]) => { s += `<path d="${K.line3(C, [sc[0], sc[1] - 0.12, sc[2]], [sc[0] + dx, sc[1] - 0.26, sc[2]])}" stroke="#777" stroke-width="1"/>`; });
      { const top = C.P([sc[0], CEIL, sc[2]]); s = s.slice(0, _s0) + Live.FX.sway(s.slice(_s0), top[0], top[1], 1.2, 5.5, 1); }
      // красный бумажный фонарь 魚 качается на сквозняке
      const ln = [-1.75, 1.95, 1.6], _l0 = s.length;
      s += `<path d="${K.line3(C, [ln[0], CEIL, ln[2]], [ln[0], ln[1] + 0.56, ln[2]])}" stroke="#111" stroke-width="1.4"/>`;
      s += K.cyl(C, [ln[0], ln[1] + 0.5, ln[2]], 0.12, 0.06, '#1a1a1a', { n: 14 });
      s += K.cyl(C, [ln[0], ln[1], ln[2]], 0.22, 0.5, '#c8302a', { n: 18, cap: false, sw: 1.8 });
      for (let i = 1; i < 5; i++) s += `<path d="${K.d3(C, circ([ln[0], 0, ln[2]], 0.225, 18, ln[1] + i * 0.1)).replace(/Z$/, '')}" fill="none" stroke="#8a1c18" stroke-width="1" opacity=".8"/>`;
      s += K.cyl(C, [ln[0], ln[1] - 0.05, ln[2]], 0.12, 0.06, '#1a1a1a', { n: 14 });
      s += K.label(C, [[ln[0] - 0.12, ln[1] + 0.42, ln[2] - 0.23], [ln[0] + 0.12, ln[1] + 0.42, ln[2] - 0.23], [ln[0] - 0.12, ln[1] + 0.08, ln[2] - 0.23]], '魚', { color: '#1a0c0a', size: 0.9, font: "'Noto Serif JP', serif", weight: 700 });
      { const L = C.P([ln[0], ln[1] + 0.25, ln[2]]); s += K.glow(L[0], L[1], 90, 90, '#ff5a3a', 0.25); }
      { const top = C.P([ln[0], CEIL, ln[2]]); s = s.slice(0, _l0) + Live.FX.sway(s.slice(_l0), top[0], top[1], 2.4, 3.8); }
      // лампочки на проводах; одна старая — помигивает
      [[0.4, 1.0], [2.3, 0.8], [-2.8, 1.0]].forEach(([x, z], i) => { const top = C.P([x, CEIL, z]), L = C.P([x, 2.2, z]); s += Live.FX.sway(`<path d="${K.line3(C, [x, CEIL, z], [x, 2.25, z])}" stroke="#111" stroke-width="1.2"/>` + dot(C, [x, 2.2, z], 0.05, '#ffefc4', ` stroke="${INK}" stroke-width="1.2"`) + (i === 1 ? Live.FX.buzz(K.glow(L[0], L[1], 90, 90, '#ffe3a8', 0.4), 2) : Live.FX.flicker(K.glow(L[0], L[1], 90, 90, '#ffe3a8', 0.4), 0.15, 0.8)), top[0], top[1], 1.5, 4.6, i * 1.3); });
      // полка слева: кошка-манэки и старая касса
      s += K.box(C, side.p, side.s, { c: { front: '#3a2414', side: '#4a2e1a', top: '#2a1a0e' }, sw: 1.6, tex: { right: 'k-wood', front: 'k-wood' }, ao: 'down' });
      s += K.figure(C, [side.p[0] + 0.22, side.s[1], side.p[2] + 0.22], 0.34, `<svg viewBox="-36 -36 72 72"><path d="M-24 34 Q-28 0 -16 -14 L-20 -32 L-6 -20 Q0 -22 6 -20 L20 -32 L16 -14 Q28 0 24 34Z" fill="#f6f2ea" stroke="#222" stroke-width="2.5"/>${Live.FX.sway('<path d="M14 -6 L26 -34 L34 -30 L22 -2Z" fill="#f6f2ea" stroke="#222" stroke-width="2"/>', 18, -4, 16, 1.4)}<path d="M-10 -6 q4 -4 8 0M2 -6 q4 -4 8 0" stroke="#111" stroke-width="2" fill="none"/><path d="M-24 6 H24" stroke="#c8302a" stroke-width="5"/><circle cx="0" cy="12" r="5" fill="#e2b23a" stroke="#222" stroke-width="1.5"/><ellipse cx="0" cy="24" rx="12" ry="7" fill="#e2b23a" stroke="#222" stroke-width="1.5"/></svg>`);
      const reg = { p: [side.p[0] + 0.45, side.s[1], side.p[2] + 0.34], s: [0.4, 0.24, 0.34] };
      s += K.box(C, reg.p, reg.s, { c: { front: '#b8892e', side: '#8a6620', top: '#c99b3a' }, sw: 1.4 });
      s += K.box(C, [reg.p[0] + 0.06, reg.p[1] + reg.s[1], reg.p[2] + 0.18], [0.28, 0.12, 0.1], { c: { front: '#c99b3a', side: '#a87a24', top: '#d8aa4a' }, sw: 1.2 });
      for (let i = 0; i < 10; i++) s += dot(C, [reg.p[0] + 0.07 + (i % 5) * 0.065, reg.p[1] + reg.s[1] + 0.002, reg.p[2] + 0.05 + Math.floor(i / 5) * 0.06], 0.014, '#f2ead2', ` stroke="${INK}" stroke-width=".7"`);
      // прилавок-витрина: основание, лёд с рыбой, наклонное стекло, стальная крышка
      const { x0, x1, z0, z1, h } = ctr;
      s += K.box(C, [x0, 0, z0 + 0.1], [x1 - x0, 0.55, z1 - z0 - 0.1], { c: { front: '#2b3a40', side: '#22303a', top: '#2b3a40' }, sw: 1.8, ao: 'down' });
      // ледяной лоток наклонён к покупателю: спереди ниже, сзади выше
      const iy = z => 0.6 + (z - (z0 + 0.22)) / (z1 - 0.04 - (z0 + 0.22)) * 0.26;
      s += K.face(C, [[x0 + 0.04, iy(z0 + 0.22), z0 + 0.22], [x1 - 0.04, iy(z0 + 0.22), z0 + 0.22], [x1 - 0.04, iy(z1 - 0.04), z1 - 0.04], [x0 + 0.04, iy(z1 - 0.04), z1 - 0.04]], '#e9f6f8', { n: [0, 1, -0.4], sw: 1 });
      for (let i = 0; i < 60; i++) { const x = x0 + 0.1 + (i * 0.367) % (x1 - x0 - 0.2), z = z0 + 0.26 + (i * 0.137) % (z1 - z0 - 0.34); s += dot(C, [x, iy(z) + 0.002, z], 0.02, '#ffffff', ' stroke="#c9e6ec" stroke-width=".6"'); }
      const fishes = [[-2.15, 0.55, 0.6, '#8aa3b8', '#3a4a5a'], [-1.45, 0.62, 0.55, '#6f8fa8', '#2a3a4a'], [-0.78, 0.55, 0.62, '#9db2c4', '#3a4a5a'], [-0.05, 0.6, 0.5, '#c9584a', '#7a2a24'], [-1.9, 0.78, 0.5, '#9db2c4', '#3a4a5a']];
      fishes.forEach(([x, z, l, c, d]) => { const za = z + l * 0.17, zb = z - l * 0.17; s += K.onPlane(C, [[x, iy(za) + 0.006, za], [x + l, iy(za) + 0.006, za], [x, iy(zb) + 0.006, zb]], fishTop(c, d)); });
      s += K.box(C, [0.95, iy(0.5) - 0.02, 0.48], [0.4, 0.1, 0.22], { c: { top: '#a8243a', front: '#8a1a2a', side: '#8a1a2a' }, sw: 1.2 });
      // стекло и крышка
      s += K.face(C, [[x0, 0.55, z0 + 0.1], [x1, 0.55, z0 + 0.1], [x1, h, z0 + 0.32], [x0, h, z0 + 0.32]], '#bfe6ef', { n: [0, 0.45, -1], sw: 1.8, op: 0.22, lit: false });
      s += `<path d="${K.line3(C, [x0 + 0.4, 0.6, z0 + 0.12], [x0 + 0.8, 0.95, z0 + 0.3])}${K.line3(C, [-0.2, 0.6, z0 + 0.12], [0.1, 0.95, z0 + 0.3])}" stroke="#fff" stroke-width="2.4" opacity=".35"/>`;
      [x0, x1].forEach(x => { s += K.face(C, [[x, 0.55, z0 + 0.1], [x, h, z0 + 0.32], [x, h, z1], [x, 0.55, z1]], '#bfe6ef', { n: [x < 0 ? -1 : 1, 0, 0], sw: 1.4, op: 0.18, lit: false }); });
      s += K.box(C, [x0 - 0.03, h, z0 + 0.32], [x1 - x0 + 0.06, 0.04, z1 - z0 - 0.3], { c: { top: '#c9d1d4', front: '#9aa2a6', side: '#9aa2a6' }, sw: 1.6, tex: { top: 'k-metal' } });
      // книга заказов, раскрытая, и счёты
      const L = ledger, ly = h + 0.042;
      [[-1, '#f2ead2'], [1, '#ece2c6']].forEach(([sd, c]) => {
        const xa = L.c[0], xb = L.c[0] + sd * L.w / 2;
        const q = sd < 0 ? [[xb, ly + 0.01, L.c[2] + L.d / 2], [xa, ly + 0.02, L.c[2] + L.d / 2], [xa, ly + 0.02, L.c[2] - L.d / 2], [xb, ly + 0.01, L.c[2] - L.d / 2]] : [[xa, ly + 0.02, L.c[2] + L.d / 2], [xb, ly + 0.01, L.c[2] + L.d / 2], [xb, ly + 0.01, L.c[2] - L.d / 2], [xa, ly + 0.02, L.c[2] - L.d / 2]];
        s += K.face(C, q, c, { n: [0, 1, 0], sw: 1.2 });
        for (let i = 1; i < 6; i++) { const z = L.c[2] + L.d / 2 - i * L.d / 6.5; s += `<path d="${K.line3(C, [xa + sd * 0.03, ly + 0.021, z], [xb - sd * 0.03, ly + 0.011, z])}" stroke="#7a6a50" stroke-width=".9"/>`; }
      });
      s += K.box(C, [-1.3, h + 0.04, 0.5], [0.42, 0.04, 0.16], { c: { top: '#4a2a14', front: '#3a2010', side: '#3a2010' }, sw: 1.2 });
      for (let i = 0; i < 9; i++) s += dot(C, [-1.26 + i * 0.045, h + 0.085, 0.58 + (i % 3 - 1) * 0.03], 0.012, '#e9d9b0');
      s += Live.FX.slot('back');
      // бочки 七 (открыта, соль) и 六 (закрыта), крышка 七 прислонена
      const barrel = (B, num, open) => {
        let o = K.floorShadow(C, B.c[0] - B.r - 0.1, B.c[2] - B.r - 0.1, B.c[0] + B.r + 0.1, B.c[2] + B.r + 0.1, 0.55, 0.003);
        o += K.cyl(C, B.c, B.r, B.h, '#7a5532', { n: 22, capFill: open ? '#f4f2ea' : '#6a4a2c', sw: 2.2 });
        [0.1, 0.5, 0.9].forEach(t => { o += `<path d="${K.d3(C, circ(B.c, B.r + 0.006, 22, B.h * t).filter(p => C.depth(p) < C.depth(B.c) + 0.05)).replace(/Z$/, '')}" fill="none" stroke="#2b2b2b" stroke-width="3.4"/>`; });
        if (open) o += `<path d="${K.d3(C, circ([B.c[0], 0, B.c[2]], B.r * 0.7, 18, B.h + 0.04))}" fill="#fffef8" stroke="#c9c6ba" stroke-width="1.2"/>`;
        const fz = B.c[2] - B.r - 0.004;
        o += K.plate(C, wallQ(B.c[0] - 0.1, B.c[0] + 0.1, B.h * 0.48, B.h * 0.74, fz), num, { bg: '#f2ead2', size: 0.82, sw: 1.2, font: "'Noto Serif JP', serif", weight: 700, color: '#1a1a1a' });
        return o;
      };
      s += barrel(b6, '六', false) + barrel(b7, '七', true);
      s += K.face(C, [[b7.c[0] + 0.3, 0.0, b7.c[2] - 0.42], [b7.c[0] + 0.62, 0.0, b7.c[2] - 0.2], [b7.c[0] + 0.46, 0.66, b7.c[2] + 0.06], [b7.c[0] + 0.14, 0.66, b7.c[2] - 0.16]], '#6a4a2c', { sw: 1.8, two: true, tex: 'k-planks' });
      if (sol.barrel) { const B = C.P([b7.c[0], b7.h + 0.05, b7.c[2]]); s += K.glow(B[0], B[1], 70, 24, '#b48cff', 0.45); }
      s += Live.FX.slot('floor');
      // корзина с обрывками у прилавка
      s += K.floorShadow(C, bask.c[0] - 0.32, bask.c[2] - 0.3, bask.c[0] + 0.34, bask.c[2] + 0.32, 0.5, 0.003);
      s += K.cyl(C, bask.c, bask.r, 0.36, '#9b7a4a', { n: 20, r2: bask.r + 0.05, capFill: '#3a2a18', sw: 2 });
      for (let i = 1; i < 5; i++) s += `<path d="${K.d3(C, circ(bask.c, bask.r + i * 0.0125 + 0.003, 20, i * 0.072).filter(p => C.depth(p) < C.depth(bask.c) + 0.03)).replace(/Z$/, '')}" fill="none" stroke="#6a5030" stroke-width="1.4"/>`;
      [[-0.1, -0.05, 0.12, 8], [0.04, 0.06, 0.15, -12], [0.12, -0.08, 0.1, 20]].forEach(([dx, dz, hh, rot]) => {
        const a = rot * Math.PI / 180, x = bask.c[0] + dx, z = bask.c[2] + dz;
        s += K.face(C, [[x - 0.05, 0.3, z], [x + 0.05, 0.3, z], [x + 0.05 + Math.sin(a) * hh, 0.3 + hh, z - 0.02], [x - 0.05 + Math.sin(a) * hh, 0.3 + hh, z - 0.02]], '#f2ead2', { sw: 1, two: true });
      });
      s += `<rect width="960" height="540" fill="url(#fs-vig)"/>`;
      return svgWrap(s, vig('fs-vig', 0.66));
    }
    Art.fishshop = fishshop;
  })();

  /* ============================================================
     ЗАКУСОЧНАЯ «СВОБОДА». Стоим у кабинки с третьим столиком; стойка уходит вправо,
     за ней Кэн у окна раздачи. Меню, часы, камера под потолком, плакаты героев.
     ============================================================ */
  (function () {
    const cam = K.camera({ eye: [-0.9, 1.55, -3.3], yaw: 9, pitch: 5, f: 520, light: [-0.3, 0.85, -0.45] });
    const X0 = -3.5, X1 = 4.8, Z1 = 3.7, CEIL = 2.85;
    const cnt = { x0: -0.2, x1: 4.8, z0: 1.85, z1: 2.45, h: 1.05 };
    const camB = { p: [0.55, 2.42, 1.6] };
    const ken = [1.75, 0, 2.95];
    const oph = wallQ(2.85, 3.45, 1.78, 2.3, Z1 - 0.015);
    const juke = { x0: -1.95, x1: -1.2, z: 3.25, h: 1.55 };
    Art.HOT.diner = {
      cctv: hotOf(cam, [[camB.p[0] - 0.22, camB.p[1] - 0.12, camB.p[2] - 0.1], [camB.p[0] + 0.2, camB.p[1] + 0.4, camB.p[2] + 0.1]], 8),
      oldphoto: hotOf(cam, oph, 6),
      cook: hotOf(cam, [[ken[0] - 0.3, 1.1, ken[2]], [ken[0] + 0.3, 1.98, ken[2]]], 4),
      jukebox: hotOf(cam, bp([juke.x0, 0, juke.z - 0.45], [juke.x1 - juke.x0, juke.h + 0.1, 0.5]), 4)
    };
    (Art.CAM = Art.CAM || {}).diner = cam;
    function diner(sol) {
      sol = sol || {};
      const C = cam;
      let s = '';
      // стены: кафель внизу, красная и бирюзовая полосы, кремовая штукатурка
      const wall = (q, n, base) => K.face(C, q, base, { n, sw: 1.6 });
      s += wall([[X0, CEIL, Z1], [X1, CEIL, Z1], [X1, 0, Z1], [X0, 0, Z1]], [0, 0, -1], '#e9dfc4');
      s += wall([[X0, CEIL, -3.5], [X0, CEIL, Z1], [X0, 0, Z1], [X0, 0, -3.5]], [1, 0, 0], '#ddd2b6');
      s += K.face(C, [[X0, 1.32, Z1 - 0.004], [X1, 1.32, Z1 - 0.004], [X1, 0, Z1 - 0.004], [X0, 0, Z1 - 0.004]], '#efe8d8', { n: [0, 0, -1], sw: 0, tex: 'k-tileS', texScale: [28, 5] });
      s += K.face(C, [[X0 + 0.004, 1.32, -3.5], [X0 + 0.004, 1.32, Z1], [X0 + 0.004, 0, Z1], [X0 + 0.004, 0, -3.5]], '#e5dece', { n: [1, 0, 0], sw: 0, tex: 'k-tileS', texScale: [24, 5] });
      [[1.32, 1.46, '#c8302a'], [1.48, 1.53, '#2f8f8a']].forEach(([y0, y1, c]) => { s += K.face(C, [[X0, y1, Z1 - 0.006], [X1, y1, Z1 - 0.006], [X1, y0, Z1 - 0.006], [X0, y0, Z1 - 0.006]], c, { n: [0, 0, -1], sw: 0 }) + K.face(C, [[X0 + 0.006, y1, -3.5], [X0 + 0.006, y1, Z1], [X0 + 0.006, y0, Z1], [X0 + 0.006, y0, -3.5]], c, { n: [1, 0, 0], sw: 0 }); });
      s += K.face(C, [[X0, CEIL, -3.5], [X1, CEIL, -3.5], [X1, CEIL, Z1], [X0, CEIL, Z1]], '#2a2a30', { n: [0, -1, 0], sw: 1.4 });
      // неон под потолком
      s += K.tube(C, [X0 + 0.2, CEIL - 0.12, Z1 - 0.05], [X1, CEIL - 0.12, Z1 - 0.05], 0.022, '#ff7ab0', { n: 8, outline: false });
      { const A = C.P([X0 + 0.2, CEIL - 0.12, Z1 - 0.05]), B = C.P([X1, CEIL - 0.12, Z1 - 0.05]); s += Live.FX.buzz(`<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="#ff5a9a" stroke-width="10" opacity=".35" filter="url(#k-blur2)"/>`, 3); }
      // пол в клетку
      s += K.checker(C, [X0, 0, -3.5], [X1 - X0, 0, 0], [0, 0, Z1 + 3.5], 22, 19, '#e9e6dd', '#1a1a1c');
      s += `<path d="${K.d3(C, [[X0, 0.001, -3.5], [X1, 0.001, -3.5], [X1, 0.001, Z1], [X0, 0.001, Z1]])}" fill="#000" filter="url(#k-grime)" opacity=".25"/>`;
      // меню: строки не вылезают за доску, цена — у правого края
      const mz = Z1 - 0.02, mx0 = -2.75, mx1 = -0.75, my0 = 1.82, my1 = 2.5;
      s += K.box(C, [mx0 - 0.05, my0 - 0.05, mz - 0.03], [mx1 - mx0 + 0.1, my1 - my0 + 0.1, 0.03], { c: '#c9d1d6', sw: 1.4 });
      s += K.face(C, wallQ(mx0, mx1, my0, my1, mz - 0.032), '#17191d', { n: [0, 0, -1], sw: 1 });
      const row = (i, a, b, col, small) => { const y1 = my1 - 0.15 - i * 0.12, y0 = y1 - (small ? 0.08 : 0.1), z = mz - 0.034; return K.label(C, [[mx0 + 0.08, y1, z], [b ? mx1 - 0.42 : mx1 - 0.08, y1, z], [mx0 + 0.08, y0, z]], a, { color: col, size: 0.8, font: 'Oswald, sans-serif', align: 'start', pad: 0 }) + (b ? K.label(C, [[mx1 - 0.38, y1, z], [mx1 - 0.08, y1, z], [mx1 - 0.38, y0, z]], b, { color: col, size: 0.8, font: 'Oswald, sans-serif', align: 'end', pad: 0 }) : ''); };
      s += K.label(C, [[mx0 + 0.6, my1 - 0.02, mz - 0.034], [mx1 - 0.6, my1 - 0.02, mz - 0.034], [mx0 + 0.6, my1 - 0.13, mz - 0.034]], 'МЕНЮ', { color: '#ffd34a', size: 0.85, font: 'Oswald, sans-serif', ls: 3 });
      s += row(0, 'Бургер «Герой»', '680', '#f2efe6') + row(1, 'Fish & chips (треска)', '720', '#f2efe6') + row(2, 'Рамэн «Свобода»', '650', '#f2efe6') + row(3, 'Пирог с бататом — как у бабушки', '', '#ffd34a', true);
      { const y = my1 - 0.15 - 0.12 - 0.038; s += `<path d="${K.line3(C, [mx0 + 0.06, y, mz - 0.036], [mx1 - 0.5, y - 0.01, mz - 0.036])}" stroke="#c8302a" stroke-width="1.6"/>`; }
      // часы
      const ck = [0.55, 2.3, Z1 - 0.02];
      { const c = C.P(ck), r = C.px(ck, 0.22); s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 1.12).toFixed(1)}" fill="#c9d1d6" stroke="${INK}" stroke-width="1.6"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#fbf8ef" stroke="${INK}" stroke-width="1.2"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${(c[0] + Math.sin(a) * r * 0.82).toFixed(1)} ${(c[1] - Math.cos(a) * r * 0.82).toFixed(1)} L${(c[0] + Math.sin(a) * r * 0.94).toFixed(1)} ${(c[1] - Math.cos(a) * r * 0.94).toFixed(1)}" stroke="#333" stroke-width="1.4"/>`; }).join('')}`;
        // стрелки идут по настоящему времени игрока
        const hand = (L, w, col) => `<path d="M${c[0].toFixed(1)} ${(c[1] + r * 0.12).toFixed(1)} L${c[0].toFixed(1)} ${(c[1] - r * L).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
        s += Live.FX.spin(hand(0.5, 2.6, '#111'), c[0], c[1], 'h') + Live.FX.spin(hand(0.74, 1.8, '#111'), c[0], c[1], 'm') + Live.FX.spin(hand(0.82, 0.9, '#c8302a'), c[0], c[1], 's') + `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="1.6" fill="#111"/>`; }
      // окно раздачи на кухню, тёплый свет и чеки на рейке
      const pw = wallQ(1.0, 2.55, 1.15, 1.95, Z1 - 0.01);
      s += K.face(C, wallQ(0.94, 2.61, 1.09, 2.01, Z1 - 0.006), '#c9d1d6', { n: [0, 0, -1], sw: 1.6 });
      s += K.face(C, pw, '#3a3028', { n: [0, 0, -1], sw: 1.2, lit: false });
      { const A = C.P([1.78, 1.9, Z1]); s += Live.FX.flicker(K.glow(A[0], A[1], 110, 30, '#ff9a3a', 0.45), 0.35, 1.8); }
      s += `<path d="${K.line3(C, [1.1, 1.86, Z1 - 0.015], [2.45, 1.86, Z1 - 0.015])}" stroke="#888" stroke-width="2"/>`;
      [1.25, 1.55, 2.1].forEach(x => { s += K.face(C, wallQ(x, x + 0.11, 1.66, 1.85, Z1 - 0.018), '#f6f1e2', { n: [0, 0, -1], sw: 0.8 }); });
      // старое фото и плакаты
      s += K.face(C, wallQ(2.8, 3.5, 1.73, 2.35, Z1 - 0.012), '#3a2414', { n: [0, 0, -1], sw: 1.4 });
      s += onQ(C, oph, `<svg viewBox="0 0 86 64"><rect width="86" height="64" fill="#c9ab7a"/><path d="M0 48 H86 V64 H0Z" fill="#a8885a"/><path d="M8 48 L22 26 L32 48M38 48 L54 16 L70 48" fill="#8a6a42"/><path d="M8 36 h10M46 26 h14" stroke="#6a4a2a" stroke-width="2"/><rect width="86" height="64" fill="url(#g-ht)" opacity=".2"/></svg>`);
      s += K.face(C, wallQ(3.75, 4.5, 1.6, 2.7, Z1 - 0.012), '#c9d1d6', { n: [0, 0, -1], sw: 1.4 });
      s += onQ(C, wallQ(3.78, 4.47, 1.63, 2.67, Z1 - 0.015), Art.posterZenith());
      s += K.face(C, leftQ(X0 + 0.01, -0.3, 0.5, 1.6, 2.72), '#c9d1d6', { n: [1, 0, 0], sw: 1.4 });
      s += onQ(C, leftQ(X0 + 0.014, -0.27, 0.47, 1.63, 2.69), Art.posterStein());
      // задняя стойка с кофемашиной
      s += K.box(C, [-0.6, 0, Z1 - 0.5], [X1 + 0.6, 0.92, 0.5], { c: { front: '#b9b2a0', side: '#a9a290', top: '#8a8f94' }, sw: 1.4 });
      s += K.box(C, [-0.35, 0.92, Z1 - 0.42], [0.5, 0.48, 0.36], { c: { front: '#9aa2a8', side: '#7a8288', top: '#b0b6bc' }, sw: 1.4 });
      s += K.face(C, wallQ(-0.28, 0.08, 1.2, 1.32, Z1 - 0.425), '#202428', { n: [0, 0, -1], sw: 0.8 });
      [-0.18, -0.02].forEach(x => { s += K.tube(C, [x, 1.2, Z1 - 0.36], [x, 1.06, Z1 - 0.36], 0.012, '#222', { n: 6 }); });
      // Кэн за стойкой
      s += Live.FX.slot('staff');
      // стойка: красная столешница, хромовые кромки, кремовые панели
      const { x0, x1, z0, z1, h } = cnt;
      s += K.box(C, [x0, 0, z0 + 0.05], [x1 - x0, h - 0.06, z1 - z0 - 0.05], { c: { front: '#e9e1cf', side: '#d9d1bf', top: '#e9e1cf' }, sw: 1.6, ao: 'down' });
      for (let x = x0 + 0.5; x < x1; x += 0.5) s += `<path d="${K.line3(C, [x, 0.08, z0 + 0.048], [x, h - 0.1, z0 + 0.048])}" stroke="#c9bc9a" stroke-width="2"/>`;
      s += K.box(C, [x0, 0.05, z0 + 0.03], [x1 - x0, 0.06, 0.02], { c: '#c9d1d6', sw: 1 });
      s += K.box(C, [x0 - 0.03, h - 0.06, z0], [x1 - x0 + 0.03, 0.06, z1 - z0 + 0.03], { c: { top: '#c8302a', front: '#c9d1d6', side: '#c9d1d6' }, sw: 1.6 });
      // пирог под колпаком, салфетки, соль-перец
      const pie = [1.0, h, 2.15];
      s += K.cyl(C, pie, 0.2, 0.012, '#d8dde2', { n: 22 });
      s += K.cyl(C, [pie[0], h + 0.012, pie[2]], 0.16, 0.05, '#c87a3a', { n: 22, capFill: '#e8a85a' });
      s += K.cyl(C, [pie[0], h + 0.012, pie[2]], 0.19, 0.22, '#dff1f6', { n: 22, r2: 0.06, cap: false, sw: 1.4 }).replace(/fill="(#[0-9a-f]+)"/g, 'fill="$1" fill-opacity=".35"');
      s += K.box(C, [2.6, h, 2.05], [0.12, 0.13, 0.08], { c: '#c9d1d6', sw: 1.2 });
      s += K.cyl(C, [2.85, h, 2.1], 0.03, 0.09, '#f2efe6', { n: 10 }) + K.cyl(C, [2.95, h, 2.1], 0.03, 0.09, '#2a2a2a', { n: 10 });
      if (sol.cook) {
        s += K.box(C, [3.4, h, 1.98], [0.6, 0.18, 0.36], { c: { front: '#c9d1d6', side: '#a9b1b6', top: '#d9e1e6' }, sw: 1.4 });
        s += K.face(C, [[3.4, h + 0.13, 1.979], [4.0, h + 0.13, 1.979], [4.0, h + 0.09, 1.979], [3.4, h + 0.09, 1.979]], '#e2b23a', { n: [0, 0, -1], sw: 0 });
        s += K.plate(C, wallQ(3.45, 3.95, h + 0.19, h + 0.29, 2.0), 'НЕ ОТКРЫВАТЬ!', { bg: '#f6f1e2', color: '#c8302a', size: 0.7, sw: 1, font: 'Oswald, sans-serif' });
      }
      // табуреты
      for (let x = 0.3; x < 4.6; x += 0.82) {
        const c = [x, 0, 1.45];
        s += `<path d="${K.d3(C, circ(c, 0.22, 16, 0.002))}" fill="#000" opacity=".35" filter="url(#k-blur)"/>`;
        s += K.cyl(C, c, 0.2, 0.03, '#8a9298', { n: 16 }) + K.cyl(C, [x, 0.03, 1.45], 0.03, 0.68, '#c9d1d6', { n: 8 }) + K.cyl(C, [x, 0.71, 1.45], 0.2, 0.07, '#a8222a', { n: 18, capFill: '#c8302a' });
      }
      s += Live.FX.slot('stools');
      // музыкальный автомат в левом дальнем углу
      const J = juke, jw = J.x1 - J.x0, cx = (J.x0 + J.x1) / 2, arch = [];
      for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; arch.push([cx - Math.cos(a) * jw / 2, J.h - jw / 2 + Math.sin(a) * jw / 2]); }
      const prof = [[J.x0, 0], ...arch, [J.x1, 0]];
      const zf = J.z - 0.45, zb = J.z + 0.05;
      const F = [{ pts: prof.map(([x, y]) => [x, y, zf]).reverse(), c: '#3a2a22', n: [0, 0, -1] }];
      for (let i = 0; i < prof.length - 1; i++) { const [xa, ya] = prof[i], [xb, yb] = prof[i + 1]; F.push({ pts: [[xa, ya, zf], [xb, yb, zf], [xb, yb, zb], [xa, ya, zb]], c: '#4a3428', sw: 0.6 }); }
      s += K.mesh(C, F, { sw: 1.4 });
      s += `<path d="${K.d3(C, [[J.x0 + 0.05, 0.05, zf - 0.005], ...arch.map(([x, y]) => [cx + (x - cx) * 0.86, J.h - jw / 2 + (y - (J.h - jw / 2)) * 0.86, zf - 0.005]), [J.x1 - 0.05, 0.05, zf - 0.005]]).replace(/Z$/, '')}" fill="none" stroke="#ff8a3a" stroke-width="5"/>`;
      s += onQ(C, wallQ(cx - 0.2, cx + 0.2, 1.0, 1.24, zf - 0.006), `<svg viewBox="0 0 56 34"><rect width="56" height="34" rx="3" fill="#f6e7b0" stroke="#222" stroke-width="1.5"/><path d="M6 10 h44M6 17 h40M6 24 h36" stroke="#8a6a42" stroke-width="2"/></svg>`);
      for (let i = 0; i < 4; i++) s += `<path d="${K.line3(C, [cx - 0.22, 0.42 + i * 0.1, zf - 0.006], [cx + 0.22, 0.42 + i * 0.1, zf - 0.006])}" stroke="#ffd34a" stroke-width="2.4"/>`;
      { const g = C.P([cx, 1.15, zf]); s += Live.FX.pulse(K.glow(g[0], g[1], 70, 90, '#ff9a3a', 0.35), 0.5, 1.1); }
      // кабинка: высокая спинка, сиденье, столик №3
      s += K.box(C, [-3.45, 0, 0.75], [1.95, 0.45, 0.5], { c: { top: '#a8222a', front: '#8a1a22', side: '#7a161c' }, sw: 1.6 });
      s += K.box(C, [-3.45, 0.45, 1.08], [1.95, 0.7, 0.17], { c: { front: '#a8222a', side: '#7a161c', top: '#8a1a22' }, sw: 1.6 });
      for (let x = -3.2; x < -1.5; x += 0.42) s += `<path d="${K.line3(C, [x, 0.5, 1.079], [x, 1.11, 1.079])}" stroke="#7a161c" stroke-width="2"/>`;
      const tb = { p: [-3.2, 0.74, -0.05], s: [1.55, 0.04, 0.75] };
      s += K.floorShadow(C, tb.p[0], tb.p[2], tb.p[0] + tb.s[0], tb.p[2] + tb.s[2], 0.45);
      s += K.cyl(C, [tb.p[0] + tb.s[0] / 2, 0, tb.p[2] + tb.s[2] / 2], 0.05, 0.74, '#c9d1d6', { n: 10 });
      s += K.cyl(C, [tb.p[0] + tb.s[0] / 2, 0, tb.p[2] + tb.s[2] / 2], 0.25, 0.03, '#8a9298', { n: 16 });
      s += K.box(C, tb.p, tb.s, { c: { top: '#e8e1cf', front: '#c9d1d6', side: '#c9d1d6' }, sw: 1.6 });
      const ty = tb.p[1] + tb.s[1];
      // опрокинутая солонка и дорожка соли, сахарница
      s += K.tube(C, [-2.45, ty + 0.03, 0.3], [-2.33, ty + 0.03, 0.36], 0.028, '#f4f7f9', { n: 12, capFill: '#c9d1d6' });
      for (let i = 0; i < 9; i++) s += dot(C, [-2.3 + i * 0.06, ty + 0.002, 0.37 + (i % 2) * 0.012], 0.007, '#fbfbf5');
      s += K.box(C, [-1.85, ty, 0.42], [0.12, 0.1, 0.12], { c: '#e9eef2', sw: 1.2 });
      s += marker(C, -2.75, 0.22, 3, -6, ty);
      // полицейская лента: от стойки кабинки к табурету, на высоте пояса — не через стол
      const tA = [-1.5, 0.98, 1.0], tB = [0.3, 0.9, 1.45];
      const tape = (a, b) => { const up = [0, 0.05, 0]; const q = [K.add(a, up), K.add(b, up), b, a]; let o = K.face(C, q, '#f2c522', { sw: 0.8, two: true, lit: false }); const n = 6; for (let i = 0; i < n; i += 2) { const p0 = K.add(a, K.mul(K.sub(b, a), i / n)), p1 = K.add(a, K.mul(K.sub(b, a), (i + 1) / n)); o += K.face(C, [K.add(p0, up), K.add(p1, up), p1, p0], INK, { sw: 0, two: true, lit: false }); } return o; };
      s += tape(tA, tB);
      s += `<rect width="960" height="540" fill="url(#dn-vig)"/>`;
      return svgWrap(s, vig('dn-vig', 0.55));
    }
    // камера наблюдения под потолком: кронштейн и корпус, глазок смотрит на столик №3
    const camDraw = C => { const p = camB.p; let s = K.tube(C, [p[0], 2.85, p[2]], [p[0], p[1] + 0.12, p[2]], 0.025, '#333', { n: 8 }); s += K.box(C, [p[0] - 0.16, p[1], p[2] - 0.1], [0.32, 0.14, 0.2], { c: { front: '#ececec', side: '#cfcfcf', top: '#f4f4f4', bottom: '#bdbdbd' }, sw: 1.6 }); s += K.tube(C, [p[0] - 0.1, p[1] + 0.07, p[2] - 0.1], [p[0] - 0.13, p[1] + 0.05, p[2] - 0.16], 0.045, '#111', { n: 14, capFill: '#3a6cff' }); s += Live.FX.blink(dot(C, [p[0] + 0.1, p[1] + 0.1, p[2] - 0.101], 0.012, '#ff2a2a'), 1.2, 0.5); return s; };
    Art.diner = sol => diner(sol).replace('<rect width="960" height="540" fill="url(#dn-vig)"/>', Live.FX.slot('aisle') + camDraw(cam) + '<rect width="960" height="540" fill="url(#dn-vig)"/>');
  })();

  /* ============================================================
     СТРОЙКА В ГАВАНИ. Ночь, дождь, прожекторы. Слева стела и обгоревшие столбы склада,
     Спектр у стелы; по центру ящик со шкатулкой; справа будка сторожа, за забором — море и город.
     ============================================================ */
  (function () {
    const cam = K.camera({ eye: [0.35, 1.6, -4.1], yaw: 0, pitch: 4, f: 520, light: [0.5, 0.7, -0.5] });
    const FZ = 8.5;
    const st = { x0: -3.2, x1: -2.2, z0: 2.6, z1: 2.95, h: 2.45 };
    const crate = { p: [-0.55, 0, 0.6], s: [0.95, 0.52, 0.7] };
    const hako = { p: [-0.26, crate.s[1], 0.82], s: [0.36, 0.16, 0.26] };
    const bt = { p: [2.3, 0, 3.0], s: [1.9, 2.35, 1.6] };
    const ghost = [3.0, 2.0, 3.4];
    Art.HOT.harbor = {
      booth: hotOf(cam, bp(bt.p, [bt.s[0], bt.s[1] + 0.2, bt.s[2]]), 2),
      stele: hotOf(cam, bp([st.x0, 0, st.z0], [st.x1 - st.x0, st.h, st.z1 - st.z0]), 4),
      hako: hotOf(cam, bp([hako.p[0] - 0.05, hako.p[1], hako.p[2] - 0.05], [hako.s[0] + 0.1, hako.s[1] + 0.15, hako.s[2] + 0.1]), 12),
      capture: hotOf(cam, [[ghost[0] - 0.7, ghost[1] + 0.3, ghost[2]], [ghost[0] + 0.6, ghost[1] + 2.0, ghost[2]]], 2),
      tower: hotOf(cam, [[-12, 6, 20], [-6, 6, 20], [-12, 22, 20], [-6, 22, 20]], 0)
    };
    (Art.CAM = Art.CAM || {}).harbor = cam;
    function harbor(sol) {
      sol = sol || {};
      const C = cam, ghostOn = sol.booth && !sol.capture;
      let s = `<rect width="960" height="540" fill="url(#hb-sky)"/>`;
      // каркас башни героев и кран
      const tw = [-12, -6], tz = 20;
      for (let y = 0; y < 30; y += 3) { s += `<path d="${K.line3(C, [tw[0], y, tz], [tw[1], y, tz])}${K.line3(C, [tw[0], y, tz], [tw[1], y + 3, tz])}${K.line3(C, [tw[1], y, tz], [tw[0], y + 3, tz])}" stroke="#3a4050" stroke-width="2"/>`; }
      [tw[0], (tw[0] + tw[1]) / 2, tw[1]].forEach(x => { s += `<path d="${K.line3(C, [x, 0, tz], [x, 30, tz])}" stroke="#3a4050" stroke-width="3"/>`; });
      { const R = C.P([(tw[0] + tw[1]) / 2, 22.5, tz]); s += Live.FX.blink(`<circle cx="${R[0].toFixed(1)}" cy="${R[1].toFixed(1)}" r="4" fill="#ff3a3a"/>` + K.glow(R[0], R[1], 18, 18, '#ff3a3a', 0.5), 1.6, 0.55); }
      s += `<path d="${K.line3(C, [-9, 24, tz], [14, 25, tz + 4])}" stroke="#3a4050" stroke-width="4"/><path d="${K.line3(C, [-9, 23, tz], [14, 25, tz + 4])}" stroke="#3a4050" stroke-width="1.4"/>`;
      { const hk = C.P([6, 24.6, tz + 2.6]); s += Live.FX.sway(`<path d="${K.line3(C, [6, 24.6, tz + 2.6], [6, 13, tz + 2.6])}" stroke="#666" stroke-width="1.2"/>` + K.box(C, [5.6, 12.2, tz + 2.4], [0.8, 0.8, 0.4], { c: '#e2b23a', sw: 1 }), hk[0], hk[1], 2.2, 6); }
      // море и огни города справа
      s += K.face(C, [[4, 0, 30], [60, 0, 30], [60, 0, 80], [4, 0, 80]], '#141a33', { n: [0, 1, 0], sw: 0, lit: false });
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 6.5, w = 4 + (i % 3), h = 8 + (i * 7) % 14;
        s += K.face(C, wallQ(x, x + w, 0, h, 72), '#141830', { n: [0, 0, -1], sw: 0.8, lit: false });
        for (let k = 0; k < 14; k++) { const wx = x + 0.6 + (k * 1.7) % (w - 1), wy = 1.5 + Math.floor(k * 1.7 / (w - 1)) * 2.2; if (wy < h - 1 && (k * 5 + i) % 3) s += K.face(C, wallQ(wx, wx + 0.5, wy, wy + 0.8, 71.9), '#f2c46b', { n: [0, 0, -1], sw: 0, lit: false, op: 0.7 }); }
      }
      // земля: мокрая глина и бетон, лужи
      s += K.face(C, [[-40, 0, -8], [40, 0, -8], [40, 0, FZ], [-40, 0, FZ]], '#24262c', { n: [0, 1, 0], sw: 0, lit: false });
      s += `<path d="${K.d3(C, [[-40, 0.002, -8], [40, 0.002, -8], [40, 0.002, FZ], [-40, 0.002, FZ]])}" fill="#000" filter="url(#k-speck)" opacity=".5"/>`;
      [[-1.6, 1.6, 1.3, 0.4], [1.4, -0.8, 1.0, 0.35], [3.6, 2.4, 1.2, 0.35], [-3.2, -1.4, 0.9, 0.3]].forEach(([x, z, rx, rz]) => { s += `<path d="${K.d3(C, circ([x, 0, z], 1, 16, 0.004).map(p => [x + (p[0] - x) * rx, 0.004, z + (p[2] - z) * rz]))}" fill="#3a3e58" opacity=".55"/>`; });
      // забор-сетка с прожекторами
      s += K.face(C, [[-40, 2.3, FZ], [40, 2.3, FZ], [40, 0, FZ], [-40, 0, FZ]], '#000', { n: [0, 0, -1], sw: 0, tex: 'k-mesh', texScale: [60, 3], op: 0 });
      for (let x = -14; x <= 14; x += 2.5) s += K.cyl(C, [x, 0, FZ], 0.04, 2.35, '#6a737d', { n: 8 });
      s += `<path d="${K.line3(C, [-40, 2.3, FZ], [40, 2.3, FZ])}${K.line3(C, [-40, 0.05, FZ], [40, 0.05, FZ])}" stroke="#7a838d" stroke-width="2"/>`;
      [[-4.5, 7.6], [5.5, 7.6]].forEach(([x, z], i) => {
        s += K.cyl(C, [x, 0, z], 0.06, 5.2, '#444', { n: 8 }) + K.box(C, [x - 0.3, 5.1, z - 0.2], [0.6, 0.35, 0.3], { c: { front: '#d9d9d9', side: '#a9a9a9', top: '#bdbdbd' }, sw: 1.4 });
        s += Live.FX.flicker(K.cone(C, [x, 5.1, z - 0.2], 0.3, 0, 3.4, '#fff3c8', 0.14), i ? 0.15 : 0.5, i ? 0.6 : 2.6);
        const L = C.P([x, 5.25, z - 0.21]); s += K.glow(L[0], L[1], 30, 20, '#fff8e0', 0.8);
      });
      // плакаты героев на заборе
      const bz = FZ - 0.06, bx0 = -0.6, bx1 = 2.2;
      s += K.box(C, [bx0 - 0.05, 0.5, bz - 0.03], [bx1 - bx0 + 0.1, 1.6, 0.03], { c: '#1b2140', sw: 1.6 });
      s += K.label(C, [[bx0 + 0.05, 2.05, bz - 0.035], [bx1 - 0.05, 2.05, bz - 0.035], [bx0 + 0.05, 1.88, bz - 0.035]], 'БАШНЯ ГЕРОЕВ · ОТКРЫТИЕ ВЕСНОЙ', { color: '#f2cd52', size: 0.8, font: "'Dela Gothic One', Oswald, sans-serif" });
      [Art.posterZenith({ noText: true }), Art.posterSumo({ noText: true }), Art.posterStein({ noText: true })].forEach((p, i) => { const x = bx0 + 0.08 + i * 0.92; s += onQ(C, wallQ(x, x + 0.8, 0.6, 1.8, bz - 0.035), p); });
      // обгоревшие столбы склада Сиогама: рваные верхушки
      [[-4.7, 5.0, 2.5], [-3.9, 6.0, 1.7], [-1.3, 6.8, 2.1]].forEach(([x, z, h]) => {
        s += K.box(C, [x, 0, z], [0.28, h - 0.3, 0.28], { c: { front: '#1a1512', side: '#120e0c', top: '#2a201a' }, sw: 1.4 });
        const tops = [[0, h - 0.3], [0.04, h - 0.1], [0.08, h - 0.25], [0.13, h], [0.18, h - 0.18], [0.23, h - 0.05], [0.28, h - 0.3]];
        s += K.face(C, tops.map(([dx, y]) => [x + dx, y, z - 0.001]), '#1a1512', { n: [0, 0, -1], sw: 1.2 });
        s += `<path d="${K.line3(C, [x + 0.06, h * 0.5, z - 0.003], [x + 0.2, h * 0.52, z - 0.003])}${K.line3(C, [x + 0.04, h * 0.3, z - 0.003], [x + 0.22, h * 0.28, z - 0.003])}" stroke="#3a2a20" stroke-width="1.4"/>`;
        s += dot(C, [x + 0.14, h - 0.12, z - 0.004], 0.02, '#ff7a3a', ' opacity=".6"');
      });
      // стела: камень со скруглённым верхом, тайнопись, симэнава с бумажными сидэ
      const S = st, cxs = (S.x0 + S.x1) / 2, rw = (S.x1 - S.x0) / 2, top = [];
      for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; top.push([cxs - Math.cos(a) * rw, S.h - rw + Math.sin(a) * rw * 0.7]); }
      const prof = [[S.x0, 0], ...top, [S.x1, 0]];
      const SF = [{ pts: prof.map(([x, y]) => [x, y, S.z0]).reverse(), c: '#7a7f7c', n: [0, 0, -1], tex: 'k-concrete' }];
      for (let i = 0; i < prof.length - 1; i++) { const [xa, ya] = prof[i], [xb, yb] = prof[i + 1]; SF.push({ pts: [[xa, ya, S.z0], [xb, yb, S.z0], [xb, yb, S.z1], [xa, ya, S.z1]], c: '#5f6461', sw: 0.6 }); }
      s += K.box(C, [S.x0 - 0.12, 0, S.z0 - 0.1], [S.x1 - S.x0 + 0.24, 0.14, S.z1 - S.z0 + 0.2], { c: '#4a4e4c', sw: 1.4 });
      s += K.mesh(C, SF.map(f => ({ ...f, pts: f.pts.map(p => [p[0], p[1] + 0.14, p[2]]) })), { sw: 1.6 });
      s += `<path d="${K.d3(C, prof.map(([x, y]) => [x, y + 0.14, S.z0 - 0.001]))}" fill="#000" filter="url(#k-grime)" opacity=".35"/>`;
      const STELE = 'ЗОВИ САЙО ПО ИМЕНИ И ЗАПРИ В КИПАРИС', pm = Art.substPerm(STELE, 5), chars = STELE.replace(/\s/g, '').split('');
      const gl = chars.slice(0, 16).map((ch, i) => `<g transform="translate(${4 + (i % 2) * 40} ${4 + Math.floor(i / 2) * 36}) scale(.85)">${Art.glyph(pm[ch], '#e8604a').replace(/<\/?svg[^>]*>/g, '')}</g>`).join('');
      s += onQ(C, wallQ(S.x0 + 0.2, S.x1 - 0.2, 0.45, 1.95, S.z0 - 0.003), `<svg viewBox="0 0 76 290">${gl}</svg>`);
      const rope = []; for (let i = 0; i <= 8; i++) { const t = i / 8; rope.push([S.x0 - 0.02 + t * (S.x1 - S.x0 + 0.04), 2.2 - Math.sin(t * Math.PI) * 0.1, S.z0 - 0.04]); }
      for (let i = 0; i < 8; i++) s += K.tube(C, rope[i], rope[i + 1], 0.03, '#c9b48a', { n: 8, outline: false, caps: false });
      [2, 6].forEach(i => { const p = rope[i]; s += `<path d="M${C.P(p).map(v => v.toFixed(1)).join(' ')} l-4 9 l7 -2 l-4 10 l7 -2 l-3 9" stroke="#f2ead2" stroke-width="2.4" fill="none"/>`; });
      // Спектр у стелы
      s += K.floorShadow(C, -2.15, 1.9, -1.25, 2.6, 0.5, 0.004);
      s += Live.FX.slot('stele');
      // будка сторожа
      const B = bt, fz = B.p[2] - 0.004;
      s += K.floorShadow(C, B.p[0] - 0.2, B.p[2] - 0.3, B.p[0] + B.s[0] + 0.3, B.p[2] + B.s[2] + 0.2, 0.55, 0.004);
      s += K.box(C, B.p, B.s, { c: { front: '#e6e8ea', side: '#b9bdc2', top: '#9aa2a8' }, sw: 1.8, ao: 'down', grime: 0.25 });
      s += K.box(C, [B.p[0] - 0.1, B.s[1], B.p[2] - 0.14], [B.s[0] + 0.2, 0.12, B.s[2] + 0.24], { c: { front: '#9aa2a8', side: '#8a9298', top: '#7a8288' }, sw: 1.6 });
      // окно: при свете виден Тэрада; после — пусто, только тень костей
      const wq = wallQ(B.p[0] + 0.18, B.p[0] + 0.98, 1.15, 1.85, fz);
      s += K.face(C, wq, sol.booth ? '#ffd36a' : '#ffe08a', { n: [0, 0, -1], sw: 1.8, lit: false });
      if (!sol.booth) {
        const id = 'hb-win' + K.uid('');
        s += `<clipPath id="${id}"><path d="${K.d3(C, wq)}"/></clipPath><g clip-path="url(#${id})">${Live.FX.slot('window')}</g>`;
      } else {
        s += `<path d="${K.line3(C, [B.p[0] + 0.3, 1.25, fz - 0.002], [B.p[0] + 0.45, 1.7, fz - 0.002])}${K.line3(C, [B.p[0] + 0.45, 1.7, fz - 0.002], [B.p[0] + 0.6, 1.3, fz - 0.002])}${K.line3(C, [B.p[0] + 0.6, 1.3, fz - 0.002], [B.p[0] + 0.78, 1.75, fz - 0.002])}" stroke="#f4efe0" stroke-width="2.4"/>`;
      }
      s += `<path d="${K.line3(C, [B.p[0] + 0.58, 1.15, fz - 0.003], [B.p[0] + 0.58, 1.85, fz - 0.003])}${K.line3(C, [B.p[0] + 0.18, 1.5, fz - 0.003], [B.p[0] + 0.98, 1.5, fz - 0.003])}" stroke="#5a5f66" stroke-width="2.4"/>`;
      { const W = C.P([B.p[0] + 0.58, 1.5, fz]); s += Live.FX.flicker(K.glow(W[0], W[1], 90, 70, '#ffd36a', 0.3), 0.35, 1.4); }
      s += K.plate(C, wallQ(B.p[0] + 0.22, B.p[0] + 0.94, 0.86, 1.02, fz - 0.003), 'ОХРАНА', { bg: '#f2c522', size: 0.72, sw: 1.2, font: 'Oswald, sans-serif' });
      s += K.face(C, wallQ(B.p[0] + 0.22, B.p[0] + 0.62, 0.3, 0.62, fz - 0.002), '#c9cdd1', { n: [0, 0, -1], sw: 1.2 });
      for (let i = 1; i < 6; i++) s += `<path d="${K.line3(C, [B.p[0] + 0.22 + i * 0.067, 0.33, fz - 0.003], [B.p[0] + 0.22 + i * 0.067, 0.59, fz - 0.003])}" stroke="#8a9096" stroke-width="1.2"/>`;
      // дверь и ступенька
      const dq = wallQ(B.p[0] + 1.18, B.p[0] + 1.72, 0.18, 2.05, fz - 0.002);
      s += K.box(C, [B.p[0] + 1.1, 0, B.p[2] - 0.36], [0.7, 0.18, 0.36], { c: '#8a9096', sw: 1.4, tex: { front: 'k-concrete' } });
      s += K.face(C, dq, '#c9cdd1', { n: [0, 0, -1], sw: 1.8 });
      s += dot(C, [B.p[0] + 1.28, 1.05, fz - 0.004], 0.025, '#333');
      if (sol.booth) {
        s += `<path d="${K.line3(C, [B.p[0] + 1.25, 1.5, fz - 0.004], [B.p[0] + 1.6, 1.55, fz - 0.004])}${K.line3(C, [B.p[0] + 1.3, 1.1, fz - 0.004], [B.p[0] + 1.65, 1.0, fz - 0.004])}${K.line3(C, [B.p[0] + 1.24, 0.6, fz - 0.004], [B.p[0] + 1.62, 0.68, fz - 0.004])}" stroke="#444" stroke-width="1.6"/>`;
        { const G = C.P([B.p[0] + 1.45, 0.2, fz]); s += K.glow(G[0], G[1], 40, 8, '#e9fbff', 0.7); }
      }
      // ящик со шкатулкой Спектра
      const CR = crate;
      s += K.floorShadow(C, CR.p[0] - 0.1, CR.p[2] - 0.1, CR.p[0] + CR.s[0] + 0.2, CR.p[2] + CR.s[2] + 0.2, 0.55, 0.004);
      s += K.box(C, CR.p, CR.s, { c: { front: '#7a5532', side: '#6a4a2c', top: '#8a6a42' }, sw: 1.8, tex: { front: 'k-planks', right: 'k-planks', top: 'k-planks' } });
      { const z = CR.p[2] - 0.004, [x0, x1] = [CR.p[0], CR.p[0] + CR.s[0]], y1 = CR.s[1]; s += `<path d="${K.line3(C, [x0 + 0.04, 0.04, z], [x1 - 0.04, y1 - 0.04, z])}${K.line3(C, [x1 - 0.04, 0.04, z], [x0 + 0.04, y1 - 0.04, z])}" stroke="#5a3d22" stroke-width="5"/>`; s += `<path d="${K.d3(C, wallQ(x0 + 0.02, x1 - 0.02, 0.02, y1 - 0.02, z))}" fill="none" stroke="#4e341c" stroke-width="5"/>`; }
      const H = hako;
      s += K.box(C, H.p, H.s, { c: { front: '#5a3418', side: '#4a2a12', top: '#6a4422' }, sw: 1.6 });
      const yose = (w, h) => `<svg viewBox="0 0 ${w} ${h}">${Array.from({ length: (w / 6) * (h / 6) }, (_, i) => { const x = (i % (w / 6)) * 6, y = Math.floor(i / (w / 6)) * 6; return `<rect x="${x}" y="${y}" width="6" height="6" fill="${['#c9a066', '#7a4a26', '#e6cfa0', '#5a3418'][(i + Math.floor(i / (w / 6))) % 4]}"/>`; }).join('')}</svg>`;
      s += onQ(C, wallQ(H.p[0] + 0.02, H.p[0] + H.s[0] - 0.02, H.p[1] + 0.02, H.p[1] + H.s[1] - 0.02, H.p[2] - 0.002), yose(48, 18));
      if (sol.hako) {
        s += K.face(C, [[H.p[0], H.p[1] + H.s[1], H.p[2] + H.s[2]], [H.p[0] + H.s[0], H.p[1] + H.s[1], H.p[2] + H.s[2]], [H.p[0] + H.s[0], H.p[1] + H.s[1] + 0.24, H.p[2] + H.s[2] + 0.06], [H.p[0], H.p[1] + H.s[1] + 0.24, H.p[2] + H.s[2] + 0.06]], '#c9a066', { sw: 1.6, two: true });
        s += K.face(C, [[H.p[0] + 0.03, H.p[1] + H.s[1] + 0.001, H.p[2] + 0.03], [H.p[0] + H.s[0] - 0.03, H.p[1] + H.s[1] + 0.001, H.p[2] + 0.03], [H.p[0] + H.s[0] - 0.03, H.p[1] + H.s[1] + 0.001, H.p[2] + H.s[2] - 0.03], [H.p[0] + 0.03, H.p[1] + H.s[1] + 0.001, H.p[2] + H.s[2] - 0.03]], '#e6cfa0', { n: [0, 1, 0], sw: 1 });
      } else {
        s += K.onPlane(C, [[H.p[0] + 0.02, H.p[1] + H.s[1] + 0.001, H.p[2] + H.s[2] - 0.02], [H.p[0] + H.s[0] - 0.02, H.p[1] + H.s[1] + 0.001, H.p[2] + H.s[2] - 0.02], [H.p[0] + 0.02, H.p[1] + H.s[1] + 0.001, H.p[2] + 0.02]], yose(48, 36));
      }
      // Тэрада после спасения стоит у будки, подальше от двери
      if (sol.booth) {
        s += Live.FX.slot('outside');
      }
      // призрак Сайо над будкой
      if (ghostOn) { const gp = C.P([ghost[0], ghost[1] + 1.1, ghost[2]]); s += `<g opacity=".93">${Live.FX.bob(Live.FX.sway(K.figure(C, [ghost[0], ghost[1], ghost[2]], 2.2, Art.svg(Art.sayoFull(), '0 0 260 420')), gp[0], gp[1] - 60, 2.5, 5), 7, 3.4)}</g>`; }
      // дождь
      s += Live.FX.rain(K.rain(220, 3, '#b9c8ff', 0.3), -40, 540, 1.3);
      s += `<rect width="960" height="540" fill="url(#hb-vig)"/>`;
      return svgWrap(s, `<linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1c"/><stop offset=".6" stop-color="#1c2042"/><stop offset="1" stop-color="#2e2440"/></linearGradient>${vig('hb-vig', 0.7)}`);
    }
    Art.harbor = harbor;
  })();
})();
