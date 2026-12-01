/* Кинокамера для сюжетных страниц.
   Страница описывается полем shot (ракурс), move (движение камеры), fx (атмосфера), bars (чёрные полосы).
   Картинка собирается из трёх слоёв — фон, герои, передний план. Камера двигает слои с разной скоростью,
   поэтому при наезде получается настоящая глубина, а не плоский зум.

   shot: two (по умолчанию) · low (снизу вверх) · high (сверху вниз) · ots (через плечо) · close (крупно)
         eyes (полоска с глазами) · dutch (кренёная камера) · split (диагональный разрез) · wide (общий план)
         sil (силуэты против света) · loom (нависает над героем) · insert (вставка с предметом, art: 'segment')
   focus: 'left' | 'right' — кто в центре кадра
   move:  push · pull · panL · panR · tiltUp · tiltDown · crane · still · shake
   fx:    строка или массив: rain dust speed flash impact leak grain
   Рисованные кадры (loom, insert) лежат в shots.js. */
(function () {
  const W = 960, H = 540, CX = W / 2, CY = H / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => 1 - Math.pow(1 - k, 3);
  const easeIO = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rnd = seed => { let k = seed || 7; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };

  /* ---------- общие фильтры и градиенты ---------- */
  const DEFS = `
    <filter id="c-b3" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur data-blur="bg" stdDeviation="3"/></filter>
    <filter id="c-b8" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur data-blur="bg" stdDeviation="8"/></filter>
    <filter id="c-far" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur data-blur="far" stdDeviation="0"/></filter>
    <filter id="c-near" x="-15%" y="-15%" width="130%" height="130%"><feColorMatrix type="matrix" values=".3 0 0 0 0  0 .3 0 0 0  0 0 .36 0 .01  0 0 0 1 0"/><feGaussianBlur data-blur="fg" stdDeviation="4"/></filter>
    <filter id="c-sil" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="matrix" values="0 0 0 0 .02  0 0 0 0 .02  0 0 0 0 .05  0 0 0 1 0"/></filter>
    <filter id="c-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
    <radialGradient id="c-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="c-dim" cx="50%" cy="50%" r="72%"><stop offset=".35" stop-color="#05060d" stop-opacity="0"/><stop offset="1" stop-color="#05060d" stop-opacity=".82"/></radialGradient>
    <linearGradient id="c-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0b14" stop-opacity="0"/><stop offset="1" stop-color="#0a0b14" stop-opacity=".85"/></linearGradient>`;

  /* портрет так, чтобы линия глаз пришлась на eyeY, а центр — на cx */
  function frame(k, cx, eyeY) {
    const w = 330 * k, h = 412 * k, s = h / 300;
    return { w, h, x: cx - w / 2, y: eyeY - 136 * s };
  }

  /* ---------- сборка кадров ---------- */
  const SHOT = {};
  const has = (p, side) => p[side] ? { key: p[side], mood: p[side + 'Mood'] } : null;
  const pair = p => {
    const f = p.focus || (p.left ? 'left' : 'right'), o = f === 'left' ? 'right' : 'left';
    return { f, o, F: has(p, f), O: has(p, o) };
  };

  SHOT.low = (p, X) => {
    const { f, F, O } = pair(p), b = frame(1.62, CX + (f === 'left' ? -60 : 60), 238);
    const rays = Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + (i - 7) * 0.17; return `<path d="M${CX} 600 L${(CX + Math.cos(a - 0.04) * 1300).toFixed(0)} ${(600 + Math.sin(a - 0.04) * 1300).toFixed(0)} L${(CX + Math.cos(a + 0.04) * 1300).toFixed(0)} ${(600 + Math.sin(a + 0.04) * 1300).toFixed(0)}Z"/>`; }).join('');
    const beams = [0, 1, 2, 3].map(i => `<path d="M${-40 + i * 60} -20 L${CX - 160 + i * 36} 150M${W + 40 - i * 60} -20 L${CX + 160 - i * 36} 150" stroke="#05060d" stroke-width="${14 - i * 2}" opacity=".5"/>`).join('');
    return {
      bg: `${X.BG()}<rect width="${W}" height="${H}" fill="#05060d" opacity=".45"/><g fill="#fff3c8" opacity=".09">${rays}</g>${beams}`,
      mid: X.portraitAt(F.key, F.mood, b.x, b.y, b.w, b.h, f, f === 'right'),
      fg: O ? `<g filter="url(#c-near)" opacity=".92">${X.portraitAt(O.key, O.mood, f === 'left' ? 640 : -110, 330, 330 * 0.78, 412 * 0.78, f === 'left' ? 'right' : 'left', f === 'left')}</g>` : '',
      cam: { z: [0.0, 0.07], py: [26, 0], roll: [-4, -4], dur: 8 }
    };
  };

  SHOT.high = (p, X) => {
    const { f, F, O } = pair(p), b = frame(0.62, CX + (f === 'left' ? -40 : 40), 392);
    const lines = Array.from({ length: 13 }, (_, i) => `<path d="M${CX} 640 L${-300 + i * 130} -80" stroke="#3a3f62" stroke-width="2" opacity=".55"/>`).join('') + Array.from({ length: 6 }, (_, i) => `<path d="M0 ${230 + i * i * 14} H${W}" stroke="#3a3f62" stroke-width="2" opacity=".4"/>`).join('');
    return {
      bg: `${X.BG()}<rect width="${W}" height="${H}" fill="#0b0c18" opacity=".55"/>${lines}<ellipse cx="${CX + (f === 'left' ? -40 : 40)}" cy="470" rx="250" ry="70" fill="url(#c-glow)" opacity=".55"/>`,
      mid: X.portraitAt(F.key, F.mood, b.x, b.y, b.w, b.h, f, f === 'right'),
      fg: O ? `<g filter="url(#c-near)">${X.portraitAt(O.key, O.mood, f === 'left' ? 520 : -190, -430, 330 * 1.6, 412 * 1.6, f === 'left' ? 'right' : 'left', f === 'left')}</g>` : '',
      cam: { z: [0.09, 0.0], py: [-14, 0], roll: [3, 3], dur: 8 }
    };
  };

  SHOT.ots = (p, X) => {
    const { f, F, O } = pair(p), nearLeft = f === 'right', nb = frame(1.9, nearLeft ? 40 : W - 40, 262), fb = frame(1.05, nearLeft ? 640 : 330, 222);
    return {
      bg: `<g filter="url(#c-b3)">${X.BG()}</g><rect width="${W}" height="${H}" fill="#05060d" opacity=".25"/>`,
      mid: `<g ${p.rack ? 'filter="url(#c-far)"' : ''}>${X.portraitAt(F.key, F.mood, fb.x, fb.y, fb.w, fb.h, f, f === 'right')}</g>`,
      fg: O ? `<g filter="url(#c-near)">${X.portraitAt(O.key, O.mood, nb.x, nb.y, nb.w, nb.h, nearLeft ? 'left' : 'right', !nearLeft)}</g>` : '',
      cam: { z: [0, 0.04], px: [nearLeft ? -16 : 16, 0], dur: 8 },
      rack: p.rack === false ? null : { fg: [0, 4.5], far: [5, 0], t0: 0.6, t1: 2.0 }
    };
  };

  SHOT.close = (p, X) => {
    const { f, F } = pair(p), b = frame(2.5, CX, 252);
    return {
      bg: `<g filter="url(#c-b8)">${X.BG()}</g><rect width="${W}" height="${H}" fill="#05060d" opacity=".4"/>`,
      mid: X.portraitAt(F.key, F.mood, b.x, b.y, b.w, b.h, f, f === 'right'),
      fg: '',
      cam: { z: [0, 0.13], py: [0, -10], dur: 11 }
    };
  };

  /* полоска с глазами: чёрное кино-окно, только взгляд */
  SHOT.eyes = (p, X) => {
    const { f, F } = pair(p), b = frame(3.9, CX, 276);
    return {
      defsExtra: `<clipPath id="c-strip"><rect x="0" y="204" width="${W}" height="140"/></clipPath>`,
      bg: `<rect width="${W}" height="${H}" fill="#020204"/>`,
      mid: `<g clip-path="url(#c-strip)"><rect x="0" y="204" width="${W}" height="140" fill="#14131c"/>${X.portraitAt(F.key, F.mood, b.x, b.y, b.w, b.h, f, f === 'right')}<path d="M0 204 H${W}M0 344 H${W}" stroke="#05060d" stroke-width="10"/></g>
        <path d="M0 202 H${W}M0 346 H${W}" stroke="#f2ead8" stroke-width="2" opacity=".75"/>
        <path d="M-200 346 L-120 204 L-60 204 L-140 346Z" fill="#fff" opacity=".22" class="cn-sweep"/>`,
      fg: '',
      cam: { z: [0, 0.07], dur: 9 }
    };
  };

  SHOT.dutch = (p, X) => {
    const L = has(p, 'left'), R = has(p, 'right'), t = p.roll != null ? p.roll : -8;
    return {
      bg: `${X.BG()}`,
      mid: (L ? X.portraitAt(L.key, L.mood, 40, 540 - 412 + 22, 330, 412, 'left', false) : '') + (R ? X.portraitAt(R.key, R.mood, 590, 540 - 412 + 22, 330, 412, 'right', true) : ''),
      fg: '',
      cam: { z: [0.0, 0.05], roll: [t, t - 1.2], base: 1.26, dur: 9 }
    };
  };

  SHOT.split = (p, X) => {
    const L = has(p, 'left'), R = has(p, 'right');
    const lb = frame(1.18, 250, 236), rb = frame(1.18, 700, 236);
    const rays = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return `<path d="M480 270 L${(480 + Math.cos(a - 0.03) * 1000).toFixed(0)} ${(270 + Math.sin(a - 0.03) * 1000).toFixed(0)} L${(480 + Math.cos(a + 0.03) * 1000).toFixed(0)} ${(270 + Math.sin(a + 0.03) * 1000).toFixed(0)}Z"/>`; }).join('');
    return {
      defsExtra: `<clipPath id="c-sl"><path d="M0 0 H610 L350 540 H0Z"/></clipPath><clipPath id="c-sr"><path d="M610 0 H960 V540 H350Z"/></clipPath>`,
      bg: `${X.BG()}<path d="M0 0 H610 L350 540 H0Z" fill="#2a4a8a" opacity=".36"/><path d="M610 0 H960 V540 H350Z" fill="#a82c1e" opacity=".34"/><g fill="#fff" opacity=".07">${rays}</g>`,
      mid: `<g clip-path="url(#c-sl)">${L ? X.portraitAt(L.key, L.mood, lb.x, lb.y, lb.w, lb.h, 'left', false) : ''}</g><g clip-path="url(#c-sr)">${R ? X.portraitAt(R.key, R.mood, rb.x, rb.y, rb.w, rb.h, 'right', true) : ''}</g>
        <path d="M610 -10 L350 550" stroke="#fff" stroke-width="7"/><path d="M610 -10 L350 550" stroke="#fff6d8" stroke-width="22" opacity=".35" filter="url(#c-soft)"/>`,
      fg: '',
      cam: { z: [0, 0.035], dur: 8, shake: 5 }
    };
  };

  SHOT.wide = (p, X) => {
    const L = has(p, 'left'), R = has(p, 'right'), k = 0.5, h = 412 * k;
    return {
      bg: `${X.BG()}<rect width="${W}" height="${H}" fill="url(#c-floor)"/>`,
      mid: (L ? X.portraitAt(L.key, L.mood, 250, 540 - h - 40, 330 * k, h, 'left', false) : '') + (R ? X.portraitAt(R.key, R.mood, 470, 540 - h - 40, 330 * k, h, 'right', true) : ''),
      fg: '',
      cam: { z: [0.0, 0.06], py: [34, -10], dur: 11 }
    };
  };

  SHOT.sil = (p, X) => {
    const L = has(p, 'left'), R = has(p, 'right');
    return {
      bg: `${X.BG()}<ellipse cx="${CX}" cy="300" rx="520" ry="300" fill="url(#c-glow)" opacity=".85"/>`,
      mid: `<g filter="url(#c-sil)">${(L ? X.portraitAt(L.key, L.mood, 40, 540 - 412 + 22, 330, 412, 'left', false) : '') + (R ? X.portraitAt(R.key, R.mood, 590, 540 - 412 + 22, 330, 412, 'right', true) : '')}</g>`,
      fg: '',
      cam: { z: [0.02, 0.08], dur: 9 }
    };
  };

  /* ---------- Cine.page: SVG кадра ---------- */
  function build(p, X) {
    const fn = SHOT[p.shot] || (window.CineShots && CineShots[p.shot]);
    if (!fn) return null;
    const bgX = () => (X.BG[p.bg] || X.BG.city)();
    const R = fn(p, { BG: bgX, portraitAt: X.portraitAt, frame, W, H, rnd });
    R.cam = Object.assign({ dur: 9 }, R.cam);
    return R;
  }
  const cache = {};   // раскладка камеры: Cine.run берёт её из последней собранной страницы
  function page(p, X) {
    const R = build(p, X);
    if (!R) return X.uniq(X.svg('', X.VB, 'story-svg'));
    cache.last = { p, cam: R.cam, rack: R.rack };
    const svg = X.svg(`<defs>${DEFS}${R.defsExtra || ''}</defs>
      <g data-cam="bg">${R.bg}</g><g data-cam="mid">${R.mid}</g><g data-cam="fg">${R.fg || ''}</g>`, X.VB, 'story-svg');
    return X.uniq(svg).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
  }
  const handles = p => !!(p && p.shot && p.shot !== 'two' && (SHOT[p.shot] || (window.CineShots && CineShots[p.shot])));

  /* ---------- движения камеры ---------- */
  const MOVES = {
    push: c => { c.z = [0, 0.08]; c.px = [0, 0]; c.py = [0, 0]; },
    pull: c => { c.z = [0.09, 0]; c.px = [0, 0]; c.py = [0, 0]; },
    panL: c => { c.z = [0.05, 0.05]; c.px = [34, -34]; c.py = [0, 0]; },
    panR: c => { c.z = [0.05, 0.05]; c.px = [-34, 34]; c.py = [0, 0]; },
    tiltUp: c => { c.z = [0.05, 0.05]; c.px = [0, 0]; c.py = [26, -26]; },
    tiltDown: c => { c.z = [0.05, 0.05]; c.px = [0, 0]; c.py = [-26, 26]; },
    crane: c => { c.z = [0.0, 0.1]; c.px = [0, 0]; c.py = [36, -18]; },
    still: c => { c.z = [0.02, 0.02]; c.px = [0, 0]; c.py = [0, 0]; c.hh = 0.3; },
    shake: c => { c.shake = 9; }
  };
  const DEPTH = { bg: 0.42, mid: 1, fg: 1.9 };

  let run = null, raf = 0, grainURL = '';
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; run = null; }

  function frameAt(r, t) {
    const c = r.cfg, k = clamp(t / c.dur, 0, 1), e = easeIO(k);
    const z = c.z[0] + (c.z[1] - c.z[0]) * e;
    const px = c.px[0] + (c.px[1] - c.px[0]) * e, py = c.py[0] + (c.py[1] - c.py[0]) * e;
    const ro = c.roll[0] + (c.roll[1] - c.roll[0]) * e;
    const calm = r.calm ? 0 : 1;
    const hx = (Math.sin(t * 1.27) * 0.8 + Math.sin(t * 2.9 + 1) * 0.3) * c.hh * calm;
    const hy = (Math.sin(t * 1.05 + 2) * 0.8 + Math.sin(t * 2.3) * 0.25) * c.hh * calm;
    const hr = Math.sin(t * 0.8) * c.hr * calm;
    const dec = Math.exp(-t * 3.2);
    const sx = c.shake ? (Math.random() - 0.5) * c.shake * 2 * dec * calm + (c.tremble ? (Math.random() - 0.5) * c.tremble * calm : 0) : (c.tremble ? (Math.random() - 0.5) * c.tremble * calm : 0);
    const sy = c.shake ? (Math.random() - 0.5) * c.shake * 2 * dec * calm + (c.tremble ? (Math.random() - 0.5) * c.tremble * calm : 0) : (c.tremble ? (Math.random() - 0.5) * c.tremble * calm : 0);
    const kick = r.kick > 0 ? (Math.random() - 0.5) * r.kick * 2 : 0;
    for (const name in r.layers) {
      const g = r.layers[name], d = DEPTH[name];
      const s = c.base * (1 + z * d);
      const tx = (px + hx) * d + sx * (0.4 + 0.6 * d) + kick, ty = (py + hy) * d + sy * (0.4 + 0.6 * d) + kick;
      g.setAttribute('transform', `translate(${CX} ${CY}) rotate(${(ro + hr).toFixed(3)}) scale(${s.toFixed(4)}) translate(${(-CX + tx / s).toFixed(2)} ${(-CY + ty / s).toFixed(2)})`);
    }
    if (r.kick > 0) r.kick *= 0.82;
    // смена фокуса
    if (r.rack && r.blurEls) {
      const R = r.rack, kk = clamp((t - R.t0) / (R.t1 - R.t0), 0, 1), e2 = easeIO(kk);
      for (const key of ['fg', 'far']) if (R[key] && r.blurEls[key]) {
        const v = R[key][0] + (R[key][1] - R[key][0]) * e2;
        if (Math.abs(v - (r.lastBlur[key] || -9)) > 0.15) { r.lastBlur[key] = v; r.blurEls[key].forEach(el => el.setAttribute('stdDeviation', v.toFixed(2))); }
      }
    }
  }
  function loop(now) {
    raf = 0;
    const r = run;
    if (!r) return;
    if (!r.art.isConnected || r.art.closest('[hidden]')) { stop(); return; }
    const t = (now - r.t0) / 1000;
    frameAt(r, t);
    // после основного движения камера «дышит» ещё долго, но кадры реже
    raf = requestAnimationFrame(loop);
  }

  /* ---------- слои поверх картинки ---------- */
  function noise() {
    if (grainURL) return grainURL;
    try {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'), d = x.createImageData(128, 128), r = rnd(11);
      for (let i = 0; i < d.data.length; i += 4) { const v = 90 + r() * 165; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); grainURL = c.toDataURL('image/png');
    } catch (e) { grainURL = ''; }
    return grainURL;
  }
  function speedSVG() {
    let s = '';
    const r = rnd(5);
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, w = 0.004 + r() * 0.012, r0 = 0.42 + r() * 0.2;
      s += `<path d="M${(480 + Math.cos(a) * 480 * r0 * 1.9).toFixed(0)} ${(270 + Math.sin(a) * 270 * r0 * 1.9).toFixed(0)} L${(480 + Math.cos(a - w) * 1500).toFixed(0)} ${(270 + Math.sin(a - w) * 1500).toFixed(0)} L${(480 + Math.cos(a + w) * 1500).toFixed(0)} ${(270 + Math.sin(a + w) * 1500).toFixed(0)}Z"/>`;
    }
    return `<svg class="cine-speed" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice"><g fill="#fff" opacity=".55">${s}</g></svg>`;
  }
  function rainSVG() {
    let s = '';
    const r = rnd(9);
    for (let i = 0; i < 140; i++) { const x = r() * 960, y = r() * 540, l = 10 + r() * 20; s += `M${x.toFixed(0)} ${y.toFixed(0)}l${(-l * 0.22).toFixed(1)} ${l.toFixed(1)}`; }
    return `<div class="cine-rain"><svg viewBox="0 0 960 540" preserveAspectRatio="none"><path d="${s}" stroke="#cfdcff" stroke-width="1.2" opacity=".5"/><path d="${s}" transform="translate(0 540)" stroke="#cfdcff" stroke-width="1.2" opacity=".5"/></svg></div>`;
  }
  function overlays(art, fxSet, bars, grain) {
    let h = '<div class="cine-fx" aria-hidden="true"><i class="cine-vig"></i>';
    if (grain && noise()) h += `<i class="cine-grain" style="background-image:url(${noise()})"></i>`;
    if (fxSet.has('leak')) h += '<i class="cine-leak"></i>';
    if (fxSet.has('rain')) h += rainSVG();
    if (fxSet.has('dust')) { const r = rnd(3); for (let i = 0; i < 16; i++) h += `<b class="cine-dust" style="left:${(r() * 100).toFixed(1)}%;top:${(20 + r() * 80).toFixed(1)}%;--s:${(2 + r() * 4).toFixed(1)}px;--d:${(7 + r() * 8).toFixed(1)}s;animation-delay:-${(r() * 10).toFixed(1)}s"></b>`; }
    if (fxSet.has('speed')) h += speedSVG();
    if (fxSet.has('flash') || fxSet.has('impact')) h += '<i class="cine-flash"></i>';
    if (bars) h += '<i class="cine-bar top"></i><i class="cine-bar bot"></i>';
    h += '</div>';
    art.insertAdjacentHTML('beforeend', h);
  }

  /* ---------- запуск ---------- */
  const AUTO_BARS = { low: 1, high: 1, close: 1, eyes: 1, dutch: 1, split: 1, wide: 1, sil: 1, loom: 1, insert: 1, ots: 1 };
  function start(art, p, opt) {
    stop();
    opt = opt || {};
    const svg = art.querySelector('svg.story-svg');
    if (!svg) return;
    const layers = {};
    ['bg', 'mid', 'fg'].forEach(n => { const g = svg.querySelector(`[data-cam="${n}"]`); if (g) layers[n] = g; });
    const info = cache.last && cache.last.p === p ? cache.last : null;
    const cfg = Object.assign({ z: [0, 0.045], px: [0, 0], py: [0, 0], roll: [0, 0], dur: 9, hh: 1.4, hr: 0.12, base: 1.06, shake: 0, tremble: 0 }, info ? info.cam : {});
    if (p.move && MOVES[p.move]) MOVES[p.move](cfg);
    if (p.shake != null) cfg.shake = p.shake;
    if (p.dur) cfg.dur = p.dur;
    if (typeof p.roll === 'number' && p.shot !== 'dutch') cfg.roll = [p.roll, p.roll];
    // крен и сильные движения требуют запаса картинки по краям
    const rollMax = Math.max(Math.abs(cfg.roll[0]), Math.abs(cfg.roll[1]));
    const rr = rollMax * Math.PI / 180;
    cfg.base = Math.max(cfg.base, Math.cos(rr) + (16 / 9) * Math.sin(rr) + 0.03);
    const fxSet = new Set([].concat(p.fx || []).join(' ').split(/[ ,]+/).filter(Boolean));
    const bars = p.bars != null ? !!p.bars : !!AUTO_BARS[p.shot];
    overlays(art, fxSet, bars, !opt.calm);
    if (fxSet.has('impact') && !cfg.shake) cfg.shake = 12;
    if (fxSet.has('flash') || fxSet.has('impact')) art.querySelector('.cine-flash').classList.add('go');
    const r = { art, layers, cfg, calm: !!opt.calm, kick: 0, t0: performance.now(), lastBlur: {} };
    if (info && info.rack) {
      r.rack = info.rack;
      r.blurEls = { fg: [...svg.querySelectorAll('[data-blur="fg"]')], far: [...svg.querySelectorAll('[data-blur="far"]')] };
    }
    run = r;
    if (reduced() || opt.calm) { frameAt(r, cfg.dur); if (r.rack) { r.rack = Object.assign({}, r.rack, { t0: 0, t1: 0.001 }); frameAt(r, 5); } return; }
    frameAt(r, 0);
    raf = requestAnimationFrame(loop);
  }

  window.Cine = {
    handles, page, run: start, stop,
    kick(a) { if (run) run.kick = a || 8; },
    DEFS, frame, SHOT
  };
})();
