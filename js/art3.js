/* Вещдоки: скелет трески, отчёт, доска бочек, бочка под ультрафиолетом, кадры камеры, знаки монахов. */
(function () {
  const { svg, INK } = Art;

  /* ---------- скелет трески: атлас и тарелка. Пропавшие кости — одни и те же координаты ---------- */
  const SK = { x0: 120, step: 11, n: 20, y: 110, missUp: [8, 9], missLow: [19], missGill: [1, 2] };
  const upLen = i => 30 * (1 - i / 26) + 6;
  const lowLen = i => i < 9 ? 46 - i * 2 : 30 - (i - 9) * 1.6;
  function gillPath(k) { return `M${88 + k * 10} 126 Q${76 + k * 10} 148 ${58 + k * 12} 154`; }
  function codMissing() {
    const d = [];
    SK.missGill.forEach(k => d.push({ x: (88 + k * 10 + 2 * (76 + k * 10) + 58 + k * 12) / 4, y: 142, r: 12 }));
    SK.missUp.forEach(i => { const x = SK.x0 + i * SK.step; d.push({ x: x + 4.5, y: SK.y - 5 - upLen(i) / 2, r: 12 }); });
    SK.missLow.forEach(i => { const x = SK.x0 + i * SK.step; d.push({ x: x + 4.5, y: SK.y + 5 + lowLen(i) / 2, r: 12 }); });
    return d;
  }
  function codSkeleton(plate) {
    const bone = plate ? '#efe2c4' : '#4a3f30', w = plate ? 2.6 : 2.2;
    let b = '';
    // хребет
    for (let i = 0; i < SK.n; i++) { const x = SK.x0 + i * SK.step; b += `<rect x="${x - 4}" y="${SK.y - 5}" width="9" height="10" rx="3" fill="${plate ? '#f4ead2' : '#e9dcc0'}" stroke="${bone}" stroke-width="1.6"/>`; }
    for (let i = 0; i < SK.n; i++) {
      const x = SK.x0 + i * SK.step;
      if (!(plate && SK.missUp.includes(i))) b += `<path d="M${x} ${SK.y - 5} L${x + 9} ${(SK.y - 5 - upLen(i)).toFixed(1)}" stroke="${bone}" stroke-width="${w}" stroke-linecap="round"/>`;
      if (!(plate && SK.missLow.includes(i))) {
        const L = lowLen(i);
        b += i < 9 ? `<path d="M${x} ${SK.y + 5} Q${x - 4} ${(SK.y + 5 + L * 0.6).toFixed(1)} ${x + 8} ${(SK.y + 5 + L).toFixed(1)}" stroke="${bone}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
          : `<path d="M${x} ${SK.y + 5} L${x + 9} ${(SK.y + 5 + L).toFixed(1)}" stroke="${bone}" stroke-width="${w}" stroke-linecap="round"/>`;
      }
    }
    // три спинных плавника трески — тонкие лучи
    [[150, 7], [200, 8], [262, 7]].forEach(([x, n]) => { for (let j = 0; j < n; j++) b += `<path d="M${x + j * 5} ${SK.y - 32 + j * 0.6} L${x + j * 5 + 3} ${SK.y - 52 + Math.abs(j - n / 2) * 2}" stroke="${bone}" stroke-width="1" opacity=".55"/>`; });
    // голова
    b += `<path d="M118 92 Q96 68 64 76 Q40 84 36 104 Q42 124 66 130 Q92 136 118 126Z" fill="${plate ? '#efe2c4' : '#e9dcc0'}" stroke="${bone}" stroke-width="2.4"/>`;
    b += `<circle cx="70" cy="96" r="10" fill="${plate ? '#3a2a1a' : '#fff'}" stroke="${bone}" stroke-width="2"/>`;
    b += `<path d="M38 108 L88 120M100 84 Q116 108 100 134" stroke="${bone}" stroke-width="${w + 0.6}" fill="none" stroke-linecap="round"/>`;
    b += `<path d="M56 82 Q76 74 98 86" stroke="${bone}" stroke-width="1.4" fill="none" opacity=".7"/>`;
    for (let k = 0; k < 4; k++) if (!(plate && SK.missGill.includes(k))) b += `<path d="${gillPath(k)}" stroke="${bone}" stroke-width="${w - 0.4}" fill="none" stroke-linecap="round"/>`;
    // хвост
    for (let j = 0; j < 9; j++) b += `<path d="M334 110 L${380 - Math.abs(j - 4) * 3} ${70 + j * 10}" stroke="${bone}" stroke-width="1.6"/>`;
    b += `<path d="M334 110 L376 66 Q370 110 376 154Z" fill="none" stroke="${bone}" stroke-width="2"/>`;
    if (plate) {
      const crumbs = [[170, 150, 7], [240, 64, 6], [300, 160, 5], [140, 64, 4], [210, 176, 6], [356, 168, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}" fill="#e8c9a2" opacity=".8"/>`).join('');
      const salt = [[90, 170], [104, 176], [120, 172], [262, 182], [276, 188], [292, 184]].map(([x, y]) => `<path d="M${x} ${y - 3}l3 3l-3 3l-3 -3Z" fill="#fff"/>`).join('');
      return svg(`<rect width="400" height="220" fill="#3a2414"/><ellipse cx="206" cy="112" rx="196" ry="106" fill="#1d2a48" stroke="#0e0f18" stroke-width="3"/><ellipse cx="206" cy="112" rx="182" ry="95" fill="none" stroke="#c9a066" stroke-width="2.5"/>
        <ellipse cx="206" cy="112" rx="168" ry="85" fill="#24345a"/><g stroke="#2f4470" stroke-width="2" fill="none">${[60, 110, 160].map(r => `<ellipse cx="206" cy="112" rx="${r}" ry="${r * 0.5}"/>`).join('')}</g>
        <path d="M80 60 Q120 40 170 52" stroke="#c9a06a" stroke-width="10" opacity=".25" stroke-linecap="round"/>${crumbs}${b}${salt}
        <path d="M24 200 L150 214M30 192 L154 206" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>`, '0 0 400 220');
    }
    const lab = (x, y, tx, ty, t) => `<path d="M${x} ${y} L${tx} ${ty}" stroke="#7a6a50" stroke-width="1"/><text x="${tx}" y="${ty + (ty < y ? -3 : 10)}" font-family="IBM Plex Sans, sans-serif" font-size="9" fill="#5a4a30" text-anchor="middle">${t}</text>`;
    return svg(`<rect width="400" height="220" fill="#efe6d0"/><rect x="6" y="6" width="388" height="208" fill="none" stroke="#c9b892" stroke-width="2"/>
      <text x="14" y="22" font-family="Oswald, sans-serif" font-size="11" fill="#5a4a30" letter-spacing="1">АТЛАС РЫБ · С. 112 · ТРЕСКА (Gadus)</text>${b}
      ${lab(70, 86, 60, 40, 'череп')}${lab(84, 148, 70, 196, 'жаберные лучи (4)')}${lab(230, 110, 230, 200, 'позвонки')}${lab(176, 90, 176, 40, 'верхние ости')}${lab(150, 150, 140, 196, 'рёбра')}${lab(360, 110, 370, 200, 'хвост')}`, '0 0 400 220');
  }

  /* ---------- документы ---------- */
  const doc = (cls, head, body) => `<div class="doc ${cls}"><div class="doc-h">${head}</div>${body}</div>`;
  function reportDoc() {
    return doc('report', 'ПОЛИЦИЯ ХОСИГАВЫ · СУДМЕДЭКСПЕРТИЗА № 1144', `
      <p><b>Покойный:</b> Кавабата Тосио, 71 г. <b>Смерть:</b> 14.11, ок. 19:50, во время ужина.</p>
      <p><b>Причина:</b> проникающие ранения сердца и левого лёгкого.</p>
      <p><b>Чем:</b> рыбьи кости, 5 шт. (треска). Извлечены из сердечной мышцы и лёгкого. В горле, пищеводе и желудке костей нет.</p>
      <p><b>Особенности:</b> раневые каналы идут от желудка вверх, к сердцу, — против хода пищи. По краям ран и в гортани — крупные кристаллы соли, хотя рыбу, по словам соседки, вымачивали сутки.</p>
      <p><b>Кровь:</b> алкоголь и лекарства не обнаружены.</p>
      <p class="doc-sign">Вывод: «несчастный случай (?)». Д-р Хираока.<br><i>От руки, синей ручкой: «Я так не думаю. — К. О.»</i></p>`);
  }
  function barrelBoard() {
    return doc('board', 'ДОСКА НАД ПРИЛАВКОМ · КАКАЯ РЫБА В КАКОЙ БОЧКЕ', `
      <table><tr><td class="kj">五</td><td>скумбрия солёная</td><td>весь ноябрь</td></tr>
      <tr><td class="kj">六</td><td>треска солёная, старая соль</td><td>с 1.XI по 12.XI включительно · кончилась</td></tr>
      <tr><td class="kj red">七</td><td>треска солёная, <b>НОВАЯ СОЛЬ!</b></td><td>с 13.XI</td></tr>
      <tr><td class="kj">氷</td><td>свежее, со льда</td><td>каждый день</td></tr></table>
      <p class="doc-sign">Внизу мелом: «Сладкая! Вековая! Храмовая!»</p>`);
  }
  function loreCard(title, text) { return doc('lore', title, `<p>${text}</p>`); }

  /* ---------- бочка №7 под ультрафиолетом ---------- */
  const barrelMarks = [{ x: 96, y: 128, r: 24 }, { x: 404, y: 196, r: 26 }, { x: 250, y: 150, r: 18 }, { x: 306, y: 228, r: 22 }];
  function barrelUV(lit) {
    const salt = lit ? '#3a2a6a' : '#f2f0e8', saltD = lit ? '#2a1d52' : '#d8d4c6', wood = lit ? '#2a1a3a' : '#7a5532', woodD = lit ? '#1a1028' : '#4e341c';
    const glow = c => lit ? `fill="${c}" filter="url(#g-glow)"` : `fill="${c}" opacity=".0"`;
    let grains = '';
    for (let i = 0; i < 160; i++) { const a = i * 2.39996, r = Math.sqrt(i / 160) * 150, x = 262 + Math.cos(a) * r * 1.2, y = 168 + Math.sin(a) * r * 0.5; grains += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="3" height="3" fill="${saltD}" transform="rotate(${i * 13} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
    return svg(`<rect width="480" height="300" fill="${lit ? '#0e0820' : '#2a2420'}"/>
      <!-- крышка, прислонённая слева, внутренней стороной к нам -->
      <ellipse cx="96" cy="140" rx="70" ry="104" fill="${wood}" stroke="${INK}" stroke-width="3"/>
      ${[-40, -14, 12, 38].map(d => `<path d="M${96 + d} ${44 + Math.abs(d)} V${236 - Math.abs(d)}" stroke="${woodD}" stroke-width="3"/>`).join('')}
      <g data-mark="0"><path d="M84 146 Q80 120 86 106 L90 104 L92 124 L96 100 L101 100 L100 124 L106 104 L110 106 L106 128 L114 116 L118 120 L110 142 Q104 154 92 152Z" ${glow('#c8ff6a')}/></g>
      <!-- бочка -->
      <ellipse cx="262" cy="168" rx="190" ry="94" fill="${wood}" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="262" cy="168" rx="172" ry="80" fill="${salt}" stroke="${woodD}" stroke-width="4"/>
      ${grains}
      <path d="M110 160 Q262 120 420 168" stroke="${lit ? '#4a3a7a' : '#fff'}" stroke-width="6" fill="none" opacity=".5"/>
      <g data-mark="2"><path d="M236 140 L268 134 L270 160 L252 166 L240 158Z" ${glow('#ffe36a')}/><path d="M244 144 l18 -3M246 152 l14 -2" stroke="${lit ? '#7a3a00' : 'transparent'}" stroke-width="2"/></g>
      <g data-mark="3">${[[270, 214], [284, 220], [298, 226], [312, 230], [326, 236], [340, 242], [354, 248]].map(([x, y]) => `<path d="M${x} ${y - 4}l4 4l-4 4l-4 -4Z" ${glow('#9ff8ff')}/>`).join('')}</g>
      <!-- мешок справа -->
      <path d="M352 300 Q340 214 380 168 Q420 150 456 176 Q480 230 470 300Z" fill="${lit ? '#3a2a40' : '#a88a5a'}" stroke="${INK}" stroke-width="3"/>
      <g stroke="${lit ? '#2a1d32' : '#7a6040'}" stroke-width="1.5">${Array.from({ length: 10 }, (_, i) => `<path d="M${360 + i * 11} 180 V300"/>`).join('')}</g>
      <g data-mark="1"><rect x="372" y="178" width="66" height="38" ${glow('#ff8aff')}/><text x="405" y="194" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="${lit ? '#3a0a3a' : 'transparent'}">СКЛАД</text><text x="405" y="208" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="${lit ? '#3a0a3a' : 'transparent'}">СИОГАМА</text></g>
      ${lit ? '' : '<rect width="480" height="300" fill="url(#g-grain)" opacity=".2"/>'}`, '0 0 480 300');
  }

  /* ---------- кадры камеры: время по часам на стене ---------- */
  const FRAMES = { 'А': [23, 25, 'eat'], 'Б': [23, 5, 'sit'], 'В': [23, 45, 'grab'], 'Г': [23, 15, 'serve'], 'Д': [23, 55, 'mist'], 'Е': [23, 35, 'salt'] };
  function frame(letter) {
    const [h, m, ev] = FRAMES[letter];
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    const L = (...a) => Art.limb(...a);
    const woman = (x, y, pose) => {
      const slump = pose === 'grab' || pose === 'mist';
      const arm = {
        sit: L(x + 9, y + 15, x + 13, y + 34, 6, 5, 1) + L(x + 13, y + 34, x + 22, y + 38, 5, 4, 0),
        eat: L(x + 9, y + 15, x + 16, y + 30, 6, 5, 1) + L(x + 16, y + 30, x + 30, y + 16, 5, 4, 0),
        grab: L(x + 9, y + 15, x + 6, y + 30, 6, 5, 1) + L(x + 6, y + 30, x - 2, y + 20, 5, 4, 0),
        salt: L(x + 9, y + 15, x + 16, y + 30, 6, 5, 1) + L(x + 16, y + 30, x + 28, y + 28, 5, 4, 0),
        mist: L(x + 9, y + 15, x + 8, y + 32, 6, 5, 1) + L(x + 8, y + 32, x + 14, y + 46, 5, 4, 0),
        serve: ''
      }[pose] || '';
      return `<g transform="${slump ? `rotate(${pose === 'mist' ? 26 : 16} ${x} ${y + 44})` : ''}">
        <path d="M${x - 13} ${y + 52} Q${x - 15} ${y + 26} ${x - 10} ${y + 14} Q${x} ${y + 9} ${x + 10} ${y + 14} Q${x + 15} ${y + 26} ${x + 13} ${y + 52}Z" fill="#9c9c9c"/>
        <path d="M${x - 4} ${y + 6} L${x - 4} ${y + 12} L${x + 4} ${y + 12} L${x + 4} ${y + 6}Z" fill="#bdbdbd"/>
        <ellipse cx="${x}" cy="${y}" rx="7.5" ry="9" fill="#cfcfcf"/>
        <path d="M${x - 8} ${y + 1} Q${x - 9} ${y - 10} ${x} ${y - 10} Q${x + 9} ${y - 10} ${x + 8} ${y - 1} Q${x + 4} ${y - 6} ${x - 8} ${y + 1}Z" fill="#4a4a4a"/><circle cx="${x - 5}" cy="${y - 9}" r="4.5" fill="#4a4a4a"/>
        <path d="${arm}" fill="#b4b4b4"/></g>`;
    };
    let s = `<rect width="200" height="130" fill="#262626"/>
      <rect x="0" y="0" width="200" height="60" fill="#3a3a3a"/><path d="M0 60 H200" stroke="#555" stroke-width="2"/>
      <rect x="20" y="70" width="80" height="50" fill="#555"/><path d="M60 92 H130 L136 104 H54Z" fill="#8a8a8a"/>
      <circle cx="166" cy="28" r="18" fill="#e6e6e6" stroke="#999" stroke-width="3"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M166 12 V15" stroke="#333" stroke-width="1.5" transform="rotate(${i * 30} 166 28)"/>`).join('')}
      <path d="M166 28 V18" stroke="#111" stroke-width="3" stroke-linecap="round" transform="rotate(${ha} 166 28)"/>
      <path d="M166 28 V13" stroke="#111" stroke-width="2" stroke-linecap="round" transform="rotate(${ma} 166 28)"/>
      <circle cx="166" cy="28" r="2" fill="#111"/>`;
    if (ev === 'sit') s += woman(48, 52, 'sit').replace('rotate', 'rotate') + `<rect x="78" y="86" width="14" height="6" fill="#ccc"/>`;
    else s += woman(44, 62, ev);
    if (ev !== 'sit') s += `<ellipse cx="96" cy="94" rx="16" ry="5" fill="#ddd"/>`;
    if (ev === 'serve') s += `<g><ellipse cx="118" cy="44" rx="7.5" ry="9" fill="#cfcfcf"/><path d="M110 38 L126 38 L124 26 Q118 22 112 26Z" fill="#fff"/>
      <path d="M104 98 Q103 66 108 56 Q118 50 128 56 Q133 66 132 98Z" fill="#ececec"/><path d="${Art.limb(108, 58, 98, 70, 6, 5, 1)}${Art.limb(98, 70, 88, 74, 5, 4, 0)}" fill="#dedede"/>
      <ellipse cx="88" cy="76" rx="12" ry="3.5" fill="#fff"/><path d="M82 74 q6 -4 12 0" stroke="#bbb" stroke-width="2" fill="none"/></g>`;
    if (ev === 'salt' || ev === 'grab') s += `<path d="M132 98 L122 96 L112 95 L104 94" stroke="#fff" stroke-width="3" stroke-dasharray="3 3"/><rect x="132" y="92" width="7" height="10" fill="#ddd" transform="rotate(${ev === 'salt' ? 80 : 80} 135 97)"/>`;
    else s += `<rect x="130" y="88" width="6" height="10" fill="#ddd"/>`;
    if (ev === 'mist') s += `<path d="M40 40 Q60 10 90 24 Q120 8 150 30 Q180 40 198 70" stroke="#fff" stroke-width="10" fill="none" opacity=".55" filter="url(#g-soft3)"/><path d="M70 30 Q80 14 92 26" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`;
    s += `<rect width="200" height="130" fill="url(#g-scan)" opacity=".35"/><text x="8" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#e9e9e9">КАМ 2 · --:--</text>
      <rect x="6" y="104" width="22" height="20" fill="#000"/><text x="17" y="119" text-anchor="middle" font-family="Oswald, sans-serif" font-size="15" fill="#ffd34a">${letter}</text>`;
    return svg(s, '0 0 200 130', 'cctv-f');
  }
  function cctvFrames() {
    return `<div class="cctv">${['А', 'Б', 'В', 'Г', 'Д', 'Е'].map(frame).join('')}</div><p class="note">Время на записи сбито — «--:--». Но в кадр попадают часы на стене.</p>`;
  }

  /* ---------- тайнопись монахов Сиогамы: 26 знаков-клеток ---------- */
  function glyph(k, col) {
    col = col || '#f2ead2';
    const S = `stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    let h = '';
    if (k < 18) {
      const c = k % 9, r = Math.floor(c / 3), q = c % 3, dot = k >= 9;
      const e = [];
      if (r > 0) e.push('M5 5Q16 3 27 5'); if (r < 2) e.push('M5 27Q16 29 27 27'); if (q > 0) e.push('M5 5Q3 16 5 27'); if (q < 2) e.push('M27 5Q29 16 27 27');
      h = `<path d="${e.join('')}" ${S}/>` + (dot ? `<path d="M14 14 L18 18" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` : '');
    } else {
      const v = (k - 18) % 4, dot = k >= 22;
      const d = ['M5 5Q12 18 16 28Q20 18 27 5', 'M5 28Q12 16 16 4Q20 16 27 28', 'M5 5Q18 12 28 16Q18 20 5 27', 'M27 5Q14 12 4 16Q14 20 27 27'][v];
      const dp = [[16, 11], [16, 21], [11, 16], [21, 16]][v];
      h = `<path d="${d}" ${S}/>` + (dot ? `<path d="M${dp[0] - 2} ${dp[1] - 2} L${dp[0] + 2} ${dp[1] + 2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` : '');
    }
    return `<svg viewBox="0 0 32 32" class="pg">${h}</svg>`;
  }
  // какой знак у какой буквы — одинаково для стелы, ключа и загадки
  function substPerm(text, seed) {
    const letters = [...new Set(text.replace(/\s/g, '').split(''))];
    const m = {}; letters.forEach((l, i) => { m[l] = (i * 7 + (seed || 3)) % 26; });
    return m;
  }
  function spectreKey(v) {
    const m = substPerm(v.text, v.seed);
    const known = (v.given || '').split('');
    return doc('key', 'ЗАПИСНАЯ КНИЖКА СПЕКТРА · 1968 · «ДЕЛО О ПОЮЩЕМ КОЛОКОЛЕ»', `
      <p class="hand">«Тайнопись монахов Сиогамы. Пишут знаками-клетками, по букве на знак. Разобрал ${known.length}. Остальное — по смыслу, как кроссворд».</p>
      <div class="key-row">${known.map(l => `<span class="key-c">${glyph(m[l], '#1a1a1a')}<b>${l}</b></span>`).join('')}</div>`);
  }

  /* ---------- старое фото: храмовые солеварни, 1931 ---------- */
  function oldPhoto() {
    return `<div class="old-photo">${svg(`<rect width="400" height="220" fill="#d9c59c"/><rect y="0" width="400" height="90" fill="#e8d9b8"/>
      <path d="M0 90 Q100 80 200 88 Q300 96 400 86 V110 H0Z" fill="#b8a27a"/>
      ${[[30, 160, 70], [130, 170, 60], [250, 164, 80], [350, 172, 56]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y} Q${x} ${y - 38} ${x + w / 2} ${y}Z" fill="#f4ecd8" stroke="#8a7650" stroke-width="1.5"/>`).join('')}
      <path d="M0 176 H400" stroke="#9a8560" stroke-width="2"/>${[40, 120, 200, 280, 360].map(x => `<path d="M${x} 176 L${x - 30} 220" stroke="#9a8560" stroke-width="1.5"/>`).join('')}
      <path d="M262 92 L262 50 L250 50 L320 34 L390 50 L378 50 L378 92Z" fill="#6a5634" stroke="#3a2c18" stroke-width="2"/><path d="M276 92 V62 H300 V92" fill="#3a2c18"/>
      <path d="M150 90 V44 M196 90 V44 M140 48 H206 M146 56 H200" stroke="#5a4428" stroke-width="5"/>
      ${[[80, 150], [96, 146], [214, 154], [316, 152]].map(([x, y]) => `<g fill="#4a3a22"><circle cx="${x}" cy="${y - 24}" r="5"/><path d="M${x - 7} ${y} L${x - 5} ${y - 18} L${x + 5} ${y - 18} L${x + 7} ${y}Z"/><path d="M${x - 10} ${y - 28} L${x} ${y - 36} L${x + 10} ${y - 28}Z"/></g>`).join('')}
      <rect width="400" height="220" fill="url(#g-grain)" opacity=".4"/><path d="M0 30 L400 40M120 0 L140 220" stroke="#fff" stroke-width="1" opacity=".25"/>`, '0 0 400 220')}</div>`;
  }

  Object.assign(window.Art, { oldPhoto, codSkeleton, codMissing, reportDoc, barrelBoard, loreCard, barrelUV, barrelMarks, cctvFrames, glyph, substPerm, spectreKey });
})();
