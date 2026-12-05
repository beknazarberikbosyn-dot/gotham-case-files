/* Fig3D: low-poly модели из Blender (js/models.js) на скелете из js/rig.js.
   Кости ставятся по суставам, вершины смешиваются между двумя костями (скиннинг на процессоре), полы плащей,
   юбки и фартуки следуют за ногами, лицо двигается блендшейпами. Рисует один общий WebGL-холст: сначала
   чернильный контур (вывернутая оболочка), затем цел-шейдинг с лёгкой гранёностью. Готовый кадр копируется
   в обычный canvas внутри SVG-сцены, поэтому прилавки и столбы по-прежнему загораживают людей.
   Без WebGL2 или без моделей Fig3D.ok = false, и Rig рисует людей по-старому. */
(function () {
  /* Загрузка по требованию. Файл js/models.js весит около 6 МБ, js/split-models.js — ещё 1,6 МБ, поэтому в index.html
     их тегов нет: Fig3D.load() подтягивает основные модели в простое после первого экрана, Fig3D.need('split') —
     модели Сплита, когда до них дойдёт дело (финал дела №3). Без WebGL2 модели не качаются вовсе: работает плоское рисование.
     Fig3D.ok — модели разобраны и рисуются; Fig3D.settled — загрузка закончена (успехом или нет); Fig3D.onReady(fn) — коллбэк. */
  const SRC = document.currentScript ? document.currentScript.src : '';
  const BASE = SRC.replace(/figure3d\.js.*$/, ''), VER = SRC.split('?')[1] || '';
  const F = window.Fig3D = { ok: false, settled: false, body: () => null, load, need, onReady };
  const waiters = [];
  const surface = document.createElement('canvas');
  surface.width = 512; surface.height = 768;
  const gl = surface.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  const settle = ok => { F.settled = true; waiters.splice(0).forEach(f => { try { f(ok); } catch (e) { /* коллбэк не должен ронять загрузку */ } }); return ok; };
  const fetchJs = file => new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = BASE + file + (VER ? '?' + VER : '');
    sc.onload = () => res(true); sc.onerror = () => rej(new Error('не загрузился ' + file)); document.head.appendChild(sc);
  });
  let pMain = null, pSplit = null;
  function load() {
    if (F.settled) return Promise.resolve(F.ok);
    if (!gl) return Promise.resolve(settle(false));
    if (!pMain) pMain = (window.MODELS ? Promise.resolve() : fetchJs('models.js')).then(() => { boot(window.MODELS); return settle(F.ok); }).catch(e => { if (window.console) console.warn('Fig3D:', e.message || e); return settle(false); });
    return pMain;
  }
  function need(what) {
    return load().then(ok => {
      if (!ok || what !== 'split' || (window.MODELS.chars || {}).split) return ok;
      return pSplit || (pSplit = fetchJs('split-models.js').then(() => true, () => false));
    });
  }
  function onReady(fn) { if (F.settled) fn(F.ok); else waiters.push(fn); }

  function boot(DATA) {
  const BONE = {}; DATA.bones.forEach((n, i) => { BONE[n] = i; });
  const NB = DATA.bones.length;

  /* ================= шейдеры ================= */
  const VS = `#version 300 es
  layout(location=0) in vec3 aScr;
  layout(location=1) in vec3 aNor;
  layout(location=2) in vec3 aWorld;
  layout(location=3) in vec3 aCol;
  layout(location=4) in vec2 aMeta;
  uniform vec4 uBox; uniform vec2 uZ; uniform float uInk; uniform mat3 uView;
  out vec3 vN; out vec3 vW; out vec3 vC; flat out int vF;
  void main() {
    vec2 p = aScr.xy; float z = aScr.z;
    if (uInk > 0.0) {
      vec3 n = uView * aNor; vec2 d = vec2(n.x, -n.y);
      p += d / max(length(d), 0.35) * uInk * aMeta.y;
      z += 0.004;
    }
    gl_Position = vec4((p.x - uBox.x) / uBox.z * 2.0 - 1.0, 1.0 - (p.y - uBox.y) / uBox.w * 2.0, (z - uZ.x) / (uZ.y - uZ.x) * 2.0 - 1.0, 1.0);
    vN = aNor; vW = aWorld; vC = aCol; vF = int(aMeta.x + 0.5);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW; in vec3 vC; flat in int vF;
  uniform float uInk; uniform vec3 uLight; uniform vec3 uEye;
  out vec4 o;
  void main() {
    if (uInk > 0.0) { o = vec4(0.055, 0.059, 0.094, 1.0); return; }
    vec3 c = vC;
    float a = (vF & 4) != 0 ? 0.34 : 1.0;
    if ((vF & 1) == 0) {
      bool soft = (vF & 2) != 0;
      vec3 n = normalize(vN);
      vec3 g = cross(dFdx(vW), dFdy(vW));
      if (!soft && dot(g, g) > 1e-16) { g = normalize(g); if (dot(g, n) < 0.0) g = -g; n = normalize(mix(n, g, 0.26)); }
      float d = dot(n, uLight);
      float k = soft ? -0.17 + 0.17 * smoothstep(-0.25, 0.2, d) + 0.09 * smoothstep(0.4, 0.95, d)
                     : -0.36 + 0.28 * smoothstep(-0.2, 0.16, d) + 0.10 * smoothstep(0.3, 0.55, d) + 0.10 * smoothstep(0.72, 0.98, d);
      c = k < 0.0 ? mix(c, vec3(0.07, 0.055, 0.17), -k) : mix(c, vec3(1.0, 0.96, 0.88), k);
      float rim = pow(1.0 - clamp(abs(dot(n, normalize(uEye - vW))), 0.0, 1.0), 3.0);
      c = mix(c, vec3(0.72, 0.8, 1.0), rim * (soft ? 0.10 : 0.2) * smoothstep(-0.1, 0.5, n.y + 0.3));
    }
    o = vec4(c * a, a);
  }`;

  let prog = null, U = null, lost = false;
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  function init() {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    U = {}; ['uBox', 'uZ', 'uInk', 'uView', 'uLight', 'uEye'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  }
  try { init(); } catch (e) { console.warn('Fig3D:', e.message); return; }
  const cache = new Map();
  surface.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  surface.addEventListener('webglcontextrestored', () => { cache.clear(); init(); lost = false; });

  /* ================= модели ================= */
  const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  function decode(d) {
    const n = d.n, P = new Int16Array(bytes(d.p).buffer), N = new Int8Array(bytes(d.nm).buffer), mat = bytes(d.m), W = bytes(d.w), X = bytes(d.x);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), b0 = new Uint8Array(n), b1 = new Uint8Array(n), w0 = new Float32Array(n), cloth = new Float32Array(n), fixed = new Float32Array(n * 5);
    const cols = d.mats.map(([hex, fl]) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255, fl]);
    for (let i = 0; i < n * 3; i++) { pos[i] = P[i] / 10000; nor[i] = N[i] / 127; }
    for (let i = 0; i < n; i++) {
      b0[i] = W[i * 3]; b1[i] = W[i * 3 + 1]; w0[i] = W[i * 3 + 2] / 255; cloth[i] = X[i * 2] / 255;
      const c = cols[mat[i]]; fixed.set([c[0], c[1], c[2], c[3], X[i * 2 + 1] / 255], i * 5);
    }
    const morphs = Object.keys(d.morphs).map(name => {
      const m = d.morphs[name], ids = new Uint16Array(bytes(m.i).buffer), q = new Int16Array(bytes(m.d).buffer), dv = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) dv[i] = q[i] / 10000;
      return { name, ids, d: dv };
    });
    return { n, pos, nor, b0, b1, w0, cloth, fixed, morphs, work: morphs.length ? pos.slice() : pos, idx: new Uint16Array(bytes(d.i).buffer), tris: d.tris, glass: d.glass || 0, dyn: new Float32Array(n * 9), data: d };
  }
  function model(key) {
    let m = cache.get(key); if (m) return m;
    const d = key[0] === '+' ? DATA.props[key.slice(1)] : DATA.chars[key];
    if (!d) return null;
    m = decode(d);
    m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao);
    m.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); gl.bufferData(gl.ARRAY_BUFFER, m.dyn.byteLength, gl.DYNAMIC_DRAW);
    [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); });
    const fb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, m.fixed, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 20, 12);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    cache.set(key, m);
    return m;
  }

  /* размеры тела для Rig: суставы покоя, длины костей, толщина торса, походка */
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  F.body = (name, h) => {
    const d = DATA.chars[name]; if (!d || lost) return null;
    const k = h ? h / d.h : 1, j = d.joints, q = d.dims, v = p => [p[0] * k, p[1] * k, p[2] * k], rel = (p, o) => [(p[0] - o[0]) * k, (p[1] - o[1]) * k, (p[2] - o[2]) * k];
    return {
      name, k, h: d.h * k, pel: q.pel * k, T: q.T * k, stoop: q.stoop, ankle: q.ankle * k, stance: q.stance * k,
      sh: rel(j.shR, j.pel), chest: rel(j.chest, j.pel), neck: rel(j.neck, j.pel), head: rel(j.head, j.neck), hip: rel(j.hipR, j.pel),
      ua: dist(j.shR, j.elR) * k, fa: dist(j.elR, j.wrR) * k, th: dist(j.hipR, j.knR) * k, sn: dist(j.knR, j.anR) * k,
      toe: rel(j.toeR, j.anR), hand: dist(j.wrR, j.haR) * k, armR: q.armR * k, headR: q.headR * k, joints: j, v,
      prof: d.prof.map(r => r.map(x => x * k)), gait: d.gait || {}
    };
  };

  /* ================= векторы и повороты (матрица — три столбца) ================= */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const ap = (R, v) => [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]];
  const comp = (A, B) => [ap(A, B[0]), ap(A, B[1]), ap(A, B[2])];
  const around = (axis, ang) => {
    const k = norm(axis), c = Math.cos(ang), s = Math.sin(ang);
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))));
  };
  // кратчайший поворот, переводящий направление a в направление b
  const swing = (a, b) => {
    const axis = cross(a, b), s = Math.hypot(axis[0], axis[1], axis[2]), c = dot(a, b);
    if (s < 1e-6) { if (c > 0) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; return around(Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 0, 1]), Math.PI); }
    return around(axis, Math.atan2(s, c));
  };
  const half = (A, B) => {
    const y = norm(add(A[1], B[1])); let x = add(A[0], B[0]); x = norm(sub(x, mul(y, dot(x, y))));
    let z = add(A[2], B[2]); z = norm(sub(sub(z, mul(y, dot(z, y))), mul(x, dot(z, x))));
    return [x, y, z];
  };

  /* ================= поза → матрицы костей ================= */
  const bones = new Float32Array(NB * 12);
  // кость: вершина покоя o0 (с учётом роста) переходит в o1 и поворачивается матрицей R
  function set(i, R, o0, o1) {
    const t = sub(o1, ap(R, o0));
    bones.set([R[0][0], R[1][0], R[2][0], t[0], R[0][1], R[1][1], R[2][1], t[1], R[0][2], R[1][2], R[2][2], t[2]], i * 12);
  }
  function pose(a, J) {
    const B = a.body, j = B.joints, v = B.v, HM = DATA.chars[B.name].hands;
    const W = J.W, Wd = p => norm(J.Wd(p));
    const yawB = [J.r, J.up, J.f];
    const c = Math.cos(J.roll), s = Math.sin(J.roll);
    const pelB = [Wd([c, s, 0]), Wd([-s, c, 0]), J.f];
    const chestB = [Wd(J.ur), Wd(J.uu), Wd(J.uf)];
    const headB = [Wd(J.hr), Wd(J.hu), Wd(J.hf)];
    const pel0 = v(j.pel), pel1 = W(J.pel);
    set(BONE.pelvis, pelB, pel0, pel1);
    set(BONE.spine, half(pelB, chestB), pel0, pel1);
    set(BONE.chest, chestB, pel0, pel1);
    set(BONE.neck, half(chestB, headB), v(j.neck), W(J.neck));
    set(BONE.head, headB, v(j.neck), W(J.neck));
    const out = { headB };
    [['L', J.armL, J.legL, -1], ['R', J.armR, J.legR, 1]].forEach(([S, A, G, side]) => {
      // рука: каждая кость доворачивается от направления родителя, поэтому локти и кисти не перекручиваются
      const sh0 = v(j['sh' + S]), el0 = v(j['el' + S]), wr0 = v(j['wr' + S]);
      const sh1 = W(A.sh), el1 = W(A.el), wr1 = W(A.wr);
      const d1 = norm(sub(el0, sh0)), d2 = norm(sub(wr0, el0));
      const t1 = norm(sub(el1, sh1)), t2 = norm(sub(wr1, el1));
      const ua = comp(swing(ap(chestB, d1), t1), chestB);
      let fa = comp(swing(ap(ua, d2), t2), ua);
      // ладонь: у поднятой руки смотрит вперёд, у вытянутой над столом — вниз
      const hm = HM[S], n0 = hm.n;
      const raised = smooth((wr1[1] - sh1[1] + 0.04) / 0.22);
      const reach = smooth((dot(sub(wr1, pel1), J.f) - 0.16) / 0.18) * (1 - raised);
      let twist = 0;
      const want = raised > 0.01 ? J.f : norm(add([0, -0.85, 0], mul(J.r, -side * 0.5)));
      const weight = Math.max(raised, reach * 0.85);
      if (weight > 0.01) {
        const cur = ap(fa, n0), p = sub(cur, mul(t2, dot(cur, t2))), q = sub(want, mul(t2, dot(want, t2)));
        const lp = Math.hypot(p[0], p[1], p[2]), lq = Math.hypot(q[0], q[1], q[2]);
        if (lp > 0.05 && lq > 0.05) twist = Math.atan2(dot(cross(p, q), t2), dot(p, q)) * weight * clamp((lq - 0.05) * 3, 0, 1);
        twist = clamp(twist, -2.4, 2.4);
      }
      if (twist) fa = comp(around(t2, twist * 0.45), fa);
      const ha = twist ? comp(around(t2, twist * 0.55), fa) : fa;
      set(BONE['ua' + S], ua, sh0, sh1);
      set(BONE['fa' + S], fa, el0, el1);
      set(BONE['ha' + S], ha, wr0, wr1);
      const curl = clamp(A.curl, 0, 1);
      const kn0 = v(hm.kn), tb0 = v(hm.tb);
      // кость пальцев одна, поэтому в кулаке они ещё и укорачиваются: получается кулак, а не кольцо
      const along = norm(sub(kn0, wr0)), short = -0.55 * smooth((curl - 0.62) / 0.36);
      const squash = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e, i) => add(e, mul(along, along[i] * short)));
      set(BONE['fg' + S], comp(comp(ha, around(hm.fax, curl * 1.5 + Math.max(0, curl - 0.7) * 2.2)), squash), kn0, add(wr1, ap(ha, sub(kn0, wr0))));
      set(BONE['tb' + S], comp(ha, around(hm.tax, curl * 0.75 + Math.max(0, curl - 0.7) * 1.7)), tb0, add(wr1, ap(ha, sub(tb0, wr0))));
      out['hand' + S] = add(wr1, ap(ha, sub(v(j['ha' + S]), wr0)));
      // нога
      const hip0 = v(j['hip' + S]), kn = v(j['kn' + S]), an0 = v(j['an' + S]), toe0 = v(j['toe' + S]);
      const hip1 = W(G.hip), knee1 = W(G.knee), an1 = W(G.ank), toe1 = W(G.toe);
      const l1 = norm(sub(kn, hip0)), l2 = norm(sub(an0, kn));
      const th = comp(swing(ap(pelB, l1), norm(sub(knee1, hip1))), pelB);
      const sn = comp(swing(ap(th, l2), norm(sub(an1, knee1))), th);
      const l3 = norm(sub(toe0, an0));
      const ft = comp(swing(ap(yawB, l3), norm(sub(toe1, an1))), yawB);
      set(BONE['th' + S], th, hip0, hip1);
      set(BONE['sn' + S], sn, kn, knee1);
      set(BONE['ft' + S], ft, an0, an1);
    });
    return out;
  }

  /* ================= вершины → экран ================= */
  let box = null;
  const reset = () => { box = [1e9, 1e9, -1e9, -1e9, 1e9, -1e9]; };
  function camBasis(cam) {
    if (!cam._m) {
      const e = cam.e;
      const c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => cam.view(add(e, a)));
      cam._m = new Float32Array([c[0][0], c[0][1], c[0][2], c[1][0], c[1][1], c[1][2], c[2][0], c[2][1], c[2][2]]);
    }
    return cam._m;
  }
  function emit(m, i, x, y, z, nx, ny, nz, cam, V) {
    const dx = x - cam.e[0], dy = y - cam.e[1], dz = z - cam.e[2];
    const vx = V[0] * dx + V[3] * dy + V[6] * dz, vy = V[1] * dx + V[4] * dy + V[7] * dz, vz = Math.max(0.05, V[2] * dx + V[5] * dy + V[8] * dz);
    const sx = cam.cx + cam.f * vx / vz, sy = cam.cy - cam.f * vy / vz, o = i * 9, D = m.dyn;
    D[o] = sx; D[o + 1] = sy; D[o + 2] = vz; D[o + 3] = nx; D[o + 4] = ny; D[o + 5] = nz; D[o + 6] = x; D[o + 7] = y; D[o + 8] = z;
    if (sx < box[0]) box[0] = sx; if (sy < box[1]) box[1] = sy; if (sx > box[2]) box[2] = sx; if (sy > box[3]) box[3] = sy;
    if (vz < box[4]) box[4] = vz; if (vz > box[5]) box[5] = vz;
  }
  function morph(m, w) {
    const P = m.pos, Q = m.work;
    m.morphs.forEach(mo => { for (let k = 0; k < mo.ids.length; k++) { const i = mo.ids[k] * 3; Q[i] = P[i]; Q[i + 1] = P[i + 1]; Q[i + 2] = P[i + 2]; } });
    m.morphs.forEach(mo => {
      const s = w[mo.name] || 0; if (Math.abs(s) < 0.005) return;
      for (let k = 0; k < mo.ids.length; k++) { const i = mo.ids[k] * 3; Q[i] += mo.d[k * 3] * s; Q[i + 1] += mo.d[k * 3 + 1] * s; Q[i + 2] += mo.d[k * 3 + 2] * s; }
    });
  }
  function skin(m, a, J, cam) {
    const P = m.work, N = m.nor, M = bones, k = a.body.k, V = camBasis(cam), fw = J.f;
    const knee = a.body.joints.knR[1] * k;
    for (let i = 0; i < m.n; i++) {
      const i3 = i * 3, x = P[i3] * k, y = P[i3 + 1] * k, z = P[i3 + 2] * k, ax = N[i3], ay = N[i3 + 1], az = N[i3 + 2];
      let o = m.b0[i] * 12;
      let px = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3], py = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7], pz = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11];
      let nx = M[o] * ax + M[o + 1] * ay + M[o + 2] * az, ny = M[o + 4] * ax + M[o + 5] * ay + M[o + 6] * az, nz = M[o + 8] * ax + M[o + 9] * ay + M[o + 10] * az;
      const w = m.w0[i];
      if (w < 0.999 && m.b1[i] !== m.b0[i]) {
        const u = 1 - w; o = m.b1[i] * 12;
        px = px * w + u * (M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]); py = py * w + u * (M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]); pz = pz * w + u * (M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]);
        nx = nx * w + u * (M[o] * ax + M[o + 1] * ay + M[o + 2] * az); ny = ny * w + u * (M[o + 4] * ax + M[o + 5] * ay + M[o + 6] * az); nz = nz * w + u * (M[o + 8] * ax + M[o + 9] * ay + M[o + 10] * az);
      }
      const c = m.cloth[i];
      if (c > 0.004) {
        // ткань: передние полы нога толкает вперёд, задние — назад; в остальном они висят от таза
        const low = clamp((knee + 0.07 - y) / 0.14, 0, 1);
        const front = clamp(0.5 + z / (0.12 * k), 0, 1);
        let fx = 0, fy = 0, fz = 0, bx = 0, by = 0, bz = 0, fBest = -1e9, bBest = 1e9;
        for (let L = 0; L < 2; L++) {
          const side = L ? 1 : -1, sw = clamp(0.72 + side * x / (0.2 * k), 0, 1); if (!sw) continue;
          const t = (L ? BONE.thR : BONE.thL) * 12, s = (L ? BONE.snR : BONE.snL) * 12;
          let qx = M[t] * x + M[t + 1] * y + M[t + 2] * z + M[t + 3], qy = M[t + 4] * x + M[t + 5] * y + M[t + 6] * z + M[t + 7], qz = M[t + 8] * x + M[t + 9] * y + M[t + 10] * z + M[t + 11];
          if (low > 0) {
            qx += (M[s] * x + M[s + 1] * y + M[s + 2] * z + M[s + 3] - qx) * low; qy += (M[s + 4] * x + M[s + 5] * y + M[s + 6] * z + M[s + 7] - qy) * low; qz += (M[s + 8] * x + M[s + 9] * y + M[s + 10] * z + M[s + 11] - qz) * low;
          }
          const dx = (qx - px) * sw, dy = (qy - py) * sw, dz = (qz - pz) * sw, push = dx * fw[0] + dz * fw[2];
          if (push > fBest) { fBest = push; const g = push > 0 ? 1 : 0.2; fx = dx * g; fy = dy * g; fz = dz * g; }
          if (push < bBest) { bBest = push; const g = push < 0 ? 0.38 : 0.15; bx = dx * g; by = dy * g; bz = dz * g; }
        }
        px += (bx + (fx - bx) * front) * c; py += (by + (fy - by) * front) * c; pz += (bz + (fz - bz) * front) * c;
      }
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      emit(m, i, px, py, pz, nx / l, ny / l, nz / l, cam, V);
    }
  }
  // реквизит: жёсткий предмет в точке хвата
  function place(m, at, R, s, cam) {
    const P = m.pos, N = m.nor, V = camBasis(cam);
    for (let i = 0; i < m.n; i++) {
      const i3 = i * 3, p = ap(R, [P[i3] * s, P[i3 + 1] * s, P[i3 + 2] * s]), n = ap(R, [N[i3], N[i3 + 1], N[i3 + 2]]);
      emit(m, i, p[0] + at[0], p[1] + at[1], p[2] + at[2], n[0], n[1], n[2], cam, V);
    }
  }
  function propFrame(a, p, J, P, t) {
    const S = (p.side || 1) < 0 ? 'L' : 'R', A = J['arm' + S], grip = P['hand' + S], yawB = [J.r, J.up, J.f];
    const along = norm(J.Wd(A.dir));
    if (p.kind === 'lantern') {
      const sw = Math.sin(t * 2.1) * 0.12 + (a.speed || 0) * 0.15 * Math.sin(t * 6);
      return { at: grip, R: comp(swing([0, -1, 0], norm(add(mul(J.r, Math.sin(sw) * 0.4), add([0, -1, 0], mul(J.f, Math.sin(sw * 0.6) * 0.2))))), yawB) };
    }
    // кресло стоит на полу под сидящим, а не в руке
    if (p.kind === 'chair') return { at: J.W([0, 0, 0]), R: yawB };
    if (p.kind === 'notebook') return { at: add(grip, [0, -0.02, 0]), R: comp(yawB, around([1, 0, 0], -0.75)) };
    if (p.kind === 'knife' || p.kind === 'flashlight') return { at: grip, R: comp(swing([0, -1, 0], along), yawB) };
    if (p.kind === 'umbrella') return { at: grip, R: comp(around(J.f, Math.sin(t * 1.3) * 0.035 + (p.side || 1) * 0.05), yawB) };
    return { at: grip, R: yawB };
  }

  /* ================= кадр ================= */
  function draw(m, ink) {
    gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.dyn);
    const solid = (m.tris - m.glass) * 3;
    gl.uniform1f(U.uInk, ink); gl.cullFace(gl.FRONT);
    gl.drawElements(gl.TRIANGLES, solid, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(U.uInk, 0); gl.cullFace(gl.BACK);
    gl.drawElements(gl.TRIANGLES, solid, gl.UNSIGNED_SHORT, 0);
  }

  /* слой одного человека внутри SVG: тень, холст, свечения поверх */
  const SVG = 'http://www.w3.org/2000/svg';
  F.layer = () => {
    const node = document.createElementNS(SVG, 'g'), shadow = document.createElementNS(SVG, 'g');
    const fo = document.createElementNS(SVG, 'foreignObject'), canvas = document.createElement('canvas'), over = document.createElementNS(SVG, 'g');
    node.setAttribute('class', 'actor'); node.setAttribute('pointer-events', 'none');
    canvas.style.display = 'block';
    fo.appendChild(canvas); node.append(shadow, fo, over);
    // willReadFrequently держит холст в обычном слое: так Safari ставит его внутри SVG на правильное место
    return { node, shadow, fo, canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }), over, rect: '' };
  };

  // один человек в общий кадр: кости, лицо, маска, предметы
  function assemble(a, J, face, t, parts) {
    const m = model(a.body.name), cam = a.cam;
    const P = pose(a, J);
    if (m.morphs.length) morph(m, {
      blink: clamp(1 - face.open, -0.15, 1), browUp: face.brow, knit: face.knit, open: face.mouth, smile: face.smile,
      gazeX: face.gx * 0.8, gazeY: face.gy * 0.8
    });
    skin(m, a, J, cam);
    parts.push(m);
    // маска — отдельная сетка на тех же костях
    if (a.mask) { const mm = model('+mask_' + a.mask); if (mm) { skin(mm, a, J, cam); parts.push(mm); } }
    [a.prop, a.prop2].forEach((p, i) => {
      const pm = p && model('+' + p.kind); if (!pm) return;
      const f = propFrame(a, p, J, P, t); place(pm, f.at, f.R, a.body.k, cam); parts.push(pm); if (!i) P.prop = f;
    });
    return P;
  }

  /* a — актёр Rig, J — решённый скелет, k — пикселей холста на единицу сцены;
     mates — [{a, J, face}], кто рисуется в тот же холст (общая глубина). Возвращает по кадру на каждого.
     Модели у тех, кто в одном холсте, должны быть разными: буфер вершин у модели один. */
  F.paint = (a, J, face, t, k, mates) => {
    if (lost) return null;
    const cam = a.cam, L = a.fig, parts = [];
    reset();
    const out = [assemble(a, J, face, t, parts)].concat((mates || []).map(q => assemble(q.a, q.J, q.face, t, parts)));
    // рамка в координатах сцены, прижатая к видимой области
    const ink = clamp(cam.px(J.W(J.chest), 0.0052), 0.55, 1.9), pad = ink + 2;
    const x0 = Math.max(-16, box[0] - pad), y0 = Math.max(-16, box[1] - pad), x1 = Math.min(976, box[2] + pad), y1 = Math.min(556, box[3] + pad);
    if (x1 <= x0 || y1 <= y0) { L.fo.setAttribute('width', 0); L.rect = ''; return out; }
    const px = Math.floor(x0 * k), py = Math.floor(y0 * k);
    const w = Math.min(2048, Math.ceil((x1 * k - px) / 32) * 32), h = Math.min(2048, Math.ceil((y1 * k - py) / 32) * 32);
    if (surface.width < w || surface.height < h) { surface.width = Math.max(surface.width, w); surface.height = Math.max(surface.height, h); }
    const top = surface.height - h;
    gl.useProgram(prog);
    gl.viewport(0, top, w, h); gl.scissor(0, top, w, h); gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.uniform4f(U.uBox, px / k, py / k, w / k, h / k);
    gl.uniform2f(U.uZ, box[4] - 0.05, box[5] + 0.05);
    gl.uniformMatrix3fv(U.uView, false, camBasis(cam));
    gl.uniform3fv(U.uLight, cam.light); gl.uniform3fv(U.uEye, cam.e);
    parts.forEach(q => draw(q, ink));
    // прозрачное (купол зонта) — после всего, без записи глубины
    parts.forEach(q => {
      if (!q.glass) return;
      gl.bindVertexArray(q.vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      gl.uniform1f(U.uInk, 0); gl.drawElements(gl.TRIANGLES, q.glass * 3, gl.UNSIGNED_SHORT, (q.tris - q.glass) * 6);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    });
    gl.bindVertexArray(null);
    const c = L.canvas;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else L.ctx.clearRect(0, 0, w, h);
    L.ctx.drawImage(surface, 0, 0, w, h, 0, 0, w, h);
    const rect = [px / k, py / k, w / k, h / k].map(n => n.toFixed(3)).join(' ');
    if (L.rect !== rect) {
      const [rx, ry, rw, rh] = rect.split(' ');
      L.fo.setAttribute('x', rx); L.fo.setAttribute('y', ry); L.fo.setAttribute('width', rw); L.fo.setAttribute('height', rh);
      c.style.width = rw + 'px'; c.style.height = rh + 'px'; L.rect = rect;
    }
    return out;
  };

  F.ok = true;
  }

  // страница подключила модели сама (split.html): разбираем сразу
  if (gl && window.MODELS) { try { boot(window.MODELS); settle(true); } catch (e) { if (window.console) console.warn('Fig3D:', e.message || e); settle(false); } }
  else if (!gl) settle(false);
})();
