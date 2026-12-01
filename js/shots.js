/* Нарисованные кинокадры для Cine: то, что нельзя собрать из готовых портретов.
   loom — Гордыня нависает над Спектром и держит его за тесёмку маски (низкий ракурс, крупно, крен).
   insert — вставка с предметом: art 'segment' (эмалевая дужка на ладони), 'lantern' (красный фонарь у камеры). */
(function () {
  const INK = '#07060c';
  const W = 960, H = 540;
  const rot = (pt, deg, pv) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = pt[0] - pv[0], dy = pt[1] - pv[1]; return [pv[0] + dx * c - dy * s, pv[1] + dx * s + dy * c]; };
  const f1 = n => n.toFixed(1);

  /* Спектр по частям: тело, лицо в маске, шляпа (их собирает Art.spectre одной строкой) */
  function spectreParts() {
    const inner = Art.spectre().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const i = inner.indexOf('<!-- свои седые волосы'), j = inner.indexOf('<!-- шляпа -->');
    return {
      body: inner.slice(0, i).replace(/^<g[^>]*>/, ''),
      face: inner.slice(i, j),
      hat: inner.slice(j).replace(/<\/g>\s*$/, '')
    };
  }

  /* колесо из семи частей: булавка на галстуке */
  function pin(cx, cy, r) {
    const COL = ['#8a5cd6', '#e2b13c', '#d23a2c', '#3fae5a', '#d9508e', '#e8782e', '#6aa6d8'];
    let s = `<circle cx="${cx}" cy="${cy}" r="${r * 2.4}" fill="url(#lm-pinglow)"/><circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="#0c0b10" stroke="#c9a24a" stroke-width="${r * 0.14}"/>`;
    COL.forEach((c, i) => {
      const a0 = -Math.PI / 2 + i * Math.PI * 2 / 7 + 0.05, a1 = a0 + Math.PI * 2 / 7 - 0.1;
      s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a0) * r)} ${f1(cy + Math.sin(a0) * r)} A${r} ${r} 0 0 1 ${f1(cx + Math.cos(a1) * r)} ${f1(cy + Math.sin(a1) * r)}Z" fill="${c}" opacity="${i === 0 ? 1 : 0.8}"/>`;
    });
    return s + `<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="#c9a24a" stroke="${INK}" stroke-width="1.5"/>`;
  }

  /* маска Гордыни: светлая хання с золотыми рогами, взгляд сверху вниз, рот сжат.
     Локальные координаты ~ 0..300 по ширине, 0..360 по высоте; смотрит вправо и вниз. */
  function prideMask() {
    const face = 'M150 18 C95 18 48 62 40 128 C34 190 62 262 112 316 C128 334 140 346 152 352 C174 332 208 292 226 240 C240 196 242 146 234 100 C226 52 194 18 150 18Z';
    return `
      <!-- волосы сзади -->
      <path d="M44 96 C-14 150 -34 270 -8 400 L52 372 C40 300 46 210 78 150Z" fill="#0b0a12" stroke="${INK}" stroke-width="3"/>
      <path d="M232 92 C268 150 276 250 258 360 L222 330 C238 270 236 190 226 130Z" fill="#0b0a12" stroke="${INK}" stroke-width="3"/>
      <path d="M20 190 C8 250 10 320 26 380M-6 220 C-14 290 -8 340 6 392" stroke="#3a3560" stroke-width="2" fill="none" opacity=".7"/>
      <!-- рога: золото с кольцами -->
      <path d="M76 72 C42 40 30 -26 -18 -96 C40 -40 98 -14 128 38Z" fill="url(#lm-horn)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M62 52 C80 38 100 36 118 44M44 14 C62 -2 84 -2 100 8M22 -34 C36 -46 54 -44 66 -36" stroke="#8a6a1c" stroke-width="2.6" fill="none"/>
      <path d="M198 46 C216 8 240 -34 274 -82 C262 -26 258 18 238 78Z" fill="url(#lm-horn)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M208 28 C222 24 238 28 244 38M224 -2 C234 -6 246 -2 250 6" stroke="#8a6a1c" stroke-width="2.4" fill="none"/>
      <!-- шея: снизу видна почти только тень под челюстью -->
      <path d="M118 322 C108 360 104 396 98 430 L232 436 C222 392 218 350 214 306Z" fill="#2b2230" stroke="${INK}" stroke-width="3"/>
      <path d="M130 336 C150 366 186 354 212 312" stroke="#5a4660" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M150 380 C170 392 196 386 214 366" stroke="#12080f" stroke-width="8" fill="none" opacity=".5"/>
      <!-- лицо -->
      <path d="${face}" fill="url(#lm-mask)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <clipPath id="lm-face"><path d="${face}"/></clipPath>
      <g clip-path="url(#lm-face)">
        <path d="M30 260 C80 330 150 360 230 300 L260 380 L0 380Z" fill="#4a3478" opacity=".38"/>
        <path d="M40 140 C30 200 56 262 100 304 C74 250 70 190 80 140Z" fill="#fff" opacity=".42"/>
        <path d="M196 20 C230 60 242 130 232 200 L248 200 L250 0Z" fill="#ffffff" opacity=".55"/>
        <path d="M232 100 C240 150 238 200 224 244" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>
        <path d="M54 196 C70 214 82 240 90 270M62 176 C80 196 94 214 106 238M214 190 C208 218 198 240 184 258" stroke="#8a7aa6" stroke-width="2.2" fill="none" opacity=".8"/>
        <!-- тень от бровей на глаза -->
        <path d="M60 126 C90 108 130 112 156 134 L150 160 C120 148 90 150 66 160Z" fill="#3a2466" opacity=".4"/>
        <path d="M168 128 C190 112 214 116 232 132 L228 154 C206 142 188 146 170 154Z" fill="#3a2466" opacity=".42"/>
      </g>
      <!-- брови: тяжёлые, ломаные -->
      <path d="M52 124 C76 92 124 86 156 116 L152 126 C124 106 88 110 62 136Z" fill="#2a1650" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M170 116 C192 90 218 92 236 116 L230 126 C214 110 192 112 174 128Z" fill="#2a1650" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- глаза: щель, золотое кольцо, зрачок смотрит вниз -->
      <path d="M62 142 C86 126 126 128 148 148 C126 158 88 158 62 142Z" fill="#0d0716" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="120" cy="147" rx="12" ry="8.5" fill="#d9a82a"/><ellipse cx="120" cy="148" rx="4.4" ry="7.2" fill="${INK}"/><circle cx="116" cy="144" r="2.4" fill="#fff" opacity=".9"/>
      <path d="M62 142 C86 124 126 126 148 148" stroke="#1a0e2e" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M176 146 C192 132 216 132 230 146 C214 156 192 156 176 146Z" fill="#0d0716" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="206" cy="148" rx="9" ry="6.6" fill="#d9a82a"/><ellipse cx="206" cy="149" rx="3.4" ry="5.6" fill="${INK}"/><circle cx="203" cy="146" r="1.8" fill="#fff" opacity=".9"/>
      <path d="M176 146 C192 130 216 130 230 146" stroke="#1a0e2e" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <!-- золотая подводка к вискам -->
      <path d="M62 142 L40 150M230 146 L240 152" stroke="#d9a82a" stroke-width="2.4" stroke-linecap="round"/>
      <!-- камень на лбу -->
      <path d="M150 38 L162 58 L150 78 L138 58Z" fill="#8a5cd6" stroke="#d9a82a" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M150 44 L156 58 L150 70" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>
      <!-- нос -->
      <path d="M152 132 C148 170 142 196 146 216" stroke="#8a7aa6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M134 216 C142 228 160 228 170 214" stroke="#5a4580" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M138 214 C140 222 148 226 154 222" fill="#2a1650" opacity=".55"/>
      <path d="M156 150 C162 176 164 196 166 212" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>
      <!-- рот: сжат, уголки вниз, один клык виден -->
      <path d="M96 268 C122 284 172 288 214 262" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M96 268 C122 284 172 288 214 262" stroke="#7a2a6a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M96 268 L88 282M214 262 L222 276" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M192 270 L196 282 L202 266" fill="#f4f0e8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M118 296 C136 306 164 304 186 290" stroke="#6a5a90" stroke-width="2" fill="none" opacity=".7"/>
      <!-- тесёмка маски за ухом -->
      <path d="M234 100 C262 108 276 150 270 190" stroke="${INK}" stroke-width="5" fill="none"/>
      <path d="M40 130 C16 140 6 170 12 200" stroke="${INK}" stroke-width="5" fill="none"/>`;
  }

  /* чёрный воротник-стойка, галстук и булавка */
  function suitBottom() {
    return `
      <path d="M-120 560 L-30 462 C20 430 70 420 108 428 L130 560Z" fill="#0c0b12" stroke="${INK}" stroke-width="3"/>
      <path d="M-60 520 C-10 470 40 456 96 456M-80 480 C-30 450 20 440 70 440" stroke="#3a3a56" stroke-width="2.4" fill="none" opacity=".7"/>
      <path d="M96 424 L214 432 L270 560 L130 560Z" fill="#14131c" stroke="${INK}" stroke-width="3"/>
      <path d="M92 416 L118 404 L132 470 L98 480Z" fill="#06050a" stroke="${INK}" stroke-width="2.4"/>
      <path d="M214 428 L242 414 L252 482 L218 486Z" fill="#0a0910" stroke="${INK}" stroke-width="2.4"/>
      <path d="M130 440 L194 442 L186 560 L144 560Z" fill="#2b1a46" stroke="${INK}" stroke-width="2.4"/>
      <path d="M118 440 L206 446" stroke="#e8e4f0" stroke-width="3" opacity=".7"/>
      ${pin(162, 470, 17)}`;
  }

  /* кулак в чёрной перчатке: снизу вверх, четыре пальца стопкой, большой палец поперёк; тесёмка выходит снизу */
  function fist() {
    const finger = (y, w, hl) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="40" rx="20" fill="url(#lm-glove)" stroke="${INK}" stroke-width="3.4"/>
      <path d="M${-w / 2 + 14} ${y + 9} C${-w / 4} ${y + 4} ${w / 4} ${y + 4} ${w / 2 - 14} ${y + 9}" stroke="${hl}" stroke-width="3" fill="none" opacity=".75" stroke-linecap="round"/>
      <path d="M${-w / 2 + 18} ${y + 34} H${w / 2 - 14}" stroke="#05040a" stroke-width="3" opacity=".7" stroke-linecap="round"/>`;
    return `<g class="cn-fist">
      <path d="M-62 -230 L56 -246 L66 -86 L-52 -72Z" fill="#0c0b12" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-56 -200 C-34 -170 -30 -130 -40 -80M-8 -230 C6 -170 8 -130 4 -84" stroke="#2a2a44" stroke-width="2.6" fill="none"/>
      <path d="M-58 -90 L64 -100 L68 -58 L-54 -46Z" fill="#ece8f0" stroke="${INK}" stroke-width="3"/>
      <circle cx="4" cy="-74" r="9" fill="#8a5cd6" stroke="#c9a24a" stroke-width="3"/><path d="M0 -78 L5 -80" stroke="#fff" stroke-width="2" opacity=".8"/>
      <path d="M-60 -52 C-70 -40 -70 -6 -60 4 L62 -6 C72 -16 72 -44 62 -54Z" fill="#14131c" stroke="${INK}" stroke-width="3.4"/>
      ${finger(-8, 128, '#7a76a8')}${finger(30, 124, '#6a66a0')}${finger(68, 116, '#625e98')}${finger(104, 104, '#58548c')}
      <path d="M-68 -2 C-96 -2 -100 56 -70 84 C-56 96 -34 70 -38 40 C-40 14 -50 2 -68 -2Z" fill="url(#lm-glove)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-76 8 C-88 30 -84 58 -70 74" stroke="#8a86bc" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
      <circle cx="-30" cy="24" r="0.1"/>
      <path d="M52 -8 C74 -4 76 108 50 148" stroke="${INK}" stroke-width="0" fill="none"/>
    </g>`;
  }

  /* ---------- кадр: Гордыня нависает над Спектром ---------- */
  function loom(p, X) {
    const S = spectreParts(), sc = 1.9, tx = 520, ty = 116, tilt = -27, pv = [120, 200];
    // положение узла тесёмки у виска Спектра на экране (после поворота головы)
    const tie = rot([170, 137], tilt, pv), tieS = [tx + tie[0] * sc, ty + tie[1] * sc];
    const fx = 846, fy = 98;              // кулак
    const cx = (tieS[0] + fx) / 2 + 8, cy = (tieS[1] + fy + 150) / 2;
    const cordPath = `M${f1(tieS[0])} ${f1(tieS[1])} Q${f1(cx)} ${f1(cy)} ${f1(fx - 4)} ${fy + 150}`;
    const rain = Array.from({ length: 70 }, (_, i) => { const x = (i * 137.3) % 1000 - 20, y = (i * 71.9) % 560, l = 18 + (i * 13) % 28; return `M${f1(x)} ${f1(y)}l${f1(-l * 0.26)} ${f1(l)}`; }).join('');
    const bokeh = [[90, 120, 46, '#8a5cd6'], [250, 60, 30, '#e8a84a'], [640, 90, 54, '#4a7ad6'], [760, 200, 34, '#e8604a'], [560, 300, 40, '#c9a24a'], [900, 330, 60, '#8a5cd6'], [420, 470, 36, '#4a7ad6']]
      .map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".22"/>`).join('');
    const defs = `<linearGradient id="lm-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b0a1c"/><stop offset=".6" stop-color="#1a1236"/><stop offset="1" stop-color="#2a1a44"/></linearGradient>
      <linearGradient id="lm-mask" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f2fc"/><stop offset=".45" stop-color="#dcd0ef"/><stop offset="1" stop-color="#a38dcb"/></linearGradient>
      <linearGradient id="lm-horn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9a7a22"/><stop offset=".5" stop-color="#e8cf7a"/><stop offset="1" stop-color="#fff0b0"/></linearGradient>
      <linearGradient id="lm-glove" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34324e"/><stop offset=".6" stop-color="#1a1928"/><stop offset="1" stop-color="#0c0b14"/></linearGradient>
      <radialGradient id="lm-pinglow"><stop offset="0" stop-color="#8a5cd6" stop-opacity=".7"/><stop offset="1" stop-color="#8a5cd6" stop-opacity="0"/></radialGradient>
      <linearGradient id="lm-shaft" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e0ff" stop-opacity=".5"/><stop offset=".55" stop-color="#e8e0ff" stop-opacity=".08"/><stop offset="1" stop-color="#e8e0ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="lm-under" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#05040a" stop-opacity="0"/><stop offset="1" stop-color="#05040a" stop-opacity=".8"/></linearGradient>`;
    const bg = `<rect width="${W}" height="${H}" fill="url(#lm-bg)"/><g filter="url(#c-b8)">${bokeh}</g>
      <path d="M980 -20 L520 560 L760 560 L1100 80Z" fill="url(#lm-shaft)"/>
      <path d="${rain}" stroke="#cdd6ff" stroke-width="1.4" opacity=".28"/>`;
    const mid = `
      <g transform="translate(46 -58) rotate(-9 220 200) scale(1.3)"><g class="cn-breathe">${suitBottomAndMask()}</g></g>
      <!-- Спектр -->
      <g transform="translate(${tx} ${ty}) scale(${sc})">
        <g>${S.body}</g>
        <g transform="rotate(${tilt} ${pv[0]} ${pv[1]})">${S.face}
          <path d="M148 110 l-7 15 l9 9 l-9 15 l6 12" stroke="#1a120e" stroke-width="2.2" fill="none"/><path d="M149.5 110 l-7 15 l9 9 l-9 15 l6 12" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>
          <path d="M163 120 C167 128 167 133 163 135 C159 133 159 128 163 120Z" fill="#cfe4ff" stroke="#6a8ac0" stroke-width="1" class="cn-drop"/>
        </g>
      </g>
      <path d="${cordPath}" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round" class="cn-cord"/>
      <path d="${cordPath}" stroke="#c8302a" stroke-width="5" fill="none" stroke-linecap="round" class="cn-cord"/>
      <path d="${cordPath}" stroke="#ff8a7a" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7" class="cn-cord"/>
      <circle cx="${f1(tieS[0])}" cy="${f1(tieS[1])}" r="6" fill="#8a1f1a" stroke="${INK}" stroke-width="2"/>
      <g class="cn-hat" style="transform-origin:640px 150px"><g transform="translate(640 150) rotate(-24) scale(${sc * 0.62}) translate(-120 -70)">${S.hat}</g></g>
      <path d="M690 196 l36 22M700 160 l44 8M676 226 l26 34" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>`;
    const fg = `<g transform="translate(${fx} ${fy}) rotate(7)">${fist()}</g>
      <rect width="${W}" height="${H}" fill="url(#lm-under)"/>`;
    return { defsExtra: defs, bg, mid, fg, cam: { z: [0, 0.06], py: [8, 0], roll: [-4, -5], dur: 12, tremble: 1.1 } };
  }
  // тесёмка, лицо и костюм Гордыни складываются в одну группу в локальных координатах маски
  function suitBottomAndMask() { return `${suitBottom()}${prideMask()}`; }

  /* ---------- вставка: эмалевая дужка на ладони ---------- */
  function segment(p, X) {
    const cx = 500, cy = 740, r0 = 360, r1 = 560, a0 = (-90 - 25.7) * Math.PI / 180, a1 = (-90 + 25.7) * Math.PI / 180, am = -Math.PI / 2;
    const P = (r, a) => `${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`;
    const sector = (ra, rb, b0, b1) => `M${P(rb, b0)} A${rb} ${rb} 0 0 1 ${P(rb, b1)} L${P(ra, b1)} A${ra} ${ra} 0 0 0 ${P(ra, b0)}Z`;
    const defs = `<linearGradient id="sg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1226"/><stop offset="1" stop-color="#3a2438"/></linearGradient>
      <linearGradient id="sg-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c8a8"/><stop offset=".6" stop-color="#cfa27e"/><stop offset="1" stop-color="#8a5e46"/></linearGradient>
      <linearGradient id="sg-enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c2c3c"/><stop offset=".5" stop-color="#0b0a10"/><stop offset="1" stop-color="#1a1a26"/></linearGradient>
      <linearGradient id="sg-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1c"/><stop offset=".4" stop-color="#f6e08a"/><stop offset="1" stop-color="#a8801e"/></linearGradient>
      <radialGradient id="sg-vio" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b48cff" stop-opacity=".9"/><stop offset="1" stop-color="#8a5cd6" stop-opacity="0"/></radialGradient>`;
    const bokeh = Array.from({ length: 12 }, (_, i) => { const x = (i * 211) % 980, y = (i * 97) % 340, r = 18 + (i * 7) % 30; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#ffd98a', '#8a5cd6', '#e8604a', '#4a7ad6'][i % 4]}" opacity=".25"/>`; }).join('');
    const bg = `<rect width="${W}" height="${H}" fill="url(#sg-bg)"/><g filter="url(#c-b8)">${bokeh}</g>`;
    const mid = `
      <!-- манжета плаща и рубашки -->
      <path d="M270 548 L318 470 L664 466 L712 548Z" fill="#a69878" stroke="${INK}" stroke-width="4"/>
      <path d="M318 476 L664 472 L668 446 L322 450Z" fill="#e9e4da" stroke="${INK}" stroke-width="3.4"/>
      <path d="M690 548 L650 470" stroke="#7d7055" stroke-width="6" opacity=".6"/>
      <!-- пальцы и большой палец: подушечки вверх, складки у суставов -->
      ${[[286, 214, -8], [392, 190, -2], [498, 184, 3], [604, 204, 9]].map(([x, y, a], i) => `<g transform="rotate(${a} ${x} ${y + 120})"><rect x="${x - 50}" y="${y - 260}" width="100" height="${300 + (i === 1 || i === 2 ? 20 : 0)}" rx="50" fill="url(#sg-skin)" stroke="${INK}" stroke-width="4"/>
        <path d="M${x - 36} ${y - 40} Q${x} ${y - 28} ${x + 36} ${y - 40}M${x - 34} ${y - 150} Q${x} ${y - 138} ${x + 34} ${y - 150}" stroke="#9a6a50" stroke-width="3" fill="none" opacity=".7"/></g>`).join('')}
      <g transform="rotate(-34 230 330)"><rect x="150" y="150" width="108" height="250" rx="54" fill="url(#sg-skin)" stroke="${INK}" stroke-width="4"/><path d="M168 240 Q204 252 240 240" stroke="#9a6a50" stroke-width="3" fill="none" opacity=".7"/></g>
      <!-- ладонь -->
      <path d="M326 462 C268 420 238 350 250 270 C262 214 330 196 420 200 L560 196 C650 196 712 216 716 280 C720 356 692 420 654 460Z" fill="url(#sg-skin)" stroke="${INK}" stroke-width="4"/>
      <path d="M306 300 C340 360 400 392 470 392M640 270 C610 330 560 360 500 372M360 250 C420 270 520 270 610 250" stroke="#9a6a50" stroke-width="3" fill="none" opacity=".55"/>
      <ellipse cx="490" cy="470" rx="230" ry="26" fill="#000" opacity=".2" filter="url(#c-soft)"/>
      <!-- дужка: сектор колеса из эмали с золотой каймой -->
      <g transform="translate(500 322) scale(.66) rotate(-6 500 400) translate(-500 -360)">
        <path d="${sector(r0 - 10, r1 + 12, a0 - 0.012, a1 + 0.012)}" fill="#000" opacity=".4" transform="translate(10 16)"/>
        <path d="${sector(r0, r1, a0, a1)}" fill="url(#sg-gold)" stroke="${INK}" stroke-width="5"/>
        <path d="${sector(r0 + 22, r1 - 22, a0 + 0.045, a1 - 0.045)}" fill="url(#sg-enamel)" stroke="${INK}" stroke-width="3"/>
        <path d="${sector(r0 + 70, r1 - 70, a0 + 0.1, a1 - 0.1)}" fill="#8a5cd6" opacity=".88"/>
        <path d="${sector(r0 + 70, r1 - 70, a0 + 0.1, a1 - 0.1)}" fill="none" stroke="#e8d8ff" stroke-width="2.4" opacity=".7"/>
        <path d="M${P(r0 + 6, am)} L${P(r1 - 6, am)}" stroke="url(#sg-gold)" stroke-width="8"/>
        <path d="M${P(r1 - 2, am - 0.07)} L${P(r1 + 56, am)} L${P(r1 - 2, am + 0.07)}Z" fill="url(#sg-gold)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="${sector(r0 + 30, r0 + 44, a0 + 0.06, a1 - 0.06)}" fill="#fff" opacity=".45"/>
        <path d="M${P(r1 - 40, a0 + 0.06)} A${r1 - 40} ${r1 - 40} 0 0 1 ${P(r1 - 40, am - 0.2)}" stroke="#fff" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"/>
        <circle cx="${f1(cx + Math.cos(am) * (r0 + r1) / 2)}" cy="${f1(cy + Math.sin(am) * (r0 + r1) / 2)}" r="90" fill="url(#sg-vio)" class="cn-pulse"/>
      </g>`;
    return { defsExtra: defs, bg, mid, fg: `<rect width="${W}" height="${H}" fill="url(#c-dim)" opacity=".7"/>`, cam: { z: [0, 0.09], py: [0, -10], dur: 9 } };
  }

  window.CineShots = {
    loom,
    insert: (p, X) => ({ segment }[p.art] || segment)(p, X)
  };
})();
