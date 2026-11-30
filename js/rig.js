/* Rig: живые люди в 3D-местах.
   Скелет в метрах (таз, позвоночник, плечи, локти, кисти с пальцами, колени, стопы, шея, голова),
   руки и ноги ставятся через IK по двум костям, походка — цикл шагов с перекатом стопы.
   У каждого героя свои длины костей, толщина торса и манера ходить — они приходят из модели (js/figure3d.js),
   которая и рисует людей. Плоское рисование ниже (капсулы и эллипсы) — запасное, для браузеров без WebGL2.
   Мир: x вправо, y вверх, z от зрителя. Локально у человека: x — его правая рука, y — вверх, z — куда он смотрит. */
(function () {
  const K = window.Kit, INK = K.INK;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => t * t * (3 - 2 * t);
  const rotX = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
  const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
  const rotZ = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
  const f1 = n => (Math.round(n * 10) / 10).toString();
  const pt = p => `${f1(p[0])} ${f1(p[1])}`;
  const tone = (c, k) => K.tone(c, k);

  // двухкостный IK: от корня A к цели T, длины a и b, колено/локоть уходит в сторону pole
  function ik2(A, T, a, b, pole) {
    let d = sub(T, A), dl = len(d);
    const maxd = (a + b) * 0.999, mind = Math.abs(a - b) + 1e-3;
    if (dl > maxd) { d = mul(d, maxd / dl); dl = maxd; }
    if (dl < mind) { d = mul(norm(d), mind); dl = mind; }
    const u = mul(d, 1 / dl);
    const ca = clamp((a * a + dl * dl - b * b) / (2 * a * dl), -1, 1), sa = Math.sqrt(1 - ca * ca);
    let p = sub(pole, mul(u, dot(pole, u)));
    if (len(p) < 1e-4) p = [0, 1, 0];
    p = norm(p);
    return { mid: add(A, add(mul(u, a * ca), mul(p, a * sa))), end: add(A, d) };
  }

  // выпуклая оболочка точек экрана (монотонная цепь)
  function hull2(P) {
    const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }
  const polyD = P => P.length ? 'M' + P.map(pt).join('L') + 'Z' : '';
  // сглаженный контур: через середины сторон квадратичными кривыми
  const blobD = P => {
    if (P.length < 3) return polyD(P);
    const n = P.length, m = i => [(P[i][0] + P[(i + 1) % n][0]) / 2, (P[i][1] + P[(i + 1) % n][1]) / 2];
    let d = 'M' + pt(m(n - 1));
    for (let i = 0; i < n; i++) d += 'Q' + pt(P[i]) + ' ' + pt(m(i));
    return d + 'Z';
  };

  /* ================= ВНЕШНОСТИ ================= */
  // coat: длина верха — 'hip' (куртка), 'knee' (плащ), 'thigh'; apron — фартук спереди; skirt — юбка
  const LOOKS = {
    spectre: { h: 1.78, top: '#a69878', coat: 'knee', pants: '#3a3530', shoes: '#2b2620', skin: '#d9b48e', sleeve: '#a69878', hand: '#e9e1cf', hat: 'fedora', hatC: '#4a4640', mask: 'okame', hair: 'crop', hairC: '#c9c5bd', tie: '#2a2d3f', shirt: '#e9e4da', belt: '#7c6f55' },
    san: { h: 1.66, top: '#d8432f', coat: 'hip', pants: '#2a2c38', shoes: '#ecebe4', skin: '#e2b08c', hair: 'spiky', hairC: '#1b1a23', phones: '#22252b', zip: '#c9c9c9' },
    oda: { h: 1.66, top: '#252c44', coat: 'thigh', pants: '#252c44', shoes: '#151515', skin: '#e0b090', hair: 'bob', hairC: '#1d1b22', glasses: '#2a2a2a', shirt: '#eef0f2', badge: true, female: true },
    murakami: { h: 1.72, top: '#f0eee8', coat: 'hip', apron: '#2e5143', pants: '#3a3a40', shoes: '#22262a', skin: '#d6a47c', hair: 'crop', hairC: '#2a2420', band: 'hachimaki', stubble: true, sleeveShort: true },
    doris: { h: 1.62, top: '#8fd3c0', coat: 'hip', skirt: '#8fd3c0', pants: '#d7a98a', shoes: '#c8302a', skin: '#e2b496', hair: 'bun', hairC: '#9b4a2c', apron: '#fbfbf6', female: true, lips: '#c5222c' },
    ken: { h: 1.72, top: '#f4f4f0', coat: 'hip', apron: '#fbfbf8', pants: '#2a2a30', shoes: '#1a1a1a', skin: '#e0b48c', hat: 'chef', hatC: '#fbfbf8', hair: 'crop', hairC: '#26231f', buttons: '#2a2a2a', sweat: true },
    terada: { h: 1.68, top: '#26324a', coat: 'hip', vest: '#d7ef3c', pants: '#26324a', shoes: '#141414', skin: '#dcae86', hat: 'cap', hatC: '#1f2a40', hair: 'crop', hairC: '#6a6a6a', mustache: '#9b9b9b' },
    kumagai: { h: 1.95, top: '#4a4e58', coat: 'hip', pants: '#2a2c32', shoes: '#111', skin: '#b98a62', hair: 'bald', shades: true, shirt: '#16161a', bulk: 1.18 },
    hattori: { h: 1.6, top: '#6a7a98', coat: 'hip', vest: '#6a7a98', shirt: '#8a9ab8', pants: '#4a4e56', shoes: '#2a2420', skin: '#d0a07a', hat: 'cap', hatC: '#2e3e66', hair: 'crop', hairC: '#d8d8d4', stubble: '#f0f0ea', hand: '#f2f0ea', stoop: 0.2, old: true },
    chiyo: { h: 1.54, top: '#8a6a4a', coat: 'hip', apron: '#22304e', pants: '#3a3028', shoes: '#2a2018', skin: '#e0b494', hair: 'bun', hairC: '#c9c6c0', band: 'bandana', female: true, old: true, stoop: 0.1 },
    lantern: { h: 1.78, top: '#22304e', coat: 'knee', pants: '#16203a', shoes: '#05070c', skin: '#e8f4f0', hand: '#f2f0ea', hat: 'cap', hatC: '#22304e', mask: 'blank', hair: 'crop', hairC: '#16203a', chain: '#c9a24a' },
    salary: { h: 1.74, top: '#4a4e58', coat: 'hip', pants: '#3a3e48', shoes: '#151515', skin: '#dcae86', hair: 'crop', hairC: '#1a1a1e', shirt: '#eef0f2', tie: '#7a2a2a' },
    woman: { h: 1.62, top: '#c9b48a', coat: 'knee', pants: '#2a2a30', shoes: '#3a2a22', skin: '#e8bc9a', hair: 'long', hairC: '#3a2418', female: true, lips: '#b8322b' },
    student: { h: 1.7, top: '#1c1c24', coat: 'hip', pants: '#1c1c24', shoes: '#111', skin: '#d4a682', hair: 'spiky', hairC: '#121216', buttons: '#c9a24a' },
    worker: { h: 1.76, top: '#e8781e', coat: 'hip', vest: '#e8781e', pants: '#3a3e48', shoes: '#2a2420', skin: '#c98e62', hat: 'helmet', hatC: '#f2c522', hair: 'crop', hairC: '#1a1a1a' },
    granny: { h: 1.5, top: '#7a5a8a', coat: 'thigh', pants: '#3a3040', shoes: '#2a2420', skin: '#e8c4a8', hair: 'bun', hairC: '#d8d4cc', female: true, old: true, stoop: 0.25 },
    miwako: { h: 1.63, top: '#6a1f30', coat: 'knee', skirt: '#6a1f30', pants: '#e9e4da', shoes: '#ece6d8', skin: '#eabda2', hair: 'bun', hairC: '#1c1418', female: true, lips: '#a8242e' },
    yui: { h: 1.58, top: '#4a6e92', coat: 'hip', pants: '#2c3444', shoes: '#d9d6cc', skin: '#efc0a0', hair: 'bob', hairC: '#4a2e20', female: true },
    kadzama: { h: 1.75, top: '#1b1c24', coat: 'hip', pants: '#1b1c24', shoes: '#eceae4', skin: '#dcae88', hair: 'spiky', hairC: '#d9a852', shirt: '#ecebe6', tie: '#101116', sweat: true },
    kuro: { h: 1.81, top: '#14151c', coat: 'hip', pants: '#14151c', shoes: '#0b0b0f', skin: '#cfa07c', hair: 'crop', hairC: '#0c0c12', shirt: '#ecebe6', tie: '#0a0a0e', bulk: 1.1 },
    // Сплит: лицо закрывает маска (a.mask), модель — в js/split-models.js
    split: { h: 1.83, top: '#1c1e2a', coat: 'hip', pants: '#1c1e2a', shoes: '#0c0c11', skin: '#d8bca4', hair: 'crop', hairC: '#0e0e15', shirt: '#ecebe6', tie: '#15151d' }
  };

  /* ================= ТЕЛОСЛОЖЕНИЕ ================= */
  // запасной «стандартный» скелет: все длины от роста
  const standardBody = (s, L) => {
    const bulk = L.bulk || 1;
    return {
      pel: 0.93 * s, T: 0.49 * s, stoop: 0, ankle: 0.07 * s, stance: 0.105 * s,
      sh: [0.19 * s * bulk, 0.49 * s, -0.01 * s], chest: [0, 0.3 * s, 0], neck: [0, 0.52 * s, 0.005 * s], head: [0, 0.15 * s, 0],
      hip: [0.095 * s * bulk, -0.03 * s, 0], ua: 0.29 * s, fa: 0.27 * s, th: 0.42 * s, sn: 0.41 * s,
      toe: [0.02 * s, -0.045 * s, 0.169 * s], hand: 0.055 * s, armR: 0.05 * s, prof: null, gait: {}
    };
  };
  // позы кистей и стоп записаны для стандартного тела — растягиваем их под конкретное
  const fitOf = (B, s) => B.name
    ? { x: B.sh[0] / (0.19 * s), y: B.T / (0.49 * s), z: (B.ua + B.fa) / (0.56 * s), foot: B.stance / (0.105 * s), leg: (B.th + B.sn) / (0.83 * s) }
    : { x: 1, y: 1, z: 1, foot: 1, leg: 1 };
  // кисть не проходит сквозь живот и грудь: выталкиваем её за поверхность торса
  function clearTorso(B, v) {
    const P = B.prof; if (!P) return v;
    const y = B.pel + v[1]; if (y < P[0][0] || y > P[P.length - 1][0]) return v;
    let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++;
    const t = (y - P[i][0]) / (P[i + 1][0] - P[i][0]), at = k => lerp(P[i][k], P[i + 1][k], t);
    const m = B.armR * 0.7 + 0.012, ex = at(1) + m, ez = (v[2] >= 0 ? at(2) : at(3)) + m, q = Math.hypot(v[0] / ex, v[2] / ez);
    if (q >= 1) return v;
    return q < 0.05 ? [v[0], v[1], ez] : [v[0] / q, v[1], v[2] / q];
  }

  /* ================= ПОЗА → СУСТАВЫ ================= */
  // pose: { bob, sway, roll, lean, twist, crouch, sitY, hand:{L,R}, curl:{L,R}, foot:{L,R}, head:{yaw,pitch,tilt}, shrug }
  function solve(a, pose) {
    const L = a.look, B = a.body, s = a.s, ps = pose, fit = a.fit;
    const yaw = a.yaw, f = [Math.sin(yaw), 0, Math.cos(yaw)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], up = [0, 1, 0];
    const W = l => [a.x + r[0] * l[0] + f[0] * l[2], (a.y || 0) + l[1], a.z + r[2] * l[0] + f[2] * l[2]];
    const Wd = l => [r[0] * l[0] + f[0] * l[2], l[1], r[2] * l[0] + f[2] * l[2]];
    const hipY = ps.sitY != null ? ps.sitY : B.pel * (1 - ps.crouch * 0.36 / 0.93) + ps.bob;
    const pel = [ps.sway, hipY, ps.crouch * -0.05 * s];
    const foot = side => { const f = ps.foot[side < 0 ? 'L' : 'R']; return [f[0] * fit.foot, B.ankle + (f[1] - 0.07 * s) * fit.leg, f[2] * fit.leg, f[3]]; };
    // на широком шаге таз чуть опускается: стопа всегда достаёт до пола, колени не «замирают»
    if (ps.sitY == null) [-1, 1].forEach(side => {
      const f = foot(side), dx = f[0] - pel[0] - side * B.hip[0], dz = f[2] - pel[2], max = (B.th + B.sn) * 0.996, d2 = max * max - dx * dx - dz * dz;
      if (d2 > 0) pel[1] = Math.min(pel[1], f[1] + Math.sqrt(d2) - B.hip[1]);
    });
    const stoop = (L.stoop || 0) + (B.stoop || 0);
    const lean = ps.lean + stoop + ps.crouch * 0.35, tw = ps.twist;
    const U = v => add(pel, rotY(rotX(rotZ(v, ps.roll * 0.5), lean), tw));
    const Ud = v => rotY(rotX(rotZ(v, ps.roll * 0.5), lean), tw);
    const hip = side => add(pel, rotZ([side * B.hip[0], B.hip[1], 0], ps.roll));
    const J = { s, f, r, up, W, Wd, roll: ps.roll };
    J.pel = pel; J.hipL = hip(-1); J.hipR = hip(1);
    J.chest = U(B.chest);
    J.shL = U([-B.sh[0], B.sh[1] + (ps.shrugL || 0) * s, B.sh[2]]);
    J.shR = U([B.sh[0], B.sh[1] + (ps.shrugR || 0) * s, B.sh[2]]);
    J.neck = U(B.neck);
    J.uf = Ud([0, 0, 1]); J.uu = Ud([0, 1, 0]); J.ur = Ud([1, 0, 0]);
    // голова: наклоны вокруг шеи
    // сутулый держит лицо прямо: голова компенсирует наклон спины
    const hrot = v => Ud(rotY(rotX(rotZ(v, ps.head.tilt), ps.head.pitch - stoop * 0.7), ps.head.yaw));
    J.hf = hrot([0, 0, 1]); J.hu = hrot([0, 1, 0]); J.hr = hrot([1, 0, 0]);
    J.head = add(J.neck, hrot(B.head));
    // руки: цель кисти в системе верха тела
    const arm = side => {
      const sh = side < 0 ? J.shL : J.shR, tgt = ps.hand[side < 0 ? 'L' : 'R'];
      // tuck — кисти спрятаны в карманах, наружу их не выталкиваем
      const at = [tgt[0] * fit.x, tgt[1] * fit.y, tgt[2] * fit.z], T = U(ps.tuck ? at : clearTorso(B, at));
      const pole = Ud([side * (0.5 + Math.max(0, B.armR - 0.05 * s) * 9), -0.4, -0.8]);
      const k = ik2(sh, T, B.ua, B.fa, ps.elbowPole ? Ud(ps.elbowPole(side)) : pole);
      const dir = norm(sub(k.end, k.mid));
      return { sh, el: k.mid, wr: k.end, hand: add(k.end, mul(dir, B.hand)), dir, curl: ps.curl[side < 0 ? 'L' : 'R'], side };
    };
    J.armL = arm(-1); J.armR = arm(1);
    // ноги: цели лодыжек в системе корня (не наклоняются вместе с верхом)
    const leg = side => {
      const hp = side < 0 ? J.hipL : J.hipR, ft = foot(side);
      const k = ik2(hp, [ft[0], ft[1], ft[2]], B.th, B.sn, [side * 0.08, 0, 1]);
      const pitch = ft[3] || 0, c = Math.cos(pitch);
      const toe = add(k.end, [side * B.toe[0] * c, B.toe[1] + Math.sin(pitch) * B.toe[2] * 0.7, B.toe[2] * c]);
      return { hip: hp, knee: k.mid, ank: k.end, toe, side };
    };
    J.legL = leg(-1); J.legR = leg(1);
    return J;
  }

  /* ================= РИСОВАНИЕ ================= */
  function capsule(cam, segs, color, sw) {
    // segs: [[A, B, ширина_м]] — сначала все обводки, потом заливки: суставы получаются круглые и без щелей
    let o = '', f = '';
    segs.forEach(([A, B, w]) => {
      const a = cam.P(A), b = cam.P(B), px = Math.max(1.2, cam.px(lerp3(A, B, 0.5), w));
      const d = `M${pt(a)}L${pt(b)}`;
      o += `<path d="${d}" stroke="${INK}" stroke-width="${f1(px + (sw || 2))}" stroke-linecap="round" fill="none"/>`;
      f += `<path d="${d}" stroke="${color}" stroke-width="${f1(px)}" stroke-linecap="round" fill="none"/>`;
    });
    return o + f;
  }
  function hand(cam, A, look, toCam, wave) {
    // кисть: ладонь-эллипс и пять пальцев; curl 0 — раскрыта, 1 — кулак
    const s = A.side, c = clamp(A.curl, 0, 1), col = A.color;
    const pal = A.hand, dir = A.dir;
    let sideV = norm(cross(dir, [0, 1, 0])); if (len(sideV) < 0.1) sideV = [1, 0, 0];
    const P = cam.P(pal), R = Math.max(1.3, cam.px(pal, 0.043 * A.sc));
    let o = '';
    const fing = [-1.5, -0.5, 0.5, 1.5].map(i => {
      const base = add(pal, add(mul(dir, 0.03 * A.sc), mul(sideV, i * 0.012 * A.sc)));
      const tipDir = norm(add(mul(dir, 1 - c), mul([0, -1, 0], c * 0.6)));
      const tip = add(base, mul(tipDir, (0.07 - c * 0.04) * A.sc * (i === -1.5 || i === 1.5 ? 0.85 : 1)));
      return [base, tip];
    });
    const thumbB = add(pal, mul(sideV, -s * 0.025 * A.sc)), thumbT = add(thumbB, mul(norm(add(mul(dir, 0.6), mul(sideV, -s * 0.8))), 0.05 * A.sc));
    const segs = fing.map(([b, t]) => [b, t, 0.016 * A.sc]).concat([[thumbB, thumbT, 0.018 * A.sc]]);
    o += `<ellipse cx="${f1(P[0])}" cy="${f1(P[1])}" rx="${f1(R)}" ry="${f1(R * 0.9)}" fill="${col}" stroke="${INK}" stroke-width="1.4"/>`;
    o += capsule(cam, segs, col, 1.4);
    o += `<ellipse cx="${f1(P[0])}" cy="${f1(P[1])}" rx="${f1(R * 0.82)}" ry="${f1(R * 0.74)}" fill="${col}"/>`;
    return o;
  }

  // точка на поверхности головы по углам (азимут от лица вправо, высота вверх)
  function onHead(J, R, az, el, out) {
    const ce = Math.cos(el), n = add(add(mul(J.hf, Math.cos(az) * ce), mul(J.hr, Math.sin(az) * ce)), mul(J.hu, Math.sin(el)));
    return { p: add(J.head, mul(n, R * (out || 1))), n };
  }

  function drawHead(cam, a, J, face, t) {
    const L = a.look, s = a.s, Rm = 0.118 * s;
    const toCam = norm(sub(cam.e, J.head));
    const C = cam.P(J.head), R = cam.px(J.head, Rm);
    const vis = n => dot(n, toCam);
    const roll = Math.atan2(cam.P(add(J.head, mul(J.hr, Rm)))[1] - C[1], cam.P(add(J.head, mul(J.hr, Rm)))[0] - C[0]);
    const rollDeg = roll * 180 / Math.PI;
    let o = '';
    const skin = L.skin, skinD = tone(skin, -0.18);
    // уши — за головой
    [-1, 1].forEach(sd => {
      const e = onHead(J, Rm, sd * Math.PI / 2, -0.05, 0.98);
      if (vis(e.n) > -0.35 && L.hair !== 'long' && !L.mask) {
        const p = cam.P(e.p);
        o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R * 0.2)}" ry="${f1(R * 0.3)}" transform="rotate(${f1(rollDeg)} ${pt(p)})" fill="${tone(skin, -0.08)}" stroke="${INK}" stroke-width="1.2"/>`;
      }
    });
    // длинные волосы — за спиной
    if (L.hair === 'long') {
      const pts = [];
      for (let i = 0; i < 16; i++) { const az = Math.PI * 0.5 + i / 15 * Math.PI; [0.3, -0.4, -1.2].forEach(el => pts.push(cam.P(onHead(J, Rm * 1.08, az, el).p))); }
      [-1, 1].forEach(sd => pts.push(cam.P(add(J.head, add(mul(J.hr, sd * Rm * 1.1), mul(J.hu, -Rm * 2.1))))));
      o += `<path d="${blobD(hull2(pts))}" fill="${L.hairC}" stroke="${INK}" stroke-width="1.6"/>`;
    }
    // сам череп
    o += `<ellipse cx="${f1(C[0])}" cy="${f1(C[1])}" rx="${f1(R * 0.9)}" ry="${f1(R * 1.06)}" transform="rotate(${f1(rollDeg)} ${pt(C)})" fill="${skin}" stroke="${INK}" stroke-width="${f1(Math.max(1.2, R * 0.08))}"/>`;
    // тень на щеке от света
    const lit = dot(J.hr, cam.light);
    { const sh = onHead(J, Rm, lit > 0 ? -1.1 : 1.1, -0.1, 0.6); if (vis(sh.n) > -0.2) { const p = cam.P(sh.p); o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R * 0.45)}" ry="${f1(R * 0.8)}" transform="rotate(${f1(rollDeg)} ${pt(p)})" fill="${skinD}" opacity=".35"/>`; } }
    const front = vis(J.hf);
    // волосы-шапочка: точки на сфере выше линии роста, видимые зрителю
    const hairCap = (hairline, back, col, out) => {
      const pts = [];
      for (let i = 0; i < 24; i++) for (let j = 0; j < 7; j++) {
        const az = i / 24 * Math.PI * 2, el = -0.6 + j / 6 * 2.17;
        const n = add(add(mul(J.hf, Math.cos(az) * Math.cos(el)), mul(J.hr, Math.sin(az) * Math.cos(el))), mul(J.hu, Math.sin(el)));
        const frontness = Math.cos(az);
        const need = frontness > 0 ? hairline + (1 - frontness) * (back - hairline) * 0.6 : back + 0;
        if (Math.sin(el) >= need - (frontness > 0 ? 0 : 0) && vis(n) > -0.12) pts.push(cam.P(add(J.head, mul(n, Rm * (out || 1.04)))));
      }
      return pts.length > 2 ? `<path d="${blobD(hull2(pts))}" fill="${col}" stroke="${INK}" stroke-width="${f1(Math.max(1.2, R * 0.07))}" stroke-linejoin="round"/>` : '';
    };
    // волосы-шапочка, а поверх — «окно» лица кожей: линия роста волос не наползает на глаза
    { const hs0 = L.hair, hl = { bob: 0.35, crop: 0.5, spiky: 0.38, bun: 0.42, long: 0.38 }[hs0];
      if (hl != null) {
        const back = hs0 === 'bob' || hs0 === 'long' ? -0.55 : -0.25;
        o += hairCap(hl, back, L.hairC, hs0 === 'spiky' ? 1.1 : 1.04);
        if (!L.mask) {
          const wp = [];
          for (let i = 0; i < 17; i++) for (let j = 0; j < 9; j++) {
            const az = -1.25 + i / 16 * 2.5, el = -1.25 + j / 8 * (Math.asin(Math.min(0.99, hl)) + 1.2);
            const fn = Math.cos(az); if (fn < 0.25) continue;
            const need = hl + (1 - fn) * (back - hl) * 0.6; if (Math.sin(el) > need - 0.05) continue;
            const q = onHead(J, Rm, az, el, 1.0); if (vis(q.n) > 0.02) wp.push(cam.P(q.p));
          }
          if (wp.length > 3) o += `<path d="${blobD(hull2(wp))}" fill="${skin}"/>`;
        }
      }
    }
    // лицо — только если смотрит хоть немного к зрителю
    const feat = (az, el, out) => onHead(J, Rm, az, el, out);
    const P = q => cam.P(q.p);
    if (L.mask === 'okame' || L.mask === 'blank') {
      // маска: белая поверхность спереди, нарисованные черты не двигаются
      const pts = [];
      for (let i = 0; i < 20; i++) for (let j = 0; j < 6; j++) { const az = -1.15 + i / 19 * 2.3, el = -1.0 + j / 5 * 1.75; const q = feat(az, el, 1.03); if (vis(q.n) > -0.05) pts.push(P(q)); }
      if (front > -0.05 && pts.length > 3) {
        const mc = L.mask === 'blank' ? '#e8f4f0' : '#f4efe6';
        o += `<path d="${blobD(hull2(pts))}" fill="${mc}" stroke="${INK}" stroke-width="${f1(Math.max(1.2, R * 0.07))}"/>`;
        if (front > 0.15) {
          if (L.mask === 'okame') {
            [-1, 1].forEach(sd => {
              const b = P(feat(sd * 0.36, 0.42, 1.04)), e = feat(sd * 0.38, 0.12, 1.04), ep = P(e), ch = P(feat(sd * 0.48, -0.32, 1.04));
              o += `<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(R * 0.13)}" ry="${f1(R * 0.07)}" fill="#26201c"/>`;
              o += `<path d="M${f1(ep[0] - R * 0.15)} ${f1(ep[1] + R * 0.03)} Q${f1(ep[0])} ${f1(ep[1] - R * 0.13)} ${f1(ep[0] + R * 0.15)} ${f1(ep[1] + R * 0.03)}" stroke="#18120f" stroke-width="${f1(Math.max(1, R * 0.07))}" fill="none" stroke-linecap="round"/>`;
              o += `<ellipse cx="${f1(ch[0])}" cy="${f1(ch[1])}" rx="${f1(R * 0.2)}" ry="${f1(R * 0.12)}" fill="#f09a9a" opacity=".45"/>`;
            });
            const m = P(feat(0, -0.45, 1.04));
            o += `<ellipse cx="${f1(m[0])}" cy="${f1(m[1])}" rx="${f1(R * 0.12)}" ry="${f1(R * 0.07)}" fill="#b8322b"/>`;
          } else {
            [-1, 1].forEach(sd => { const e = P(feat(sd * 0.36, 0.1, 1.04)); o += `<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${f1(R * 0.13)}" ry="${f1(R * 0.09)}" fill="#05070c"/>`; });
            const m = P(feat(0, -0.45, 1.04)), ml = P(feat(-0.25, -0.42, 1.04)), mr = P(feat(0.25, -0.42, 1.04));
            o += `<path d="M${pt(ml)} Q${pt(m)} ${pt(mr)}" stroke="#05070c" stroke-width="${f1(Math.max(1, R * 0.06))}" fill="none"/>`;
          }
        }
        if (L.mask === 'blank') o += `<ellipse cx="${f1(C[0])}" cy="${f1(C[1])}" rx="${f1(R * 1.6)}" ry="${f1(R * 1.7)}" fill="url(#rig-glowG)" style="mix-blend-mode:screen" opacity="${f1(0.5 + 0.2 * Math.sin(t * 3))}"/>`;
      }
    } else if (front > 0.12) {
      const F = face;
      // глаза
      [-1, 1].forEach(sd => {
        const e = feat(sd * 0.36, 0.06, 1.0); const ep = P(e);
        const w = R * 0.2, hgt = R * 0.13 * F.open * (L.old ? 0.75 : 1);
        if (L.shades) return;
        if (F.open > 0.15) {
          o += `<ellipse cx="${f1(ep[0])}" cy="${f1(ep[1])}" rx="${f1(w)}" ry="${f1(Math.max(0.6, hgt))}" transform="rotate(${f1(rollDeg)} ${pt(ep)})" fill="#f6f1ea"/>`;
          const g = add(e.p, add(mul(J.hr, F.gx * Rm * 0.07), mul(J.hu, F.gy * Rm * 0.04)));
          const gp = cam.P(g);
          o += `<circle cx="${f1(gp[0])}" cy="${f1(gp[1])}" r="${f1(Math.max(0.7, Math.min(w, hgt) * 0.85))}" fill="${L.eyeC || '#2a1f19'}"/>`;
        }
        // верхнее веко — линия, при моргании опускается
        const lid = R * 0.13 * F.open * (L.old ? 0.75 : 1);
        o += `<path d="M${f1(ep[0] - w)} ${f1(ep[1])} Q${f1(ep[0])} ${f1(ep[1] - lid * 1.6 - R * 0.02)} ${f1(ep[0] + w)} ${f1(ep[1])}" transform="rotate(${f1(rollDeg)} ${pt(ep)})" stroke="#16121a" stroke-width="${f1(Math.max(1, R * 0.07))}" fill="none" stroke-linecap="round"/>`;
        // брови
        const by = 0.34 + F.brow * 0.08, b0 = P(feat(sd * 0.18, by - sd * 0 - F.knit * 0.05, 1.02)), b1 = P(feat(sd * 0.52, by + F.knit * 0.03, 1.02));
        o += `<path d="M${pt(b0)}L${pt(b1)}" stroke="${L.browC || tone(L.hairC || '#2a2420', -0.1)}" stroke-width="${f1(Math.max(1, R * (L.female ? 0.06 : 0.1)))}" stroke-linecap="round"/>`;
      });
      if (L.shades) {
        const l = P(feat(-0.36, 0.06, 1.05)), rr = P(feat(0.36, 0.06, 1.05));
        o += `<ellipse cx="${f1(l[0])}" cy="${f1(l[1])}" rx="${f1(R * 0.24)}" ry="${f1(R * 0.14)}" fill="#0c0c10"/><ellipse cx="${f1(rr[0])}" cy="${f1(rr[1])}" rx="${f1(R * 0.24)}" ry="${f1(R * 0.14)}" fill="#0c0c10"/><path d="M${pt(l)}L${pt(rr)}" stroke="#0c0c10" stroke-width="${f1(R * 0.06)}"/>`;
      }
      if (L.glasses) [-1, 1].forEach(sd => { const e = P(feat(sd * 0.36, 0.06, 1.06)); o += `<rect x="${f1(e[0] - R * 0.24)}" y="${f1(e[1] - R * 0.17)}" width="${f1(R * 0.48)}" height="${f1(R * 0.34)}" rx="${f1(R * 0.08)}" transform="rotate(${f1(rollDeg)} ${pt(e)})" fill="rgba(200,220,255,.15)" stroke="${L.glasses}" stroke-width="${f1(Math.max(1, R * 0.06))}"/>`; });
      // нос
      const n0 = P(feat(0.02, 0.0, 1.0)), n1 = P(feat(0.04, -0.25, 1.06));
      o += `<path d="M${pt(n0)}L${pt(n1)}" stroke="${tone(skin, -0.3)}" stroke-width="${f1(Math.max(0.8, R * 0.06))}" stroke-linecap="round"/>`;
      if (L.mustache) { const m = P(feat(0, -0.36, 1.03)); o += `<ellipse cx="${f1(m[0])}" cy="${f1(m[1])}" rx="${f1(R * 0.24)}" ry="${f1(R * 0.07)}" transform="rotate(${f1(rollDeg)} ${pt(m)})" fill="${L.mustache}"/>`; }
      // рот: уголки, верхняя и нижняя губа; открыт — тёмный проём
      const mc = feat(0, -0.5, 1.0), ml = P(feat(-0.24, -0.5 + F.smile * 0.08, 1.0)), mr = P(feat(0.24, -0.5 + F.smile * 0.08, 1.0));
      const mcp = P(mc), down = cam.P(add(mc.p, mul(J.hu, -Rm * (0.04 + F.mouth * 0.2)))), upp = cam.P(add(mc.p, mul(J.hu, Rm * 0.02)));
      const lipC = L.lips || tone(skin, -0.38);
      if (F.mouth > 0.08) o += `<path d="M${pt(ml)}Q${pt(upp)} ${pt(mr)}Q${pt([down[0], down[1] + (down[1] - mcp[1]) * 0.5])} ${pt(ml)}Z" fill="#3a1512" stroke="${lipC}" stroke-width="${f1(Math.max(0.8, R * 0.05))}"/>`;
      else o += `<path d="M${pt(ml)}Q${pt([mcp[0], mcp[1] + F.smile * R * 0.1])} ${pt(mr)}" stroke="${lipC}" stroke-width="${f1(Math.max(0.9, R * 0.07))}" fill="none" stroke-linecap="round"/>`;
      if (L.stubble) { const sp = P(feat(0, -0.62, 1.0)); o += `<ellipse cx="${f1(sp[0])}" cy="${f1(sp[1])}" rx="${f1(R * 0.42)}" ry="${f1(R * 0.24)}" fill="${L.stubble === true ? '#5a463a' : L.stubble}" opacity=".28"/>`; }
      if (L.sweat && Math.sin(t * 0.7) > 0.3) { const sw = P(feat(0.62, 0.32, 1.06)); o += `<path d="M${f1(sw[0])} ${f1(sw[1] - R * 0.12)} q${f1(R * 0.08)} ${f1(R * 0.12)} 0 ${f1(R * 0.18)} q${f1(-R * 0.08)} ${f1(-R * 0.06)} 0 ${f1(-R * 0.18)}Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width=".8"/>`; }
    }
    // пряди, пучок, повязки и шапки поверх
    const hs = L.hair;
    if (hs === 'spiky') {
      for (let i = 0; i < 6; i++) { const az = -1.2 + i * 0.48, b = onHead(J, Rm, az, 0.75, 1.0); if (vis(b.n) > -0.3) { const p = cam.P(b.p), q = cam.P(add(b.p, mul(norm(add(b.n, mul(J.hu, 0.6))), Rm * 0.45))); o += `<path d="M${f1(p[0] - R * 0.14)} ${f1(p[1])}L${pt(q)}L${f1(p[0] + R * 0.14)} ${f1(p[1])}Z" fill="${L.hairC}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`; } }
    }
    if (hs === 'bun') { const b = onHead(J, Rm, Math.PI, 0.75, 1.15); const p = cam.P(b.p); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R * 0.42)}" fill="${L.hairC}" stroke="${INK}" stroke-width="1.3"/>`; }
    if (hs === 'sides') [-1, 1].forEach(sd => { const b = onHead(J, Rm, sd * 1.55, -0.05, 1.04); if (vis(b.n) > -0.4) { const p = cam.P(b.p); o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R * 0.16)}" ry="${f1(R * 0.36)}" fill="${L.hairC}" stroke="${INK}" stroke-width="1"/>`; } });
    if (L.band) {
      const pts = []; for (let i = 0; i <= 24; i++) { const q = onHead(J, Rm, -Math.PI + i / 24 * Math.PI * 2, 0.42, 1.08); if (vis(q.n) > 0.05) pts.push(cam.P(q.p)); }
      if (L.band === 'bandana') o += hairCap(0.45, -0.1, '#f2f0ea', 1.07) + hairCap(0.45, -0.1, 'url(#rig-dots)', 1.07).replace(/stroke="[^"]*"/, 'stroke="none"');
      else if (pts.length > 1) o += `<path d="M${pts.map(pt).join('L')}" stroke="${INK}" stroke-width="${f1(R * 0.34)}" fill="none" stroke-linecap="round"/><path d="M${pts.map(pt).join('L')}" stroke="#e9eef2" stroke-width="${f1(R * 0.26)}" fill="none" stroke-linecap="round"/><path d="M${pts.map(pt).join('L')}" stroke="#3d6fa8" stroke-width="${f1(R * 0.1)}" stroke-dasharray="${f1(R * 0.15)} ${f1(R * 0.25)}" fill="none"/>`;
    }
    if (L.hat) o += hat(cam, J, L, R, Rm, vis);
    return o;
  }

  function hat(cam, J, L, R, Rm, vis) {
    const ring = (h, rad, n) => { const P = []; for (let i = 0; i < (n || 20); i++) { const a = i / (n || 20) * Math.PI * 2; P.push(cam.P(add(J.head, add(add(mul(J.hf, Math.cos(a) * rad), mul(J.hr, Math.sin(a) * rad)), mul(J.hu, h))))); } return P; };
    const sw = f1(Math.max(1.2, R * 0.07)), c = L.hatC;
    let o = '';
    const camAbove = dot(J.hu, norm(sub(cam.e, J.head))) > 0;
    if (L.hat === 'fedora') {
      const brim = ring(Rm * 0.45, Rm * 1.75, 24), crown = hull2(ring(Rm * 0.45, Rm * 0.98).concat(ring(Rm * 1.15, Rm * 0.86)));
      if (!camAbove) o += `<path d="${blobD(crown)}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
      o += `<path d="${blobD(brim)}" fill="${tone(c, camAbove ? 0.05 : -0.15)}" stroke="${INK}" stroke-width="${sw}"/>`;
      if (camAbove || true) o += `<path d="${blobD(crown)}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
      const band = ring(Rm * 0.6, Rm * 0.99, 24).filter((p, i) => { const a = i / 24 * Math.PI * 2; return vis(add(mul(J.hf, Math.cos(a)), mul(J.hr, Math.sin(a)))) > 0; });
      if (band.length > 1) o += `<path d="M${band.map(pt).join('L')}" stroke="#151413" stroke-width="${f1(R * 0.2)}" fill="none"/>`;
    } else if (L.hat === 'chef') {
      o += `<path d="${blobD(hull2(ring(Rm * 0.35, Rm * 1.02).concat(ring(Rm * 1.9, Rm * 1.1))))}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
    } else if (L.hat === 'cap' || L.hat === 'helmet') {
      const dome = hull2(ring(Rm * 0.4, Rm * 1.06).concat(ring(Rm * 0.95, Rm * 0.75)).concat([cam.P(add(J.head, mul(J.hu, Rm * 1.12)))]));
      // козырёк: полукруг впереди
      const vis_ = []; for (let i = -6; i <= 6; i++) { const a = i / 6 * 1.1; vis_.push(cam.P(add(J.head, add(add(mul(J.hf, Math.cos(a) * Rm * (L.hat === 'helmet' ? 1.25 : 1.6)), mul(J.hr, Math.sin(a) * Rm * 1.05)), mul(J.hu, Rm * 0.38))))); }
      vis_.push(cam.P(add(J.head, add(mul(J.hr, Rm * 0.95), mul(J.hu, Rm * 0.4))))); vis_.push(cam.P(add(J.head, add(mul(J.hr, -Rm * 0.95), mul(J.hu, Rm * 0.4)))));
      const visorFirst = !camAbove || vis(J.hf) < 0;
      const domeD = `<path d="${blobD(dome)}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`, visD = `<path d="${blobD(hull2(vis_))}" fill="${tone(c, -0.25)}" stroke="${INK}" stroke-width="${sw}"/>`;
      o += visorFirst ? visD + domeD : domeD + visD;
      if (L.hat === 'cap' && vis(J.hf) > 0.2) { const b = cam.P(add(J.head, add(mul(J.hf, Rm * 1.04), mul(J.hu, Rm * 0.62)))); o += `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(R * 0.13)}" fill="#d9b44a" stroke="${INK}" stroke-width=".8"/>`; }
    }
    return o;
  }

  function draw(cam, a, J, face, t) {
    const L = a.look, s = a.s, bulk = L.bulk || 1;
    const toCam = norm(sub(cam.e, J.chest));
    const W = p => J.W(p), Wd = d => J.Wd(d);
    // все суставы — в мир
    const w = {};
    ['pel', 'hipL', 'hipR', 'chest', 'shL', 'shR', 'neck', 'head'].forEach(k => { w[k] = W(J[k]); });
    const arm = A => ({ sh: W(A.sh), el: W(A.el), wr: W(A.wr), hand: W(A.hand), dir: norm(Wd(A.dir)), curl: A.curl, side: A.side });
    const leg = G => ({ hip: W(G.hip), knee: W(G.knee), ank: W(G.ank), toe: W(G.toe), side: G.side });
    const aL = arm(J.armL), aR = arm(J.armR), lL = leg(J.legL), lR = leg(J.legR);
    const hf = norm(Wd(J.hf)), hu = norm(Wd(J.hu)), hr = norm(Wd(J.hr)), uf = norm(Wd(J.uf)), uu = norm(Wd(J.uu)), ur = norm(Wd(J.ur));
    const HJ = { head: w.head, hf, hu, hr };
    const sleeve = L.sleeve || L.top, pants = L.pants;
    let o = '';
    // тень на полу
    { const c = [a.x, (a.y || 0) + 0.003, a.z], pts = []; for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2; pts.push(cam.P([c[0] + Math.cos(an) * 0.34 * s, c[1], c[2] + Math.sin(an) * 0.22 * s])); } o += `<path d="${polyD(pts)}" fill="url(#rig-shadow)" opacity="${a.shadowOp != null ? a.shadowOp / 0.42 : 1}"/>`; }
    const dL = cam.depth(aL.sh), dR = cam.depth(aR.sh), farSide = dL > dR ? -1 : 1, side3 = Math.abs(dL - dR) > 0.11 * s;
    const legD = G => {
      const lower = L.skirt && !L.coat ? L.pants : pants;
      let g = capsule(cam, [[G.hip, G.knee, 0.15 * s * bulk], [G.knee, G.ank, 0.11 * s * bulk]], pants, 2);
      g += capsule(cam, [[lerp3(G.ank, G.toe, -0.15), lerp3(G.ank, G.toe, 0.85), 0.115 * s]], L.shoes, 1.8);
      return g;
    };
    const armD = A => {
      const ss = L.sleeveShort;
      let g = capsule(cam, [[A.sh, A.el, 0.1 * s * bulk]], sleeve, 2) + capsule(cam, [[A.el, A.wr, 0.085 * s * bulk]], ss ? L.skin : sleeve, 2);
      if (ss) g += capsule(cam, [[A.sh, lerp3(A.sh, A.el, 0.7), 0.11 * s * bulk]], sleeve, 1.6);
      g += hand(cam, { hand: A.hand, dir: A.dir, curl: A.curl, side: A.side, sc: s, color: L.hand || L.skin }, L, toCam);
      return g;
    };
    const fa = farSide < 0 ? aL : aR, na = farSide < 0 ? aR : aL, fl = farSide < 0 ? lL : lR, nl = farSide < 0 ? lR : lL;
    if (side3) o += armD(fa) + propD(cam, a, fa, t, 'far');
    o += legD(fl) + legD(nl);
    // торс: оболочка плеч, груди и бёдер с толщиной спереди-сзади
    const F = 0.1 * s * bulk;
    const tp = [];
    [[w.shL, -1], [w.shR, 1]].forEach(([p, sd]) => [F * 0.9, -F * 0.9].forEach(dz => { tp.push(add(add(p, mul(uf, dz)), add(mul(ur, sd * 0.03 * s), mul(uu, 0.02 * s)))); }));
    [[w.hipL, -1], [w.hipR, 1]].forEach(([p, sd]) => [F, -F].forEach(dz => { tp.push(add(add(p, mul(uf, dz)), mul(ur, sd * 0.045 * s))); }));
    [F * 1.1, -F].forEach(dz => tp.push(add(w.chest, mul(uf, dz))));
    // полы плаща/пиджака: от бёдер к коленям, следуют за ногами; вместе с торсом — одна фигура без шва
    if (L.coat === 'knee' || L.coat === 'thigh' || L.skirt) {
      const kk = L.coat === 'knee' ? 1.05 : L.skirt ? 0.9 : 0.42;
      [lL, lR].forEach(G => { const k = lerp3(G.hip, G.knee, kk), sd = G.side; [0.12 * s, -0.1 * s].forEach(dz => tp.push(add(add(k, [0, -0.03 * s, 0]), add(mul(uf, dz), mul(ur, sd * 0.085 * s))))); });
    }
    o += `<path d="${blobD(hull2(tp.map(cam.P)))}" fill="${L.skirt && L.coat === 'hip' ? L.skirt : L.top}" stroke="${INK}" stroke-width="2.2"/>`;
    if (L.coat === 'knee' || L.coat === 'thigh' || L.skirt) {
      // шов полы спереди
      if (dot(uf, toCam) > 0.25 && !L.skirt) { const a0 = cam.P(add(w.pel, mul(uf, F * 1.08))), a1 = cam.P(add(lerp3(lerp3(lL.hip, lL.knee, L.coat === 'knee' ? 1 : 0.4), lerp3(lR.hip, lR.knee, L.coat === 'knee' ? 1 : 0.4), 0.5), mul(uf, 0.12 * s))); o += `<path d="M${pt(a0)}L${pt(a1)}" stroke="${INK}" stroke-width="1.2" opacity=".7"/>`; }
      if (L.belt && dot(uf, toCam) > 0.2) { const b0 = cam.P(add(add(w.pel, mul(uf, F * 1.05)), mul(ur, -0.14 * s))), b1 = cam.P(add(add(w.pel, mul(uf, F * 1.05)), mul(ur, 0.14 * s))); o += `<path d="M${pt(b0)}L${pt(b1)}" stroke="${L.belt}" stroke-width="${f1(cam.px(w.pel, 0.04 * s))}"/>`; }
    }
    // перед: рубашка, галстук, фартук, жилет, пуговицы — только если человек к нам лицом
    const fr = dot(uf, toCam);
    if (fr > 0.15) {
      const fp = (x, y, k) => cam.P(add(add(add(w.pel, mul(uu, y * s)), mul(ur, x * s)), mul(uf, F * (k || 1.08))));
      if (L.shirt) o += `<path d="M${pt(fp(-0.06, 0.5))}L${pt(fp(0, 0.34))}L${pt(fp(0.06, 0.5))}Z" fill="${L.shirt}" stroke="${INK}" stroke-width="1"/>`;
      if (L.tie) o += `<path d="M${pt(fp(-0.012, 0.47))}L${pt(fp(0.012, 0.47))}L${pt(fp(0.02, 0.22))}L${pt(fp(0, 0.19))}L${pt(fp(-0.02, 0.22))}Z" fill="${L.tie}" stroke="${INK}" stroke-width=".8"/>`;
      if (L.coat === 'knee' && L.mask === 'okame') o += `<path d="M${pt(fp(-0.16, 0.5))}L${pt(fp(-0.03, 0.3))}L${pt(fp(-0.02, 0.0))}M${pt(fp(0.16, 0.5))}L${pt(fp(0.03, 0.3))}L${pt(fp(0.02, 0.0))}" stroke="${INK}" stroke-width="1.4" fill="none"/>`;
      if (L.vest) o += `<path d="M${pt(fp(-0.17, 0.46))}L${pt(fp(-0.05, 0.42))}L${pt(fp(-0.05, -0.02))}L${pt(fp(-0.16, -0.02))}ZM${pt(fp(0.17, 0.46))}L${pt(fp(0.05, 0.42))}L${pt(fp(0.05, -0.02))}L${pt(fp(0.16, -0.02))}Z" fill="${L.vest}" stroke="${INK}" stroke-width="1.2"/><path d="M${pt(fp(-0.16, 0.18))}L${pt(fp(-0.05, 0.18))}M${pt(fp(0.16, 0.18))}L${pt(fp(0.05, 0.18))}" stroke="#e6e9ee" stroke-width="${f1(cam.px(w.chest, 0.03 * s))}"/>`;
      if (L.apron) { const ky = L.coat === 'hip' ? -0.42 : -0.3; o += `<path d="M${pt(fp(-0.12, 0.36))}L${pt(fp(0.12, 0.36))}L${pt(fp(0.17, ky, 1.4))}L${pt(fp(-0.17, ky, 1.4))}Z" fill="${L.apron}" stroke="${INK}" stroke-width="1.4"/>`; }
      if (L.buttons) [0.38, 0.26, 0.14].forEach(y => { [-0.05, 0.05].forEach(x => { const b = fp(x, y, 1.1); o += `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(Math.max(0.7, cam.px(w.chest, 0.012 * s)))}" fill="${L.buttons}"/>`; }); });
      if (L.zip) o += `<path d="M${pt(fp(0, 0.48))}L${pt(fp(0, -0.02))}" stroke="${L.zip}" stroke-width="1.2"/>`;
      if (L.badge) { const b = fp(-0.08, 0.2, 1.12); o += `<rect x="${f1(b[0] - 2)}" y="${f1(b[1] - 2)}" width="4" height="5" fill="#e9e2cf" stroke="${INK}" stroke-width=".6"/>`; }
      if (L.chain) o += `<path d="M${pt(fp(-0.17, 0.46))}Q${pt(fp(0, 0.3))} ${pt(fp(0.17, 0.46))}" stroke="${L.chain}" stroke-width="2" stroke-dasharray="2 2" fill="none"/>`;
    }
    if (L.phones) { const c = cam.P(add(w.neck, mul(uf, 0.04 * s))); o += `<path d="M${f1(c[0] - cam.px(w.neck, 0.09 * s))} ${f1(c[1])} q${f1(cam.px(w.neck, 0.09 * s))} ${f1(cam.px(w.neck, 0.08 * s))} ${f1(cam.px(w.neck, 0.18 * s))} 0" stroke="${L.phones}" stroke-width="${f1(cam.px(w.neck, 0.035 * s))}" fill="none"/>`; }
    if (!side3) o += propD(cam, a, fa, t, 'far') + armD(fa);
    // шея и голова
    o += capsule(cam, [[w.neck, add(w.head, mul(hu, -0.08 * s)), 0.07 * s]], L.mask === 'blank' ? '#16203a' : L.skin, 1.6);
    const headSvg = drawHead(cam, a, HJ, face, t);
    const handNear = armD(na) + propD(cam, a, na, t, 'near');
    // если ближняя рука поднята к лицу — рисуем её поверх головы
    o += (cam.depth(na.hand) < cam.depth(w.head) - 0.05 * s && na.hand[1] > w.neck[1] - 0.1) ? headSvg + handNear : handNear + headSvg;
    if (a.prop && a.prop.kind === 'umbrella') o += umbrella(cam, a, a.prop.side < 0 ? aL : aR, t);
    return o;
  }

  // реквизит в руке
  function propD(cam, a, A, t, layer) {
    const p = a.prop; if (!p || (p.side || 1) !== A.side || p.kind === 'umbrella') return '';
    const s = a.s, h = A.hand;
    if (p.kind === 'lantern') {
      // фонарь висит на дужке и качается как маятник
      const sw = Math.sin(t * 2.1) * 0.12 + (a.speed || 0) * 0.15 * Math.sin(t * 6);
      const top = add(h, [0, -0.03 * s, 0]), dir = norm([Math.sin(sw) * 0.4, -1, Math.sin(sw * 0.6) * 0.2]);
      const body = add(top, mul(dir, 0.16 * s));
      const P0 = cam.P(top), P1 = cam.P(body), R = cam.px(body, 0.06 * s), H = cam.px(body, 0.13 * s);
      const ang = Math.atan2(P1[0] - P0[0], P1[1] - P0[1]) * -180 / Math.PI;
      const fl = 0.75 + 0.25 * Math.sin(t * 17) * Math.sin(t * 7.3);
      return `<path d="M${pt(P0)}L${pt(P1)}" stroke="#8a6a2a" stroke-width="1.4"/><g transform="rotate(${f1(ang)} ${pt(P1)})"><ellipse cx="${f1(P1[0])}" cy="${f1(P1[1])}" rx="${f1(R * 2.6)}" ry="${f1(R * 2.6)}" fill="url(#rig-glowR)" opacity="${f1(fl)}" style="mix-blend-mode:screen"/><rect x="${f1(P1[0] - R)}" y="${f1(P1[1])}" width="${f1(R * 2)}" height="${f1(H)}" rx="${f1(R * 0.3)}" fill="#e8402c" stroke="${INK}" stroke-width="1.2" opacity="${f1(0.85 + 0.15 * fl)}"/><rect x="${f1(P1[0] - R * 1.2)}" y="${f1(P1[1] - R * 0.3)}" width="${f1(R * 2.4)}" height="${f1(R * 0.4)}" fill="#c9a24a" stroke="${INK}" stroke-width="1"/><rect x="${f1(P1[0] - R * 1.2)}" y="${f1(P1[1] + H)}" width="${f1(R * 2.4)}" height="${f1(R * 0.4)}" fill="#c9a24a" stroke="${INK}" stroke-width="1"/></g>`;
    }
    if (p.kind === 'notebook') {
      const c = cam.P(h), w = cam.px(h, 0.1 * s), hh = cam.px(h, 0.14 * s);
      return `<rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - hh * 0.7)}" width="${f1(w)}" height="${f1(hh)}" fill="#f2efe6" stroke="${INK}" stroke-width="1"/><path d="M${f1(c[0] - w * 0.35)} ${f1(c[1] - hh * 0.4)}h${f1(w * 0.7)}M${f1(c[0] - w * 0.35)} ${f1(c[1] - hh * 0.15)}h${f1(w * 0.6)}" stroke="#888" stroke-width=".8"/>`;
    }
    if (p.kind === 'pot') {
      const b = add(h, [0, -0.1 * s, 0]), c = cam.P(b), r = cam.px(b, 0.06 * s);
      return `<path d="M${f1(c[0] - r)} ${f1(c[1] - r)} L${f1(c[0] + r)} ${f1(c[1] - r)} L${f1(c[0] + r * 1.3)} ${f1(c[1] + r * 1.2)} L${f1(c[0] - r * 1.3)} ${f1(c[1] + r * 1.2)}Z" fill="#c9d1d6" stroke="${INK}" stroke-width="1.2"/><rect x="${f1(c[0] - r * 1.3)} " y="${f1(c[1] + r * 0.4)}" width="${f1(r * 2.6)}" height="${f1(r * 0.8)}" fill="#3a2414"/>`;
    }
    if (p.kind === 'rag' || p.kind === 'knife') {
      const c = cam.P(h), r = cam.px(h, 0.05 * s);
      if (p.kind === 'rag') return `<path d="M${f1(c[0] - r)} ${f1(c[1])} q${f1(r)} ${f1(r * 1.6)} ${f1(r * 2)} 0 l${f1(-r * 0.3)} ${f1(r * 1.4)} q${f1(-r)} ${f1(r * 0.6)} ${f1(-r * 1.5)} 0Z" fill="#e8e1cf" stroke="${INK}" stroke-width="1"/>`;
      const e = cam.P(add(h, mul(A.dir, 0.2 * s)));
      return `<path d="M${pt(c)}L${pt(e)}" stroke="#d8dde2" stroke-width="${f1(r * 0.7)}" stroke-linecap="round"/><path d="M${pt(c)}L${pt(e)}" stroke="${INK}" stroke-width=".6" opacity=".5"/>`;
    }
    if (p.kind === 'briefcase') {
      const b = add(h, [0, -0.17 * s, 0]), c = cam.P(b), w = cam.px(b, 0.22 * s), hh = cam.px(b, 0.16 * s);
      return `<rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - hh / 2)}" width="${f1(w)}" height="${f1(hh)}" rx="2" fill="#3a2414" stroke="${INK}" stroke-width="1.2"/>`;
    }
    if (p.kind === 'flashlight') {
      const e = add(h, mul(A.dir, 0.12 * s)), c = cam.P(h), ce = cam.P(e), far = cam.P(add(e, mul(A.dir, 3)));
      const w = cam.px(e, 0.5);
      return `<path d="M${pt(ce)}L${f1(far[0] - w)} ${f1(far[1])}L${f1(far[0] + w)} ${f1(far[1])}Z" fill="#fff6d0" opacity=".12"/><path d="M${pt(c)}L${pt(ce)}" stroke="#2a2a2e" stroke-width="${f1(cam.px(h, 0.04 * s))}" stroke-linecap="round"/>`;
    }
    return '';
  }
  function umbrella(cam, a, A, t) {
    const s = a.s, h = A.hand, top = add(h, [0.05 * s * A.side, 0.72 * s, 0.02]);
    const sway = Math.sin(t * 1.3) * 0.03;
    const tip = add(top, [sway, 0.12 * s, 0]);
    const rim = [], ribs = [];
    for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; const q = add(top, [Math.cos(an) * 0.5 * s + sway, -0.12 * s, Math.sin(an) * 0.5 * s]); rim.push(cam.P(q)); if (i % 2 === 0) ribs.push(q); }
    const col = a.prop.color || '#dfe8f0', op = a.prop.clear ? 0.38 : 0.95;
    const canopy = hull2(rim.concat([cam.P(tip)]));
    let o = `<path d="M${pt(cam.P(h))}L${pt(cam.P(tip))}" stroke="#c9cdd2" stroke-width="1.6"/>`;
    o += `<path d="${blobD(canopy)}" fill="${col}" opacity="${op}" stroke="${a.prop.clear ? '#8aa0b8' : INK}" stroke-width="1.4"/>`;
    ribs.forEach(q => { o += `<path d="M${pt(cam.P(tip))}L${pt(cam.P(q))}" stroke="${a.prop.clear ? '#8aa0b8' : tone(col, -0.3)}" stroke-width=".9" opacity=".8"/>`; });
    return o;
  }

  /* ================= ПОВЕДЕНИЕ ================= */
  // Актёр: { id, look, x, z, yaw(град), script:[...], mood, prop, greet }
  // шаги сценария: {wait}, {walk:[x,z], speed}, {face:град|'cam'}, {look:[x,y,z]|'cam', t}, {wave}, {talk}, {anim:'wipe'|'write'|'cross'|'crouch'|'scratch'|'point'|'nod'|'shrug'|'stir'|'watch'|'hips'|'sit'|'eat'|'grab'|'struggle'|'hold', t}
  function Actor(def, cam) {
    const L = typeof def.look === 'string' ? LOOKS[def.look] : def.look;
    const a = Object.assign({ yaw: 0 }, def);
    const name = typeof def.look === 'string' ? def.look : null;
    const model = name && window.Fig3D && Fig3D.ok ? Fig3D.body(name, def.h) : null;
    a.look = L; a.s = (model ? model.h : def.h || L.h) / 1.75; a.cam = cam;
    a.body = model || standardBody(a.s, L); a.fit = fitOf(a.body, a.s);
    a.yaw = ((def.yaw != null ? def.yaw : 180) * Math.PI / 180);
    a.speed = 0; a.phase = Math.random() * 6; a.step = 0; a.stepT = 0;
    a.cur = null; a.blinkT = 1 + Math.random() * 3; a.blink = 0; a.gaze = [0, 0]; a.gazeT = 0; a.seed = Math.random() * 100;
    a.mouth = 0; a.talkT = 0;
    a.script = (def.greet ? [{ look: 'cam', t: 0.6 }, { wave: 1 }] : []).concat(def.script || [{ wait: 4 }]);
    a.loopFrom = def.greet ? 2 : 0;
    a.sm = { hand: { L: [-0.24, -0.08, 0.03], R: [0.24, -0.08, 0.03] }, curl: { L: 0.5, R: 0.5 }, head: { yaw: 0, pitch: 0, tilt: 0 }, lean: 0, twist: 0, crouch: 0, sitY: null, smile: 0, brow: 0, knit: 0 };
    return a;
  }
  const cycleAt = (a, k) => a.script[k];

  function headToward(a, target) {
    // угол поворота головы к точке мира в системе корпуса
    const B = a.body, hx = a.x, hz = a.z, sitY = a.sm && a.sm.sitY, dy = target[1] - ((sitY != null ? sitY : B.pel) + B.neck[1] + B.head[1] + (a.y || 0));
    const dx = target[0] - hx, dz = target[2] - hz;
    let yaw = Math.atan2(dx, dz) - a.yaw; while (yaw > Math.PI) yaw -= 2 * Math.PI; while (yaw < -Math.PI) yaw += 2 * Math.PI;
    const pitch = -Math.atan2(dy, Math.hypot(dx, dz));
    return { yaw: clamp(yaw, -1.2, 1.2), pitch: clamp(pitch, -0.5, 0.6), body: yaw };
  }

  function update(a, t, dt, ctx) {
    const s = a.s, step = a.script[a.step];
    // опущенные руки: почти выпрямлены и чуть в стороне от тела (в единицах стандартного тела)
    const B = a.body, restY = (B.sh[1] - (B.ua + B.fa + B.hand) * 0.968) / a.fit.y / s, restX = (B.sh[0] + 0.052 * s) / a.fit.x / s;
    const T = { hand: { L: [-restX - Math.sin(t * 0.9 + a.seed) * 0.008, restY, 0.04], R: [restX + Math.sin(t * 0.8 + a.seed) * 0.008, restY, 0.04] }, curl: { L: 0.55, R: 0.55 }, head: { yaw: 0, pitch: 0.05, tilt: 0 }, lean: 0, twist: 0, crouch: 0, sitY: null, smile: a.mood === 'happy' ? 0.6 : a.mood === 'grumpy' ? -0.3 : 0.1, brow: a.mood === 'scared' ? 0.6 : 0, knit: a.mood === 'grumpy' || a.mood === 'nervous' ? 0.6 : 0 };
    // в системе верха тела кисти задаются от таза: x — вбок, y — от таза вверх, z — вперёд
    const hy = v => v * s;
    T.hand.L = [T.hand.L[0] * s, hy(T.hand.L[1]), T.hand.L[2] * s]; T.hand.R = [T.hand.R[0] * s, hy(T.hand.R[1]), T.hand.R[2] * s];
    let walking = false, talking = ctx.speaking === a.id || a.talkT > 0;
    a.stepT += dt;
    const next = () => { a.step++; a.stepT = 0; if (a.step >= a.script.length) a.step = a.loopFrom; };
    let look = null;
    if (step) {
      if (step.stance !== undefined) { a.stance = step.stance; next(); }
      else if (step.wait != null) { if (a.stepT > step.wait) next(); }
      else if (step.walk) {
        const [tx, tz] = step.walk, dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
        const want = Math.atan2(dx, dz); let dy = want - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        a.yaw += dy * Math.min(1, dt * 5);
        const v = (step.speed || 1.1) * Math.min(1, d / 0.35) * clamp(1 - Math.abs(dy) * 0.8, 0.25, 1);
        a.speed = lerp(a.speed, v, Math.min(1, dt * 4));
        if (d < 0.04) { a.speed = 0; next(); }
        walking = true;
      } else if (step.face != null) {
        let want = step.face === 'cam' ? Math.atan2(a.cam.e[0] - a.x, a.cam.e[2] - a.z) : step.face * Math.PI / 180;
        let dy = want - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        a.yaw += dy * Math.min(1, dt * 3.5);
        if (Math.abs(dy) > 0.15) { walking = true; a.speed = lerp(a.speed, 0.35, dt * 4); a.turning = true; }
        else a.speed = lerp(a.speed, 0, Math.min(1, dt * 6));
        if (Math.abs(dy) < 0.03 || a.stepT > 3) next();
      } else {
        const tt = step.t != null ? step.t : 2.5;
        if (step.look) look = step.look === 'cam' ? a.cam.e : step.look;
        if (step.say) talking = true;
        if (step.wave) { const wh = a.prop && (a.prop.side || 1) > 0 ? 'L' : 'R', sg = wh === 'L' ? -1 : 1; T.hand[wh] = [sg * (0.32 + Math.sin(a.stepT * 9) * 0.07) * s, 0.82 * s, 0.12 * s]; T.curl[wh] = 0; T.smile = 0.9; T.brow = 0.5; look = a.cam.e; if (a.stepT > (step.t || 2)) next(); }
        else if (step.talk) { talking = true; if (a.stepT > (step.t || 3)) next(); if (step.to) look = ctx.posOf(step.to); }
        else if (step.anim) {
          const k = step.anim, u = a.stepT;
          if (k === 'wipe') { T.hand.R = [(0.08 + Math.sin(u * 3.2) * 0.14) * s, (step.y != null ? step.y : 0.12) * s, (0.38 + Math.cos(u * 3.2) * 0.06) * s]; T.curl.R = 0.4; T.lean = 0.25; T.head.pitch = 0.45; T.hand.L = [-0.14 * s, 0.14 * s, 0.32 * s]; T.curl.L = 0.3; }
          else if (k === 'write') { T.hand.L = [-0.06 * s, 0.32 * s, 0.3 * s]; T.hand.R = [(0.03 + Math.sin(u * 7) * 0.015) * s, (0.33 + Math.sin(u * 13) * 0.008) * s, 0.31 * s]; T.curl.R = 0.8; T.curl.L = 0.2; T.head.pitch = 0.5; }
          else if (k === 'cross') { T.hand.L = [0.13 * s, 0.31 * s, 0.17 * s]; T.hand.R = [-0.13 * s, 0.27 * s, 0.2 * s]; T.curl.L = T.curl.R = 0.75; }
          else if (k === 'hips') { T.hand.L = [-0.27 * s, 0.05 * s, 0.02 * s]; T.hand.R = [0.27 * s, 0.05 * s, 0.02 * s]; T.curl.L = T.curl.R = 0.9; }
          else if (k === 'crouch') { T.crouch = smooth(Math.min(1, u / 0.8)) * (u < tt - 0.8 ? 1 : smooth(Math.max(0, (tt - u) / 0.8))); T.head.pitch = a.body.name ? 0.28 : 0.55; T.hand.R = [0.12 * s, -0.25 * s, 0.38 * s]; T.hand.L = [-0.16 * s, 0.0 * s, 0.3 * s]; T.curl.R = 0.2; }
          else if (k === 'scratch') { T.hand.R = [0.19 * s, 0.68 * s, 0.04 * s]; T.hand.R[1] += Math.sin(u * 14) * 0.01 * s; T.curl.R = 0.7; T.head.tilt = -0.15; T.head.pitch = -0.1; }
          else if (k === 'point') { T.hand.R = [0.26 * s, 0.42 * s, 0.5 * s]; T.curl.R = 0.75; look = step.at || look; }
          else if (k === 'nod') { T.head.pitch = 0.1 + Math.max(0, Math.sin(u * 7)) * 0.2; }
          else if (k === 'shrug') { const q = Math.max(0, Math.sin(u * 2.5)); a.shr = q * 0.05; T.hand.L = [-0.3 * s, (0.15 + q * 0.12) * s, 0.2 * s]; T.hand.R = [0.3 * s, (0.15 + q * 0.12) * s, 0.2 * s]; T.curl.L = T.curl.R = 0.1; T.head.tilt = q * 0.15; T.brow = q; }
          else if (k === 'stir') { T.hand.R = [(0.12 + Math.cos(u * 4) * 0.06) * s, 0.15 * s, (0.4 + Math.sin(u * 4) * 0.05) * s]; T.curl.R = 0.9; T.head.pitch = 0.45; T.lean = 0.15; }
          else if (k === 'watch') { T.hand.L = [-0.05 * s, 0.38 * s, 0.25 * s]; T.curl.L = 0.7; T.hand.R = [0.06 * s, 0.4 * s, 0.25 * s]; T.head.pitch = 0.5; T.head.yaw = -0.2; }
          else if (k === 'sit') { T.sitY = (step.y || 0.78); }
          else if (k === 'chair' || k === 'dread') {
            // в кресле: стопы на полу, кисти на подлокотниках (подлокотники — в метрах модели кресла)
            const m = a.body.k || 1, fit = a.fit, on = (sd, y, z) => [sd * 0.262 * m / fit.x, (y * m - 0.55 * m) / fit.y, z * m / fit.z];
            T.sitY = 0.55 * m; T.chair = true;
            T.hand.L = on(-1, 0.7, 0.15); T.hand.R = on(1, 0.7, 0.15); T.curl.L = T.curl.R = 0.4; T.lean = -0.04;
            if (k === 'dread') { T.curl.L = T.curl.R = 1; T.lean = -0.13; T.head.pitch = -0.2; T.head.tilt = 0.1; T.shrugging = 0.045; T.brow = 0.9; T.knit = 0.7; a.dread = 1; }
          }
          else if (k === 'eat') { T.sitY = (step.y || 0.78); const q = Math.max(0, Math.sin(u * 1.6)); T.hand.R = [0.08 * s, (0.3 + q * 0.32) * s, (0.32 - q * 0.17) * s]; T.curl.R = 0.8; T.hand.L = [-0.12 * s, 0.33 * s, 0.35 * s]; T.head.pitch = 0.3 - q * 0.2; T.mouthBias = q > 0.8 ? 0.4 : 0; }
          else if (k === 'grab') { T.hand.R = [0.1 * s, 0.4 * s, 0.45 * s]; T.hand.L = [-0.05 * s, 0.35 * s, 0.42 * s]; T.curl.L = T.curl.R = 0.95; T.lean = -0.1 + Math.sin(u * 5) * 0.04; T.knit = 0.8; T.brow = -0.2; }
          else if (k === 'struggle') { T.hand.L = [(-0.3 + Math.sin(u * 4) * 0.08) * s, (0.38 + Math.sin(u * 6) * 0.1) * s, 0.2 * s]; T.hand.R = [0.2 * s, 0.3 * s, -0.2 * s]; T.twist = Math.sin(u * 3.3) * 0.35; T.lean = 0.12; T.head.yaw = Math.sin(u * 2.7) * 0.6; T.curl.L = 0.9; }
          else if (k === 'hold') { T.hand.R = [0.24 * s, 0.17 * s, 0.14 * s]; T.curl.R = 0.95; }
          else if (k === 'lean') { T.hand.L = [-0.2 * s, 0.2 * s, 0.35 * s]; T.hand.R = [0.2 * s, 0.2 * s, 0.35 * s]; T.lean = 0.35; T.curl.L = T.curl.R = 0.3; }
          if (u > tt) next();
        } else if (step.look) { if (a.stepT > tt) next(); }
        else next();
      }
    }
    if (!walking) a.speed = lerp(a.speed, 0, Math.min(1, dt * 6));
    // постоянная поза из определения (например, кисть с фонарём)
    if (a.prop && a.prop.kind === 'lantern') { T.hand.R = [0.2 * s, 0.28 * s, 0.22 * s]; T.curl.R = 0.95; }
    if (a.prop && a.prop.kind === 'umbrella') { const sd = a.prop.side || 1, k = sd < 0 ? 'L' : 'R'; T.hand[k] = [sd * 0.1 * s, 0.4 * s, 0.2 * s]; T.curl[k] = 1; }
    if (a.prop && (a.prop.kind === 'briefcase' || a.prop.kind === 'pot') && !step?.anim) { T.curl.R = 0.95; }
    // разговор: рот, кивки, жесты свободной рукой
    if (talking) {
      a.mouthT = (a.mouthT || 0) + dt;
      const m = Math.max(0, Math.sin(a.mouthT * 13) * 0.6 + Math.sin(a.mouthT * 7.3 + 1) * 0.4);
      a.mouthTarget = m > 0.35 ? m : 0;
      T.head.pitch += Math.sin(a.mouthT * 2.2) * 0.06; T.head.tilt += Math.sin(a.mouthT * 1.3) * 0.05; T.brow += Math.max(0, Math.sin(a.mouthT * 1.7)) * 0.5;
      if (!step?.anim && !step?.wave && !walking && !a.prop) { const g = Math.sin(a.mouthT * 1.1); if (g > 0) { T.hand.R = [0.2 * s, (0.25 + g * 0.12) * s, (0.25 + g * 0.06) * s]; T.curl.R = 0.25; } }
      if (!look && step?.to) look = ctx.posOf(step.to);
    } else a.mouthTarget = T.mouthBias || 0;
    // постоянная осанка из определения: кисти (в единицах стандартного тела), пальцы, голова, наклон
    if (a.stance) {
      const S = a.stance;
      ['L', 'R'].forEach(h => { if (S.hand && S.hand[h]) T.hand[h] = S.hand[h].map(v => v * s); if (S.curl) T.curl[h] = S.curl[h]; });
      Object.assign(T.head, S.head);
      if (S.lean != null) T.lean = S.lean;
    }
    // взгляд: цель или осматривается сам
    a.gazeT -= dt;
    if (a.gazeT <= 0) { a.gazeT = (a.mood === 'nervous' ? 0.6 : 1.4) + Math.random() * 2.2; a.gaze = [(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 0.8]; a.idleLook = Math.random() < 0.35 ? (Math.random() - 0.5) * (a.mood === 'nervous' ? 1.6 : 1.0) : 0; }
    if (look) { const h = headToward(a, look); T.head.yaw = h.yaw; T.head.pitch = h.pitch; if (Math.abs(h.body) > 1.1 && !walking) T.twist = clamp(h.body - Math.sign(h.body) * 1.1, -0.5, 0.5); }
    else if (!walking) T.head.yaw += a.idleLook || 0;
    // моргание
    a.blinkT -= dt; if (a.blinkT <= 0) { a.blink = 0.16; a.blinkT = 1.8 + Math.random() * 3.5; }
    a.blink = Math.max(0, a.blink - dt);
    // походка
    const sm = a.sm, k = 1 - Math.exp(-dt * 7), kh = 1 - Math.exp(-dt * 5);
    // у каждого своя походка: длина шага, подъём стопы, пружинистость, мах рук, раскачка
    const g = Object.assign({ stride: 1, lift: 1, bounce: 1, swing: 1, sway: 1, stand: 1, roll: 1 }, a.body.gait);
    const L2 = 0.58 * s * g.stride * clamp(a.speed / 1.1, 0.35, 1.2);
    if (a.speed > 0.02) {
      // поворачиваясь на месте, человек переступает, но не уезжает вперёд
      if (!a.turning) { a.x += Math.sin(a.yaw) * a.speed * dt; a.z += Math.cos(a.yaw) * a.speed * dt; }
      a.phase += Math.PI * a.speed / Math.max(0.1, L2 * a.fit.leg) * dt;
    }
    a.turning = false;
    const wk = clamp(a.speed / 0.16, 0, 1);
    const footAt = (side, ph) => {
      const q = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      let z, y, pitch = 0;
      // толчок: пятка поднимается, носок остаётся на полу; в переносе стопа выравнивается
      const push = Math.PI * 0.25 * 0.7;
      if (q < Math.PI) { z = L2 / 2 - L2 * (q / Math.PI); pitch = q > Math.PI * 0.75 ? -(q - Math.PI * 0.75) * 0.7 : 0; y = 0.07 * s - pitch * 0.13 * s; }
      else { const u = (q - Math.PI) / Math.PI; z = -L2 / 2 + L2 * smooth(u); y = 0.07 * s + 0.13 * s * push * (1 - smooth(u)) + 0.1 * s * g.lift * Math.sin(Math.PI * u); pitch = -push * (1 - smooth(u * 2)) + Math.sin(Math.PI * u) * Math.max(0, u - 0.4) * 0.5; }
      return [side * 0.095 * s, y, z, pitch];
    };
    const fL = footAt(-1, a.phase + Math.PI), fR = footAt(1, a.phase);
    const idleW = Math.sin(t * 0.45 + a.seed) * 0.012 * s;
    // стойка, шаг, сидение и присед плавно перетекают друг в друга — стопы не телепортируются
    const sitY = T.sitY;
    if (sitY != null) a.chairSit = !!T.chair;
    const ease = (v, to, rate) => v == null ? to : lerp(v, to, 1 - Math.exp(-dt * rate));
    a.walkW = ease(a.walkW, wk, 9); a.sitW = ease(a.sitW, sitY != null ? 1 : 0, 7);
    const blendF = (p, q, k) => [0, 1, 2, 3].map(i => lerp(p[i], q[i], k));
    const crW = clamp(sm.crouch * 1.4, 0, 1);
    const feetOf = (side, walk) => {
      let v = blendF([side * 0.11 * s * g.stand * (a.stance && a.stance.spread || 1), 0.07 * s, side > 0 ? 0.02 * s : -0.01 * s, 0], walk, a.walkW);
      v = blendF(v, a.chairSit ? [side * 0.14 * s, 0.07 * s, (side > 0 ? 0.45 : 0.4) * s, 0] : [side * 0.12 * s, 0.07 * s + 0.12, (side > 0 ? 0.44 : 0.42) * s, 0.2], a.sitW);
      return blendF(v, [side * 0.16 * s, 0.07 * s, (side > 0 ? -0.12 : 0.05) * s, 0], crW);
    };
    const footL = feetOf(-1, fL), footR = feetOf(1, fR);
    // руки качаются против ног
    if (wk > 0.05 && !(step && (step.wave || step.anim)) ) {
      const sw = Math.cos(a.phase) * 0.21 * s * wk * g.swing, rise = (restY + 0.012) * s + Math.abs(Math.cos(a.phase)) * 0.04 * s * g.swing;
      const held = a.prop && (a.prop.kind === 'umbrella' || a.prop.kind === 'lantern' || a.prop.kind === 'flashlight') ? (a.prop.side || 1) : 0;
      if (held !== -1) T.hand.L = [-restX * s, rise, sw + 0.03 * s];
      if (held !== 1) T.hand.R = [restX * s, rise, -sw * (a.prop && a.prop.kind === 'briefcase' ? 0.4 : 1) + 0.03 * s];
      T.lean += 0.06 * wk; T.head.pitch += 0.02;
    }
    // сглаживание всех целей: переходы между действиями без рывков
    if (!a.inited) { sm.hand.L = T.hand.L.slice(); sm.hand.R = T.hand.R.slice(); a.inited = true; }
    // на ходу руки следуют за шагом без запаздывания, в жестах — мягко
    const kArm = lerp(k, 1 - Math.exp(-dt * 22), a.walkW);
    ['L', 'R'].forEach(h => { sm.hand[h] = lerp3(sm.hand[h], T.hand[h], kArm); sm.curl[h] = lerp(sm.curl[h], T.curl[h], k); });
    ['yaw', 'pitch', 'tilt'].forEach(q => { sm.head[q] = lerp(sm.head[q], T.head[q], kh); });
    ['lean', 'twist', 'crouch', 'smile', 'brow', 'knit'].forEach(q => { sm[q] = lerp(sm[q], T[q], k); });
    sm.sitY = sitY != null ? (sm.sitY == null ? sitY : lerp(sm.sitY, sitY, k)) : null;
    sm.shr = lerp(sm.shr || 0, a.shr || T.shrugging || 0, k); a.shr = 0;
    // мелкая дрожь ужаса — поверх сглаживания, иначе оно её съест
    a.shake = lerp(a.shake || 0, a.dread || 0, 1 - Math.exp(-dt * 6)); a.dread = 0;
    const jit = a.shake * (Math.sin(t * 31 + a.seed) + 0.6 * Math.sin(t * 19.7)) * 0.022;
    a.mouth = lerp(a.mouth, a.mouthTarget || 0, 1 - Math.exp(-dt * 22));
    const breath = Math.sin(t * 1.7 + a.seed) * 0.006 * s;
    const pose = {
      bob: (0.5 - Math.abs(Math.cos(a.phase))) * 0.028 * s * g.bounce * a.walkW + breath * 0.3,
      sway: lerp(idleW, Math.sin(a.phase) * 0.018 * s * g.sway, a.walkW),
      roll: lerp(idleW * 2, Math.sin(a.phase) * 0.035 * g.sway * g.roll, a.walkW),
      lean: sm.lean, twist: sm.twist + Math.cos(a.phase) * 0.09 * g.swing * a.walkW, crouch: sm.crouch, sitY: sm.sitY,
      shrugL: breath / s + sm.shr, shrugR: breath / s + sm.shr,
      hand: sm.hand, curl: sm.curl, foot: { L: footL, R: footR },
      tuck: !!(a.stance && a.stance.tuck),
      elbowPole: a.stance && a.stance.pole ? side => [side * a.stance.pole[0], a.stance.pole[1], a.stance.pole[2]] : null,
      head: { yaw: sm.head.yaw + jit, pitch: sm.head.pitch + Math.sin(t * 0.6 + a.seed) * 0.02 + jit * 0.5, tilt: sm.head.tilt + Math.sin(t * 0.37 + a.seed) * 0.025 - jit * 0.7 }
    };
    if (a.shake > 0.02) {
      pose.sway += jit * 0.12;
      pose.hand = { L: [sm.hand.L[0], sm.hand.L[1] + jit * 0.25, sm.hand.L[2]], R: [sm.hand.R[0], sm.hand.R[1] - jit * 0.2, sm.hand.R[2]] };
    }
    const face = { open: a.blink > 0 ? 0.05 : (a.mood === 'scared' ? 1.15 : a.look.old ? (a.body.name ? 0.95 : 0.8) : 1), gx: a.gaze[0], gy: a.gaze[1], brow: sm.brow, knit: sm.knit, mouth: a.mouth, smile: sm.smile };
    a.pose = pose; a.face = face;
  }

  // пол под человеком
  function shadow(cam, a) {
    const s = a.s, c = [a.x, (a.y || 0) + 0.003, a.z], wide = Math.max(0.34 * s, a.body.sh[0] + 0.15), pts = [];
    for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2; pts.push(cam.P([c[0] + Math.cos(an) * wide, c[1], c[2] + Math.sin(an) * 0.23 * s])); }
    return `<path d="${polyD(pts)}" fill="url(#rig-shadow)" opacity="${a.shadowOp != null ? a.shadowOp / 0.42 : 1}"/>`;
  }
  // свет поверх модели: фонарь, луч фонарика, мерцание маски Фонарщика
  function glows(a, J, P, t) {
    const cam = a.cam, glow = (at, r, id, op) => { const p = cam.P(at), R = cam.px(at, r); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R)}" fill="url(#${id})" opacity="${f1(op)}" style="mix-blend-mode:screen"/>`; };
    let o = '';
    const f = P.prop, kind = a.prop && a.prop.kind;
    if (f && kind === 'lantern') o += glow(add(f.at, mul(f.R[1], -0.18 * a.s)), 0.34 * a.s, 'rig-glowR', 0.75 + 0.25 * Math.sin(t * 17) * Math.sin(t * 7.3));
    if (f && kind === 'flashlight') {
      const e = add(f.at, mul(f.R[1], -0.13 * a.s)), far = add(e, mul(f.R[1], -3)), p = cam.P(e), q = cam.P(far), w = cam.px(far, 0.5);
      o += `<path d="M${pt(p)}L${f1(q[0] - w)} ${f1(q[1])}L${f1(q[0] + w)} ${f1(q[1])}Z" fill="#fff6d0" opacity=".12" style="mix-blend-mode:screen"/>` + glow(e, 0.09 * a.s, 'rig-glowG', 0.9);
    }
    if (a.look.mask === 'blank') o += glow(J.W(J.head), a.body.headR * 1.9, 'rig-glowG', 0.5 + 0.2 * Math.sin(t * 3));
    if (a.eyeGlow) o += eyes(a, J, t);
    return o;
  }
  // два огня в прорезях маски: eyeAt — смещение глаза от сустава головы в долях её радиуса
  function eyes(a, J, t) {
    const cam = a.cam, R = a.body.headR || 0.11, E = a.eyeAt || [0.36, 0.1, 1.08];
    const facing = dot(norm(J.Wd(J.hf)), norm(sub(cam.e, J.W(J.head))));
    if (facing < 0.1) return '';
    a.glowT = Math.min(1, (a.glowT || 0) + 0.04);
    const k = a.glowT * (0.85 + 0.15 * Math.sin(t * 7));
    return [-1, 1].map(sd => {
      const w = J.W(add(J.head, add(add(mul(J.hr, sd * E[0] * R), mul(J.hu, E[1] * R)), mul(J.hf, E[2] * R))));
      const p = cam.P(w), r = cam.px(w, R * 0.2);
      return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * 7)}" fill="url(#rig-glowP)" opacity="${k.toFixed(2)}" style="mix-blend-mode:screen"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * 1.15)}" ry="${f1(r * 0.7)}" fill="#e9ccff" opacity="${k.toFixed(2)}"/>`;
    }).join('');
  }
  // нарисовать актёра и вернуть его узел SVG; k — пикселей холста на единицу сцены.
  // mates — те, кто стоит вплотную: они рисуются в тот же холст, и руки правильно обхватывают чужую голову
  function paint(a, t, k, mates) {
    const all = [a].concat((mates || []).filter(m => !!m.body.name === !!a.body.name));
    const J = all.map(x => solve(x, x.pose)), solid = !!a.body.name;
    if (!a.fig) a.fig = solid ? Fig3D.layer() : { node: document.createElementNS('http://www.w3.org/2000/svg', 'g') };
    const G = a.fig;
    if (!solid) {
      const html = all.map((x, i) => draw(x.cam, x, J[i], x.face, t)).join('');
      if (G.html !== html) { G.node.innerHTML = html; G.html = html; }
      return G.node;
    }
    const P = Fig3D.paint(a, J[0], a.face, t, k, all.slice(1).map((x, i) => ({ a: x, J: J[i + 1], face: x.face })));
    if (P) {
      const sh = all.map(x => shadow(x.cam, x)).join(''), over = all.map((x, i) => glows(x, J[i], P[i], t)).join('');
      if (G.sh !== sh) { G.shadow.innerHTML = sh; G.sh = sh; }
      if (G.ov !== over) { G.over.innerHTML = over; G.ov = over; }
    }
    return G.node;
  }
  // тот же человек в новой роли: остаётся, где стоял, и из этой позы плавно переходит к новой
  function retarget(a, def) {
    ['mood', 'stance', 'join', 'eyeGlow', 'prop', 'prop2', 'mask', 'slot', 'variant', 'shadowOp'].forEach(q => { a[q] = def[q]; });
    a.script = def.script || [{ wait: 4 }]; a.loopFrom = 0; a.step = 0; a.stepT = 0; a.talkT = 0; a.glowT = 0;
    return a;
  }

  const DEFS = `<radialGradient id="rig-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".7" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="rig-glowR"><stop offset="0" stop-color="#ff5a3a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a3a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rig-glowP"><stop offset="0" stop-color="#c58aff" stop-opacity=".9"/><stop offset=".35" stop-color="#9a4af0" stop-opacity=".45"/><stop offset="1" stop-color="#7a2ad8" stop-opacity="0"/></radialGradient>
    <radialGradient id="rig-glowG"><stop offset="0" stop-color="#9affc8" stop-opacity=".45"/><stop offset="1" stop-color="#9affc8" stop-opacity="0"/></radialGradient>
    <pattern id="rig-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#3d6fa8"/></pattern>`;

  window.Rig = { LOOKS, Actor, retarget, update, paint, solve, ik2, hull2, DEFS };
})();
