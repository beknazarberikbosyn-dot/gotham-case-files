/* Kit — маленький 3D-движок для SVG-иллюстраций мест.
   Сцена описывается в метрах (x вправо, y вверх, z вглубь), камера проецирует её на холст 960×540.
   Грани освещаются по нормали, текст кладётся на плоскость таблички и никогда не вылезает за её край,
   люди масштабируются по росту и расстоянию — поэтому перспектива и пропорции везде согласованы. */
(function () {
  const INK = '#0e0f18';
  let UID = 0;
  const uid = p => `k${p || ''}${++UID}`;

  /* ---------- цвет ---------- */
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  // k > 0 светлее, k < 0 темнее
  const tone = (c, k) => k >= 0 ? mix(c, '#ffffff', Math.min(1, k)) : mix(c, '#000000', Math.min(1, -k));

  /* ---------- векторы ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const fx = n => (Math.round(n * 10) / 10).toString();
  const f4 = n => (Math.round(n * 10000) / 10000).toString();

  /* ---------- камера ---------- */
  // o: { eye:[x,y,z], pitch (градусы, + вниз), yaw (градусы, + вправо), f, cx, cy, light:[x,y,z] (откуда свет) }
  function camera(o) {
    o = o || {};
    const e = o.eye || [0, 1.6, 0], p = (o.pitch || 0) * Math.PI / 180, yw = (o.yaw || 0) * Math.PI / 180;
    const f = o.f || 760, cx = o.cx != null ? o.cx : 480, cy = o.cy != null ? o.cy : 270;
    const cp = Math.cos(p), sp = Math.sin(p), cyw = Math.cos(yw), syw = Math.sin(yw);
    const view = q => {
      const x = q[0] - e[0], y = q[1] - e[1], z = q[2] - e[2];
      const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
      return [x1, y * cp + z1 * sp, -y * sp + z1 * cp];
    };
    const scr = v => [cx + f * v[0] / v[2], cy - f * v[1] / v[2]];
    const P = q => { const v = view(q); return scr([v[0], v[1], Math.max(v[2], 0.02)]); };
    const depth = q => view(q)[2];
    // размер в пикселях отрезка длиной L метров на глубине точки q
    const px = (q, L) => f * L / Math.max(depth(q), 0.02);
    return { e, f, cx, cy, view, scr, P, depth, px, light: norm(o.light || [-0.45, 0.75, -0.5]) };
  }

  // отсечение многоугольника ближней плоскостью (в координатах камеры)
  function clipNear(vs, near) {
    near = near || 0.08;
    const out = [];
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length], ai = a[2] >= near, bi = b[2] >= near;
      if (ai) out.push(a);
      if (ai !== bi) { const t = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), near]); }
    }
    return out;
  }
  const d3 = (cam, pts) => { const vs = clipNear(pts.map(cam.view)); if (vs.length < 3) return ''; return 'M' + vs.map(v => cam.scr(v).map(fx).join(' ')).join(' L') + 'Z'; };
  const line3 = (cam, a, b) => { const vs = clipNear([cam.view(a), cam.view(b), cam.view(b)]); if (vs.length < 2) return ''; const A = cam.scr(vs[0]), B = cam.scr(vs[1]); return `M${fx(A[0])} ${fx(A[1])} L${fx(B[0])} ${fx(B[1])}`; };

  // освещение грани: ламберт + небольшой окружающий свет
  const lit = (cam, base, n, amb) => {
    const lam = Math.max(0, dot(norm(n), cam.light));
    return tone(base, -0.42 + 0.56 * lam + (amb || 0));
  };
  const faceN = pts => norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
  const visible = (cam, pts, n) => dot(n, sub(cam.e, pts[0])) > 0;

  /* ---------- грани и тела ---------- */
  // грань: pts — 3D-вершины; o: { n (нормаль наружу), fill, lit:false, stroke, sw, tex (id паттерна), op, ao:'down'|'up', two (рисовать обе стороны) }
  function face(cam, pts, fill, o) {
    o = o || {};
    const n = o.n || faceN(pts);
    if (!o.two && !visible(cam, pts, n)) return '';
    const d = d3(cam, pts); if (!d) return '';
    const col = o.lit === false ? fill : lit(cam, fill, n, o.amb);
    const sw = o.sw != null ? o.sw : 2;
    // На округлых поверхностях грани перекрываются на долю пикселя без тёмных швов.
    const edge = sw || (o.op == null ? .65 : 0);
    const stroke = sw ? (o.stroke || INK) : col;
    let s = `<path d="${d}" fill="${col}"${o.op != null ? ` fill-opacity="${o.op}"` : ''}${edge ? ` stroke="${stroke}" stroke-width="${edge}" stroke-linejoin="round"` : ''}/>`;
    if (o.tex) s += texture(cam, pts, o.tex, o.texScale);
    if (o.ao) s += `<path d="${d}" fill="url(#k-ao${o.ao === 'up' ? 'Up' : ''})" pointer-events="none"/>`;
    if (o.grime) s += `<path d="${d}" fill="#000" filter="url(#k-grime)" opacity="${o.grime}" pointer-events="none"/>`;
    return s;
  }
  // коробка: p — нижний левый ближний угол [x,y,z], s — [ширина, высота, глубина]
  // o.c — цвет или { top, front, side, back } ; o.skip — список граней, которые не рисовать
  function box(cam, p, s, o) {
    o = o || {};
    const [x, y, z] = p, [w, h, d] = s;
    const c = typeof o.c === 'object' ? o.c : { top: o.c, front: o.c, side: o.c, back: o.c, bottom: o.c };
    const V = [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d]];
    const F = [
      ['front', [0, 1, 2, 3], [0, 0, -1], c.front],
      ['back', [5, 4, 7, 6], [0, 0, 1], c.back || c.front],
      ['left', [4, 0, 3, 7], [-1, 0, 0], c.side || c.front],
      ['right', [1, 5, 6, 2], [1, 0, 0], c.side || c.front],
      ['top', [3, 2, 6, 7], [0, 1, 0], c.top || c.front],
      ['bottom', [4, 5, 1, 0], [0, -1, 0], c.bottom || c.front]
    ];
    return F.filter(f => !(o.skip || []).includes(f[0])).map(f => face(cam, f[1].map(i => V[i]), f[3], { n: f[2], sw: o.sw, tex: (o.tex || {})[f[0]], ao: f[0] === 'top' || f[0] === 'bottom' ? null : o.ao, grime: o.grime, amb: o.amb })).join('');
  }
  // многогранный цилиндр (бочка, колонна, фонарь): центр низа [x,y,z], радиус r, высота h, n граней
  function cyl(cam, p, r, h, fill, o) {
    o = o || {};
    const n = o.n || 18, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a)]); }
    let sides = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const q = [[p[0] + a[0] * r, p[1], p[2] + a[1] * r], [p[0] + b[0] * r, p[1], p[2] + b[1] * r], [p[0] + b[0] * (o.r2 || r), p[1] + h, p[2] + b[1] * (o.r2 || r)], [p[0] + a[0] * (o.r2 || r), p[1] + h, p[2] + a[1] * (o.r2 || r)]];
      const nm = norm([(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]);
      if (!visible(cam, q, nm)) continue;
      sides.push({ z: cam.depth([(q[0][0] + q[1][0]) / 2, p[1] + h / 2, (q[0][2] + q[1][2]) / 2]), s: face(cam, q, fill, { n: nm, sw: 0 }) });
    }
    sides.sort((a, b) => b.z - a.z);
    let s = sides.map(x => x.s).join('');
    // контур тела цилиндра
    const outline = [];
    for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; outline.push([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]); }
    const top = outline.map(q => [q[0] + (q[0] - p[0]) * ((o.r2 || r) / r - 1), p[1] + h, q[2] + (q[2] - p[2]) * ((o.r2 || r) / r - 1)]);
    if (o.cap !== false) s += face(cam, top, o.capFill || fill, { n: [0, 1, 0], sw: 1.6, two: true });
    s += hull(cam, [...outline, ...top], o.sw != null ? o.sw : 2);
    return s;
  }
  // выпуклая оболочка проекции — чистый внешний контур тела
  function hull(cam, pts3, sw) {
    const P = pts3.map(cam.P).map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    P.forEach(p => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    P.slice().reverse().forEach(p => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    const H = lo.slice(0, -1).concat(up.slice(0, -1));
    return `<path d="M${H.map(p => p.map(fx).join(' ')).join(' L')}Z" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  // цилиндр с произвольной осью a→b (колесо, труба, рычаг): r — радиус, n — граней
  function tube(cam, a, b, r, fill, o) {
    o = o || {};
    const n = o.n || 16, ax = norm(sub(b, a)), up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = norm(cross(ax, up)), v = cross(u, ax), ring = (c, rr) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return add(c, add(mul(u, Math.cos(t) * rr), mul(v, Math.sin(t) * rr))); });
    const A = ring(a, r), B = ring(b, o.r2 || r), F = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push({ pts: [A[i], A[j], B[j], B[i]], c: fill, n: norm(add(sub(A[i], a), sub(A[j], a))), sw: 0 }); }
    if (o.caps !== false) { F.push({ pts: A.slice().reverse(), c: o.capFill || fill, n: mul(ax, -1), sw: 1.2 }); F.push({ pts: B, c: o.capFill || fill, n: ax, sw: 1.2 }); }
    return mesh(cam, F, o) + (o.outline !== false ? hull(cam, A.concat(B), o.sw != null ? o.sw : 1.6) : '');
  }
  // сетка граней: каждая { pts, c, n?, sw?, tex? }; рисуется от дальних к ближним, задние отбрасываются
  function mesh(cam, faces, o) {
    o = o || {};
    return faces.map(f => {
      const nn = f.n || faceN(f.pts);
      const cz = f.pts.reduce((acc, p) => acc + cam.depth(p), 0) / f.pts.length;
      return { f, nn, cz };
    }).filter(x => o.two || visible(cam, x.f.pts, x.nn)).sort((a, b) => b.cz - a.cz)
      .map(x => face(cam, x.f.pts, x.f.c, { n: x.nn, sw: x.f.sw != null ? x.f.sw : (o.sw != null ? o.sw : 1.2), two: true, tex: x.f.tex, amb: o.amb, lit: x.f.lit })).join('');
  }
  // лофт: секции — массивы точек одинаковой длины (замкнутые контуры), соединяются полосами; colors(i,j) — цвет полосы
  function loft(sections, color, o) {
    o = o || {};
    const F = [], m = sections[0].length;
    for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < m; j++) {
      const k = (j + 1) % m, q = [sections[i][j], sections[i][k], sections[i + 1][k], sections[i + 1][j]];
      F.push({ pts: o.flip ? q.slice().reverse() : q, c: typeof color === 'function' ? color(i, j) : color });
    }
    if (o.caps) { F.push({ pts: o.flip ? sections[0] : sections[0].slice().reverse(), c: o.capFill || (typeof color === 'function' ? color(0, 0) : color) }); F.push({ pts: o.flip ? sections[sections.length - 1].slice().reverse() : sections[sections.length - 1], c: o.capFill || (typeof color === 'function' ? color(0, 0) : color) }); }
    return F;
  }

  /* ---------- текстуры на гранях ---------- */
  // аффинное отображение единичного квадрата на три вершины проекции грани
  const affine = (A, B, D) => `matrix(${fx(B[0] - A[0])} ${fx(B[1] - A[1])} ${fx(D[0] - A[0])} ${fx(D[1] - A[1])} ${fx(A[0])} ${fx(A[1])})`;
  // tex — id шаблона паттерна (k-wood, k-brick, k-tile…), натягивается на грань; scale — повторов на грань [u, v]
  function texture(cam, pts, tex, scale) {
    const d = d3(cam, pts); if (!d) return '';
    // сильно сокращённая грань: делим на ячейки, чтобы рисунок шёл по перспективе, а не наискось
    const behind = pts.length === 4 && !pts.every(p => cam.depth(p) > 0.2);
    if (pts.length === 4) {
      const S = pts.map(cam.P), L = (a, b) => Math.hypot(S[a][0] - S[b][0], S[a][1] - S[b][1]) + 0.01;
      // грань уходит за спину зрителя: режем на мелкие ячейки и рисуем только те, что перед камерой
      const nu = behind ? 10 : Math.min(6, Math.max(1, Math.ceil(Math.abs(Math.log(L(0, 3) / L(1, 2))) * 8)));
      const nv = behind ? 10 : Math.min(6, Math.max(1, Math.ceil(Math.abs(Math.log(L(0, 1) / L(3, 2))) * 8)));
      if (nu > 1 || nv > 1) {
        const [su, sv] = scale || [1, 1];
        const Q = (u, v) => [0, 1, 2].map(k => pts[0][k] * (1 - u) * (1 - v) + pts[1][k] * u * (1 - v) + pts[2][k] * u * v + pts[3][k] * (1 - u) * v);
        let out = '';
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv;
          const c = [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
          if (behind && !c.every(p => cam.depth(p) > 0.25)) continue;
          const A = cam.P(c[0]), B = cam.P(c[1]), D = cam.P(c[3]);
          // экранная точка = A + (B-A)·(px/(100su) - u0)·nu + (D-A)·(py/(100sv) - v0)·nv
          const bx = (B[0] - A[0]) * nu, by = (B[1] - A[1]) * nu, dx = (D[0] - A[0]) * nv, dy = (D[1] - A[1]) * nv;
          const id = uid('t');
          const mm = `matrix(${f4(bx / su / 100)} ${f4(by / su / 100)} ${f4(dx / sv / 100)} ${f4(dy / sv / 100)} ${f4(A[0] - bx * u0 - dx * v0)} ${f4(A[1] - by * u0 - dy * v0)})`;
          out += `<defs><pattern id="${id}" href="#${tex}" patternTransform="${mm}"/></defs><path d="${d3(cam, c)}" fill="url(#${id})" pointer-events="none"/>`;
        }
        return out;
      }
    }
    const A = cam.P(pts[0]), B = cam.P(pts[1]), D = cam.P(pts[3] || pts[2]);
    const [su, sv] = scale || [1, 1], id = uid('t');
    const m = [B[0] - A[0], B[1] - A[1], D[0] - A[0], D[1] - A[1], A[0], A[1]];
    const mm = `matrix(${f4(m[0] / su / 100)} ${f4(m[1] / su / 100)} ${f4(m[2] / sv / 100)} ${f4(m[3] / sv / 100)} ${f4(m[4])} ${f4(m[5])})`;
    return `<defs><pattern id="${id}" href="#${tex}" patternTransform="${mm}"/></defs><path d="${d}" fill="url(#${id})" pointer-events="none"/>`;
  }

  /* ---------- надписи ровно на табличке ---------- */
  // q: три точки экрана [левый верх, правый верх, левый низ] или 3D-точки с cam; text — строка или массив строк
  // o: { size (доля высоты), font, weight, color, pad (доля), align, ls }
  function label(cam, q, text, o) {
    o = o || {};
    const S = cam ? q.map(cam.P) : q;
    const A = S[0], B = S[1], D = S[2];
    const W = Math.hypot(B[0] - A[0], B[1] - A[1]), H = Math.hypot(D[0] - A[0], D[1] - A[1]);
    if (W < 4 || H < 3) return '';
    const lines = Array.isArray(text) ? text : [text];
    const pad = (o.pad != null ? o.pad : 0.08) * W, padY = (o.padY != null ? o.padY : 0.12) * H;
    const fs = Math.min((o.size || 0.62) * (H - padY * 2) / lines.length, o.max || 999) * (lines.length > 1 ? 1.15 : 1);
    const k = o.wide || 0.56; // средняя ширина глифа в долях кегля
    const m = `matrix(${f4((B[0] - A[0]) / W)} ${f4((B[1] - A[1]) / W)} ${f4((D[0] - A[0]) / H)} ${f4((D[1] - A[1]) / H)} ${f4(A[0])} ${f4(A[1])})`;
    const al = o.align === 'start' ? 'left' : o.align === 'end' ? 'right' : o.align;
    const anchor = al === 'left' ? 'start' : al === 'right' ? 'end' : 'middle', tx = al === 'left' ? pad : al === 'right' ? W - pad : W / 2;
    const lh = (H - padY * 2) / lines.length;
    return `<g transform="${m}">${lines.map((t, i) => {
      const est = t.length * fs * k + (o.ls || 0) * t.length, avail = W - pad * 2;
      const fit = est > avail ? ` textLength="${fx(avail)}" lengthAdjust="spacingAndGlyphs"` : '';
      return `<text x="${fx(tx)}" y="${fx(padY + lh * (i + 0.5) + fs * 0.36)}" text-anchor="${anchor}" font-family="${o.font || 'Oswald, sans-serif'}" font-size="${fx(fs)}" font-weight="${o.weight || 500}" fill="${o.color || INK}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${fit}>${t}</text>`;
    }).join('')}</g>`;
  }
  // табличка на плоскости: фон + рамка + текст. q3 — 4 3D-точки (ЛВ, ПВ, ПН, ЛН)
  function plate(cam, q3, text, o) {
    o = o || {};
    return face(cam, q3, o.bg || '#e9e2cf', { n: o.n, sw: o.sw != null ? o.sw : 1.6, two: true, lit: o.lit }) + label(cam, [q3[0], q3[1], q3[3]], text, o);
  }

  /* ---------- свет и тень ---------- */
  // световое пятно (экранное), смешивается «осветлением»
  function glow(x, y, rx, ry, color, op) {
    const id = uid('g');
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op != null ? op : 0.5}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry || rx)}" fill="url(#${id})" style="mix-blend-mode:screen" pointer-events="none"/>`;
  }
  // мягкая тень на полу под предметом: прямоугольник [x0,z0]-[x1,z1] на высоте y
  function floorShadow(cam, x0, z0, x1, z1, op, y) {
    y = y || 0.001;
    const d = d3(cam, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]);
    return d ? `<path d="${d}" fill="#000" opacity="${op != null ? op : 0.45}" filter="url(#k-blur)" pointer-events="none"/>` : '';
  }
  // конус света от лампы вниз
  function cone(cam, top, r0, bottomY, r1, color, op) {
    const id = uid('c'), A = cam.P(top), B = cam.P([top[0], bottomY, top[2]]);
    const w0 = cam.px(top, r0), w1 = cam.px([top[0], bottomY, top[2]], r1);
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="${op || 0.35}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="M${fx(A[0] - w0)} ${fx(A[1])} L${fx(A[0] + w0)} ${fx(A[1])} L${fx(B[0] + w1)} ${fx(B[1])} L${fx(B[0] - w1)} ${fx(B[1])}Z" fill="url(#${id})" style="mix-blend-mode:screen" pointer-events="none"/>`;
  }

  /* ---------- люди и картинки в мире ---------- */
  // фигура в полный рост: feet — точка на полу [x,0,z], h — рост в метрах; art — svg-строка; o.vb — viewBox; o.top/o.bottom — где в vb макушка и подошвы
  function figure(cam, feet, h, art, o) {
    o = o || {};
    const vb = o.vb || (/viewBox="([^"]+)"/.exec(art) || [0, '0 0 240 620'])[1];
    const [vx, vy, vw, vh] = vb.split(/\s+/).map(Number);
    const top = o.top != null ? o.top : vy, bottom = o.bottom != null ? o.bottom : vy + vh;
    const F = cam.P(feet), T = cam.P([feet[0], feet[1] + h, feet[2]]);
    const s = (F[1] - T[1]) / (bottom - top);
    const ax = o.ax != null ? o.ax : vx + vw / 2;
    const x = F[0] - (ax - vx) * s, y = T[1] - (top - vy) * s;
    const inner = art.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<svg x="${fx(x)}" y="${fx(y)}" width="${fx(vw * s)}" height="${fx(vh * s)}" viewBox="${vb}"${o.flip ? ' transform="scale(-1 1)"' : ''}>${inner}</svg>`;
  }
  // портрет-бюст за стойкой: headTop — высота макушки в метрах; o.top/o.chin — макушка и подбородок в vb портрета; o.clipY — по какой высоте (м) срезать снизу
  function bust(cam, pos, headTop, art, o) {
    o = o || {};
    const top = o.top || 62, chin = o.chin || 186, headH = o.headH || 0.24;
    const T = cam.P([pos[0], headTop, pos[2]]), C = cam.P([pos[0], headTop - headH, pos[2]]);
    const s = (C[1] - T[1]) / (chin - top);
    const x = T[0] - 120 * s, y = T[1] - top * s;
    const inner = art.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    let clip = '';
    if (o.clipY != null) { const Y = cam.P([pos[0], o.clipY, pos[2]])[1], id = uid('b'); clip = id; return `<defs><clipPath id="${id}"><rect x="${fx(x - 200)}" y="${fx(y - 200)}" width="${fx(240 * s + 400)}" height="${fx(Y - y + 200)}"/></clipPath></defs><g clip-path="url(#${id})"><svg x="${fx(x)}" y="${fx(y)}" width="${fx(240 * s)}" height="${fx(300 * s)}" viewBox="0 0 240 300">${o.noBg ? inner : inner}</svg></g>`; }
    return `<svg x="${fx(x)}" y="${fx(y)}" width="${fx(240 * s)}" height="${fx(300 * s)}" viewBox="0 0 240 300">${inner}</svg>`;
  }
  // плоская картинка на 3D-плоскости (постер, фото, схема): q3 — ЛВ, ПВ, ЛН; art — svg со своим viewBox
  function onPlane(cam, q3, art) {
    const vbs = (/viewBox="([^"]+)"/.exec(art) || [0, '0 0 100 100'])[1], vb = vbs.split(/\s+/).map(Number);
    const A = cam.P(q3[0]), B = cam.P(q3[1]), D = cam.P(q3[2]);
    // единичный квадрат картинки → три точки плоскости; вложенный svg обрезает всё, что вылезает за рамку
    const m = `matrix(${f4((B[0] - A[0]) / vb[2])} ${f4((B[1] - A[1]) / vb[2])} ${f4((D[0] - A[0]) / vb[3])} ${f4((D[1] - A[1]) / vb[3])} ${f4(A[0])} ${f4(A[1])})`;
    return `<g transform="${m}"><svg width="${vb[2]}" height="${vb[3]}" viewBox="${vbs}" overflow="hidden">${art.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>`;
  }
  // перспективная сетка на плоскости (плитка пола, кафель стен): o — origin, u, v — векторы, nu×nv клеток
  function grid(cam, o, u, v, nu, nv, col, sw) {
    let s = '';
    for (let i = 0; i <= nu; i++) s += line3(cam, add(o, mul(u, i / nu)), add(add(o, mul(u, i / nu)), v));
    for (let j = 0; j <= nv; j++) s += line3(cam, add(o, mul(v, j / nv)), add(add(o, mul(v, j / nv)), u));
    return `<path d="${s}" stroke="${col}" stroke-width="${sw || 1}" fill="none"/>`;
  }
  // шахматка или чередующаяся плитка
  function checker(cam, o, u, v, nu, nv, c1, c2) {
    let s = '';
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = add(add(o, mul(u, i / nu)), mul(v, j / nv)), b = add(a, mul(u, 1 / nu)), c = add(b, mul(v, 1 / nv)), d = add(a, mul(v, 1 / nv));
      const p = d3(cam, [a, b, c, d]); if (p) s += `<path d="${p}" fill="${(i + j) % 2 ? c2 : c1}"/>`;
    }
    return s;
  }

  /* ---------- общие определения: градиенты и шаблоны текстур ---------- */
  const DEFS = `
    <linearGradient id="k-ao" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
    <linearGradient id="k-aoUp" x1="0" y1="1" x2="0" y2="0"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
    <linearGradient id="k-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="k-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="k-blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="k-grime" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05 .09" numOctaves="4" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 -.5" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>
    <filter id="k-speck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.2 -1.25" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>
    <!-- шаблоны текстур в единичной клетке 100×100; натягиваются на грань через patternTransform -->
    <pattern id="k-wood" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#000" opacity="0"/>${[8, 22, 31, 47, 58, 71, 84, 93].map((y, i) => `<path d="M0 ${y} C30 ${y + (i % 2 ? 3 : -3)} 60 ${y + (i % 3 ? -2 : 2)} 100 ${y}" stroke="#000" stroke-opacity=".16" stroke-width="${i % 3 ? 1.2 : 2.2}" fill="none"/>`).join('')}<ellipse cx="64" cy="40" rx="7" ry="2.4" fill="none" stroke="#000" stroke-opacity=".2"/></pattern>
    <pattern id="k-planks" width="100" height="100" patternUnits="userSpaceOnUse">${[0, 25, 50, 75].map(y => `<path d="M0 ${y} H100" stroke="#000" stroke-opacity=".4" stroke-width="1.6"/><path d="M0 ${y + 1.5} H100" stroke="#fff" stroke-opacity=".08" stroke-width="1"/>`).join('')}${[[30, 0], [80, 25], [10, 50], [60, 75]].map(([x, y]) => `<path d="M${x} ${y} V${y + 25}" stroke="#000" stroke-opacity=".35" stroke-width="1.4"/>`).join('')}${[6, 14, 31, 39, 56, 64, 81, 89].map((y, i) => `<path d="M0 ${y} C40 ${y + (i % 2 ? 1.5 : -1.5)} 70 ${y} 100 ${y}" stroke="#000" stroke-opacity=".1" fill="none"/>`).join('')}</pattern>
    <pattern id="k-brick" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 8 }, (_, r) => `<path d="M0 ${r * 12.5} H100" stroke="#000" stroke-opacity=".35" stroke-width="1.4"/>${[0, 1, 2, 3].map(c => `<path d="M${(c * 25 + (r % 2) * 12.5) % 100} ${r * 12.5} V${r * 12.5 + 12.5}" stroke="#000" stroke-opacity=".35" stroke-width="1.4"/>`).join('')}`).join('')}</pattern>
    <pattern id="k-tile" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 0 H100 M0 50 H100 M0 100 H100 M0 0 V100 M50 0 V100 M100 0 V100" stroke="#000" stroke-opacity=".22" stroke-width="2"/><path d="M2 2 H48 M52 52 H98" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/></pattern>
    <pattern id="k-tileS" width="100" height="100" patternUnits="userSpaceOnUse">${[0, 20, 40, 60, 80, 100].map(v => `<path d="M0 ${v} H100 M${v} 0 V100" stroke="#000" stroke-opacity=".2" stroke-width="1.2"/>`).join('')}</pattern>
    <pattern id="k-shutter" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i * 10 + 2} H100" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/><path d="M0 ${i * 10 + 9} H100" stroke="#000" stroke-opacity=".38" stroke-width="2"/>`).join('')}</pattern>
    <pattern id="k-metal" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${i * 7 + 3} H100" stroke="#fff" stroke-opacity="${i % 3 ? 0.05 : 0.1}"/>`).join('')}</pattern>
    <pattern id="k-concrete" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 37) % 100}" cy="${(i * 61) % 100}" r="${(i % 4) * 0.5 + 0.6}" fill="#000" fill-opacity=".18"/>`).join('')}<path d="M0 50 H100" stroke="#000" stroke-opacity=".2"/></pattern>
    <pattern id="k-mesh" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 10} 0 L${i * 10 + 100} 100 M${i * 10} 0 L${i * 10 - 100} 100" stroke="#b9bfc8" stroke-opacity=".55" stroke-width=".8"/>`).join('')}</pattern>
    <pattern id="k-fabric" width="100" height="100" patternUnits="userSpaceOnUse">${Array.from({ length: 20 }, (_, i) => `<path d="M0 ${i * 5} H100" stroke="#000" stroke-opacity=".06"/>`).join('')}</pattern>`;
  function installDefs() {
    const d = document.querySelector('svg[aria-hidden="true"] defs');
    if (!d || document.getElementById('k-ao')) return;
    d.insertAdjacentHTML('beforeend', DEFS);
  }
  if (document.readyState !== 'loading') installDefs(); else document.addEventListener('DOMContentLoaded', installDefs);
  installDefs();

  // дождь, видимый в свете: косые штрихи разной длины
  function rain(n, seed, col, op, area) {
    const a = area || [0, 0, 960, 540];
    let k = seed || 1; const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    let s = '';
    for (let i = 0; i < n; i++) { const x = a[0] + r() * a[2], y = a[1] + r() * a[3], l = 8 + r() * 18; s += `M${fx(x)} ${fx(y)} l${fx(-l * 0.18)} ${fx(l)}`; }
    return `<path d="${s}" stroke="${col || '#c9d6ff'}" stroke-opacity="${op || 0.35}" stroke-width="1.2" stroke-linecap="round"/>`;
  }

  window.Kit = { INK, uid, hex, toHex, mix, tone, sub, add, mul, dot, cross, norm, fx, camera, d3, line3, face, box, cyl, hull, tube, mesh, loft, faceN, texture, label, plate, glow, floorShadow, cone, figure, bust, onPlane, grid, checker, rain, lit, DEFS, installDefs };
})();
