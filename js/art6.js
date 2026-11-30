/* Дело №3: портреты новых героев, фоны финальных страниц и вещдоки.
   Портрет — viewBox 0 0 240 300: брови около y=114, глаза y=128, рот y=166 (так их оживляет Live.face).
   Локальные id начинаются с «s3-» и делаются уникальными. Все люди оригинальные. */
(function () {
  const { svg, INK } = Art;
  let UQ = 0;
  const uniq = str => { const n = ++UQ; return str.replace(/id="(s3-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#(s3-[\w-]+)\)/g, (m, id) => `url(#${id}_${n})`); };
  const P = (d, fill, stroke, w, extra) => `<path d="${d}" fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${w || 2}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra ? ' ' + extra : ''}/>`;
  const E = (x, y, rx, ry, fill, stroke, w, extra) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${w || 2}"` : ''}${extra ? ' ' + extra : ''}/>`;
  const T = (x, y, s, size, col, extra) => `<text x="${x}" y="${y}" font-family="Oswald, sans-serif" font-size="${size}" fill="${col}"${extra ? ' ' + extra : ''}>${s}</text>`;
  const rnd = seed => { let k = seed || 1; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };

  /* ---------- части лица ---------- */
  const skinGrad = (id, a, b, c) => `<radialGradient id="${id}" cx="40%" cy="32%" r="74%"><stop offset="0" stop-color="${a}"/><stop offset=".66" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const head = (w, top, h, jaw, fill) => {
    const cx = 120, L = cx - w / 2, R = cx + w / 2, j = w * jaw, b = top + h;
    return P(`M${L} ${top + h * 0.42}C${L} ${top + h * 0.05} ${cx - w * 0.28} ${top} ${cx} ${top}C${cx + w * 0.28} ${top} ${R} ${top + h * 0.05} ${R} ${top + h * 0.42}C${R} ${top + h * 0.7} ${cx + j + 6} ${b - 12} ${cx + j * 0.55} ${b - 3}Q${cx} ${b + 4} ${cx - j * 0.55} ${b - 3}C${cx - j - 6} ${b - 12} ${L} ${top + h * 0.7} ${L} ${top + h * 0.42}Z`, fill, INK, 3);
  };
  const shade = (w, top, h, col) => P(`M${120 + w * 0.3} ${top + h * 0.16}C${120 + w * 0.46} ${top + h * 0.36} ${120 + w * 0.44} ${top + h * 0.7} ${120 + w * 0.2} ${top + h * 0.93}C${120 + w * 0.31} ${top + h * 0.66} ${120 + w * 0.34} ${top + h * 0.4} ${120 + w * 0.3} ${top + h * 0.16}Z`, col, null, 0, 'opacity=".42"');
  const ears = (w, fill, y) => [-1, 1].map(d => P(`M${120 + d * (w / 2 - 2)} ${y - 10}q${d * 11} -3 ${d * 11} 11q${-d * 1} 13 ${-d * 11} 13Z`, fill, INK, 2)).join('');
  const neck = (w, fill) => P(`M${120 - w / 2} 170L${120 - w / 2} 208Q120 218 ${120 + w / 2} 208L${120 + w / 2} 170Z`, fill, INK, 2) + P(`M${120 - w / 2 + 3} 186Q120 204 ${120 + w / 2 - 3} 186L${120 + w / 2 - 3} 196Q120 212 ${120 - w / 2 + 3} 196Z`, '#000', null, 0, 'opacity=".18"');
  const eye = (x, o) => {
    o = o || {};
    const y = o.y || 128, w = o.w || 9, top = o.top != null ? o.top : 4.2, iris = o.iris || '#2a1c14';
    return P(`M${x - w} ${y}Q${x} ${y - top * 1.7} ${x + w} ${y}Q${x} ${y + (o.bot != null ? o.bot : 3.4)} ${x - w} ${y}Z`, '#f6f1ea', '#1a1416', 1.5)
      + `<circle cx="${x + (o.look || 0)}" cy="${y - 0.2}" r="${Math.max(2.2, Math.min(top, 3.8))}" fill="${iris}"/><circle cx="${x + (o.look || 0) - 1.2}" cy="${y - 1.4}" r="1.1" fill="#fff"/>`
      + P(`M${x - w} ${y}Q${x} ${y - top * 1.7} ${x + w} ${y}`, null, '#1a1416', o.lid || 2.6)
      + (o.red ? P(`M${x - w + 1} ${y + 2}Q${x} ${y + 7} ${x + w - 1} ${y + 2}`, null, '#d8706a', 2) : '')
      + (o.bag ? P(`M${x - w + 2} ${y + 8}Q${x} ${y + 11} ${x + w - 2} ${y + 8}`, null, '#8a5a48', 1.4) : '');
  };
  const brow = (x1, y1, x2, y2, w, col, arch) => P(`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - (arch == null ? 3 : arch)} ${x2} ${y2}`, null, col, w);
  const nose = (l, col, w) => P(`M121 130Q118 ${130 + l * 0.7} ${120 - (w || 5)} ${130 + l}Q120 ${134 + l} ${121 + (w || 5)} ${130 + l}`, null, col, 2.2);
  const wrap = (defs, body) => uniq(svg(`<defs>${defs}</defs>${body}<rect y="205" width="240" height="95" fill="url(#g-ht)" opacity=".12"/>`));
  const ring = (x, y, r, col) => E(x, y, r, r, null, col, r * 0.34) + E(x, y, r * 1.2, r * 1.2, null, INK, 1);

  /* ---------- Дзюдзо Курогане: тихий старик в чёрном хаори, перчатки не снимает ---------- */
  function gendzo() {
    return wrap(skinGrad('s3-gz', '#eec7a4', '#d3a27c', '#9a6c50'), `
      ${P('M-6 300L6 242Q28 208 84 200L120 224L156 200Q212 208 234 242L246 300Z', '#17171d', INK, 3)}
      ${P('M82 202L120 262L158 202L146 196L120 232L94 196Z', '#2c2d36', INK, 2)}${P('M98 204L120 240L142 204', null, '#e9e6dc', 6)}
      ${P('M78 206L108 300M162 206L132 300', null, '#3c3e4c', 5)}
      ${ring(54, 244, 11, '#9aa0aa')}${ring(186, 244, 11, '#9aa0aa')}
      ${neck(52, '#c8956f')}${ears(96, '#d3a27c', 134)}
      ${head(96, 66, 120, 0.42, 'url(#s3-gz)')}${shade(96, 66, 120, '#6e4634')}
      ${P('M72 112C66 70 92 54 122 56C154 56 176 74 168 114Q160 88 150 82Q132 92 110 80Q92 78 82 90Q76 98 72 112Z', '#b9bbc0', INK, 2.6)}
      ${P('M84 80Q104 62 134 66M92 70Q112 58 146 68M78 94Q82 80 94 72', null, '#e6e8ec', 1.6)}
      ${P('M90 98Q106 94 118 99M124 99Q138 94 154 99', null, '#9a6c52', 1.4)}${P('M96 90Q120 84 146 91', null, '#9a6c52', 1.2)}
      ${brow(90, 116, 112, 115, 5, '#8f9096', 3)}${brow(128, 115, 150, 116, 5, '#8f9096', 3)}
      ${eye(102, { top: 2.2, bot: 2.4, bag: true })}${eye(138, { top: 2.2, bot: 2.4, bag: true })}
      ${E(102, 129, 16, 12, 'rgba(200,225,255,.1)', '#b9a46a', 1.8)}${E(138, 129, 16, 12, 'rgba(200,225,255,.1)', '#b9a46a', 1.8)}${P('M118 127Q120 124 122 127M86 126L74 122M154 126L166 122', null, '#b9a46a', 1.8)}
      ${nose(22, '#8a5a42', 7)}
      ${P('M100 152Q94 164 96 172M140 152Q146 164 144 172', null, '#9a6c52', 1.5)}
      ${P('M106 167Q120 164 134 167', null, '#6a3a30', 2.8)}${P('M111 173Q120 176 129 173', null, '#a87458', 1.4)}
      <g transform="translate(56 272)">${P('M-20 36Q-24 8 -8 -2Q8 -8 20 0L24 36Z', '#0e0e12', INK, 2.4)}${[-10, -2, 6].map(x => P(`M${x} -2L${x + 2} -14`, null, '#16161c', 6)).join('')}${P('M-10 -4L12 -4L10 -18Q1 -23 -8 -18Z', '#e9e2cf', INK, 1.8)}${P('M-6 -14Q1 -11 8 -14', null, '#5a8a4a', 2)}</g>`);
  }

  /* ---------- Хозяйка Мивако: высокая причёска, тёмно-вишнёвое кимоно, бессонная ночь ---------- */
  function miwako() {
    return wrap(skinGrad('s3-mw', '#fbe0cc', '#eabda2', '#b4826a'), `
      ${P('M6 300L20 244Q42 212 90 202L120 232L150 202Q198 212 220 244L234 300Z', '#5a1c2a', INK, 3)}
      ${P('M92 202L126 262L140 252L112 196Z', '#e9dfc9', INK, 1.8)}${P('M148 202L108 268L96 256L130 196Z', '#8a2c3c', INK, 2)}
      ${[[44, 248], [58, 280], [188, 250], [178, 286], [214, 272]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => `<path d="M0 0Q-4 -6 0 -10Q4 -6 0 0Z" fill="#c9788a" opacity=".6" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')).join('')}
      ${P('M64 98C40 66 74 28 120 34C170 26 202 66 176 98C184 128 176 150 166 158L162 118L78 118L74 158C64 150 56 128 64 98Z', '#1c1418', INK, 2.6)}
      ${neck(36, '#dcab90')}${ears(84, '#eabda2', 134)}
      ${E(74, 152, 3.4, 5, '#c9a24a', INK, 1.4)}${E(166, 152, 3.4, 5, '#c9a24a', INK, 1.4)}
      ${head(84, 74, 110, 0.3, 'url(#s3-mw)')}${shade(84, 74, 110, '#8a5844')}
      ${P('M76 120C74 84 96 66 122 68C150 68 168 86 164 122Q158 96 140 90Q120 106 94 98Q82 104 76 120Z', '#1c1418', INK, 2.4)}
      ${E(120, 42, 34, 22, '#241a20', INK, 2.4)}${P('M94 40Q120 24 148 38M100 52Q122 40 146 50', null, '#5a444e', 1.8)}
      ${P('M72 44L190 24', null, '#c9a24a', 3.4)}${E(190, 24, 6, 6, '#c8302a', INK, 1.6)}
      ${brow(90, 114, 112, 113, 2.6, '#2a1a1c', 5)}${brow(128, 113, 150, 114, 2.6, '#2a1a1c', 5)}
      ${eye(102, { top: 3, w: 10, lid: 3, bag: true, iris: '#3a2418' })}${eye(138, { top: 3, w: 10, lid: 3, bag: true, iris: '#3a2418' })}
      ${P('M92 127L86 123M148 127L154 123', null, '#1a1416', 2)}
      ${nose(17, '#a8705a', 4)}${E(143, 160, 1.8, 1.8, '#4a2a1c')}
      ${P('M108 167Q114 162 120 165Q126 162 132 167Q126 174 120 174Q114 174 108 167Z', '#a8242e', '#5a1016', 1.4)}${P('M110 167Q120 170 130 167', null, '#5a1016', 1)}`);
  }

  /* ---------- Юи Танабэ: дочь смотрителя, растянутый свитер, заплаканные глаза ---------- */
  function yui() {
    return wrap(skinGrad('s3-yu', '#fcdfc6', '#efc0a0', '#bd8870'), `
      ${P('M12 300L26 248Q46 216 88 206L120 220L152 206Q194 216 214 248L228 300Z', '#4a6a8a', INK, 3)}
      ${P('M88 204Q120 236 152 204Q148 224 120 230Q92 224 88 204Z', '#3a5470', INK, 2.4)}${[234, 248, 262, 276].map(y => P(`M30 ${y}Q120 ${y + 10} 210 ${y}`, null, '#3a5470', 1.4)).join('')}
      ${P('M70 110C58 64 90 46 122 48C158 46 184 72 170 116L176 176Q162 182 154 166L158 118L82 118L86 166Q78 182 64 176Z', '#4a2e20', INK, 2.6)}
      ${neck(34, '#e0ac8e')}${ears(82, '#efc0a0', 134)}
      ${head(82, 76, 108, 0.28, 'url(#s3-yu)')}${shade(82, 76, 108, '#955e48')}
      ${P('M76 124C70 80 98 66 122 68C148 66 172 84 166 124Q160 100 150 94L144 108L134 90L126 106L114 90L104 108L96 94Q82 104 76 124Z', '#4a2e20', INK, 2.4)}
      ${P('M92 76Q112 62 138 70', null, '#8a5a40', 2)}
      ${brow(91, 116, 112, 112, 3.4, '#3a2216', 1)}${brow(128, 112, 149, 116, 3.4, '#3a2216', 1)}
      ${eye(102, { top: 4.6, red: true })}${eye(138, { top: 4.6, red: true })}
      ${P('M97 138Q95 148 98 154', null, '#9fd0f0', 2.6)}
      ${nose(16, '#b0785c', 4)}${E(120, 148, 5, 3, '#e8806a', null, 0, 'opacity=".4"')}
      ${P('M110 169Q120 163 130 169', null, '#9a4a44', 2.4)}${P('M114 174Q120 176 126 174', null, '#b8786a', 1.4)}
      <g transform="translate(176 262)">${P('M-16 40Q-18 12 -2 6Q14 4 22 16L24 40Z', '#3a5470', INK, 2.4)}${P('M-8 8Q-10 -8 2 -10Q14 -8 12 8Z', '#efc0a0', INK, 2)}${P('M-14 -6H18V8H-14Z', '#f2efe6', INK, 1.6)}</g>`);
  }

  /* ---------- Кадзама: крашеные вихры, чужой чёрный костюм, пластырь и испарина ---------- */
  function kadzama() {
    return wrap(skinGrad('s3-kz', '#f4d0b0', '#dcae88', '#a2745a'), `
      ${P('M4 300L18 242Q40 212 88 204L120 222L152 204Q200 212 222 242L236 300Z', '#15161c', INK, 3)}
      ${P('M98 206L120 262L142 206L132 198L108 198Z', '#ecebe6', INK, 2)}
      <g transform="rotate(9 120 220)">${P('M114 218L126 218L130 270L120 284L110 270Z', '#0e0f14', INK, 2)}</g>
      ${P('M88 204L70 166L98 194L110 212L120 296L98 300L74 244L90 232Z', '#20222c', INK, 2.4)}${P('M152 204L170 166L142 194L130 212L120 296L142 300L166 244L150 232Z', '#101118', INK, 2.4)}
      ${neck(40, '#cb9a78')}${ears(86, '#dcae88', 134)}${E(78, 146, 3, 3, '#c9cdd2', INK, 1.2)}
      ${head(86, 74, 112, 0.32, 'url(#s3-kz)')}${shade(86, 74, 112, '#7a4e38')}
      ${P('M74 116C66 90 76 70 84 66L80 52L98 62L102 44L114 60L128 42L134 60L152 48L152 66L170 62C166 74 174 92 166 118Q160 96 148 88L140 100L130 84L118 98L106 84L96 100L88 90Q78 100 74 116Z', '#d9a852', INK, 2.6)}
      ${P('M96 62L104 76M128 52L126 72M150 66L140 82', null, '#f6d890', 2)}${P('M76 100Q80 84 92 78M164 100Q160 86 150 80', null, '#5a3a1e', 3)}
      ${brow(92, 108, 112, 114, 4, '#4a3018', -2)}${brow(128, 114, 148, 108, 4, '#4a3018', -2)}
      ${eye(103, { top: 6.4, bot: 5, w: 10, look: 2 })}${eye(137, { top: 6.4, bot: 5, w: 10, look: 2 })}
      ${nose(19, '#9a6248', 5)}
      <rect x="140" y="146" width="20" height="9" rx="2" fill="#f1d7b2" stroke="#8a6a4a" stroke-width="1.2" transform="rotate(-18 150 150)"/>
      ${P('M105 170Q112 162 120 166Q128 162 135 170Q128 180 120 178Q110 180 105 170Z', '#3a1612', '#6a342a', 1.8)}${P('M110 168Q120 171 130 168', null, '#f4eee2', 2.6)}
      ${[[84, 100], [156, 112], [152, 94]].map(([x, y]) => P(`M${x} ${y}q5 8 0 12q-5 -4 0 -12Z`, '#b8e4ff', '#4a88b0', 1.2)).join('')}`);
  }

  /* ---------- Дед Тосиро: красная вязаная шапка, брови «через одну», бывший пожарный ---------- */
  function toshiro() {
    return wrap(skinGrad('s3-ts', '#efc5a0', '#d29c74', '#946448'), `
      ${P('M2 300L16 244Q38 212 86 202L120 218L154 202Q202 212 224 244L238 300Z', '#4a6a52', INK, 3)}
      ${P('M86 202L120 246L154 202L146 196L120 224L94 196Z', '#38523f', INK, 2.4)}${[246, 266, 286].map(y => P(`M20 ${y}H220`, null, '#2e4434', 2)).join('')}${P('M120 246V300', null, '#2e4434', 3)}
      ${neck(44, '#c08c68')}${ears(90, '#d29c74', 136)}
      ${head(90, 78, 108, 0.36, 'url(#s3-ts)')}${shade(90, 78, 108, '#6a422e')}
      ${P('M72 110C70 60 96 46 122 46C150 46 172 62 168 110Z', '#8a2a26', INK, 2.8)}${P('M70 104Q120 90 170 104L170 118Q120 104 70 118Z', '#a83a30', INK, 2.4)}${[82, 96, 110, 124, 138, 152].map(x => P(`M${x} 102V112`, null, '#7a201c', 2)).join('')}${E(121, 44, 9, 8, '#a83a30', INK, 2)}
      ${P('M74 118Q70 138 78 152M166 118Q170 138 162 152', null, '#e8e6e0', 6)}
      ${[[91, 117], [99, 114], [108, 115]].map(([x, y]) => P(`M${x} ${y}l5 -2`, null, '#f0eee8', 4.4)).join('')}${[[128, 115], [141, 116]].map(([x, y]) => P(`M${x} ${y}l6 1`, null, '#f0eee8', 4.4)).join('')}
      ${eye(102, { top: 3, bag: true })}${eye(138, { top: 3, bag: true })}
      ${P('M88 134l-7 3M88 139l-6 6M152 134l7 3M152 139l6 6M100 98Q120 94 142 98', null, '#8a5a40', 1.3)}
      ${nose(24, '#8a5038', 9)}${E(120, 152, 7, 5, '#e08068', null, 0, 'opacity=".5"')}
      ${P('M98 164Q110 156 120 162Q130 156 142 164Q134 170 120 168Q106 170 98 164Z', '#eceae4', '#9a948a', 1.4)}
      ${P('M104 171Q120 184 136 171Q120 176 104 171Z', '#4a1c16', '#6a342a', 1.6)}${P('M109 172H116M124 172H131', null, '#f4eee2', 2.4)}`);
  }

  /* ---------- Газетчик Сэки: кепка, щетина, свежий номер под мышкой ---------- */
  function seki() {
    return wrap(skinGrad('s3-sk', '#f0c9a8', '#d6a580', '#9c6e54'), `
      ${P('M4 300L18 244Q40 212 88 204L120 220L152 204Q200 212 222 244L236 300Z', '#7a5a38', INK, 3)}
      ${P('M96 204L120 244L144 204L134 198L106 198Z', '#ded8c8', INK, 2)}${P('M88 204L70 180L100 198L120 262L98 244Z', '#8a6a46', INK, 2.4)}${P('M152 204L170 180L140 198L120 262L142 244Z', '#5e4328', INK, 2.4)}
      ${P('M40 214L96 300', null, '#3a2a18', 8)}
      ${neck(44, '#c0906e')}${ears(90, '#d6a580', 134)}
      ${head(90, 76, 110, 0.34, 'url(#s3-sk)')}${shade(90, 76, 110, '#704a36')}
      ${P('M76 150Q80 182 120 188Q160 182 164 150Q152 168 120 164Q88 168 76 150Z', '#5a4638', null, 0, 'opacity=".32"')}
      ${P('M72 108C66 76 96 60 130 62C160 64 176 82 170 100Q130 84 90 98Z', '#4a4e5a', INK, 2.8)}${P('M74 106Q112 86 172 100Q186 108 178 112Q130 98 76 114Z', '#3a3e48', INK, 2.4)}${P('M96 76Q124 66 154 76', null, '#6a6e7c', 2)}
      ${brow(92, 118, 112, 116, 4, '#3a2a1e', 3)}${brow(128, 114, 148, 119, 4, '#3a2a1e', 6)}
      ${eye(103, { top: 3.4 })}${eye(137, { top: 4.8 })}
      ${nose(21, '#905a40', 6)}
      ${P('M106 168Q120 174 138 162', null, '#6a342a', 2.8)}
      <g transform="rotate(-14 188 262)">${P('M150 232H232V300H150Z', '#ece8da', INK, 2.4)}${T(158, 248, 'ВЕСТНИК', 13, '#17171d')}${P('M158 256H224M158 266H220M158 276H224M158 286H212', null, '#8a8a8a', 2)}<rect x="196" y="262" width="26" height="22" fill="#4a4a52"/></g>`);
  }

  /* ---------- Человек в красной маске: лист Сплита, крупно ---------- */
  function pride() {
    if (!window.Split) return svg(`<rect width="240" height="300" fill="#14121c"/>`);
    return svg(`<g transform="translate(-132 -58) scale(2.1)">${Split.body('pride', { aura: false })}</g>`);
  }

  Object.assign(window.Art, { gendzo, miwako, yui, kadzama, toshiro, seki, pride });

  /* ================= ФОНЫ СЮЖЕТНЫХ СТРАНИЦ ================= */
  Object.assign(Art.BG, {
    // темнота после удара: два лиловых огня гаснут
    s3Dark: () => `<rect width="960" height="540" fill="#04030a"/><defs><radialGradient id="s3-eye"><stop offset="0" stop-color="#e8c8ff"/><stop offset=".25" stop-color="#a85cf0"/><stop offset="1" stop-color="#a85cf0" stop-opacity="0"/></radialGradient></defs>
      ${[420, 540].map(x => `<ellipse cx="${x}" cy="230" rx="64" ry="30" fill="url(#s3-eye)"><animate attributeName="opacity" values="1;.9;.25;.45;.08" keyTimes="0;.2;.5;.65;1" dur="6s" fill="freeze"/><animate attributeName="ry" values="30;28;12;16;3" keyTimes="0;.2;.5;.65;1" dur="6s" fill="freeze"/></ellipse>`).join('')}
      <path d="M300 540Q480 380 660 540Z" fill="#000"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="480" cy="230" rx="${150 + i * 70}" ry="${70 + i * 40}" fill="none" stroke="#2a1840" stroke-width="2" opacity="${0.5 - i * 0.06}"/>`).join('')}`,
    // дневные новости на старом телевизоре: горящая башня и бегущая строка
    s3News: () => {
      const r = rnd(5);
      let win = '';
      for (let y = 150; y < 330; y += 17) for (let x = 424; x < 540; x += 22) win += `<rect x="${x}" y="${y}" width="13" height="8" fill="${r() < 0.45 ? '#ffb02a' : r() < 0.5 ? '#ff6a1a' : '#1a1218'}"/>`;
      const flame = (x, y, k, d) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 20Q-44 -16 -14 -34Q-16 -10 -4 -8Q-14 -40 14 -66Q6 -34 22 -24Q34 -42 32 -56Q56 -20 34 20Z" fill="#ff5a1a"><animateTransform attributeName="transform" type="scale" values="1 1;1.08 .9;.94 1.14;1 1" dur="${d}s" repeatCount="indefinite"/></path><path d="M-18 20Q-22 -6 -4 -18Q-4 0 6 -2Q4 -22 18 -34Q16 -10 24 20Z" fill="#ffd23a"/></g>`;
      return `<rect width="960" height="540" fill="#3a2a20"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 160 - 20} 0V540" stroke="#2c1f18" stroke-width="3"/>`).join('')}
        <rect x="0" y="462" width="960" height="78" fill="#2a1c14"/><rect x="170" y="430" width="620" height="34" fill="#4a3022" stroke="#111" stroke-width="4"/>
        <rect x="190" y="34" width="580" height="400" rx="34" fill="#5a4636" stroke="#0e0a08" stroke-width="6"/><rect x="222" y="62" width="456" height="344" rx="26" fill="#0e0c14" stroke="#17100c" stroke-width="8"/>
        <svg x="232" y="72" width="436" height="324" viewBox="262 70 436 324" preserveAspectRatio="xMidYMid slice">
          <rect x="262" y="70" width="436" height="324" fill="#8a96a8"/><path d="M262 300L300 250H340V300M600 300V230H650V270H698V300Z" fill="#5a6474"/>
          ${[[430, 132, 70], [520, 100, 88], [600, 74, 70], [380, 110, 56], [480, 66, 60]].map(([x, y, q], i) => `<circle cx="${x}" cy="${y}" r="${q * 0.7}" fill="${i % 2 ? '#2e2a32' : '#454048'}" opacity=".95"><animate attributeName="cy" values="${y};${y - 14};${y}" dur="${4 + i}s" repeatCount="indefinite"/></circle>`).join('')}
          <path d="M414 394V150L450 132L470 146L492 124L520 148L546 138V394Z" fill="#241c22" stroke="#0e0a0e" stroke-width="3"/>${win}
          ${flame(446, 150, 1.1, 0.7)}${flame(516, 142, 1.35, 0.55)}${flame(478, 230, 0.8, 0.9)}${flame(424, 290, 0.6, 0.65)}
          <path d="M262 340H698V394H262Z" fill="#1a1a20"/>${[290, 350, 590, 648].map((x, i) => `<rect x="${x}" y="346" width="44" height="18" rx="4" fill="${i % 2 ? '#c8302a' : '#e9e6dc'}"/><circle cx="${x + 10}" cy="366" r="6" fill="#050508"/><circle cx="${x + 34}" cy="366" r="6" fill="#050508"/>`).join('')}
          <rect x="262" y="320" width="436" height="26" fill="#b5201a"/>${T(274, 339, 'ЭКСТРЕННЫЙ ВЫПУСК · ВЗРЫВ В КАГЭБАСИ', 17, '#fff', 'letter-spacing="1"')}
          <rect x="262" y="374" width="436" height="20" fill="#0c0d14"/><g><animateTransform attributeName="transform" type="translate" values="436 0;-640 0" dur="14s" repeatCount="indefinite"/>${T(262, 389, 'выживших нет · башня «Сирасаги-кай» выгорела полностью · Ассоциация: «это не наш случай»', 14, '#ffd98a')}</g>
          <rect x="274" y="82" width="92" height="22" fill="#fff" opacity=".9"/>${T(280, 98, 'ХТВ · 11:23', 14, '#1a1a22')}
        </svg>
        <rect x="232" y="72" width="436" height="324" rx="18" fill="url(#g-scan)" opacity=".35"/><path d="M246 90Q300 74 372 82Q300 100 252 148Z" fill="#fff" opacity=".12"/>
        ${[120, 180].map(y => `<circle cx="724" cy="${y}" r="20" fill="#2a2018" stroke="#0e0a08" stroke-width="4"/><path d="M724 ${y - 16}V${y}" stroke="#e9dfc4" stroke-width="4"/>`).join('')}${[250, 266, 282, 298, 314, 330, 346].map(y => `<path d="M702 ${y}H746" stroke="#17100c" stroke-width="5"/>`).join('')}
        <path d="M420 34L330 -40M520 34L610 -40" stroke="#9aa0a8" stroke-width="5"/>
        <g transform="translate(96 470)"><ellipse cx="0" cy="34" rx="52" ry="9" fill="#000" opacity=".35"/><path d="M-34 0H34L28 34H-28Z" fill="#e9e2cf" stroke="#111" stroke-width="3"/><ellipse cx="0" cy="0" rx="34" ry="8" fill="#5a8a4a" stroke="#111" stroke-width="3"/></g>`;
    },
    // ночь в конторе: старик сидит на пороге с тростью поперёк колен и смотрит в окно
    s3Night: () => `<defs><linearGradient id="s3-moon" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8d0ff" stop-opacity=".55"/><stop offset="1" stop-color="#b8d0ff" stop-opacity="0"/></linearGradient></defs>
      <rect width="960" height="540" fill="#0b0e1c"/><rect x="0" y="400" width="960" height="140" fill="#11131f"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${i * 190 - 80} 540L${300 + i * 80} 400" stroke="#1c2032" stroke-width="3"/>`).join('')}<path d="M0 470H960" stroke="#1c2032" stroke-width="3"/>
      <rect x="640" y="56" width="256" height="240" fill="#1a2650" stroke="#05060c" stroke-width="12"/><path d="M768 56V296M640 176H896" stroke="#05060c" stroke-width="7"/><circle cx="836" cy="112" r="28" fill="#eef3ff"/>
      ${Array.from({ length: 26 }, (_, i) => `<path d="M${652 + (i * 37) % 232} ${66 + (i * 53) % 200}l-6 18" stroke="#9fb8e8" stroke-width="1.6" opacity=".55"/>`).join('')}
      <path d="M640 296L896 296L600 540L200 540Z" fill="url(#s3-moon)"/>
      <rect x="300" y="40" width="240" height="372" fill="#05060c"/><rect x="316" y="56" width="208" height="356" fill="#141a30"/>
      <g transform="translate(424 392)"><ellipse cx="0" cy="18" rx="118" ry="16" fill="#000" opacity=".6"/>
        <path d="M-74 14Q-86 -66 -44 -104Q-26 -122 2 -122Q34 -120 52 -100Q88 -64 78 14Z" fill="#4a4436" stroke="#05060c" stroke-width="4"/><path d="M-60 -76Q-40 -108 -6 -114L-24 -40L-62 12Z" fill="#2e2a22"/><path d="M52 -100Q86 -62 78 14L48 14Q62 -46 28 -108Z" fill="#8a8672" opacity=".55"/>
        <path d="M-92 14Q-96 -18 -60 -26L-6 -6L-12 18ZM94 14Q98 -20 60 -28L8 -6L14 18Z" fill="#2a2620" stroke="#05060c" stroke-width="3"/>
        <path d="M-118 -34L124 -52" stroke="#05060c" stroke-width="12" stroke-linecap="round"/><path d="M-116 -35L122 -52" stroke="#7a5434" stroke-width="6" stroke-linecap="round"/><circle cx="124" cy="-52" r="9" fill="#c9a24a" stroke="#05060c" stroke-width="3"/>
        <ellipse cx="-44" cy="-40" rx="13" ry="11" fill="#d8d2c4" stroke="#05060c" stroke-width="3"/><ellipse cx="46" cy="-46" rx="13" ry="11" fill="#d8d2c4" stroke="#05060c" stroke-width="3"/>
        <g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;1.4 0;-1.4 0;1 0;0 0;0 0" keyTimes="0;.55;.6;.65;.7;.75;1" dur="5s" repeatCount="indefinite"/>
          <ellipse cx="4" cy="-150" rx="31" ry="38" fill="#e9e5dc" stroke="#05060c" stroke-width="4"/><path d="M-24 -150Q-26 -118 -2 -112" fill="#8a8c9a" opacity=".55"/>
          <path d="M-14 -152Q-6 -160 2 -152M14 -152Q22 -160 30 -152" stroke="#14101a" stroke-width="3" fill="none"/><path d="M2 -128Q8 -133 13 -128Q8 -123 2 -128Z" fill="#8a2a2a"/>
          <path d="M-30 -170Q-30 -206 4 -208Q40 -206 38 -170Z" fill="#37332e" stroke="#05060c" stroke-width="4"/><path d="M-52 -166Q4 -186 62 -166Q40 -156 4 -164Q-32 -156 -52 -166Z" fill="#46403a" stroke="#05060c" stroke-width="4"/></g></g>
      <path d="M0 540V430Q60 400 150 428Q240 446 262 540Z" fill="#2c2440" stroke="#05060c" stroke-width="4"/><path d="M18 430Q40 396 90 404Q122 416 112 434Z" fill="#c8432f" opacity=".6"/><ellipse cx="62" cy="404" rx="40" ry="24" fill="#1c1a24" stroke="#05060c" stroke-width="4"/>`
  });

  /* ================= ВЕЩДОКИ ================= */
  const doc = (cls, title, body) => `<div class="doc ${cls}"><div class="doc-h">${title}</div>${body}</div>`;
  // осмотр первой фигуры: что есть и чего нет (сама она накрыта простынёй)
  function s3Report() {
    const hand = flip => `<svg viewBox="0 0 60 70" width="54" height="62" style="vertical-align:middle${flip ? ';transform:scaleX(-1)' : ''}"><path d="M12 68Q6 52 8 40L2 30Q0 24 6 24L14 32L14 10Q14 4 19 4Q23 4 23 10L24 28L26 5Q27 0 31 0Q36 1 35 6L35 28L39 9Q41 4 45 5Q49 7 47 12L44 31L50 21Q54 17 57 20Q58 23 56 27L48 46Q48 58 42 68Z" fill="#e9c7a6" stroke="#2a2018" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    return doc('report', 'ОСМОТР МЕСТА · АКАСИЯ, ПЕРЕУЛОК ЗА БАРОМ «МАЦУ»', `
      <p><b>Погибший:</b> Мори Тацуя, 34 г. Состоял в «Курогане-гуми» (значок с кольцом на лацкане).</p>
      <p><b>Время:</b> между 3:00 и 4:00, ночь на 2 декабря.</p>
      <p><b>Положение:</b> на коленях, лбом в асфальт, руки вытянуты вдоль тела. Тело выровнено по центру светового круга.</p>
      <p><b>Огнестрельные и ножевые раны:</b> не обнаружены.</p>
      <p><b>Кисти:</b> ${hand()} ${hand(true)} повреждений нет, посчитано: 10.</p>
      <p><b>В карманах:</b> кошелёк, коробок спичек. Телефона нет.</p>
      <p><b>Вокруг:</b> театральный прожектор на треноге, четыре латунных столбика, красный шнур, табличка на ножке.</p>
      <p class="doc-sign">Причину установит вскрытие.<br><i>Он не прятал тело. Он его расставил. — К. О.</i></p>`);
  }
  // поднос из чайной комнаты: три чашки
  function s3Cups() {
    const heron = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})" stroke="#1a2a5a" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M-8 8Q-10 -2 0 -3Q8 -3 9 4Q2 8 -8 8Z" fill="#1a2a5a"/><path d="M6 0Q12 -6 8 -12L14 -14M-2 8V17M3 7V17"/></g>`;
    const tag = (x, y, s) => `<g transform="translate(${x} ${y})"><rect x="-46" y="0" width="92" height="24" fill="#f6f1e2" stroke="${INK}" stroke-width="2"/>${T(0, 17, s, 13, '#1a1a22', 'text-anchor="middle"')}</g>`;
    return uniq(svg(`<rect width="480" height="270" fill="#17151c"/><path d="M26 40L454 40L470 232L10 232Z" fill="#4a1c14" stroke="${INK}" stroke-width="4"/><path d="M44 54L436 54L448 216L32 216Z" fill="#6a2a1c" stroke="#2a0e08" stroke-width="3"/>
      <!-- чашка с цаплей: расколота -->
      <g transform="translate(112 126)"><ellipse cx="4" cy="26" rx="58" ry="15" fill="#000" opacity=".3"/>
        ${P('M-50 -6L-26 -26L-8 -4L-20 24L-42 14Z', '#eef1f4', INK, 2.4)}${P('M2 -28L34 -20L22 2L-2 -6Z', '#e4e8ec', INK, 2.4)}${P('M10 6L46 -2L52 16L28 28L8 22Z', '#eef1f4', INK, 2.4)}${P('M-14 12L0 6L4 22L-10 26Z', '#d8dde2', INK, 2)}
        ${heron(-28, -2, 1)}${heron(30, 10, 0.55)}${P('M-8 34Q2 40 18 36', null, '#c9b48a', 3, 'opacity=".5"')}${[[-52, 26], [56, 28], [40, -34], [-4, 38]].map(([x, y]) => P(`M${x} ${y}l7 -4l3 7Z`, '#eef1f4', INK, 1.4)).join('')}</g>
      <!-- полная нетронутая -->
      <g transform="translate(250 126)"><ellipse cx="3" cy="26" rx="42" ry="12" fill="#000" opacity=".3"/>${P('M-36 -12Q-34 26 0 28Q34 26 36 -12Z', '#eef1f4', INK, 2.8)}${E(0, -12, 36, 12, '#eef1f4', INK, 2.8)}${E(0, -11, 31, 9.4, '#dfe8d8')}${P('M-18 -14Q-6 -18 8 -16', null, '#fff', 2.4)}${heron(0, 6, 0.9)}</g>
      <!-- чёрная без имени: из неё пили -->
      <g transform="translate(376 126)"><ellipse cx="3" cy="26" rx="42" ry="12" fill="#000" opacity=".3"/>${P('M-36 -12Q-34 26 0 28Q34 26 36 -12Z', '#121218', INK, 2.8)}${E(0, -12, 36, 12, '#1c1c26', '#4a4a5a', 2)}${E(0, -9, 24, 6, '#0a0a0e')}${E(0, -9, 20, 4.6, 'none', '#c9b87a', 1.4, 'opacity=".8"')}${P('M14 -22Q26 -20 30 -14', null, '#b8283a', 2.4, 'opacity=".75"')}${P('M-24 4Q-20 18 -6 22', null, '#4a4a5e', 3)}</g>
      ${tag(112, 180, 'МЕСТО ГЛАВЫ')}${tag(250, 180, 'МЕСТО ХАЯСИ')}${tag(376, 180, 'ГОСТЬ')}
      <rect width="480" height="270" fill="url(#g-grain)" opacity=".18"/>`, '0 0 480 270'));
  }
  // щит из штаба: план «выставки», четыре рамы
  function s3Board() {
    const frame = (x, n, caption, art) => `<g transform="translate(${x} 34)"><rect width="100" height="128" fill="#c9a24a" stroke="${INK}" stroke-width="3"/><rect x="7" y="7" width="86" height="94" fill="#e9e6dc" stroke="#5a4a20" stroke-width="2"/>${art}${T(50, 118, caption, 12, '#1a1410', 'text-anchor="middle"')}<circle cx="50" cy="-8" r="5" fill="#c8302a" stroke="${INK}" stroke-width="1.6"/>${T(50, -18, n, 15, '#e9e6dc', 'text-anchor="middle"')}</g>`;
    // «фото» мест: только круг света и накрытые простынёй фигуры
    const shot = k => `<rect x="12" y="12" width="76" height="84" fill="#14121a"/><path d="M50 12L22 80H78Z" fill="#fff3c8" opacity=".22"/><ellipse cx="50" cy="80" rx="34" ry="10" fill="#fff3c8" opacity=".55"/>${k === 2 ? '<path d="M26 80Q28 62 38 62Q48 64 48 80ZM52 82Q54 64 64 64Q74 66 74 82Z" fill="#e4e6ea" stroke="#111" stroke-width="1.5"/>' : '<path d="M34 80Q36 54 50 56Q66 58 66 80Z" fill="#e4e6ea" stroke="#111" stroke-width="1.5"/>'}`;
    return uniq(svg(`<rect width="480" height="320" fill="#241c24"/><rect x="10" y="6" width="460" height="308" fill="#4a3a34" stroke="${INK}" stroke-width="4"/>
      ${frame(22, 'I', 'АКАСИЯ', shot(1))}${frame(136, 'II', 'СИМОКАВА', shot(2))}${frame(250, 'III', 'СИРОГАНЭ', shot(3))}
      ${frame(364, 'IV', 'ЛЕГЕНДА', '<rect x="12" y="12" width="76" height="84" fill="#0c0b10"/><path d="M50 12L22 80H78Z" fill="#fff3c8" opacity=".14"/><ellipse cx="50" cy="80" rx="34" ry="10" fill="#fff3c8" opacity=".35"/>' + T(50, 54, '?', 34, '#e9e6dc', 'text-anchor="middle"'))}
      <path d="M414 164L300 196M414 164L394 196M414 164L440 196" stroke="#c8302a" stroke-width="2"/>
      <g transform="rotate(-4 262 238)"><rect x="196" y="194" width="140" height="94" fill="#e6d9b4" stroke="${INK}" stroke-width="2"/>${T(266, 212, '«ХОСИГАВСКИЙ ВЕСТНИК»', 11, '#2a2018', 'text-anchor="middle"')}${T(266, 228, 'ОДИН В ЛОГОВЕ', 15, '#2a2018', 'text-anchor="middle" font-weight="600"')}${T(266, 244, 'КРАСНЫХ ВЕЕРОВ', 15, '#2a2018', 'text-anchor="middle" font-weight="600"')}${T(266, 258, '1968', 12, '#7a2a1a', 'text-anchor="middle"')}<path d="M208 266H324M208 273H318M208 280H322" stroke="#8a7a5a" stroke-width="2"/></g>
      <g transform="rotate(6 392 232)"><rect x="350" y="196" width="82" height="62" fill="#d8e4ee" stroke="${INK}" stroke-width="2"/><path d="M350 214H432" stroke="${INK}" stroke-dasharray="4 4"/>${T(391, 209, 'БИЛЕТ НА ЛЕКЦИЮ', 8.5, '#1a2a4a', 'text-anchor="middle"')}<ellipse cx="391" cy="236" rx="16" ry="19" fill="#f4efe6" stroke="${INK}" stroke-width="2"/><path d="M381 232q5 -6 9 0M393 232q5 -6 9 0" stroke="#18120f" stroke-width="2" fill="none"/><path d="M386 246q5 -4 10 0q-5 5 -10 0Z" fill="#b8322b"/></g>
      <g transform="rotate(-8 426 284)"><rect x="378" y="266" width="86" height="36" fill="#e9e6dc" stroke="${INK}" stroke-width="2"/><path d="M386 280Q404 268 424 280T456 276" stroke="#8a8c94" stroke-width="1.6" fill="none"/><rect x="404" y="266" width="34" height="9" fill="#e8d9a0" opacity=".8"/>${T(421, 297, 'волос · серая шляпа', 8.5, '#3a3a3a', 'text-anchor="middle"')}</g>
      ${T(24, 200, 'ПЛАН ВЫСТАВКИ', 16, '#e9e6dc', 'letter-spacing="2"')}${T(24, 220, 'залы открывать по порядку', 11, '#c9b8a8')}
      <rect width="480" height="320" fill="url(#g-grain)" opacity=".18"/>`, '0 0 480 320'));
  }
  // пол прачечной сверху: обычный свет и ультрафиолет
  const S3_MARKS = [{ x: 154, y: 190, r: 34 }, { x: 350, y: 68, r: 30 }, { x: 330, y: 214, r: 34 }, { x: 429, y: 168, r: 24 }];
  function s3FloorUV(lit) {
    const floor = lit ? '#170f2c' : '#c9d0d2', line = lit ? '#241a40' : '#aab2b6', wall = lit ? '#0e0920' : '#8a969a';
    const mark = (i, col, body) => `<g data-mark="${i}" fill="${col}" stroke="${col}" ${lit ? 'filter="url(#g-glow)"' : 'opacity="0"'}>${body}</g>`;
    const shoe = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-6 -13Q0 -19 6 -13Q8 -4 4 2L-4 2Q-8 -4 -6 -13Z"/><rect x="-4" y="6" width="8" height="7" rx="3"/></g>`;
    const sneaker = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7 -13Q0 -17 7 -13L8 8Q0 15 -8 8Z" fill-opacity=".25" stroke-width="1.6"/>${[-9, -4, 1, 6].map(k => `<path d="M-5 ${k}L0 ${k + 3}L5 ${k}" fill="none" stroke-width="1.8"/>`).join('')}</g>`;
    let tiles = '';
    for (let x = 0; x <= 480; x += 40) tiles += `M${x} 56V300`;
    for (let y = 96; y < 300; y += 40) tiles += `M0 ${y}H480`;
    const cx = 240, cy = 168;
    return uniq(svg(`<rect width="480" height="300" fill="${floor}"/><path d="${tiles}" stroke="${line}" stroke-width="1.6"/>
      <rect width="480" height="56" fill="${wall}" stroke="${INK}" stroke-width="3"/>
      ${[20, 76, 132, 188, 244].map(x => `<rect x="${x}" y="8" width="48" height="50" fill="${lit ? '#1c1438' : '#e6eaec'}" stroke="${INK}" stroke-width="2.4"/><circle cx="${x + 24}" cy="34" r="16" fill="${lit ? '#0c0820' : '#5a7a94'}" stroke="${INK}" stroke-width="2.4"/>`).join('')}
      <!-- электрощиток на стене -->
      <rect x="322" y="30" width="56" height="72" fill="${lit ? '#221a3e' : '#9aa4a8'}" stroke="${INK}" stroke-width="3"/><path d="M350 36V96" stroke="${INK}" stroke-width="1.6"/>${[44, 56, 68].map(y => `<rect x="330" y="${y}" width="14" height="6" fill="${INK}" opacity=".6"/>`).join('')}<path d="M362 44l-7 14h8l-6 14" stroke="${lit ? '#4a3a7a' : '#c8a01a'}" stroke-width="3" fill="none"/>
      <!-- задняя дверь справа -->
      <rect x="418" y="104" width="62" height="130" fill="${lit ? '#1a1232' : '#7a6a5a'}" stroke="${INK}" stroke-width="3"/><rect x="426" y="112" width="48" height="40" fill="${lit ? '#0c0820' : '#4a5a6a'}" stroke="${INK}" stroke-width="2"/><circle cx="430" cy="170" r="6" fill="${lit ? '#3a2e60' : '#c9a24a'}" stroke="${INK}" stroke-width="2"/>${lit ? '' : T(449, 224, 'ВЫХОД', 10, '#f2efe6', 'text-anchor="middle"')}
      <!-- круг света со шнуром и две простыни -->
      <ellipse cx="${cx}" cy="${cy}" rx="74" ry="52" fill="${lit ? '#241a46' : '#fff3c8'}" opacity=".85"/>
      <ellipse cx="${cx}" cy="${cy}" rx="88" ry="64" fill="none" stroke="${lit ? '#4a2a5a' : '#a8242e'}" stroke-width="3"/>
      ${[[cx - 88, cy], [cx + 88, cy], [cx, cy - 64], [cx, cy + 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${lit ? '#5a4a7a' : '#c9a24a'}" stroke="${INK}" stroke-width="2"/>`).join('')}
      ${[[cx - 32, cy - 4, -14], [cx + 30, cy + 8, 20]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-18 -30Q0 -44 18 -30Q26 -6 20 28Q0 40 -20 28Q-26 -6 -18 -30Z" fill="${lit ? '#4a3c7a' : '#f2f3f5'}" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -22Q-4 4 -10 26M8 -26Q14 -2 8 24" stroke="${lit ? '#2e2454' : '#c4c8cf'}" stroke-width="2" fill="none"/></g>`).join('')}
      ${mark(0, '#9ff8ff', [[132, 168, 188], [136, 192, 168], [150, 212, 142], [172, 226, 118]].map(([x, y, a]) => shoe(x, y, a)).join(''))}
      ${mark(1, '#ffe36a', '<g transform="translate(350 68)"><path d="M-12 16Q-15 4 -12 -2L-12 -14Q-8 -18 -5 -14L-4 -4L-4 -19Q0 -23 3 -19L3 -4L5 -17Q9 -20 11 -16L10 -2L14 -8Q19 -9 18 -3L12 10Q9 18 -2 19Z"/></g>')}
      ${mark(2, '#c8ff6a', [[300, 194, 112], [322, 214, 104], [350, 222, 92], [378, 208, 62]].map(([x, y, a]) => sneaker(x, y, a)).join(''))}
      ${mark(3, '#ff8ae8', `<g transform="translate(430 170)"><path d="M-2 2L18 -4L22 16L12 14L10 24L0 18Z"/>${lit ? '<path d="M6 4q4 -3 7 1q-4 5 -9 4M12 2l5 -3M7 10v6M11 9v6" stroke="#3a0a3a" stroke-width="1.6" fill="none"/>' : ''}</g>${lit ? T(441, 204, 'КАДЗАМА', 10, '#ff8ae8', 'text-anchor="middle"') : ''}`)}
      ${lit ? '' : '<rect width="480" height="300" fill="url(#g-grain)" opacity=".2"/>'}`, '0 0 480 300'));
  }
  Object.assign(window.Art, { s3Report, s3Cups, s3Board, s3FloorUV, s3FloorMarks: S3_MARKS });
})();
