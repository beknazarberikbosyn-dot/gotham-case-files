/* Векторная графика: портреты героев. Градиенты и узоры (g-*) лежат в <defs> в index.html.
   Все персонажи — оригинальные. Портрет: viewBox 0 0 240 300, свет слева сверху. */
(function () {
  const svg = (inner, vb, cls) => `<svg viewBox="${vb || '0 0 240 300'}" xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
  const INK = '#0e0f18';

  /* ---------- Великий Спектр: тренч, фетровая шляпа, маска окамэ ---------- */
  function spectreBody() {
    return `
      <path d="M2 300 L16 238 Q30 214 78 202 L120 214 L162 202 Q210 214 224 238 L238 300Z" fill="url(#g-coat)" stroke="${INK}" stroke-width="3"/>
      <path d="M2 300 L16 238 Q26 222 50 212 L44 300Z" fill="#7c6f55" opacity=".55"/>
      <path d="M196 300 L190 212 Q214 220 224 238 L238 300Z" fill="#6e624b" opacity=".7"/>
      <!-- погоны -->
      <path d="M24 232 L70 212 L74 222 L30 244Z" fill="#9c8d70" stroke="${INK}" stroke-width="2"/><circle cx="66" cy="219" r="3" fill="#2b2620"/>
      <path d="M216 232 L170 212 L166 222 L210 244Z" fill="#8a7c61" stroke="${INK}" stroke-width="2"/><circle cx="174" cy="219" r="3" fill="#2b2620"/>
      <!-- рубашка и галстук -->
      <path d="M98 204 L120 270 L142 204 L132 196 L108 196Z" fill="#e9e4da" stroke="${INK}" stroke-width="2"/>
      <path d="M108 196 L120 214 L132 196" fill="none" stroke="#b8b0a2" stroke-width="2"/>
      <path d="M114 212 L126 212 L130 262 L120 276 L110 262Z" fill="#2a2d3f" stroke="${INK}" stroke-width="2"/>
      <path d="M114 212 L126 212 L124 222 L116 222Z" fill="#3a3e55"/>
      <!-- лацканы -->
      <path d="M78 202 L58 160 L94 190 L104 206 L120 290 L96 300 L64 244 L84 230Z" fill="#a69878" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M162 202 L182 160 L146 190 L136 206 L120 290 L144 300 L176 244 L156 230Z" fill="#95876a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M66 172 L92 196" stroke="#cfc3a6" stroke-width="2" opacity=".7"/>
      <path d="M84 230 L64 244 L72 252Z" fill="#7d7055"/>
      <path d="M156 230 L176 244 L168 252Z" fill="#6f634b"/>
      <!-- пуговицы и складки -->
      <circle cx="98" cy="282" r="4" fill="#3a3128" stroke="${INK}" stroke-width="1.5"/><circle cx="148" cy="282" r="4" fill="#3a3128" stroke="${INK}" stroke-width="1.5"/>
      <path d="M40 262 Q46 282 42 300M196 258 Q190 280 196 300M172 250 Q180 262 176 280" stroke="#5b513f" stroke-width="2" fill="none" opacity=".6"/>
      <rect x="0" y="200" width="240" height="100" fill="url(#g-ht)" opacity=".18"/>`;
  }
  function spectreHead() {
    return `
      <!-- свои седые волосы по бокам -->
      <path d="M70 126 Q62 146 70 170 L78 168 Q72 148 78 128Z" fill="#c9c5bd" stroke="${INK}" stroke-width="1.5"/>
      <path d="M170 126 Q178 146 170 170 L162 168 Q168 148 162 128Z" fill="#b3afa7" stroke="${INK}" stroke-width="1.5"/>
      <path d="M64 138 L74 136M166 136 L178 140" stroke="#b5302a" stroke-width="2.5" stroke-linecap="round"/>
      <!-- маска окамэ -->
      <path d="M120 94 C150 94 167 114 169 140 C171 166 162 188 140 197 C131 201 109 201 100 197 C78 188 69 166 71 140 C73 114 90 94 120 94Z" fill="url(#g-mask)" stroke="${INK}" stroke-width="3"/>
      <path d="M78 176 Q92 196 112 199 Q92 192 84 170Z" fill="#cfc5b4" opacity=".7"/>
      <ellipse cx="94" cy="166" rx="17" ry="11" fill="url(#g-blush)"/>
      <ellipse cx="146" cy="166" rx="17" ry="11" fill="url(#g-blush)"/>
      <!-- нарисованные брови-хикимаю -->
      <ellipse cx="101" cy="117" rx="8" ry="4.5" fill="#26201c" filter="url(#g-soft1)"/>
      <ellipse cx="139" cy="117" rx="8" ry="4.5" fill="#26201c" filter="url(#g-soft1)"/>
      <!-- прищуренные улыбчивые глаза -->
      <path d="M86 142 Q97 131 108 142" fill="none" stroke="#18120f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M132 142 Q143 131 154 142" fill="none" stroke="#18120f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M89 141 Q97 137 105 141M135 141 Q143 137 151 141" stroke="#5a4a40" stroke-width="1" fill="none" opacity=".6"/>
      <path d="M118 146 Q117 158 121 161 Q126 160 125 157" fill="none" stroke="#b9ad9b" stroke-width="2" stroke-linecap="round"/>
      <!-- маленький красный рот -->
      <path d="M109 178 Q114 173 120 176.5 Q126 173 131 178 Q126 183.5 120 183.5 Q114 183.5 109 178Z" fill="#b8322b" stroke="#6e1a16" stroke-width="1.2"/>
      <path d="M110 178 Q120 180 130 178" stroke="#7a1c17" stroke-width="1" fill="none"/>
      <path d="M95 104 Q120 96 146 104" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>
      <!-- тень от полей шляпы -->
      <path d="M71 104 Q120 92 169 104 L169 128 Q120 116 71 128Z" fill="#1a1612" opacity=".42" filter="url(#g-soft2)"/>
      <!-- шляпа -->
      <path d="M72 100 C70 62 84 40 120 37 C156 40 170 62 168 100Z" fill="url(#g-hat)" stroke="${INK}" stroke-width="3"/>
      <path d="M120 40 Q112 58 119 76 Q127 58 120 40Z" fill="#2c2925" opacity=".8"/>
      <path d="M86 56 Q92 72 90 92M154 56 Q148 72 150 92" stroke="#2c2925" stroke-width="3" fill="none" opacity=".55"/>
      <path d="M80 50 Q96 40 112 40" stroke="#8b847b" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M72 84 Q120 78 168 84 L168 100 Q120 94 72 100Z" fill="#151413" stroke="${INK}" stroke-width="2"/>
      <path d="M150 82 L160 83 L160 98 L150 97Z" fill="#2a2725"/>
      <path d="M26 108 Q56 92 120 92 Q184 92 214 108 Q186 118 120 112 Q54 118 26 108Z" fill="url(#g-hat)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 106 Q70 96 120 96" stroke="#8b847b" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M60 113 Q120 120 180 113" stroke="#1c1a18" stroke-width="2" fill="none" opacity=".6"/>`;
  }
  // ужас: маска всё так же улыбается, но шляпа съехала, пот течёт из-под края, рука вцепилась в воротник
  function spectreFear() {
    const drop = (x, y, k) => `<path d="M${x} ${y}q${6 * k} ${10 * k} 0 ${15 * k}q${-6 * k} ${-5 * k} 0 ${-15 * k}Z" fill="#bfe6ff" stroke="#3a78a8" stroke-width="1.4"/>`;
    return `<path d="M74 96Q120 84 166 96L168 138Q120 120 72 138Z" fill="#120c1c" opacity=".38" filter="url(#g-soft2)"/>
      ${drop(66, 132, 1)}${drop(172, 150, 0.9)}${drop(160, 118, 0.7)}${drop(84, 176, 0.7)}
      <path d="M56 120l-12 -4M54 142l-14 2M184 118l12 -6M188 142l14 0" stroke="#e9e4da" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
      <g transform="translate(150 246) rotate(-24)"><path d="M-16 54Q-24 20 -8 6L14 2Q26 12 22 54Z" fill="#8d7f62" stroke="${INK}" stroke-width="2.6"/>
        ${[-12, -4, 4, 12].map((x, i) => `<path d="M${x} 10Q${x - 4} ${-8 - (i % 2) * 4} ${x - 12} ${-12 - (i % 2) * 3}" stroke="${INK}" stroke-width="8.4" fill="none" stroke-linecap="round"/><path d="M${x} 10Q${x - 4} ${-8 - (i % 2) * 4} ${x - 12} ${-12 - (i % 2) * 3}" stroke="#e9e1cf" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
        <path d="M-14 8Q0 -2 18 6L16 20Q0 12 -12 22Z" fill="#e9e1cf" stroke="${INK}" stroke-width="2"/></g>`;
  }
  function spectre(o) {
    o = o || {};
    if (o.mood === 'terror') return svg(`<g class="sp-terror">${spectreBody()}<g transform="rotate(-8 120 190)">${spectreHead()}</g>${spectreFear()}</g>`);
    return svg(`<g${o.tilt ? ' transform="rotate(-5 120 190)"' : ''}>${spectreBody()}${spectreHead()}</g>`);
  }

  /* ---------- Сан: шестнадцать лет, взлохмаченный, в красной куртке ---------- */
  function san(o) {
    o = o || {};
    const mood = o.mood || 'annoyed';
    const eyes = {
      annoyed: `<path d="M95 130 Q104 126 113 129 Q104 133 95 131Z" fill="#f6f1ea"/><circle cx="105" cy="130" r="3.6" fill="#3a2418"/><circle cx="104" cy="129" r="1" fill="#fff"/>
        <path d="M93 128 L114 127" stroke="#16121a" stroke-width="3" stroke-linecap="round"/>
        <path d="M127 129 Q136 126 145 130 Q136 133 127 131Z" fill="#f6f1ea"/><circle cx="136" cy="130" r="3.6" fill="#3a2418"/><circle cx="135" cy="129" r="1" fill="#fff"/>
        <path d="M126 127 L147 128" stroke="#16121a" stroke-width="3" stroke-linecap="round"/>
        <path d="M92 118 L113 122M127 122 L148 118" stroke="#1c1a24" stroke-width="4" stroke-linecap="round"/>`,
      surprised: `<path d="M94 130 Q104 120 114 130 Q104 137 94 130Z" fill="#f6f1ea" stroke="#16121a" stroke-width="2"/><circle cx="104" cy="130" r="4" fill="#3a2418"/><circle cx="103" cy="128.5" r="1.2" fill="#fff"/>
        <path d="M126 130 Q136 120 146 130 Q136 137 126 130Z" fill="#f6f1ea" stroke="#16121a" stroke-width="2"/><circle cx="136" cy="130" r="4" fill="#3a2418"/><circle cx="135" cy="128.5" r="1.2" fill="#fff"/>
        <path d="M92 114 Q102 109 112 113M128 113 Q138 109 148 114" stroke="#1c1a24" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      smile: `<path d="M95 131 Q104 125 113 131" fill="none" stroke="#16121a" stroke-width="3" stroke-linecap="round"/>
        <path d="M127 131 Q136 125 145 131" fill="none" stroke="#16121a" stroke-width="3" stroke-linecap="round"/>
        <path d="M93 119 L113 121M127 121 L147 119" stroke="#1c1a24" stroke-width="4" stroke-linecap="round"/>`
    }[mood];
    const mouth = { annoyed: '<path d="M110 165 Q120 162 131 166" stroke="#7d3f33" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
      surprised: '<ellipse cx="120" cy="166" rx="5" ry="6" fill="#5a2620" stroke="#3a1712" stroke-width="1.5"/>',
      smile: '<path d="M110 163 Q122 170 132 161" stroke="#7d3f33" stroke-width="2.6" fill="none" stroke-linecap="round"/>' }[mood];
    return svg(`
      <!-- капюшон и куртка -->
      <path d="M60 222 Q72 190 120 196 Q168 190 180 222 Q150 212 120 214 Q90 212 60 222Z" fill="#666a73" stroke="${INK}" stroke-width="2.5"/>
      <path d="M4 300 L18 242 Q36 214 86 206 L120 224 L154 206 Q204 214 222 242 L236 300Z" fill="url(#g-jacket)" stroke="${INK}" stroke-width="3"/>
      <path d="M4 300 L18 242 Q28 226 50 216 L42 300Z" fill="#e06a50" opacity=".5"/>
      <path d="M192 300 L188 214 Q210 224 222 242 L236 300Z" fill="#7d2418" opacity=".55"/>
      <path d="M86 206 L120 224 L154 206 L150 222 L120 238 L90 222Z" fill="#1f4f52" stroke="${INK}" stroke-width="2.5"/>
      <path d="M92 214 L120 229 L148 214" stroke="#2f6f72" stroke-width="2" fill="none"/>
      <path d="M120 238 L118 300" stroke="#c9c9c9" stroke-width="3"/><path d="M120 238 L118 300" stroke="${INK}" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M98 228 L118 300 M142 228 L122 300" stroke="#7d2418" stroke-width="2" opacity=".5"/>
      <circle cx="172" cy="258" r="13" fill="#efe9dd" stroke="${INK}" stroke-width="2.5"/><path d="M165 258 L172 251 L179 258 L172 265Z" fill="#c8432f"/>
      <path d="M36 268 Q46 286 40 300M60 250 Q66 270 62 300" stroke="#8d2a1c" stroke-width="2" fill="none" opacity=".6"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".14"/>
      <!-- шея и наушники -->
      <path d="M108 178 L108 204 Q120 212 132 204 L132 178Z" fill="#c99b78" stroke="${INK}" stroke-width="2"/>
      <path d="M86 204 Q120 234 154 204" fill="none" stroke="#1b1d22" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="84" cy="204" rx="13" ry="16" fill="#22252b" stroke="${INK}" stroke-width="2.5"/><ellipse cx="84" cy="204" rx="7" ry="9" fill="none" stroke="#2bb3a3" stroke-width="2.5"/>
      <ellipse cx="156" cy="204" rx="13" ry="16" fill="#1b1d22" stroke="${INK}" stroke-width="2.5"/><ellipse cx="156" cy="204" rx="7" ry="9" fill="none" stroke="#2bb3a3" stroke-width="2.5"/>
      <!-- уши и лицо -->
      <path d="M84 124 Q74 122 76 136 Q78 148 88 148Z" fill="#dcae8a" stroke="${INK}" stroke-width="2"/>
      <path d="M156 124 Q166 122 164 136 Q162 148 152 148Z" fill="#c99b78" stroke="${INK}" stroke-width="2"/>
      <path d="M85 118 C85 88 100 72 120 72 C141 72 156 88 156 118 C156 148 149 170 135 182 C128 188 112 188 105 182 C91 170 85 148 85 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M141 92 C152 104 154 128 150 150 C146 166 140 176 132 182 C142 166 146 140 141 92Z" fill="#c08c68" opacity=".55"/>
      <path d="M96 172 Q106 184 120 185" stroke="#c08c68" stroke-width="2" fill="none" opacity=".7"/>
      ${eyes}
      <path d="M121 134 L118 152 L124 153" fill="none" stroke="#a87455" stroke-width="2.2" stroke-linecap="round"/>
      ${mouth}
      <!-- пластырь -->
      <g transform="rotate(-14 141 152)"><rect x="132" y="148" width="19" height="8" rx="2" fill="#f2dcb8" stroke="#a8875a" stroke-width="1.2"/><circle cx="139" cy="152" r=".9" fill="#a8875a"/><circle cx="144" cy="152" r=".9" fill="#a8875a"/></g>
      <!-- волосы -->
      <path d="M78 130 C70 86 92 56 124 56 C158 56 174 86 164 130 L158 108 L153 122 L147 96 L138 113 L130 92 L119 112 L108 92 L100 116 L92 100 L88 126Z" fill="url(#g-hair)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M118 58 Q130 34 150 42 Q136 44 128 62Z" fill="#1b1a23" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M84 84 Q74 70 76 56 Q86 70 96 72Z" fill="#1b1a23" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M92 76 Q108 64 126 66M100 90 L108 74M134 70 Q148 76 154 92" stroke="#4a4a66" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  }

  /* ---------- инспектор Кэйко Ода ---------- */
  function oda() {
    return svg(`
      <path d="M8 300 L20 240 Q40 214 88 206 L120 226 L152 206 Q200 214 220 240 L232 300Z" fill="#252c44" stroke="${INK}" stroke-width="3"/>
      <path d="M98 208 L120 262 L142 208 L132 200 L108 200Z" fill="#eef0f2" stroke="${INK}" stroke-width="2"/>
      <path d="M88 206 L104 300M152 206 L136 300" stroke="#121729" stroke-width="3"/>
      <path d="M98 214 Q110 250 108 300M142 214 Q130 250 132 300" stroke="#c9302c" stroke-width="3" fill="none"/>
      <rect x="96" y="262" width="28" height="36" rx="3" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/><rect x="100" y="266" width="20" height="12" fill="#3b4f7a"/><path d="M100 284h20M100 290h14" stroke="#555" stroke-width="2"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".12"/>
      <path d="M108 176 L108 206 Q120 212 132 206 L132 176Z" fill="#c99d7d" stroke="${INK}" stroke-width="2"/>
      <path d="M86 118 C86 88 102 72 120 72 C140 72 154 88 154 118 C154 148 146 168 134 178 C126 184 114 184 106 178 C94 168 86 148 86 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M140 94 C150 110 150 136 146 152 C142 166 136 174 130 178 C140 160 144 134 140 94Z" fill="#c08c68" opacity=".5"/>
      <!-- глаза, очки, мешки под глазами -->
      <path d="M96 130 Q104 125 112 129" stroke="#1a1416" stroke-width="2.6" fill="none"/><circle cx="104" cy="131" r="3" fill="#2a1f19"/>
      <path d="M128 129 Q136 125 144 130" stroke="#1a1416" stroke-width="2.6" fill="none"/><circle cx="136" cy="131" r="3" fill="#2a1f19"/>
      <path d="M97 138 Q104 141 111 138M129 138 Q136 141 143 138" stroke="#a57b62" stroke-width="1.6" fill="none"/>
      <rect x="91" y="121" width="26" height="20" rx="5" fill="rgba(200,220,255,.12)" stroke="#2a2a2a" stroke-width="2.4"/>
      <rect x="123" y="121" width="26" height="20" rx="5" fill="rgba(200,220,255,.12)" stroke="#2a2a2a" stroke-width="2.4"/>
      <path d="M117 129 L123 129M91 127 L84 125M149 127 L156 125" stroke="#2a2a2a" stroke-width="2.4"/>
      <path d="M94 116 L113 118M127 118 L146 115" stroke="#2a2430" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 134 L118 150 L123 151" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M110 163 Q120 160 130 163" stroke="#8c4a40" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- каре с седой прядью -->
      <path d="M80 160 C70 100 86 64 122 64 C158 64 172 100 160 160 L152 160 C154 126 148 104 140 96 Q120 106 96 98 C90 110 86 130 88 160Z" fill="#1d1b22" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 70 Q90 84 92 104" stroke="#bdbac2" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M128 70 Q146 78 150 100" stroke="#3a3846" stroke-width="2.5" fill="none"/>`);
  }

  /* ---------- Гэнта Мураками, рыботорговец ---------- */
  function murakami() {
    return svg(`
      <path d="M4 300 L16 240 Q36 214 86 208 L120 222 L154 208 Q204 214 224 240 L236 300Z" fill="#f0eee8" stroke="${INK}" stroke-width="3"/>
      <path d="M62 300 L70 232 Q120 250 170 232 L178 300Z" fill="#2e5143" stroke="${INK}" stroke-width="3"/>
      <path d="M70 232 L60 212M170 232 L180 212" stroke="#2e5143" stroke-width="7"/>
      <path d="M84 262 Q120 272 156 262" stroke="#1f382e" stroke-width="2" fill="none"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".12"/>
      <path d="M104 178 L102 210 Q120 218 138 210 L136 178Z" fill="#b98763" stroke="${INK}" stroke-width="2"/>
      <path d="M80 116 C80 82 98 66 120 66 C142 66 160 82 160 116 C160 152 152 172 138 182 C128 190 112 190 102 182 C88 172 80 152 80 116Z" fill="#d6a47c" stroke="${INK}" stroke-width="3"/>
      <path d="M144 88 C156 104 156 140 150 156 C144 170 138 178 132 182 C142 160 148 130 144 88Z" fill="#a7744f" opacity=".55"/>
      <path d="M82 126 Q74 124 76 138 Q78 150 88 150ZM158 126 Q166 124 164 138 Q162 150 152 150Z" fill="#c8946c" stroke="${INK}" stroke-width="2"/>
      <!-- хатимаки -->
      <path d="M78 98 Q120 84 162 98 L162 112 Q120 98 78 112Z" fill="#e9eef2" stroke="${INK}" stroke-width="2.5"/>
      <path d="M86 100 L96 108M104 95 L114 103M124 94 L134 102M142 96 L152 104" stroke="#3d6fa8" stroke-width="3"/>
      <path d="M158 102 Q172 98 176 110 Q166 108 160 110Z" fill="#e9eef2" stroke="${INK}" stroke-width="2"/>
      <path d="M92 122 L112 120M128 120 L148 122" stroke="#1d1a18" stroke-width="6" stroke-linecap="round"/>
      <path d="M96 132 Q104 128 112 132M128 132 Q136 128 144 132" stroke="#1a1416" stroke-width="3" fill="none"/><circle cx="104" cy="133" r="2.6" fill="#1a1416"/><circle cx="136" cy="133" r="2.6" fill="#1a1416"/>
      <path d="M120 136 Q116 152 112 156 Q120 160 128 156" fill="none" stroke="#9a6a48" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M106 170 Q120 166 134 170" stroke="#6e3a2c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#5a463a" opacity=".55">${Array.from({ length: 34 }, (_, i) => `<circle cx="${94 + (i * 37) % 52}" cy="${162 + (i * 13) % 22}" r="1"/>`).join('')}</g>`);
  }

  /* ---------- Дорис Хаяси, хозяйка закусочной ---------- */
  function doris() {
    return svg(`
      <path d="M8 300 L20 242 Q40 216 90 208 L120 224 L150 208 Q200 216 220 242 L232 300Z" fill="#8fd3c0" stroke="${INK}" stroke-width="3"/>
      <path d="M90 208 L120 236 L150 208 L144 200 L120 214 L96 200Z" fill="#fbfbf6" stroke="${INK}" stroke-width="2.5"/>
      <rect x="146" y="246" width="44" height="16" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="168" y="258" font-family="Oswald, sans-serif" font-size="10" text-anchor="middle" fill="#c8432f">ДОРИС</text>
      <path d="M40 264 Q48 284 44 300M196 262 Q190 282 194 300" stroke="#5aa894" stroke-width="2" fill="none"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".12"/>
      <path d="M108 176 L108 204 Q120 210 132 204 L132 176Z" fill="#d7a98a" stroke="${INK}" stroke-width="2"/>
      <path d="M86 118 C86 88 102 74 120 74 C140 74 154 88 154 118 C154 148 146 168 134 178 C126 184 114 184 106 178 C94 168 86 148 86 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M95 131 Q104 124 112 130" stroke="#1a1416" stroke-width="3" fill="none"/><circle cx="104" cy="132" r="3" fill="#2a4a3a"/>
      <path d="M128 130 Q136 124 145 131" stroke="#1a1416" stroke-width="3" fill="none"/><circle cx="136" cy="132" r="3" fill="#2a4a3a"/>
      <path d="M93 126 L90 122M147 126 L150 122" stroke="#1a1416" stroke-width="1.6"/>
      <path d="M94 117 Q104 112 113 117M127 117 Q136 112 146 117" stroke="#7a3a22" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M120 134 L118 150 L123 151" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M109 163 Q115 159 120 162 Q125 159 131 163 Q125 169 120 169 Q115 169 109 163Z" fill="#c5222c" stroke="#7a1218" stroke-width="1.2"/>
      <ellipse cx="98" cy="150" rx="7" ry="4" fill="#ef8f86" opacity=".35"/><ellipse cx="142" cy="150" rx="7" ry="4" fill="#ef8f86" opacity=".35"/>
      <!-- рыжие кудри в узле, карандаш -->
      <path d="M84 132 C74 92 90 66 120 66 C152 66 168 92 156 132 C152 112 146 98 132 92 Q110 100 94 96 C88 108 86 120 84 132Z" fill="#9b4a2c" stroke="${INK}" stroke-width="3"/>
      <g fill="#a9542f" stroke="${INK}" stroke-width="2.5">${[[96, 52, 16], [120, 42, 18], [144, 52, 16], [110, 60, 12], [132, 60, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <path d="M100 48 Q108 40 116 46M128 38 Q136 36 140 44" stroke="#d27a4c" stroke-width="2" fill="none"/>
      <path d="M150 30 L104 70" stroke="#e8c24a" stroke-width="5" stroke-linecap="round"/><path d="M104 70 L99 74" stroke="#333" stroke-width="5"/>
      <path d="M86 108 Q80 120 86 134M154 108 Q160 120 154 134" stroke="#9b4a2c" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  }

  /* ---------- повар Кэн Огава ---------- */
  function ken() {
    return svg(`
      <path d="M8 300 L20 242 Q40 216 90 208 L120 222 L150 208 Q200 216 220 242 L232 300Z" fill="#f4f4f0" stroke="${INK}" stroke-width="3"/>
      <path d="M90 208 L120 222 L150 208 L146 222 L120 234 L94 222Z" fill="#e3e3de" stroke="${INK}" stroke-width="2"/>
      <g fill="#2a2a2a">${[[104, 244], [104, 266], [104, 288], [136, 244], [136, 266], [136, 288]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g>
      <path d="M120 234 L120 300" stroke="#c9c9c2" stroke-width="2"/>
      <path d="M150 250 Q170 262 178 300" stroke="#d8d8d0" stroke-width="2" fill="none"/>
      <path d="M160 252 l14 -6" stroke="#c8432f" stroke-width="3"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".1"/>
      <path d="M108 176 L108 206 Q120 212 132 206 L132 176Z" fill="#d1a280" stroke="${INK}" stroke-width="2"/>
      <path d="M88 118 C88 90 102 76 120 76 C140 76 152 90 152 118 C152 148 144 168 132 178 C126 184 114 184 108 178 C96 168 88 148 88 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <!-- бегающие глаза -->
      <path d="M97 128 Q104 123 111 128 Q104 133 97 128Z" fill="#f6f1ea" stroke="#1a1416" stroke-width="2"/><circle cx="108" cy="128" r="2.8" fill="#2a1f19"/>
      <path d="M129 128 Q136 123 143 128 Q136 133 129 128Z" fill="#f6f1ea" stroke="#1a1416" stroke-width="2"/><circle cx="140" cy="128" r="2.8" fill="#2a1f19"/>
      <path d="M96 116 Q104 112 112 118M128 118 Q136 112 144 116" stroke="#1d1a20" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M120 132 L118 148 L123 149" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M108 156 Q114 152 120 155 Q126 152 132 156" stroke="#2a2020" stroke-width="2.6" fill="none"/>
      <path d="M110 165 Q116 168 121 164 Q126 168 131 165" stroke="#7d3f33" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M150 106 Q156 116 152 122 Q146 118 150 106Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width="1.5"/>
      <path d="M90 136 Q86 146 90 152 Q95 146 90 136Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width="1.5"/>
      <!-- бумажный колпак -->
      <path d="M86 108 Q86 92 96 90 L144 90 Q154 92 154 108Z" fill="#26231f" stroke="${INK}" stroke-width="2"/>
      <path d="M84 104 L156 104 L152 72 Q146 56 120 56 Q94 56 88 72Z" fill="#fbfbf8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 66 L102 102M120 58 L120 102M140 66 L138 102" stroke="#d6d6d0" stroke-width="2"/>
      <path d="M84 104 L156 104" stroke="${INK}" stroke-width="3"/>`);
  }

  /* ---------- сторож Мамору Тэрада ---------- */
  function terada() {
    return svg(`
      <path d="M4 300 L16 240 Q36 214 86 206 L120 220 L154 206 Q204 214 224 240 L236 300Z" fill="#26324a" stroke="${INK}" stroke-width="3"/>
      <path d="M34 300 L44 232 L86 210 L104 300ZM206 300 L196 232 L154 210 L136 300Z" fill="#d7ef3c" stroke="${INK}" stroke-width="2.5"/>
      <path d="M40 262 L98 262M200 262 L142 262" stroke="#e6e9ee" stroke-width="7"/><path d="M40 262 L98 262M200 262 L142 262" stroke="#a8acb3" stroke-width="1"/>
      <rect y="200" width="240" height="100" fill="url(#g-ht)" opacity=".12"/>
      <path d="M104 176 L104 208 Q120 216 136 208 L136 176Z" fill="#c4946d" stroke="${INK}" stroke-width="2"/>
      <path d="M80 122 C80 90 98 76 120 76 C142 76 160 90 160 122 C160 154 150 172 136 182 C128 188 112 188 104 182 C90 172 80 154 80 122Z" fill="#dcae86" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="98" cy="152" rx="9" ry="6" fill="#e8907e" opacity=".35"/><ellipse cx="142" cy="152" rx="9" ry="6" fill="#e8907e" opacity=".35"/>
      <path d="M96 132 Q104 127 112 132M128 132 Q136 127 144 132" stroke="#1a1416" stroke-width="3" fill="none"/><circle cx="104" cy="134" r="2.6" fill="#1a1416"/><circle cx="136" cy="134" r="2.6" fill="#1a1416"/>
      <path d="M94 122 L112 124M128 124 L146 122" stroke="#5c5c5c" stroke-width="4" stroke-linecap="round"/>
      <path d="M120 136 Q116 150 114 154 Q120 157 126 154" fill="none" stroke="#9a6a48" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M100 162 Q110 156 120 160 Q130 156 140 162 Q130 168 120 165 Q110 168 100 162Z" fill="#9b9b9b" stroke="#555" stroke-width="1.5"/>
      <path d="M112 172 Q120 175 128 172" stroke="#7d3f33" stroke-width="2.2" fill="none"/>
      <!-- фуражка -->
      <path d="M76 108 Q78 72 120 70 Q162 72 164 108Z" fill="#1f2a40" stroke="${INK}" stroke-width="3"/>
      <path d="M72 108 L168 108 L176 120 Q120 112 64 120Z" fill="#121a2a" stroke="${INK}" stroke-width="2.5"/>
      <path d="M110 84 L120 78 L130 84 L128 96 L112 96Z" fill="#d9b44a" stroke="${INK}" stroke-width="1.5"/>`);
  }

  /* ---------- Сио-юрей (Сайо): дух солевары ---------- */
  function sayo() {
    const bones = Array.from({ length: 9 }, (_, i) => {
      const a = -2.6 + i * 0.65, r = 112, x = 120 + Math.cos(a) * r, y = 150 + Math.sin(a) * r * 0.9, rot = a * 57 + 90;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="M0 -16 L2 0 L0 16 L-2 0Z" fill="#f4efe0" stroke="#7b7262" stroke-width="1"/><path d="M-3 -4 L3 -6M-3 4 L3 2" stroke="#7b7262" stroke-width="1"/></g>`;
    }).join('');
    return svg(`
      <rect width="240" height="300" fill="url(#g-ghostbg)"/>
      ${bones}
      <!-- белое кимоно мёртвых: правая пола поверх левой -->
      <path d="M10 300 Q20 236 74 212 L120 232 L166 212 Q220 236 230 300Z" fill="#e8f1f1" opacity=".88" stroke="#9fb9bd" stroke-width="2.5"/>
      <path d="M74 212 L136 300 L150 300 L94 214Z" fill="#c8dadb" stroke="#9fb9bd" stroke-width="2"/>
      <path d="M166 212 L104 300" stroke="#9fb9bd" stroke-width="2.5"/>
      <g fill="#ffffff" opacity=".9">${Array.from({ length: 40 }, (_, i) => `<rect x="${20 + (i * 53) % 200}" y="${220 + (i * 29) % 78}" width="${2 + i % 3}" height="${2 + (i + 1) % 3}" transform="rotate(${i * 17} ${20 + (i * 53) % 200} ${220 + (i * 29) % 78})"/>`).join('')}</g>
      <!-- лицо: соль, трещины -->
      <path d="M92 110 C92 84 104 72 120 72 C138 72 148 84 148 110 C148 142 140 166 128 178 C124 182 116 182 112 178 C100 166 92 142 92 110Z" fill="#f2f7f6" stroke="#8fa9ad" stroke-width="2.5"/>
      <path d="M100 150 L108 142 L104 132M136 156 L130 146 L134 136" stroke="#b8cdd0" stroke-width="1.2" fill="none"/>
      <path d="M126 124 Q134 119 141 124 Q134 128 126 124Z" fill="#0b1416"/><circle cx="134" cy="124" r="1.6" fill="#bff7ff"/>
      <path d="M114 162 Q120 158 126 163" stroke="#6f8d92" stroke-width="2" fill="none"/>
      <!-- мокрые волосы, закрывают половину лица -->
      <path d="M86 168 C70 120 80 66 120 62 C160 66 168 120 154 168 L150 248 L140 170 C144 130 140 100 128 92 C116 104 112 140 114 180 L104 270 L100 176 C96 150 98 120 104 100 C94 112 90 140 92 170 L80 250Z" fill="#0d1113" stroke="#000" stroke-width="2"/>
      <path d="M118 66 Q108 90 110 130M134 70 Q146 96 144 140" stroke="#2c3a40" stroke-width="2" fill="none"/>
      <!-- костяные пальцы -->
      <g stroke="#7b7262" stroke-width="1.4" fill="#f4efe0">
        <path d="M40 300 L52 262 L46 236 L52 234 L60 262 L56 300Z"/><path d="M62 300 L66 258 L66 228 L72 228 L74 258 L72 300Z"/>
        <path d="M180 300 L176 258 L180 230 L186 232 L184 260 L190 300Z"/><path d="M196 300 L192 262 L200 238 L206 240 L200 264 L206 300Z"/>
      </g>`);
  }

  /* ---------- Капитан Зенит, герой Ассоциации ---------- */
  function zenith() {
    return svg(`
      <path d="M0 300 L6 222 Q20 196 60 200 L0 150Z" fill="#1b3a8a" opacity=".9"/><path d="M240 300 L234 222 Q220 196 180 200 L240 150Z" fill="#16307a"/>
      <path d="M2 300 L16 234 Q36 206 86 200 L120 214 L154 200 Q204 206 224 234 L238 300Z" fill="#efe9d8" stroke="${INK}" stroke-width="3"/>
      <path d="M2 300 L16 234 Q30 214 56 206 L52 300Z" fill="#c9b98a" opacity=".6"/>
      <path d="M86 200 L120 214 L154 200 L150 186 L120 196 L90 186Z" fill="#d8a632" stroke="${INK}" stroke-width="2.5"/>
      <g transform="translate(120 256)"><circle r="20" fill="#d8a632" stroke="${INK}" stroke-width="2.5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -24 L5 -34 L-5 -34Z" fill="#d8a632" stroke="${INK}" stroke-width="1.5" transform="rotate(${i * 45})"/>`).join('')}<circle r="9" fill="#fff6d6"/></g>
      <rect y="196" width="240" height="104" fill="url(#g-ht)" opacity=".1"/>
      <path d="M106 170 L104 200 Q120 208 136 200 L134 170Z" fill="#d8a582" stroke="${INK}" stroke-width="2"/>
      <path d="M84 114 C84 80 100 66 120 66 C142 66 156 80 156 114 C156 150 150 170 138 180 C128 186 112 186 102 180 C90 170 84 150 84 114Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M90 162 Q100 184 120 186 Q140 184 150 162 L150 176 Q140 192 120 192 Q100 192 90 176Z" fill="#c99b78" opacity=".6"/>
      <path d="M88 116 L152 116 L148 136 Q120 142 92 136Z" fill="#ffd21f" opacity=".85" stroke="${INK}" stroke-width="2.5"/>
      <path d="M96 122 L120 124" stroke="#fff" stroke-width="3" opacity=".8"/>
      <path d="M104 160 Q120 172 136 160 Q120 166 104 160Z" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <path d="M118 140 L116 152 L122 153" fill="none" stroke="#a87455" stroke-width="2"/>
      <path d="M80 112 C74 72 96 50 128 54 C152 56 166 76 160 110 Q150 84 130 80 Q150 70 120 66 Q100 76 86 92Z" fill="#f2cd52" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 62 Q124 50 150 66" stroke="#fff1a8" stroke-width="3" fill="none"/>`);
  }

  /* ---------- простые портреты прохожих ---------- */
  function miura() {
    return svg(`
      <path d="M8 300 L20 240 Q40 214 88 206 L120 222 L152 206 Q200 214 220 240 L232 300Z" fill="#203a6b" stroke="${INK}" stroke-width="3"/>
      <path d="M100 206 L120 240 L140 206Z" fill="#e8ecf2" stroke="${INK}" stroke-width="2"/><path d="M116 214 L124 214 L122 246 L118 246Z" fill="#111"/>
      <rect x="150" y="232" width="20" height="24" rx="3" fill="#d9b44a" stroke="${INK}" stroke-width="2"/>
      <path d="M108 178 L108 206 Q120 212 132 206 L132 178Z" fill="#d1a280" stroke="${INK}" stroke-width="2"/>
      <path d="M88 120 C88 92 102 80 120 80 C140 80 152 92 152 120 C152 150 144 168 132 178 C126 184 114 184 108 178 C96 168 88 150 88 120Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M97 132 Q104 128 111 132M129 132 Q136 128 143 132" stroke="#1a1416" stroke-width="3" fill="none"/><circle cx="104" cy="134" r="2.6" fill="#1a1416"/><circle cx="136" cy="134" r="2.6" fill="#1a1416"/>
      <path d="M118 138 L117 150 L122 151" fill="none" stroke="#a87455" stroke-width="2"/><path d="M110 164 Q120 168 130 164" stroke="#7d3f33" stroke-width="2.4" fill="none"/>
      <path d="M80 108 Q82 74 120 72 Q158 74 160 108Z" fill="#1b2f57" stroke="${INK}" stroke-width="3"/><path d="M76 108 L164 108 L170 118 Q120 112 70 118Z" fill="#0f1a33" stroke="${INK}" stroke-width="2.5"/>
      <path d="M110 84 L120 78 L130 84 L128 96 L112 96Z" fill="#d9b44a" stroke="${INK}" stroke-width="1.5"/>`);
  }
  function sato() {
    return svg(`
      <path d="M8 300 L22 244 Q42 218 90 210 L120 222 L150 210 Q198 218 218 244 L232 300Z" fill="#7a5a7d" stroke="${INK}" stroke-width="3"/>
      <path d="M90 210 L120 250 L150 210" fill="none" stroke="#5d4060" stroke-width="3"/><g fill="#e8d9b0">${[236, 258, 280].map(y => `<circle cx="120" cy="${y}" r="3"/>`).join('')}</g>
      <path d="M108 180 L108 208 Q120 214 132 208 L132 180Z" fill="#cfa384" stroke="${INK}" stroke-width="2"/>
      <path d="M88 122 C88 94 102 82 120 82 C140 82 152 94 152 122 C152 152 144 170 132 180 C126 186 114 186 108 180 C96 170 88 152 88 122Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M96 134 Q104 130 112 134M128 134 Q136 130 144 134" stroke="#1a1416" stroke-width="2.6" fill="none"/>
      <path d="M92 140 Q98 144 104 142M136 142 Q142 144 148 140M100 158 Q104 162 108 160M132 160 Q136 162 140 158" stroke="#a87a60" stroke-width="1.4" fill="none"/>
      <path d="M118 140 L117 152 L122 153" fill="none" stroke="#a87455" stroke-width="2"/><path d="M110 166 Q120 172 130 166" stroke="#7d3f33" stroke-width="2.4" fill="none"/>
      <path d="M86 132 C80 96 94 76 120 76 C146 76 160 96 154 132 Q148 104 120 98 Q92 104 86 132Z" fill="#d9d6d2" stroke="${INK}" stroke-width="3"/>
      <circle cx="120" cy="66" r="16" fill="#cfcbc6" stroke="${INK}" stroke-width="3"/><path d="M104 66 Q120 60 136 66" stroke="#9c3a3a" stroke-width="3" fill="none"/>`);
  }
  function kids() {
    const kid = (x, hair, shirt, s) => `<g transform="translate(${x} ${300 - 300 * s}) scale(${s})">
      <path d="M10 300 L20 250 Q36 226 70 222 L90 230 L110 222 Q144 226 160 250 L170 300Z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
      <path d="M48 140 C48 114 64 100 90 100 C116 100 132 114 132 140 C132 172 118 196 90 196 C62 196 48 172 48 140Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <circle cx="74" cy="146" r="4" fill="#1a1416"/><circle cx="106" cy="146" r="4" fill="#1a1416"/><circle cx="73" cy="144" r="1.4" fill="#fff"/><circle cx="105" cy="144" r="1.4" fill="#fff"/>
      <path d="M80 170 Q90 180 100 170" stroke="#7d3f33" stroke-width="3" fill="none"/>
      <path d="M44 140 C40 104 62 90 90 90 C120 90 140 104 136 140 Q124 116 90 114 Q60 116 44 140Z" fill="${hair}" stroke="${INK}" stroke-width="3"/></g>`;
    return svg(kid(0, '#2b1d18', '#3d7fc4', 0.75) + kid(100, '#151318', '#e2b23a', 0.82));
  }

  window.Art = window.Art || {};
  Object.assign(window.Art, { svg, INK, spectreHead, spectre, san, oda, murakami, doris, ken, terada, sayo, zenith, miura, sato, kids });
})();

/* зерно плёнки для всех картинок */
(function () {
  const gr = document.getElementById('g-grain');
  if (!gr || gr.childNodes.length) return;
  let k = 5, s = '';
  const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
  for (let i = 0; i < 150; i++) s += `<rect x="${(r() * 80).toFixed(1)}" y="${(r() * 80).toFixed(1)}" width="1.3" height="1.3" fill="${r() < 0.5 ? '#fff' : '#000'}"/>`;
  gr.innerHTML = s;
})();
