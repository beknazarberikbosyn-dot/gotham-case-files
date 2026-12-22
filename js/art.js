/* Векторная графика: портреты героев. Градиенты и узоры (g-*) лежат в <defs> в index.html.
   Все персонажи — оригинальные. Портрет: viewBox 0 0 240 300, свет слева сверху. */
(function () {
  const svg = (inner, vb, cls) => `<svg viewBox="${vb || '0 0 240 300'}" xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
  const INK = '#0e0f18';

  /* ---------- Великий Спектр: тренч, фетровая шляпа, маска окамэ ---------- */
  function spectreBody() {
    return `
      <path d="M1 304Q6 280 5 276L11 263Q11 237 27 226Q42 216 78 202L120 214L162 202Q207 213 222 234L227 251L226 262L234 274L239 304Z" fill="url(#g-coat)" stroke="${INK}" stroke-width="3"/>
      <path d="M7 278L14 251Q13 228 74 205L42 224L26 237L34 232L17 254Z" fill="#ffe0aa"/>
      <path d="M15 300L35 254L32 280L47 246L42 279L73 293L41 288L40 300ZM165 209Q225 223 224 255L207 242L218 266L204 254L233 292L211 281L221 301H160L183 271L168 276L191 251Z" fill="#493b44" opacity=".72"/>
      <path d="M29 300Q44 261 38 241M201 300Q189 270 202 236" stroke="#40343a" stroke-width="1.4" fill="none"/>
      <!-- погоны -->
      <path d="M24 232 L70 212 L74 222 L30 244Z" fill="#9c8d70" stroke="${INK}" stroke-width="2"/><circle cx="66" cy="219" r="3" fill="#2b2620"/>
      <path d="M216 232 L170 212 L166 222 L210 244Z" fill="#8a7c61" stroke="${INK}" stroke-width="2"/><circle cx="174" cy="219" r="3" fill="#2b2620"/>
      <!-- рубашка и галстук -->
      <path d="M98 204 L120 270 L142 204 L132 196 L108 196Z" fill="#e9e4da" stroke="${INK}" stroke-width="2"/>
      <path d="M108 196 L120 214 L132 196" fill="none" stroke="#b8b0a2" stroke-width="2"/>
      <path d="M114 212 L126 212 L130 262 L120 276 L110 262Z" fill="#2a2d3f" stroke="${INK}" stroke-width="2"/>
      <path d="M114 212 L126 212 L124 222 L116 222Z" fill="#3a3e55"/>
      <!-- лацканы -->
      <path d="M55 167Q96 188 102 209L123 302H92Q82 273 52 243L76 230Z" fill="url(#g-coat)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M184 162Q141 186 136 206L111 303H144Q157 266 184 239L162 229Z" fill="#998465" stroke="${INK}" stroke-width="2.6"/>
      <path d="M59 172Q92 191 98 205L110 256Q85 193 59 172M56 244L79 231L68 242L88 277ZM140 208L179 169L153 188Z" fill="#ffe0af"/>
      <path d="M57 170L91 193L110 244L83 211L90 237L72 235L78 231ZM181 168L162 229L143 237L148 210L125 265L137 205Z" fill="#4e3840" opacity=".65"/>
      <path d="M67 248Q96 288 96 301M139 300Q158 260 177 241L159 232" fill="none" stroke="#e5c694" stroke-dasharray="2 2"/>
      <!-- пуговицы и складки -->
      <circle cx="98" cy="282" r="4" fill="#3a3128" stroke="${INK}" stroke-width="1.5"/><circle cx="148" cy="282" r="4" fill="#3a3128" stroke="${INK}" stroke-width="1.5"/>
      <path d="M40 262 Q46 282 42 300M196 258 Q190 280 196 300M172 250 Q180 262 176 280" stroke="#5b513f" stroke-width="2" fill="none" opacity=".6"/>
`;
  }
  function spectreHead() {
    return `
      <!-- свои седые волосы по бокам -->
      <path d="M76 112Q57 134 70 168L69 152L80 176L164 171L173 151L171 168Q185 131 162 106Z" fill="#aca8b4" stroke="${INK}" stroke-width="2"/>
      <path d="M68 121Q63 137 69 146L69 130L75 122M172 121Q179 136 173 146L171 132Z" fill="#fff6da"/>
      <path d="M64 138L74 136M166 136L178 140" stroke="#b5302a" stroke-width="3"/>
      <!-- маска окамэ -->
      <path d="M120 90Q170 88 166 135C177 164 163 187 141 193Q121 206 99 194C75 188 63 163 74 136Q70 89 120 90Z" fill="url(#g-mask)" stroke="${INK}" stroke-width="3"/>
      <path d="M149 111Q173 154 144 181L152 176Q142 191 119 199Q155 193 164 169Q172 149 163 131L160 108Z" fill="#95869b" opacity=".57"/>
      <path d="M76 148Q70 173 99 190Q80 177 76 148M83 149Q89 144 101 149Q87 148 82 155Z" fill="white"/>
      <path d="M117 139Q118 156 110 157Q107 165 121 165Q136 164 129 156L124 146L125 158Q114 165 117 139" fill="#bba29c"/>
      <path d="M112 160q2-3 5 1m6 0q3-4 5-1M104 176Q120 190 137 174" fill="none" stroke="#977272" stroke-width="1.2"/>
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
      <path d="M75 104Q115 86 164 106L166 144Q137 118 75 130Z" fill="#30253f" opacity=".39"/>
      <!-- шляпа -->
      <path d="M64 104L73 54Q77 31 95 34L117 39Q123 41 144 34C163 30 169 43 171 61L176 104Z" fill="url(#g-hat)" stroke="${INK}" stroke-width="3"/>
      <path d="M75 70Q80 34 97 38L120 43L105 45Q85 37 75 70M139 40Q158 30 165 52Q156 39 139 40" fill="#d4bd9d"/>
      <path d="M79 56Q94 39 117 66Q96 57 80 74ZM125 63Q152 33 164 57L154 53L163 80Q154 48 125 63" fill="#211e2b" opacity=".78"/>
      <path d="M69 75Q111 70 173 79L176 98L66 96Z" fill="#1b1925" stroke="${INK}" stroke-width="2"/>
      <path d="M141 78L154 84L168 80L166 94L154 88L141 92Z" fill="#443541"/>
      <path d="M18 106C62 92 68 80 124 87C166 91 197 108 222 102Q212 127 147 113C90 101 52 127 18 106Z" fill="#211d2a" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M23 106Q104 67 190 105Q129 95 86 105L101 100Z" fill="url(#g-hat)"/>
      <path d="M22 106Q84 76 136 90Q91 84 57 101L67 96Z" fill="#f8d5a3"/>
      <path d="M124 109Q197 126 218 106" fill="none" stroke="#807489" stroke-width="1.5"/>`;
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
    return svg(`<g${o.tilt ? ' transform="rotate(-5 120 190)"' : ''}><g class="pf-body">${spectreBody()}</g><g class="pf-head">${spectreHead()}</g></g>`);
  }

  /* ---------- Сан: шестнадцать лет, взлохмаченный, в красной куртке ---------- */
  // Веко и радужка движутся независимо. Срез радужки следует за формой глаза.
  let eyeId = 0;
  function inkEye(x, y, w, top, bot, iris, look = 0, lid = 2.6) {
    const id = 'iris-' + ++eyeId, r = Math.min(w * .49, top * .54 + 2);
    const upper = `M${-w} -1 Q-2 ${-top * 1.85} ${w} 1`;
    const shape = upper + ` Q2 ${bot * 1.7} ${-w} -1Z`;
    return `<g transform="translate(${x} ${y}) scale(${x < 120 ? 1 : -1} 1)" data-feature="eye">
      <path d="M${-w} -3 Q-3 ${-top * 2 - 3} ${w} -1 Q-3 ${-top * 2 - 1} ${-w} -3" fill="#874843"/>
      <g data-blink="">
        <clipPath id="${id}"><path d="${shape}"/></clipPath>
        <path d="${shape}" fill="#fff6ec" stroke="#793d3c" stroke-width=".75"/>
        <g clip-path="url(#${id})"><g transform="scale(${x < 120 ? 1 : -1} 1) translate(${look} 0)">
          <g data-gaze=""><circle r="${r}" fill="${iris}" stroke="#14101d"/>
            <path d="M${-r*.84} 0 q${r*.84} ${r} ${r*1.68} 0 a${r*.84} ${r*.85} 0 0 1 ${-r*1.68} 0" fill="#ffbf65" opacity=".83"/>
            <ellipse rx="${r*.42}" ry="${r*.68}" fill="#110f1b"/>
            <circle cx="-1.65" cy="-1.3" r="1.18" fill="white"/><circle cx="2" cy="1.4" r=".54" fill="#fff6cd"/>
          </g></g>
          <path d="${upper} Q0 ${-top*.42} ${-w} -1" fill="#332142" opacity=".32"/>
        </g>
        <path d="M${-w-2.7} -3 Q${-w} -2 ${-w+1} -2 Q-2 ${-top*1.85-lid} ${w+1} 1 Q-2 ${-top*1.85+1} ${-w+1} .4Z" fill="#1c1320"/>
      </g></g>`;
  }

  function sanHead(mood) {
    const wide = mood === 'surprised', smile = mood === 'smile';
    const eyes = smile ? '<path d="M92 132q10-11 21-1M127 131q11-10 21 1" fill="none" stroke="#211525" stroke-width="2.6"/>' :
      [102, 138].map(x => inkEye(x, 130, 11, wide ? 7 : 4.3, wide ? 7 : 4.8, '#733d2d')).join('');
    return `<path d="M84 122C65 111 75 151 87 148L153 148C167 149 173 111 155 123" fill="#d18470" stroke="#261924" stroke-width="2"/>
      <path d="M78 128q2-5 7 7l-4 4M162 128q-2-5-7 7l4 4" fill="none" stroke="#884340" stroke-width="1.6"/>
      <path d="M82 109C82 51 158 54 158 109L155 145Q154 155 149 160Q126 185 120 185Q113 185 91 160Q86 154 85 144Z" fill="url(#g-skin)" stroke="#231624" stroke-width="2.3"/>
      <path d="M84 99L155 90L154 146Q153 156 144 164L124 182Q148 155 146 144L150 135L144 112L133 120L134 106Q126 116 111 122L117 109L99 117L98 108L86 138Z" fill="#ac5651" opacity=".44"/>
      <path d="M86 143Q87 157 105 171L91 155Z" fill="#fff1ce"/>
      ${eyes}
      <path d="${wide ? 'M89 117Q100 108 113 113Q100 111 89 117M127 112Q144 107 152 116Q139 111 127 112' : 'M88 116Q93 113 114 121L112 123Q96 116 88 116M126 121Q146 112 153 116Q144 116 128 123Z'}" fill="#301e29" stroke="#301e29" stroke-width=".85"/>
      <path d="M119 139l-3 11 6 2-3-3Z M113 169q7 5 13-1q-7 2-13 1" fill="#b56854"/>
      <path d="M116 149l-1 1 3 1M92 139l4 1M142 140l5-2" stroke="#844338" fill="none"/>
      ${wide ? '<ellipse cx="120" cy="164" rx="4" ry="5" fill="#612837"/>' : `<path d="${smile ? 'M109 161Q120 170 132 159' : 'M110 164Q118 161 124 163L130 164'}" stroke="#632f32" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
      <g transform="rotate(-19 141 151)"><rect x="132" y="147" width="18" height="8" rx="2" fill="#fce2af" stroke="#aa7153"/><path d="M138 148v6m6-6v6M135 150v2m12-2v2" stroke="#b78865" stroke-dasharray="1 1"/></g>
      <!-- Общий силуэт, затем группы прядей и отражение неба -->
      <g stroke-linejoin="round">
      <path d="M86 136Q82 130 81 118L74 123Q77 116 75 104L66 109Q75 96 74 85L66 89Q74 76 89 68Q80 68 76 58Q88 63 100 56Q111 49 124 53Q134 42 152 46Q138 47 135 57Q159 59 166 77L175 74Q173 81 166 85Q175 94 174 111L167 105Q169 120 161 128L161 118L154 138Q155 117 149 104Q147 111 137 117Q141 108 137 94Q130 110 110 119Q117 110 119 98Q108 110 94 114L100 102Q89 112 86 136Z" fill="url(#g-hair)" stroke="#0b0b17" stroke-width="2.4"/>
      <path d="M72 90Q92 58 116 61Q97 66 88 82L108 69L101 81Q114 68 130 66Q111 75 106 92L117 82L99 104L104 88L84 105L91 87ZM134 65Q158 70 164 97L152 87L155 102Q145 74 134 65" fill="#38394f"/>
      <path d="M73 85Q93 57 111 57L96 63L102 63Q88 68 73 85M114 60Q129 46 144 47Q133 49 129 55L133 55ZM164 79L171 77L164 83" fill="#8ba6cc"/>
      <path d="M88 86l10-8-5 7 9-5-6 7 2-4-6 5 1-4ZM108 82l9-7-3 5 10-4-12 8 2-4ZM146 78l9 6-3-5 7 10-5-4 1 4Z" fill="#646280"/>
      <path d="M79 120Q78 96 92 77M91 114Q103 87 115 82M102 116Q124 102 131 78Q130 103 119 113M143 116Q151 101 143 85M161 114Q164 90 155 81" fill="none" stroke="#151220" stroke-width="1.2"/>
      </g>`;
  }

  function san(o = {}) {
    const phones = [1,-1].map(d => `<g transform="translate(120 0) scale(${d} 1)">
      <path d="M-56 199Q-49 178-34 182L-20 191L-30 218Q-46 223-56 199Z" fill="#323447" stroke="#111021" stroke-width="2"/>
      <g transform="translate(-34 204) rotate(-23)">
        <rect x="-14" y="-20" width="29" height="40" rx="12" fill="#101120" stroke="#100d17" stroke-width="2"/>
        <rect x="-13" y="-19" width="21" height="36" rx="10" fill="#36394b"/>
        <ellipse cx="-3" rx="8" ry="13" fill="#171927" stroke="#45c9be" stroke-width="1.8"/>
        <path d="M-10-13Q-5-21 2-16M-8 3Q-7 10-3 10" fill="none" stroke="#b1e8ed" stroke-width="1.4"/>
      </g></g>`).join('');
    return svg(`<g class="pf-body">
      <path d="M2 305L8 269Q5 262 13 255Q12 237 32 226L65 209Q43 181 81 181Q122 171 166 183Q196 190 174 213L210 227Q227 235 227 259L233 270L232 276L239 305Z" fill="url(#g-jacket)" stroke="${INK}" stroke-width="3"/>
      <path d="M54 218Q28 234 32 259L24 251L33 284L17 263L13 279L10 268Q17 230 54 218M65 207Q46 180 94 184L74 190L85 194L64 194Z" fill="#ff9875"/>
      <path d="M42 300Q49 269 38 241L50 259L46 240L59 266L51 260L56 287L89 297L52 294ZM178 215Q219 231 220 252L205 242L213 264L203 256L231 295L213 281L224 300H182L197 283L190 285L198 244Z M64 208Q95 243 112 286L73 243L83 245L51 221Z" fill="#721e31"/>
      <path d="M78 186Q118 170 166 190L174 208Q138 236 120 276Q98 228 63 207Z" fill="#431d31" stroke="#201322" stroke-width="2"/>
      <path d="M104 161Q108 196 89 199Q120 242 151 198Q134 198 136 161" fill="#cf8666" stroke="#2b1623" stroke-width="2"/>
      <path d="M105 171L136 170L136 192L121 205L104 190Z" fill="#844342"/>
      <path d="M91 204Q118 228 149 204L120 273Z" fill="#244352"/>
      <path d="M81 210Q121 259 159 210" fill="none" stroke="#131427" stroke-width="8"/>
      <path d="M61 204Q99 222 119 270Q142 220 179 205L167 229L144 245L155 241Q132 258 121 285Q105 249 69 228Z" fill="#d33637" stroke="#60162a" stroke-width="2"/>
      <path d="M68 218Q106 243 119 274V304M172 217Q139 238 123 274V304" fill="none" stroke="#ffd0a0" stroke-width="1.6" stroke-dasharray="2 1"/>
      <path d="M117 271h8l-2 13h-5Z" fill="#d6d1c7" stroke="#391c2c"/>
      <circle cx="171" cy="263" r="13" fill="#f7dfbe" stroke="#4d1927" stroke-width="2"/><path d="M164 263l7-8 7 8-7 7Z" fill="#b32a31"/>
      ${phones}</g><g class="pf-head">${sanHead(o.mood)}</g>`);
  }

  /* ---------- инспектор Кэйко Ода ---------- */
  // Свет по плечевому шву, заломы под рукой и тень от подбородка.
  function tailoring(width = 26) {
    return `<g data-feature="cloth">
      <path d="M25 244Q45 222 77 216L52 227L61 226L35 238L19 271Z M40 247Q50 267 39 292L43 266Z" fill="#ffedce" opacity=".31"/>
      <path d="M20 300L39 260L34 282L58 271L42 285L68 300ZM217 300L200 269L214 278L196 242L199 260L171 286L192 277L181 300Z" fill="#17122e" opacity=".32"/>
      <path d="M33 300Q48 259 37 240M204 300Q193 261 202 243" fill="none" stroke="#160f2b" stroke-width="1.45" opacity=".58"/>
      <path d="M${120-width/2} 178h${width}v16L119 201L${120-width/2} 191Z" fill="#5a2432" opacity=".43"/>
    </g>`;
  }

  function oda() {
    return svg(`
      <path d="M8 300 L20 240 Q40 214 88 206 L120 226 L152 206 Q200 214 220 240 L232 300Z" fill="#252c44" stroke="${INK}" stroke-width="3"/>
      <path d="M98 208 L120 262 L142 208 L132 200 L108 200Z" fill="#eef0f2" stroke="${INK}" stroke-width="2"/>
      <path d="M88 206 L104 300M152 206 L136 300" stroke="#121729" stroke-width="3"/>
      <path d="M98 214 Q110 250 108 300M142 214 Q130 250 132 300" stroke="#c9302c" stroke-width="3" fill="none"/>
      <rect x="96" y="262" width="28" height="36" rx="3" fill="#e9e2cf" stroke="${INK}" stroke-width="2"/><rect x="100" y="266" width="20" height="12" fill="#3b4f7a"/><path d="M100 284h20M100 290h14" stroke="#555" stroke-width="2"/>

      <path d="M108 176 L108 206 Q120 212 132 206 L132 176Z" fill="#c99d7d" stroke="${INK}" stroke-width="2"/>
      ${tailoring(24)}
      <path d="M86 118 C86 88 102 72 120 72 C140 72 154 88 154 118 C154 148 146 168 134 178 C126 184 114 184 106 178 C94 168 86 148 86 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <path d="M140 94 C150 110 150 136 146 152 C142 166 136 174 130 178 C140 160 144 134 140 94Z" fill="#c08c68" opacity=".5"/>
      <!-- глаза, очки, мешки под глазами -->
      ${inkEye(104,131,9,4,4,'#58382c')}${inkEye(136,131,9,4,4,'#58382c')}
      <path d="M97 138 Q104 141 111 138M129 138 Q136 141 143 138" stroke="#a57b62" stroke-width="1.6" fill="none"/>
      <rect x="91" y="121" width="26" height="20" rx="5" fill="rgba(200,220,255,.12)" stroke="#2a2a2a" stroke-width="2.4"/>
      <rect x="123" y="121" width="26" height="20" rx="5" fill="rgba(200,220,255,.12)" stroke="#2a2a2a" stroke-width="2.4"/>
      <path d="M117 129 L123 129M91 127 L84 125M149 127 L156 125" stroke="#2a2a2a" stroke-width="2.4"/>
      <path d="M94 116 L113 118M127 118 L146 115" stroke="#2a2430" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 134 L118 150 L123 151" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M110 163 Q120 160 130 163" stroke="#8c4a40" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- каре с седой прядью -->
      <path d="M82 165Q69 146 77 100C83 50 152 49 162 98Q170 137 159 166L159 154L151 170Q157 117 139 92Q130 109 97 106Q87 124 88 165L82 154Z" fill="url(#g-hair)" stroke="${INK}" stroke-width="2"/>
      <path d="M100 70Q87 84 87 119Q92 92 104 76L96 94Q112 90 124 70Q104 77 100 70" fill="#aba4b4"/>
      <path d="M101 102Q131 99 137 77Q123 97 101 102M143 81Q157 95 161 132L160 107Q155 89 143 81" fill="#544f69"/>
      <path d="M80 151Q76 96 99 70M91 114Q102 90 112 81M143 91Q161 123 155 155" fill="none" stroke="#10101d"/>
      <path d="M94 131L101 123H105L95 135ZM125 131L132 123H136L125 135Z" fill="white" opacity=".42"/>`);
  }

  /* ---------- Гэнта Мураками, рыботорговец ---------- */
  function murakami() {
    return svg(`
      <path d="M4 300 L16 240 Q36 214 86 208 L120 222 L154 208 Q204 214 224 240 L236 300Z" fill="#f0eee8" stroke="${INK}" stroke-width="3"/>
      <path d="M62 300 L70 232 Q120 250 170 232 L178 300Z" fill="#2e5143" stroke="${INK}" stroke-width="3"/>
      <path d="M70 232 L60 212M170 232 L180 212" stroke="#2e5143" stroke-width="7"/>
      <path d="M84 262 Q120 272 156 262" stroke="#1f382e" stroke-width="2" fill="none"/>

      <path d="M104 178 L102 210 Q120 218 138 210 L136 178Z" fill="#b98763" stroke="${INK}" stroke-width="2"/>
      ${tailoring(32)}
      <path d="M80 116 C80 82 98 66 120 66 C142 66 160 82 160 116 C160 152 152 172 138 182 C128 190 112 190 102 182 C88 172 80 152 80 116Z" fill="#d6a47c" stroke="${INK}" stroke-width="3"/>
      <path d="M144 88 C156 104 156 140 150 156 C144 170 138 178 132 182 C142 160 148 130 144 88Z" fill="#a7744f" opacity=".55"/>
      <path d="M82 126 Q74 124 76 138 Q78 150 88 150ZM158 126 Q166 124 164 138 Q162 150 152 150Z" fill="#c8946c" stroke="${INK}" stroke-width="2"/>
      <!-- хатимаки -->
      <path d="M78 98 Q120 84 162 98 L162 112 Q120 98 78 112Z" fill="#e9eef2" stroke="${INK}" stroke-width="2.5"/>
      <path d="M86 100 L96 108M104 95 L114 103M124 94 L134 102M142 96 L152 104" stroke="#3d6fa8" stroke-width="3"/>
      <path d="M158 102 Q172 98 176 110 Q166 108 160 110Z" fill="#e9eef2" stroke="${INK}" stroke-width="2"/>
      <path d="M92 122 L112 120M128 120 L148 122" stroke="#1d1a18" stroke-width="6" stroke-linecap="round"/>
      ${[104, 136].map(x => inkEye(x, 133, 9, 3.6, 3.2, '#613825')).join('')}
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

      <path d="M108 176 L108 204 Q120 210 132 204 L132 176Z" fill="#d7a98a" stroke="${INK}" stroke-width="2"/>
      ${tailoring(24)}
      <path d="M86 118 C86 88 102 74 120 74 C140 74 154 88 154 118 C154 148 146 168 134 178 C126 184 114 184 106 178 C94 168 86 148 86 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      ${[104, 136].map(x => inkEye(x, 131, 9.7, 5, 5, '#32635a')).join('')}

      <path d="M93 126 L90 122M147 126 L150 122" stroke="#1a1416" stroke-width="1.6"/>
      <path d="M94 117 Q104 112 113 117M127 117 Q136 112 146 117" stroke="#7a3a22" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M120 134 L118 150 L123 151" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M109 163 Q115 159 120 162 Q125 159 131 163 Q125 169 120 169 Q115 169 109 163Z" fill="#c5222c" stroke="#7a1218" stroke-width="1.2"/>
      <ellipse cx="98" cy="150" rx="7" ry="4" fill="#ef8f86" opacity=".35"/><ellipse cx="142" cy="150" rx="7" ry="4" fill="#ef8f86" opacity=".35"/>
      <!-- рыжие кудри в узле, карандаш -->
      <path d="M84 132 C74 92 90 66 120 66 C152 66 168 92 156 132 C152 112 146 98 132 92 Q110 100 94 96 C88 108 86 120 84 132Z" fill="#9b4a2c" stroke="${INK}" stroke-width="3"/>
      <path d="M91 74Q73 67 80 49Q83 39 94 40C96 21 126 18 137 32C155 28 171 52 154 67Q145 79 127 75Q110 85 91 74Z" fill="#8e3924" stroke="${INK}" stroke-width="2.5"/>
      <path d="M84 59Q80 42 102 43Q91 46 94 59Q111 25 131 36Q112 38 111 50Q131 37 146 50Q155 58 143 67Q150 45 122 56Q111 60 120 70Q101 68 109 53L99 65Q90 69 84 59" fill="#ce6839"/>
      <path d="M100 36Q116 18 132 34Q121 27 100 36M82 51Q84 42 95 44Z" fill="#ffb066"/>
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

      <path d="M108 176 L108 206 Q120 212 132 206 L132 176Z" fill="#d1a280" stroke="${INK}" stroke-width="2"/>
      ${tailoring(24)}
      <path d="M88 118 C88 90 102 76 120 76 C140 76 152 90 152 118 C152 148 144 168 132 178 C126 184 114 184 108 178 C96 168 88 148 88 118Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      <!-- бегающие глаза -->
      ${[104, 136].map(x => inkEye(x, 128, 8, 4, 4, '#483124', 3)).join('')}

      <path d="M96 116 Q104 112 112 118M128 118 Q136 112 144 116" stroke="#1d1a20" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M120 132 L118 148 L123 149" fill="none" stroke="#a87455" stroke-width="2" stroke-linecap="round"/>
      <path d="M108 156 Q114 152 120 155 Q126 152 132 156" stroke="#2a2020" stroke-width="2.6" fill="none"/>
      <path d="M110 165 Q116 168 121 164 Q126 168 131 165" stroke="#7d3f33" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M150 106 Q156 116 152 122 Q146 118 150 106Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width="1.5"/>
      <path d="M90 136 Q86 146 90 152 Q95 146 90 136Z" fill="#9fd7ff" stroke="#3a7aa8" stroke-width="1.5"/>
      <!-- бумажный колпак -->
      <path d="M86 108 Q86 92 96 90 L144 90 Q154 92 154 108Z" fill="#26231f" stroke="${INK}" stroke-width="2"/>
      <path d="M84 104Q87 93 81 83C70 70 83 54 96 56C105 45 120 46 129 52C144 46 165 61 159 78Q153 89 156 104Z" fill="#fbfbf8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M90 63Q85 78 96 89L102 79L101 91M115 54Q111 73 116 90M145 60Q150 79 138 91M85 92Q120 87 155 92" stroke="#d6d6d0" stroke-width="2"/>
      <path d="M84 104 L156 104" stroke="${INK}" stroke-width="3"/>`);
  }

  /* ---------- сторож Мамору Тэрада ---------- */
  function terada() {
    return svg(`
      <path d="M4 300 L16 240 Q36 214 86 206 L120 220 L154 206 Q204 214 224 240 L236 300Z" fill="#26324a" stroke="${INK}" stroke-width="3"/>
      <path d="M34 300 L44 232 L86 210 L104 300ZM206 300 L196 232 L154 210 L136 300Z" fill="#d7ef3c" stroke="${INK}" stroke-width="2.5"/>
      <path d="M40 262 L98 262M200 262 L142 262" stroke="#e6e9ee" stroke-width="7"/><path d="M40 262 L98 262M200 262 L142 262" stroke="#a8acb3" stroke-width="1"/>

      <path d="M104 176 L104 208 Q120 216 136 208 L136 176Z" fill="#c4946d" stroke="${INK}" stroke-width="2"/>
      ${tailoring(32)}
      <path d="M80 122 C80 90 98 76 120 76 C142 76 160 90 160 122 C160 154 150 172 136 182 C128 188 112 188 104 182 C90 172 80 154 80 122Z" fill="#dcae86" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="98" cy="152" rx="9" ry="6" fill="#e8907e" opacity=".35"/><ellipse cx="142" cy="152" rx="9" ry="6" fill="#e8907e" opacity=".35"/>
      ${[104, 136].map(x => inkEye(x, 133, 9, 3, 3.8, '#604132')).join('')}
      <path d="M94 122 L112 124M128 124 L146 122" stroke="#5c5c5c" stroke-width="4" stroke-linecap="round"/>
      <path d="M120 136 Q116 150 114 154 Q120 157 126 154" fill="none" stroke="#9a6a48" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M100 162 Q110 156 120 160 Q130 156 140 162 Q130 168 120 165 Q110 168 100 162Z" fill="#9b9b9b" stroke="#555" stroke-width="1.5"/>
      <path d="M112 172 Q120 175 128 172" stroke="#7d3f33" stroke-width="2.2" fill="none"/>
      <!-- фуражка -->
      <path d="M76 108L66 88Q63 80 92 74Q124 61 153 74Q178 77 175 88L164 108Z" fill="#1f2a40" stroke="${INK}" stroke-width="3"/>
      <path d="M75 103Q120 98 165 103Q185 117 158 119Q120 114 82 119Q57 117 75 103Z" fill="#121a2a" stroke="${INK}" stroke-width="2.5"/>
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
      ${tailoring(24)}
      <path d="M88 120 C88 92 102 80 120 80 C140 80 152 92 152 120 C152 150 144 168 132 178 C126 184 114 184 108 178 C96 168 88 150 88 120Z" fill="url(#g-skin)" stroke="${INK}" stroke-width="3"/>
      ${[104, 136].map(x => inkEye(x, 132, 8, 3.7, 3, '#444264')).join('')}
      <path d="M118 138 L117 150 L122 151" fill="none" stroke="#a87455" stroke-width="2"/><path d="M110 164 Q120 168 130 164" stroke="#7d3f33" stroke-width="2.4" fill="none"/>
      <path d="M80 108 Q82 74 120 72 Q158 74 160 108Z" fill="#1b2f57" stroke="${INK}" stroke-width="3"/><path d="M76 108 L164 108 L170 118 Q120 112 70 118Z" fill="#0f1a33" stroke="${INK}" stroke-width="2.5"/>
      <path d="M110 84 L120 78 L130 84 L128 96 L112 96Z" fill="#d9b44a" stroke="${INK}" stroke-width="1.5"/>`);
  }
  function sato() {
    return svg(`
      <path d="M8 300 L22 244 Q42 218 90 210 L120 222 L150 210 Q198 218 218 244 L232 300Z" fill="#7a5a7d" stroke="${INK}" stroke-width="3"/>
      <path d="M90 210 L120 250 L150 210" fill="none" stroke="#5d4060" stroke-width="3"/><g fill="#e8d9b0">${[236, 258, 280].map(y => `<circle cx="120" cy="${y}" r="3"/>`).join('')}</g>
      <path d="M108 180 L108 208 Q120 214 132 208 L132 180Z" fill="#cfa384" stroke="${INK}" stroke-width="2"/>
      ${tailoring(24)}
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
  Object.assign(window.Art, { svg, INK, inkEye, tailoring, sanHead, spectreBody, spectreHead, spectre, san, oda, murakami, doris, ken, terada, sayo, zenith, miura, sato, kids });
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
