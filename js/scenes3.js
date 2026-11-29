/* Места дела №2, часть вторая: переезд Ватари-доори и гараж башни Рюто, построенные в 3D через Kit.
   Ось x — вправо, y — вверх, z — от зрителя. Метры. Горячие точки считаются из проекции самих предметов. */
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
  const rng = seed => { let k = seed; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
  const dot = (C, q, r, fill, extra) => { const p = C.P(q), rr = Math.max(0.6, C.px(q, r)); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rr.toFixed(1)}" fill="${fill}"${extra || ''}/>`; };

  /* ============================================================
     ПЕРЕЕЗД ВАТАРИ-ДООРИ. Ночь, дождь. Смотрим по левой полосе к путям (в Японии едут слева).
     Слева — будка дежурного, за ней ближний столб со смятым шлагбаумом и цветами.
     Справа — шкаф автоматики П-3, фонарь, через дорогу дзидзо и Хаттори.
     ============================================================ */
  const cam = K.camera({ eye: [-0.9, 1.62, -9.2], yaw: 3, pitch: 1.5, f: 560, light: [0.55, 0.75, -0.45] });
  const ROAD = 3.4;                       // полуширина проезжей части
  const T1 = [7.0, 8.07], T2 = [10.4, 11.47], BED = [5.9, 12.6];
  const booth = { p: [-6.2, 0, -3.6], s: [1.9, 2.5, 2.4] };   // будка: x −6.2…−4.3, z −3.6…−1.2
  const door = { z0: -2.25, z1: -1.4, h: 1.9 };
  const plateQ = { z0: -3.45, z1: -2.45, y0: 1.72, y1: 2.12 };
  const cab = { p: [4.3, 0.32, 4.4], s: [0.78, 1.2, 0.5] };   // шкаф автоматики П-3
  const sigN = [-3.85, 5.5], sigF = [3.85, 13.2];            // столбы переезда
  const jz = [4.2, -2.6], hat = [4.85, -2.3];                // дзидзо и Хаттори
  const skid = { x: [-2.55, -1.05], z0: -3.4, z1: -0.6 };

  Art.HOT.crossing = {
    skid: hotOf(cam, [[skid.x[0] - 0.4, 0, skid.z0 - 0.4], [skid.x[1] + 0.6, 0, skid.z0 - 0.4], [skid.x[0] - 0.4, 0, skid.z1 + 0.3], [skid.x[1] + 0.6, 0, skid.z1 + 0.3]], 8),
    relay: hotOf(cam, bp([cab.p[0], 0, cab.p[2]], [cab.s[0], cab.p[1] + cab.s[1] + 0.12, cab.s[2]]), 8),
    booth: hotOf(cam, bp(booth.p, [booth.s[0], booth.s[1] + 0.18, booth.s[2]]), 2),
    jizo: hotOf(cam, [[jz[0] - 0.45, 0, jz[1]], [hat[0] + 0.4, 1.6, hat[1]], [jz[0] - 0.45, 1.6, jz[1]], [hat[0] + 0.4, 0, hat[1]]], 6),
    plate: hotOf(cam, [[booth.p[0] + booth.s[0], plateQ.y0 - 0.32, plateQ.z0], [booth.p[0] + booth.s[0], plateQ.y1, plateQ.z1]], 6)
  };

  function city(C) {
    const r = rng(7);
    let s = '';
    // далёкий город за путями: коробки домов, окна горят вразнобой
    const blocks = [[-46, 30, 9, 22], [-36, 34, 10, 30], [-25, 31, 8, 18], [-16, 40, 12, 36], [-6, 34, 12, 16], [7, 42, 13, 40], [21, 33, 9, 20], [31, 38, 11, 28], [43, 32, 10, 24]];
    blocks.forEach(([x, z, w, h]) => {
      s += K.box(C, [x, 0, z], [w, h, 8], { c: { front: '#161b30', side: '#10142a', top: '#1c2238' }, sw: 1 });
      const cols = Math.floor(w / 1.6), rows = Math.floor(h / 2.2);
      for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) {
        if (r() > 0.42) continue;
        const wx = x + 0.5 + i * 1.6, wy = j * 2.2;
        s += K.face(C, [[wx, wy + 0.9, z - 0.01], [wx + 0.8, wy + 0.9, z - 0.01], [wx + 0.8, wy, z - 0.01], [wx, wy, z - 0.01]], r() > 0.3 ? '#e8c46a' : '#9fc4e8', { n: [0, 0, -1], sw: 0, lit: false, op: 0.55 + r() * 0.4 });
      }
    });
    // рекламный щит «Рюто · Транзит» на крыше
    const bx0 = -4.6, bx1 = 4.6, by0 = 17.2, by1 = 20.6, bz = 33.8;
    [bx0 + 1.5, bx1 - 1.5].forEach(x => { s += K.box(C, [x - 0.15, 16, bz + 0.3], [0.3, 1.3, 0.3], { c: '#1a1d2a', sw: 1 }); });
    s += K.face(C, [[bx0, by1, bz], [bx1, by1, bz], [bx1, by0, bz], [bx0, by0, bz]], '#120c18', { n: [0, 0, -1], sw: 1.6, lit: false });
    const BL = C.P([(bx0 + bx1) / 2, (by0 + by1) / 2, bz]);
    s += K.glow(BL[0], BL[1], C.px([bx0, by0, bz], 9), C.px([bx0, by0, bz], 4), '#ff3a2a', 0.35);
    s += K.label(C, [[bx0 + 0.4, by1 - 0.4, bz - 0.02], [bx1 - 0.4, by1 - 0.4, bz - 0.02], [bx0 + 0.4, by0 + 0.4, bz - 0.02]], 'РЮТО · ТРАНЗИТ', { color: '#ff5a44', size: 0.62, font: 'Oswald, sans-serif', ls: 1.5 });
    return s;
  }

  // жёлто-чёрная полосатая трубка между двумя точками
  function striped(C, a, b, r, n, c1, c2) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      s += K.tube(C, K.add(a, K.mul(K.sub(b, a), t0)), K.add(a, K.mul(K.sub(b, a), t1)), r, i % 2 ? c2 : c1, { n: 10, caps: i === n - 1 });
    }
    return s;
  }
  // столб переезда: полосатая стойка, крест, два красных фонаря, указатель, привод шлагбаума
  function signal(C, x, z, side, arm, sol) {
    const dir = side;                   // куда смотрит шлагбаум: +1 вправо через полосу, −1 влево
    let s = K.floorShadow(C, x - 0.5, z - 0.4, x + 0.6, z + 0.5, 0.45);
    s += K.box(C, [x - 0.28, 0, z - 0.28], [0.56, 0.16, 0.56], { c: '#5a5a56', sw: 1.2 });
    s += striped(C, [x, 0.16, z], [x, 3.55, z], 0.075, 14, '#e8c22a', '#1a1a1a');
    // крест «внимание, переезд»
    const cy = 3.25, L = 0.62, w = 0.09, zz = z - 0.09;
    [[1, 1], [1, -1]].forEach(([a, b]) => {
      const ux = 0.82 * a, uy = 0.57 * b, nx = -uy, ny = ux;
      const q = [[x - ux * L - nx * w, cy - uy * L - ny * w, zz], [x + ux * L - nx * w, cy + uy * L - ny * w, zz], [x + ux * L + nx * w, cy + uy * L + ny * w, zz], [x - ux * L + nx * w, cy - uy * L + ny * w, zz]];
      s += K.face(C, q, '#e8c22a', { n: [0, 0, -1], sw: 1.4, two: true });
      for (let k = -2; k <= 2; k += 2) { const c = [x + ux * L * k / 3, cy + uy * L * k / 3]; s += K.face(C, [[c[0] - ux * 0.09 - nx * w, c[1] - uy * 0.09 - ny * w, zz - 0.003], [c[0] + ux * 0.09 - nx * w, c[1] + uy * 0.09 - ny * w, zz - 0.003], [c[0] + ux * 0.09 + nx * w, c[1] + uy * 0.09 + ny * w, zz - 0.003], [c[0] - ux * 0.09 + nx * w, c[1] - uy * 0.09 + ny * w, zz - 0.003]], '#1a1a1a', { n: [0, 0, -1], sw: 0, two: true }); }
    });
    // перекладина с двумя фонарями и козырьками
    const lamps = [];
    s += K.box(C, [x - 0.55, 2.42, z - 0.08], [1.1, 0.1, 0.1], { c: '#1a1a1a', sw: 1 });
    [-0.42, 0.42].forEach(dx => {
      s += K.tube(C, [x + dx, 2.47, z - 0.1], [x + dx, 2.47, z - 0.26], 0.16, '#141414', { n: 18, capFill: '#3a0c0a', sw: 1.2 });
      const c = C.P([x + dx, 2.47, z - 0.262]), rr = C.px([x + dx, 2.47, z], 0.1);
      s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${rr.toFixed(1)}" fill="#5a1410" stroke="#000" stroke-width=".8"/><circle cx="${(c[0] - rr * 0.3).toFixed(1)}" cy="${(c[1] - rr * 0.3).toFixed(1)}" r="${(rr * 0.25).toFixed(1)}" fill="#c87a70" opacity=".6"/>`;
      lamps.push([c, rr]);
    });
    // раз в полминуты где-то вдалеке проходит поезд: фонари мигают попеременно
    s += Live.FX.blink(lamps.map(([c, rr], i) => Live.FX.blink(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${rr.toFixed(1)}" fill="#ff3a2a"/>` + K.glow(c[0], c[1], rr * 6, rr * 6, '#ff3a2a', 0.6), 1, 0.5, i * 0.5)).join(''), 30, 0.25, 3);
    // указатель направления поезда
    s += K.box(C, [x - 0.24, 1.98, z - 0.1], [0.48, 0.22, 0.08], { c: '#1a1a1a', sw: 1 });
    s += K.label(C, [[x - 0.2, 2.17, z - 0.104], [x + 0.2, 2.17, z - 0.104], [x - 0.2, 2.01, z - 0.104]], '◀ ▶', { color: '#5a4a2a', size: 0.8, font: 'sans-serif' });
    // привод шлагбаума
    const mx = x + dir * 0.32;
    s += K.box(C, [mx - 0.2, 0, z - 0.2], [0.4, 1.0, 0.4], { c: { front: '#e8c22a', side: '#c8a222', top: '#3a3a38' }, sw: 1.4, ao: 'down' });
    s += K.face(C, [[mx - 0.2, 0.86, z - 0.201], [mx + 0.2, 0.86, z - 0.201], [mx + 0.2, 0.7, z - 0.201], [mx - 0.2, 0.7, z - 0.201]], '#1a1a1a', { n: [0, 0, -1], sw: 0 });
    const piv = [mx + dir * 0.22, 0.86, z - 0.05];
    s += K.tube(C, [mx, 0.86, z - 0.05], piv, 0.07, '#3a3a38', { n: 12, sw: 1 });
    if (arm === 'bent') {
      // ближний шлагбаум: после удара переломлен, задран вверх и прикручен проволокой к столбу
      const k1 = [piv[0] + dir * 0.18, 2.4, piv[2] - 0.02], k2 = [piv[0] + dir * 1.6, 3.6, piv[2] - 0.5];
      s += striped(C, piv, k1, 0.045, 6, '#e8c22a', '#1a1a1a') + striped(C, k1, k2, 0.045, 7, '#e8c22a', '#1a1a1a');
      const kk = C.P(k1), wr = C.px(k1, 0.07);
      for (let i = 0; i < 4; i++) s += `<ellipse cx="${kk[0].toFixed(1)}" cy="${(kk[1] - wr + i * wr * 0.6).toFixed(1)}" rx="${(wr * 1.4).toFixed(1)}" ry="${(wr * 0.4).toFixed(1)}" fill="none" stroke="#9aa0a8" stroke-width="1.1"/>`;
      s += `<path d="${K.line3(C, k1, [x, 2.2, z - 0.07])}" stroke="#9aa0a8" stroke-width="1.1"/>`;
      // свежая вмятина: облупившаяся краска у сгиба
      s += dot(C, [k1[0] + dir * 0.05, k1[1] + 0.12, k1[2]], 0.03, '#c9cdd2');
    } else {
      s += striped(C, piv, [piv[0] + dir * 0.35, 4.6, piv[2]], 0.045, 10, '#e8c22a', '#1a1a1a');
    }
    return s;
  }

  (Art.CAM = Art.CAM || {}).crossing = cam;
  function crossing(sol) {
    sol = sol || {};
    const C = cam;
    let s = '';
    // небо и город
    s += `<rect width="960" height="540" fill="url(#c-sky)"/>`;
    s += city(C);
    // ---------- земля: асфальт, обочины, тротуар ----------
    s += K.face(C, [[-60, 0, -14], [60, 0, -14], [60, 0, 32], [-60, 0, 32]], '#1b1c20', { n: [0, 1, 0], sw: 0, lit: false });
    s += K.face(C, [[-60, 0.001, -14], [-ROAD - 0.25, 0.001, -14], [-ROAD - 0.25, 0.001, 32], [-60, 0.001, 32]], '#24251f', { n: [0, 1, 0], sw: 0, lit: false });
    s += K.face(C, [[ROAD + 0.25, 0.001, -14], [60, 0.001, -14], [60, 0.001, 32], [ROAD + 0.25, 0.001, 32]], '#24251f', { n: [0, 1, 0], sw: 0, lit: false });
    s += `<path d="${K.d3(C, [[-60, 0.002, -14], [60, 0.002, -14], [60, 0.002, 32], [-60, 0.002, 32]])}" fill="#000" filter="url(#k-speck)" opacity=".5"/>`;
    // бордюры
    [-1, 1].forEach(sd => { s += K.box(C, [sd < 0 ? -ROAD - 0.25 : ROAD, 0, -14], [0.25, 0.12, BED[0] + 14 - 0.4], { c: { top: '#6a6a64', side: '#4a4a46', front: '#4a4a46' }, sw: 0.8 }); });
    // разметка: прерывистая осевая, стоп-линия, «とまれ»
    for (let z = -13; z < BED[0] - 1; z += 3) s += K.face(C, [[-0.06, 0.004, z], [0.06, 0.004, z], [0.06, 0.004, z + 1.6], [-0.06, 0.004, z + 1.6]], '#c8c4b4', { n: [0, 1, 0], sw: 0, lit: false, op: 0.75 });
    s += K.face(C, [[-ROAD, 0.004, 3.4], [0, 0.004, 3.4], [0, 0.004, 3.85], [-ROAD, 0.004, 3.85]], '#d8d4c4', { n: [0, 1, 0], sw: 0, lit: false, op: 0.8 });
    s += K.label(C, [[-2.95, 0.005, 2.9], [-0.45, 0.005, 2.9], [-2.95, 0.005, 0.9]], 'とまれ', { color: '#d8d4c4', size: 0.9, font: "'Zen Kaku Gothic New', sans-serif", weight: 700 });
    // мокрые лужи с отражением фонаря
    [[-1.6, -6.5, 1.4, 0.7], [1.2, -3.2, 1.0, 0.5], [-0.6, 1.6, 1.3, 0.5], [2.1, 4.4, 0.9, 0.4]].forEach(([x, z, rx, rz]) => {
      const q = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; q.push([x + Math.cos(a) * rx, 0.005, z + Math.sin(a) * rz]); }
      s += `<path d="${K.d3(C, q)}" fill="#3a3e52" opacity=".55"/>`;
    });
    // ---------- следы пробуксовки и меловые номерки ----------
    skid.x.forEach(x => {
      // чёрные полосы от задних колёс: жирные у старта, тают к носу; внутри — следы протектора
      for (let k = 0; k < 6; k++) {
        const z0 = skid.z0 + k * 0.47, z1 = z0 + 0.5, w = 0.12 - k * 0.008;
        s += `<path d="${K.d3(C, [[x - w, 0.006, z0], [x + w, 0.006, z0], [x + w, 0.006, z1], [x - w, 0.006, z1]])}" fill="#020203" opacity="${(0.95 - k * 0.12).toFixed(2)}"/>`;
      }
      [-0.05, 0, 0.05].forEach(d => { s += `<path d="${K.line3(C, [x + d, 0.007, skid.z0 + 0.05], [x + d, 0.007, skid.z0 + 1.6])}" stroke="#2a2a2e" stroke-width=".8" opacity=".7"/>`; });
      s += `<path d="${K.d3(C, [[x - 0.2, 0.007, skid.z0 - 0.15], [x + 0.2, 0.007, skid.z0 - 0.15], [x + 0.2, 0.007, skid.z0 + 0.35], [x - 0.2, 0.007, skid.z0 + 0.35]])}" fill="#000" opacity=".55" filter="url(#k-blur2)"/>`;
    });
    [[skid.x[0] - 0.75, skid.z0 + 0.1, '1'], [skid.x[1] + 0.75, skid.z0 + 1.1, '2'], [skid.x[1] + 0.8, skid.z1 + 0.2, '3']].forEach(([x, z, n]) => {
      const r = 0.3;
      s += `<path d="${K.d3(C, [[x - r, 0.008, z - r], [x + r, 0.008, z - r], [x + r, 0.008, z + r], [x - r, 0.008, z + r]])}" fill="none" stroke="#efeadc" stroke-width="2" opacity=".9"/>`;
      s += K.label(C, [[x - r * 0.8, 0.009, z + r * 0.8], [x + r * 0.8, 0.009, z + r * 0.8], [x - r * 0.8, 0.009, z - r * 0.8]], n, { color: '#efeadc', size: 1.0, font: 'Caveat, cursive', weight: 700 });
    });
    // ---------- пути: балласт, шпалы, настил переезда, рельсы ----------
    s += K.face(C, [[-60, 0.01, BED[0]], [60, 0.01, BED[0]], [60, 0.01, BED[1]], [-60, 0.01, BED[1]]], '#2a2824', { n: [0, 1, 0], sw: 0, lit: false });
    s += `<path d="${K.d3(C, [[-60, 0.012, BED[0]], [60, 0.012, BED[0]], [60, 0.012, BED[1]], [-60, 0.012, BED[1]]])}" fill="#8a8478" filter="url(#k-speck)" opacity=".35"/>`;
    [T1, T2].forEach(([za, zb]) => {
      for (let x = -40; x < 40; x += 0.62) { if (Math.abs(x) < ROAD + 0.5) continue; s += K.box(C, [x, 0.01, za - 0.55], [0.2, 0.08, zb - za + 1.1], { c: '#3a2e24', sw: 0.6 }); }
      s += K.box(C, [-ROAD - 0.5, 0.01, za - 0.6], [2 * ROAD + 1, 0.1, zb - za + 1.2], { c: { top: '#4a4a46', front: '#33332f', side: '#33332f' }, sw: 1, tex: { top: 'k-concrete' } });
      for (let x = -ROAD; x < ROAD; x += 1.1) s += `<path d="${K.line3(C, [x, 0.112, za - 0.6], [x, 0.112, zb + 0.6])}" stroke="#2a2a28" stroke-width="1"/>`;
      [za, zb].forEach(z => { s += K.box(C, [-60, 0.01, z - 0.035], [120, 0.12, 0.07], { c: { top: '#c9c4ba', front: '#5a4a3a', side: '#5a4a3a' }, sw: 0.5 }); });
    });
    // ---------- дальний столб и шлагбаум (справа за путями) ----------
    s += signal(C, sigF[0], sigF[1], -1, 'up', sol);
    // ---------- шкаф автоматики П-3 у путей справа ----------
    s += K.floorShadow(C, cab.p[0] - 0.2, cab.p[2] - 0.2, cab.p[0] + cab.s[0] + 0.4, cab.p[2] + cab.s[2] + 0.3, 0.5, 0.01);
    s += K.box(C, [cab.p[0] + 0.1, 0, cab.p[2] + 0.05], [cab.s[0] - 0.2, cab.p[1], cab.s[2] - 0.1], { c: '#6a6a64', sw: 1.2, tex: { front: 'k-concrete' } });
    s += K.box(C, cab.p, cab.s, { c: { front: '#9aa0a8', side: '#7a8088', top: '#b0b6be' }, sw: 1.8, tex: { front: 'k-metal', left: 'k-metal' }, ao: 'down', grime: 0.3 });
    s += K.box(C, [cab.p[0] - 0.04, cab.p[1] + cab.s[1], cab.p[2] - 0.06], [cab.s[0] + 0.08, 0.07, cab.s[2] + 0.12], { c: '#8a9098', sw: 1.2 });
    const cz = cab.p[2] - 0.003, cx0 = cab.p[0], cy0 = cab.p[1];
    s += `<path d="${K.line3(C, [cx0 + cab.s[0] / 2, cy0 + 0.05, cz], [cx0 + cab.s[0] / 2, cy0 + cab.s[1] - 0.05, cz])}" stroke="#3a3e46" stroke-width="1.4"/>`;
    s += K.plate(C, [[cx0 + 0.07, cy0 + 1.08, cz - 0.002], [cx0 + 0.33, cy0 + 1.08, cz - 0.002], [cx0 + 0.33, cy0 + 0.96, cz - 0.002], [cx0 + 0.07, cy0 + 0.96, cz - 0.002]], 'П-3', { bg: '#f2c522', size: 0.72, sw: 1, font: 'Oswald, sans-serif' });
    for (let i = 0; i < 5; i++) s += `<path d="${K.line3(C, [cx0 + 0.47, cy0 + 0.25 + i * 0.07, cz - 0.002], [cx0 + 0.7, cy0 + 0.25 + i * 0.07, cz - 0.002])}" stroke="#4a4e56" stroke-width="1.2"/>`;
    s += `<path d="${K.line3(C, [cx0 + 0.34, cy0 + 0.62, cz - 0.003], [cx0 + 0.34, cy0 + 0.52, cz - 0.003])}" stroke="#2a2c32" stroke-width="2.4"/>`;
    s += K.tube(C, [cx0 + cab.s[0] - 0.12, 0, cab.p[2] + cab.s[2] - 0.12], [cx0 + cab.s[0] - 0.12, cy0 + 0.05, cab.p[2] + cab.s[2] - 0.12], 0.04, '#2a2c32', { n: 8, sw: 0.8 });
    // ---------- ближний столб со смятым шлагбаумом, табличкой П-3 и цветами ----------
    s += signal(C, sigN[0], sigN[1], 1, 'bent', sol);
    s += K.plate(C, [[sigN[0] - 0.2, 1.62, sigN[1] - 0.085], [sigN[0] + 0.2, 1.62, sigN[1] - 0.085], [sigN[0] + 0.2, 1.38, sigN[1] - 0.085], [sigN[0] - 0.2, 1.38, sigN[1] - 0.085]], ['П-3', 'ВАТАРИ-ДООРИ'], { bg: '#f2efe6', size: 0.62, sw: 1, color: '#1d4a8a', font: 'Oswald, sans-serif' });
    s += memorial(C, sigN[0] + 0.25, sigN[1] - 0.75);
    // ---------- фонарь улицы справа ----------
    const lp = [4.05, 0, 3.0];
    s += K.cyl(C, lp, 0.07, 6.2, '#3a3e46', { n: 10 });
    s += K.tube(C, [lp[0], 6.1, lp[2]], [lp[0] - 1.6, 6.25, lp[2]], 0.05, '#3a3e46', { n: 8, sw: 1 });
    s += K.box(C, [lp[0] - 2.0, 6.08, lp[2] - 0.18], [0.6, 0.16, 0.36], { c: '#2a2c32', sw: 1.2 });
    const LL = C.P([lp[0] - 1.7, 6.06, lp[2]]), LF = C.P([lp[0] - 1.7, 0, lp[2]]);
    s += Live.FX.flicker(K.cone(C, [lp[0] - 1.7, 6.05, lp[2]], 0.25, 0, 3.2, '#ffe2a8', 0.16) + K.glow(LL[0], LL[1], 40, 22, '#ffe8b8', 0.8) + K.glow(LF[0], LF[1] + 6, 220, 42, '#ffd890', 0.2), 0.3, 1.9);
    // ---------- знак «Переезд» на правой обочине и решётки ливнёвки ----------
    const ws = [3.8, 0, 1.6];
    s += K.cyl(C, ws, 0.035, 2.2, '#9aa0a8', { n: 8 });
    { const c = [ws[0], 2.35, ws[2] - 0.04], r = 0.36; const q = [[c[0], c[1] + r, c[2]], [c[0] + r, c[1], c[2]], [c[0], c[1] - r, c[2]], [c[0] - r, c[1], c[2]]];
      s += K.face(C, q, '#f2c522', { n: [0, 0, -1], sw: 1.6 });
      s += K.onPlane(C, [[c[0] - r * 0.6, c[1] + r * 0.6, c[2] - 0.002], [c[0] + r * 0.6, c[1] + r * 0.6, c[2] - 0.002], [c[0] - r * 0.6, c[1] - r * 0.6, c[2] - 0.002]], `<svg viewBox="0 0 40 40"><path d="M3 33 H37 M3 29 H37" stroke="#111" stroke-width="2"/><path d="M8 26 V12 Q8 8 12 8 H28 Q32 8 32 12 V26Z" fill="#111"/><rect x="11" y="11" width="18" height="7" fill="#f2c522"/><circle cx="13" cy="26" r="2.4" fill="#111"/><circle cx="27" cy="26" r="2.4" fill="#111"/></svg>`); }
    [[-ROAD + 0.02, -6.5], [-ROAD + 0.02, 0.6], [ROAD - 0.62, -2.0]].forEach(([x, z]) => {
      s += K.face(C, [[x, 0.006, z], [x + 0.6, 0.006, z], [x + 0.6, 0.006, z + 0.9], [x, 0.006, z + 0.9]], '#121214', { n: [0, 1, 0], sw: 1, lit: false });
      for (let i = 1; i < 6; i++) s += `<path d="${K.line3(C, [x + 0.1 * i, 0.007, z + 0.05], [x + 0.1 * i, 0.007, z + 0.85])}" stroke="#4a4c50" stroke-width="1.2"/>`;
    });
    // ---------- будка дежурного ----------
    s += boothArt(C, sol);
    s += Live.FX.slot('road');
    // ---------- через дорогу: дзидзо и Хаттори с фонарём ----------
    s += K.floorShadow(C, jz[0] - 0.5, jz[1] - 0.4, hat[0] + 0.5, hat[1] + 0.4, 0.5, 0.01);
    s += K.box(C, [jz[0] - 0.34, 0, jz[1] - 0.26], [0.68, 0.28, 0.52], { c: '#6a6a64', sw: 1.4, tex: { front: 'k-concrete' } });
    s += K.box(C, [jz[0] - 0.42, 0.28, jz[1] - 0.34], [0.84, 0.06, 0.68], { c: '#7a7a72', sw: 1.2 });
    s += K.figure(C, [jz[0], 0.34, jz[1]], 0.78, `<svg viewBox="-32 -22 64 108">${Art.tJizo(0, 0)}</svg>`);
    // огарок и монетки у дзидзо
    s += dot(C, [jz[0] + 0.28, 0.345, jz[1] - 0.2], 0.03, '#c9a24a') + dot(C, [jz[0] + 0.2, 0.345, jz[1] - 0.24], 0.025, '#b0b0a8');
    s += Live.FX.slot('hattori');
    // огонёк свечи у дзидзо
    { const cd = C.P([jz[0] + 0.28, 0.4, jz[1] - 0.2]); s += Live.FX.flicker(K.glow(cd[0], cd[1], 10, 12, '#ffb04a', 0.7), 0.5, 3); }
    // отражения на мокром асфальте: фонарь тянется к зрителю полосой
    { const R1 = C.P([lp[0] - 1.7, 0, lp[2]]); s += `<path d="M${(R1[0] - 14).toFixed(1)} ${R1[1].toFixed(1)} L${(R1[0] + 14).toFixed(1)} ${R1[1].toFixed(1)} L${(R1[0] + 40).toFixed(1)} 540 L${(R1[0] - 24).toFixed(1)} 540Z" fill="url(#c-refl)" filter="url(#k-blur2)" opacity=".8" style="mix-blend-mode:screen"/>`; }
    // ---------- дождь и туман ----------
    s += `<rect width="960" height="540" fill="url(#c-fog)"/>`;
    s += Live.FX.rain(K.rain(260, 11, '#b9c8ff', 0.32), -60, 540, 1.4) + Live.FX.rain(K.rain(90, 23, '#dfe6ff', 0.5, [0, 260, 960, 280]), -40, 280, 1.8);
    s += `<rect width="960" height="540" fill="url(#c-vig)"/>`;
    return svgWrap(s, `<linearGradient id="c-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070f"/><stop offset=".55" stop-color="#161c36"/><stop offset="1" stop-color="#2a2a40"/></linearGradient>
      <linearGradient id="c-fog" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#2a3050" stop-opacity="0"/><stop offset=".48" stop-color="#2a3050" stop-opacity=".28"/><stop offset=".62" stop-color="#2a3050" stop-opacity="0"/></linearGradient>
      <linearGradient id="c-refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".28"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></linearGradient>
      <radialGradient id="c-vig" cx="50%" cy="50%" r="72%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>`);
  }

  // будка дежурного: гофролист, плоская крыша, заколоченное окно, дверь с новым замком
  function boothArt(C, sol) {
    const B = booth, X1 = B.p[0] + B.s[0];
    let s = K.floorShadow(C, B.p[0] - 0.2, B.p[2] - 0.3, X1 + 0.6, B.p[2] + B.s[2] + 0.2, 0.55, 0.01);
    s += K.box(C, [B.p[0] - 0.08, 0, B.p[2] - 0.08], [B.s[0] + 0.16, 0.16, B.s[2] + 0.16], { c: '#5a5a54', sw: 1.4, tex: { front: 'k-concrete', right: 'k-concrete' } });
    s += K.box(C, [B.p[0], 0.16, B.p[2]], [B.s[0], B.s[1] - 0.16, B.s[2]], { c: { front: '#7c8288', side: '#6a7076', top: '#4a4e54' }, sw: 1.8, tex: { front: 'k-shutter', right: 'k-shutter' }, texScale: [1, 1], ao: 'down', grime: 0.45 });
    s += K.box(C, [B.p[0] - 0.14, B.s[1], B.p[2] - 0.16], [B.s[0] + 0.3, 0.14, B.s[2] + 0.3], { c: { front: '#4a4e54', side: '#3e4248', top: '#2e3238' }, sw: 1.6 });
    // заколоченное окно на торце
    const fz = B.p[2] - 0.004, wx0 = B.p[0] + 0.4, wx1 = B.p[0] + 1.5;
    s += K.face(C, [[wx0, 2.0, fz], [wx1, 2.0, fz], [wx1, 1.1, fz], [wx0, 1.1, fz]], '#101218', { n: [0, 0, -1], sw: 1.6, lit: false });
    [[1.86, 1.9], [1.62, 1.68], [1.4, 1.42], [1.18, 1.2]].forEach(([ya, yb], i) => {
      s += K.face(C, [[wx0 - 0.1, ya + 0.08, fz - 0.03], [wx1 + 0.1, yb + 0.08, fz - 0.03], [wx1 + 0.1, yb - 0.06, fz - 0.03], [wx0 - 0.1, ya - 0.06, fz - 0.03]], i % 2 ? '#7a5a3a' : '#8a6a44', { n: [0, 0, -1], sw: 1.2, tex: 'k-wood', texScale: [1.5, 0.4] });
      [wx0 - 0.04, wx1 + 0.04].forEach((x, j) => { s += dot(C, [x, (j ? yb : ya) + 0.01, fz - 0.035], 0.012, '#2a2a2a'); });
    });
    // табличка автоматики и мел под ней — на боку к дороге
    const sx = X1 + 0.004;
    s += K.plate(C, [[sx, plateQ.y1, plateQ.z0], [sx, plateQ.y1, plateQ.z1], [sx, plateQ.y0, plateQ.z1], [sx, plateQ.y0, plateQ.z0]], ['ПЕРЕЕЗД АВТОМАТИЗИРОВАН', 'РЮТО ХОЛДИНГС · 2019'], { bg: '#e9e6dc', color: '#1d4a8a', size: 0.66, sw: 1.4, font: 'Oswald, sans-serif', n: [1, 0, 0] });
    s += K.label(C, [[sx + 0.002, plateQ.y0 - 0.06, plateQ.z0 - 0.05], [sx + 0.002, plateQ.y0 - 0.14, plateQ.z1 + 0.05], [sx + 0.002, plateQ.y0 - 0.28, plateQ.z0 - 0.05]], 'Хаттори-сан, возвращайтесь!', { color: '#f2f0ea', size: 0.75, font: 'Caveat, cursive', pad: 0.02 });
    // дверь
    const dz0 = door.z0, dz1 = door.z1, dh = door.h + 0.16;
    s += K.face(C, [[sx, dh + 0.06, dz0 - 0.07], [sx, dh + 0.06, dz1 + 0.07], [sx, 0.16, dz1 + 0.07], [sx, 0.16, dz0 - 0.07]], '#3a3e46', { n: [1, 0, 0], sw: 1.4 });
    if (sol.booth) {
      // открыта: петли на дальней стороне, полотно развёрнуто к дороге; внутри темно, видно люк
      s += K.face(C, [[sx + 0.001, dh, dz0], [sx + 0.001, dh, dz1], [sx + 0.001, 0.16, dz1], [sx + 0.001, 0.16, dz0]], '#06070a', { n: [1, 0, 0], sw: 1.2, lit: false });
      const a = 70 * Math.PI / 180, W = dz1 - dz0, ox = sx + Math.sin(a) * W, oz = dz1 - Math.cos(a) * W;
      s += K.face(C, [[ox, dh, oz], [sx + 0.01, dh, dz1], [sx + 0.01, 0.16, dz1], [ox, 0.16, oz]], '#5a5e66', { sw: 1.6, two: true, grime: 0.3 });
      s += K.glow(C.P([sx, 0.6, (dz0 + dz1) / 2])[0], C.P([sx, 0.3, (dz0 + dz1) / 2])[1], 26, 10, '#7affb0', 0.25);
    } else {
      s += K.face(C, [[sx + 0.012, dh, dz0], [sx + 0.012, dh, dz1], [sx + 0.012, 0.16, dz1], [sx + 0.012, 0.16, dz0]], '#5a5e66', { n: [1, 0, 0], sw: 1.6, grime: 0.35 });
      [[0.25, dh - 0.1], [0.3, 1.05]].forEach(([y0, y1]) => { s += `<path d="${K.d3(C, [[sx + 0.014, y1, dz0 + 0.08], [sx + 0.014, y1, dz1 - 0.08], [sx + 0.014, y0 + 0.1, dz1 - 0.08], [sx + 0.014, y0 + 0.1, dz0 + 0.08]])}" fill="none" stroke="#45494f" stroke-width="1.4"/>`; });
      s += K.tube(C, [sx + 0.02, 1.0, dz0 + 0.1], [sx + 0.08, 1.0, dz0 + 0.1], 0.025, '#8a8f98', { n: 8 });
      // петля-накладка и новый латунный замок с жёлтой биркой
      s += K.box(C, [sx, 1.3, dz0 - 0.12], [0.03, 0.08, 0.2], { c: '#8a8f98', sw: 1 });
      s += K.box(C, [sx + 0.02, 1.13, dz0 - 0.11], [0.05, 0.13, 0.1], { c: { front: '#c9a24a', side: '#a8822e', top: '#d8b25a' }, sw: 1 });
      const sh = C.P([sx + 0.05, 1.3, dz0 - 0.06]), shr = C.px([sx, 1.3, dz0], 0.035);
      s += `<path d="M${(sh[0] - shr).toFixed(1)} ${(sh[1] + shr * 0.5).toFixed(1)} a${shr.toFixed(1)} ${shr.toFixed(1)} 0 0 1 ${(shr * 2).toFixed(1)} 0" stroke="#c9cdd2" stroke-width="1.6" fill="none"/>`;
      s += K.face(C, [[sx + 0.06, 1.12, dz0 - 0.08], [sx + 0.06, 1.12, dz0 - 0.01], [sx + 0.07, 0.98, dz0 + 0.02], [sx + 0.07, 0.98, dz0 - 0.07]], '#f2c522', { sw: 0.8, two: true });
    }
    // трафарет «ПРОЁМ 1900 мм» по косяку, снизу вверх
    s += K.label(C, [[sx + 0.002, 0.45, dz0 - 0.07], [sx + 0.002, 1.55, dz0 - 0.07], [sx + 0.002, 0.45, dz0 - 0.17]], 'ПРОЁМ 1900 мм', { color: '#e9e6dc', size: 0.8, font: 'Oswald, sans-serif', pad: 0.02 });
    // лампа над дверью (не горит) и кабель
    s += K.box(C, [sx, 2.18, (dz0 + dz1) / 2 - 0.1], [0.12, 0.1, 0.2], { c: '#2a2c32', sw: 1 });
    return s;
  }

  // цветы у столба: букет в бумаге, банка колы, фото в рамке с траурной лентой
  function memorial(C, x, z) {
    let s = K.floorShadow(C, x - 0.45, z - 0.25, x + 0.45, z + 0.3, 0.5, 0.012);
    // букет: конус обёртки лёжа, головки хризантем
    s += K.tube(C, [x - 0.3, 0.06, z], [x + 0.12, 0.1, z - 0.04], 0.03, '#2f6a3a', { n: 6, r2: 0.12, capFill: '#f2efe6' });
    const fl = [[0.1, 0.16, -0.08, '#f2f0ea'], [0.18, 0.2, 0.02, '#f6f2e6'], [0.06, 0.24, 0.04, '#e8e2f0'], [0.2, 0.1, -0.1, '#f2c8d4'], [0.14, 0.27, -0.04, '#fff6d6']];
    fl.forEach(([dx, dy, dz, c]) => { s += dot(C, [x + dx, dy, z + dz], 0.06, c, ' stroke="#222" stroke-width=".8"') + dot(C, [x + dx, dy, z + dz - 0.01], 0.018, '#e8a23a'); });
    // банка колы
    s += K.cyl(C, [x + 0.34, 0.01, z - 0.12], 0.033, 0.12, '#c8302a', { n: 10 });
    // фото в рамке, прислонено к столбу
    const ph = [[x - 0.25, 0.34, z + 0.18], [x + 0.05, 0.34, z + 0.2], [x - 0.27, 0.02, z + 0.08]];
    s += K.face(C, [ph[0], ph[1], [ph[1][0] - 0.02, 0.02, ph[1][2] - 0.1], ph[2]], '#2a2018', { sw: 1.2, two: true });
    s += K.onPlane(C, [[ph[0][0] + 0.03, 0.31, ph[0][2] - 0.01], [ph[1][0] - 0.03, 0.31, ph[1][2] - 0.01], [ph[2][0] + 0.03, 0.05, ph[2][2] + 0.01]], `<svg viewBox="0 0 30 38"><rect width="30" height="38" fill="#9ab0c8"/><circle cx="15" cy="14" r="6" fill="#d4a682"/><path d="M8 11 Q15 3 22 11" fill="#3a2414"/><path d="M4 38 Q15 22 26 38Z" fill="#14141a"/><path d="M12 24 L15 30 L18 24" fill="#f2efe6"/><path d="M0 0 L30 38" stroke="#0e0f18" stroke-width="4"/></svg>`);
    return s;
  }

  Art.tCrossingScene = crossing;
})();

/* ============================================================
   ГАРАЖ БАШНИ РЮТО, бокс 1. Смотрим на красный «Тайфун GT» сзади, под лампой.
   Слева — колонна со щитом ключей, ряд чёрных машин и полка с лупой; справа — тележка и Кумагаи.
   ============================================================ */
(function () {
  const K = window.Kit, { INK } = K;
  const svgWrap = (inner, defs) => `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
  const hotOf = (cam, pts, pad) => {
    const P = pts.map(cam.P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), q = pad || 6;
    const x0 = Math.max(0, Math.min(...xs) - q), x1 = Math.min(960, Math.max(...xs) + q), y0 = Math.max(0, Math.min(...ys) - q), y1 = Math.min(540, Math.max(...ys) + q);
    return { x: +(x0 / 9.6).toFixed(1), y: +(y0 / 5.4).toFixed(1), w: +((x1 - x0) / 9.6).toFixed(1), h: +((y1 - y0) / 5.4).toFixed(1) };
  };
  const bp = (p, s) => { const [x, y, z] = p, [w, h, d] = s; return [[x, y, z], [x + w, y, z], [x, y + h, z], [x + w, y + h, z], [x, y, z + d], [x + w, y, z + d], [x, y + h, z + d], [x + w, y + h, z + d]]; };
  const cutout = art => art.replace(/<rect[^>]*fill="url\(#g-ht\)"[^>]*\/>/g, '');

  const cam = K.camera({ eye: [0.5, 1.7, -4.4], yaw: -4, pitch: 5, f: 600, light: [-0.25, 0.9, -0.35] });
  const CEIL = 3.1, BACK = 10;
  const car = { x: -1.0, z: 2.7, len: 4.45, th: -26 };
  const FR = frame(car.x, car.z, car.len, car.th);
  const pilL = [-3.05, 0.2], pilR = [4.1, -0.6];
  const keys = { x0: pilL[0] - 0.27, x1: pilL[0] + 0.27, y0: 1.25, y1: 1.85, z: pilL[1] - 0.31 };
  const bench = { p: [-2.75, 0, -1.55], s: [1.2, 0.86, 0.6] };
  const cart = { p: [1.15, 0.12, 0.35], s: [0.72, 0.82, 0.48] };
  const kum = [2.75, 0.55];

  // локальная система машины: x — поперёк (вправо от водителя), y — вверх, t — от заднего бампера к носу (м)
  // мир: поворот на th градусов вокруг центра (cx, cz); th > 0 — нос уходит вправо, th < 0 — влево
  function frame(cx, cz, len, th) {
    const a = th * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    const W = ([x, y, t]) => { const u = t - len / 2; return [cx + x * c + u * sn, y, cz - x * sn + u * c]; };
    const N = ([x, y, z]) => [x * c + z * sn, y, -x * sn + z * c];
    return { W, N, len };
  }
  // повёрнутая коробка из локальных координат
  function rbox(C, Fr, p, sz, col, o) {
    o = o || {};
    const [x, y, t] = p, [w, h, d] = sz, cc = typeof col === 'object' ? col : { top: col, front: col, side: col, back: col };
    const V = [[x, y, t], [x + w, y, t], [x + w, y + h, t], [x, y + h, t], [x, y, t + d], [x + w, y, t + d], [x + w, y + h, t + d], [x, y + h, t + d]].map(Fr.W);
    const F = [[[0, 1, 2, 3], [0, 0, -1], cc.back || cc.front], [[5, 4, 7, 6], [0, 0, 1], cc.front], [[4, 0, 3, 7], [-1, 0, 0], cc.side], [[1, 5, 6, 2], [1, 0, 0], cc.side], [[3, 2, 6, 7], [0, 1, 0], cc.top], [[4, 5, 1, 0], [0, -1, 0], cc.side]];
    return K.mesh(C, F.map(([ix, n, c]) => ({ pts: ix.map(i => V[i]), n: Fr.N(n), c, sw: o.sw != null ? o.sw : 1 })));
  }
  // кузов: сечения поперёк машины; у носа — смятие, левый угол вдавлен сильнее
  function sections(len, crush) {
    // [доля длины, полуширина, линия окон, крыша, полуширина крыши]
    const P = [[0, 0.88, 0.78, 0.8, 0.8], [0.025, 0.95, 0.84, 0.86, 0.87], [0.15, 0.98, 0.86, 0.88, 0.86], [0.3, 0.98, 0.86, 0.9, 0.8],
      [0.46, 0.98, 0.84, 1.2, 0.66], [0.6, 0.98, 0.83, 1.22, 0.64], [0.7, 0.97, 0.82, 1.15, 0.66], [0.8, 0.96, 0.8, 0.85, 0.86], [0.92, 0.93, 0.74, 0.76, 0.88], [1, 0.84, 0.6, 0.62, 0.78]];
    return P.map(([f, hw, belt, roof, rw]) => {
      let t = f * len, dL = 0, dR = 0, iL = 0, iR = 0;
      if (crush && f > 0.78) { const c = (f - 0.78) / 0.22; t -= c * 0.55; dL = c * 0.18; dR = c * 0.07; iL = c * 0.14; iR = c * 0.03; }
      if (crush && f > 0.62 && f <= 0.78) roof -= 0.05;
      const L = -hw + iL, R = hw - iR;
      return [[L, 0.2, t], [L - 0.02, 0.55 - dL, t], [L + 0.02, belt - dL, t], [-rw + iL * 0.5, roof - dL * 0.6, t], [rw - iR * 0.5, roof - dR * 0.6, t], [R - 0.02, belt - dR, t], [R + 0.02, 0.55 - dR, t], [R, 0.2, t]];
    });
  }
  function carDraw(C, Fr, o) {
    o = o || {};
    const red = o.color || '#b8180e', glass = '#141c2c', len = Fr.len;
    const S = sections(len, o.crush), SW = S.map(sec => sec.map(Fr.W));
    const isGlass = (i, j) => (j === 2 || j === 4) ? (i >= 3 && i <= 6) : j === 3 ? (i === 3 || i === 6) : false;
    const F = [];
    for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < S[0].length - 1; j++) {
      const ql = [S[i][j], S[i][j + 1], S[i + 1][j + 1], S[i + 1][j]], q = ql.map(Fr.W);
      const cl = ql.reduce((a, p) => K.add(a, K.mul(p, 0.25)), [0, 0, 0]);
      let n = K.norm(K.cross(K.sub(ql[1], ql[0]), K.sub(ql[3], ql[0])));
      if (K.dot(n, K.sub(cl, [0, 0.55, cl[2]])) < 0) n = K.mul(n, -1);
      const gl = isGlass(i, j);
      F.push({ pts: q, n: Fr.N(n), c: gl ? glass : (j === 0 || j === 6 ? K.tone(red, -0.15) : red), sw: gl || j === 1 || j === 5 ? 0.9 : 0, lit: gl ? false : undefined });
    }
    F.push({ pts: SW[0], n: Fr.N([0, 0, -1]), c: K.tone(red, -0.04), sw: 1.6 });
    F.push({ pts: SW[SW.length - 1], n: Fr.N([0, 0, 1]), c: K.tone(red, -0.25), sw: 1.6 });
    // тень и колёса
    const corners = [[-1.1, 0.003, -0.15], [1.1, 0.003, -0.15], [1.1, 0.003, len + 0.1], [-1.1, 0.003, len + 0.1]].map(Fr.W);
    let s = `<path d="${K.d3(C, corners)}" fill="#000" opacity=".7" filter="url(#k-blur)"/>`;
    const wz = [len * 0.17, len * 0.8 - (o.crush ? 0.25 : 0)];
    const wheels = [];
    wz.forEach(t => [-1, 1].forEach(sd => { const a = Fr.W([sd * 0.97, 0.32, t]), b = Fr.W([sd * 0.72, 0.32, t]); wheels.push({ d: C.depth(a), s: K.tube(C, a, b, 0.33, '#111114', { n: 18, capFill: '#2a2c32', sw: 1.2 }) + rim(C, Fr, sd * 0.975, t) }); }));
    wheels.sort((a, b) => b.d - a.d).forEach(w => { s += w.s; });
    s += K.mesh(C, F, { sw: 1 });
    s += K.hull(C, SW.flat(), 2.2);
    return { s, S, SW };
  }
  // диск колеса: спицы-звезда на внешней стороне
  function rim(C, Fr, x, t) {
    let s = '';
    const c = Fr.W([x, 0.32, t]);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; s += `<path d="${K.line3(C, c, Fr.W([x, 0.32 + Math.sin(a) * 0.2, t + Math.cos(a) * 0.2]))}" stroke="#9aa0a8" stroke-width="2"/>`; }
    return s;
  }
  Art.HOT.garage = (() => {
    const C = cam, W = FR.W;
    const box = []; [-1, 1].forEach(x => [0, car.len].forEach(t => [0, 1.2].forEach(y => box.push(W([x, y, t])))));
    return {
      wreck: hotOf(C, box, 2),
      kumagai: hotOf(C, [[kum[0] - 0.35, 0, kum[1]], [kum[0] + 0.35, 1.95, kum[1]]], 4),
      frames: hotOf(C, bp([cart.p[0] + 0.08, cart.p[1] + cart.s[1], cart.p[2] + 0.02], [0.52, 0.32, 0.3]), 8),
      height: hotOf(C, bp([bench.p[0] + 0.1, bench.s[1], bench.p[2] + 0.06], [1.05, 0.2, 0.5]), 8),
      album: hotOf(C, [W([0.12, 0.88, 0.4]), W([0.6, 0.92, 0.74]), W([0.12, 0.92, 0.74]), W([0.6, 0.88, 0.4])], 12),
      keys: hotOf(C, [[keys.x0, keys.y0, keys.z], [keys.x1, keys.y1, keys.z]], 6)
    };
  })();

  (Art.CAM = Art.CAM || {}).garage = cam;
  function garage(sol) {
    sol = sol || {};
    const C = cam;
    let s = '';
    // ---------- потолок, балки, трубы ----------
    s += K.face(C, [[-14, CEIL, -8], [14, CEIL, -8], [14, CEIL, BACK], [-14, CEIL, BACK]], '#26282e', { n: [0, -1, 0], sw: 0, lit: false });
    for (let z = -6; z < BACK; z += 3.2) s += K.box(C, [-14, CEIL - 0.42, z], [28, 0.42, 0.4], { c: { bottom: '#33363c', front: '#3c3f46', back: '#3c3f46' }, sw: 1.2 });
    [[-1.8, 2.82, '#5a5e68'], [-1.4, 2.86, '#8a3a2a']].forEach(([x, y, c]) => { s += K.tube(C, [x, y, -8], [x, y, BACK], 0.06, c, { n: 10, sw: 1 }); });
    // ---------- задняя стена ----------
    s += K.face(C, [[-14, 0, BACK], [14, 0, BACK], [14, CEIL, BACK], [-14, CEIL, BACK]], '#4a4d54', { n: [0, 0, -1], sw: 1.4, tex: 'k-concrete', texScale: [9, 2] });
    s += `<path d="${K.d3(C, [[-14, 0, BACK - 0.01], [14, 0, BACK - 0.01], [14, CEIL, BACK - 0.01], [-14, CEIL, BACK - 0.01]])}" fill="#000" filter="url(#k-grime)" opacity=".25"/>`;
    for (let i = 0; i < 28; i++) { const x = -14 + i; s += K.face(C, [[x, 0.25, BACK - 0.02], [x + 0.5, 0.25, BACK - 0.02], [x + 0.75, 0.55, BACK - 0.02], [x + 0.25, 0.55, BACK - 0.02]], '#1a1a1a', { n: [0, 0, -1], sw: 0, lit: false }); }
    s += K.face(C, [[-14, 0.25, BACK - 0.015], [14, 0.25, BACK - 0.015], [14, 0.55, BACK - 0.015], [-14, 0.55, BACK - 0.015]], '#e8c22a', { n: [0, 0, -1], sw: 0, lit: false, op: 0.55 });
    s += K.label(C, [[4.4, 2.55, BACK - 0.02], [6.4, 2.55, BACK - 0.02], [4.4, 1.55, BACK - 0.02]], 'B1', { color: '#2a2c32', size: 0.9, font: 'Oswald, sans-serif', weight: 700 });
    // ---------- пол: бетон, разметка мест, номера ----------
    s += K.face(C, [[-14, 0, -8], [14, 0, -8], [14, 0, BACK], [-14, 0, BACK]], '#55585e', { n: [0, 1, 0], sw: 0 });
    s += `<path d="${K.d3(C, [[-14, 0.001, -8], [14, 0.001, -8], [14, 0.001, BACK], [-14, 0.001, BACK]])}" fill="#000" filter="url(#k-grime)" opacity=".3"/>`;
    [-6.15, -2.05, 1.95].forEach(x => { s += K.face(C, [[x - 0.06, 0.002, 0.6], [x + 0.06, 0.002, 0.6], [x + 0.06, 0.002, BACK - 0.6], [x - 0.06, 0.002, BACK - 0.6]], '#d8d6ce', { n: [0, 1, 0], sw: 0, op: 0.7 }); });
    // ---------- чёрные машины охраны в ряд ----------
    [[-7.9, 4.6], [-4.1, 4.3], [3.95, 5.4]].forEach(([x, z]) => { s += carDraw(C, frame(x, z, 4.6, 0), { color: '#16171c' }).s; });
    // ---------- колонны: правая дальняя, левая со щитом ключей ----------
    const pillar = (x, z) => {
      let o = K.floorShadow(C, x - 0.5, z - 0.3, x + 0.6, z + 0.8, 0.45);
      o += K.box(C, [x - 0.3, 0, z - 0.3], [0.6, CEIL, 0.6], { c: '#8a8d94', sw: 1.6, tex: { front: 'k-concrete', left: 'k-concrete', right: 'k-concrete' }, ao: 'down', grime: 0.2 });
      for (let i = 0; i < 5; i++) o += K.face(C, [[x - 0.3 + i * 0.12, 0.3, z - 0.302], [x - 0.24 + i * 0.12, 0.3, z - 0.302], [x - 0.3 + i * 0.12 + 0.12, 0.62, z - 0.302], [x - 0.36 + i * 0.12 + 0.12, 0.62, z - 0.302]].map(p => [Math.max(x - 0.3, Math.min(x + 0.3, p[0])), p[1], p[2]]), '#1a1a1a', { n: [0, 0, -1], sw: 0 });
      o += K.face(C, [[x - 0.3, 0.62, z - 0.301], [x + 0.3, 0.62, z - 0.301], [x + 0.3, 0.3, z - 0.301], [x - 0.3, 0.3, z - 0.301]], '#e8c22a', { n: [0, 0, -1], sw: 0, op: 0.6 });
      o += K.label(C, [[x - 0.22, 2.75, z - 0.305], [x + 0.22, 2.75, z - 0.305], [x - 0.22, 2.35, z - 0.305]], 'B1', { color: '#2a2c32', size: 0.9, font: 'Oswald, sans-serif', weight: 700 });
      return o;
    };
    s += pillar(pilR[0], pilR[1]);
    // ---------- свет над красной машиной ----------
    const lampZ = car.z;
    s += K.box(C, [car.x - 0.7, CEIL - 0.48, lampZ - 0.12], [1.4, 0.07, 0.24], { c: { bottom: '#f6f8ff', front: '#c9ccd6', side: '#c9ccd6' }, sw: 1.2, amb: 0.4 });
    [-4.6, 3.6].forEach((x, i) => { s += K.box(C, [x - 0.7, CEIL - 0.48, 1.2], [1.4, 0.07, 0.24], { c: { bottom: '#d8dce8', front: '#a9acb6', side: '#a9acb6' }, sw: 1.2 }); const G = C.P([x, CEIL - 0.5, 1.32]), F = C.P([x, 0, 1.32]); s += (i ? Live.FX.buzz : Live.FX.flicker)(K.glow(G[0], G[1], 70, 14, '#eef4ff', 0.7) + K.glow(F[0], F[1], 160, 36, '#eef4ff', 0.12), i ? 6 : 0.1); });
    // ---------- красный «Тайфун GT» ----------
    s += `<path d="${K.d3(C, [[car.x - 2.2, 0.002, car.z - 2.6], [car.x + 2.2, 0.002, car.z - 2.6], [car.x + 2.2, 0.002, car.z + 2.4], [car.x - 2.2, 0.002, car.z + 2.4]])}" fill="#f6f8ff" opacity=".1" filter="url(#k-blur2)"/>`;
    const T = carDraw(C, FR, { crush: true });
    s += T.s + typhoonDetails(C, FR, T.S, sol);
    s += Live.FX.flicker(K.cone(C, [car.x, CEIL - 0.5, lampZ], 0.6, 0.0, 2.4, '#f6f8ff', 0.16), 0.12, 0.5);
    s += Live.FX.slot('spec');
    // ---------- левая колонна со щитом ключей ----------
    s += pillar(pilL[0], pilL[1]);
    s += keyBoard(C);
    // ---------- полка с распечаткой кадра, линейкой и лупой ----------
    s += benchArt(C);
    // ---------- тележка с инструментами и планшетом ----------
    s += cartArt(C, sol);
    // ---------- Кумагаи ----------
    s += Live.FX.slot('kumagai');
    s += `<rect width="960" height="540" fill="url(#g-vig)"/>`;
    return svgWrap(s, `<radialGradient id="g-vig" cx="46%" cy="52%" r="72%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".66"/></radialGradient>`);
  }

  // задний торец: фонари-полоса, номер, надпись, выхлоп, спойлер; на крышке багажника — альбом; лобовое в трещинах
  function typhoonDetails(C, Fr, S, sol) {
    const W = Fr.W, t0 = -0.004, Y = (a, b, k) => a + (b - a) * k;
    const q4 = (x0, y0, x1, y1, t) => [[x0, y1, t], [x1, y1, t], [x1, y0, t], [x0, y0, t]].map(W);
    const nB = Fr.N([0, 0, -1]);
    let s = '';
    s += K.face(C, q4(-0.86, 0.66, 0.86, 0.75, t0), '#4a0604', { n: nB, sw: 1.2, lit: false });
    s += K.face(C, q4(-0.82, 0.685, -0.3, 0.725, t0 - 0.002), '#ff4a3a', { n: nB, sw: 0, lit: false });
    s += K.face(C, q4(0.3, 0.685, 0.82, 0.725, t0 - 0.002), '#ff4a3a', { n: nB, sw: 0, lit: false });
    const TL = C.P(W([0, 0.7, 0]));
    s += K.glow(TL[0], TL[1], C.px(W([0, 0.7, 0]), 1.1), C.px(W([0, 0.7, 0]), 0.16), '#ff3a2a', 0.25);
    const lq = (x0, y0, x1, y1, t) => [[x0, y1, t], [x1, y1, t], [x0, y0, t]].map(W);
    s += K.label(C, lq(0.22, 0.56, 0.8, 0.625, t0 - 0.003), 'TYPHOON GT', { color: '#f2c522', size: 0.8, font: 'Oswald, sans-serif', ls: 1.5 });
    s += K.plate(C, q4(-0.26, 0.41, 0.26, 0.55, t0 - 0.006), 'ТЭЦ 18-09', { bg: '#f2f0ea', size: 0.7, sw: 1.2, font: 'Oswald, sans-serif', n: nB });
    s += K.face(C, q4(-0.9, 0.2, 0.9, 0.36, t0 - 0.004), '#1a1a1e', { n: nB, sw: 1.2 });
    [-0.58, -0.36].forEach(dx => { s += K.tube(C, W([dx, 0.27, 0.05]), W([dx, 0.27, -0.06]), 0.06, '#8a8f98', { n: 12, capFill: '#1a1a1e', sw: 1 }); });
    // спойлер на стойках
    [-0.62, 0.56].forEach(dx => { s += rbox(C, Fr, [dx, 0.86, 0.1], [0.06, 0.12, 0.1], '#1a1a1e'); });
    s += rbox(C, Fr, [-0.92, 0.98, 0.04], [1.84, 0.04, 0.26], { top: '#a8160e', front: '#6a0e0a', side: '#6a0e0a', back: '#7a100c' }, { sw: 1.4 });
    // трещины на заднем и лобовом стекле
    const crack = (A, B, D, E, ctr, rays) => { const c = [Y(Y(A[0], B[0], ctr[0]), Y(D[0], E[0], ctr[0]), ctr[1]), Y(Y(A[1], B[1], ctr[0]), Y(D[1], E[1], ctr[0]), ctr[1]) + 0.004, Y(Y(A[2], B[2], ctr[0]), Y(D[2], E[2], ctr[0]), ctr[1])];
      return rays.map(([u, v]) => { const q = [Y(Y(A[0], B[0], u), Y(D[0], E[0], u), v), Y(Y(A[1], B[1], u), Y(D[1], E[1], u), v) + 0.004, Y(Y(A[2], B[2], u), Y(D[2], E[2], u), v)]; return `<path d="${K.line3(C, W(c), W(q))}" stroke="#d8e6f4" stroke-width=".9" opacity=".6"/>`; }).join(''); };
    s += crack(S[3][3], S[3][4], S[4][3], S[4][4], [0.35, 0.5], [[0.05, 0.1], [0.8, 0.2], [0.6, 0.95], [0.05, 0.8], [0.3, 0.98]]);
    s += crack(S[6][3], S[6][4], S[7][3], S[7][4], [0.3, 0.6], [[0, 0.1], [0.5, 0], [1, 0.4], [0.9, 1], [0.1, 1], [0, 0.6], [0.6, 0.7]]);
    // альбом выпускника брошен на крышку багажника
    s += rbox(C, Fr, [0.12, 0.885, 0.4], [0.48, 0.035, 0.34], { top: '#1d3a6a', front: '#14284a', side: '#14284a' }, { sw: 1.2 });
    s += K.label(C, lq(0.18, 0.92 + 0.001, 0.56, 0.92 + 0.001, 0).map((p, i) => i < 2 ? W([[0.18, 0.921, 0.7], [0.56, 0.921, 0.7]][i]) : W([0.18, 0.921, 0.45])), 'СЭЙРЁ', { color: '#c9a24a', size: 0.55, font: 'Oswald, sans-serif' });
    // карта памяти на крышке, когда Кумагаи её отдал
    if (sol.kumagai) s += rbox(C, Fr, [-0.4, 0.885, 0.6], [0.06, 0.01, 0.05], '#2a6ac8', { sw: 0.8 });
    return s;
  }
  function keyBoard(C) {
    const { x0, x1, y0, y1, z } = keys;
    let s = K.box(C, [x0 - 0.03, y0 - 0.03, z - 0.04], [x1 - x0 + 0.06, y1 - y0 + 0.06, 0.04], { c: '#5a4a3a', sw: 1.4 });
    s += K.face(C, [[x0, y1, z - 0.042], [x1, y1, z - 0.042], [x1, y0, z - 0.042], [x0, y0, z - 0.042]], '#7a6448', { n: [0, 0, -1], sw: 0.8, tex: 'k-wood' });
    for (let i = 0; i < 13; i++) {
      const col = i % 5, row = Math.floor(i / 5), x = x0 + 0.07 + col * 0.1, y = y1 - 0.07 - row * 0.19, zz = z - 0.045;
      s += K.tube(C, [x, y, zz], [x, y + 0.012, zz - 0.04], 0.006, '#c9cdd2', { n: 6, caps: false, outline: false });
      s += `<path d="${K.line3(C, [x, y - 0.005, zz - 0.035], [x, y - 0.06, zz - 0.035])}" stroke="#aab0b8" stroke-width="1.4"/>`;
      s += K.box(C, [x - 0.022, y - 0.12, zz - 0.045], [0.044, 0.06, 0.012], { c: i === 12 ? '#c8302a' : '#111216', sw: 0.8 });
    }
    s += K.plate(C, [[x0 + 0.02, y0 - 0.06, z - 0.045], [x1 - 0.02, y0 - 0.06, z - 0.045], [x1 - 0.02, y0 - 0.14, z - 0.045], [x0 + 0.02, y0 - 0.14, z - 0.045]], 'КЛЮЧИ · БОКС 1', { bg: '#e9e6dc', size: 0.7, sw: 0.8, font: 'Oswald, sans-serif' });
    return s;
  }
  function benchArt(C) {
    const B = bench, y = B.s[1];
    let s = K.floorShadow(C, B.p[0] - 0.1, B.p[2] - 0.1, B.p[0] + B.s[0] + 0.2, B.p[2] + B.s[2] + 0.2, 0.5);
    [[0.04, 0.04], [B.s[0] - 0.08, 0.04], [0.04, B.s[2] - 0.08], [B.s[0] - 0.08, B.s[2] - 0.08]].forEach(([dx, dz]) => { s += K.box(C, [B.p[0] + dx, 0, B.p[2] + dz], [0.04, y - 0.04, 0.04], { c: '#5a5e66', sw: 0.8 }); });
    s += K.box(C, [B.p[0] + 0.04, 0.22, B.p[2] + 0.04], [B.s[0] - 0.08, 0.025, B.s[2] - 0.08], { c: '#6a6e76', sw: 0.8 });
    s += K.box(C, [B.p[0], y - 0.04, B.p[2]], [B.s[0], 0.04, B.s[2]], { c: { top: '#9a9ea6', front: '#6a6e76', side: '#6a6e76' }, sw: 1.4, tex: { top: 'k-metal' } });
    // распечатка кадра Е
    const pz = B.p[2] + 0.12, px0 = B.p[0] + 0.12;
    s += K.onPlane(C, [[px0, y + 0.002, pz + 0.3], [px0 + 0.42, y + 0.002, pz + 0.34], [px0 + 0.02, y + 0.002, pz]], `<svg viewBox="0 0 84 60"><rect width="84" height="60" fill="#f2f0ea"/><rect x="3" y="3" width="78" height="50" fill="#1a2030"/><rect x="40" y="10" width="16" height="38" fill="#2a3a50" stroke="#5a6a80"/><path d="M47 18 q3 -3 6 0 v22 h-6Z" fill="#9adfb8" opacity=".9"/><circle cx="46" cy="30" r="2" fill="#ff3a2a"/><text x="5" y="58" font-family="Oswald, sans-serif" font-size="5" fill="#333">КАДР Е · 23:51:02</text></svg>`);
    // линейка
    s += K.box(C, [px0 + 0.06, y, pz - 0.04], [0.55, 0.006, 0.05], { c: { top: '#e8c24a', front: '#a8822e', side: '#a8822e' }, sw: 0.8 });
    for (let i = 0; i < 11; i++) s += `<path d="${K.line3(C, [px0 + 0.08 + i * 0.05, y + 0.007, pz - 0.035], [px0 + 0.08 + i * 0.05, y + 0.007, pz - 0.02])}" stroke="#333" stroke-width=".8"/>`;
    // лупа
    const lc = [B.p[0] + 0.92, y + 0.02, B.p[2] + 0.36];
    const ring = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ring.push([lc[0] + Math.cos(a) * 0.08, lc[1], lc[2] + Math.sin(a) * 0.08]); }
    s += `<path d="${K.d3(C, ring)}" fill="#9fd7ff" fill-opacity=".45" stroke="${INK}" stroke-width="2.2"/>`;
    s += K.tube(C, [lc[0] + 0.06, lc[1], lc[2] - 0.06], [lc[0] + 0.2, lc[1], lc[2] - 0.2], 0.018, '#3a2a1a', { n: 8, sw: 1 });
    return s;
  }
  function cartArt(C, sol) {
    const P = cart.p, S = cart.s;
    let s = K.floorShadow(C, P[0] - 0.1, P[2] - 0.1, P[0] + S[0] + 0.2, P[2] + S[2] + 0.2, 0.55);
    [[0.08, 0.08], [S[0] - 0.08, 0.08], [0.08, S[2] - 0.08], [S[0] - 0.08, S[2] - 0.08]].forEach(([dx, dz]) => { s += K.tube(C, [P[0] + dx - 0.03, 0.06, P[2] + dz], [P[0] + dx + 0.03, 0.06, P[2] + dz], 0.06, '#111', { n: 10, sw: 0.8 }); });
    s += K.box(C, P, S, { c: { front: '#c8302a', side: '#a82820', top: '#3a3a3e' }, sw: 1.8, ao: 'down' });
    for (let i = 0; i < 3; i++) {
      const y0 = P[1] + 0.08 + i * 0.24, z = P[2] - 0.003;
      s += `<path d="${K.line3(C, [P[0] + 0.02, y0 + 0.22, z], [P[0] + S[0] - 0.02, y0 + 0.22, z])}" stroke="#7a1410" stroke-width="1.4"/>`;
      s += K.box(C, [P[0] + S[0] / 2 - 0.12, y0 + 0.12, z - 0.03], [0.24, 0.025, 0.03], { c: '#d8dde4', sw: 0.8 });
    }
    // планшет на подставке с кадром камеры
    const ty = P[1] + S[1], tz = P[2] + 0.12;
    s += K.box(C, [P[0] + 0.12, ty, tz + 0.18], [0.46, 0.02, 0.08], { c: '#1a1a1e', sw: 1 });
    const q = [[P[0] + 0.1, ty + 0.3, tz + 0.24], [P[0] + 0.6, ty + 0.3, tz + 0.24], [P[0] + 0.6, ty + 0.02, tz + 0.12], [P[0] + 0.1, ty + 0.02, tz + 0.12]];
    s += K.face(C, q, '#1a1a1e', { sw: 1.6, two: true });
    s += K.onPlane(C, [K.add(q[0], [0.03, -0.02, -0.01]), K.add(q[1], [-0.03, -0.02, -0.01]), K.add(q[3], [0.03, 0.02, 0.01])], `<svg viewBox="0 0 100 56"><rect width="100" height="56" fill="#1a2438"/><rect x="58" y="10" width="20" height="40" fill="#2a3a50" stroke="#6a7a90"/><path d="M0 46 L100 40" stroke="#4a5a70" stroke-width="2"/><path d="M6 36 Q20 28 34 34" stroke="#9fd7ff" stroke-width="2" fill="none"/><text x="4" y="10" font-family="Oswald, sans-serif" font-size="7" fill="#9fd7ff">REAR CAM</text>${sol.kumagai ? '<text x="4" y="20" font-family="Oswald, sans-serif" font-size="6" fill="#f2c522">КАРТА ВСТАВЛЕНА</text>' : ''}</svg>`);
    // ключи и тряпка
    s += K.box(C, [P[0] + 0.5, ty, P[2] + 0.05], [0.14, 0.015, 0.06], { c: '#8a8f98', sw: 0.8 });
    return s;
  }

  Art.tGarage = garage;
})();
