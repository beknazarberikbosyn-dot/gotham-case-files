/* Дело №3 «Выставка Белой цапли»: переулок за баром «Мацу», прачечная «Пузырь», галерея,
   башня Сирасаги и кабинет главы (живые страницы финала). Всё в метрах, холст 960×540.
   Тела под простынями показаны только силуэтом. Здесь же — кто в этих местах живёт и что делает. */
(function () {
  const K = window.Kit, INK = K.INK;
  const n1 = v => (Math.round(v * 10) / 10).toString();
  const svgWrap = (inner, defs) => `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
  const hotOf = (cam, pts, pad) => {
    const P = pts.map(cam.P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), q = pad == null ? 6 : pad;
    const x0 = Math.max(0, Math.min(...xs) - q), x1 = Math.min(960, Math.max(...xs) + q), y0 = Math.max(0, Math.min(...ys) - q), y1 = Math.min(540, Math.max(...ys) + q);
    return { x: +(x0 / 9.6).toFixed(1), y: +(y0 / 5.4).toFixed(1), w: +((x1 - x0) / 9.6).toFixed(1), h: +((y1 - y0) / 5.4).toFixed(1) };
  };
  const area = (x0, y0, z0, x1, y1, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  const vignette = (id, op) => `<radialGradient id="${id}" cx="50%" cy="50%" r="72%"><stop offset=".48" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${op || 0.7}"/></radialGradient>`;
  const full = id => `<rect width="960" height="540" fill="url(#${id})" pointer-events="none"/>`;
  // плоскости, развёрнутые к зрителю (z), к правой стене (x) и пол (y)
  const wallZ = (C, x0, y0, x1, y1, z, col, o) => K.face(C, [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], col, Object.assign({ n: [0, 0, -1] }, o));
  const wallX = (C, x, y0, z0, y1, z1, col, side, o) => K.face(C, [[x, y1, z0], [x, y1, z1], [x, y0, z1], [x, y0, z0]], col, Object.assign({ n: [side, 0, 0], two: true }, o));
  const floorQ = (C, x0, z0, x1, z1, col, y, o) => K.face(C, [[x0, y || 0, z1], [x1, y || 0, z1], [x1, y || 0, z0], [x0, y || 0, z0]], col, Object.assign({ n: [0, 1, 0] }, o));
  const text = (C, x0, y0, x1, y1, z, s, o) => K.label(C, [[x0, y1, z], [x1, y1, z], [x0, y0, z]], s, o);
  const line = (C, a, b, col, w, extra) => `<path d="${K.line3(C, a, b)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"${extra || ''}/>`;
  const ring = (cx, y, cz, r, n) => Array.from({ length: n || 24 }, (_, i) => { const a = i / (n || 24) * Math.PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; });
  const poly = (C, pts, fill, extra) => `<path d="${K.d3(C, pts)}" fill="${fill}"${extra || ''}/>`;
  // круг на вертикальной плоскости z
  const discZ = (C, x, y, z, r, fill, extra) => poly(C, Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }), fill, extra);
  // белая цапля на плоскости z: x, y — ноги, h — высота
  function heron(C, x, y, z, h, col, flip) {
    const k = h, d = flip ? -1 : 1, P = (px, py) => [x + px * k * d, y + py * k, z];
    const body = [[-0.34, 0.5], [-0.18, 0.62], [0.02, 0.63], [0.1, 0.72], [0.08, 0.86], [0.14, 0.95], [0.24, 0.94], [0.44, 0.86], [0.23, 0.88], [0.17, 0.84], [0.2, 0.72], [0.2, 0.58], [0.1, 0.45], [-0.08, 0.42], [-0.38, 0.42]].map(([a, b]) => P(a, b));
    return poly(C, body, col, ` stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`) + line(C, P(-0.04, 0.43), P(-0.08, 0.02), col, 2) + line(C, P(0.06, 0.45), P(0.12, 0.2), col, 2) + line(C, P(0.12, 0.2), P(0.06, 0.01), col, 2) + line(C, P(-0.08, 0.02), P(0.02, 0.01), col, 1.6);
  }

  /* ---------- простыня над коленопреклонённой фигурой (вид сбоку, головой по dir) ---------- */
  function sheet(C, cx, cz, dir, k) {
    k = k || 1; dir = dir || 1;
    // [смещение вдоль фигуры, высота, полуширина]
    const S = [[-0.6, 0.04, 0.2], [-0.52, 0.2, 0.28], [-0.4, 0.44, 0.31], [-0.22, 0.57, 0.3], [-0.04, 0.55, 0.29], [0.14, 0.45, 0.3], [0.28, 0.32, 0.24], [0.38, 0.31, 0.17], [0.5, 0.27, 0.15], [0.6, 0.13, 0.13], [0.68, 0.02, 0.1]];
    const rings = S.map(([u, h, w], i) => Array.from({ length: 11 }, (_, j) => {
      const a = Math.PI * j / 10, fold = 1 + 0.09 * Math.sin(j * 2.6 + i * 1.7);
      return [cx + u * dir * k, Math.max(0.004, Math.sin(a) ** 0.8 * h * k * (j > 0 && j < 10 ? fold : 1)), cz - Math.cos(a) * w * k * (j === 0 || j === 10 ? 1.22 : fold)];
    }));
    const F = [];
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < 10; j++) F.push({ pts: [rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]], c: '#e6e8ec', sw: 0 });
    F.forEach(f => { let n = K.norm(K.cross(K.sub(f.pts[1], f.pts[0]), K.sub(f.pts[3], f.pts[0]))); const mid = f.pts.reduce((a, p) => K.add(a, K.mul(p, 0.25)), [0, 0, 0]); if (K.dot(n, K.sub(mid, [mid[0], 0, cz])) < 0) n = K.mul(n, -1); f.n = n; });
    let s = poly(C, ring(cx, 0.003, cz, 0.78 * k, 20).map(p => [p[0], p[1], cz + (p[2] - cz) * 0.5]), '#000', ' opacity=".42" filter="url(#k-blur2)"');
    s += K.mesh(C, F, { sw: 0, amb: 0.12 });
    s += K.hull(C, rings.flat(), 2);
    [2, 4, 7].forEach(j => { s += `<path d="${rings.slice(1, -1).map((r, i) => K.line3(C, r[j], rings[i + 2 < rings.length ? i + 2 : i + 1][j])).join('')}" stroke="#9aa0ae" stroke-width="1" fill="none" opacity=".7"/>`; });
    return s;
  }
  // музейное ограждение: латунные столбики и провисший красный шнур; part — 'back' или 'front'
  function rope(C, cx, cz, rx, rz, part) {
    const posts = [[cx - rx, cz], [cx - rx * 0.45, cz + rz], [cx + rx * 0.45, cz + rz], [cx + rx, cz], [cx + rx * 0.45, cz - rz], [cx - rx * 0.45, cz - rz]];
    const idx = part === 'back' ? [0, 1, 2, 3] : [3, 4, 5, 0];
    let s = '';
    for (let k = 0; k < idx.length - 1; k++) {
      const a = posts[idx[k]], b = posts[idx[k + 1]];
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [a[0] + (b[0] - a[0]) * t, 0.7 - Math.sin(t * Math.PI) * 0.13, a[1] + (b[1] - a[1]) * t]; });
      const d = 'M' + pts.map(p => C.P(p).map(n1).join(' ')).join('L');
      s += `<path d="${d}" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a8202c" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    }
    const mine = part === 'back' ? [1, 2] : [0, 3, 4, 5];
    mine.forEach(i => {
      const [x, z] = posts[i];
      s += K.cyl(C, [x, 0, z], 0.085, 0.025, '#8a6a22', { n: 12, sw: 1 });
      s += K.tube(C, [x, 0.02, z], [x, 0.74, z], 0.022, '#d8ac40', { n: 8, sw: 1 });
      const t = C.P([x, 0.77, z]), R = C.px([x, 0.77, z], 0.042);
      s += `<circle cx="${n1(t[0])}" cy="${n1(t[1])}" r="${n1(R)}" fill="#e8c058" stroke="${INK}" stroke-width="1.4"/>`;
    });
    return s;
  }
  // театральный прожектор на треноге; смотрит на точку at; возвращает корпус
  function projector(C, x, z, y, at) {
    const head = [x, y, z], d = K.norm(K.sub(at, head));
    let s = '';
    [[-0.34, 0.18], [0.34, 0.14], [0.04, -0.34]].forEach(([dx, dz]) => { s += line(C, [x, y - 0.5, z], [x + dx, 0.01, z + dz], INK, 5) + line(C, [x, y - 0.5, z], [x + dx, 0.01, z + dz], '#6a6e78', 2.4); });
    s += K.tube(C, [x, y - 0.52, z], [x, y - 0.08, z], 0.03, '#5a5e68', { n: 8 });
    s += K.tube(C, K.sub(head, K.mul(d, 0.2)), K.add(head, K.mul(d, 0.16)), 0.17, '#2a2c34', { n: 16, capFill: '#fff6cc', sw: 1.6 });
    s += K.tube(C, K.add(head, K.mul(d, 0.15)), K.add(head, K.mul(d, 0.2)), 0.2, '#14151c', { n: 16, caps: false });
    return s;
  }
  // конус света от прожектора до пятна на полу
  function beam(C, from, cx, cz, rx, rz, id) {
    const A = C.P(from), L = C.P([cx - rx, 0, cz]), R = C.P([cx + rx, 0, cz]);
    return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n1(A[0])}" y1="${n1(A[1])}" x2="${n1((L[0] + R[0]) / 2)}" y2="${n1((L[1] + R[1]) / 2)}"><stop offset="0" stop-color="#fff3c8" stop-opacity=".42"/><stop offset="1" stop-color="#fff3c8" stop-opacity=".04"/></linearGradient></defs>
      <path d="M${n1(A[0])} ${n1(A[1])}L${n1(L[0])} ${n1(L[1])}Q${n1((L[0] + R[0]) / 2)} ${n1(Math.max(L[1], R[1]) + C.px([cx, 0, cz], rz * 0.55))} ${n1(R[0])} ${n1(R[1])}Z" fill="url(#${id})" style="mix-blend-mode:screen" pointer-events="none"/>`;
  }
  const pool = (C, cx, cz, rx, rz, op) => poly(C, ring(0, 0.002, 0, 1, 30).map(p => [cx + p[0] * rx, p[1], cz + p[2] * rz]), '#fff3c8', ` opacity="${op || 0.3}" filter="url(#k-blur2)"`);
  const slot = Live.FX.slot;

  Art.CAM = Art.CAM || {};

  /* ================================================ 1. Акасия: переулок за баром «Мацу» */
  (function () {
    const C = K.camera({ eye: [0.05, 1.68, -3.5], yaw: 1, pitch: 8, f: 540, light: [-0.35, 0.82, -0.42] });
    Art.CAM.s3Alley = C;
    const body = [-0.5, 2.25], lamp = [-2.35, 3.35, 2.45], AZ = 3.35;
    Art.HOT.s3Alley = {
      pose: hotOf(C, area(body[0] - 0.62, 0, body[1] - 0.2, body[0] + 0.68, 0.62, body[1] + 0.2), 8),
      card: hotOf(C, area(0.15, 0.4, 1.22, 0.62, 0.86, 1.25), 8),
      lamp: hotOf(C, area(lamp[0] - 0.3, lamp[2] - 0.75, lamp[1] - 0.2, lamp[0] + 0.32, lamp[2] + 0.25, lamp[1]), 4),
      miwako: hotOf(C, area(1.72, 0, 2.85, 2.3, 1.68, 2.9), 2),
      news68: hotOf(C, area(3.02, 1.78, AZ, 3.66, 2.38, AZ), 5),
      matches: hotOf(C, area(3.14, 0.98, AZ - 0.16, 3.56, 1.16, AZ - 0.04), 12)
    };
    Art.s3Alley = function () {
      let s = '';
      s += `<rect width="960" height="540" fill="#0a0c18"/>`;
      // дальние дома над забором
      [[-5.4, 4.6, 2.2], [-3.1, 5.4, 1.9], [-1.1, 3.9, 2.4], [1.4, 5.0, 1.8], [3.3, 4.2, 2.6]].forEach(([x, h, w], i) => {
        s += wallZ(C, x, 0, x + w, h, 9.5, ['#141628', '#181a30', '#111322'][i % 3], { lit: false, sw: 1.4 });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((i * 5 + r * 3 + c) % 4 === 0) s += wallZ(C, x + 0.25 + c * 0.6, h - 0.7 - r * 0.62, x + 0.55 + c * 0.6, h - 0.35 - r * 0.62, 9.49, '#c98a42', { lit: false, sw: 0 });
      });
      // мостовая
      s += floorQ(C, -7, -4, 7, 6.6, '#24222b', 0, { sw: 0, tex: 'k-concrete' });
      for (let i = 0; i < 46; i++) { const x = -3.4 + (i * 1.37) % 6.8, z = -0.6 + (i * 0.83) % 6.4; s += poly(C, ring(0, 0.001, 0, 1, 10).map(p => [x + p[0] * 0.2, p[1], z + p[2] * 0.12]), i % 5 ? '#2c2a34' : '#1b1a22', ' opacity=".8"'); }
      s += `<path d="${[-2.6, -0.9, 0.9, 2.6].map(x => K.line3(C, [x, 0.002, -2], [x * 0.9, 0.002, 6.5])).join('')}" stroke="#17161e" stroke-width="2" fill="none"/>`;
      // тупик: деревянный забор
      s += wallZ(C, -3.9, 0, 3.9, 2.35, 6.6, '#2c211c', { tex: 'k-planks', texScale: [3, 1], sw: 1.8 });
      s += wallZ(C, -3.9, 2.35, 3.9, 2.5, 6.58, '#1c140f', { sw: 1.4 });
      [[-2.6, 'САКЭ'], [0.4, 'НЕ СОРИТЬ']].forEach(([x, t], i) => { s += K.plate(C, [[x, 1.8 - i * 0.2, 6.55], [x + 1.1, 1.8 - i * 0.2, 6.55], [x + 1.1, 1.35 - i * 0.2, 6.55], [x, 1.35 - i * 0.2, 6.55]], t, { bg: i ? '#8a8578' : '#7a1c1c', color: i ? '#17140f' : '#f2e2b0', size: 0.7, n: [0, 0, -1] }); });
      // боковые стены: кирпич
      [[-3.75, 1, '#3c2824'], [3.9, -1, '#33222a']].forEach(([x, side, col]) => {
        s += wallX(C, x, 0, -3.4, 3.7, 6.6, col, side, { tex: 'k-brick', texScale: [6, 3], sw: 1.6 });
        s += wallX(C, x + side * 0.01, 3.55, -3.4, 3.75, 6.6, '#17121a', side, { sw: 1.2 });
        [0.8, 3.1, 5.0].forEach((z, i) => { s += wallX(C, x + side * 0.015, 2.1, z, 2.85, z + 0.7, i === 1 && side > 0 ? '#c98a42' : '#141828', side, { lit: false, sw: 2 }); });
      });
      // трубы и провода
      s += K.tube(C, [-3.62, 0, 4.4], [-3.62, 3.6, 4.4], 0.07, '#4a4e58', { n: 8 }) + K.tube(C, [-3.62, 2.5, 4.4], [-3.62, 2.5, 1.2], 0.05, '#4a4e58', { n: 8 });
      // пристройка бара: фасад лицом к нам
      s += K.box(C, [1.5, 0, AZ + 0.02], [2.4, 2.75, 1.0], { c: { front: '#4a3024', side: '#34221a', top: '#201410' }, tex: { front: 'k-planks' }, sw: 1.8 });
      s += K.box(C, [1.42, 2.72, AZ - 0.2], [2.55, 0.12, 1.3], { c: { front: '#1c1410', side: '#140e0c', top: '#2a2018' }, sw: 1.6 });
      // кухонная труба и пар
      s += K.tube(C, [3.35, 2.84, AZ + 0.4], [3.35, 3.45, AZ + 0.4], 0.11, '#5a5e68', { n: 10 }) + K.cyl(C, [3.35, 3.45, AZ + 0.4], 0.17, 0.08, '#3a3e48', { n: 10 });
      { const T = C.P([3.35, 3.6, AZ + 0.4]); for (let i = 0; i < 5; i++) s += Live.FX.drift(`<ellipse cx="${n1(T[0] + (i % 3 - 1) * 8)}" cy="${n1(T[1])}" rx="${18 + i * 3}" ry="${12 + i * 2}" fill="#d8dde8" opacity=".34" filter="url(#k-blur)"/>`, 70, 3.4 + i * 0.3, i * 0.9); }
      // дверь с норэном
      s += wallZ(C, 1.68, 0, 2.52, 2.05, AZ, '#f0b968', { lit: false, sw: 2.2 });
      s += wallZ(C, 2.06, 0, 2.14, 2.05, AZ - 0.005, '#6a4020', { lit: false, sw: 0 });
      s += Live.FX.sway([0, 1, 2, 3].map(i => wallZ(C, 1.66 + i * 0.22, 1.42 + (i % 2) * 0.03, 1.86 + i * 0.22, 2.12, AZ - 0.02, '#233066', { sw: 1.4, amb: 0.2 })).join('') + text(C, 1.7, 1.55, 2.5, 1.95, AZ - 0.03, 'МАЦУ', { color: '#f2efe6', size: 0.8, weight: 700 }), C.P([2.1, 2.12, AZ])[0], C.P([2.1, 2.12, AZ])[1], 0.7, 4);
      s += K.box(C, [1.62, 0, AZ - 0.28], [0.96, 0.1, 0.28], { c: '#5a5048', sw: 1.4 });
      // окно с подоконником и коробком; над ним газета в раме
      s += wallZ(C, 3.04, 1.04, 3.68, 1.7, AZ - 0.002, '#f6cf7a', { lit: false, sw: 2.2 }) + line(C, [3.36, 1.04, AZ - 0.006], [3.36, 1.7, AZ - 0.006], '#5a3a1c', 3) + line(C, [3.04, 1.38, AZ - 0.006], [3.68, 1.38, AZ - 0.006], '#5a3a1c', 2);
      s += K.box(C, [2.98, 0.96, AZ - 0.18], [0.76, 0.07, 0.18], { c: '#6a4a30', sw: 1.2 });
      s += K.box(C, [3.22, 1.03, AZ - 0.15], [0.24, 0.07, 0.11], { c: { front: '#14131a', side: '#0c0b10', top: '#1e1c26' }, sw: 1.2 });
      { const m = C.P([3.34, 1.11, AZ - 0.1]), R = C.px([3.34, 1.11, AZ - 0.1], 0.034); s += `<ellipse cx="${n1(m[0])}" cy="${n1(m[1])}" rx="${n1(R)}" ry="${n1(R * 0.55)}" fill="none" stroke="#e9e6dc" stroke-width="1"/><path d="M${n1(m[0])} ${n1(m[1])}l${n1(R)} 0" stroke="#9a5ad8" stroke-width="2"/>`; }
      s += K.box(C, [3.04, 1.8, AZ - 0.05], [0.62, 0.56, 0.05], { c: '#7a5a2a', sw: 1.4 });
      s += wallZ(C, 3.08, 1.84, 3.62, 2.32, AZ - 0.06, '#e6d9b4', { sw: 1, amb: 0.25 });
      s += text(C, 3.1, 2.2, 3.6, 2.31, AZ - 0.065, 'ВЕСТНИК · 1968', { color: '#2a2018', size: 0.8 }) + text(C, 3.1, 2.06, 3.6, 2.19, AZ - 0.065, 'ОДИН В ЛОГОВЕ', { color: '#2a2018', size: 0.85, weight: 700 });
      for (let i = 0; i < 4; i++) s += line(C, [3.13, 2.01 - i * 0.045, AZ - 0.065], [3.33, 2.01 - i * 0.045, AZ - 0.065], '#7a6a4a', 1);
      s += discZ(C, 3.47, 1.93, AZ - 0.065, 0.08, '#4a4034');
      { const g = C.P([2.1, 1.0, AZ - 0.1]); s += Live.FX.flicker(K.glow(g[0], g[1], 110, 140, '#ffb44a', 0.32), 0.14, 0.8); }
      // ящики и бочка
      s += K.floorShadow(C, 2.9, 4.8, 3.8, 5.8, 0.5);
      [[3.0, 0, 4.9, 0.62], [3.12, 0.62, 5.0, 0.48], [2.6, 0, 5.5, 0.5]].forEach(([x, y, z, k]) => { s += K.box(C, [x, y, z], [k, k, k], { c: { front: '#7a5632', side: '#5a3e22', top: '#8a6640' }, tex: { front: 'k-wood' }, sw: 1.6 }) + line(C, [x, y, z - 0.003], [x + k, y + k, z - 0.003], '#3a2612', 2); });
      s += K.cyl(C, [-3.1, 0, 1.55], 0.34, 0.72, '#6a4626', { n: 16, capFill: '#8a643c' }) + [0.16, 0.56].map(y => K.cyl(C, [-3.1, y, 1.55], 0.355, 0.04, '#3a3e46', { n: 16, cap: false, sw: 0.8 })).join('');
      // гирлянда фонарей поперёк переулка
      [[4.9, 3.05, 0], [2.6, 3.2, 1]].forEach(([z, y, row]) => {
        const pts = Array.from({ length: 13 }, (_, i) => [-3.7 + i * 0.62, y - Math.sin(i / 12 * Math.PI) * 0.22, z]);
        s += `<path d="M${pts.map(p => C.P(p).map(n1).join(' ')).join('L')}" stroke="#0c0a10" stroke-width="2" fill="none"/>`;
        [2, 5, 8, 11].forEach((i, k) => {
          if (row && (k === 1 || k === 2)) return;
          const p = pts[i], top = C.P(p), c = C.P([p[0], p[1] - 0.24, z]), r = C.px(p, 0.14), h = C.px(p, 0.18);
          s += Live.FX.sway(`<path d="M${n1(top[0])} ${n1(top[1])}L${n1(c[0])} ${n1(c[1] - h)}" stroke="#14101a" stroke-width="1.4"/><ellipse cx="${n1(c[0])}" cy="${n1(c[1])}" rx="${n1(r * 2.4)}" ry="${n1(r * 2.2)}" fill="url(#a3-red)" style="mix-blend-mode:screen"/><ellipse cx="${n1(c[0])}" cy="${n1(c[1])}" rx="${n1(r)}" ry="${n1(h)}" fill="#e0402c" stroke="${INK}" stroke-width="1.6"/><path d="M${n1(c[0] - r * 0.7)} ${n1(c[1] - h)}h${n1(r * 1.4)}M${n1(c[0] - r * 0.7)} ${n1(c[1] + h)}h${n1(r * 1.4)}" stroke="#17100c" stroke-width="${n1(h * 0.2)}"/><path d="M${n1(c[0] - r * 0.45)} ${n1(c[1] - h * 0.6)}q${n1(-r * 0.4)} ${n1(h * 0.6)} 0 ${n1(h * 1.2)}" stroke="#ff9a6a" stroke-width="1.6" fill="none"/>`, top[0], top[1], 2.2, 3.2 + k * 0.4, k + row);
        });
      });
      s += slot('door');
      // прожектор, пятно, ограждение и фигура
      s += pool(C, body[0], body[1], 1.15, 0.72, 0.42);
      s += K.floorShadow(C, lamp[0] - 0.35, lamp[1] - 0.35, lamp[0] + 0.35, lamp[1] + 0.2, 0.5);
      s += slot('rear');
      s += projector(C, lamp[0], lamp[1], lamp[2], [body[0], 0.2, body[1]]);
      s += rope(C, body[0], body[1], 1.12, 0.68, 'back');
      s += sheet(C, body[0], body[1], 1);
      s += Live.FX.flicker(beam(C, [lamp[0] + 0.17, lamp[2] - 0.1, lamp[1] - 0.1], body[0] + 0.1, body[1], 1.08, 0.66, 'a3-beam'), 0.06, 0.6);
      s += rope(C, body[0], body[1], 1.12, 0.68, 'front');
      // табличка на ножке
      s += K.cyl(C, [0.38, 0, 1.28], 0.09, 0.025, '#2a2c34', { n: 12, sw: 1 }) + K.tube(C, [0.38, 0.02, 1.28], [0.38, 0.52, 1.28], 0.014, '#c9a24a', { n: 8 });
      s += K.plate(C, [[0.16, 0.82, 1.27], [0.6, 0.82, 1.27], [0.6, 0.52, 1.22], [0.16, 0.52, 1.22]], ['«СИЛА»', 'ЭКСПОНАТ № 1'], { bg: '#f2efe6', size: 0.75, n: [0, 0.2, -1] });
      s += slot('front');
      // полицейская лента на переднем плане
      s += K.tube(C, [-3.2, 0, 0.35], [-3.2, 1.0, 0.35], 0.025, '#5a5e68', { n: 8 }) + K.tube(C, [-1.9, 0, -0.15], [-1.9, 0.92, -0.15], 0.025, '#5a5e68', { n: 8 });
      s += K.face(C, [[-3.2, 1.0, 0.35], [-1.9, 0.9, -0.15], [-1.9, 0.78, -0.15], [-3.2, 0.88, 0.35]], '#f2c522', { two: true, lit: false, sw: 1.4 }) + K.label(C, [[-3.14, 0.985, 0.325], [-1.98, 0.9, -0.12], [-3.14, 0.895, 0.325]], 'ПОЛИЦИЯ · НЕ ВХОДИТЬ', { color: '#111', size: 0.9, weight: 700 });
      s += Live.FX.rain(K.rain(170, 31, '#c9d6ff', 0.34), -56, 540, 1.1) + Live.FX.rain(K.rain(60, 47, '#e8eeff', 0.5, [0, 270, 960, 270]), -36, 270, 1.5);
      s += full('a3-vig');
      return svgWrap(s, `<radialGradient id="a3-red"><stop offset="0" stop-color="#ff5a3a" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a3a" stop-opacity="0"/></radialGradient>${vignette('a3-vig', 0.74)}`);
    };
    Live.SCENES.s3Alley = {
      cam: C,
      actors: () => [
        { id: 'miwako', look: 'miwako', x: 2.0, z: 2.92, yaw: 205, slot: 'door', mood: 'nervous',
          script: [{ anim: 'cross', t: 5 }, { look: [-0.5, 0.4, 2.2], t: 2.5 }, { anim: 'scratch', t: 1.4 }, { look: 'cam', t: 1.6 }, { anim: 'hold', t: 3 }] },
        { id: 'oda', look: 'oda', x: -2.05, z: 1.75, yaw: 125, slot: 'front', greet: true, prop: { kind: 'notebook', side: -1 },
          script: [{ anim: 'write', t: 4 }, { look: [-0.5, 0.3, 2.2], t: 2.4 }, { anim: 'write', t: 3 }, { talk: 1, t: 2.4, to: 'spectre' }, { look: [2, 1.5, 2.9], t: 2 }] },
        { id: 'spectre', look: 'spectre', x: 1.05, z: 1.15, yaw: 250, slot: a => a.z > 2.3 ? 'rear' : 'front',
          script: [{ look: [-0.4, 0.4, 2.2], t: 2.6 }, { anim: 'crouch', t: 3.4 }, { walk: [1.35, 1.9], speed: 0.55 }, { face: -100 }, { look: [-2.35, 2.4, 3.35], t: 2.4 }, { anim: 'scratch', t: 1.5 }, { walk: [1.05, 1.15], speed: 0.55 }, { face: -110 }, { talk: 1, t: 2.2, to: 'san' }] },
        { id: 'san', look: 'san', x: 2.25, z: 1.3, yaw: 235, slot: 'front', mood: 'grumpy',
          script: [{ anim: 'cross', t: 5 }, { look: [-0.5, 0.4, 2.2], t: 2 }, { look: [1, 1.6, 1.2], t: 1.8 }, { talk: 1, t: 2, to: 'spectre' }, { anim: 'hips', t: 2.6 }] }
      ]
    };
  })();

  /* ================================================ 2. Симокава: прачечная «Пузырь» */
  (function () {
    const C = K.camera({ eye: [-0.1, 1.82, -3.35], yaw: 0, pitch: 11, f: 530, light: [0.15, 0.9, -0.38] });
    Art.CAM.s3Laundry = C;
    const BZ = 5.6, circle = [0.35, 2.95];
    Art.HOT.s3Laundry = {
      log: hotOf(C, area(-1.72, 0.02, 2.2, -1.22, 1.4, 2.4), 6),
      floor: hotOf(C, area(0.65, 0, 0.25, 2.35, 0.05, 1.45), 4),
      ledger: hotOf(C, area(-2.75, 0.9, 1.28, -2.15, 1.04, 1.72), 14),
      tv: hotOf(C, area(2.55, 2.12, BZ - 0.45, 3.45, 2.8, BZ - 0.4), 3),
      calendar: hotOf(C, area(1.45, 1.7, BZ, 2.05, 2.45, BZ), 4)
    };
    // стиральная машина лицом к нам: x — левый край
    function washer(x, z, y, no, on) {
      let s = K.box(C, [x, y, z], [0.74, 0.86, 0.55], { c: { front: '#dfe4e6', side: '#b8c0c4', top: '#eef1f2' }, sw: 1.6 });
      s += wallZ(C, x + 0.06, y + 0.68, x + 0.68, y + 0.8, z - 0.003, '#c3cbcf', { sw: 1, amb: 0.2 });
      s += discZ(C, x + 0.37, y + 0.37, z - 0.006, 0.25, '#8a949a', ` stroke="${INK}" stroke-width="1.6"`);
      s += discZ(C, x + 0.37, y + 0.37, z - 0.009, 0.19, on ? '#2a5a7a' : '#1c2a38', ` stroke="${INK}" stroke-width="1.2"`);
      s += discZ(C, x + 0.31, y + 0.43, z - 0.012, 0.05, '#bfe4f4', ' opacity=".65"');
      if (on) s += Live.FX.pulse(discZ(C, x + 0.37, y + 0.33, z - 0.011, 0.13, '#9fd8f0', ' opacity=".55"'), 0.7, 1.6);
      s += discZ(C, x + 0.6, y + 0.74, z - 0.012, 0.022, on ? '#ff4a3a' : '#4ad87a');
      s += text(C, x + 0.08, y + 0.685, x + 0.3, y + 0.8, z - 0.012, String(no), { color: '#1a2a3a', size: 0.95, weight: 700 });
      return s;
    }
    Art.s3Laundry = function () {
      let s = `<rect width="960" height="540" fill="#9aa8ac"/>`;
      s += wallZ(C, -7, 0, 7, 3.3, BZ, '#cfd8d8', { tex: 'k-tileS', texScale: [9, 3], sw: 1.4 });
      [[-4.15, 1], [4.15, -1]].forEach(([x, side]) => { s += wallX(C, x, 0, -3.3, 3.3, BZ, '#b8c4c6', side, { tex: 'k-tileS', texScale: [6, 3], sw: 1.4 }); });
      s += K.face(C, [[-7, 3.3, -3], [7, 3.3, -3], [7, 3.3, BZ], [-7, 3.3, BZ]], '#8a949a', { n: [0, -1, 0], sw: 0, lit: false });
      // пол: плитка в шахматку
      s += floorQ(C, -5, -3, 5, BZ, '#c4cdd0', 0, { sw: 0 });
      s += K.checker(C, [-4.2, 0.001, -2.4], [8.4, 0, 0], [0, 0, 8], 14, 13, 'rgba(0,0,0,0)', '#a8b4b8');
      // люминесцентные лампы
      [[-2.2, 2.2], [1.4, 3.4]].forEach(([x, z], i) => { s += K.box(C, [x, 3.18, z], [1.5, 0.08, 0.26], { c: { bottom: '#fbfdff', front: '#d8dee4', side: '#d8dee4' }, amb: 0.5, sw: 1.2 }); const G = C.P([x + 0.75, 3.1, z]); s += Live.FX.buzz(K.glow(G[0], G[1], 130, 34, '#f2fbff', 0.55), 3 + i * 4); });
      // вывеска и график над машинами
      s += K.plate(C, [[-1.5, 2.9, BZ - 0.02], [0.9, 2.9, BZ - 0.02], [0.9, 2.45, BZ - 0.02], [-1.5, 2.45, BZ - 0.02]], 'ПУЗЫРЬ · СМ-4', { bg: '#0e2a3a', color: '#5ff0ff', size: 0.75, weight: 700, n: [0, 0, -1] });
      // телевизор на полке
      s += K.box(C, [2.5, 2.06, BZ - 0.55], [1.0, 0.06, 0.5], { c: '#7a5a3a', sw: 1.4 });
      s += K.box(C, [2.58, 2.12, BZ - 0.46], [0.86, 0.64, 0.38], { c: { front: '#2a2c34', side: '#1c1e24', top: '#3a3c46' }, sw: 1.6 });
      s += wallZ(C, 2.66, 2.2, 3.22, 2.68, BZ - 0.466, '#2a4a8a', { lit: false, sw: 1.2 });
      s += discZ(C, 2.88, 2.5, BZ - 0.47, 0.09, '#e9c7a6') + wallZ(C, 2.74, 2.24, 3.04, 2.42, BZ - 0.47, '#f2d452', { lit: false, sw: 0 }) + wallZ(C, 2.66, 2.2, 3.22, 2.27, BZ - 0.474, '#c8302a', { lit: false, sw: 0 });
      { const g = C.P([2.94, 2.42, BZ - 0.5]); s += Live.FX.flicker(K.glow(g[0], g[1], 70, 50, '#8ab8ff', 0.35), 0.35, 2.4); }
      // календарь смотрителя
      s += wallZ(C, 1.45, 1.7, 2.05, 2.45, BZ - 0.02, '#f6f2e6', { sw: 1.4, amb: 0.2 }) + wallZ(C, 1.45, 2.27, 2.05, 2.45, BZ - 0.025, '#c8302a', { sw: 0 }) + text(C, 1.48, 2.28, 2.02, 2.43, BZ - 0.03, 'ДЕКАБРЬ', { color: '#fff', size: 0.9, weight: 700 });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) s += discZ(C, 1.52 + c * 0.077, 2.17 - r * 0.11, BZ - 0.03, 0.014, '#4a4a55');
      s += discZ(C, 1.52 + 4 * 0.077, 2.17, BZ - 0.032, 0.038, 'none', ' stroke="#c8302a" stroke-width="2"');
      // ряд машин у задней стены (два яруса сушилок справа от двери)
      for (let i = 0; i < 6; i++) s += washer(-3.9 + i * 0.8, BZ - 0.6, 0.1, i + 1, i === 4);
      for (let i = 0; i < 6; i++) s += washer(-3.9 + i * 0.8, BZ - 0.6, 1.0, i + 7, i === 1);
      s += K.box(C, [-3.95, 0, BZ - 0.62], [4.85, 0.1, 0.6], { c: '#6a747a', sw: 1.2 });
      // задняя дверь
      s += wallZ(C, 3.45, 0, 4.1, 2.0, BZ - 0.02, '#6a5a4a', { sw: 2 }) + wallZ(C, 3.55, 1.25, 4.0, 1.82, BZ - 0.025, '#23344a', { sw: 1.4 }) + discZ(C, 3.54, 1.0, BZ - 0.05, 0.05, '#c9a24a', ` stroke="${INK}" stroke-width="1.2"`);
      s += K.plate(C, [[3.52, 2.28, BZ - 0.03], [4.04, 2.28, BZ - 0.03], [4.04, 2.06, BZ - 0.03], [3.52, 2.06, BZ - 0.03]], 'ВЫХОД', { bg: '#1c7a4a', color: '#eafff0', size: 0.8, weight: 700, n: [0, 0, -1] });
      s += slot('back');
      // корзины с бельём
      [[3.1, 3.6, '#e9e6dd'], [-3.5, 3.4, '#5a8ac8']].forEach(([x, z, col]) => { s += K.floorShadow(C, x - 0.35, z - 0.3, x + 0.35, z + 0.3, 0.4) + K.cyl(C, [x, 0, z], 0.26, 0.42, '#b08a52', { n: 14, r2: 0.32, capFill: col }) + K.cyl(C, [x - 0.06, 0.4, z], 0.17, 0.12, col, { n: 10, r2: 0.08 }); });
      // круг света, две простыни
      s += pool(C, circle[0], circle[1], 1.35, 0.86, 0.5);
      s += slot('rear');
      s += rope(C, circle[0], circle[1], 1.34, 0.82, 'back');
      s += sheet(C, circle[0] - 0.55, circle[1] + 0.16, 1, 0.86) + sheet(C, circle[0] + 0.62, circle[1] - 0.14, -1, 0.9);
      s += projector(C, 2.5, 3.35, 2.25, [circle[0], 0.2, circle[1]]);
      s += Live.FX.flicker(beam(C, [2.33, 2.15, 3.28], circle[0], circle[1], 1.3, 0.8, 'l3-beam'), 0.05, 0.5);
      s += rope(C, circle[0], circle[1], 1.34, 0.82, 'front');
      // разводы мыльной воды на полу
      [[1.35, 0.75, 0.6, 0.28], [1.9, 1.15, 0.36, 0.18], [0.85, 0.45, 0.3, 0.14], [0.4, 1.55, 0.4, 0.16]].forEach(([x, z, a, b]) => { s += poly(C, ring(0, 0.004, 0, 1, 18).map((p, i) => [x + p[0] * a * (1 + 0.22 * Math.sin(i * 2.3)), p[1], z + p[2] * b * (1 + 0.2 * Math.cos(i * 1.7))]), '#e8f6ff', ' opacity=".55"') + line(C, [x - a * 0.5, 0.006, z], [x + a * 0.3, 0.006, z - b * 0.4], '#fff', 2, ' opacity=".7"'); });
      // тумба с самописцем: лента свисает в корзину
      s += K.floorShadow(C, -1.85, 2.15, -1.1, 2.75, 0.45);
      s += K.box(C, [-1.7, 0, 2.28], [0.46, 0.95, 0.34], { c: { front: '#8a949a', side: '#6a747a', top: '#a8b2b8' }, sw: 1.6 });
      s += K.box(C, [-1.66, 0.95, 2.28], [0.38, 0.28, 0.28], { c: { front: '#2a2e36', side: '#1c2026', top: '#3a3e48' }, sw: 1.4 }) + discZ(C, -1.57, 1.16, 2.27, 0.022, '#4ad87a') + text(C, -1.52, 1.1, -1.3, 1.2, 2.272, 'СМ-4', { color: '#cfe8f0', size: 0.9 });
      s += K.face(C, [[-1.6, 1.0, 2.26], [-1.34, 1.0, 2.26], [-1.3, 0.34, 2.16], [-1.56, 0.34, 2.16]], '#fbfaf4', { two: true, sw: 1.2, amb: 0.3 });
      for (let i = 0; i < 6; i++) s += line(C, [-1.56, 0.9 - i * 0.095, 2.235 - i * 0.014], [-1.38, 0.9 - i * 0.095, 2.235 - i * 0.014], '#4a5262', 1);
      s += K.cyl(C, [-1.43, 0, 2.1], 0.14, 0.34, '#5a666e', { n: 14, r2: 0.17, capFill: '#e9e6dc' });
      // стойка смотрителя с книгой заказов
      s += K.floorShadow(C, -3.5, 1.0, -1.95, 2.1, 0.55);
      s += K.box(C, [-3.45, 0, 1.2], [1.45, 0.9, 0.66], { c: { front: '#8a6642', side: '#6a4c30', top: '#b08a5e' }, tex: { front: 'k-wood' }, sw: 1.8 });
      s += K.face(C, [[-2.72, 0.906, 1.68], [-2.18, 0.906, 1.7], [-2.15, 0.906, 1.32], [-2.7, 0.906, 1.3]], '#f2ecd8', { n: [0, 1, 0], sw: 1.4 });
      s += line(C, [-2.45, 0.91, 1.69], [-2.42, 0.91, 1.31], '#7a5a3a', 2);
      for (let i = 0; i < 4; i++) s += line(C, [-2.66, 0.91, 1.62 - i * 0.08], [-2.5, 0.91, 1.624 - i * 0.08], '#5a5a6a', 1) + line(C, [-2.38, 0.91, 1.63 - i * 0.08], [-2.22, 0.91, 1.634 - i * 0.08], '#5a5a6a', 1);
      s += K.cyl(C, [-3.15, 0.9, 1.5], 0.11, 0.2, '#e9e6dc', { n: 12 }) + K.box(C, [-3.0, 0.9, 1.34], [0.12, 0.07, 0.09], { c: '#c8302a', sw: 1 });
      s += slot('front');
      s += full('l3-vig');
      return svgWrap(s, vignette('l3-vig', 0.55));
    };
    Live.SCENES.s3Laundry = {
      cam: C,
      actors: () => [
        { id: 'yui', look: 'yui', x: -2.75, z: 2.45, yaw: 130, slot: 'rear', mood: 'scared', greet: true,
          script: [{ anim: 'cross', t: 4.5 }, { look: [0.35, 0.4, 2.95], t: 2.5 }, { anim: 'scratch', t: 1.6 }, { look: [-1.5, 1.1, 2.3], t: 2 }, { talk: 1, t: 2.2, to: 'san' }] },
        { id: 'san', look: 'san', x: -1.75, z: 0.95, yaw: 55, slot: 'front',
          script: [{ look: [-2.75, 1.4, 2.45], t: 2.6 }, { talk: 1, t: 2, to: 'yui' }, { anim: 'hips', t: 2.4 }, { look: [0.35, 0.4, 2.95], t: 3 }, { anim: 'cross', t: 3 }] },
        { id: 'spectre', look: 'spectre', x: 2.1, z: 1.9, yaw: 285, slot: a => a.z > 2.7 ? 'rear' : 'front',
          script: [{ look: [0.35, 0.4, 2.95], t: 2.6 }, { anim: 'crouch', t: 3.2 }, { walk: [2.55, 4.4], speed: 0.6 }, { face: 40 }, { look: [3.5, 1.0, 5.55], t: 2.4 }, { anim: 'point', t: 1.4, at: [3.54, 1, 5.55] }, { walk: [2.1, 1.9], speed: 0.6 }, { face: -75 }, { talk: 1, t: 2, to: 'oda' }] },
        { id: 'oda', look: 'oda', x: -0.55, z: 4.35, yaw: 165, slot: 'back', prop: { kind: 'notebook', side: -1 },
          script: [{ anim: 'write', t: 4 }, { look: [0.35, 0.4, 2.95], t: 2 }, { walk: [1.4, 4.4], speed: 0.6 }, { face: 195 }, { anim: 'write', t: 3 }, { walk: [-0.55, 4.35], speed: 0.6 }, { face: 165 }] }
      ]
    };
  })();

  /* ================================================ 3. Сироганэ: галерея «Белая цапля» */
  (function () {
    const C = K.camera({ eye: [0.05, 1.65, -3.4], yaw: 0, pitch: 7, f: 540, light: [-0.3, 0.86, -0.42] });
    Art.CAM.s3Gallery = C;
    const BZ = 5.4, body = [-0.35, 2.85];
    const SC = { x: 0.62, w: 0.74, y0: 0.72, y1: 2.5 };
    Art.HOT.s3Gallery = {
      scroll: hotOf(C, area(SC.x, SC.y0, BZ, SC.x + SC.w, SC.y1, BZ), 5),
      cups: hotOf(C, area(-2.62, 0.38, 1.22, -1.62, 0.58, 1.72), 10),
      kadzama: hotOf(C, area(1.42, 0.2, 3.7, 1.92, 1.82, 3.75), 3),
      photo91: hotOf(C, area(-3.95, 1.35, BZ, -2.8, 2.25, BZ), 5),
      byobu: hotOf(C, area(2.15, 0.05, 2.85, 3.7, 1.65, 3.35), 3)
    };
    function scroll(x, w, y0, y1, k, back) {
      let s = wallZ(C, x - 0.04, y1, x + w + 0.04, y1 + 0.07, BZ - 0.05, '#4a3022', { sw: 1.2 });
      s += wallZ(C, x, y0, x + w, y1, BZ - 0.03, back ? '#c8b48a' : '#5a6a7a', { sw: 1.6, amb: 0.2 });
      s += wallZ(C, x - 0.05, y0 - 0.07, x + w + 0.05, y0, BZ - 0.055, '#4a3022', { sw: 1.2 });
      if (back) {
        // оборот: столбцы знаков-клеток, выведенные наспех
        for (let col = 0; col < 3; col++) for (let r = 0; r < (col === 2 ? 5 : 9); r++) {
          const px = x + w - 0.17 - col * 0.2, py = y1 - 0.18 - r * 0.165, t = (col * 7 + r * 3) % 5;
          s += line(C, [px - 0.05, py, BZ - 0.04], [px + 0.05, py + (t % 2 ? 0.01 : -0.01), BZ - 0.04], '#1c1420', 1.8) + (t > 1 ? line(C, [px - 0.045 + t * 0.012, py + 0.055, BZ - 0.04], [px - 0.045 + t * 0.012, py - 0.05, BZ - 0.04], '#1c1420', 1.8) : '') + (t === 0 || t === 3 ? line(C, [px - 0.05, py - 0.055, BZ - 0.04], [px + 0.05, py - 0.055, BZ - 0.04], '#1c1420', 1.4) : '');
        }
        s += line(C, [x + w * 0.5, y1 + 0.28, BZ - 0.04], [x + 0.08, y1 + 0.05, BZ - 0.04], '#8a1c1c', 1.6) + line(C, [x + w * 0.5, y1 + 0.28, BZ - 0.04], [x + w - 0.08, y1 + 0.05, BZ - 0.04], '#8a1c1c', 1.6);
      } else {
        s += wallZ(C, x + 0.07, y0 + 0.16, x + w - 0.07, y1 - 0.16, BZ - 0.04, '#e9e2cc', { sw: 1, amb: 0.25 });
        if (k % 2) s += discZ(C, x + w * 0.68, y1 - 0.45, BZ - 0.045, 0.13, '#c8342a');
        s += heron(C, x + w * (k % 3 === 1 ? 0.42 : 0.52), y0 + 0.28, BZ - 0.05, 0.9, '#fbfbf6', k % 2 === 0);
        for (let i = 0; i < 5; i++) s += line(C, [x + 0.12 + i * 0.12, y0 + 0.2, BZ - 0.048], [x + 0.09 + i * 0.13, y0 + 0.42 + (i % 2) * 0.12, BZ - 0.048], '#5a6a4a', 1.4);
        s += wallZ(C, x + 0.1, y1 - 0.34, x + 0.17, y1 - 0.24, BZ - 0.046, '#b02a22', { sw: 0 });
      }
      return s;
    }
    Art.s3Gallery = function () {
      let s = `<rect width="960" height="540" fill="#16151a"/>`;
      s += wallZ(C, -7, 0, 7, 3.4, BZ, '#e8e4da', { sw: 1.4, ao: 'down' });
      [[-4.3, 1], [4.3, -1]].forEach(([x, side]) => { s += wallX(C, x, 0, -3.4, 3.4, BZ, '#cfcabf', side, { sw: 1.4 }); });
      s += floorQ(C, -6, -3.4, 6, BZ, '#141318', 0, { sw: 0 });
      s += `<path d="${[-3.2, -1.6, 0, 1.6, 3.2].map(x => K.line3(C, [x, 0.001, -1.5], [x, 0.001, BZ])).join('') + [0.4, 2.0, 3.6].map(z => K.line3(C, [-4.3, 0.001, z], [4.3, 0.001, z])).join('')}" stroke="#2a2830" stroke-width="1.4" fill="none"/>`;
      s += wallZ(C, -4.3, 0, 4.3, 0.12, BZ - 0.01, '#17151c', { sw: 1 });
      // подсветки-трековые лампы
      s += K.tube(C, [-3.6, 3.22, 3.9], [3.6, 3.22, 3.9], 0.03, '#17151c', { n: 8 });
      [-2.9, -1.4, 0.98, 2.55].forEach(x => { s += K.tube(C, [x, 3.2, 3.9], [x, 3.02, 4.0], 0.07, '#22202a', { n: 10, capFill: '#fff2c8' }); const g = C.P([x, 2.0, BZ - 0.1]); s += K.glow(g[0], g[1], 70, 100, '#fff2d0', 0.3); });
      // свитки
      s += scroll(-1.9, 0.7, 0.8, 2.5, 0) + scroll(-0.98, 0.7, 0.8, 2.5, 1);
      s += scroll(SC.x, SC.w, SC.y0, SC.y1, 2, true) + scroll(1.6, 0.7, 0.8, 2.5, 3) + scroll(2.5, 0.7, 0.8, 2.5, 4);
      // фото совета семей
      s += wallZ(C, -3.95, 1.35, -2.8, 2.25, BZ - 0.05, '#2a1c10', { sw: 1.8 }) + wallZ(C, -3.87, 1.43, -2.88, 2.17, BZ - 0.06, '#cbbd98', { sw: 1, amb: 0.2 });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 7 - r; i++) { const x = -3.79 + i * 0.138 + r * 0.07, y = 1.62 + r * 0.22; s += discZ(C, x, y + 0.13, BZ - 0.064, 0.036, '#6a543a') + wallZ(C, x - 0.055, y - 0.1, x + 0.055, y + 0.09, BZ - 0.062, '#2e241a', { sw: 0 }); }
      s += discZ(C, -3.38, 1.66, BZ - 0.07, 0.05, '#f4efe6') + wallZ(C, -3.45, 1.7, -3.31, 1.73, BZ - 0.072, '#17120c', { sw: 0 }) + wallZ(C, -3.47, 1.45, -3.29, 1.62, BZ - 0.07, '#8a7a5a', { sw: 0 });
      // ваза с веткой
      s += K.box(C, [3.35, 0, 4.7], [0.5, 0.55, 0.45], { c: '#2a2830', sw: 1.4 }) + K.cyl(C, [3.6, 0.55, 4.9], 0.13, 0.4, '#3a5a6a', { n: 14, r2: 0.08 }) + line(C, [3.6, 0.94, 4.9], [3.3, 1.5, 4.85], '#3a2a1a', 3) + line(C, [3.45, 1.22, 4.87], [3.75, 1.55, 4.87], '#3a2a1a', 2) + [[3.3, 1.5], [3.4, 1.42], [3.75, 1.55], [3.62, 1.44], [3.34, 1.32]].map(([x, y]) => discZ(C, x, y, 4.84, 0.035, '#e8a0b0')).join('');
      s += slot('back');
      // кресло света, фигура
      s += pool(C, body[0], body[1], 1.2, 0.76, 0.3);
      s += slot('rear');
      s += projector(C, -2.5, 3.5, 1.08, [body[0], 0.2, body[1]]);
      s += rope(C, body[0], body[1], 1.16, 0.72, 'back');
      s += sheet(C, body[0], body[1], -1);
      s += Live.FX.flicker(beam(C, [-2.33, 1.0, 3.45], body[0], body[1], 1.12, 0.7, 'g3-beam'), 0.05, 0.5);
      s += rope(C, body[0], body[1], 1.16, 0.72, 'front');
      // Кадзама прячется за ширмой
      s += slot('hide');
      // шестистворчатая ширма с цаплями
      const folds = [[1.72, 3.5], [2.05, 3.25], [2.42, 3.42], [2.78, 3.05], [3.15, 3.22], [3.5, 2.85], [3.85, 3.02]];
      s += K.floorShadow(C, 1.7, 2.8, 3.9, 3.6, 0.55);
      for (let i = folds.length - 2; i >= 0; i--) {
        const a = folds[i], b = folds[i + 1], q = [[a[0], 1.62, a[1]], [b[0], 1.62, b[1]], [b[0], 0.05, b[1]], [a[0], 0.05, a[1]]];
        s += K.face(C, q, i % 2 ? '#c8a858' : '#dcbc66', { two: true, sw: 2.2 });
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        if (i < 5) s += heron(C, mx, 0.34 + (i % 2) * 0.14, mz - 0.03, 0.62 + (i % 3) * 0.07, '#fbfbf4', i === 4);
        for (let k = 0; k < 4; k++) s += line(C, [mx - 0.12 + k * 0.08, 0.09, mz - 0.03], [mx - 0.15 + k * 0.09, 0.34 + (k % 2) * 0.16, mz - 0.03], '#4a5a2a', 1.8);
      }
      s += K.plate(C, [[3.17, 1.5, 2.9], [3.44, 1.5, 2.86], [3.44, 1.32, 2.86], [3.17, 1.32, 2.9]], 'ИСПРАВИТЬ', { bg: '#fffdf2', size: 0.55, sw: 1 });
      s += discZ(C, 3.305, 1.5, 2.84, 0.018, '#c8302a');
      // низкий стол с подносом
      s += K.floorShadow(C, -2.9, 1.05, -1.35, 1.95, 0.55);
      [[-2.7, 1.2], [-1.55, 1.2], [-2.7, 1.74], [-1.55, 1.74]].forEach(([x, z]) => { s += K.box(C, [x, 0, z], [0.08, 0.34, 0.08], { c: '#2a140c', sw: 1 }); });
      s += K.box(C, [-2.82, 0.34, 1.12], [1.42, 0.07, 0.76], { c: { top: '#5a2418', front: '#3a160e', side: '#3a160e' }, sw: 1.6 });
      s += K.box(C, [-2.62, 0.41, 1.26], [1.0, 0.03, 0.46], { c: { top: '#8a1c14', front: '#5a100a', side: '#5a100a' }, sw: 1.2 });
      // разбитая, полная, чёрная
      [[-2.46, 1.5], [-2.36, 1.42], [-2.5, 1.38], [-2.32, 1.55]].forEach(([x, z], i) => { s += K.face(C, [[x, 0.446, z], [x + 0.07, 0.47 + (i % 2) * 0.03, z + 0.02], [x + 0.03, 0.446, z - 0.05]], '#eef1f4', { two: true, sw: 1.2 }); });
      s += K.cyl(C, [-2.1, 0.44, 1.48], 0.06, 0.08, '#eef1f4', { n: 14, r2: 0.085, capFill: '#dfe8d8' });
      s += K.cyl(C, [-1.8, 0.44, 1.45], 0.06, 0.08, '#16161e', { n: 14, r2: 0.085, capFill: '#2a2a36' });
      s += K.box(C, [-3.15, 0, 1.5], [0.46, 0.09, 0.46], { c: '#8a1c28', sw: 1.4 }) + K.box(C, [-1.25, 0, 1.45], [0.46, 0.09, 0.46], { c: '#22202c', sw: 1.4 });
      s += slot('front');
      s += full('g3-vig');
      return svgWrap(s, vignette('g3-vig', 0.62));
    };
    Live.SCENES.s3Gallery = {
      cam: C,
      actors: () => [
        { id: 'kadzama', look: 'kadzama', x: 1.82, z: 3.78, yaw: 208, slot: 'hide', mood: 'scared', shadowOp: 0.2,
          script: [{ look: 'cam', t: 1.6 }, { look: [-0.35, 0.4, 2.85], t: 2.4 }, { anim: 'scratch', t: 1.2 }, { walk: [2.02, 3.86], speed: 0.4 }, { face: 208 }, { wait: 2 }, { walk: [1.78, 3.76], speed: 0.4 }, { face: 200 }] },
        { id: 'spectre', look: 'spectre', x: 1.0, z: 1.35, yaw: 250, slot: a => a.z > 2.7 ? 'rear' : 'front',
          script: [{ look: [-0.35, 0.4, 2.85], t: 2.6 }, { anim: 'crouch', t: 3.2 }, { walk: [1.15, 3.1], speed: 0.55 }, { face: -5 }, { look: [1.0, 1.7, 5.4], t: 3 }, { anim: 'scratch', t: 1.5 }, { walk: [1.0, 1.35], speed: 0.55 }, { face: -110 }, { look: [-2.1, 0.5, 1.45], t: 2.4 }, { face: 40 }, { talk: 1, t: 2, to: 'kadzama' }] },
        { id: 'san', look: 'san', x: -1.55, z: 3.7, yaw: 130, slot: 'rear',
          script: [{ look: [-3.4, 1.8, 5.4], t: 3 }, { anim: 'cross', t: 3.5 }, { look: [1.8, 1.5, 3.7], t: 2 }, { talk: 1, t: 1.8, to: 'spectre' }, { anim: 'hips', t: 2.4 }] }
      ]
    };
  })();

  /* ================================================ 4. Кагэбаси: зал совета на 23-м этаже */
  // ночной город за большим окном
  function cityWindow(C, x0, x1, y0, y1, z, seed) {
    let k = seed || 5; const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    let s = wallZ(C, x0, y0, x1, y1, z, '#0b1230', { lit: false, sw: 2 });
    let x = x0 + 0.05;
    while (x < x1 - 0.4) {
      const w = 0.3 + r() * 0.5, h = (y1 - y0) * (0.18 + r() * 0.5), xe = Math.min(x1 - 0.02, x + w);
      s += wallZ(C, x, y0, xe, y0 + h, z - 0.005, r() < 0.5 ? '#141c40' : '#101834', { lit: false, sw: 0 });
      let d = '', e = '';
      for (let yy = y0 + 0.08; yy < y0 + h - 0.08; yy += 0.13) for (let xx = x + 0.06; xx < xe - 0.07; xx += 0.12) { const t = r(); if (t < 0.3) d += K.line3(C, [xx, yy, z - 0.01], [xx + 0.04, yy, z - 0.01]); else if (t < 0.36) e += K.line3(C, [xx, yy, z - 0.01], [xx + 0.04, yy, z - 0.01]); }
      s += `<path d="${d}" stroke="#f2c46b" stroke-width="2.2" fill="none"/><path d="${e}" stroke="#8fd0ff" stroke-width="2.2" fill="none"/>`;
      x = xe + 0.03;
    }
    return s;
  }
  (function () {
    const C = K.camera({ eye: [0.0, 1.66, -3.4], yaw: 0, pitch: 7, f: 540, light: [0.4, 0.78, -0.5] });
    Art.CAM.s3Hq = C;
    const BZ = 5.7;
    Art.HOT.s3Hq = {
      board: hotOf(C, area(-0.95, 0.9, 3.5, 0.75, 2.05, 3.55), 4),
      safe: hotOf(C, area(-3.25, 0, 4.7, -2.35, 0.95, 4.75), 5),
      escape: hotOf(C, area(3.35, 0, 4.3, 4.25, 2.1, 4.35), 2),
      window3: hotOf(C, area(1.2, 1.55, BZ, 3.0, 2.75, BZ), 2),
      chair: hotOf(C, area(1.55, 0.2, 3.05, 2.25, 1.05, 3.4), 6)
    };
    Art.s3Hq = function () {
      let s = `<rect width="960" height="540" fill="#0c0b12"/>`;
      s += wallZ(C, -7, 0, 7, 3.3, BZ, '#2a2832', { sw: 1.4 });
      [[-4.6, 1], [4.6, -1]].forEach(([x, side]) => { s += wallX(C, x, 0, -3.4, 3.3, BZ, '#22202a', side, { sw: 1.4 }); });
      s += floorQ(C, -6, -3.4, 6, BZ, '#1c1820', 0, { sw: 0, tex: 'k-planks' });
      s += K.face(C, [[-7, 3.3, -3], [7, 3.3, -3], [7, 3.3, BZ], [-7, 3.3, BZ]], '#17151e', { n: [0, -1, 0], sw: 0, lit: false });
      // большое окно и переплёты
      s += cityWindow(C, -0.55, 4.5, 0.55, 3.1, BZ - 0.02, 17);
      [-0.55, 0.72, 1.99, 3.26, 4.5].forEach(x => { s += wallZ(C, x - 0.04, 0.55, x + 0.04, 3.1, BZ - 0.05, '#0c0b10', { sw: 0 }); });
      [0.55, 1.5, 3.1].forEach(y => { s += wallZ(C, -0.6, y - 0.035, 4.55, y + 0.035, BZ - 0.052, '#0c0b10', { sw: 0 }); });
      // три белые точки забытых прожекторов
      [[1.35, 1.78], [2.3, 2.02], [2.8, 1.7]].forEach(([x, y], i) => { const p = C.P([x, y, BZ - 0.06]); s += Live.FX.pulse(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="11" fill="#fff" opacity=".28" filter="url(#k-blur2)"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="3.4" fill="#fffbe8"/>`, 0.35, 2 + i * 0.4); });
      // стена с гербом, замазанным чёрным
      s += wallZ(C, -3.5, 0, -0.75, 3.1, BZ - 0.03, '#3a3640', { sw: 1.6, tex: 'k-concrete' });
      s += discZ(C, -2.1, 2.1, BZ - 0.06, 0.72, '#e4e0d4', ` stroke="${INK}" stroke-width="2.4"`) + heron(C, -2.2, 1.55, BZ - 0.08, 1.05, '#4a4a5a');
      [[[-2.85, 1.55], [-1.35, 2.65], 22], [[-2.8, 2.35], [-1.55, 1.55], 17], [[-2.6, 2.6], [-1.45, 2.15], 12]].forEach(([a, b, w]) => { s += line(C, [a[0], a[1], BZ - 0.1], [b[0], b[1], BZ - 0.1], '#07060a', w); });
      s += line(C, [-1.8, 1.7, BZ - 0.1], [-1.78, 1.18, BZ - 0.1], '#07060a', 4) + line(C, [-2.4, 1.55, BZ - 0.1], [-2.42, 1.3, BZ - 0.1], '#07060a', 3);
      // матовая перегородка: за ней ходят одинаковые люди
      const mz = 4.2;
      s += wallZ(C, -5.6, 0, -3.65, 2.7, mz, '#6a707e', { sw: 2, amb: 0.1 });
      { let men = ''; [[-4.9, 1.0, 7.5, 0], [-4.35, 0.94, 9.5, 3], [-5.3, 1.04, 11, 5]].forEach(([x, k, dur, d]) => { const head = C.P([x, 1.62 * k, mz]), R = C.px([x, 1.4, mz], 0.14 * k), base = C.P([x, 0, mz]); men += `<g opacity=".72" filter="url(#k-blur2)"><animateTransform attributeName="transform" type="translate" values="-26 0;30 0;-26 0" dur="${dur}s" begin="-${d}s" repeatCount="indefinite"/><circle cx="${n1(head[0])}" cy="${n1(head[1])}" r="${n1(R)}" fill="#0c0d14"/><path d="M${n1(head[0] - R * 2)} ${n1(base[1])}L${n1(head[0] - R * 1.7)} ${n1(head[1] + R * 1.6)}Q${n1(head[0])} ${n1(head[1] + R * 0.6)} ${n1(head[0] + R * 1.7)} ${n1(head[1] + R * 1.6)}L${n1(head[0] + R * 2)} ${n1(base[1])}Z" fill="#0c0d14"/></g>`; }); const cid = 'h3-glass'; s += `<clipPath id="${cid}"><path d="${K.d3(C, [[-5.6, 2.7, mz], [-3.65, 2.7, mz], [-3.65, 0, mz], [-5.6, 0, mz]])}"/></clipPath><g clip-path="url(#${cid})">${men}</g>`; }
      s += wallZ(C, -5.6, 0, -3.65, 2.7, mz - 0.01, '#c9d4e8', { op: 0.16, sw: 2 }) + [-5.0, -4.3].map(x => wallZ(C, x, 0, x + 0.06, 2.7, mz - 0.02, '#17151e', { sw: 1 })).join('');
      // сейф под гербом с гравировкой
      s += K.floorShadow(C, -3.35, 4.55, -2.25, 5.4, 0.55);
      s += K.box(C, [-3.2, 0, 4.75], [0.85, 0.92, 0.7], { c: { front: '#5a5e68', side: '#3e424c', top: '#6a6e78' }, sw: 2 });
      s += wallZ(C, -3.12, 0.1, -2.43, 0.82, 4.74, '#4a4e58', { sw: 1.6 }) + discZ(C, -2.82, 0.4, 4.72, 0.15, '#c9cdd2', ` stroke="${INK}" stroke-width="1.6"`) + discZ(C, -2.82, 0.4, 4.71, 0.05, '#2a2c34') + line(C, [-2.82, 0.4, 4.7], [-2.74, 0.5, 4.7], '#c8302a', 2) + K.box(C, [-2.58, 0.3, 4.69], [0.06, 0.22, 0.05], { c: '#c9a24a', sw: 1 });
      s += K.plate(C, [[-3.08, 0.76, 4.71], [-2.47, 0.76, 4.71], [-2.47, 0.62, 4.71], [-3.08, 0.62, 4.71]], '**** · ГОД', { bg: '#d8c070', size: 0.75, sw: 1, n: [0, 0, -1] });
      // дверь на лестницу
      s += K.box(C, [3.25, 0, 4.36], [1.15, 2.4, 0.12], { c: '#3a3640', sw: 1.8 });
      s += wallZ(C, 3.4, 0, 4.25, 2.08, 4.34, '#6a6258', { sw: 2 }) + K.box(C, [3.5, 1.0, 4.28], [0.34, 0.05, 0.05], { c: '#c9cdd2', sw: 1 });
      s += K.plate(C, [[3.52, 2.34, 4.33], [4.12, 2.34, 4.33], [4.12, 2.13, 4.33], [3.52, 2.13, 4.33]], 'ЛЕСТНИЦА', { bg: '#1c9a58', color: '#eafff0', size: 0.75, weight: 700, n: [0, 0, -1] });
      { const g = C.P([3.82, 2.23, 4.3]); s += Live.FX.pulse(K.glow(g[0], g[1], 60, 34, '#4affa0', 0.4), 0.4, 3); }
      s += slot('back');
      // щит с рамами на двух ножках
      s += K.floorShadow(C, -1.05, 3.35, 0.9, 3.9, 0.45);
      [-0.8, 0.6].forEach(x => { s += line(C, [x, 0, 3.75], [x * 0.9, 1.0, 3.55], INK, 7) + line(C, [x, 0, 3.75], [x * 0.9, 1.0, 3.55], '#6a4a30', 3.6); });
      s += K.box(C, [-0.95, 0.92, 3.5], [1.7, 1.12, 0.07], { c: '#4a3a34', sw: 2 });
      [0, 1, 2, 3].forEach(i => { const x = -0.88 + i * 0.41; s += wallZ(C, x, 1.42, x + 0.34, 1.9, 3.49, '#c9a24a', { sw: 1.4 }) + wallZ(C, x + 0.035, 1.46, x + 0.305, 1.86, 3.485, '#14121a', { sw: 1, lit: false }); if (i < 3) s += discZ(C, x + 0.17, 1.55, 3.475, 0.075, '#fff3c8', ' opacity=".7"') + discZ(C, x + 0.17, 1.6, 3.47, 0.05, '#e4e6ea'); else s += text(C, x + 0.08, 1.52, x + 0.26, 1.8, 3.47, '?', { color: '#e9e6dc', size: 0.9, weight: 700 }); s += discZ(C, x + 0.17, 1.97, 3.47, 0.022, '#c8302a'); });
      s += text(C, 0.35, 1.28, 0.69, 1.39, 3.47, 'ЛЕГЕНДА', { color: '#f2efe6', size: 0.9, weight: 700 });
      s += K.face(C, [[0.28, 1.24, 3.47], [0.52, 1.26, 3.47], [0.5, 1.04, 3.47], [0.26, 1.02, 3.47]], '#e6d9b4', { two: true, sw: 1 }) + K.face(C, [[0.55, 1.2, 3.465], [0.72, 1.16, 3.465], [0.69, 1.02, 3.465], [0.52, 1.06, 3.465]], '#d8e4ee', { two: true, sw: 1 });
      s += line(C, [0.52, 1.42, 3.46], [0.4, 1.25, 3.46], '#c8302a', 1.2) + line(C, [0.52, 1.42, 3.46], [0.64, 1.19, 3.46], '#c8302a', 1.2) + text(C, -0.86, 1.08, -0.1, 1.2, 3.47, 'ПЛАН ВЫСТАВКИ', { color: '#e9e6dc', size: 0.85 });
      // кресло старого главы со срезанной спинкой и очками
      { const g = C.P([1.93, 0.6, 3.2]); s += Live.FX.pulse(K.glow(g[0], g[1], 82, 64, '#ffd9a0', 0.34), 0.25, 3.4); }
      s += K.floorShadow(C, 1.5, 3.0, 2.35, 3.7, 0.55);
      s += K.box(C, [1.62, 0, 3.12], [0.62, 0.46, 0.55], { c: { front: '#7a3420', side: '#501e12', top: '#9a4428' }, tex: { front: 'k-wood' }, sw: 1.8 });
      [1.62, 2.14].forEach(x => { s += K.box(C, [x, 0.46, 3.18], [0.1, 0.22, 0.5], { c: '#4a1c12', sw: 1.2 }); });
      s += K.box(C, [1.66, 0.46, 3.6], [0.54, 0.2, 0.09], { c: '#7a3420', sw: 1.4 });
      for (let i = 0; i < 6; i++) s += K.face(C, [[1.66 + i * 0.09, 0.66, 3.59], [1.75 + i * 0.09, 0.66, 3.59], [1.705 + i * 0.09, 0.71 + (i % 2) * 0.04, 3.59]], '#c9a878', { two: true, sw: 1 });
      s += K.box(C, [1.7, 0.46, 3.14], [0.46, 0.05, 0.4], { c: '#8a1c28', sw: 1.2 });
      [-0.075, 0.075].forEach(d => { const p = C.P([1.93 + d, 0.54, 3.24]), R = C.px([1.93, 0.54, 3.24], 0.055); s += `<ellipse cx="${n1(p[0])}" cy="${n1(p[1])}" rx="${n1(R)}" ry="${n1(R * 0.6)}" fill="#bfe4ff" fill-opacity=".35" stroke="#c9a24a" stroke-width="1.8"/>`; });
      s += line(C, [1.9, 0.545, 3.24], [1.96, 0.545, 3.24], '#c9a24a', 1.6) + line(C, [1.99, 0.52, 3.23], [2.04, 0.565, 3.25], '#fff', 1);
      // свет из окна на полу
      s += poly(C, [[0.2, 0.002, 5.5], [3.6, 0.002, 5.5], [3.0, 0.002, 1.4], [-1.0, 0.002, 1.4]], '#5a78c8', ' opacity=".1" filter="url(#k-blur2)"');
      s += slot('front');
      // длинный стол совета
      s += K.floorShadow(C, 0.9, 0.1, 3.9, 1.5, 0.6);
      [[2.1, 0.0], [4.2, 0.0], [2.1, 0.7], [4.2, 0.7]].forEach(([x, z]) => { s += K.box(C, [x, 0, z], [0.1, 0.62, 0.1], { c: '#120c10', sw: 1 }); });
      s += K.box(C, [1.95, 0.62, -0.12], [2.55, 0.1, 1.02], { c: { top: '#2e1c20', front: '#1c1014', side: '#1c1014' }, sw: 2, tex: { top: 'k-wood' } });
      [[2.3, 0.3], [2.9, 0.6], [3.7, 0.25]].forEach(([x, z]) => { s += K.cyl(C, [x, 0.72, z], 0.045, 0.07, '#e9e6dc', { n: 10, r2: 0.058, capFill: '#9ab08a' }); });
      s += full('h3-vig');
      return svgWrap(s, vignette('h3-vig', 0.6));
    };
    Live.SCENES.s3Hq = {
      cam: C,
      actors: () => [
        { id: 'spectre', look: 'spectre', x: -1.3, z: 2.6, yaw: 60, slot: a => a.z > 3.4 ? 'back' : 'front',
          script: [{ look: [-0.1, 1.6, 3.5], t: 3 }, { anim: 'scratch', t: 1.4 }, { walk: [-1.95, 3.95], speed: 0.55 }, { face: -50 }, { look: [-2.8, 0.45, 4.75], t: 2 }, { anim: 'crouch', t: 2.6 }, { walk: [-1.3, 2.6], speed: 0.55 }, { face: 'cam' }, { talk: 1, t: 2, to: 'san' }, { face: 60 }] },
        { id: 'san', look: 'san', x: 0.95, z: 1.8, yaw: 285, slot: 'front', mood: 'nervous',
          script: [{ look: [-4.6, 1.5, 4.2], t: 2.6 }, { anim: 'cross', t: 3 }, { look: [3.8, 1.2, 4.3], t: 2 }, { walk: [0.7, 2.5], speed: 0.6 }, { face: 20 }, { look: [2, 1.8, 5.7], t: 2.5 }, { walk: [0.95, 1.8], speed: 0.6 }, { face: 285 }, { talk: 1, t: 1.8, to: 'spectre' }] }
      ]
    };
  })();

  /* ================================================ финал: кабинет главы */
  (function () {
    const C = K.camera({ eye: [0.05, 1.5, -2.35], yaw: 0, pitch: 5, f: 560, light: [-0.4, 0.74, -0.55] });
    Art.CAM.s3Office = C;
    const BZ = 5.2, SX = -0.72, SZ = 2.0;
    Art.s3Office = function (state) {
      const beat = (state && state.beat) || 'seat', dark = beat === 'glow' || beat === 'yes';
      let s = `<rect width="960" height="540" fill="#07060c"/>`;
      s += wallZ(C, -7, 0, 7, 3.4, BZ, '#1c1822', { sw: 1.4, tex: 'k-planks' });
      [[-4.4, 1], [4.4, -1]].forEach(([x, side]) => { s += wallX(C, x, 0, -2.4, 3.4, BZ, '#15121c', side, { sw: 1.4 }); });
      s += floorQ(C, -6, -2.4, 6, BZ, '#17121a', 0, { sw: 0, tex: 'k-planks' });
      s += cityWindow(C, -2.0, 2.0, 0.75, 3.0, BZ - 0.02, 29);
      [-2, -1, 0, 1, 2].forEach(x => { s += wallZ(C, x - 0.04, 0.75, x + 0.04, 3.0, BZ - 0.05, '#07060a', { sw: 0 }); });
      [0.75, 2.2, 3.0].forEach(y => { s += wallZ(C, -2.05, y - 0.035, 2.05, y + 0.035, BZ - 0.052, '#07060a', { sw: 0 }); });
      [[-3.15, 0], [3.15, 1]].forEach(([x, i]) => { s += wallZ(C, x - 0.5, 0.7, x + 0.5, 2.7, BZ - 0.05, '#c8bc98', { sw: 2 }) + (i ? heron(C, x - 0.05, 1.05, BZ - 0.08, 1.35, '#f6f4ea', true) : discZ(C, x, 1.8, BZ - 0.08, 0.34, '#8a1c20')) + (i ? '' : line(C, [x - 0.3, 1.2, BZ - 0.09], [x + 0.28, 2.3, BZ - 0.09], '#07060a', 9)); });
      // стол главы с настольной лампой
      s += K.floorShadow(C, -1.35, 3.6, 1.35, 4.5, 0.6);
      s += K.box(C, [-1.15, 0, 3.75], [2.3, 0.78, 0.62], { c: { front: '#2a1418', side: '#1c0e12', top: '#3a1c22' }, sw: 2, tex: { front: 'k-wood' } });
      s += K.box(C, [-1.25, 0.78, 3.68], [2.5, 0.06, 0.76], { c: { top: '#4a2428', front: '#2a1216', side: '#2a1216' }, sw: 1.6 });
      s += K.tube(C, [0.82, 0.84, 3.95], [0.82, 1.12, 3.95], 0.015, '#c9a24a', { n: 8 }) + K.cyl(C, [0.82, 1.1, 3.95], 0.18, 0.14, '#2f5d3a', { n: 14, r2: 0.1 });
      { const g = C.P([0.82, 1.0, 3.9]); s += Live.FX.flicker(K.glow(g[0], g[1], 95, 60, '#ffd98a', dark ? 0.2 : 0.45), 0.08, 0.7); }
      s += K.cyl(C, [-0.55, 0.84, 3.95], 0.05, 0.08, '#16161e', { n: 10, r2: 0.068, capFill: '#2a2a36' });
      if (dark) s += `<rect width="960" height="540" fill="#05030c" opacity=".46"/>`;
      s += slot('walls');
      // свет сверху на двух стульях
      [SX, 0.9].forEach(x => { s += pool(C, x, SZ, 0.72, 0.48, dark ? 0.12 : 0.24); });
      s += slot('room');
      if (dark) {
        const p = C.P([SX - 0.05, 1.42, SZ + 0.2]);
        s += Live.FX.pulse(`<ellipse cx="${n1(p[0])}" cy="${n1(p[1])}" rx="250" ry="190" fill="url(#o3-violet)" style="mix-blend-mode:screen" pointer-events="none"/>`, beat === 'glow' ? 0.45 : 0.2, 2.2);
      }
      s += full(dark ? 'o3-vig2' : 'o3-vig');
      return svgWrap(s, `<radialGradient id="o3-violet"><stop offset="0" stop-color="#a050f0" stop-opacity=".36"/><stop offset="1" stop-color="#a050f0" stop-opacity="0"/></radialGradient>${vignette('o3-vig', 0.7)}<radialGradient id="o3-vig2" cx="42%" cy="46%" r="62%"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".92"/></radialGradient>`);
    };
    /* что делают люди на каждом шаге финала (keep: те же люди переходят из позы в позу) */
    const chair = { kind: 'chair' };
    const stay = [{ wait: 1e9 }];
    const seated = (extra) => [Object.assign({ anim: 'chair', t: 1e9 }, extra || {})];
    // горгыня за спиной стула, ладони у висков старика
    const whisper = { hand: { L: [0.0, 0.4, 0.2], R: [0.27, 0.4, 0.2] }, curl: { L: 0.25, R: 0.25 }, head: { pitch: 0.36, yaw: 0.42, tilt: 0.26 }, lean: 0.4, pole: [0.9, -0.5, -0.2] };
    const proud = { hand: { L: [-0.08, 0.05, -0.17], R: [0.08, 0.05, -0.17] }, curl: { L: 0.7, R: 0.7 }, head: { pitch: -0.14, tilt: -0.05 }, lean: -0.04 };
    Live.SCENES.s3Office = {
      cam: C,
      actors: st => {
        const beat = (st && st.beat) || 'seat';
        const p = { seat: 0, ask: 1, no: 2, whisper: 3, glow: 4, yes: 5 }[beat];
        const pride = {
          id: 'pride', look: 'split', mask: 'pride', variant: beat, keep: true, reset: beat === 'seat', slot: 'room', join: p >= 3 ? 'spectre' : null,
          eyeGlow: p >= 4, x: 0.2, z: 3.2, yaw: 180,
          stance: p < 2 ? null : p === 2 ? { head: { tilt: 0.22 }, lean: 0 } : p === 5 ? proud : null,
          script: p === 0 ? [{ face: 'cam' }, { anim: 'nod', t: 1 }, { stance: { head: { pitch: 0.5 }, lean: 0.42 } }, { wait: 1.6 }, { stance: null }, { talk: 1, t: 6 }, { wait: 1e9 }]
            : p === 1 ? [{ walk: [0.05, 2.5], speed: 0.55 }, { face: 'cam' }, { talk: 1, t: 7 }, { wait: 1e9 }]
              : p === 2 ? stay
                : p === 3 ? [{ walk: [-0.05, 2.62], speed: 0.6 }, { walk: [SX + 0.14, SZ + 0.34], speed: 0.5 }, { face: 180 }, { stance: whisper }, { wait: 1e9 }]
                  : p === 4 ? [{ stance: whisper }, { wait: 1e9 }]
                    : [{ walk: [SX + 0.62, SZ + 0.62], speed: 0.4 }, { face: 180 }, { stance: proud }, { talk: 1, t: 5 }, { wait: 1e9 }]
        };
        // на последнем шаге Гордыня уже выпрямился — по дороге рук у висков нет
        if (p === 4) { pride.x = SX + 0.14; pride.z = SZ + 0.34; }
        const spectre = {
          id: 'spectre', look: 'spectre', variant: beat, keep: true, reset: beat === 'seat', slot: 'room', x: SX, z: SZ, yaw: 180, prop2: chair, mood: p >= 4 ? 'scared' : undefined,
          script: p === 2 ? [{ anim: 'chair', t: 1.2, look: 'cam' }, { anim: 'chair', t: 2.2, say: true }, ...seated()]
            : p === 4 ? [{ anim: 'dread', t: 1e9 }]
              : p === 5 ? [{ anim: 'dread', t: 1.4 }, { anim: 'chair', t: 1e9, look: [0.9, 1.2, 2.0] }]
                : seated(p >= 1 ? { look: [0.0, 1.7, 2.6] } : { look: [0.2, 1.6, 3.2] })
        };
        const san = {
          id: 'san', look: 'san', variant: beat, keep: true, reset: beat === 'seat', slot: 'room', x: 0.9, z: SZ, yaw: 180, prop2: chair, mood: p >= 3 ? 'scared' : 'nervous',
          script: seated({ look: p >= 3 ? [SX, 1.35, SZ] : [0.1, 1.6, 2.9] })
        };
        const guard = (id, x, yaw) => ({ id, look: 'kuro', variant: 'g', keep: true, slot: 'walls', x, z: 3.9, yaw, script: [{ anim: 'cross', t: 1e9 }] });
        return [pride, spectre, san, guard('guardL', -2.75, 155), guard('guardR', 2.75, 205)];
      }
    };
  })();
})();
