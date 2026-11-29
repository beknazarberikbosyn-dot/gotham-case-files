/* Места дела №2, построенные в 3D через Kit: перспектива, масштаб людей и надписи согласованы.
   Каждое место экспортирует горячие точки Art.HOT[место][улика], посчитанные из проекции самих предметов. */
(function () {
  const K = window.Kit, { INK } = K;
  const svgWrap = (inner, defs) => `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
  window.Art.HOT = window.Art.HOT || {};
  // прямоугольник горячей точки в процентах по 3D-точкам предмета
  const hotOf = (cam, pts, pad) => {
    const P = pts.map(cam.P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), q = pad || 6;
    const x0 = Math.max(0, Math.min(...xs) - q), x1 = Math.min(960, Math.max(...xs) + q), y0 = Math.max(0, Math.min(...ys) - q), y1 = Math.min(540, Math.max(...ys) + q);
    return { x: +(x0 / 9.6).toFixed(1), y: +(y0 / 5.4).toFixed(1), w: +((x1 - x0) / 9.6).toFixed(1), h: +((y1 - y0) / 5.4).toFixed(1) };
  };
  const boxPts = (p, s) => { const [x, y, z] = p, [w, h, d] = s; return [[x, y, z], [x + w, y, z], [x, y + h, z], [x + w, y + h, z], [x, y, z + d], [x + w, y, z + d], [x, y + h, z + d], [x + w, y + h, z + d]]; };
  // убрать из портрета фон и полутоновую подложку, чтобы человек стоял в сцене без «рамки»
  const cutout = art => art.replace(/<rect[^>]*fill="url\(#g-ht\)"[^>]*\/>/g, '').replace(/<rect width="240" height="300"[^>]*\/>/g, '');

  /* ============================================================
     МУКАСИ-ГАЙ: подземная улица 1952 года. Смотрим вдоль прохода к воротам Б.
     Слева нечётные лавки, справа чётные. №9 — «Кагэ-Эстейт», ставня поднята; №8 — соба Тиё, открыта.
     ============================================================ */
  const AR = (() => {
    const cam = K.camera({ eye: [0.55, 1.6, -4.8], yaw: -4, pitch: 1.5, f: 610, light: [0.4, 0.8, -0.45] });
    const X0 = -2.2, X1 = 2.2, CEIL = 2.6, FAR = 12;
    const L = [[7, -3.4, -1.0], [9, -1.0, 1.4], [11, 1.4, 3.8], [13, 3.8, 6.2]];
    const R = [[6, -1.6, 1.0], [8, 1.0, 3.6], [10, 3.6, 6.2], [12, 6.2, 8.8], [14, 8.8, 11.4]];
    const sold = { 6: 1, 7: 1, 9: 1, 10: 1 };
    const map = { p: [-1.0, 1.2, FAR - 0.02], w: 1.6, h: 1.07 };
    const plan = { z: 1.38, x0: -2.4, x1: -3.9, y0: 0.98, y1: 2.0 };
    const desk = { p: [-3.55, 0, 0.55], s: [1.2, 0.76, 0.7] };
    const blot = [[-3.45, 0.765, 0.65], [-2.75, 0.765, 0.65], [-2.75, 0.765, 1.1], [-3.45, 0.765, 1.1]];
    const card = [-2.68, 0.76, 0.66];
    const menu = { z: 0.92, x0: 1.3, x1: 2.12, y0: 1.8, y1: 2.36 };
    return { cam, X0, X1, CEIL, FAR, L, R, sold, map, plan, desk, blot, card, menu };
  })();
  Art.HOT.arcade = {
    route: hotOf(AR.cam, [AR.map.p, [AR.map.p[0] + AR.map.w, AR.map.p[1] + AR.map.h, AR.FAR]]),
    stalls: hotOf(AR.cam, [[AR.plan.x0, AR.plan.y0, AR.plan.z], [AR.plan.x1, AR.plan.y1, AR.plan.z]], 8),
    blotter: hotOf(AR.cam, AR.blot, 8),
    card: hotOf(AR.cam, boxPts(AR.card, [0.24, 0.1, 0.14]), 10),
    menu: hotOf(AR.cam, [[AR.menu.x0, AR.menu.y0, AR.menu.z], [AR.menu.x1, AR.menu.y1, AR.menu.z]], 6)
  };

  (Art.CAM = Art.CAM || {}).arcade = AR.cam;
  function arcade(sol) {
    const { cam: C, X0, X1, CEIL, FAR } = AR;
    let s = '';
    const corr = [];  // предметы в проходе: рисуются от дальних к ближним
    // ---------- пол, потолок, дальняя стена ----------
    s += K.face(C, [[X0, 0, -6], [X1, 0, -6], [X1, 0, FAR], [X0, 0, FAR]], '#5e5244', { n: [0, 1, 0], sw: 0, lit: false });
    s += K.checker(C, [X0, 0.001, -6], [X1 - X0, 0, 0], [0, 0, FAR + 6], 8, 33, '#76684f', '#5a4e3e');
    s += `<g opacity=".4">${K.grid(C, [X0, 0.002, -6], [X1 - X0, 0, 0], [0, 0, FAR + 6], 8, 33, '#241a12', 1)}</g>`;
    s += `<path d="${K.d3(C, [[X0, 0.003, -6], [X1, 0.003, -6], [X1, 0.003, FAR], [X0, 0.003, FAR]])}" fill="#000" filter="url(#k-grime)" opacity=".75"/>`;
    s += K.face(C, [[X0, CEIL, -6], [X0, CEIL, FAR], [X1, CEIL, FAR], [X1, CEIL, -6]], '#3e352d', { n: [0, -1, 0], sw: 0, lit: false });
    s += K.grid(C, [X0, CEIL - 0.001, -6], [X1 - X0, 0, 0], [0, 0, FAR + 6], 4, 18, '#251e18', 1.2);
    [[-1.7, 0.08], [1.75, 0.06]].forEach(([x, r]) => { s += `<path d="${K.line3(C, [x, CEIL - r - 0.04, -6], [x, CEIL - r - 0.04, FAR])}" stroke="#2a2420" stroke-width="5"/><path d="${K.line3(C, [x - 0.02, CEIL - r - 0.02, -6], [x - 0.02, CEIL - r - 0.02, FAR])}" stroke="#6a5e52" stroke-width="1.2"/>`; });
    s += K.face(C, [[X0, 0, FAR], [X1, 0, FAR], [X1, CEIL, FAR], [X0, CEIL, FAR]], '#d0c8ae', { n: [0, 0, -1], sw: 2, lit: false });
    s += K.grid(C, [X0, 0, FAR - 0.001], [X1 - X0, 0, 0], [0, CEIL, 0], 22, 13, '#a49a80', 1);
    s += K.face(C, [[X0, 0, FAR - 0.002], [X1, 0, FAR - 0.002], [X1, 0.9, FAR - 0.002], [X0, 0.9, FAR - 0.002]], '#3d6e8a', { n: [0, 0, -1], sw: 1.4, lit: false, ao: 'down' });
    const mp = AR.map.p;
    s += K.face(C, [[mp[0] - 0.05, mp[1] - 0.05, FAR - 0.01], [mp[0] + AR.map.w + 0.05, mp[1] - 0.05, FAR - 0.01], [mp[0] + AR.map.w + 0.05, mp[1] + AR.map.h + 0.05, FAR - 0.01], [mp[0] - 0.05, mp[1] + AR.map.h + 0.05, FAR - 0.01]], '#2a2420', { n: [0, 0, -1], lit: false, sw: 1.6 });
    s += K.onPlane(C, [[mp[0], mp[1] + AR.map.h, FAR - 0.02], [mp[0] + AR.map.w, mp[1] + AR.map.h, FAR - 0.02], [mp[0], mp[1], FAR - 0.02]], metroMapSvg());
    // ворота Б
    const gx = 0.95, gw = 1.05;
    s += K.box(C, [gx - 0.08, 0, FAR - 0.12], [gw + 0.16, 2.12, 0.1], { c: '#2e3238', sw: 1.6 });
    s += K.face(C, [[gx, 0, FAR - 0.03], [gx + gw, 0, FAR - 0.03], [gx + gw, 2.0, FAR - 0.03], [gx, 2.0, FAR - 0.03]], '#07080a', { n: [0, 0, -1], lit: false, sw: 0 });
    for (let i = 1; i < 9; i++) { const x = gx + gw * i / 9; s += `<path d="${K.line3(C, [x, 0.02, FAR - 0.14], [x, 1.98, FAR - 0.14])}" stroke="#4a4f58" stroke-width="2.6"/>`; }
    [0.35, 1.6].forEach(y => { s += `<path d="${K.line3(C, [gx, y, FAR - 0.15], [gx + gw, y, FAR - 0.15])}" stroke="#4a4f58" stroke-width="3"/>`; });
    s += K.box(C, [gx + gw / 2 - 0.06, 0.92, FAR - 0.22], [0.12, 0.14, 0.05], { c: '#c9a24a', sw: 1 });
    s += K.plate(C, [[gx + gw / 2 - 0.12, 2.44, FAR - 0.02], [gx + gw / 2 + 0.12, 2.44, FAR - 0.02], [gx + gw / 2 + 0.12, 2.2, FAR - 0.02], [gx + gw / 2 - 0.12, 2.2, FAR - 0.02]], 'Б', { bg: '#e9e2cf', size: 0.8, font: 'Dela Gothic One, sans-serif' });

    // ---------- стены и лавки ----------
    const sideQuad = (sgn, x, za, zb, y0, y1) => sgn < 0 ? [[x, y0, za], [x, y0, zb], [x, y1, zb], [x, y1, za]] : [[x, y0, zb], [x, y0, za], [x, y1, za], [x, y1, zb]];
    // табличка на боковой стене: «левый верх» — ближний к центру кадра край
    const sidePlate = (sgn, x, za, zb, y0, y1, text, o) => {
      const q = sgn < 0 ? [[x, y1, za], [x, y1, zb], [x, y0, zb], [x, y0, za]] : [[x, y1, zb], [x, y1, za], [x, y0, za], [x, y0, zb]];
      return K.plate(C, q, text, Object.assign({ n: [-sgn, 0, 0] }, o));
    };
    const side = (sgn, list) => {
      const xw = sgn < 0 ? X0 : X1, depth = 2.6, xb = xw + sgn * depth;
      const zs = list[0][1];
      let o = '', boxes = '';
      list.slice().reverse().forEach(([n, z0, z1]) => {
        const open = n === 9 ? 1.7 : n === 8 ? 2.2 : 0;
        if (open) {
          o += K.face(C, [[xw, 0, z1], [xb, 0, z1], [xb, 2.2, z1], [xw, 2.2, z1]], n === 8 ? '#c9a46a' : '#6a5a42', { n: [0, 0, -1], sw: 1.4, amb: n === 8 ? 0.25 : 0, ao: 'down', two: true });
          o += K.face(C, [[xb, 0, z0], [xb, 0, z1], [xb, 2.2, z1], [xb, 2.2, z0]], n === 8 ? '#b88e58' : '#4e4232', { n: [-sgn, 0, 0], sw: 1.4, two: true, amb: n === 8 ? 0.2 : 0 });
          o += K.face(C, [[xw, 0, z0], [xb, 0, z0], [xb, 0, z1], [xw, 0, z1]], n === 8 ? '#7a5a3e' : '#3a3026', { n: [0, 1, 0], sw: 0, two: true });
          o += K.face(C, [[xw, 2.2, z0], [xb, 2.2, z0], [xb, 2.2, z1], [xw, 2.2, z1]], '#2a221a', { n: [0, -1, 0], sw: 0, two: true });
          if (n === 9) o += shop9Inside();
          if (n === 8) o += shop8Inside(xw, xb, z0, z1, corr);
        }
        if (open < 2.2) {
          o += K.face(C, sideQuad(sgn, xw, z0, z1, open, 2.2), '#8a9096', { n: [-sgn, 0, 0], sw: 1.6, tex: 'k-shutter', texScale: [1, (2.2 - open) / 0.6], ao: 'down', grime: 0.45 });
          o += `<path d="${K.line3(C, [xw - sgn * 0.01, open + 0.03, z0 + 0.05], [xw - sgn * 0.01, open + 0.03, z1 - 0.05])}" stroke="#2a2e34" stroke-width="3"/>`;
          if (AR.sold[n]) { const zc = (z0 + z1) / 2, ty = Math.max(open + 0.12, 1.0); o += sidePlate(sgn, xw - sgn * 0.012, zc - 0.45, zc + 0.45, ty, ty + 0.3, ['ПРОДАНО', 'КАГЭ-ЭСТЕЙТ'], { bg: '#f2c522', size: 0.72, sw: 1.2, color: '#141414', weight: 600 }); }
        }
        boxes += K.box(C, [sgn < 0 ? xw : xw - 0.16, 2.2, z0], [0.16, 0.2, z1 - z0], { c: '#5a5e64', sw: 1.4 });
        // выступающие в проход вещи — в общую очередь по глубине
        corr.push({ z: z1, s: K.box(C, [sgn < 0 ? xw : xw - 0.12, 0, z1 - 0.12], [0.12, 2.22, 0.24], { c: '#cfc6aa', sw: 1.4, ao: 'down' }) });
        const px = xw - sgn * 0.12, pz = z0 + 0.13;
        const pq = sgn < 0 ? [[px, 2.5, pz], [px + 0.34, 2.5, pz], [px + 0.34, 2.33, pz], [px, 2.33, pz]] : [[px - 0.34, 2.5, pz], [px, 2.5, pz], [px, 2.33, pz], [px - 0.34, 2.33, pz]];
        corr.push({ z: pz, s: `<path d="${K.line3(C, [px, CEIL, pz], [px, 2.5, pz])}" stroke="#2a2a2a" stroke-width="1.5"/>` + K.plate(C, pq, `№${n}`, { bg: '#e9dcb0', size: 0.7, sw: 1.2, n: [0, 0, -1] }) });
      });
      // стена — после интерьеров: она ближе и закрывает то, что не видно в проёмах
      o += K.face(C, sideQuad(sgn, xw, -6, FAR, 2.22, CEIL), '#cfc6aa', { n: [-sgn, 0, 0], sw: 1.4 });
      o += K.grid(C, [xw - sgn * 0.002, 2.22, -6], [0, 0, FAR + 6], [0, CEIL - 2.22, 0], 50, 3, '#a89e84', 0.8);
      o += K.face(C, sideQuad(sgn, xw, -6, zs, 0, 2.22), '#cfc6aa', { n: [-sgn, 0, 0], sw: 1.4, ao: 'down', grime: 0.5 });
      o += K.grid(C, [xw - sgn * 0.002, 0.9, -6], [0, 0, zs + 6], [0, 1.32, 0], 28, 6, '#a89e84', 0.8);
      o += K.face(C, sideQuad(sgn, xw - sgn * 0.003, -6, zs, 0, 0.9), '#3d6e8a', { n: [-sgn, 0, 0], sw: 1, ao: 'down' });
      const ze = list[list.length - 1][2];
      if (ze < FAR) {
        o += K.face(C, sideQuad(sgn, xw, ze, FAR, 0, 2.22), '#cfc6aa', { n: [-sgn, 0, 0], sw: 1.4, ao: 'down', grime: 0.5 });
        o += K.grid(C, [xw - sgn * 0.002, 0.9, ze], [0, 0, FAR - ze], [0, 1.32, 0], Math.round((FAR - ze) * 4), 6, '#a89e84', 0.8);
        o += K.face(C, sideQuad(sgn, xw - sgn * 0.003, ze, FAR, 0, 0.9), '#3d6e8a', { n: [-sgn, 0, 0], sw: 1, ao: 'down' });
        // служебная дверь в глухой стене
        const dz = ze + 1.2;
        o += K.face(C, sideQuad(sgn, xw - sgn * 0.01, dz, dz + 0.9, 0, 2.0), '#5a6a5e', { n: [-sgn, 0, 0], sw: 1.6, tex: 'k-metal', grime: 0.5 });
        o += sidePlate(sgn, xw - sgn * 0.015, dz + 0.2, dz + 0.7, 1.55, 1.75, 'СЛУЖЕБНЫЙ', { bg: '#e9e2cf', size: 0.6, sw: 1 });
      }
      return o + boxes;
    };
    s += side(-1, AR.L) + side(1, AR.R);

    // ---------- балка 1,80 м ----------
    const bz = 1.7;
    let beam = K.box(C, [X0, 1.8, bz], [X1 - X0, CEIL - 1.8, 0.28], { c: { front: '#4a3a2c', top: '#3a2e24', side: '#3a2e24', bottom: '#2a2018' }, sw: 1.8, tex: { front: 'k-wood' } });
    for (let i = 0; i < 12; i++) { const x = -1.15 + i * 0.19; beam += K.face(C, [[x, 1.8, bz - 0.003], [x + 0.095, 1.8, bz - 0.003], [x + 0.19, 2.0, bz - 0.003], [x + 0.095, 2.0, bz - 0.003]], i % 2 ? '#141414' : '#f2c522', { n: [0, 0, -1], sw: 0, lit: false }); }
    beam += K.plate(C, [[-0.3, 2.2, bz - 0.01], [0.3, 2.2, bz - 0.01], [0.3, 2.03, bz - 0.01], [-0.3, 2.03, bz - 0.01]], '1,80 м', { bg: '#f2efe6', size: 0.72, weight: 600, sw: 1.2 });
    corr.push({ z: bz, s: beam });
    // часы 1952 на штанге
    const cz = 5.2, cy0 = 2.15, cC = C.P([0, cy0, cz]), cr = C.px([0, cy0, cz], 0.17);
    corr.push({ z: cz, s: `<path d="${K.line3(C, [0, CEIL, cz], [0, cy0 + 0.17, cz])}" stroke="#2a2a2a" stroke-width="2"/><circle cx="${cC[0]}" cy="${cC[1]}" r="${cr + 2.5}" fill="#3a2a1c" stroke="${INK}" stroke-width="1.6"/><circle cx="${cC[0]}" cy="${cC[1]}" r="${cr}" fill="#f4ead0"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${(cC[0] + Math.cos(a) * cr * 0.76).toFixed(1)} ${(cC[1] + Math.sin(a) * cr * 0.76).toFixed(1)} L${(cC[0] + Math.cos(a) * cr * 0.92).toFixed(1)} ${(cC[1] + Math.sin(a) * cr * 0.92).toFixed(1)}" stroke="#2a2018" stroke-width="${i % 3 ? 0.7 : 1.4}"/>`; }).join('')}` + Live.FX.spin(`<path d="M${cC[0]} ${cC[1]} L${cC[0]} ${cC[1] - cr * 0.48}" stroke="#1a1410" stroke-width="1.8" stroke-linecap="round"/>`, cC[0], cC[1], 'h') + Live.FX.spin(`<path d="M${cC[0]} ${cC[1]} L${cC[0]} ${cC[1] - cr * 0.72}" stroke="#1a1410" stroke-width="1.2" stroke-linecap="round"/>`, cC[0], cC[1], 'm') + Live.FX.spin(`<path d="M${cC[0]} ${cC[1] + cr * 0.1} L${cC[0]} ${cC[1] - cr * 0.8}" stroke="#a8241c" stroke-width=".7"/>`, cC[0], cC[1], 's') });
    // светильники
    [-1.8, 2.4, 5.8, 9.2].forEach((z, i) => {
      // третья лампа старая: дрожит и иногда гаснет, вместе с ней — пятно света на полу
      const fxw = h => i === 2 ? Live.FX.buzz(h, 4) : Live.FX.flicker(h, 0.08, 0.6);
      let l = K.box(C, [-0.36, CEIL - 0.08, z], [0.72, 0.08, 0.2], { c: { bottom: '#fff4d8', front: '#5a5a5a', side: '#5a5a5a', top: '#5a5a5a' }, sw: 1 });
      const T = C.P([0, CEIL - 0.08, z + 0.1]);
      l += fxw(K.glow(T[0], T[1], C.px([0, CEIL, z], 0.9), C.px([0, CEIL, z], 0.3), '#fff2c8', 0.55));
      corr.push({ z, s: l });
      const F = C.P([0, 0, z + 0.1]), w = C.px([0, 0, z + 0.1], 1.7);
      s += fxw(K.glow(F[0], F[1], w, w * 0.3, '#ffe2a0', 0.2));
    });
    // лужи с отражением ламп
    [[-0.6, -1.2, 0.8], [0.5, 3.2, 0.6], [-0.4, 7.0, 0.5]].forEach(([x, z, r]) => {
      const d = K.d3(C, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [x + Math.cos(a) * r * (1 + 0.22 * Math.sin(a * 3)), 0.004, z + Math.sin(a) * r * 0.62]; }));
      s += `<path d="${d}" fill="#c9d2e0" opacity=".14"/>`;
    });
    // после каждого предмета прохода — слот для прохожих: человек попадает в тот, что сразу за последним более дальним предметом
    s += Live.FX.slot('cfar');
    const zs = [];
    corr.sort((a, b) => b.z - a.z).forEach((c, i) => { s += c.s + Live.FX.slot('c' + i); zs.push(c.z); });
    Art.CAM.arcadeZ = zs;
    s += `<rect width="960" height="540" fill="url(#k-vig)"/>`;
    void sol;
    return svgWrap(s, `<radialGradient id="k-vig" cx="50%" cy="46%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>`);
  }
  // лавка №9 «Кагэ-Эстейт»: план на боковой стене, стол с промокашкой и визитницей, лампа
  function shop9Inside() {
    const C = AR.cam, P = AR.plan, D = AR.desk;
    let o = '';
    o += K.onPlane(C, [[P.x0, P.y1, P.z], [P.x1, P.y1, P.z], [P.x0, P.y0, P.z]], Art.tMukashiPlan());
    [[P.x0 - 0.04, P.y1 - 0.04], [P.x1 + 0.04, P.y1 - 0.04]].forEach(([x, y]) => { const q = C.P([x, y, P.z - 0.01]); o += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.2" fill="#c8302a" stroke="#111" stroke-width=".6"/>`; });
    const lp = [-2.9, 1.9, 0.9], LP = C.P(lp);
    o += K.glow(LP[0], LP[1] + 30, 110, 80, '#ffd890', 0.4);
    o += `<path d="${K.line3(C, [-2.9, 2.2, 0.9], lp)}" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="${LP[0].toFixed(1)}" cy="${LP[1].toFixed(1)}" r="3.5" fill="#fff2c8"/>`;
    o += K.floorShadow(C, D.p[0], D.p[2], D.p[0] + D.s[0], D.p[2] + D.s[2], 0.5);
    o += K.box(C, [-3.3, 0, -0.2], [0.42, 0.45, 0.42], { c: '#3a2a1c', sw: 1.2 });
    o += K.box(C, [-3.3, 0.45, -0.24], [0.42, 0.5, 0.05], { c: '#3a2a1c', sw: 1.2 });
    o += K.box(C, D.p, D.s, { c: { top: '#6a4628', front: '#4a3020', side: '#3e281a' }, sw: 1.6, tex: { top: 'k-wood', front: 'k-wood' } });
    o += K.face(C, AR.blot, '#3e6e52', { n: [0, 1, 0], sw: 1.2 });
    const a = AR.blot[0], ux = AR.blot[1][0] - a[0], vz = AR.blot[3][2] - a[2];
    [[0.12, 0.25, 0.7], [0.2, 0.42, 0.55], [0.1, 0.6, 0.62], [0.3, 0.78, 0.4]].forEach(([u, v, l]) => { o += `<path d="${K.line3(C, [a[0] + ux * u, 0.767, a[2] + vz * v], [a[0] + ux * (u + l), 0.767, a[2] + vz * v])}" stroke="#13202c" stroke-width="1.4" opacity=".7"/>`; });
    o += K.box(C, AR.card, [0.24, 0.1, 0.14], { c: '#1a1a1e', sw: 1.2 });
    o += K.box(C, [-3.5, 0.76, 1.12], [0.3, 0.02, 0.12], { c: '#e8e2d0', sw: 0.8 });
    return o;
  }
  // лавка №8: соба Тиё. Стойка выступает в проход, норэн, бумажный фонарь, котёл с паром
  function shop8Inside(xw, xb, z0, z1, corr) {
    const C = AR.cam;
    let o = '';
    o += K.box(C, [2.7, 0, 3.0], [0.5, 0.85, 0.5], { c: '#4a3020', sw: 1.2 });
    o += K.cyl(C, [2.95, 0.85, 3.25], 0.26, 0.32, '#5a5e66', { n: 16, sw: 1.2, capFill: '#2a2e34' });
    const st = C.P([2.95, 1.2, 3.25]);
    for (let i = 0; i < 4; i++) o += Live.FX.drift(`<path d="M${(st[0] - 12 + i * 8).toFixed(1)} ${st[1].toFixed(1)} q-9 -22 4 -42 q11 -20 -2 -40" stroke="#fff" stroke-width="6" fill="none" opacity=".22" stroke-linecap="round" filter="url(#k-blur2)"/>`, 36, 3.2, i * 0.8);
    // Тиё за стойкой, смотрит в проход
    o += Live.FX.slot('soba');
    // стойка
    const cnt = K.box(C, [xw - 0.42, 0, z0 + 0.1], [0.42, 1.02, z1 - z0 - 0.2], { c: { top: '#8a6038', front: '#5a3a22', side: '#4a3020' }, sw: 1.6, tex: { top: 'k-wood', side: 'k-planks', front: 'k-planks' }, ao: 'down' })
      + K.cyl(C, [xw - 0.2, 1.02, 1.45], 0.1, 0.07, '#1d2a4e', { n: 14, sw: 1.1, r2: 0.13, capFill: '#c98a4a' });
    corr.push({ z: z1 - 0.1, s: cnt });
    // норэн — полотнища в плоскости проёма
    for (let i = 0; i < 4; i++) {
      const za = z0 + 0.12 + i * (z1 - z0 - 0.24) / 4, zb = za + (z1 - z0 - 0.24) / 4 - 0.03;
      o += K.face(C, [[xw - 0.01, 2.18, zb], [xw - 0.01, 2.18, za], [xw - 0.01, 1.66, za], [xw - 0.01, 1.66, zb]], '#1d2a4e', { n: [-1, 0, 0], sw: 1, two: true, tex: 'k-fabric' });
    }
    o += K.label(C, [[xw - 0.02, 2.12, z1 - 0.3], [xw - 0.02, 2.12, z0 + 0.3], [xw - 0.02, 1.72, z1 - 0.3]], 'そば', { color: '#f2efe6', size: 0.8, font: "'Noto Serif JP', serif" });
    // бумажный фонарь-тётин у входа
    const lt = [xw - 0.25, 1.9, z0 + 0.15];
    const ltop = C.P([lt[0], 2.2, lt[2]]);
    const lantern = Live.FX.sway(`<path d="${K.line3(C, [lt[0], 2.2, lt[2]], [lt[0], lt[1] + 0.2, lt[2]])}" stroke="#2a2a2a" stroke-width="1.2"/>` + K.cyl(C, [lt[0], lt[1] - 0.2, lt[2]], 0.12, 0.4, '#e8402c', { n: 14, sw: 1.2, cap: false }) + (() => { const Q = C.P(lt); return Live.FX.flicker(K.glow(Q[0], Q[1], 60, 60, '#ff7a4a', 0.4), 0.3, 1.6); })(), ltop[0], ltop[1], 3, 3.4);
    corr.push({ z: lt[2], s: lantern });
    // меню на подвесе поперёк прохода
    const M = AR.menu;
    const menu = `<path d="${K.line3(C, [M.x0 + 0.1, AR.CEIL, M.z], [M.x0 + 0.1, M.y1, M.z])} ${K.line3(C, [M.x1 - 0.1, AR.CEIL, M.z], [M.x1 - 0.1, M.y1, M.z])}" stroke="#2a2a2a" stroke-width="1.4"/>`
      + K.box(C, [M.x0, M.y0, M.z - 0.03], [M.x1 - M.x0, M.y1 - M.y0, 0.03], { c: '#c9a46a', sw: 1.6, tex: { front: 'k-wood' } })
      + K.label(C, [[M.x0, M.y1, M.z - 0.035], [M.x1, M.y1, M.z - 0.035], [M.x0, M.y0, M.z - 0.035]], ['СОБА С ЛУКОМ · 450', 'СОБА «СПЕКТР» · 450', 'с 1979 года'], { color: '#2a1a0e', size: 0.7, font: 'Zen Kaku Gothic New, sans-serif', weight: 700, wide: 0.6 });
    corr.push({ z: M.z, s: menu });
    const G = C.P([1.5, 0, 2.3]);
    o += K.glow(G[0], G[1], 170, 46, '#ffcf80', 0.32);
    void xb;
    return o;
  }
  // эмалевая схема метро: пять линий, одна закрашена серым
  function metroMapSvg() {
    return `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#f1ead6"/><rect x="5" y="5" width="290" height="190" fill="none" stroke="#8a7a5a" stroke-width="2"/>
      <rect x="0" y="0" width="300" height="26" fill="#1d4a8a"/><text x="150" y="18" text-anchor="middle" font-family="Oswald, sans-serif" font-size="13" fill="#f2efe6" letter-spacing="1">МЕТРОПОЛИТЕН ХОСИГАВЫ · 1952</text>
      <path d="M20 60 L280 120" stroke="#c8302a" stroke-width="7" stroke-linecap="round"/><path d="M30 170 L270 50" stroke="#2a6aaa" stroke-width="7" stroke-linecap="round"/>
      <path d="M150 34 L136 186" stroke="#2fae5a" stroke-width="7" stroke-linecap="round"/><path d="M22 110 Q150 60 280 160" stroke="#e98a2a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M18 140 L282 144" stroke="#9a5ad8" stroke-width="7" stroke-linecap="round"/>
      <path d="M40 42 L250 186" stroke="#7a7e84" stroke-width="13" stroke-linecap="round" opacity=".92"/><path d="M40 42 L250 186" stroke="#a4a8ae" stroke-width="4" stroke-dasharray="3 6"/>
      ${[[146, 86], [100, 118], [210, 128], [138, 140], [186, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#111" stroke-width="2.4"/>`).join('')}
      <text x="258" y="182" font-family="Oswald, sans-serif" font-size="12" fill="#5a5e64">0</text></svg>`;
  }

  Art.tArcade = arcade;
})();

/* ============================================================
   ЛИНИЯ НОЛЬ: станция «Тэцумити-0», 1931. Стоим на платформе, смотрим через пути на стену; справа — портал тоннеля.
   ============================================================ */
(function () {
  const K = window.Kit, { INK } = K;
  const svgWrap = (inner, defs) => `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
  const hotOf = (cam, pts, pad) => { const P = pts.map(cam.P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), q = pad || 6; const x0 = Math.max(0, Math.min(...xs) - q), x1 = Math.min(960, Math.max(...xs) + q), y0 = Math.max(0, Math.min(...ys) - q), y1 = Math.min(540, Math.max(...ys) + q); return { x: +(x0 / 9.6).toFixed(1), y: +(y0 / 5.4).toFixed(1), w: +((x1 - x0) / 9.6).toFixed(1), h: +((y1 - y0) / 5.4).toFixed(1) }; };
  const bp = (p, s) => { const [x, y, z] = p, [w, h, d] = s; return [[x, y, z], [x + w, y, z], [x, y + h, z], [x + w, y + h, z], [x, y, z + d], [x + w, y, z + d], [x, y + h, z + d], [x + w, y + h, z + d]]; };

  const cam = K.camera({ eye: [-0.3, 3.5, -5.6], yaw: 3, pitch: 17, f: 400, light: [-0.3, 0.8, -0.55] });
  const PL = 1.0, WALL = 4.4, TOP = 3.4, PORT = 7.2;
  const booth = { p: [-4.9, PL, -2.2], s: [1.7, 2.3, 1.3] };
  const frame = { p: [2.45, PL, -0.95], s: [1.5, 0.3, 0.45] };
  const dr = [[-1.2, 2.2, -6], [1.9, 2.25, 8]];
  const colL = [-2.4, PL, -1.6], colR = [2.2, PL, -1.6];
  Art.HOT.line0 = {
    lair: hotOf(cam, bp(booth.p, booth.s), 4),
    switches: hotOf(cam, [...bp(frame.p, frame.s), [frame.p[0] + 0.2, 2.45, frame.p[2]], [frame.p[0] + 1.3, 2.45, frame.p[2]]], 6),
    chase: hotOf(cam, [[-2.2, 0.3, 1.6], [2.9, 0.3, 1.6], [-2.2, 1.35, 2.8], [2.9, 1.35, 2.8]], 4),
    mask: hotOf(cam, [[PORT, 0.6, 1.35], [PORT, 3.2, 1.35], [PORT, 0.6, 3.8], [5.3, PL + 0.2, -0.75], [5.3, PL + 1.85, -0.75]], 2),
    segment: hotOf(cam, [[-3.35, PL, -2.65], [-2.95, PL, -2.45]], 14),
    poster77: hotOf(cam, [[colL[0] - 0.22, PL + 1.2, colL[2] - 0.01], [colL[0] + 0.22, PL + 1.85, colL[2] - 0.01]], 4)
  };

  (Art.CAM = Art.CAM || {}).line0 = cam;
  function line0(sol) {
    sol = sol || {};
    const C = cam;
    let s = '';
    // ---------- свод: гранёные пластины от стены через пути и платформу ----------
    const vault = [[WALL, TOP], [3.4, 4.3], [1.8, 4.9], [0, 5.15], [-1.8, 5.0], [-3.6, 4.5], [-5.4, 3.8], [-7, 3.2]];
    for (let i = 0; i < vault.length - 1; i++) {
      const [za, ya] = vault[i], [zb, yb] = vault[i + 1];
      s += K.face(C, [[-12, ya, za], [PORT, ya, za], [PORT, yb, zb], [-12, yb, zb]], i % 2 ? '#7a7a6c' : '#86867a', { n: [0, -1, 0], sw: 1.4, two: true, grime: 0.35 });
    }
    // кабели вдоль свода
    [[4.2, 3.6], [4.0, 3.9]].forEach(([z, y], i) => { s += `<path d="${K.line3(C, [-12, y, z], [PORT, y, z])}" stroke="#141210" stroke-width="${3 - i}"/>`; });
    // ---------- путевое полотно: балласт, шпалы, рельсы ----------
    s += K.face(C, [[-12, 0, 0], [PORT, 0, 0], [PORT, 0, WALL], [-12, 0, WALL]], '#1c1814', { n: [0, 1, 0], sw: 0 });
    s += `<path d="${K.d3(C, [[-12, 0.002, 0], [PORT, 0.002, 0], [PORT, 0.002, WALL], [-12, 0.002, WALL]])}" fill="#000" filter="url(#k-speck)" opacity=".8"/>`;
    for (let x = -11.6; x < PORT; x += 0.62) s += K.box(C, [x, 0, 1.3], [0.22, 0.12, 1.95], { c: '#4a3626', sw: 0.8 });
    [1.68, 2.75].forEach(z => { s += K.box(C, [-12, 0.12, z - 0.035], [12 + PORT, 0.14, 0.07], { c: { top: '#a88a6a', front: '#6a4a34', side: '#6a4a34' }, sw: 0.8 }); });
    // ---------- стена за путями: кафель, синяя полоса, вывеска ----------
    s += K.face(C, [[-12, 0, WALL], [PORT, 0, WALL], [PORT, TOP, WALL], [-12, TOP, WALL]], '#d8d2bc', { n: [0, 0, -1], sw: 1.6, lit: false });
    s += K.grid(C, [-12, 0, WALL - 0.002], [12 + PORT, 0, 0], [0, TOP, 0], 64, 22, '#aaa48e', 0.8);
    s += `<path d="${K.d3(C, [[-12, 0, WALL - 0.003], [PORT, 0, WALL - 0.003], [PORT, TOP, WALL - 0.003], [-12, TOP, WALL - 0.003]])}" fill="#000" filter="url(#k-grime)" opacity=".35"/>`;
    s += K.face(C, [[-12, 1.25, WALL - 0.004], [PORT, 1.25, WALL - 0.004], [PORT, 1.55, WALL - 0.004], [-12, 1.55, WALL - 0.004]], '#1d4a8a', { n: [0, 0, -1], sw: 1, lit: false });
    s += K.face(C, [[-12, 0, WALL - 0.004], [PORT, 0, WALL - 0.004], [PORT, 0.6, WALL - 0.004], [-12, 0.6, WALL - 0.004]], '#3a3a32', { n: [0, 0, -1], sw: 0, lit: false, op: 0.55 });
    s += K.box(C, [-1.75, 2.15, WALL - 0.08], [3.5, 0.72, 0.06], { c: '#1d4a8a', sw: 1.8 });
    s += K.face(C, [[-1.66, 2.8, WALL - 0.085], [1.66, 2.8, WALL - 0.085], [1.66, 2.22, WALL - 0.085], [-1.66, 2.22, WALL - 0.085]], '#1d4a8a', { n: [0, 0, -1], sw: 0, lit: false });
    s += K.label(C, [[-1.66, 2.8, WALL - 0.09], [1.66, 2.8, WALL - 0.09], [-1.66, 2.22, WALL - 0.09]], 'ТЭЦУМИТИ-0', { color: '#f2efe6', size: 0.66, font: 'Dela Gothic One, sans-serif', ls: 2, wide: 0.78 });
    s += `<path d="${K.d3(C, [[-1.62, 2.76, WALL - 0.092], [1.62, 2.76, WALL - 0.092], [1.62, 2.26, WALL - 0.092], [-1.62, 2.26, WALL - 0.092]])}" fill="none" stroke="#e9e2cf" stroke-width="1.6"/>`;
    // ---------- портал тоннеля справа ----------
    s += K.face(C, [[PORT, 0, 0], [PORT, 0, WALL], [PORT, 4.4, WALL], [PORT, 4.4, 0]], '#8a8676', { n: [-1, 0, 0], sw: 1.6, grime: 0.7 });
    const arch = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; arch.push([PORT - 0.002, 1.8 + Math.sin(a) * 1.45, 2.2 - Math.cos(a) * 1.65]); }
    s += K.face(C, [[PORT - 0.002, 0, 0.55], ...arch.slice().reverse().map(p => p), [PORT - 0.002, 0, 3.85]].reverse(), '#040405', { n: [-1, 0, 0], sw: 2.2, lit: false, two: true });
    const RL = C.P([PORT + 3, 1.6, 2.2]);
    s += Live.FX.blink(K.glow(RL[0], RL[1], 50, 50, '#ff3a2a', 0.55) + `<rect x="${(RL[0] - 4).toFixed(1)}" y="${(RL[1] - 3).toFixed(1)}" width="8" height="6" fill="#ff4a3a"/>`, 1.4, 0.6);
    [1.68, 2.75].forEach(z => { s += `<path d="${K.line3(C, [PORT - 0.1, 0.26, z], [PORT + 4, 0.26, z])}" stroke="#6a4a34" stroke-width="2"/>`; });
    // ---------- дрезины ----------
    dr.forEach(([x, z, tilt]) => { s += draisine(C, x, z, tilt); });
    // ---------- платформа ----------
    s += K.face(C, [[-12, PL, -8], [PORT, PL, -8], [PORT, PL, 0], [-12, PL, 0]], '#6e6a5e', { n: [0, 1, 0], sw: 0 });
    s += K.grid(C, [-12, PL + 0.001, -8], [12 + PORT, 0, 0], [0, 0, 7.6], 32, 13, '#5a564c', 0.8);
    s += `<path d="${K.d3(C, [[-12, PL + 0.002, -8], [PORT, PL + 0.002, -8], [PORT, PL + 0.002, 0], [-12, PL + 0.002, 0]])}" fill="#000" filter="url(#k-grime)" opacity=".4"/>`;
    s += K.face(C, [[-12, PL + 0.003, -0.4], [PORT, PL + 0.003, -0.4], [PORT, PL + 0.003, -0.05], [-12, PL + 0.003, -0.05]], '#d8b02a', { n: [0, 1, 0], sw: 0 });
    s += K.face(C, [[-12, PL + 0.003, -0.05], [PORT, PL + 0.003, -0.05], [PORT, PL + 0.003, 0], [-12, PL + 0.003, 0]], '#bdb6a2', { n: [0, 1, 0], sw: 0 });
    s += `<path d="${K.line3(C, [-12, PL, 0], [PORT, PL, 0])}" stroke="${INK}" stroke-width="2.4"/>`;
    // ---------- колонны: афиша 1977, календарь март 1979, рубильник ----------
    [colL, colR].forEach((c, i) => {
      s += K.floorShadow(C, c[0] - 0.4, c[2] - 0.2, c[0] + 0.5, c[2] + 0.6, 0.4, PL + 0.004);
      s += K.box(C, [c[0] - 0.25, PL, c[2]], [0.5, 4.3, 0.5], { c: '#d8d2bc', sw: 1.6, tex: { front: 'k-tileS', left: 'k-tileS', right: 'k-tileS' }, ao: 'down', grime: 0.25 });
      if (i === 0) {
        s += K.onPlane(C, [[c[0] - 0.21, PL + 1.88, c[2] - 0.006], [c[0] + 0.21, PL + 1.88, c[2] - 0.006], [c[0] - 0.21, PL + 1.2, c[2] - 0.006]], poster77());
      } else {
        s += K.onPlane(C, [[c[0] - 0.13, PL + 1.82, c[2] - 0.006], [c[0] + 0.13, PL + 1.82, c[2] - 0.006], [c[0] - 0.13, PL + 1.48, c[2] - 0.006]], calendar());
        s += K.box(C, [c[0] - 0.12, PL + 0.95, c[2] - 0.1], [0.24, 0.34, 0.1], { c: '#3a3e46', sw: 1.4 });
        s += K.tube(C, [c[0], PL + 1.0, c[2] - 0.12], [c[0] + 0.05, PL + 1.24, c[2] - 0.16], 0.018, '#c8302a', { n: 8, sw: 1 });
        s += K.plate(C, [[c[0] - 0.12, PL + 1.36, c[2] - 0.101], [c[0] + 0.12, PL + 1.36, c[2] - 0.101], [c[0] + 0.12, PL + 1.3, c[2] - 0.101], [c[0] - 0.12, PL + 1.3, c[2] - 0.101]], 'ТОК', { bg: '#f2c522', size: 0.7, sw: 0.8 });
      }
    });
    // ---------- будка кассира с новой фанерой ----------
    const B = booth;
    s += K.floorShadow(C, B.p[0] - 0.1, B.p[2] - 0.2, B.p[0] + B.s[0] + 0.3, B.p[2] + B.s[2] + 0.2, 0.5, PL + 0.004);
    s += K.box(C, B.p, B.s, { c: { front: '#7a6448', side: '#6a5640', top: '#4a3a2a' }, sw: 1.8, tex: { front: 'k-planks', left: 'k-planks', right: 'k-planks' }, ao: 'down', grime: 0.5 });
    s += K.box(C, [B.p[0] - 0.1, PL + B.s[1], B.p[2] - 0.12], [B.s[0] + 0.2, 0.12, B.s[2] + 0.24], { c: '#3a2e22', sw: 1.6 });
    const fz = B.p[2] - 0.005;
    s += K.face(C, [[B.p[0] + 0.15, PL + 2.0, fz], [B.p[0] + B.s[0] - 0.15, PL + 2.0, fz], [B.p[0] + B.s[0] - 0.15, PL + 1.15, fz], [B.p[0] + 0.15, PL + 1.15, fz]], '#d8b47a', { n: [0, 0, -1], sw: 1.6, tex: 'k-wood', texScale: [1.4, 1] });
    [[0.2, 1.95], [B.s[0] - 0.2, 1.95], [0.2, 1.2], [B.s[0] - 0.2, 1.2]].forEach(([dx, dy]) => { const q = C.P([B.p[0] + dx, PL + dy, fz - 0.003]); s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.8" fill="#c9cdd2" stroke="#333" stroke-width=".5"/>`; });
    s += K.plate(C, [[B.p[0] + 0.45, PL + 1.06, fz - 0.004], [B.p[0] + B.s[0] - 0.45, PL + 1.06, fz - 0.004], [B.p[0] + B.s[0] - 0.45, PL + 0.88, fz - 0.004], [B.p[0] + 0.45, PL + 0.88, fz - 0.004]], 'КАССА', { bg: '#e9e2cf', size: 0.66, sw: 1 });
    // эмалевая дужка у основания будки
    const sg = C.P([-3.15, PL + 0.01, -2.55]), sr = C.px([-3.15, PL, -2.55], 0.14);
    s += `<g transform="translate(${sg[0].toFixed(1)} ${sg[1].toFixed(1)}) scale(1 .45) rotate(-18)"><path d="M${-sr} 0 A${sr} ${sr} 0 0 1 ${sr} 0 L${sr * 0.62} 0 A${sr * 0.62} ${sr * 0.62} 0 0 0 ${-sr * 0.62} 0Z" fill="#121216" stroke="#c9a24a" stroke-width="1.6"/><path d="M0 ${-sr} V${-sr * 0.62}" stroke="#c9a24a" stroke-width="1.4"/></g>`;
    s += K.glow(sg[0], sg[1], 20, 10, '#e8c24a', 0.35);
    s += Live.FX.slot('platform');
    // ---------- стрелочная рама ----------
    s += switchFrame(C);
    // ---------- после погони: Сан держит Фонарщика у портала ----------
    if (sol.chase) {
      s += Live.FX.slot('chase');
    }
    // свет фонаря Спектра и тёплые пятна ламп
    [[-4.5, 4.2, -2.4], [0.4, 5.0, 0.0], [4.8, 4.3, -1.6]].forEach(([x, y, z], i) => {
      const L = C.P([x, y, z]); s += `<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="4" fill="${i === 1 ? '#5a5a4a' : '#fff0c0'}" stroke="#222"/>`;
      if (i !== 1) { const F = C.P([x, PL, z - 0.5]); s += (i ? Live.FX.buzz : Live.FX.flicker)(K.glow(L[0], L[1], 40, 40, '#ffe8b0', 0.5) + K.glow(F[0], F[1], 150, 50, '#ffe0a0', 0.18), i ? 5 : 0.2); }
    });
    s += `<rect width="960" height="540" fill="url(#k-beam)" style="mix-blend-mode:screen"/>`;
    s += `<rect width="960" height="540" fill="url(#k-vig0)"/>`;
    return svgWrap(s, `<radialGradient id="k-vig0" cx="50%" cy="48%" r="74%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
      <radialGradient id="k-beam" cx="38%" cy="62%" r="40%"><stop offset="0" stop-color="#fff2d0" stop-opacity=".16"/><stop offset="1" stop-color="#fff2d0" stop-opacity="0"/></radialGradient>`);
  }

  // дрезина: дощатая платформа на четырёх колёсах, стойка и коромысло с ручками
  function draisine(C, x, z, tilt) {
    let s = K.floorShadow(C, x - 0.9, z - 0.7, x + 0.9, z + 0.7, 0.5, 0.13);
    [[-0.55, z - 0.53], [0.55, z - 0.53], [-0.55, z + 0.53], [0.55, z + 0.53]].forEach(([dx, wz]) => { s += K.tube(C, [x + dx, 0.32, wz - 0.04], [x + dx, 0.32, wz + 0.04], 0.2, '#2a2a2e', { n: 14, capFill: '#4a4e56', sw: 1.2 }); });
    s += K.box(C, [x - 0.85, 0.42, z - 0.62], [1.7, 0.1, 1.24], { c: { top: '#6a5038', front: '#4a3626', side: '#4a3626' }, sw: 1.4, tex: { top: 'k-planks' } });
    s += K.box(C, [x - 0.06, 0.52, z - 0.06], [0.12, 0.72, 0.12], { c: '#3a3e46', sw: 1.2 });
    const t = tilt * Math.PI / 180, hl = 0.78;
    const a = [x - Math.cos(t) * hl, 1.26 - Math.sin(t) * hl, z], b = [x + Math.cos(t) * hl, 1.26 + Math.sin(t) * hl, z];
    s += K.tube(C, a, b, 0.04, '#6a4a2a', { n: 8, sw: 1.2 });
    [a, b].forEach(e => { s += K.tube(C, [e[0], e[1], z - 0.3], [e[0], e[1], z + 0.3], 0.03, '#2a2a2e', { n: 8, sw: 1 }); });
    s += K.tube(C, [x, 1.26, z - 0.08], [x, 1.26, z + 0.08], 0.07, '#8a8f98', { n: 10, sw: 1 });
    return s;
  }
  // стрелочная рама: основание и четыре рычага, на каждом табличка 定/反 и номер
  function switchFrame(C) {
    const F = { p: [2.45, PL, -0.95], s: [1.5, 0.3, 0.45] };
    let s = K.floorShadow(C, F.p[0] - 0.1, F.p[2] - 0.2, F.p[0] + F.s[0] + 0.2, F.p[2] + F.s[2] + 0.2, 0.45, PL + 0.004);
    s += K.box(C, F.p, F.s, { c: '#3a3e46', sw: 1.6, tex: { top: 'k-metal' } });
    for (let i = 0; i < 4; i++) {
      const x = F.p[0] + 0.24 + i * 0.34, base = [x, PL + 0.3, F.p[2] + 0.22], top = [x, PL + 1.45, F.p[2] + 0.05];
      s += K.tube(C, base, top, 0.025, '#8a8f98', { n: 8, sw: 1 });
      s += K.tube(C, [top[0], top[1] - 0.02, top[2]], [top[0], top[1] + 0.12, top[2] - 0.01], 0.04, '#c8302a', { n: 10, sw: 1 });
      const pz = F.p[2] - 0.002;
      s += K.plate(C, [[x - 0.12, PL + 0.27, pz], [x + 0.12, PL + 0.27, pz], [x + 0.12, PL + 0.08, pz], [x - 0.12, PL + 0.08, pz]], [`定 · С${i + 1}`], { bg: '#e9e2cf', size: 0.7, sw: 0.8, font: "'Noto Serif JP', Oswald, serif" });
    }
    return s;
  }
  // афиша 1977 года: Спектр с тростью
  function poster77() {
    return `<svg viewBox="0 0 120 190"><rect width="120" height="190" fill="#d9c89a"/><rect x="5" y="5" width="110" height="180" fill="#c8b07a"/>
      <text x="60" y="22" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#5a1a12">ВЕЛИКИЙ СПЕКТР</text><text x="60" y="33" text-anchor="middle" font-family="Oswald, sans-serif" font-size="7" fill="#3a2a1a">РАССКАЗЫВАЕТ</text>
      <g transform="translate(22 36) scale(.31)">${Art.inner(Art.spectre())}</g>
      <path d="M50 92 Q56 97 64 93" stroke="#2a1a10" stroke-width="1.6" fill="none"/>
      <text x="60" y="166" text-anchor="middle" font-family="Oswald, sans-serif" font-size="7" fill="#3a2a1a">КАК НЕ ДАТЬ СЕБЯ ОБОКРАСТЬ</text><text x="60" y="178" text-anchor="middle" font-family="Oswald, sans-serif" font-size="7" fill="#3a2a1a">ДЕПО ЛИНИИ НОЛЬ · 50 ИЕН</text>
      <rect width="120" height="190" fill="#5a3a1a" opacity=".12"/></svg>`;
  }
  function calendar() {
    return `<svg viewBox="0 0 80 104"><rect width="80" height="104" fill="#f2efe6" stroke="#222" stroke-width="2"/><rect width="80" height="24" fill="#c8302a"/><text x="40" y="17" text-anchor="middle" font-family="Oswald, sans-serif" font-size="14" fill="#fff">1979</text>
      <text x="40" y="42" text-anchor="middle" font-family="Oswald, sans-serif" font-size="14" fill="#1a1a1a">МАРТ</text>${Array.from({ length: 28 }, (_, i) => `<rect x="${7 + (i % 7) * 9.6}" y="${50 + Math.floor(i / 7) * 12}" width="7" height="8" fill="${i === 17 ? '#c8302a' : '#5a5a5a'}"/>`).join('')}</svg>`;
  }
  Art.tLine0 = line0;
})();
