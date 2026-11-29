/* Сплит — злодей Главы I. В игру пока НЕ подключён: только лист персонажа (split.html).
   Мужчина в чёрном костюме. На галстуке — булавка: колесо дхармы из семи частей.
   Цельный — колесо целое. Отстёгнутая часть становится отдельной личностью в своей маске они или хання.
   Фигура: viewBox 0 0 240 620, свет слева сверху. */
(function () {
  const INK = '#07080c';
  const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  let UQ = 0;
  const uniq = str => { const n = ++UQ; return str.replace(/id="(sp-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#(sp-[\w-]+)\)/g, (m, id) => `url(#${id}_${n})`); };
  const svg = (inner, vb) => `<svg viewBox="${vb || '0 0 240 620'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  // сегмент конечности: сужается к суставу, мышца выгибается посередине
  function limb(x1, y1, x2, y2, w1, w2, bulge) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, b = bulge || 0;
    const a1 = [x1 + nx * w1 / 2, y1 + ny * w1 / 2], b1 = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
    const a2 = [x2 + nx * w2 / 2, y2 + ny * w2 / 2], b2 = [x2 - nx * w2 / 2, y2 - ny * w2 / 2];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, wm = (w1 + w2) / 4 + b;
    return `M${f(a1)} Q${f([mx + nx * wm, my + ny * wm])} ${f(a2)} A${(w2 / 2).toFixed(1)} ${(w2 / 2).toFixed(1)} 0 0 0 ${f(b2)} Q${f([mx - nx * wm, my - ny * wm])} ${f(b1)} A${(w1 / 2).toFixed(1)} ${(w1 / 2).toFixed(1)} 0 0 0 ${f(a1)}Z`;
  }
  // рукав или штанина: чёрная ткань, складки в теневой стороне, тонкий блик по краю
  function cloth(x1, y1, x2, y2, w1, w2, bulge) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L; if (nx + ny < 0) { nx = -nx; ny = -ny; }
    const o = (w1 + w2) * 0.16;
    let s = `<path d="${limb(x1, y1, x2, y2, w1, w2, bulge)}" fill="url(#sp-suit)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="${limb(x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o, w1 * 0.42, w2 * 0.42, (bulge || 0) * 0.4)}" fill="#030305" opacity=".8"/>`;
    s += `<path d="${limb(x1 - nx * o * 1.35, y1 - ny * o * 1.35, x2 - nx * o * 1.35, y2 - ny * o * 1.35, w1 * 0.1, w2 * 0.1, 0)}" fill="#5a5f74" opacity=".55"/>`;
    // складка у локтя или колена
    const mx = x1 + dx * 0.78, my = y1 + dy * 0.78;
    s += `<path d="M${f([mx + nx * w2 * 0.1, my + ny * w2 * 0.1])} q${(-ny * 6).toFixed(1)} ${(nx * 6).toFixed(1)} ${(nx * w2 * 0.35).toFixed(1)} ${(ny * w2 * 0.35).toFixed(1)}" stroke="#2a2d3a" stroke-width="1.6" fill="none"/>`;
    return s;
  }
  // цельный рукав или брючина по ломаной: контур, ткань, тень с теневой стороны, блик со стороны света
  function tube(pts, w, o) {
    o = o || {};
    const N = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L; if (nx + ny * 0.3 < 0) { nx = -nx; ny = -ny; }
      return [nx, ny];
    });
    const path = k => pts.map((p, i) => (i ? 'L' : 'M') + f([p[0] + N[i][0] * k, p[1] + N[i][1] * k])).join(' ');
    let h = `<path d="${path(0)}" stroke="${INK}" stroke-width="${w + 5}" fill="none" stroke-linejoin="round" stroke-linecap="${o.cap || 'butt'}"/>`;
    h += `<path d="${path(0)}" stroke="#17181f" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="${o.cap || 'butt'}"/>`;
    h += `<path d="${path(w * 0.24)}" stroke="#040406" stroke-width="${w * 0.46}" fill="none" stroke-linejoin="round" opacity=".85"/>`;
    h += `<path d="${path(-w * 0.34)}" stroke="#565b70" stroke-width="1.8" fill="none" stroke-linejoin="round" opacity=".7"/>`;
    if (o.crease) h += `<path d="${path(-w * 0.04)}" stroke="#2c2e3c" stroke-width="1.4" fill="none" stroke-linejoin="round"/>`;
    // складки ткани у сгиба
    if (pts.length > 2) {
      const [kx, ky] = pts[1], [nx, ny] = N[1];
      h += `<path d="M${f([kx - nx * w * 0.3, ky - ny * w * 0.3 - 3])} q${(nx * w * 0.3).toFixed(1)} 4 ${(nx * w * 0.6).toFixed(1)} 1M${f([kx - nx * w * 0.2, ky - ny * w * 0.2 + 6])} q${(nx * w * 0.25).toFixed(1)} 3 ${(nx * w * 0.5).toFixed(1)} 0" stroke="#3a3d4e" stroke-width="1.3" fill="none"/>`;
    }
    return h;
  }
  // кисть: ладонь и четыре пальца веером + большой палец; ang — куда смотрит кисть (градусы, 90 — вниз)
  function hand(x, y, ang, o) {
    o = o || {};
    const skin = '#d9c3ad', sd = '#9c8270', line = '#3a2c26', k = o.k || 1, curl = o.curl || 0, fist = o.fist;
    let h = `<g transform="translate(${x} ${y}) rotate(${ang - 90}) scale(${k}${o.flip ? ' ' + -k : ''})">`;
    h += `<path d="M-7 -6 Q0 -9 7 -6 L8 6 Q4 12 0 12 Q-5 12 -8 6Z" fill="${skin}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>`;
    if (fist) {
      h += `<path d="M-8 4 Q-9 16 -2 17 Q6 18 9 12 L8 4Z" fill="${skin}" stroke="${line}" stroke-width="1.6"/>`;
      [-5, -1, 3].forEach(dx => { h += `<path d="M${dx} 8 Q${dx + 2} 14 ${dx + 1.5} 17" stroke="${sd}" stroke-width="1.4" fill="none"/>`; });
      h += `<path d="M7 -2 Q13 4 9 10" stroke="${line}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M7 -2 Q13 4 9 10" stroke="${skin}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else {
      [[-5.5, 13, -1.5], [-2, 15, -0.5], [1.8, 14.5, 0.5], [5.4, 11.5, 1.5]].forEach(([dx, len, sp]) => {
        const x2 = dx + sp * 2 + curl * 0.5, y2 = 10 + len * (1 - curl * 0.5), cx = dx + sp, cy = 10 + len * 0.55 + curl * 4;
        h += `<path d="M${dx} 9 Q${cx} ${cy} ${x2} ${y2}" stroke="${line}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M${dx} 9 Q${cx} ${cy} ${x2} ${y2}" stroke="${skin}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
        h += `<circle cx="${(dx + sp * 0.6).toFixed(1)}" cy="${(10 + len * 0.42).toFixed(1)}" r=".9" fill="${sd}"/>`;
      });
      h += `<path d="M7 -2 Q15 2 14 10" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M7 -2 Q15 2 14 10" stroke="${skin}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    }
    h += `<path d="M-6 -6 Q0 -8 6 -6" stroke="#f2e2d0" stroke-width="1.2" fill="none" opacity=".7"/>`;
    // белый манжет рубашки
    h += `<path d="M-8 -10 L8 -10 L8 -5 L-8 -5Z" fill="#e8e6e0" stroke="${line}" stroke-width="1.4"/><circle cx="4" cy="-7.5" r="1.1" fill="#9aa0ac"/>`;
    return h + '</g>';
  }

  /* ---------- колесо дхармы из семи частей ---------- */
  const SINS = [
    { key: 'pride', name: 'Гордыня', col: '#8a5cd6' },
    { key: 'greed', name: 'Алчность', col: '#e2b13c' },
    { key: 'wrath', name: 'Гнев', col: '#d23a2c' },
    { key: 'envy', name: 'Зависть', col: '#3fae5a' },
    { key: 'lust', name: 'Похоть', col: '#d9508e' },
    { key: 'glut', name: 'Чревоугодие', col: '#e8782e' },
    { key: 'sloth', name: 'Уныние', col: '#6aa6d8' }
  ];
  // сектор кольца: от a0 до a1 (радианы), радиусы r0..r1
  function sector(cx, cy, r0, r1, a0, a1) {
    const p = (r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    return `M${f(p(r1, a0))} A${r1} ${r1} 0 0 1 ${f(p(r1, a1))} L${f(p(r0, a1))} A${r0} ${r0} 0 0 0 ${f(p(r0, a0))}Z`;
  }
  // only — оставить одну часть; gone — какие части отстёгнуты (пустые гнёзда)
  function wheel(cx, cy, r, o) {
    o = o || {};
    const st = Math.PI * 2 / 7, gap = 0.07;
    let h = `<g class="sp-wheel">`;
    if (o.only == null) h += `<circle cx="${cx}" cy="${cy}" r="${r * 1.08}" fill="#0c0b10" stroke="#8a7a4a" stroke-width="${r * 0.06}"/>`;
    SINS.forEach((s, i) => {
      if (o.only != null && o.only !== i) return;
      const a0 = -Math.PI / 2 + i * st + gap / 2, a1 = a0 + st - gap, am = (a0 + a1) / 2;
      const gone = o.gone && o.gone.includes(i);
      if (gone) { h += `<path d="${sector(cx, cy, r * 0.36, r, a0, a1)}" fill="none" stroke="#5a5040" stroke-width="${r * 0.04}" stroke-dasharray="${r * 0.08} ${r * 0.06}"/>`; return; }
      h += `<path d="${sector(cx, cy, r * 0.36, r, a0, a1)}" fill="#c9a24a" stroke="${INK}" stroke-width="${r * 0.05}"/>`;
      h += `<path d="${sector(cx, cy, r * 0.5, r * 0.86, a0 + 0.08, a1 - 0.08)}" fill="${s.col}"${o.glow ? ' filter="url(#sp-glow)"' : ''}/>`;
      // спица и бусина-шип на ободе
      h += `<path d="M${f([cx + Math.cos(am) * r * 0.4, cy + Math.sin(am) * r * 0.4])} L${f([cx + Math.cos(am) * r * 0.94, cy + Math.sin(am) * r * 0.94])}" stroke="#f6e2a0" stroke-width="${r * 0.05}" opacity=".8"/>`;
      h += `<path d="M${f([cx + Math.cos(am) * r * 1.0, cy + Math.sin(am) * r * 1.0])} L${f([cx + Math.cos(am - 0.12) * r * 1.16, cy + Math.sin(am - 0.12) * r * 1.16])} L${f([cx + Math.cos(am) * r * 1.3, cy + Math.sin(am) * r * 1.3])} L${f([cx + Math.cos(am + 0.12) * r * 1.16, cy + Math.sin(am + 0.12) * r * 1.16])}Z" fill="#c9a24a" stroke="${INK}" stroke-width="${r * 0.04}"/>`;
    });
    if (o.only == null) h += `<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="#c9a24a" stroke="${INK}" stroke-width="${r * 0.05}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.12}" fill="#0c0b10"/>`;
    return h + '</g>';
  }

  /* ---------- маски: центр лица (120, 100), ширина ~72 ---------- */
  // рог: изогнутый конус из трёх колец
  const horn = (x, y, dx, dy, w, col, dark) => {
    const tip = [x + dx, y + dy], c = [x + dx * 0.2 - dy * 0.3, y + dy * 0.6 + dx * 0.1];
    return `<path d="M${x - w / 2} ${y} Q${f(c)} ${f(tip)} Q${c[0] + w * 0.4} ${c[1] + 4} ${x + w / 2} ${y}Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M${x - w * 0.3} ${y - 4} Q${x} ${y - 8} ${x + w * 0.3} ${y - 4}M${x - w * 0.18 + dx * 0.25} ${y + dy * 0.3} Q${x + dx * 0.25} ${y + dy * 0.3 - 4} ${x + w * 0.18 + dx * 0.25} ${y + dy * 0.3}" stroke="${dark}" stroke-width="1.6" fill="none"/>`;
  };
  // общая основа маски: вытянутый овал со скулами
  const face = (fill, line, extra) => `<path d="M120 52 C146 52 160 70 161 96 C162 122 156 140 144 152 C136 160 104 160 96 152 C84 140 78 122 79 96 C80 70 94 52 120 52Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
    <path d="M86 128 Q92 148 108 156 Q94 150 88 134Z" fill="${line}" opacity=".45"/><path d="M98 60 Q120 54 142 60" stroke="#fff" stroke-width="2.4" opacity=".35" fill="none"/>${extra || ''}`;
  const MASKS = {
    // Гордыня: светлая хання с золотыми рогами, взгляд сверху вниз, рот сжат
    pride: () => `${horn(100, 62, -14, -46, 14, '#e8cf7a', '#9a7a2a')}${horn(140, 62, 14, -46, 14, '#e8cf7a', '#9a7a2a')}
      ${face('url(#sp-pride)', '#b9a6d8', `
      <path d="M92 84 Q102 74 114 82M126 82 Q138 74 148 84" stroke="#4a2a7a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M94 96 Q104 92 112 98 Q104 100 94 96Z" fill="#1a1024"/><path d="M128 98 Q136 92 146 96 Q136 100 128 98Z" fill="#1a1024"/>
      <path d="M100 95 L110 97M130 97 L140 95" stroke="#e8cf7a" stroke-width="1.2"/>
      <path d="M118 100 Q116 116 120 122 Q124 116 122 100" fill="#e7e0f0" stroke="#8a7aa6" stroke-width="1.2"/>
      <path d="M108 136 Q120 132 132 136 Q120 139 108 136Z" fill="#6a2a8a" stroke="${INK}" stroke-width="1.4"/>
      <path d="M120 64 L126 72 L120 80 L114 72Z" fill="#8a5cd6" stroke="${INK}" stroke-width="1.4"/>`)}`,
    // Алчность: золотой они, глаза-монеты с квадратной дыркой, оскал золотых зубов
    greed: () => `${horn(104, 60, -6, -22, 12, '#7a5a1a', '#3a2a0a')}${horn(136, 60, 6, -22, 12, '#7a5a1a', '#3a2a0a')}
      ${face('url(#sp-greed)', '#8a6a1a', `
      <path d="M90 84 L112 90M150 84 L128 90" stroke="#3a2a0a" stroke-width="4" stroke-linecap="round"/>
      ${[[102, 100], [138, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#f6d36a" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="6.5" fill="none" stroke="#a8801e" stroke-width="1.4"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="${INK}"/>`).join('')}
      <path d="M114 106 Q112 118 120 122 Q128 118 126 106" fill="#c99a2e" stroke="#7a5a1a" stroke-width="1.4"/>
      <path d="M96 128 Q120 152 144 128 Q132 140 120 140 Q108 140 96 128Z" fill="#2a1406" stroke="${INK}" stroke-width="2"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${101 + i * 5.6}" y="${130 + Math.abs(i - 3) * -0.6}" width="4.6" height="6" fill="#ffe28a" stroke="#8a6a1a" stroke-width=".8"/>`).join('')}`)}`,
    // Гнев: красный они, вздутые брови, клыки, раздутые ноздри
    wrath: () => `${horn(98, 64, -18, -30, 18, '#efe6d2', '#8a7a64')}${horn(142, 64, 18, -30, 18, '#efe6d2', '#8a7a64')}
      ${face('url(#sp-wrath)', '#6a0e0a', `
      <path d="M86 92 Q98 74 116 90 L112 94 Q100 84 90 96Z" fill="#3a0806" stroke="${INK}" stroke-width="1.6"/><path d="M154 92 Q142 74 124 90 L128 94 Q140 84 150 96Z" fill="#3a0806" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="102" cy="100" rx="9" ry="7" fill="#ffd34a" stroke="${INK}" stroke-width="2"/><circle cx="103" cy="100" r="3.4" fill="${INK}"/>
      <ellipse cx="138" cy="100" rx="9" ry="7" fill="#ffd34a" stroke="${INK}" stroke-width="2"/><circle cx="137" cy="100" r="3.4" fill="${INK}"/>
      <path d="M112 104 Q108 118 112 122 Q120 118 128 122 Q132 118 128 104" fill="#a8180f" stroke="${INK}" stroke-width="1.6"/><ellipse cx="114" cy="120" rx="3" ry="2" fill="${INK}"/><ellipse cx="126" cy="120" rx="3" ry="2" fill="${INK}"/>
      <path d="M94 130 Q120 124 146 130 Q140 150 120 152 Q100 150 94 130Z" fill="#1c0402" stroke="${INK}" stroke-width="2"/>
      <path d="M100 130 L104 144 L108 130M132 130 L136 144 L140 130" fill="#f6f0e0" stroke="${INK}" stroke-width="1.2"/>
      <path d="M108 131 H132" stroke="#f6f0e0" stroke-width="3"/>
      <path d="M92 74 L100 82M148 74 L140 82M118 64 L120 74 L122 64" stroke="#3a0806" stroke-width="2" fill="none"/>`)}`,
    // Зависть: зеленоватая хання, глаза скошены в сторону, рот до ушей
    envy: () => `${horn(98, 60, -10, -40, 12, '#e6e2c8', '#8a866a')}${horn(142, 60, 10, -40, 12, '#e6e2c8', '#8a866a')}
      ${face('url(#sp-envy)', '#2a5a2a', `
      <path d="M90 90 Q100 80 114 92M126 92 Q140 80 150 90" stroke="#142a14" stroke-width="3" fill="none"/>
      <path d="M90 86 Q96 78 104 80M150 86 Q144 78 136 80" stroke="#142a14" stroke-width="2" fill="none"/>
      <path d="M92 100 Q102 92 114 100 Q102 106 92 100Z" fill="#f2f6d0" stroke="${INK}" stroke-width="1.6"/><circle cx="110" cy="100" r="3.2" fill="#c9a24a" stroke="${INK}" stroke-width="1"/><circle cx="110.5" cy="100" r="1.4" fill="${INK}"/>
      <path d="M126 100 Q138 92 148 100 Q138 106 126 100Z" fill="#f2f6d0" stroke="${INK}" stroke-width="1.6"/><circle cx="144" cy="100" r="3.2" fill="#c9a24a" stroke="${INK}" stroke-width="1"/><circle cx="144.5" cy="100" r="1.4" fill="${INK}"/>
      <path d="M116 106 Q114 118 120 120 Q126 118 124 106" fill="#a8c890" stroke="#2a5a2a" stroke-width="1.2"/>
      <path d="M86 126 Q102 136 120 134 Q138 136 154 126 Q148 150 120 154 Q92 150 86 126Z" fill="#0e1a0c" stroke="${INK}" stroke-width="2"/>
      <path d="M92 128 L96 138 L100 130M140 130 L144 138 L148 128" fill="#f2f0d8" stroke="${INK}" stroke-width="1"/>
      <path d="M100 132 Q120 140 140 132" stroke="#f2f0d8" stroke-width="2.4" fill="none"/>`)}`,
    // Похоть: розоватая маска с тяжёлыми веками и нарисованными ресницами, ухмылка, рожки-завитки
    lust: () => `<path d="M100 60 Q90 50 96 40 Q104 44 104 56Z" fill="#d9508e" stroke="${INK}" stroke-width="2"/><path d="M140 60 Q150 50 144 40 Q136 44 136 56Z" fill="#d9508e" stroke="${INK}" stroke-width="2"/>
      ${face('url(#sp-lust)', '#b05a7a', `
      <path d="M92 86 Q102 80 112 88M128 88 Q138 80 148 86" stroke="#4a1a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M92 100 Q102 94 112 100" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M128 100 Q138 94 148 100" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M94 100 Q102 104 110 100M130 100 Q138 104 146 100" stroke="#4a1a2a" stroke-width="1.4" fill="none"/>
      ${[92, 96, 100, 104, 108].map(x => `<path d="M${x} ${100 - (x === 100 ? 2 : 1)} l-2 3" stroke="${INK}" stroke-width="1.2"/>`).join('')}${[132, 136, 140, 144, 148].map(x => `<path d="M${x} ${100 - (x === 140 ? 2 : 1)} l2 3" stroke="${INK}" stroke-width="1.2"/>`).join('')}
      <ellipse cx="96" cy="118" rx="9" ry="5" fill="#ff8ab4" opacity=".5"/><ellipse cx="144" cy="118" rx="9" ry="5" fill="#ff8ab4" opacity=".5"/>
      <path d="M117 104 Q115 116 120 118 Q125 116 123 104" fill="#f0c8d4" stroke="#b05a7a" stroke-width="1.1"/>
      <path d="M106 134 Q114 130 120 133 Q128 128 138 130 Q130 140 120 140 Q110 140 106 134Z" fill="#b8183a" stroke="${INK}" stroke-width="1.6"/>
      <path d="M108 134 Q122 136 136 131" stroke="#6a0a1e" stroke-width="1.2" fill="none"/>
      <circle cx="134" cy="142" r="1.6" fill="#2a0a14"/>`)}`,
    // Чревоугодие: круглый оранжевый они, щёки давят на глазки, пасть раскрыта, язык наружу
    glut: () => `${horn(108, 58, -4, -16, 12, '#f2e0b0', '#8a7a4a')}${horn(132, 58, 4, -16, 12, '#f2e0b0', '#8a7a4a')}
      <path d="M120 54 C156 54 170 76 170 102 C170 136 156 158 120 162 C84 158 70 136 70 102 C70 76 84 54 120 54Z" fill="url(#sp-glut)" stroke="${INK}" stroke-width="3"/>
      <path d="M98 60 Q120 54 142 60" stroke="#fff" stroke-width="2.4" opacity=".35" fill="none"/>
      <ellipse cx="90" cy="116" rx="16" ry="14" fill="#f29a52" stroke="#a8521a" stroke-width="1.4"/><ellipse cx="150" cy="116" rx="16" ry="14" fill="#f29a52" stroke="#a8521a" stroke-width="1.4"/>
      <path d="M96 88 Q104 82 114 88M126 88 Q136 82 144 88" stroke="#5a2a0a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M98 98 Q105 94 112 99" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M128 99 Q135 94 142 98" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M114 102 Q110 112 120 116 Q130 112 126 102" fill="#d8681e" stroke="#7a3a0a" stroke-width="1.2"/>
      <path d="M96 124 Q120 118 144 124 Q144 152 120 156 Q96 152 96 124Z" fill="#2a0c04" stroke="${INK}" stroke-width="2.2"/>
      <path d="M102 125 L106 132 L110 125M130 125 L134 132 L138 125" fill="#f6f0e0" stroke="${INK}" stroke-width="1"/>
      <path d="M110 140 Q108 160 120 166 Q132 160 130 140 Q120 146 110 140Z" fill="#e0505a" stroke="${INK}" stroke-width="1.6"/><path d="M120 144 V160" stroke="#a82a32" stroke-width="1.4"/>`,
    // Уныние: бледно-синяя маска, рога опущены, глаза закрыты, рот в полузевке, след слезы
    sloth: () => `${horn(96, 70, -20, 18, 14, '#9aa6b8', '#5a6478')}${horn(144, 70, 20, 18, 14, '#9aa6b8', '#5a6478')}
      ${face('url(#sp-sloth)', '#5a7a9a', `
      <path d="M92 92 Q102 96 112 92M128 92 Q138 96 148 92" stroke="#2a3a5a" stroke-width="2" fill="none"/>
      <path d="M92 102 Q102 108 112 102" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M128 102 Q138 108 148 102" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M93 104 Q102 112 111 104M129 104 Q138 112 147 104" stroke="#3a5070" stroke-width="1.2" fill="none" opacity=".7"/>
      <path d="M108 108 Q106 118 104 124" stroke="#a8d8ff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M117 108 Q115 120 120 122 Q125 120 123 108" fill="#c4d4e4" stroke="#5a7a9a" stroke-width="1.1"/>
      <ellipse cx="120" cy="138" rx="12" ry="7" fill="#0e1622" stroke="${INK}" stroke-width="1.8"/><path d="M110 136 Q120 133 130 136" stroke="#5a7a9a" stroke-width="1" fill="none"/>
      <path d="M84 80 Q120 70 156 80" stroke="#c4d4e4" stroke-width="1.4" fill="none" opacity=".6"/>`)}`
  };
  const MASK_GRAD = {
    pride: ['#fbf8ee', '#e6dcf0', '#b8a6d0'], greed: ['#f8dc7a', '#d9a832', '#8a6418'], wrath: ['#f0503a', '#c4241a', '#7a0e08'],
    envy: ['#c8e6a8', '#8ac070', '#3e7a3a'], lust: ['#fbe6ec', '#f0bcd0', '#c87a9a'], glut: ['#ffb066', '#ec7a2a', '#a8481a'], sloth: ['#dfe8f2', '#a8bcd2', '#6a84a6']
  };

  /* ---------- позы: суставы для каждой личности ----------
     sh — плечи [ближнее (зрителю слева), дальнее], el/ha — локти и кисти, hip/kn/ft — бёдра, колени, ступни.
     tilt — наклон головы; lean — наклон корпуса; front — какая рука перед корпусом. */
  const POSES = {
    pride: { tilt: -8, lean: -2, sh: [[80, 182], [162, 182]], el: [[100, 262], [176, 264]], ha: [[124, 222], [150, 330]], haA: [200, 70], haO: [{ curl: .2 }, { fist: true }], front: [0], hide: [1],
      hip: [[100, 356], [140, 356]], kn: [[96, 470], [146, 470]], ft: [[90, 596], [152, 596]] },
    greed: { tilt: 8, lean: 4, sh: [[80, 188], [160, 186]], el: [[78, 280], [168, 276]], ha: [[112, 300], [128, 292]], haA: [10, 170], haO: [{ curl: .6 }, { curl: .6, flip: true }], front: [0, 1], coins: true,
      hip: [[98, 360], [140, 360]], kn: [[92, 474], [150, 472]], ft: [[84, 598], [158, 598]] },
    wrath: { tilt: 4, lean: 3, sh: [[78, 192], [164, 192]], el: [[54, 278], [190, 276]], ha: [[60, 360], [184, 358]], haA: [96, 84], haO: [{ fist: true }, { fist: true, flip: true }], front: [],
      hip: [[96, 360], [144, 360]], kn: [[70, 470], [172, 470]], ft: [[56, 598], [188, 598]] },
    envy: { tilt: 14, lean: -1, turn: 1, sh: [[82, 184], [160, 184]], el: [[96, 266], [150, 270]], ha: [[150, 250], [100, 248]], haA: [-10, 190], haO: [{ curl: .5 }, { curl: .5, flip: true }], front: [0, 1], crossed: true,
      hip: [[100, 356], [140, 356]], kn: [[104, 470], [136, 474]], ft: [[110, 598], [150, 594]] },
    lust: { tilt: -6, lean: -3, hipShift: 8, sh: [[82, 182], [160, 186]], el: [[60, 262], [168, 274]], ha: [[28, 232], [156, 354]], haA: [-60, 100], haO: [{ curl: .1 }, { fist: true }], front: [], pocket: [1], looseTie: true,
      hip: [[106, 358], [146, 362]], kn: [[118, 472], [150, 470]], ft: [[104, 598], [160, 598]] },
    glut: { tilt: 6, lean: 2, sh: [[80, 186], [162, 186]], el: [[72, 270], [182, 262]], ha: [[118, 312], [156, 168]], haA: [0, -40], haO: [{ curl: .3 }, { curl: .7, flip: true }], front: [0, 1], skewer: true, belly: true, overHead: true,
      hip: [[98, 360], [142, 360]], kn: [[90, 472], [150, 472]], ft: [[80, 598], [160, 598]] },
    sloth: { tilt: 18, lean: 6, droop: 14, sh: [[84, 200], [158, 204]], el: [[76, 286], [168, 290]], ha: [[90, 344], [152, 350]], haA: [80, 100], haO: [{ fist: true }, { fist: true }], front: [], pocket: [0, 1],
      hip: [[100, 362], [140, 364]], kn: [[104, 474], [142, 476]], ft: [[96, 598], [150, 598]] }
  };

  function body(key, o) {
    o = o || {};
    const P = POSES[key], s = SINS.findIndex(x => x.key === key);
    const [shN, shF] = P.sh, [elN, elF] = P.el, [haN, haF] = P.ha, [hipN, hipF] = P.hip, [knN, knF] = P.kn, [ftN, ftF] = P.ft;
    const neck = [(shN[0] + shF[0]) / 2 + (P.lean || 0), (shN[1] + shF[1]) / 2 - 18 + (P.droop || 0) * 0.2];
    const g = [(MASK_GRAD[key])];
    const grads = Object.entries(MASK_GRAD).filter(([k]) => k === key).map(([k, c]) => `<radialGradient id="sp-${k}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".6" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('');
    void g;
    const arm = i => {
      const sh = i ? shF : shN, el = i ? elF : elN, ha = i ? haF : haN;
      const dx = ha[0] - el[0], dy = ha[1] - el[1], L = Math.hypot(dx, dy) || 1, end = [ha[0] - dx / L * 9, ha[1] - dy / L * 9];
      if (P.pocket && P.pocket.includes(i)) return tube([[sh[0], sh[1] + 10], el, ha], 27) + `<path d="M${ha[0] - 16} ${ha[1] - 2} L${ha[0] + 16} ${ha[1] - 6} L${ha[0] + 17} ${ha[1] + 4} L${ha[0] - 15} ${ha[1] + 8}Z" fill="#101118" stroke="${INK}" stroke-width="2"/>`;
      return tube([[sh[0], sh[1] + 10], el, end], 27) + hand(ha[0], ha[1], P.haA[i], P.haO[i]);
    };
    const front = P.front || [];
    const shoeN = `<path d="M${ftN[0] - 16} ${ftN[1] - 6} Q${ftN[0] - 24} ${ftN[1] + 2} ${ftN[0] - 20} ${ftN[1] + 10} L${ftN[0] + 14} ${ftN[1] + 10} L${ftN[0] + 12} ${ftN[1] - 8}Z" fill="#0a0a0d" stroke="${INK}" stroke-width="2.2"/><path d="M${ftN[0] - 18} ${ftN[1] + 2} Q${ftN[0] - 8} ${ftN[1] - 4} ${ftN[0] + 4} ${ftN[1] - 2}" stroke="#4a4e5e" stroke-width="1.8" fill="none"/>`;
    const shoeF = `<path d="M${ftF[0] - 12} ${ftF[1] - 8} L${ftF[0] - 14} ${ftF[1] + 10} L${ftF[0] + 20} ${ftF[1] + 10} Q${ftF[0] + 24} ${ftF[1] + 2} ${ftF[0] + 16} ${ftF[1] - 6}Z" fill="#08080b" stroke="${INK}" stroke-width="2.2"/><path d="M${ftF[0] - 4} ${ftF[1] - 2} Q${ftF[0] + 8} ${ftF[1] - 4} ${ftF[0] + 18} ${ftF[1] + 2}" stroke="#3a3e4c" stroke-width="1.8" fill="none"/>`;
    const hs = P.hipShift || 0;
    // корпус: пиджак на две пуговицы, приталенный
    const jacket = `<path d="M${shN[0] - 6} ${shN[1] + 4} Q${shN[0] - 10} ${shN[1] + 70} ${hipN[0] - 14 + hs} ${hipN[1] + 6} L${hipN[0] - 6 + hs} ${hipN[1] + 34} Q120 ${hipN[1] + 44} ${hipF[0] + 6 + hs} ${hipF[1] + 34} L${hipF[0] + 14 + hs} ${hipF[1] + 6} Q${shF[0] + 10} ${shF[1] + 70} ${shF[0] + 6} ${shF[1] + 4} Q${neck[0]} ${neck[1] + 6} ${shN[0] - 6} ${shN[1] + 4}Z" fill="url(#sp-suit)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const nx = neck[0], ny = neck[1];
    const shirt = `<path d="M${nx - 15} ${ny + 8} L${nx} ${ny + 96} L${nx + 15} ${ny + 8}Z" fill="#e9e8e4" stroke="${INK}" stroke-width="1.8"/>`;
    const tieX = P.looseTie ? 6 : 0;
    const tie = `<path d="M${nx - 6 + tieX} ${ny + 14} L${nx + 6 + tieX} ${ny + 14} L${nx + 4 + tieX} ${ny + 20} L${nx + 9 + tieX * 1.4} ${ny + 104} L${nx + tieX * 1.6} ${ny + 116} L${nx - 9 + tieX * 1.4} ${ny + 104} L${nx - 4 + tieX} ${ny + 20}Z" fill="#101014" stroke="${INK}" stroke-width="1.8"/><path d="M${nx - 2 + tieX} ${ny + 24} L${nx + 1 + tieX * 1.5} ${ny + 102}" stroke="#2c2e3a" stroke-width="1.6"/>`;
    const lapels = `<path d="M${nx - 15} ${ny + 6} L${nx - 30} ${ny + 34} L${nx - 20} ${ny + 46} L${nx - 26} ${ny + 54} L${nx} ${ny + 128} L${nx - 6} ${ny + 128} L${nx - 40} ${ny + 56} L${nx - 30} ${ny + 6}Z" fill="#14151c" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M${nx + 15} ${ny + 6} L${nx + 30} ${ny + 34} L${nx + 20} ${ny + 46} L${nx + 26} ${ny + 54} L${nx} ${ny + 128} L${nx + 6} ${ny + 128} L${nx + 40} ${ny + 56} L${nx + 30} ${ny + 6}Z" fill="#0f1016" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M${nx - 28} ${ny + 12} L${nx - 36} ${ny + 54}" stroke="#4a4e62" stroke-width="1.6" opacity=".8"/>`;
    const buttons = `<circle cx="${nx + 1}" cy="${ny + 140}" r="3.2" fill="#22232c" stroke="${INK}" stroke-width="1.2"/><circle cx="${nx + 1}" cy="${ny + 166}" r="3.2" fill="#22232c" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${nx} ${ny + 128} Q${nx + 2} ${ny + 170} ${nx - 8 + hs} ${hipN[1] + 38}" stroke="${INK}" stroke-width="2" fill="none"/>
      <path d="M${shN[0] + 2} ${ny + 150} L${shN[0] + 30} ${ny + 146}M${shF[0] - 30} ${ny + 146} L${shF[0] - 2} ${ny + 150}" stroke="#2a2c38" stroke-width="2.4"/>
      <path d="M${shF[0] - 30} ${ny + 60} L${shF[0] - 12} ${ny + 58}" stroke="${INK}" stroke-width="1.6"/><path d="M${shF[0] - 28} ${ny + 60} l4 -6 l3 4 l3 -5 l4 7Z" fill="#e9e8e4" stroke="${INK}" stroke-width="1"/>`;
    // складки ткани у талии — тень с теневой (правой) стороны
    const folds = `<path d="M${shF[0] - 4} ${shF[1] + 20} Q${shF[0] + 6} ${shF[1] + 90} ${hipF[0] + 10 + hs} ${hipF[1] + 26} L${hipF[0] - 6 + hs} ${hipF[1] + 30} Q${shF[0] - 10} ${shF[1] + 90} ${shF[0] - 18} ${shF[1] + 24}Z" fill="#030305" opacity=".6"/>
      <path d="M${shN[0] + 4} ${shN[1] + 26} Q${shN[0] - 2} ${shN[1] + 90} ${hipN[0] - 6 + hs} ${hipN[1] + 20}" stroke="#4a4e62" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M${nx - 30} ${ny + 150} Q${nx - 20} ${ny + 160} ${nx - 8} ${ny + 154}M${nx + 30} ${ny + 150} Q${nx + 20} ${ny + 162} ${nx + 8} ${ny + 156}" stroke="#2a2c38" stroke-width="1.4" fill="none"/>`;
    const pinCx = nx + tieX * 1.1, pinCy = ny + 62;
    const pin = `<path d="M${pinCx - 12} ${pinCy} H${pinCx + 12}" stroke="#c9a24a" stroke-width="1.6"/>${wheel(pinCx, pinCy, 10, { only: s, glow: true })}`;
    const legs = tube([[hipF[0] + hs, hipF[1]], knF, [ftF[0], ftF[1] - 4]], 33, { crease: true }) + shoeF
      + tube([[hipN[0] + hs, hipN[1]], knN, [ftN[0], ftN[1] - 4]], 34, { crease: true }) + shoeN;
    // шея и голова
    const hx = nx, hy = ny - 4;
    const headInner = `
      <path d="M112 150 L112 172 Q120 178 128 172 L128 150Z" fill="#cdb6a0" stroke="${INK}" stroke-width="2"/>
      <path d="M100 164 L112 158 L128 158 L140 164 L132 176 L120 170 L108 176Z" fill="#e9e8e4" stroke="${INK}" stroke-width="1.8"/>
      <!-- волосы зачёсаны назад, виден край у висков и затылок -->
      <path d="M78 104 C74 62 96 40 122 40 C148 40 168 60 162 104 L156 82 Q120 66 84 82Z" fill="#0b0b0f" stroke="${INK}" stroke-width="2.4"/>
      <path d="M92 52 Q120 42 150 54M88 64 Q120 52 156 66" stroke="#3a3d4c" stroke-width="1.8" fill="none"/>
      <path d="M80 100 Q76 122 86 136 L90 132 Q84 118 86 102Z" fill="#cdb6a0" stroke="${INK}" stroke-width="1.6"/>
      <!-- шнур маски -->
      <path d="M80 98 Q74 96 72 108M160 98 Q166 96 168 108" stroke="${SINS[s].col}" stroke-width="2.2" fill="none"/>
      ${MASKS[key]()}`;
    const head = `<g transform="translate(${hx - 120} ${hy - 168}) rotate(${P.tilt || 0} 120 168)">${headInner}</g>`;
    // предметы в руках
    let props = '';
    if (P.coins) props += [[0, 0], [8, -4], [-6, 6], [4, 8]].map(([dx, dy], i) => `<ellipse cx="${(haN[0] + haF[0]) / 2 + 2 + dx}" cy="${(haN[1] + haF[1]) / 2 + 10 + dy}" rx="6" ry="3.2" fill="#f6d36a" stroke="${INK}" stroke-width="1.4" transform="rotate(${i * 20 - 20} ${(haN[0] + haF[0]) / 2} ${(haN[1] + haF[1]) / 2 + 10})"/>`).join('');
    if (P.skewer) props += `<path d="M${haF[0] - 2} ${haF[1] - 2} L${haF[0] - 26} ${haF[1] + 40}" stroke="#c9a46a" stroke-width="2.4"/>${[0, 1, 2].map(i => `<circle cx="${haF[0] - 8 - i * 7}" cy="${haF[1] + 10 + i * 11}" r="6" fill="${['#f2d0d8', '#f6f0e0', '#9cc87a'][i]}" stroke="${INK}" stroke-width="1.4"/>`).join('')}`;
    const hidden = [0, 1].filter(i => (P.hide || []).includes(i)).map(arm).join('');
    const backArms = [0, 1].filter(i => !front.includes(i) && !(P.hide || []).includes(i)).map(arm).join('');
    const frontArms = front.map(arm).join('');
    const crossed = P.crossed ? `<path d="M${nx - 40} ${ny + 76} Q${nx} ${ny + 96} ${nx + 40} ${ny + 76} L${nx + 38} ${ny + 98} Q${nx} ${ny + 116} ${nx - 38} ${ny + 98}Z" fill="url(#sp-suit)" stroke="${INK}" stroke-width="2.4"/><path d="M${nx - 30} ${ny + 90} Q${nx} ${ny + 104} ${nx + 30} ${ny + 90}" stroke="#4a4e62" stroke-width="1.4" fill="none"/>` : '';
    const defs = `<defs>${grads}
      <linearGradient id="sp-suit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2c38"/><stop offset=".45" stop-color="#15161d"/><stop offset="1" stop-color="#07070a"/></linearGradient>
      <filter id="sp-glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="sp-aura" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${SINS[s].col}" stop-opacity=".35"/><stop offset="1" stop-color="${SINS[s].col}" stop-opacity="0"/></radialGradient></defs>`;
    return uniq(`${defs}
      ${o.aura === false ? '' : '<ellipse cx="120" cy="300" rx="120" ry="300" fill="url(#sp-aura)"/>'}
      <ellipse cx="120" cy="612" rx="88" ry="8" fill="#000" opacity=".45"/>
      ${hidden}${legs}${jacket}${folds}${backArms}${shirt}${tie}${lapels}${buttons}${pin}${crossed}${P.overHead ? head + frontArms + props : frontArms + props + head}`);
  }

  /* ---------- пиксельные спрайты 14×38 для будущих улиц ---------- */
  function pixel(ctx, x, y, key, t) {
    const s = SINS.findIndex(q => q.key === key), col = SINS[s].col, m = MASK_GRAD[key];
    const P = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
    const bob = Math.round(Math.sin((t || 0) / 600 + s) * 0.6);
    P(-3, -10, 3, 9, '#0e0f14'); P(1, -10, 3, 9, '#14151c'); P(-4, -1, 4, 1, '#050506'); P(1, -1, 4, 1, '#050506');
    P(-5, -24 - bob, 11, 14, '#14151c'); P(-5, -24 - bob, 2, 14, '#22242e'); P(4, -23 - bob, 2, 13, '#07070a');
    P(-1, -24 - bob, 3, 6, '#e9e8e4'); P(0, -23 - bob, 1, 8, '#07070a'); P(0, -19 - bob, 1, 1, col);
    const arms = { wrath: [[-7, -22, 2, 10], [6, -22, 2, 10]], greed: [[-3, -16, 7, 2]], envy: [[-4, -19, 9, 2]], lust: [[-9, -24, 4, 2], [6, -22, 2, 9]], glut: [[-3, -15, 7, 2], [5, -27, 2, 6]], sloth: [[-6, -20, 2, 8], [5, -20, 2, 8]], pride: [[-3, -20, 4, 2], [5, -22, 2, 10]] }[key];
    arms.forEach(([a, b, w, h]) => P(a, b - bob, w, h, '#1a1b24'));
    const hy = -33 - bob + (key === 'sloth' ? 2 : 0), hx = key === 'envy' ? 1 : 0;
    P(-3 + hx, hy, 7, 8, m[1]); P(-3 + hx, hy, 7, 1, m[0]); P(3 + hx, hy + 1, 1, 7, m[2]);
    P(-2 + hx, hy + 3, 2, 1, '#07070a'); P(2 + hx, hy + 3, 2, 1, '#07070a'); P(-1 + hx, hy + 6, 4, 1, key === 'glut' || key === 'wrath' ? '#07070a' : m[2]);
    const hn = { pride: [[-3, -3, 1, 3], [3, -3, 1, 3]], greed: [[-2, -2, 1, 2], [2, -2, 1, 2]], wrath: [[-4, -2, 2, 2], [3, -2, 2, 2]], envy: [[-3, -3, 1, 3], [3, -3, 1, 3]], lust: [[-3, -2, 1, 2], [3, -2, 1, 2]], glut: [[-1, -1, 1, 1], [2, -1, 1, 1]], sloth: [[-5, 1, 2, 1], [4, 1, 2, 1]] }[key];
    hn.forEach(([a, b, w, h]) => P(a + hx, hy + b, w, h, key === 'greed' ? '#7a5a1a' : key === 'sloth' ? '#9aa6b8' : '#efe6d2'));
    P(-4 + hx, hy - 1, 9, 2, '#0b0b0f');
  }

  window.Split = { SINS, POSES, body, wheel, pixel, figure: (key, o) => svg(body(key, o)), emblem: o => svg(`<defs><filter id="sp-glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${wheel(60, 60, 40, o)}`, '0 0 120 120') };
})();
