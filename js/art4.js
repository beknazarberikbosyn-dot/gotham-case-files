/* Фигуры в полный рост и постеры героев.
   Части тела строятся из «мышц»: сегмент сужается к суставу и выгибается посередине, тень лежит со стороны от света. */
(function () {
  const { svg, INK } = Art;
  const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  let UQ = 0;
  const uniq = str => { const n = ++UQ; return str.replace(/id="(p[a-z]?-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#(p[a-z]?-[\w-]+)\)/g, (m, id) => `url(#${id}_${n})`); };

  // сегмент руки или ноги: от сустава к суставу, с выпуклостью мышцы
  function limb(x1, y1, x2, y2, w1, w2, bulge) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, b = bulge || 0;
    const a1 = [x1 + nx * w1 / 2, y1 + ny * w1 / 2], b1 = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
    const a2 = [x2 + nx * w2 / 2, y2 + ny * w2 / 2], b2 = [x2 - nx * w2 / 2, y2 - ny * w2 / 2];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, wm = (w1 + w2) / 4 + b;
    return `M${f(a1)} Q${f([mx + nx * wm, my + ny * wm])} ${f(a2)} A${(w2 / 2).toFixed(1)} ${(w2 / 2).toFixed(1)} 0 0 0 ${f(b2)} Q${f([mx - nx * wm, my - ny * wm])} ${f(b1)} A${(w1 / 2).toFixed(1)} ${(w1 / 2).toFixed(1)} 0 0 0 ${f(a1)}Z`;
  }
  // объёмный сегмент: основа, тень с теневой стороны, блик
  function seg(x1, y1, x2, y2, w1, w2, bulge, base, shade, hi, sw) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L; if (nx + ny < 0) { nx = -nx; ny = -ny; }
    const o = (w1 + w2) * 0.14;
    let s = `<path d="${limb(x1, y1, x2, y2, w1, w2, bulge)}" fill="${base}" stroke="${INK}" stroke-width="${sw || 2.4}" stroke-linejoin="round"/>`;
    s += `<path d="${limb(x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o, w1 * 0.5, w2 * 0.5, (bulge || 0) * 0.5)}" fill="${shade}" opacity=".75"/>`;
    if (hi) s += `<path d="${limb(x1 - nx * o * 1.2, y1 - ny * o * 1.2, x2 - nx * o * 1.2, y2 - ny * o * 1.2, w1 * 0.16, w2 * 0.16, 0)}" fill="${hi}" opacity=".55"/>`;
    return s;
  }
  // Один контур на весь рукав или штанину. Заливка закрывает линии внутри сгиба.
  function joint(x, y, jx, jy, ex, ey, w, jointW, endW, b1, b2, base, shade, hi, sw = 2.4) {
    const d = limb(x, y, jx, jy, w, jointW, b1) + limb(jx, jy, ex, ey, jointW, endW, b2);
    const len = Math.hypot(ex - jx, ey - jy) || 1;
    const angle = Math.atan2(ey - jy, ex - jx) * 180 / Math.PI - 90;
    const fold = jointW * .38;
    return `<path d="${d}" stroke="${INK}" stroke-width="${sw*1.6}" stroke-linejoin="round" fill="${base}" paint-order="stroke fill"/>
      <path d="${limb(x+w*.2,y,jx+jointW*.2,jy,w*.42,jointW*.42,b1*.4) + limb(jx+jointW*.2,jy,ex+endW*.2,ey,jointW*.42,endW*.42,b2*.4)}" fill="${shade}" opacity=".75"/>
      ${hi ? `<path d="M${x-w*.33} ${y}Q${(x+jx-w)/2} ${(y+jy)/2} ${jx-jointW*.32} ${jy-5}L${x-w*.18} ${y}Z" fill="${hi}" opacity=".7"/>` : ''}
      <g transform="translate(${jx} ${jy}) rotate(${angle})">
        <path d="M${-fold} -5 L${fold} 2 L${-fold*.32} 0 L${fold*.5} ${Math.min(len*.2,fold)}Z" fill="${shade}"/>
      </g>`;
  }

  const put = (inner, vb, x, y, w, h, extra) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}"${extra || ''}>${inner}</svg>`;
  const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

  /* ================= ВЕЛИКИЙ СПЕКТР В ПОЛНЫЙ РОСТ (0 0 240 620) ================= */
  function spectreFull() {
    const coat = 'url(#g-coat)', coatD = '#7d7056', coatL = '#cfc2a2';
    return `
      <ellipse cx="120" cy="614" rx="92" ry="9" fill="#000" opacity=".35"/>
      <!-- брюки и туфли -->
      <path d="M86 520 L82 600 L112 600 L114 520Z" fill="#26262e" stroke="${INK}" stroke-width="2.5"/><path d="M98 530 L97 598" stroke="#3a3a46" stroke-width="2"/>
      <path d="M128 520 L130 600 L160 600 L156 520Z" fill="#1e1e26" stroke="${INK}" stroke-width="2.5"/><path d="M143 530 L145 598" stroke="#33333e" stroke-width="2"/>
      <path d="M78 598 Q70 600 66 610 L112 612 L114 598Z" fill="#141416" stroke="${INK}" stroke-width="2.5"/><path d="M74 604 Q88 600 104 602" stroke="#55555e" stroke-width="2" fill="none"/>
      <path d="M128 598 L128 612 L176 610 Q172 600 162 598Z" fill="#101012" stroke="${INK}" stroke-width="2.5"/><path d="M136 602 Q150 600 166 604" stroke="#4a4a54" stroke-width="2" fill="none"/>
      <!-- тренч: спина и полы -->
      <path d="M58 222 Q34 232 30 268 L22 540 Q66 552 120 548 Q174 552 218 540 L210 268 Q206 232 182 222 L120 236Z" fill="${coat}" stroke="${INK}" stroke-width="3"/>
      <path d="M22 540 Q30 420 40 300 L54 300 Q46 420 50 545Z" fill="${coatL}" opacity=".35"/>
      <path d="M190 300 Q196 420 218 540 Q204 546 186 547 Q178 420 176 300Z" fill="${coatD}" opacity=".55"/>
      <path d="M120 346 Q116 440 124 548" stroke="${INK}" stroke-width="2.5" fill="none"/>
      <path d="M124 346 Q136 446 150 548" stroke="${coatD}" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M70 360 Q60 450 64 544M96 356 Q92 450 98 548M168 360 Q176 450 178 546M196 352 Q204 440 206 544" stroke="${coatD}" stroke-width="2" fill="none" opacity=".6"/>
      <!-- карманы с клапаном -->
      <path d="M56 392 L94 386 L96 400 L58 406Z" fill="#9c8e70" stroke="${INK}" stroke-width="2"/><path d="M146 386 L184 392 L182 406 L144 400Z" fill="#8a7c60" stroke="${INK}" stroke-width="2"/>
      <!-- пояс с пряжкой -->
      <path d="M30 330 Q120 352 210 330 L210 348 Q120 370 30 348Z" fill="#94866a" stroke="${INK}" stroke-width="2.5"/>
      <rect x="88" y="338" width="22" height="20" rx="2" fill="none" stroke="#3a3128" stroke-width="3.5"/><path d="M99 340 V356" stroke="#3a3128" stroke-width="2.5"/>
      <path d="M110 350 Q124 360 120 392 L112 394 Q114 366 104 356Z" fill="#94866a" stroke="${INK}" stroke-width="2"/>
      <!-- двубортная грудь, лацканы -->
      <path d="M96 204 L120 300 L144 204 L132 194 L108 194Z" fill="#e9e4da" stroke="${INK}" stroke-width="2"/>
      <path d="M114 212 L126 212 L130 280 L120 296 L110 280Z" fill="#2a2d3f" stroke="${INK}" stroke-width="2"/><path d="M114 212 L126 212 L124 222 L116 222Z" fill="#3a3e55"/>
      <path d="M76 204 L56 160 L94 190 L106 208 L120 330 L92 318 L66 248 L84 232Z" fill="#aa9c7c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M164 204 L184 160 L146 190 L134 208 L120 330 L148 318 L174 248 L156 232Z" fill="#988a6c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 172 L90 196M84 232 L66 248 L74 256Z" stroke="${coatL}" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M150 212 L188 226 L184 276 L150 262Z" fill="#9a8c6e" stroke="${INK}" stroke-width="2"/>
      <g fill="#3a3128" stroke="${INK}" stroke-width="1.5">${[[100, 300], [140, 300], [100, 326], [140, 326]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2"/>`).join('')}</g>
      <!-- левая рука в кармане -->
      <path d="M58 222 Q32 234 28 280 L22 372 Q30 392 52 390 L66 380 L62 290 Q62 244 74 228Z" fill="#a1937a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 350 L62 346 L62 360 L24 364Z" fill="#8a7c60" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="354" r="3" fill="#3a3128"/>
      <path d="M36 290 Q44 320 40 344" stroke="${coatD}" stroke-width="2" fill="none"/>
      <!-- погоны -->
      <path d="M30 236 L74 218 L78 228 L34 248Z" fill="#9c8d70" stroke="${INK}" stroke-width="2"/><circle cx="70" cy="224" r="3" fill="#2b2620"/>
      <path d="M210 236 L166 218 L162 228 L206 248Z" fill="#8a7c61" stroke="${INK}" stroke-width="2"/>
      <!-- правая рука: перчатка у подбородка маски -->
      ${seg(194, 232, 212, 316, 38, 30, 4, '#a1937a', coatD, coatL, 3)}
      ${seg(212, 316, 170, 222, 30, 24, 3, '#9a8c70', coatD, coatL, 3)}
      <path d="M186 254 L166 228 L176 220 L196 246Z" fill="#8a7c60" stroke="${INK}" stroke-width="2"/>
      <path d="M150 216 Q146 200 156 194 L166 192 Q178 196 178 210 L176 226 Q166 234 156 230Z" fill="#1c1c22" stroke="${INK}" stroke-width="2.5"/>
      <path d="M154 196 L150 176 Q151 170 156 171 L161 192" fill="#1c1c22" stroke="${INK}" stroke-width="2.5"/>
      <path d="M160 202 Q168 200 174 206M158 212 Q166 210 172 216" stroke="#3a3a44" stroke-width="1.6" fill="none"/>
      ${Art.spectreHead()}`;
  }

  /* ================= СИО-ЮРЕЙ В ПОЛНЫЙ РОСТ (0 0 260 420) ================= */
  // прядь волос: широкая у корня, тонкая на конце
  const strand = (x1, y1, cx, cy, x2, y2, w, col) => `<path d="M${x1 - w / 2} ${y1} Q${cx - w / 2} ${cy} ${x2} ${y2} Q${cx + w / 2} ${cy} ${x1 + w / 2} ${y1}Z" fill="${col}"/>`;
  function sayoFull(o) {
    o = o || {};
    const silk = '#eef5f5', silkD = '#9fbcc2', silkL = '#ffffff', skin = '#e1eef0', skinD = '#9dbac0', line = '#5f7c82', hair = '#07090b';
    const bone = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k || 1})"><path d="M0 -22 Q3 -8 2 0 Q3 10 0 22 Q-3 10 -2 0 Q-3 -8 0 -22Z" fill="#f4efe0" stroke="#7b7262" stroke-width="1.2"/><path d="M-1 -12 Q-8 -14 -12 -20M1 -4 Q9 -6 13 -12M-1 6 Q-8 4 -12 -2" stroke="#d9d2bf" stroke-width="1.4" fill="none"/></g>`;
    const crystals = Array.from({ length: 30 }, (_, i) => { const x = 70 + (i * 47) % 120, y = 150 + (i * 31) % 220, k = 1.2 + (i % 3) * 0.8; return `<path d="M${x} ${y - k * 1.6}L${x + k} ${y}L${x} ${y + k * 1.6}L${x - k} ${y}Z" fill="#fff" opacity="${(0.45 + (i % 4) * 0.13).toFixed(2)}"/>`; }).join('');
    const hand = (x, k) => {
      let h = `<path d="M${x - 9} 198 Q${x} 192 ${x + 9} 198 Q${x + 10 * k * 0 + 8} 214 ${x + 4} 222 Q${x} 226 ${x - 4} 222 Q${x - 9} 212 ${x - 9} 198Z" fill="${skin}" stroke="${line}" stroke-width="1.6"/>`;
      [[-6, 30], [-2, 38], [2, 36], [6, 28]].forEach(([dx, len]) => {
        const x1 = x + dx * 0.8, x2 = x + dx * 1.25 + k * 2, y2 = 216 + len;
        h += `<path d="M${x1} 216 Q${x1 + dx * 0.3} ${216 + len * 0.5} ${x2} ${y2}" stroke="${line}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M${x1} 216 Q${x1 + dx * 0.3} ${216 + len * 0.5} ${x2} ${y2}" stroke="${skin}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
        h += `<circle cx="${(x1 + dx * 0.15).toFixed(1)}" cy="${(216 + len * 0.45).toFixed(1)}" r="1.4" fill="${skinD}"/><path d="M${x2} ${y2 - 3} L${x2} ${y2}" stroke="#3a4a50" stroke-width="2.2" stroke-linecap="round"/>`;
      });
      return h + `<path d="M${x + 7 * k} 200 Q${x + 13 * k} 210 ${x + 12 * k} 222" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    };
    // пряди: сзади до пояса, спереди через плечи и на лицо
    const back = [[104, 60, 82, 150, 86, 262, 18], [116, 52, 98, 160, 104, 270, 16], [150, 54, 168, 160, 162, 262, 16], [160, 62, 182, 150, 176, 250, 18]].map(a => strand(...a, hair)).join('');
    const front = [
      [112, 56, 96, 120, 100, 236, 20], [120, 52, 108, 130, 114, 252, 18], [128, 50, 120, 120, 122, 176, 14], [134, 52, 126, 110, 128, 150, 9],
      [146, 54, 156, 110, 150, 196, 10], [154, 58, 166, 130, 160, 232, 14], [160, 64, 172, 150, 166, 218, 10], [106, 66, 90, 140, 92, 210, 10]
    ].map(a => strand(...a, hair)).join('');
    const sheen = [[118, 60, 106, 130, 110, 230], [124, 58, 116, 120, 118, 170], [156, 62, 166, 130, 162, 220]].map(([a, b, c, d, e, g]) => `<path d="M${a} ${b} Q${c} ${d} ${e} ${g}" stroke="#2c3a42" stroke-width="1.3" fill="none"/>`).join('');
    return uniq(`<defs>
        <radialGradient id="ps-aura" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#e6fbff" stop-opacity=".55"/><stop offset=".55" stop-color="#9fe0ea" stop-opacity=".18"/><stop offset="1" stop-color="#9fe0ea" stop-opacity="0"/></radialGradient>
        <linearGradient id="ps-tail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${silk}"/><stop offset=".5" stop-color="#d4e7ea" stop-opacity=".9"/><stop offset="1" stop-color="#cfe6ea" stop-opacity="0"/></linearGradient>
        <linearGradient id="ps-silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="${silk}"/><stop offset="1" stop-color="#c9dcdf"/></linearGradient></defs>
      ${o.noAura ? '' : '<ellipse cx="130" cy="190" rx="130" ry="200" fill="url(#ps-aura)"/>'}
      ${back}
      <!-- подол растворяется в тумане -->
      <path d="M98 226 Q86 290 98 340 Q104 372 84 410 Q108 396 116 372 Q122 398 114 420 Q136 398 138 368 Q150 394 166 410 Q158 380 166 348 Q178 290 162 226Z" fill="url(#ps-tail)" stroke="${silkD}" stroke-width="1.4"/>
      <path d="M110 240 Q104 300 116 364M150 240 Q156 300 146 360M130 236 Q128 316 132 380" stroke="${silkD}" stroke-width="1.5" fill="none" opacity=".7"/>
      <!-- плечи опущены, кимоно запахнуто правой полой поверх левой -->
      <path d="M100 136 Q88 146 88 172 L96 230 Q130 240 164 230 L172 172 Q172 146 160 136 Q130 128 100 136Z" fill="url(#ps-silk)" stroke="${silkD}" stroke-width="2"/>
      <path d="M110 134 L150 228 L164 224 L124 132Z" fill="#dcebee" stroke="${silkD}" stroke-width="1.5"/>
      <path d="M150 134 L112 228" stroke="${line}" stroke-width="1.8"/>
      <path d="M116 134 L130 160 L120 160Z" fill="${skin}"/>
      <path d="M94 204 Q130 212 166 204 L166 220 Q130 228 94 220Z" fill="#d2e3e6" stroke="${silkD}" stroke-width="1.5"/>
      <!-- рукава: руки вытянуты вперёд, ткань свисает до колен -->
      <path d="M100 138 Q78 150 76 190 Q70 240 60 284 Q84 292 100 272 Q106 240 112 208 L118 198 Q108 176 112 150Z" fill="url(#ps-silk)" stroke="${silkD}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M160 138 Q182 150 184 190 Q190 240 200 284 Q176 292 160 272 Q154 240 148 208 L142 198 Q152 176 148 150Z" fill="#e4eff0" stroke="${silkD}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M84 200 Q86 240 74 278M92 196 Q96 236 90 272M176 200 Q174 240 186 278M168 196 Q164 236 170 272" stroke="${silkD}" stroke-width="1.4" fill="none"/>
      <ellipse cx="114" cy="200" rx="11" ry="6" fill="#7f9ca2"/><ellipse cx="146" cy="200" rx="11" ry="6" fill="#7f9ca2"/>
      ${hand(112, -1)}${hand(148, 1)}
      <!-- шея и лицо, голова чуть наклонена -->
      <g transform="rotate(6 130 90)">
        <path d="M122 112 L122 136 Q130 142 138 136 L138 112Z" fill="${skinD}"/>
        <path d="M108 80 C108 58 118 48 130 48 C143 48 152 58 152 80 C152 102 146 116 137 124 C133 127 127 127 123 124 C114 116 108 102 108 80Z" fill="${skin}" stroke="${line}" stroke-width="1.8"/>
        <path d="M141 66 C148 80 148 100 140 116 C146 100 146 80 141 66Z" fill="${skinD}" opacity=".55"/>
        <path d="M133 86 Q139 82 146 86 Q139 89 133 86Z" fill="#040809"/><circle cx="140" cy="86" r="1.9" fill="#d2fdff"/><circle cx="140" cy="86" r="5.5" fill="#bff7ff" opacity=".28"/>
        <path d="M131 81 Q139 77 147 80" stroke="#6f8d92" stroke-width="1.3" fill="none"/><path d="M133 92 Q139 95 145 92" stroke="#b5ccd0" stroke-width="1" fill="none"/>
        <path d="M128 112 Q133 110 138 113" stroke="#58767c" stroke-width="1.8" fill="none"/><path d="M130 114 Q133 116 136 114" fill="#22303a"/>
        <path d="M136 98 L139 104 L136 108M146 102 L143 96" stroke="#b8cdd0" stroke-width=".9" fill="none"/>
      </g>
      ${front}${sheen}
      <g transform="rotate(6 130 90)">
        <path d="M100 84 C96 46 114 34 132 34 C150 34 162 48 160 82 Q152 60 134 56 Q114 60 100 84Z" fill="${hair}"/>
        <path d="M112 44 Q126 36 142 38" stroke="#2c3a42" stroke-width="1.4" fill="none"/>
        <path d="M110 62 Q130 52 150 62" stroke="#f6fbfb" stroke-width="3" fill="none"/><path d="M123 58 L130 46 L137 58Z" fill="#f8fcfc" stroke="${silkD}" stroke-width="1.3"/>
      </g>
      ${crystals}
      ${o.noBones ? '' : [[40, 130, -30], [220, 120, 30], [26, 230, -70], [236, 222, 70], [52, 334, -120], [212, 340, 120], [130, 10, 0]].map(([x, y, r]) => bone(x, y, r)).join('')}`);
  }
  // портрет для реплик: та же Сайо по пояс
  function sayo() {
    return svg(`<rect x="0" y="0" width="260" height="420" fill="url(#g-ghostbg)"/>${sayoFull({ noBones: false })}`, '20 20 220 275');
  }

  /* ================= ПОСТЕРЫ ГЕРОЕВ (0 0 300 440) ================= */
  function frame(o) {
    const rays = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, b = a + Math.PI / 28; return `<path d="M${o.cx} ${o.cy}L${(o.cx + Math.cos(a) * 520).toFixed(0)} ${(o.cy + Math.sin(a) * 520).toFixed(0)}L${(o.cx + Math.cos(b) * 520).toFixed(0)} ${(o.cy + Math.sin(b) * 520).toFixed(0)}Z" fill="${o.ray}" opacity=".22"/>`; }).join('');
    const font = 'Dela Gothic One, Oswald, Arial Black, sans-serif';
    return uniq(`<svg viewBox="0 0 300 440" xmlns="http://www.w3.org/2000/svg" class="poster-svg"><defs>
        <radialGradient id="pp-bg" cx="${(o.cx / 3).toFixed(0)}%" cy="${(o.cy / 4.4).toFixed(0)}%" r="80%"><stop offset="0" stop-color="${o.bg1}"/><stop offset=".55" stop-color="${o.bg2}"/><stop offset="1" stop-color="${o.bg3}"/></radialGradient>
        <pattern id="pp-dot" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#000"/></pattern>
        <linearGradient id="pp-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
        <linearGradient id="pp-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f7fa"/><stop offset=".45" stop-color="#9aa7b3"/><stop offset="1" stop-color="#3b4652"/></linearGradient>
        <linearGradient id="pp-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#e2b23a"/><stop offset="1" stop-color="#8a5f12"/></linearGradient>
        ${o.defs || ''}</defs>
      <rect width="300" height="440" fill="url(#pp-bg)"/>${rays}${o.back || ''}
      ${o.figure}
      ${o.front || ''}
      <rect width="300" height="440" fill="url(#pp-fade)"/><rect y="250" width="300" height="190" fill="url(#pp-dot)" opacity=".16"/>
      ${o.noText ? '' : `<text x="150" y="26" text-anchor="middle" font-family="Oswald, Arial Narrow, sans-serif" font-size="11" letter-spacing="3" fill="#fff" opacity=".85">АССОЦИАЦИЯ ГЕРОЕВ ХОСИГАВЫ</text>
      <text x="150" y="${o.title2 ? 380 : 398}" text-anchor="middle" font-family="${font}" font-size="${o.size || 34}" fill="${o.titleCol || '#fff'}" stroke="#0c0d16" stroke-width="5" paint-order="stroke" letter-spacing="1">${o.title}</text>
      ${o.title2 ? `<text x="150" y="410" text-anchor="middle" font-family="${font}" font-size="${o.size || 34}" fill="${o.titleCol || '#fff'}" stroke="#0c0d16" stroke-width="5" paint-order="stroke">${o.title2}</text>` : ''}
      <text x="150" y="428" text-anchor="middle" font-family="Oswald, Arial Narrow, sans-serif" font-size="12" letter-spacing="2" fill="${o.subCol || '#ffd34a'}">${o.sub}</text>`}
      <rect x="5" y="5" width="290" height="430" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/></svg>`);
  }

  /* --- Капитан Зенит: взлёт с поднятым кулаком --- */
  function posterZenith(o) {
    o = o || {};
    const suit = '#f3ecdb', suitD = '#c4b283', suitL = '#fffaf0', skin = '#e9c19d', skinD = '#c38f68', gold = 'url(#pp-gold)';
    const fig = `
      <path d="M116 150 Q78 236 112 338 Q168 414 290 396 Q246 344 266 262 Q236 214 188 150Z" fill="#12245f" stroke="${INK}" stroke-width="3"/>
      <path d="M266 262 Q246 344 290 396 Q270 380 256 330 Q250 296 266 262Z" fill="#d8a632"/>
      <path d="M140 200 Q130 280 160 350M170 190 Q186 270 230 340M200 200 Q226 250 250 300" stroke="#1f3a8a" stroke-width="3" fill="none"/>
      <!-- задняя нога -->
      ${joint(162, 262, 178, 332, 186, 392, 32, 23, 15, 5, 4, suit, suitD, suitL)}
      ${seg(184, 378, 190, 414, 18, 12, 1, '#d8a632', '#8a5f12', '#fff0b0')}
      <!-- передняя нога, согнута -->
      ${joint(140, 262, 116, 318, 128, 378, 34, 25, 15, 6, 5, suit, suitD, suitL)}
      ${seg(127, 364, 138, 400, 19, 12, 1, '#d8a632', '#8a5f12', '#fff0b0')}
      <path d="M112 318 Q116 312 122 316" stroke="${suitD}" stroke-width="2" fill="none"/>
      <!-- торс -->
      <path d="M110 150 Q150 136 190 150 L194 178 Q186 216 174 234 L170 264 Q150 274 130 264 L126 234 Q114 216 106 178Z" fill="${suit}" stroke="${INK}" stroke-width="3"/>
      <path d="M170 160 Q192 176 186 214 Q178 232 170 236 Q176 204 170 160Z" fill="${suitD}" opacity=".7"/>
      <path d="M122 198 Q136 210 150 202 Q164 210 178 198" stroke="${suitD}" stroke-width="2.2" fill="none"/>
      <path d="M141 214 V250M159 214 V250M142 228 H158M142 241 H158" stroke="${suitD}" stroke-width="1.8" fill="none"/>
      <path d="M128 254 Q150 262 172 254 L172 266 Q150 274 128 266Z" fill="${gold}" stroke="${INK}" stroke-width="2"/><rect x="143" y="254" width="14" height="13" rx="2" fill="#fff0b0" stroke="${INK}" stroke-width="1.5"/>
      <g transform="translate(150 182)"><circle r="13" fill="${gold}" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-4 -15 L0 -24 L4 -15Z" fill="#e2b23a" stroke="${INK}" stroke-width="1.2" transform="rotate(${i * 45})"/>`).join('')}<circle r="6" fill="#fff8dc"/></g>
      <!-- поднятая рука -->
      <ellipse cx="117" cy="158" rx="17" ry="15" fill="${suit}" stroke="${INK}" stroke-width="2.5"/>
      ${seg(116, 158, 106, 104, 26, 20, 5, suit, suitD, suitL)}
      ${seg(106, 104, 103, 66, 20, 18, 3, '#d8a632', '#8a5f12', '#fff0b0')}
      <path d="M89 64 Q88 44 102 42 L114 43 Q122 46 120 60 L118 70 Q104 76 92 72Z" fill="${gold}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M92 50 H118M91 57 H119M92 64 H117" stroke="#8a5f12" stroke-width="1.6"/>
      <!-- опущенная рука, ладонь раскрыта -->
      <ellipse cx="183" cy="160" rx="16" ry="14" fill="${suit}" stroke="${INK}" stroke-width="2.5"/>
      ${seg(184, 160, 200, 208, 24, 18, 4, suit, suitD, suitL)}
      ${seg(200, 208, 208, 244, 18, 16, 3, '#d8a632', '#8a5f12', '#fff0b0')}
      <path d="M200 244 Q206 240 214 246 L216 262 L212 274 L208 262 L206 276 L202 262 L198 272 L198 256Z" fill="${skin}" stroke="${INK}" stroke-width="2"/>
      <!-- шея, воротник, голова -->
      <path d="M142 126 L142 146 Q150 152 158 146 L158 126Z" fill="${skinD}" stroke="${INK}" stroke-width="2"/>
      <path d="M132 146 L140 134 L150 144 L160 134 L168 146 L160 152 L140 152Z" fill="${gold}" stroke="${INK}" stroke-width="2"/>
      <path d="M134 96 Q134 78 150 76 Q166 78 166 96 L166 112 Q162 126 150 130 Q138 126 134 112Z" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M158 84 Q166 96 164 114 Q160 124 152 128 Q160 112 158 84Z" fill="${skinD}" opacity=".7"/>
      <path d="M131 98 L169 97 L167 110 Q150 114 133 110Z" fill="#ffd21f" stroke="${INK}" stroke-width="2"/><path d="M136 101 L152 101" stroke="#fff" stroke-width="2.5" opacity=".9"/>
      <path d="M141 119 Q150 125 159 119 Q150 122 141 119Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
      <path d="M130 96 Q126 70 144 60 Q160 52 174 62 Q164 62 160 68 Q178 68 182 82 Q172 76 168 82 L168 96 Q150 84 130 96Z" fill="#f2cd52" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M140 66 Q152 58 166 64M146 72 Q158 66 170 72" stroke="#fff1a8" stroke-width="2" fill="none"/>`;
    return frame(Object.assign({ cx: 104, cy: 56, bg1: '#fff3b0', bg2: '#f08a3a', bg3: '#152a6a', ray: '#fff6d0', title: 'КАПИТАН', title2: 'ЗЕНИТ', size: 32, sub: 'ХОСИГАВА ПОД ЗАЩИТОЙ',
      back: `<circle cx="104" cy="56" r="34" fill="#fffbe6" opacity=".9"/><circle cx="104" cy="56" r="60" fill="#fff3b0" opacity=".35"/>`, figure: fig }, o));
  }

  /* --- Сумоист: «сико», нога поднята к небу --- */
  function posterSumo(o) {
    o = o || {};
    const skin = '#e7b68f', skinD = '#bf8562', skinL = '#f7d6b8';
    const fig = `
      <!-- опорная нога -->
      ${joint(128, 296, 106, 350, 102, 402, 56, 42, 28, 8, 6, skin, skinD, skinL, 3)}
      <path d="M78 404 Q88 396 104 396 Q124 398 128 410 Q104 416 78 412Z" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      <!-- поднятая нога -->
      ${joint(178, 288, 232, 236, 262, 192, 58, 44, 28, 8, 6, skin, skinD, skinL, 3)}
      <path d="M254 186 Q262 170 276 170 Q290 174 286 188 Q276 198 262 200Z" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M226 234 Q232 228 240 234" stroke="${skinD}" stroke-width="2" fill="none"/>
      <!-- огромное тело -->
      <path d="M96 168 Q82 232 102 282 Q128 322 160 320 Q204 316 212 272 Q226 222 206 166 Q150 146 96 168Z" fill="${skin}" stroke="${INK}" stroke-width="3"/>
      <path d="M190 172 Q218 214 206 268 Q196 300 170 314 Q200 280 198 236 Q198 200 190 172Z" fill="${skinD}" opacity=".65"/>
      <path d="M106 176 Q100 210 108 240" stroke="${skinL}" stroke-width="8" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="M116 214 Q134 226 150 218 Q166 226 186 212" stroke="${skinD}" stroke-width="2.4" fill="none"/>
      <path d="M110 244 Q150 266 196 242" stroke="${skinD}" stroke-width="2" fill="none"/><ellipse cx="152" cy="252" rx="4" ry="3" fill="${skinD}"/>
      <!-- маваси и канат ёкодзуны с зигзагами бумаги -->
      <path d="M100 268 Q152 290 208 266 L206 300 Q152 322 104 300Z" fill="#1d2340" stroke="${INK}" stroke-width="2.5"/>
      <path d="M140 290 L136 330 L168 330 L164 290Z" fill="#1d2340" stroke="${INK}" stroke-width="2"/>
      <g stroke="#2b3360" stroke-width="3">${Array.from({ length: 9 }, (_, i) => `<path d="M${124 + i * 7} 300 L${122 + i * 7} 336"/>`).join('')}</g>
      <path d="M96 258 Q152 284 212 256" stroke="#f6f1e6" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M96 258 Q152 284 212 256" stroke="#c9bfa8" stroke-width="12" fill="none" stroke-dasharray="4 6" stroke-linecap="round"/>
      ${[[112, 270], [136, 278], [168, 278], [194, 268]].map(([x, y]) => `<path d="M${x} ${y} l8 0 l-6 10 l8 0 l-6 10 l8 0 l-6 10" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>`).join('')}
      <!-- руки -->
      <ellipse cx="104" cy="182" rx="26" ry="22" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      ${joint(102, 186, 62, 210, 32, 200, 40, 32, 24, 6, 4, skin, skinD, skinL, 3)}
      <path d="M30 210 Q18 206 16 190 L18 172 L24 172 L24 184 L26 168 L32 168 L32 184 L36 170 L42 172 L40 190 Q42 206 36 212Z" fill="${skin}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="200" cy="180" rx="24" ry="21" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      ${seg(202, 186, 222, 222, 38, 30, 5, skin, skinD, skinL, 3)}
      <path d="M212 220 Q232 214 242 228 L240 246 Q226 250 214 240Z" fill="${skin}" stroke="${INK}" stroke-width="2"/>
      <!-- голова: свирепое лицо, красная маска, причёска с узлом -->
      <path d="M134 150 L134 168 Q150 176 166 168 L166 150Z" fill="${skinD}" stroke="${INK}" stroke-width="2"/>
      <path d="M126 122 Q126 96 150 94 Q174 96 174 122 Q174 146 162 156 Q150 164 138 156 Q126 146 126 122Z" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M128 118 Q150 112 172 118 L172 128 Q150 124 128 128Z" fill="#c8302a" stroke="${INK}" stroke-width="2"/>
      <path d="M134 121 L146 123 L144 126 L136 125ZM154 123 L166 121 L164 125 L156 126Z" fill="#fff"/>
      <path d="M132 114 L146 118M168 114 L154 118" stroke="#111" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M150 128 L147 140 L153 140" stroke="${skinD}" stroke-width="2" fill="none"/><path d="M140 148 Q150 144 160 148" stroke="#6e2a1e" stroke-width="3" fill="none"/>
      <path d="M124 116 Q122 92 150 88 Q178 92 176 116 Q168 100 150 100 Q132 100 124 116Z" fill="#111" stroke="${INK}" stroke-width="2"/>
      <path d="M144 90 Q140 78 150 72 Q160 78 156 90Z" fill="#111"/><path d="M138 72 Q150 60 162 72 Q156 76 150 74 Q144 76 138 72Z" fill="#111" stroke="#333" stroke-width="1"/>
      <!-- пыль от удара -->
      ${[[60, 414, 26], [130, 418, 30], [200, 416, 24]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.35}" fill="#f4d9b0" opacity=".55"/>`).join('')}`;
    return frame(Object.assign({ cx: 150, cy: 150, bg1: '#ffd9a8', bg2: '#c8302a', bg3: '#3a0c12', ray: '#ffe3c0', title: 'СУМОИСТ', size: 38, sub: 'НЕСДВИГАЕМЫЙ · ЧЕМПИОН ГЕРОЕВ',
      back: `<circle cx="150" cy="150" r="104" fill="#e8402c"/><circle cx="150" cy="150" r="104" fill="none" stroke="#ffd9a8" stroke-width="3"/>`, figure: fig }, o));
  }

  /* --- Стальной Штайн: рыцарь опирается на двуручный меч --- */
  function posterStein(o) {
    o = o || {};
    const st = 'url(#pp-steel)', stD = '#4a5562', stL = '#f3f7fa', glow = '#6ae4ff';
    const plate = (d, fill) => `<path d="${d}" fill="${fill || st}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const fig = `
      <!-- рваный плащ -->
      <path d="M100 160 Q70 260 64 390 L80 376 L88 404 L102 380 L114 410 L126 384 L176 384 L188 412 L200 382 L214 404 L224 372 L246 394 Q236 260 200 160Z" fill="#5a1a22" stroke="${INK}" stroke-width="3"/>
      <path d="M90 250 Q86 320 92 370M210 250 Q216 320 214 366M150 200 V380" stroke="#3a0e14" stroke-width="3" fill="none"/>
      <!-- ноги в латах -->
      ${seg(134, 298, 128, 350, 32, 26, 3, '#b8c3cc', stD, stL)}
      ${seg(128, 352, 124, 402, 26, 20, 4, '#a9b5bf', stD, stL)}
      ${plate('M116 344 L128 334 L140 344 L134 360 L122 360Z')}
      ${plate('M106 404 L124 396 L140 404 L142 414 L104 414Z', '#8f9ba6')}
      ${seg(166, 298, 176, 350, 32, 26, 3, '#a9b5bf', stD, stL)}
      ${seg(176, 352, 182, 402, 26, 20, 4, '#9aa6b1', stD, stL)}
      ${plate('M164 344 L176 334 L188 344 L184 360 L170 360Z')}
      ${plate('M162 404 L180 396 L196 404 L200 414 L160 414Z', '#8f9ba6')}
      <!-- набедренные пластины -->
      ${plate('M110 262 L190 262 L196 284 L104 284Z')}${plate('M106 282 L194 282 L198 304 L102 304Z', '#9aa6b1')}${plate('M104 302 L148 302 L146 326 L108 322Z', '#8f9ba6')}${plate('M152 302 L196 302 L192 322 L154 326Z', '#8f9ba6')}
      <!-- кираса -->
      ${plate('M108 166 Q150 152 192 166 L198 230 Q176 262 150 266 Q124 262 102 230Z')}
      <path d="M150 158 L150 264" stroke="${stL}" stroke-width="2.4"/><path d="M150 158 L150 264" stroke="${stD}" stroke-width="1" transform="translate(2 0)"/>
      <path d="M118 182 Q150 196 182 182M114 210 Q150 226 186 210" stroke="#d8a632" stroke-width="2" fill="none"/>
      <path d="M132 188 Q150 176 168 188 Q150 200 132 188Z" fill="none" stroke="${glow}" stroke-width="1.6" opacity=".8"/>
      ${plate('M112 234 Q150 250 188 234 L190 254 Q150 270 110 254Z', '#9aa6b1')}
      <!-- наплечники: слои с шипами -->
      ${['l', 'r'].map(s => { const k = s === 'l' ? -1 : 1, x = 150 + k * 52; return [
        plate(`M${x - 30 * k} 150 Q${x + 18 * k} 136 ${x + 36 * k} 168 L${x + 28 * k} 178 Q${x} 166 ${x - 26 * k} 172Z`),
        plate(`M${x - 24 * k} 166 Q${x + 18 * k} 156 ${x + 38 * k} 188 L${x + 30 * k} 196 Q${x + 2 * k} 182 ${x - 20 * k} 188Z`, '#9aa6b1'),
        plate(`M${x - 16 * k} 184 Q${x + 18 * k} 176 ${x + 36 * k} 206 L${x + 28 * k} 212 Q${x + 4 * k} 200 ${x - 12 * k} 204Z`, '#8f9ba6'),
        plate(`M${x + 4 * k} 146 L${x + 14 * k} 112 L${x + 20 * k} 144Z`, '#c9d2d9')].join(''); }).join('')}
      <!-- руки на навершии меча -->
      ${seg(110, 192, 116, 236, 28, 22, 3, '#a9b5bf', stD, stL)}
      ${seg(116, 236, 140, 248, 22, 20, 2, '#9aa6b1', stD, stL)}
      ${seg(190, 192, 184, 236, 28, 22, 3, '#a9b5bf', stD, stL)}
      ${seg(184, 236, 160, 248, 22, 20, 2, '#9aa6b1', stD, stL)}
      <!-- двуручный меч, вонзённый в землю -->
      <path d="M140 272 L160 272 L156 420 L150 434 L144 420Z" fill="${st}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M150 276 L150 420" stroke="${stL}" stroke-width="2"/><path d="M147 280 L147 414" stroke="${stD}" stroke-width="1.2"/>
      ${[300, 320, 340, 360, 380].map(y => `<path d="M152 ${y} l4 4 l-4 4" stroke="${glow}" stroke-width="1.6" fill="none"/>`).join('')}
      <path d="M150 284 L150 410" stroke="${glow}" stroke-width="5" opacity=".18"/>
      <path d="M106 262 Q114 256 124 262 L176 262 Q186 256 194 262 L198 270 Q186 274 176 270 L124 270 Q114 274 102 270Z" fill="url(#pp-gold)" stroke="${INK}" stroke-width="2.2"/>
      <rect x="144" y="232" width="12" height="32" fill="#3a2414" stroke="${INK}" stroke-width="2"/><path d="M144 238 L156 242M144 246 L156 250M144 254 L156 258" stroke="#6a4a2e" stroke-width="2"/>
      <path d="M136 236 Q134 248 140 256 L160 256 Q166 248 164 236 Q150 228 136 236Z" fill="#8f9ba6" stroke="${INK}" stroke-width="2.4"/>
      <path d="M140 242 H160M140 248 H160" stroke="${stD}" stroke-width="1.5"/>
      <circle cx="150" cy="226" r="8" fill="url(#pp-gold)" stroke="${INK}" stroke-width="2"/><circle cx="150" cy="226" r="3" fill="${glow}"/>
      <!-- ворот и шлем с рогами -->
      ${plate('M128 146 Q150 138 172 146 L170 164 Q150 158 130 164Z', '#9aa6b1')}
      <path d="M128 104 Q112 86 104 60 Q100 48 108 40 Q108 64 122 84 Q128 92 132 96Z" fill="#2e3640" stroke="${INK}" stroke-width="2.4"/>
      <path d="M172 104 Q188 86 196 60 Q200 48 192 40 Q192 64 178 84 Q172 92 168 96Z" fill="#2e3640" stroke="${INK}" stroke-width="2.4"/>
      ${plate('M126 112 Q126 82 150 78 Q174 82 174 112 L172 140 Q150 152 128 140Z')}
      <path d="M150 80 L150 148" stroke="${stL}" stroke-width="2"/>
      <path d="M134 110 H166M150 110 V136" stroke="${glow}" stroke-width="4" stroke-linecap="round"/><path d="M134 110 H166M150 110 V136" stroke="${glow}" stroke-width="10" opacity=".25" stroke-linecap="round"/>
      ${[0, 1, 2].map(i => `<circle cx="${138 + i * 4}" cy="${126 + i * 3}" r="1.2" fill="#1a2028"/><circle cx="${162 - i * 4}" cy="${126 + i * 3}" r="1.2" fill="#1a2028"/>`).join('')}
      <path d="M140 80 Q150 64 160 80" fill="#c8302a" stroke="${INK}" stroke-width="2"/>`;
    const embers = Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 300}" cy="${60 + (i * 41) % 340}" r="${1 + i % 3 * 0.6}" fill="#ffb04a" opacity="${0.4 + (i % 4) * 0.15}"/>`).join('');
    return frame(Object.assign({ cx: 150, cy: 120, bg1: '#9fb4c8', bg2: '#2a3448', bg3: '#0a0d16', ray: '#cfe0ff', title: 'СТАЛЬНОЙ', title2: 'ШТАЙН', size: 32, sub: 'КЛИНОК ХОСИГАВЫ', subCol: '#6ae4ff',
      back: `<path d="M40 0 L60 60 L46 64 L72 130" stroke="#e6f4ff" stroke-width="3" fill="none" opacity=".8"/><path d="M260 20 L246 80 L262 84 L236 150" stroke="#e6f4ff" stroke-width="2" fill="none" opacity=".6"/>${embers}`, figure: fig }, o));
  }

  // фигура героя для пиксельной улицы: то же, но без надписей
  const POSTERS = { zenith: posterZenith, sumo: posterSumo, stein: posterStein };

  Object.assign(window.Art, { limb, seg, joint, put, inner, spectreFull, sayoFull, sayo, posterZenith, posterSumo, posterStein, POSTERS });
})();
