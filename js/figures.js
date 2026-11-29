/* Персонажи в полный рост для мест от первого лица. Пропорции: голова ≈ 1/7 роста.
   viewBox 0 0 240 620 (или шире для поз с вытянутой рукой). Свет слева сверху. */
(function () {
  const { svg, INK } = Art;
  const seg = (...a) => Art.seg(...a);
  // кроссовки, туфли, сапоги: носок вперёд-вбок
  const shoe = (x, y, dir, col, sole, w) => { w = w || 30; return `<path d="M${x - w * 0.45 * dir} ${y - 14} Q${x - w * 0.5 * dir} ${y - 2} ${x - w * 0.42 * dir} ${y + 4} L${x + w * 0.62 * dir} ${y + 4} Q${x + w * 0.74 * dir} ${y - 4} ${x + w * 0.46 * dir} ${y - 12} Q${x + w * 0.1 * dir} ${y - 18} ${x - w * 0.45 * dir} ${y - 14}Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - w * 0.42 * dir} ${y + 1} L${x + w * 0.64 * dir} ${y + 1}" stroke="${sole}" stroke-width="4"/>`; };
  // кисть: кулак или раскрытая ладонь
  const fist = (x, y, col, s) => { s = s || 1; return `<path d="M${x - 9 * s} ${y - 8 * s} Q${x} ${y - 12 * s} ${x + 9 * s} ${y - 7 * s} L${x + 10 * s} ${y + 6 * s} Q${x} ${y + 12 * s} ${x - 9 * s} ${y + 6 * s}Z" fill="${col}" stroke="${INK}" stroke-width="2"/><path d="M${x - 6 * s} ${y + 2 * s} h12M${x - 5 * s} ${y + 6 * s} h10" stroke="#000" stroke-opacity=".25" stroke-width="1.2"/>`; };

  /* ---------- Сан: красная куртка, наушники, джинсы, белые кроссовки ---------- */
  function sanFull(o) {
    o = o || {};
    const grab = o.pose === 'grab', skin = '#e8c3a0', skinD = '#c9997a';
    const W = grab ? 300 : 240;
    // ноги: джинсы, лёгкий шаг
    let s = `<ellipse cx="120" cy="606" rx="70" ry="8" fill="#000" opacity=".35"/>`;
    s += seg(104, 300, 92, 450, 40, 30, 3, '#2c3442', '#1a202c', '#4a5670', 2.4) + seg(92, 450, 88, 588, 30, 24, 2, '#2c3442', '#1a202c', null, 2.4);
    s += seg(138, 300, 150, 448, 40, 30, 3, '#283040', '#161b26', null, 2.4) + seg(150, 448, 156, 588, 30, 24, 2, '#283040', '#161b26', null, 2.4);
    s += `<path d="M96 380 q8 6 4 14M146 380 q-6 8 0 14" stroke="#4a5670" stroke-width="1.4" fill="none"/>`;
    s += shoe(86, 598, -1, '#f2f2f2', '#c9c9c9', 34) + shoe(160, 598, 1, '#eaeaea', '#c0c0c0', 34);
    // задняя рука (левая для зрителя справа)
    if (!grab) s += seg(166, 150, 176, 236, 26, 22, 2, '#b8402e', '#7a2418', null, 2.2) + seg(176, 236, 170, 300, 22, 18, 1, '#b8402e', '#7a2418', null, 2.2) + fist(170, 308, skin);
    // торс в куртке: молния, карманы, складки
    s += `<path d="M72 136 Q64 210 74 304 L170 306 Q180 212 170 136 Q150 122 120 120 Q90 122 72 136Z" fill="#c8432f" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M72 136 Q66 210 74 304 L96 304 Q86 220 92 140Z" fill="#e06a4e" opacity=".55"/><path d="M150 140 Q160 220 152 304 L170 306 Q180 212 170 136Z" fill="#7a2418" opacity=".55"/>
      <path d="M120 128 V304" stroke="#d8d8d8" stroke-width="2.4"/><path d="M118 128 V304" stroke="${INK}" stroke-width=".8" opacity=".5"/>
      <path d="M80 286 L162 288 L162 306 L76 304Z" fill="#a0301e" stroke="${INK}" stroke-width="1.8"/>
      <path d="M84 230 Q96 236 108 232M134 232 Q146 236 156 230" stroke="#7a2418" stroke-width="2" fill="none"/>
      <path d="M90 170 Q100 186 96 206M150 168 Q142 190 148 208" stroke="#8d2a1c" stroke-width="1.6" fill="none"/>
      <circle cx="152" cy="168" r="8" fill="#f2f2f2" stroke="${INK}" stroke-width="1.6"/><path d="M148 168 L152 164 L156 168 L152 172Z" fill="#c8302a"/>`;
    // воротник и наушники на шее
    s += `<path d="M94 126 L106 112 L134 112 L146 126 L134 136 L120 128 L106 136Z" fill="#1f4f52" stroke="${INK}" stroke-width="2"/>
      <path d="M100 112 Q120 132 140 112" stroke="#1b1d22" stroke-width="5" fill="none"/><path d="M92 106 L102 104 L104 122 L94 124Z M138 104 L148 106 L146 124 L136 122Z" fill="#22252b" stroke="#2bb3a3" stroke-width="1.6"/>`;
    // передняя рука
    if (grab) s += seg(78, 146, 112, 176, 26, 22, 2, '#c8432f', '#8d2a1c', '#e06a4e', 2.2) + seg(112, 176, 200, 160, 22, 18, 1, '#c8432f', '#8d2a1c', null, 2.2) + `<path d="M198 150 Q214 146 222 154 L224 170 Q212 176 200 170Z" fill="${skin}" stroke="${INK}" stroke-width="2"/><path d="M204 156 L220 158M204 162 L220 164" stroke="${skinD}" stroke-width="1.4"/>`
      + seg(166, 150, 196, 196, 26, 22, 2, '#b8402e', '#7a2418', null, 2.2) + seg(196, 196, 234, 214, 22, 18, 1, '#b8402e', '#7a2418', null, 2.2) + fist(238, 214, skin);
    else s += seg(76, 148, 66, 234, 26, 22, 2, '#c8432f', '#8d2a1c', '#e06a4e', 2.2) + seg(66, 234, 72, 298, 22, 18, 1, '#c8432f', '#8d2a1c', null, 2.2) + fist(72, 306, skin);
    // шея и голова
    s += `<path d="M110 92 L110 116 Q120 122 130 116 L130 92Z" fill="${skinD}" stroke="${INK}" stroke-width="2"/>
      <path d="M120 18 C146 18 154 40 152 62 C150 86 138 104 120 106 C102 104 90 86 88 62 C86 40 94 18 120 18Z" fill="${skin}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M146 44 C152 64 148 88 134 100 C144 84 146 64 142 46Z" fill="${skinD}" opacity=".6"/>
      <path d="M84 60 Q80 70 88 76M156 60 Q160 70 152 76" fill="${skin}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M100 62 Q106 58 112 62M128 62 Q134 58 140 62" stroke="#1a1416" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M98 54 L112 52M128 52 L142 54" stroke="#1a1416" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M120 64 Q118 74 116 78 Q120 80 124 78" stroke="#b07a5a" stroke-width="1.6" fill="none"/>
      <path d="M112 88 Q120 ${grab ? 84 : 90} 128 88" stroke="#7d3f33" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="132" y="70" width="14" height="7" rx="2" fill="#f1d7b2" stroke="#b98d68" stroke-width="1" transform="rotate(-14 139 73)"/>
      <!-- волосы: острые пряди -->
      <path d="M86 58 C82 26 102 8 124 8 C148 8 160 26 156 58 L150 42 L146 54 L140 34 L132 50 L126 30 L118 50 L110 32 L104 52 L98 36 L92 54Z" fill="#1c1a24" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M100 4 L108 18 L96 16Z M140 4 L136 18 L148 14Z" fill="#1c1a24" stroke="${INK}" stroke-width="1.8"/><path d="M104 18 Q118 12 136 16" stroke="#4a4a62" stroke-width="2" fill="none"/>`;
    return svg(s, `0 0 ${W} 620`);
  }

  /* ---------- Фонарщик: шинель дежурного 1950-х, светящаяся маска, цепь, фонарь ---------- */
  function lanternFull(o) {
    o = o || {};
    const caught = o.pose === 'caught';
    let s = `<ellipse cx="120" cy="608" rx="74" ry="8" fill="#000" opacity=".35"/>`;
    if (!caught) s += `<circle cx="196" cy="300" r="70" fill="#ff3a2a" opacity=".22" filter="url(#g-soft6)"/>`;
    s += `<circle cx="120" cy="70" r="70" fill="#6af0a0" opacity="${caught ? 0.1 : 0.22}" filter="url(#g-soft6)"/>`;
    // сапоги и брюки под шинелью
    s += seg(104, 460, 98, 590, 26, 22, 1, '#1a1c22', '#0c0d10', null, 2.2) + seg(140, 460, 146, 590, 26, 22, 1, '#16181e', '#0a0b0e', null, 2.2);
    s += shoe(94, 600, -1, '#121316', '#2a2c32', 32) + shoe(150, 600, 1, '#0e0f12', '#2a2c32', 32);
    // шинель до колен с рваным подолом
    s += `<path d="M66 138 Q50 300 56 470 L72 482 L80 468 L92 486 L104 470 L118 488 L130 470 L144 486 L156 468 L170 484 L184 470 Q190 300 174 138 Q148 124 120 122 Q92 124 66 138Z" fill="#1a2440" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M66 138 Q52 300 58 470 L84 474 Q76 300 90 142Z" fill="#2a3a5a" opacity=".6"/><path d="M152 140 Q170 300 162 474 L184 470 Q190 300 174 138Z" fill="#0c1222" opacity=".7"/>
      <path d="M120 130 L118 470" stroke="#0c1222" stroke-width="2.4"/>${[170, 206, 242, 278].map(y => `<circle cx="110" cy="${y}" r="3.6" fill="#c9a24a" stroke="${INK}" stroke-width="1"/><circle cx="130" cy="${y}" r="3.6" fill="#c9a24a" stroke="${INK}" stroke-width="1"/>`).join('')}
      <path d="M70 300 L170 300" stroke="#0c1222" stroke-width="7"/><rect x="112" y="294" width="16" height="12" fill="#8a7a5a" stroke="${INK}" stroke-width="1.2"/>
      <path d="M90 360 Q100 420 94 466M150 350 Q140 420 148 468" stroke="#0c1222" stroke-width="2" fill="none"/>
      <!-- оранжевый жилет виден в распахнутом вороте -->
      <path d="M104 132 L120 176 L136 132Z" fill="#e8781e" stroke="${INK}" stroke-width="1.6"/><path d="M108 150 H132" stroke="#d8dde4" stroke-width="3"/>
      <path d="M88 128 L104 132 L120 170 L96 150Z M152 128 L136 132 L120 170 L144 150Z" fill="#22304e" stroke="${INK}" stroke-width="1.8"/>`;
    // цепь на плечах
    s += Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = 66 + t * 108, y = 150 - Math.sin(t * Math.PI) * 18; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="3.6" fill="none" stroke="#8a8f98" stroke-width="2.4" transform="rotate(${(i % 2 ? 60 : 0) + (t - 0.5) * 40} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');
    // руки
    if (caught) {
      s += seg(70, 146, 40, 214, 24, 20, 2, '#1a2440', '#0c1222', '#2a3a5a', 2.2) + seg(40, 214, 30, 150, 20, 16, 1, '#1a2440', '#0c1222', null, 2.2) + `<path d="M22 140 Q30 128 40 140 L38 152 L24 152Z" fill="#e09a7a" stroke="${INK}" stroke-width="1.8"/>`;
      s += seg(170, 146, 190, 226, 24, 20, 2, '#16203a', '#0c1222', null, 2.2) + seg(190, 226, 196, 300, 20, 16, 1, '#16203a', '#0c1222', null, 2.2) + `<path d="M190 300 Q198 296 204 302 L204 316 Q196 320 190 314Z" fill="#e09a7a" stroke="${INK}" stroke-width="1.8"/>`;
    } else {
      s += seg(70, 146, 60, 230, 24, 20, 2, '#1a2440', '#0c1222', '#2a3a5a', 2.2) + seg(60, 230, 66, 300, 20, 16, 1, '#1a2440', '#0c1222', null, 2.2);
      s += seg(170, 146, 192, 214, 24, 20, 2, '#16203a', '#0c1222', null, 2.2) + seg(192, 214, 200, 150, 20, 16, 1, '#16203a', '#0c1222', null, 2.2);
      s += `<g transform="translate(200 112)"><path d="M-7 -20 Q0 -30 7 -20" stroke="#5a5e66" stroke-width="2.6" fill="none"/><path d="M-11 -18 L11 -18 L9 -13 L-9 -13Z" fill="#3a3e46" stroke="${INK}" stroke-width="1.6"/><path d="M-9 -13 L9 -13 L11 14 L-11 14Z" fill="#ff3a2a" stroke="${INK}" stroke-width="1.6"/><path d="M-4 -11 L-5 12" stroke="#ffc0b0" stroke-width="2"/><path d="M-13 14 L13 14 L11 20 L-11 20Z" fill="#3a3e46" stroke="${INK}" stroke-width="1.6"/></g>`;
    }
    // голова: в пойманном виде маска съехала, видно красное лицо с усами
    s += `<path d="M110 96 L110 124 Q120 130 130 124 L130 96Z" fill="#c87a62" stroke="${INK}" stroke-width="2"/>`;
    if (caught) {
      s += `<path d="M120 26 C144 26 152 46 150 68 C148 90 136 104 120 106 C104 104 92 90 90 68 C88 46 96 26 120 26Z" fill="#e09a7a" stroke="${INK}" stroke-width="2.4"/>
        <path d="M100 82 Q110 76 120 80 Q130 76 140 82 Q136 88 120 86 Q104 88 100 82Z" fill="#2a2622" stroke="${INK}" stroke-width="1.4"/>
        <path d="M102 60 Q108 54 114 60M126 60 Q132 54 138 60" stroke="#1a1416" stroke-width="2.4" fill="none"/><ellipse cx="108" cy="62" rx="3" ry="3.4" fill="#fff" stroke="#111"/><ellipse cx="132" cy="62" rx="3" ry="3.4" fill="#fff" stroke="#111"/>
        <ellipse cx="120" cy="94" rx="5" ry="4" fill="#5a2020" stroke="${INK}" stroke-width="1.2"/>
        <path d="M98 70 Q100 82 96 92M142 68 Q138 80 144 90" stroke="#6af0a0" stroke-width="3.4" fill="none" opacity=".85"/>
        <g transform="rotate(48 150 60)"><path d="M150 26 C168 26 176 40 174 58 C172 76 162 86 150 86 C138 86 128 76 126 58 C124 40 132 26 150 26Z" fill="#e8f6ee" stroke="${INK}" stroke-width="2.2"/><path d="M138 52 Q144 46 150 52 Q144 58 138 52Z M154 52 Q160 46 166 52 Q160 58 154 52Z" fill="#020304"/><circle cx="150" cy="56" r="26" fill="#6af0a0" opacity=".18" filter="url(#g-soft3)"/></g>
        <path d="M88 44 Q90 22 120 20 Q150 22 152 44 L160 52 Q120 44 80 52Z" fill="#1a2440" stroke="${INK}" stroke-width="2" transform="rotate(-8 120 40)"/>`;
    } else {
      s += `<path d="M120 24 C146 24 154 46 152 70 C150 92 136 106 120 108 C104 106 90 92 88 70 C86 46 94 24 120 24Z" fill="#e8f6ee" stroke="${INK}" stroke-width="2.4"/>
        <path d="M100 62 Q108 54 116 62 Q108 70 100 62Z M124 62 Q132 54 140 62 Q132 70 124 62Z" fill="#020304"/><path d="M106 92 Q120 96 134 92" stroke="#2a3a32" stroke-width="1.8" fill="none"/>
        <path d="M92 56 Q96 38 110 32" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none"/>
        <path d="M84 46 Q88 18 120 16 Q152 18 156 46Z" fill="#1a2440" stroke="${INK}" stroke-width="2.4"/><path d="M80 46 L160 46 L166 56 Q120 50 74 56Z" fill="#0c1222" stroke="${INK}" stroke-width="2"/><path d="M114 22 L120 18 L126 22 L125 32 L115 32Z" fill="#8a7a5a" stroke="${INK}" stroke-width="1.2"/>`;
    }
    return svg(s, '0 0 240 620');
  }

  Object.assign(window.Art, { sanFull, lanternFull });
})();
