/* Омакэ: короткие комичные вставки в совсем другом стиле — «чиби»: большие головы, толстая обводка,
   плоские цвета, румянец, блёстки, лучи, сердечки и крупные звуки. Это передышка между мрачными сценами.
   Спектр в маске всегда улыбается: что бы ни случилось, у маски то же лицо — это и есть шутка.
   Страница с полем omake: 'postcard' | 'fishgift' | 'heartdiner' | 'zenith' | 'ticket' | 'lantern' | 'soba' | 'scooby'.
   Всё рисуется кодом; движение — через SMIL (суставы рук гнутся по-настоящему) и CSS-анимации. */
(function () {
  const W = 960, H = 540, LN = '#2b1b2d';
  let UQ = 0;
  const rnd = seed => { let k = seed || 7; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
  const f1 = n => (+n).toFixed(1);
  const uniq = s => { const n = ++UQ; return s.replace(/id="(o[a-z]?-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#(o[a-z]?-[\w-]+)\)/g, (m, id) => `url(#${id}_${n})`); };
  const P = (d, fill, sw, extra) => `<path d="${d}" fill="${fill || 'none'}" stroke="${LN}" stroke-width="${sw == null ? 5 : sw}" stroke-linejoin="round" stroke-linecap="round"${extra ? ' ' + extra : ''}/>`;
  const E = (cx, cy, rx, ry, fill, sw, extra) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${sw === 0 ? 'none' : LN}" stroke-width="${sw == null ? 5 : sw}"${extra ? ' ' + extra : ''}/>`;

  /* ---------- внешности ---------- */
  const CH = {
    spectre: { skin: '#fbf7ee', mask: true, coat: '#c9b98d', coat2: '#a89a70', under: '#ece7dc', tie: '#2a2d3f', pants: '#3a3530', shoe: '#2b2620', hat: 'fedora', hatC: '#5a554c' },
    san: { skin: '#f4caa6', hair: 'spiky', hairC: '#1d1b27', coat: '#d8432f', coat2: '#b02e1f', under: '#1f4f52', pants: '#2a2c38', shoe: '#f2f1ea', phones: true, patch: true, iris: '#5a3a28' },
    oda: { skin: '#f3c9a6', hair: 'bob', hairC: '#1d1b22', coat: '#2c3452', coat2: '#1f2640', under: '#eef0f2', pants: '#2c3452', shoe: '#151515', glasses: true, iris: '#3a2a2a' },
    murakami: { skin: '#e8b084', hair: 'band', hairC: '#2a2420', coat: '#f4f2ec', apron: '#2e5143', pants: '#3a3a40', shoe: '#22262a', stubble: '#6a4a38', iris: '#3a2418' },
    doris: { skin: '#f6cdac', hair: 'bun', hairC: '#b0502e', coat: '#8fd3c0', coat2: '#6fb8a4', apron: '#fbfbf6', pants: '#d7a98a', shoe: '#c8302a', lips: '#d3303a', iris: '#2a6a5a' },
    ken: { skin: '#f4caa4', hat: 'chef', hatC: '#fbfbf8', hair: 'crop', hairC: '#26231f', coat: '#f6f6f2', apron: '#fbfbf8', pants: '#2a2a30', shoe: '#1a1a1a', iris: '#3a2a20' },
    zenith: { skin: '#f7cfaa', hair: 'sweep', hairC: '#f2cd52', visor: true, coat: '#f2ecdc', coat2: '#d6cdb2', under: '#d8a632', cape: '#2a4fb0', emblem: true, pants: '#f2ecdc', shoe: '#d8a632' },
    hattori: { skin: '#eac19c', hat: 'cap', hatC: '#34467a', hair: 'white', hairC: '#e2e2de', coat: '#6f80a0', coat2: '#56668a', pants: '#4a4e56', shoe: '#2a2420', stubble: '#f0f0ea', wrinkle: true, iris: '#3a2a20' },
    chiyo: { skin: '#f3cdac', hair: 'bun', hairC: '#d6d3cd', band: '#c0392b', coat: '#9a7a58', apron: '#2a3a60', pants: '#3a3028', shoe: '#2a2018', iris: '#3a2a20' },
    yamabuki: { skin: '#f29a7e', hat: 'helmet', hatC: '#f2c522', coat: '#ee8a2c', coat2: '#c96a18', mustache: '#2a2018', pants: '#3a3e48', shoe: '#2a2420', smear: '#58c868', iris: '#2a2018' }
  };

  /* ---------- мелочи: блёстки, пот, жилка, сердца ---------- */
  const star4 = (x, y, r, col, delay, cls) => `<g transform="translate(${f1(x)} ${f1(y)})"><path class="${cls || 'o-tw'}" style="animation-delay:${delay || 0}s" d="M0 ${-r} C${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r} 0 C${r * 0.12} ${r * 0.12} ${r * 0.12} ${r * 0.12} 0 ${r} C${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r} 0 C${-r * 0.12} ${-r * 0.12} ${-r * 0.12} ${-r * 0.12} 0 ${-r}Z" fill="${col || '#ffe45a'}" stroke="#fff" stroke-width="${Math.max(2, r * 0.1)}" stroke-linejoin="round"/></g>`;
  const sparkles = (seed, n, x0, y0, x1, y1, rmin, rmax) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += star4(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), rmin + r() * (rmax - rmin), ['#ffe45a', '#fff', '#ffd1ec', '#c9f1ff'][i % 4], r() * 2); return s; };
  const sweat = (x, y, s, d) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s || 1})"><path class="o-sweat" style="animation-delay:${d || 0}s" d="M0 -16 C12 2 14 12 0 16 C-14 12 -12 2 0 -16Z" fill="#bfe8ff" stroke="${LN}" stroke-width="4"/><path d="M-4 4 Q-6 9 -2 11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const vein = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s || 1})" class="o-vein"><path d="M-14 -14 C-6 -10 -6 -6 -14 -2M14 -14 C6 -10 6 -6 14 -2M-14 14 C-6 10 -6 6 -14 2M14 14 C6 10 6 6 14 2" stroke="#e0302a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14 -14 C-6 -10 -6 -6 -14 -2M14 -14 C6 -10 6 -6 14 -2M-14 14 C-6 10 -6 6 -14 2M14 14 C6 10 6 6 14 2" stroke="${LN}" stroke-width="0" fill="none"/></g>`;
  const heart = (x, y, s, col, d, cls) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path class="${cls || 'o-heart'}" style="animation-delay:${d || 0}s" d="M0 14 C-26 -4 -16 -26 0 -12 C16 -26 26 -4 0 14Z" fill="${col || '#ff5a8a'}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>`;
  const petals = (seed, n) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<path class="o-pet" style="left:0;animation-delay:-${(r() * 8).toFixed(1)}s;animation-duration:${(6 + r() * 5).toFixed(1)}s" transform="translate(${(r() * 960).toFixed(0)} ${(-20 - r() * 60).toFixed(0)}) rotate(${(r() * 360).toFixed(0)})" d="M0 0 C6 -8 14 -4 12 4 C10 10 2 10 0 4 C-2 10 -10 10 -12 4 C-14 -4 -6 -8 0 0Z" fill="#ffc4d8" stroke="#fff" stroke-width="1.5"/>`; return `<g>${s}</g>`; };

  /* ---------- глаза и рот ---------- */
  function eyes(spec, o) {
    const iris = spec.iris || '#3a2a20';
    const one = (side) => {
      const s = side, e = o.eyes;
      switch (e) {
        case 'happy': return P(`M-17 4 Q0 -22 17 4`, 'none', 6);
        case 'cheer': return P(s < 0 ? 'M-14 -14 L12 0 L-14 14' : 'M14 -14 L-12 0 L14 14', 'none', 6);
        case 'dot': return E(0, 0, 6.5, 8.5, LN, 0);
        case 'tear': return P(`M-17 -4 Q0 14 17 -4`, 'none', 6);
        case 'shock': return E(0, 0, 19, 19, '#fff', 4.5) + E(0, 0, 3.4, 3.4, LN, 0);
        case 'swirl': return E(0, 0, 19, 19, '#fff', 4.5) + `<path class="o-spin" d="M0 0 m0 -2 a3 3 0 1 1 -3 3 a7 7 0 1 1 8 -8 a11 11 0 1 1 -14 14" fill="none" stroke="${LN}" stroke-width="3" stroke-linecap="round"/>`;
        case 'sparkle': return E(0, 0, 18, 23, '#fff', 4.5) + E(0, 1, 14, 19, iris, 0) + E(0, 4, 9, 11, '#ff9ac8', 0, 'opacity=".75"') + star4(-3, -4, 9, '#fff', 0.2, 'o-tw') + star4(6, 8, 4, '#fff', 0.7, 'o-tw');
        case 'heart': return E(0, 0, 18, 22, '#fff', 4.5) + `<path d="M0 12 C-18 -2 -10 -16 0 -6 C10 -16 18 -2 0 12Z" fill="#ff4f86" stroke="${LN}" stroke-width="3"/>`;
        case 'angry': return E(0, 1, 15, 17, '#fff', 4.5, `transform="rotate(${s * 8})"`) + E(s * -2, 3, 8, 11, iris, 0) + E(s * -2, 4, 4, 6, LN, 0) + E(-4, -3, 3.2, 3.2, '#fff', 0);
        default: return E(0, 0, 16, 22, '#fff', 4.5) + E(0, 2, 11, 16, iris, 0) + E(0, 3, 6, 9.5, LN, 0) + E(-4, -5, 4.2, 4.2, '#fff', 0) + E(4, 8, 2, 2, '#fff', 0, 'opacity=".8"') + P('M-17 -10 Q0 -26 17 -8', 'none', 5.5);
      }
    };
    const y = -198;
    let h = `<g class="o-eyes"><g transform="translate(-37 ${y})">${one(-1)}</g><g transform="translate(37 ${y})">${one(1)}</g></g>`;
    // брови
    const br = o.brows || (o.eyes === 'angry' ? 'angry' : o.eyes === 'dot' ? 'flat' : o.eyes === 'shock' ? 'up' : o.eyes === 'tear' ? 'sad' : 'soft');
    const B = {
      angry: `<path d="M-60 -236 L-18 -222M60 -236 L18 -222" stroke="${spec.hairC || LN}" stroke-width="8" stroke-linecap="round"/>`,
      flat: `<path d="M-56 -228 H-20M20 -228 H56" stroke="${LN}" stroke-width="6" stroke-linecap="round"/>`,
      up: `<path d="M-56 -238 Q-38 -250 -20 -238M20 -238 Q38 -250 56 -238" stroke="${LN}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
      sad: `<path d="M-58 -222 L-20 -236M58 -222 L20 -236" stroke="${LN}" stroke-width="6" stroke-linecap="round"/>`,
      soft: `<path d="M-56 -232 Q-38 -240 -20 -232M20 -232 Q38 -240 56 -232" stroke="${spec.hairC || LN}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`,
      none: ''
    }[br];
    if (!spec.mask) h += B;
    if (o.eyes === 'tear') h += `<g class="o-tears"><path d="M-48 -194 C-60 -150 -58 -100 -66 -60 L-36 -60 C-38 -100 -34 -150 -30 -194Z" fill="#9ad8ff" stroke="${LN}" stroke-width="4" opacity=".92"/><path d="M48 -194 C60 -150 58 -100 66 -60 L36 -60 C38 -100 34 -150 30 -194Z" fill="#9ad8ff" stroke="${LN}" stroke-width="4" opacity=".92"/></g>`;
    return h;
  }
  function mouth(o, spec) {
    const m = o.mouth || 'smile', c = spec && spec.lips;
    const y = spec && spec.mask ? -150 : -158;
    const M = {
      smile: P('M-15 0 Q0 13 15 0', 'none', 4.6),
      grin: `<g>${P('M-24 -3 Q0 -9 24 -3 Q22 26 0 26 Q-22 26 -24 -3Z', '#7a1f2e', 4.6)}<path d="M-20 -1 Q0 -6 20 -1 L19 6 Q0 2 -19 6Z" fill="#fff"/>${E(0, 19, 11, 6, '#ff8aa0', 0)}</g>`,
      o: E(0, 6, 9, 13, '#7a1f2e', 4.6),
      cat: P('M-17 -2 Q-8 11 0 0 Q8 11 17 -2', 'none', 4.6),
      line: P('M-13 3 H13', 'none', 5),
      wave: P('M-20 4 Q-10 -6 0 4 T20 4', 'none', 4.6),
      cry: `<g>${P('M-26 16 Q0 -18 26 16 Q0 6 -26 16Z', '#7a1f2e', 4.6)}${E(0, 13, 10, 5, '#ff8aa0', 0)}</g>`,
      ah: `<g>${P('M-20 -2 Q0 -8 20 -2 Q18 22 0 22 Q-18 22 -20 -2Z', '#7a1f2e', 4.6)}</g>`,
      drool: `<g>${P('M-16 0 Q0 14 16 0', 'none', 4.6)}<path class="o-drool" d="M8 8 C12 20 12 26 8 28 C4 26 4 20 8 8Z" fill="#bfe8ff" stroke="${LN}" stroke-width="3"/></g>`,
      pout: P('M-9 4 Q0 -4 9 4', 'none', 4.6)
    }[m] || '';
    if (spec && spec.mask) return `<g transform="translate(0 ${y})">${P('M-9 0 Q-4 -7 0 -2 Q4 -7 9 0 Q0 10 -9 0Z', '#c0392b', 3.2)}</g>`;
    return `<g transform="translate(0 ${y})">${c && m === 'smile' ? P('M-15 0 Q0 13 15 0', 'none', 4.6) : M}${c ? `<path d="M-9 4 Q0 9 9 4" stroke="${c}" stroke-width="3" fill="none" opacity=".0"/>` : ''}</g>`;
  }

  /* ---------- голова ---------- */
  function head(key, spec, o) {
    const id = 'oh-' + key + UQ + (Math.random() * 1e5 | 0);
    const hp = 'M-92 -205 C-92 -262 -52 -292 0 -292 C52 -292 92 -262 92 -205 C92 -152 54 -120 0 -120 C-54 -120 -92 -152 -92 -205Z';
    let h = '';
    // волосы сзади
    if (spec.hair === 'bob') h += P('M-100 -200 C-104 -280 -60 -304 0 -304 C60 -304 104 -280 100 -200 C102 -160 96 -140 88 -130 L-88 -130 C-96 -140 -102 -160 -100 -200Z', spec.hairC, 5);
    if (spec.hair === 'bun') h += E(0, -306, 34, 30, spec.hairC, 5) + P('M-84 -256 C-60 -296 60 -296 84 -256 L84 -230 L-84 -230Z', spec.hairC, 5);
    if (spec.hair === 'sweep') h += P('M-96 -210 C-100 -290 -50 -312 0 -308 C60 -312 100 -290 96 -210 L96 -160 L-96 -160Z', spec.hairC, 5);
    h += `<clipPath id="${id}"><path d="${hp}"/></clipPath>`;
    h += `<path d="${hp}" fill="${spec.skin}" stroke="${LN}" stroke-width="5.5" stroke-linejoin="round"/>`;
    h += `<g clip-path="url(#${id})"><ellipse cx="22" cy="-176" rx="104" ry="78" fill="#000" opacity=".07"/><ellipse cx="-30" cy="-250" rx="64" ry="26" fill="#fff" opacity=".35"/></g>`;
    if (spec.mask) {
      // красные тесёмки у висков и большие румяна: маска всё время улыбается
      h += `<path d="M-92 -196 L-80 -202M92 -196 L80 -202" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/>`;
      h += `<g class="o-cheek"><ellipse cx="-60" cy="-166" rx="26" ry="17" fill="#ff8f98" opacity=".85"/><ellipse cx="60" cy="-166" rx="26" ry="17" fill="#ff8f98" opacity=".85"/></g>`;
      h += `<path d="M-52 -208 Q-38 -228 -22 -208M22 -208 Q38 -228 52 -208" stroke="${LN}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      h += `<ellipse cx="-54" cy="-232" rx="10" ry="5" fill="#2a2420" opacity=".8"/><ellipse cx="54" cy="-232" rx="10" ry="5" fill="#2a2420" opacity=".8"/>`;
    } else {
      h += `<g class="o-cheek"><ellipse cx="-62" cy="-168" rx="21" ry="12" fill="#ff8f98" opacity="${o.blush === 0 ? 0 : 0.55 + (o.blush || 0) * 0.3}"/><ellipse cx="62" cy="-168" rx="21" ry="12" fill="#ff8f98" opacity="${o.blush === 0 ? 0 : 0.55 + (o.blush || 0) * 0.3}"/>${o.blush > 0 ? `<path d="M-72 -172 l8 -8M-62 -172 l8 -8M-52 -172 l8 -8M52 -172 l8 -8M62 -172 l8 -8M72 -172 l8 -8" stroke="#e0505e" stroke-width="3" stroke-linecap="round" opacity=".75"/>` : ''}</g>`;
      h += eyes(spec, o);
      if (spec.stubble) h += `<g fill="${spec.stubble}" opacity=".7">${Array.from({ length: 22 }, (_, i) => `<circle cx="${-46 + (i % 11) * 9}" cy="${-132 - ((i * 7) % 5) * 3 - (i > 10 ? 8 : 0)}" r="1.8"/>`).join('')}</g>`;
      if (spec.mustache) h += P('M-40 -170 Q-20 -192 0 -176 Q20 -192 40 -170 Q20 -160 0 -166 Q-20 -160 -40 -170Z', spec.mustache, 4.5);
      if (spec.smear) h += `<path d="M-74 -170 l22 -6M-70 -156 l24 4M74 -170 l-22 -6M70 -156 l-24 4" stroke="${spec.smear}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
      if (spec.wrinkle) h += `<path d="M-72 -214 q8 -4 16 0M72 -214 q-8 -4 -16 0M-60 -178 q4 8 10 10M60 -178 q-4 8 -10 10" stroke="${LN}" stroke-width="3" fill="none" opacity=".5"/>`;
      if (spec.patch) h += `<g transform="rotate(-16 40 -170)"><rect x="26" y="-180" width="30" height="14" rx="4" fill="#f6dfba" stroke="${LN}" stroke-width="3.4"/><circle cx="36" cy="-173" r="1.6" fill="#a8875a"/><circle cx="46" cy="-173" r="1.6" fill="#a8875a"/></g>`;
      h += mouth(o, spec);
    }
    if (spec.mask) h += mouth(o, spec);
    // волосы и головные уборы спереди
    const hc = spec.hairC;
    if (spec.hair === 'spiky') h += P('M-98 -204 C-110 -262 -70 -300 -10 -294 L-40 -330 L4 -300 L24 -338 L36 -296 L70 -320 L66 -282 C100 -270 106 -230 98 -204 L90 -236 L74 -214 L60 -244 L38 -218 L16 -246 L-8 -216 L-26 -244 L-44 -212 L-62 -236 L-80 -208Z', hc, 5.5) + `<path d="M-60 -262 Q-20 -284 24 -276" stroke="#4a4a66" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
    if (spec.hair === 'crop') h += P('M-92 -208 C-96 -270 -50 -296 0 -296 C50 -296 96 -270 92 -208 C80 -240 50 -250 0 -246 C-50 -250 -80 -240 -92 -208Z', hc, 5.5);
    if (spec.hair === 'bob') h += P('M-96 -190 C-104 -268 -60 -298 0 -298 C60 -298 104 -268 96 -190 C94 -224 70 -256 0 -250 C-70 -256 -94 -224 -96 -190Z', hc, 5.5);
    if (spec.hair === 'bun') h += P('M-94 -204 C-96 -266 -50 -292 0 -292 C50 -292 96 -266 94 -204 C74 -246 30 -252 0 -240 C-30 -252 -74 -246 -94 -204Z', hc, 5.5);
    if (spec.hair === 'white') h += P('M-92 -200 C-94 -228 -80 -240 -66 -236 L-70 -204Z', hc, 5) + P('M92 -200 C94 -228 80 -240 66 -236 L70 -204Z', hc, 5);
    if (spec.hair === 'band') h += P('M-92 -214 C-96 -270 -50 -294 0 -294 C50 -294 96 -270 92 -214 C80 -244 50 -254 0 -250 C-50 -254 -80 -244 -92 -214Z', hc, 5.5) + P('M-94 -234 C-60 -250 60 -250 94 -234 L92 -214 C60 -230 -60 -230 -92 -214Z', '#fff', 5) + `<circle cx="0" cy="-228" r="13" fill="#d8302a" stroke="${LN}" stroke-width="3.4"/>`;
    if (spec.hair === 'sweep') h += P('M-98 -206 C-100 -276 -56 -304 8 -300 C70 -300 104 -268 98 -206 C90 -234 72 -250 48 -252 C60 -234 40 -222 18 -228 C-10 -238 -52 -234 -98 -206Z', hc, 5.5) + `<path d="M-50 -280 Q-10 -296 38 -284" stroke="#fff6b0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`;
    if (spec.visor) h += P('M-92 -214 L92 -214 L88 -184 Q0 -172 -88 -184Z', '#ffd21f', 5) + `<path d="M-70 -204 L-20 -206" stroke="#fff" stroke-width="6" opacity=".8" stroke-linecap="round"/>`;
    if (spec.glasses) h += `<g fill="none" stroke="${LN}" stroke-width="5">${E(-37, -198, 29, 27, 'rgba(255,255,255,.18)', 5)}${E(37, -198, 29, 27, 'rgba(255,255,255,.18)', 5)}<path d="M-8 -200 H8"/><path d="M-64 -204 L-92 -214M64 -204 L92 -214"/></g><path d="M-52 -214 L-36 -222M22 -214 L38 -222" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`;
    if (spec.hat === 'fedora') h += `${P('M-130 -250 Q-70 -278 0 -276 Q70 -278 130 -250 Q70 -230 0 -232 Q-70 -230 -130 -250Z', spec.hatC, 5.5)}${P('M-80 -250 C-84 -310 -50 -336 0 -336 C50 -336 84 -310 80 -250 Q0 -266 -80 -250Z', spec.hatC, 5.5)}<path d="M-80 -262 Q0 -276 80 -262 L80 -250 Q0 -264 -80 -250Z" fill="#171615" stroke="${LN}" stroke-width="4"/><path d="M0 -334 Q-10 -312 0 -296 Q10 -312 0 -334Z" fill="#34312c" stroke="${LN}" stroke-width="3"/><path d="M-60 -318 Q-34 -330 -10 -330" stroke="#b9b2a4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
    if (spec.hat === 'chef') h += `${P('M-86 -246 Q-100 -290 -62 -310 Q-70 -352 -20 -348 Q0 -372 24 -350 Q76 -356 66 -310 Q104 -290 86 -246Z', spec.hatC, 5.5)}${P('M-88 -246 H88 V-226 H-88Z', '#f0efe8', 5)}<path d="M-30 -330 Q-34 -296 -28 -270M10 -336 Q6 -300 12 -270M44 -322 Q48 -296 44 -270" stroke="#c9cbd2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    if (spec.hat === 'cap') h += `${P('M-92 -230 C-96 -290 -50 -310 0 -310 C50 -310 96 -290 92 -230Z', spec.hatC, 5.5)}${P('M-96 -232 Q0 -246 96 -232 L100 -218 Q0 -230 -100 -218Z', '#222a44', 5)}${P('M30 -232 Q90 -236 126 -214 Q80 -204 30 -216Z', '#222a44', 5)}${E(0, -286, 12, 9, '#e8c14a', 3.5)}`;
    if (spec.hat === 'helmet') h += `${P('M-96 -232 C-100 -312 -52 -334 0 -334 C52 -334 100 -312 96 -232Z', spec.hatC, 5.5)}${P('M-104 -236 Q0 -252 104 -236 L104 -222 Q0 -238 -104 -222Z', '#e0ac14', 5)}<path d="M-8 -334 V-250M-8 -334 H8 V-250" stroke="${LN}" stroke-width="0"/>${P('M-14 -334 Q0 -340 14 -334 L14 -250 L-14 -250Z', '#e0ac14', 4)}${E(0, -276, 18, 13, '#fff7c2', 4)}<path d="M-60 -312 Q-30 -330 0 -330" stroke="#fff3a0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`;
    if (spec.band && !spec.hair.startsWith) h += '';
    if (spec.band === '#c0392b' || spec.band === '#a82c1e') h += `<path d="M-92 -244 C-60 -258 60 -258 92 -244 L90 -224 C60 -238 -60 -238 -90 -224Z" fill="${spec.band}" stroke="${LN}" stroke-width="5"/><path d="M80 -236 C100 -230 108 -214 104 -196 L92 -200 C96 -212 92 -224 80 -230Z" fill="${spec.band}" stroke="${LN}" stroke-width="4"/>`;
    return `<g class="o-head">${h}</g>`;
  }

  /* ---------- тело, ноги, руки ---------- */
  const SH = { l: [-54, -116], r: [54, -116] };
  function body(spec, o) {
    let h = '';
    // плащ-накидка сзади
    if (spec.cape) h += P('M-58 -132 C-100 -100 -108 -50 -96 -12 L96 -12 C108 -50 100 -100 58 -132Z', spec.cape, 5);
    // ноги
    h += `<g class="o-legs">${P('M-36 -52 L-36 -14 Q-36 -4 -24 -4 L-8 -4 L-8 -52Z', spec.pants, 5)}${P('M36 -52 L36 -14 Q36 -4 24 -4 L8 -4 L8 -52Z', spec.pants, 5)}${E(-24, -6, 28, 13, spec.shoe, 5)}${E(24, -6, 28, 13, spec.shoe, 5)}</g>`;
    // торс
    const torso = 'M-56 -130 Q-66 -92 -52 -46 Q0 -34 52 -46 Q66 -92 56 -130 Q0 -144 -56 -130Z';
    h += P(torso, spec.coat, 5.5);
    if (spec.coat2) h += `<clipPath id="ob-${spec.coat.slice(1)}"><path d="${torso}"/></clipPath><g clip-path="url(#ob-${spec.coat.slice(1)})"><path d="M20 -140 Q40 -90 30 -40 L70 -40 L70 -140Z" fill="${spec.coat2}" opacity=".55"/></g>`;
    if (spec.apron) h += P('M-40 -118 L40 -118 L48 -46 Q0 -36 -48 -46Z', spec.apron, 4.5) + P('M-40 -118 L-30 -132 M40 -118 L30 -132', 'none', 4);
    if (spec.under) h += P('M-24 -132 L0 -96 L24 -132Z', spec.under, 4);
    if (spec.tie) h += P('M-6 -112 L6 -112 L9 -70 L0 -62 L-9 -70Z', spec.tie, 3.6) + P('M-20 -132 L0 -108 L-8 -132Z M20 -132 L0 -108 L8 -132Z', spec.coat2 || spec.coat, 3.6);
    if (spec.emblem) h += `<g transform="translate(0 -88)">${E(0, 0, 16, 16, '#d8a632', 4)}${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -19 L5 -29 L-5 -29Z" fill="#d8a632" stroke="${LN}" stroke-width="2.4"/>`).join('')}</g>`;
    if (spec.under && spec.emblem) h += P('M-40 -130 L0 -112 L40 -130 L36 -142 L0 -128 L-36 -142Z', spec.under, 4);
    if (spec.phones) h += `<path d="M-58 -128 Q0 -102 58 -128" fill="none" stroke="#1b1d22" stroke-width="9" stroke-linecap="round"/>${E(-60, -126, 15, 18, '#22252b', 4.5)}${E(-60, -126, 8, 11, 'none', 3.6).replace('stroke="' + LN + '"', 'stroke="#2bb3a3"')}${E(60, -126, 15, 18, '#1b1d22', 4.5)}${E(60, -126, 8, 11, 'none', 3.6).replace('stroke="' + LN + '"', 'stroke="#2bb3a3"')}`;
    if (spec.badge) h += P('M20 -100 h16 v18 h-16Z', '#e8c14a', 3.4);
    // пуговицы
    if (spec.mask) h += E(-14, -70, 4.5, 4.5, '#3a3128', 3) + E(14, -70, 4.5, 4.5, '#3a3128', 3) + P('M-48 -50 Q0 -42 48 -50', 'none', 4);
    return h;
  }

  /* рука: плечо → локоть → кисть. swing — на сколько кисть качается (SMIL), чтобы сустав гнулся */
  function arm(side, H1, spec, o) {
    const S = side < 0 ? SH.l : SH.r, sw = o.swing != null ? o.swing : 5, dur = (o.speed || 1.1);
    const H2 = [H1[0] + (o.dx != null ? o.dx : side * 4), H1[1] + sw];
    const d = H => { const mx = (S[0] + H[0]) / 2 + side * 22, my = (S[1] + H[1]) / 2 + 24; return `M${S[0]} ${S[1]} Q${f1(mx)} ${f1(my)} ${f1(H[0])} ${f1(H[1])}`; };
    const sleeve = spec.coat, hand = spec.mask ? '#f2d8b8' : spec.skin;
    const anim = () => sw ? `<animate attributeName="d" values="${d(H1)};${d(H2)};${d(H1)}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>` : '';
    const handAnim = sw ? `<animateTransform attributeName="transform" type="translate" values="${H1[0]} ${H1[1]};${H2[0]} ${H2[1]};${H1[0]} ${H1[1]}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>` : '';
    const mit = o.fist
      ? `${E(0, 0, 19, 18, hand, 5)}<path d="M-8 -6 v10M0 -8 v12M8 -6 v10" stroke="${LN}" stroke-width="3" opacity=".6" stroke-linecap="round"/>`
      : `${E(0, 0, 18, 17, hand, 5)}${E(side * -16, -4, 8, 10, hand, 4.4)}`;
    return `<g class="o-arm"><path d="${d(H1)}" stroke="${LN}" stroke-width="36" fill="none" stroke-linecap="round">${anim()}</path><path d="${d(H1)}" stroke="${sleeve}" stroke-width="25" fill="none" stroke-linecap="round">${anim()}</path><g transform="translate(${H1[0]} ${H1[1]})">${mit}${handAnim}</g></g>`;
  }
  const POSES = {
    idle: { L: [-86, -62], R: [86, -62], swing: 4 },
    cheek: { L: [58, -142], R: [76, -128], tilt: 7, together: [66, -138], swing: 5 },
    pray: { L: [-10, -122], R: [10, -122], together: [0, -122], swing: 3 },
    cheer: { L: [-96, -232], R: [96, -232], swing: 16, speed: 0.55 },
    point: { L: [-84, -66], R: [128, -170], swing: 6, fist: false },
    flail: { L: [-112, -176], R: [112, -150], swing: 22, speed: 0.38 },
    hold: { L: [-62, -92], R: [70, -96], swing: 3 },
    cross: { L: [24, -100], R: [-24, -98], swing: 2 },
    shrug: { L: [-98, -108], R: [98, -108], swing: 5, speed: 1.6 },
    facepalm: { L: [-86, -62], R: [-20, -178], swing: 2 },
    present: { L: [-84, -64], R: [120, -120], swing: 6 }
  };
  const together = (c, spec) => `<g transform="translate(${c[0]} ${c[1]}) rotate(-24)">${P('M-14 8 C-18 -12 -8 -32 4 -34 C16 -32 18 -12 14 8 C8 16 -8 16 -14 8Z', spec.mask ? '#f2d8b8' : spec.skin, 5)}<path d="M-2 -26 V4" stroke="${LN}" stroke-width="3" opacity=".6"/></g>`;

  /* ---------- персонаж целиком ---------- */
  function chibi(key, o) {
    o = o || {};
    const spec = CH[key]; if (!spec) return '';
    const pose = POSES[o.pose || 'idle'] || POSES.idle;
    const s = o.s || 1, dx = o.x || 0, dy = o.y || 0, fl = o.flip ? -1 : 1;
    const pr = { swing: o.swing != null ? o.swing : pose.swing, speed: pose.speed };
    let arms;
    if (pose.together) {
      const t = pose.together;
      arms = `${arm(-1, [t[0] - 2, t[1]], spec, Object.assign({ swing: 0 }, pr, { swing: 0 }))}${arm(1, [t[0] + 2, t[1]], spec, Object.assign({}, pr, { swing: 0 }))}`;
      if (pose.tilt) arms = `${arm(-1, pose.L.map((v, i) => i ? v - 4 : -v + 40 - 40), spec, { swing: 0 })}`;
    }
    if (o.pose === 'cheek') {
      // обе кисти сложены у щеки (правая сторона лица), как «открытка»
      const hnd = [72, -146];
      arms = `${arm(-1, [hnd[0] - 12, hnd[1] + 14], spec, { swing: 4, dx: 3 })}${arm(1, [hnd[0] + 6, hnd[1] + 8], spec, { swing: 4, dx: 3 })}${together(hnd, spec)}`;
    } else if (pose.together) {
      const t = pose.together;
      arms = `${arm(-1, [t[0] - 14, t[1] + 8], spec, { swing: 3 })}${arm(1, [t[0] + 14, t[1] + 8], spec, { swing: 3 })}${together([t[0], t[1] - 4], spec)}`;
    } else {
      arms = `${arm(-1, pose.L, spec, pr)}${arm(1, pose.R, spec, pr)}`;
    }
    const tilt = o.tilt != null ? o.tilt : (pose.tilt || 0);
    const prop = o.prop ? o.prop(spec) : '';
    const anim = o.anim === false ? '' : (o.anim || 'o-bob');
    return `<g transform="translate(${f1(dx)} ${f1(dy)}) scale(${f1(s * fl)} ${f1(s)})"><g class="oc ${anim}" style="animation-delay:${o.delay || 0}s"><ellipse cx="0" cy="3" rx="82" ry="13" fill="#000" opacity=".16"/>${body(spec, o)}${arms}${prop}<g class="o-headwrap" transform="rotate(${tilt} 0 -130)">${head(key, spec, o)}</g>${o.over ? o.over : ''}</g></g>`;
  }

  /* ---------- реквизит ---------- */
  const PROP = {
    fish: () => `<g transform="translate(120 -150) rotate(-18)" class="o-sway">${P('M-64 0 C-50 -34 20 -40 58 -6 L84 -30 L84 30 L58 6 C20 40 -50 34 -64 0Z', '#9fc4d8', 5)}${P('M-30 -26 C-22 -4 -22 4 -30 26', 'none', 3)}${E(-44, -6, 6, 6, '#fff', 3.4)}${E(-43, -6, 2.4, 2.4, LN, 0)}<path d="M-20 -12 Q20 -2 -20 12" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/></g>`,
    bowl: () => `<g transform="translate(0 -134)"><path d="M-44 0 H44 Q40 38 0 40 Q-40 38 -44 0Z" fill="#fff" stroke="${LN}" stroke-width="5"/><path d="M-40 6 H40" stroke="#c0392b" stroke-width="6"/><path d="M-36 -2 Q0 -26 36 -2Z" fill="#f2d18a" stroke="${LN}" stroke-width="4"/><path d="M30 -4 L62 -42M38 -2 L72 -34" stroke="#7a4a26" stroke-width="5" stroke-linecap="round"/><path class="o-steam" d="M-16 -16 Q-26 -36 -14 -52 Q-6 -66 -16 -80" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/><path class="o-steam" style="animation-delay:-.7s" d="M10 -18 Q0 -38 12 -54 Q20 -68 10 -84" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
    lantern: () => `<g transform="translate(-92 -92)" class="o-sway"><path d="M0 -44 V-20" stroke="${LN}" stroke-width="4"/><ellipse cx="0" cy="0" rx="30" ry="36" fill="#e0402c" stroke="${LN}" stroke-width="5"/><ellipse cx="0" cy="0" rx="30" ry="36" fill="url(#oa-lglow)" opacity=".95"/><path d="M-30 0 H30M-26 -16 Q0 -10 26 -16M-26 16 Q0 22 26 16" stroke="${LN}" stroke-width="3" fill="none" opacity=".6"/><rect x="-14" y="-42" width="28" height="9" rx="3" fill="#2a2018" stroke="${LN}" stroke-width="3.4"/><rect x="-14" y="34" width="28" height="9" rx="3" fill="#2a2018" stroke="${LN}" stroke-width="3.4"/><circle r="64" fill="url(#oa-lglow2)" opacity=".7"/></g>`,
    mask: () => `<g transform="translate(96 -100) rotate(14)">${P('M0 -34 C24 -34 36 -16 36 4 C36 28 20 44 0 46 C-20 44 -36 28 -36 4 C-36 -16 -24 -34 0 -34Z', '#f6f2ea', 5)}<path d="M-18 0 Q-9 -10 0 0M18 0 Q9 -10 0 0" stroke="${LN}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-10 22 Q0 30 10 22" stroke="${LN}" stroke-width="3.4" fill="none"/></g>`
  };

  /* ---------- фоны ---------- */
  const bgDefs = `<defs>
    <radialGradient id="oa-lglow"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".6" stop-color="#ffb44a" stop-opacity=".7"/><stop offset="1" stop-color="#e0402c" stop-opacity="0"/></radialGradient>
    <radialGradient id="oa-lglow2"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <linearGradient id="oa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset=".62" stop-color="#d8f3ff"/><stop offset="1" stop-color="#fff2c4"/></linearGradient>
    <radialGradient id="oa-pink" cx="50%" cy="46%" r="75%"><stop offset="0" stop-color="#fff0e6"/><stop offset=".5" stop-color="#ffc9c0"/><stop offset="1" stop-color="#ff8fa8"/></radialGradient>
    <linearGradient id="oa-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16204a"/><stop offset="1" stop-color="#4a3a7a"/></linearGradient>
    <pattern id="oa-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill="#fff" opacity=".5"/></pattern>
    <radialGradient id="oa-spot" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#fff8c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff8c8" stop-opacity="0"/></radialGradient>
  </defs>`;
  const burst = (c1, c2, n) => { let s = ''; n = n || 20; for (let i = 0; i < n; i += 2) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; s += `<path d="M480 300 L${f1(480 + Math.cos(a0) * 1400)} ${f1(300 + Math.sin(a0) * 1400)} L${f1(480 + Math.cos(a1) * 1400)} ${f1(300 + Math.sin(a1) * 1400)}Z" fill="${c2}"/>`; } return `<rect width="${W}" height="${H}" fill="${c1}"/><g class="o-rot">${s}</g>`; };
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" class="o-drift"><path d="M-70 20 C-96 20 -96 -16 -62 -14 C-60 -46 -8 -50 6 -22 C30 -40 70 -24 62 6 C90 6 92 26 66 26 Z" fill="#fff" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/></g>`;
  const BGS = {
    postcard: () => {
      const r = ['#ff7a8a', '#ffb45a', '#ffe45a', '#7ad88a', '#6ab8ff', '#a88aff'];
      return `<rect width="${W}" height="${H}" fill="url(#oa-sky)"/>
        ${r.map((c, i) => `<path d="M60 430 A420 420 0 0 1 900 430" transform="translate(0 ${i * -18}) scale(1 1)" stroke="${c}" stroke-width="18" fill="none" opacity=".85" stroke-dasharray="1400" style="animation:oa-draw 1.4s ${i * 0.08}s ease-out both"/>`).join('')}
        ${cloud(150, 130, 1.1)}${cloud(820, 110, 1.3)}${cloud(480, 70, 0.8)}
        <!-- водонапорные баки на крышах -->
        <g>${[[90, 330, 1], [840, 340, 1.1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0 H40 L34 -64 Q0 -84 -34 -64Z" fill="#c98a52" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M-34 -30 H34M-36 -12 H36" stroke="${LN}" stroke-width="3.5"/><path d="M-28 0 L-36 60M28 0 L36 60M0 0 V60" stroke="${LN}" stroke-width="6"/><path d="M-18 -64 L0 -92 L18 -64Z" fill="#8a5a32" stroke="${LN}" stroke-width="4.5" stroke-linejoin="round"/></g>`).join('')}</g>
        <!-- башня и маяк -->
        <g transform="translate(300 330)"><path d="M-22 0 L-12 -150 H12 L22 0Z" fill="#fff" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M-19 -40 H19M-16 -90 H16" stroke="#e0402c" stroke-width="14"/><path d="M-16 -150 L0 -186 L16 -150Z" fill="#e0402c" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/></g>
        <g transform="translate(660 330)"><path d="M-8 0 L0 -190 L8 0Z" fill="#6ab8ff" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M-60 0 L-6 -130M60 0 L6 -130M-30 -66 H30" stroke="${LN}" stroke-width="5" fill="none"/><circle cx="0" cy="-196" r="12" fill="#ffe45a" stroke="${LN}" stroke-width="5"/></g>
        <!-- жёлтое такси и трамвай -->
        <g transform="translate(170 450)" class="o-drive"><path d="M-70 0 V-26 Q-70 -36 -58 -36 H-44 L-30 -62 H30 L46 -36 H62 Q74 -36 74 -26 V0Z" fill="#ffd21f" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M-26 -36 L-18 -56 H-2 V-36Z M6 -36 V-56 H22 L32 -36Z" fill="#cfeeff" stroke="${LN}" stroke-width="4"/><rect x="-14" y="-72" width="28" height="11" rx="3" fill="#fff" stroke="${LN}" stroke-width="4"/>${E(-40, 2, 14, 14, '#2b2230', 5)}${E(42, 2, 14, 14, '#2b2230', 5)}</g>
        <g transform="translate(790 452)"><path d="M-84 0 V-72 Q-84 -86 -70 -86 H70 Q84 -86 84 -72 V0Z" fill="#6ab8ff" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M-84 -34 H84" stroke="${LN}" stroke-width="4"/>${[-56, -16, 24, 60].map(x => `<rect x="${x - 12}" y="-72" width="24" height="26" rx="4" fill="#fff6c8" stroke="${LN}" stroke-width="4"/>`).join('')}${E(-52, 2, 12, 12, '#2b2230', 5)}${E(52, 2, 12, 12, '#2b2230', 5)}<path d="M-40 -86 V-120 L-14 -102M40 -86 V-120" stroke="${LN}" stroke-width="4"/></g>
        <path d="M0 462 H960" stroke="${LN}" stroke-width="5"/><rect y="462" width="${W}" height="${H - 462}" fill="#ffe9a8"/>
        <!-- рыбка-вывеска -->
        <g transform="translate(480 150) rotate(-6)" class="o-sway"><path d="M-60 0 C-44 -30 18 -36 50 -6 L76 -26 L76 26 L50 6 C18 36 -44 30 -60 0Z" fill="#ff9a6a" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/>${E(-38, -4, 6, 6, '#fff', 3.4)}${E(-37, -4, 2.4, 2.4, LN, 0)}</g>
        <text x="480" y="108" text-anchor="middle" font-family="Dela Gothic One, Arial Black, sans-serif" font-size="92" fill="#e0402c" stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round" class="o-title">ХОСИГАВА</text>
        <text x="480" y="108" text-anchor="middle" font-family="Dela Gothic One, Arial Black, sans-serif" font-size="92" fill="none" stroke="${LN}" stroke-width="3" stroke-linejoin="round" class="o-title">ХОСИГАВА</text>`;
    },
    heart: () => `<rect width="${W}" height="${H}" fill="url(#oa-pink)"/><rect width="${W}" height="${H}" fill="url(#oa-dots)" opacity=".5"/>
      <g class="o-heartbeat" style="transform-origin:480px 270px"><path d="M480 470 C170 290 250 80 480 214 C710 80 790 290 480 470Z" fill="none" stroke="#fff" stroke-width="30" stroke-linejoin="round" opacity=".92"/><path d="M480 470 C170 290 250 80 480 214 C710 80 790 290 480 470Z" fill="none" stroke="#fff" stroke-width="64" stroke-linejoin="round" opacity=".35"/></g>
      ${Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 197) % 940 + 10}" cy="${(i * 113) % 460 + 20}" r="${12 + (i * 7) % 22}" fill="#fff" opacity=".28" class="o-tw" style="animation-delay:${(i % 5) * 0.3}s"/>`).join('')}`,
    burst: (c1, c2) => `${burst(c1 || '#ffe45a', c2 || '#ffb830', 24)}<rect width="${W}" height="${H}" fill="url(#oa-dots)" opacity=".55"/><ellipse cx="480" cy="300" rx="420" ry="250" fill="#fff" opacity=".18"/>`,
    soba: () => `<rect width="${W}" height="${H}" fill="#f6e2b8"/><rect y="372" width="${W}" height="168" fill="#a8703c" stroke="${LN}" stroke-width="5"/>${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${392 + i * 24} H960" stroke="#8a5a2e" stroke-width="3"/>`).join('')}
      <g class="o-sway2" style="transform-origin:480px 0px">${[0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 190} 0 V120 L${40 + i * 190 + 80} 120 V0Z" fill="${['#22304e', '#c0392b'][i % 2]}" stroke="${LN}" stroke-width="5"/><path d="M${40 + i * 190 + 40} 0 V120" stroke="${LN}" stroke-width="3.6"/>`).join('')}<text x="480" y="62" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="56" fill="#fff" stroke="${LN}" stroke-width="10" paint-order="stroke">そば</text></g>
      ${[[120, 190], [840, 200]].map(([x, y]) => `<g transform="translate(${x} ${y})" class="o-sway"><path d="M0 -50 V-30" stroke="${LN}" stroke-width="4"/><ellipse rx="34" ry="42" fill="#e0402c" stroke="${LN}" stroke-width="5"/><ellipse rx="34" ry="42" fill="url(#oa-lglow)"/><text y="10" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="30" fill="#fff6d0">蕎</text></g>`).join('')}`,
    stage: () => `<rect width="${W}" height="${H}" fill="url(#oa-night)"/>${[200, 480, 760].map(x => `<path d="M${x} -10 L${x - 150} 560 L${x + 150} 560Z" fill="url(#oa-spot)" opacity=".55" class="o-beam"/>`).join('')}
      <rect y="452" width="${W}" height="${H - 452}" fill="#2a1a46" stroke="${LN}" stroke-width="5"/><path d="M0 452 H960" stroke="#ffe45a" stroke-width="6"/>${Array.from({ length: 20 }, (_, i) => `<circle cx="${(i * 131) % 960}" cy="${(i * 53) % 260 + 14}" r="${2 + (i % 3)}" fill="#fff" class="o-tw" style="animation-delay:${(i % 7) * 0.3}s"/>`).join('')}`,
    station: () => `<rect width="${W}" height="${H}" fill="#cfe9f4"/><rect y="0" width="${W}" height="150" fill="#fff6d8" stroke="${LN}" stroke-width="5"/><text x="480" y="108" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="70" fill="#2a4fb0" stroke="#fff" stroke-width="12" paint-order="stroke">ТЭЦУМИТИ</text>
      <rect y="440" width="${W}" height="100" fill="#8a96a8" stroke="${LN}" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 100 + 30} 440 L${i * 100} 540" stroke="#a8b4c4" stroke-width="5"/>`).join('')}<path d="M0 440 H960" stroke="#ffe45a" stroke-width="10"/>
      ${[280, 680].map(x => `<g transform="translate(${x} 440)"><rect x="-26" y="-130" width="52" height="130" rx="8" fill="#6a7a94" stroke="${LN}" stroke-width="5"/><rect x="-16" y="-110" width="32" height="22" rx="4" fill="#7ad88a" stroke="${LN}" stroke-width="3.6"/></g>`).join('')}`
  };

  /* ---------- крупные звуки ---------- */
  const word = (t, x, y, rot, size, fill, delay) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="o-word" style="animation-delay:${delay || 0.5}s"><text text-anchor="middle" font-family="Dela Gothic One, Arial Black, sans-serif" font-size="${size}" fill="${fill || '#e0402c'}" stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round">${t}</text><text text-anchor="middle" font-family="Dela Gothic One, Arial Black, sans-serif" font-size="${size}" fill="none" stroke="${LN}" stroke-width="2.5" stroke-linejoin="round">${t}</text></g></g>`;
  const pop = (i, fn) => `<g class="o-in" style="animation-delay:${(i * 0.14).toFixed(2)}s">${fn}</g>`;

  /* ---------- сами шутки ---------- */
  const GAGS = {
    // открытка для туристов: поза «ладони у щеки», блёстки, румянец
    postcard: () => ({
      bg: BGS.postcard(),
      body: `${pop(0, chibi('spectre', { x: 330, y: 528, s: 1.12, pose: 'cheek', anim: 'o-bob', blush: 1 }))}${pop(1, chibi('san', { x: 650, y: 528, s: 1.08, pose: 'cheek', eyes: 'happy', mouth: 'grin', blush: 1, brows: 'angry', anim: 'o-bob', delay: 0.15 }))}
        ${vein(738, 258, 1.1)}${sweat(560, 268, 1, 0.6)}${sparkles(4, 14, 40, 170, 920, 440, 9, 20)}${petals(8, 12)}`
    }),
    // селёдка в подарок: Мураками, глаза-звёзды; Сан каменеет
    fishgift: () => ({
      bg: BGS.burst('#bfeaff', '#8fd0ff', 22),
      body: `${pop(0, chibi('murakami', { x: 270, y: 528, s: 1.14, pose: 'present', eyes: 'sparkle', mouth: 'grin', blush: 1, prop: PROP.fish }))}${pop(1, chibi('san', { x: 690, y: 528, s: 1.08, pose: 'cross', eyes: 'dot', mouth: 'wave', blush: 0, flip: true, delay: 0.2 }))}
        ${sweat(610, 250, 1.1, 0)}${sweat(776, 236, 0.9, 0.5)}${word('ДАРОМ!', 480, 120, -6, 78, '#ff5a3a', 0.7)}${sparkles(12, 16, 40, 180, 920, 470, 8, 18)}`
    }),
    // кофе до конца жизни: Дорис и Кэн молитвенно сложили руки, сердечки
    heartdiner: () => ({
      bg: BGS.heart(),
      body: `${pop(0, chibi('doris', { x: 300, y: 528, s: 1.12, pose: 'pray', eyes: 'happy', mouth: 'cat', blush: 1 }))}${pop(1, chibi('ken', { x: 660, y: 528, s: 1.12, pose: 'pray', eyes: 'tear', mouth: 'cry', blush: 1, flip: true, delay: 0.2 }))}
        ${pop(2, chibi('spectre', { x: 480, y: 540, s: 0.62, pose: 'shrug', anim: 'o-bob', delay: 0.3 }))}
        ${[[160, 250, 1.6], [820, 230, 1.4], [420, 160, 1.1], [560, 130, 1.3], [250, 120, 1], [720, 150, 1.1]].map(([x, y, s], i) => heart(x, y, s, ['#ff5a8a', '#ff8fb0', '#ff4f86'][i % 3], i * 0.25)).join('')}${sparkles(6, 14, 60, 90, 900, 440, 8, 18)}`
    }),
    // Капитан Зенит позирует для давно улетевших камер
    zenith: () => ({
      bg: BGS.stage(),
      body: `${pop(0, chibi('zenith', { x: 480, y: 528, s: 1.3, pose: 'cheer', eyes: 'sparkle', mouth: 'grin', blush: 1, anim: 'o-bob' }))}${pop(1, chibi('spectre', { x: 150, y: 528, s: 0.78, pose: 'cross', anim: 'o-bob', delay: 0.2 }))}${pop(2, chibi('san', { x: 810, y: 528, s: 0.78, pose: 'facepalm', eyes: 'dot', mouth: 'line', blush: 0, flip: true, delay: 0.3 }))}
        ${sweat(210, 300, 0.9, 0.3)}${word('ТЫЩ!', 480, 106, -5, 84, '#ffe45a', 0.6)}${sparkles(21, 22, 140, 140, 820, 440, 8, 22)}`
    }),
    // турникет не пускает Сана; Спектр проходит по льготному
    ticket: () => ({
      bg: BGS.station(),
      body: `${pop(0, chibi('san', { x: 300, y: 528, s: 1.1, pose: 'flail', eyes: 'angry', mouth: 'ah', blush: 0, brows: 'angry', anim: 'o-shake' }))}
        <g transform="translate(470 440)"><rect x="-24" y="-140" width="48" height="140" rx="8" fill="#6a7a94" stroke="${LN}" stroke-width="5"/><rect x="-14" y="-118" width="28" height="22" rx="4" fill="#e0402c" stroke="${LN}" stroke-width="3.6"/><text y="-101" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="16" fill="#fff">✕</text><path d="M-24 -70 H-80M-24 -40 H-80" stroke="${LN}" stroke-width="10" stroke-linecap="round"/></g>
        ${pop(1, chibi('spectre', { x: 700, y: 528, s: 1.08, pose: 'present', anim: 'o-bob', delay: 0.2, prop: s => `<g transform="translate(100 -178) rotate(8)"><rect x="-44" y="-26" width="88" height="52" rx="6" fill="#fff6c8" stroke="${LN}" stroke-width="4.5"/><text y="-4" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="14" fill="#c0392b">ЛЬГОТНЫЙ</text><text y="15" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="11" fill="${LN}">73 ГОДА СТАЖА</text></g>` }))}
        ${vein(250, 230, 1.1)}${word('ПИК!', 470, 250, -10, 64, '#e0402c', 0.6)}${star4(760, 180, 20, '#ffe45a', 0.2)}${star4(620, 160, 14, '#fff', 0.7)}${star4(850, 250, 12, '#c9f1ff', 1)}`
    }),
    // Хаттори: «я не Фонарщик, у меня просто фонарь»
    lantern: () => ({
      bg: `<rect width="${W}" height="${H}" fill="url(#oa-night)"/><circle cx="780" cy="130" r="74" fill="#fff2a8" stroke="${LN}" stroke-width="5"/><circle cx="756" cy="108" r="12" fill="#f0dc84" opacity=".8"/><circle cx="800" cy="152" r="8" fill="#f0dc84" opacity=".8"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 163) % 940 + 10}" cy="${(i * 71) % 300 + 12}" r="${2 + (i % 3)}" fill="#fff" class="o-tw" style="animation-delay:${(i % 6) * 0.3}s"/>`).join('')}<rect y="452" width="${W}" height="${H - 452}" fill="#242a4a" stroke="${LN}" stroke-width="5"/><path d="M0 478 H960M0 510 H960" stroke="#6a72a8" stroke-width="6"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 66 - 10} 466 V522" stroke="#4a5280" stroke-width="10"/>`).join('')}`,
      body: `${pop(0, chibi('hattori', { x: 330, y: 528, s: 1.14, pose: 'hold', eyes: 'shock', mouth: 'ah', blush: 1, anim: 'o-shake', prop: PROP.lantern }))}${pop(1, chibi('spectre', { x: 690, y: 528, s: 1.1, pose: 'point', flip: true, delay: 0.2 }))}
        ${sweat(250, 240, 1.2, 0)}${sweat(430, 226, 1, 0.4)}${sweat(210, 300, 0.8, 0.8)}${word('Я НЕ ОН!', 480, 120, -4, 66, '#fff', 0.7)}`
    }),
    // Спектр и суп: блёстки в глазах, Сан в ужасе от счёта
    soba: () => ({
      bg: BGS.soba(),
      body: `${pop(0, chibi('chiyo', { x: 230, y: 528, s: 1.1, pose: 'present', eyes: 'happy', mouth: 'smile', blush: 1, prop: s => `<g transform="translate(112 -138)">${PROP.bowl()}</g>` }))}${pop(1, chibi('spectre', { x: 520, y: 528, s: 1.16, pose: 'cheer', anim: 'o-bob', delay: 0.15, over: `<g transform="translate(0 -300)">${[0, 1, 2, 3].map(i => `<g transform="translate(${i % 2 ? 4 : -4} ${-i * 26})"><path d="M-40 0 H40 Q36 24 0 26 Q-36 24 -40 0Z" fill="#fff" stroke="${LN}" stroke-width="4.5"/><path d="M-36 6 H36" stroke="#c0392b" stroke-width="5"/></g>`).join('')}</g>` }))}${pop(2, chibi('san', { x: 800, y: 528, s: 1.04, pose: 'cross', eyes: 'shock', mouth: 'wave', blush: 0, flip: true, delay: 0.3 }))}
        ${sweat(742, 240, 1, 0.2)}${sparkles(31, 14, 340, 110, 700, 330, 7, 14)}${heart(460, 176, 1.4, '#ff5a8a', 0)}${word('ХЛЮП!', 480, 100, -5, 70, '#c0392b', 0.7)}`
    }),
    // утро после кошмара: ворона на подоконнике смотрит так, будто это она всё сказала
    crow: () => ({
      bg: `<rect width="${W}" height="${H}" fill="#ffd9a8"/><circle cx="150" cy="150" r="90" fill="#fff4c8" stroke="${LN}" stroke-width="5"/><rect x="560" y="60" width="330" height="300" rx="10" fill="#cfeeff" stroke="${LN}" stroke-width="8"/><path d="M725 60 V360M560 210 H890" stroke="${LN}" stroke-width="6"/><rect x="540" y="352" width="370" height="26" rx="6" fill="#a8703c" stroke="${LN}" stroke-width="5"/><rect y="452" width="${W}" height="${H - 452}" fill="#a8703c" stroke="${LN}" stroke-width="5"/>${[[620, 120], [820, 150]].map(([x, y]) => `<g transform="translate(${x} ${y})" class="o-drift"><path d="M-40 14 C-56 14 -56 -10 -34 -8 C-32 -28 4 -30 12 -14 C28 -26 52 -14 46 6 C60 6 62 18 46 18Z" fill="#fff" stroke="${LN}" stroke-width="4"/></g>`).join('')}`,
      body: `${pop(0, chibi('spectre', { x: 300, y: 528, s: 1.2, pose: 'point', anim: 'o-shake', delay: 0 }))}
        <g class="o-in" style="animation-delay:.3s"><g transform="translate(725 352)"><g class="o-bob"><path d="M-46 0 C-52 -40 -22 -66 12 -58 C44 -52 52 -22 40 0Z" fill="#2a2638" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/><path d="M38 -34 L70 -26 L40 -18Z" fill="#e8c14a" stroke="${LN}" stroke-width="4" stroke-linejoin="round"/>${E(22, -38, 8, 8, '#fff', 3.6)}${E(24, -38, 3, 3, LN, 0)}<path d="M-46 -10 L-72 -2 L-46 6Z" fill="#2a2638" stroke="${LN}" stroke-width="4" stroke-linejoin="round"/><path d="M-12 0 V14M10 0 V14" stroke="${LN}" stroke-width="4" stroke-linecap="round"/><path d="M-10 -52 Q0 -64 14 -56" stroke="#6a5a8a" stroke-width="4" fill="none" stroke-linecap="round"/></g></g></g>
        ${sweat(380, 260, 1.1, 0)}${vein(190, 250, 1.1)}${word('КАР!', 700, 120, 6, 70, '#2a2638', 0.8)}${sparkles(9, 8, 40, 100, 520, 300, 7, 12)}`
    }),
    // как в «Скуби-Ду»: «всё сошло бы с рук, если бы не эти двое»
    scooby: () => ({
      bg: BGS.burst('#ffd7d0', '#ff8f84', 26),
      body: `${pop(0, chibi('yamabuki', { x: 250, y: 528, s: 1.16, pose: 'flail', eyes: 'angry', mouth: 'ah', blush: 0, brows: 'angry', anim: 'o-shake', prop: PROP.mask }))}${pop(1, chibi('spectre', { x: 590, y: 528, s: 1.04, pose: 'cheer', anim: 'o-bob', delay: 0.15 }))}${pop(2, chibi('san', { x: 820, y: 528, s: 1.0, pose: 'point', eyes: 'cheer', mouth: 'grin', blush: 1, flip: true, delay: 0.25 }))}
        ${vein(176, 238, 1.3)}${word('ТА-ДАМ!', 560, 110, -4, 78, '#ffe45a', 0.7)}${sparkles(17, 16, 400, 150, 920, 420, 8, 18)}`
    })
  };

  /* ---------- сборка страницы ---------- */
  function page(p) {
    const g = (GAGS[p.omake] || GAGS.postcard)();
    const frame = `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="26" fill="none" stroke="#fff" stroke-width="12"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="26" fill="none" stroke="${LN}" stroke-width="4"/>
      <g transform="translate(46 44) rotate(-6)"><rect x="-8" y="-24" width="168" height="44" rx="10" fill="#ff5a8a" stroke="${LN}" stroke-width="5"/><text x="76" y="8" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="26" fill="#fff" stroke="${LN}" stroke-width="5" paint-order="stroke">ОМАКЭ</text></g>`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="story-svg omake-svg" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bgDefs}${g.bg}${g.body}${frame}</svg>`;
    return uniq(svg);
  }

  /* ---------- наклейка-подсказка и итог ---------- */
  const SAY = [
    { pose: 'point', eyes: 'sparkle', line: 'Намёк, и только. Почти бесплатно.' },
    { pose: 'shrug', eyes: 'dot', line: 'Очки тают, как мороженое летом.' },
    { pose: 'flail', eyes: 'tear', line: 'Всё, всё отдаю! Берегите хоть остаток.' }
  ];
  function sticker(host, level) {
    const d = SAY[Math.max(0, Math.min(2, (level || 1) - 1))];
    const old = document.querySelector('.o-sticker'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'o-sticker'; el.setAttribute('aria-hidden', 'true');
    const svg = `<svg viewBox="-150 -360 300 400" xmlns="http://www.w3.org/2000/svg">${bgDefs}${chibi('spectre', { x: 0, y: 20, s: 0.95, pose: d.pose, eyes: d.eyes, mouth: 'smile', anim: 'o-bob' })}${d.eyes === 'tear' ? sweat(110, -250, 1) : sweat(104, -250, 1)}${star4(-120, -250, 14, '#ffe45a', 0.1)}</svg>`;
    el.innerHTML = `<div class="o-say">${d.line}</div>${uniq(svg)}`;
    (host || document.body).appendChild(el);
    setTimeout(() => el.classList.add('out'), 3400);
    setTimeout(() => el.remove(), 4000);
  }
  const RES = {
    100: { pose: 'cheer', eyes: 'sparkle', mouth: 'grin', line: 'ЛЕГЕНДА!', fx: 'sparkles' },
    75: { pose: 'pray', eyes: 'happy', mouth: 'smile', line: 'Достойно!', fx: 'hearts' },
    50: { pose: 'shrug', eyes: 'dot', mouth: 'wave', line: 'Полпути сам, полпути я.', fx: 'sweat' },
    25: { pose: 'cross', eyes: 'tear', mouth: 'cry', line: 'Дошёл, и то хорошо.', fx: 'sweat' }
  };
  function result(host, pts) {
    if (!host) return;
    const d = RES[pts] || RES[50];
    let box = host.querySelector('.o-result'); if (box) box.remove();
    box = document.createElement('div'); box.className = 'o-result'; box.setAttribute('aria-hidden', 'true');
    const fx = d.fx === 'sparkles' ? sparkles(3, 8, -140, -330, 140, -80, 8, 16) : d.fx === 'hearts' ? [[-110, -250, 1.2], [110, -280, 1], [90, -190, 0.8]].map(([x, y, s], i) => heart(x, y, s, '#ff5a8a', i * 0.3)).join('') : sweat(108, -250, 1);
    box.innerHTML = `<svg viewBox="-170 -380 340 420" xmlns="http://www.w3.org/2000/svg">${bgDefs}${chibi('spectre', { x: 0, y: 20, s: 1, pose: d.pose, eyes: d.eyes, mouth: d.mouth, anim: 'o-bob' })}${fx}</svg><b>${d.line}</b>`;
    box.innerHTML = box.innerHTML.replace(/<svg[\s\S]*<\/svg>/, m => uniq(m));
    host.appendChild(box);
  }

  window.Omake = { page, chibi, sticker, result, GAGS, CH, POSES };
})();
