/* Места преступлений: виды от первого лица, viewBox 0 0 960 540.
   Функция сцены получает карту решённых улик и меняет картинку по ходу дела. */
(function () {
  const { svg, INK } = Art;
  const VB = '0 0 960 540';
  let UQ = 0;
  // локальные id внутри картинки делаем уникальными: иначе ссылка url(#…) может попасть в скрытый экран
  const uniq = str => { const n = ++UQ; return str.replace(/id="([a-z]{1,2}-[\w-]+)"/g, (m, id) => `id="${id}_${n}"`).replace(/url\(#([a-z]{1,2}-[\w-]+)\)/g, (m, id) => /^g-/.test(id) ? m : `url(#${id}_${n})`); };
  const R = (a, b) => a + Math.random() * (b - a);
  // дождь за окном: косые штрихи
  const rainLines = (x, y, w, h, n, col, seed) => {
    let s = '', k = seed || 1;
    const rnd = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, l = 8 + rnd() * 18; s += `M${px.toFixed(1)} ${py.toFixed(1)}l${(-l * 0.25).toFixed(1)} ${l.toFixed(1)}`; }
    return `<path d="${s}" stroke="${col || '#9fb4d8'}" stroke-width="1.2" opacity=".45"/>`;
  };
  const place = (svgStr, x, y, w, h) => Art.put(Art.inner(svgStr), (/viewBox="([^"]+)"/.exec(svgStr) || [0, '0 0 240 300'])[1], x, y, w, h);
  const marker = (x, y, n) => `<g transform="translate(${x} ${y})"><path d="M-14 0 L0 -22 L14 0Z" fill="#f2c522" stroke="${INK}" stroke-width="2"/><path d="M-14 0 L-8 6 L8 6 L14 0" fill="#b58f12" stroke="${INK}" stroke-width="2"/><text y="-4" text-anchor="middle" font-family="Oswald, sans-serif" font-size="13" font-weight="700" fill="${INK}">${n}</text></g>`;
  const vignette = id => `<radialGradient id="${id}" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".75"/></radialGradient>`;
  const salt = (pts) => pts.map(([x, y, r]) => `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r * 0.8}L${x - r} ${y}Z" fill="#fbfbf5" opacity=".9"/>`).join('');

  /* маленький скелет трески для тарелки на сцене */
  function miniCod(cx, cy, s) {
    let h = `<g transform="translate(${cx} ${cy}) scale(${s})" stroke="#f1e8d0" stroke-linecap="round" fill="none">`;
    h += `<path d="M-60 0 L58 0" stroke-width="5"/>`;
    for (let i = 0; i < 12; i++) { const x = -48 + i * 9; h += `<path d="M${x} -2 L${x + 6} -15M${x} 2 L${x + 4} ${i < 6 ? 17 : 12}" stroke-width="2.6"/>`; }
    h += `<path d="M-60 0 Q-74 -14 -86 -4 Q-80 8 -60 6Z" fill="#e8dcc0" stroke="#6a5a3c" stroke-width="2"/><circle cx="-74" cy="-4" r="3" fill="#2a2a2a" stroke="none"/>`;
    h += `<path d="M58 0 L74 -14 L70 0 L74 14Z" fill="#e8dcc0" stroke-width="2"/></g>`;
    return h;
  }

  /* ================= КУХНЯ КАВАБАТЫ ================= */
  function kitchen(sol) {
    sol = sol || {};
    return uniq(svg(`<defs>
      <linearGradient id="k-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a41"/><stop offset="1" stop-color="#3f4c4c"/></linearGradient>
      <linearGradient id="k-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3424"/><stop offset="1" stop-color="#21160f"/></linearGradient>
      <radialGradient id="k-lamp" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="#ffd89a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd89a" stop-opacity="0"/></radialGradient>
      <linearGradient id="k-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset="1" stop-color="#23264a"/></linearGradient>
      <linearGradient id="k-fridge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e1c9"/><stop offset=".7" stop-color="#c9c0a6"/><stop offset="1" stop-color="#9b937c"/></linearGradient>
      <linearGradient id="k-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4f30"/><stop offset="1" stop-color="#4e301c"/></linearGradient>
      ${vignette('k-vig')}</defs>
      <rect width="960" height="540" fill="#151820"/>
      <!-- стены -->
      <path d="M0 0 H720 V330 H0Z" fill="url(#k-wall)"/>
      <path d="M720 0 L960 0 L960 540 L720 330Z" fill="#26313a"/>
      <path d="M0 0 H960 V26 H0Z" fill="#20140c"/><path d="M0 26 H720" stroke="#4a3626" stroke-width="5"/>
      <path d="M720 0 V330" stroke="#111" stroke-width="4"/>
      <!-- телевизор на тумбе -->
      <rect x="20" y="268" width="156" height="66" fill="#3a2a1d" stroke="${INK}" stroke-width="3"/><path d="M28 300 H168" stroke="#22170f" stroke-width="3"/>
      <rect x="26" y="160" width="142" height="110" rx="10" fill="#2a2a2c" stroke="${INK}" stroke-width="3"/>
      <rect x="38" y="172" width="104" height="84" rx="14" fill="#3b78c8"/>
      <rect x="38" y="172" width="104" height="84" rx="14" fill="url(#g-scan)" opacity=".5"/>
      <path d="M60 238 L80 214 L104 226 L124 204" stroke="#f3d34a" stroke-width="5" fill="none"/><circle cx="88" cy="194" r="9" fill="#f6e7b0"/>
      <rect x="40" y="244" width="100" height="10" fill="#c8432f"/>
      <circle cx="154" cy="190" r="5" fill="#777"/><circle cx="154" cy="208" r="5" fill="#777"/>
      <path d="M80 160 L60 120M110 160 L132 116" stroke="#888" stroke-width="2.5"/>
      <rect x="26" y="160" width="142" height="110" rx="10" fill="#7cb4ff" opacity=".08" filter="url(#g-soft6)"/>
      <!-- фото выпуска -->
      <rect x="212" y="108" width="84" height="68" fill="#5b3e28" stroke="${INK}" stroke-width="3"/><rect x="220" y="116" width="68" height="52" fill="#cbbd9a"/>
      <g fill="#6e5c44">${Array.from({ length: 10 }, (_, i) => `<circle cx="${228 + (i % 5) * 13}" cy="${132 + Math.floor(i / 5) * 18}" r="4.5"/><rect x="${224 + (i % 5) * 13}" y="${137 + Math.floor(i / 5) * 18}" width="9" height="8"/>`).join('')}</g>
      <!-- окно с дождём и неоном -->
      <rect x="322" y="70" width="222" height="182" fill="#3a2718" stroke="${INK}" stroke-width="4"/>
      <rect x="332" y="80" width="202" height="162" fill="url(#k-win)"/>
      <g opacity=".9"><rect x="342" y="140" width="52" height="102" fill="#141633"/><rect x="400" y="120" width="70" height="122" fill="#0f112a"/><rect x="476" y="150" width="58" height="92" fill="#171a3a"/>
        <g fill="#f2c46b" opacity=".8">${[[350, 152], [362, 168], [350, 196], [410, 132], [430, 160], [452, 132], [486, 164], [508, 190]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="9"/>`).join('')}</g>
        <rect x="414" y="176" width="40" height="16" rx="3" fill="#ff4f8a" filter="url(#g-soft3)" opacity=".9"/><rect x="486" y="120" width="16" height="44" rx="3" fill="#33e0d0" filter="url(#g-soft3)" opacity=".8"/></g>
      ${rainLines(332, 80, 202, 162, 60, '#c0d4ff', 7)}
      <path d="M433 80 V242M332 160 H534" stroke="#3a2718" stroke-width="6"/>
      <!-- столешница и мойка -->
      <rect x="232" y="252" width="372" height="18" fill="#9aa2a3" stroke="${INK}" stroke-width="3"/>
      <rect x="232" y="270" width="372" height="62" fill="#5b4330" stroke="${INK}" stroke-width="3"/>
      <path d="M356 270 V332M480 270 V332" stroke="${INK}" stroke-width="2"/><rect x="300" y="294" width="20" height="5" fill="#c9b07a"/><rect x="410" y="294" width="20" height="5" fill="#c9b07a"/><rect x="530" y="294" width="20" height="5" fill="#c9b07a"/>
      <path d="M380 252 V226 Q380 214 392 214 H404" stroke="#b9c1c2" stroke-width="5" fill="none"/>
      <rect x="250" y="226" width="40" height="26" fill="#d8d0b8" stroke="${INK}" stroke-width="2"/><path d="M256 236h28" stroke="#c8432f" stroke-width="3"/>
      <ellipse cx="560" cy="246" rx="26" ry="8" fill="#2c2c2c"/><path d="M536 246 Q536 220 560 220 Q584 220 584 246Z" fill="#c8c8c0" stroke="${INK}" stroke-width="2"/>
      <!-- холодильник -->
      <rect x="604" y="72" width="104" height="340" rx="10" fill="url(#k-fridge)" stroke="${INK}" stroke-width="3"/>
      <path d="M604 192 H708" stroke="${INK}" stroke-width="3"/><rect x="690" y="110" width="7" height="56" rx="3" fill="#8a826c"/><rect x="690" y="214" width="7" height="90" rx="3" fill="#8a826c"/>
      <path d="M628 120 l8 -14 l8 14 l-12 -8 h16Z" fill="#e0b52c" stroke="${INK}" stroke-width="1.5"/>
      <path d="M626 236 q14 -10 28 0 q-14 10 -28 0Z" fill="#4b7fb0" stroke="${INK}" stroke-width="1.5"/><path d="M654 236 l8 -6 v12Z" fill="#4b7fb0"/>
      <rect x="640" y="256" width="40" height="52" fill="#f5f1e6" stroke="${INK}" stroke-width="1.5" transform="rotate(4 660 282)"/>
      <path d="M646 268h28M646 278h22M646 288h26" stroke="#888" stroke-width="2" transform="rotate(4 660 282)"/>
      <!-- полка с телефоном и блокнотом (правая стена) -->
      <path d="M744 240 L884 226 L884 236 L744 252Z" fill="#5b4330" stroke="${INK}" stroke-width="2.5"/>
      <path d="M770 236 Q768 206 794 204 L832 202 Q852 204 850 230Z" fill="#cfc5ad" stroke="${INK}" stroke-width="2.5"/>
      <path d="M776 206 Q808 188 846 202 L846 210 Q808 198 776 214Z" fill="#b9af97" stroke="${INK}" stroke-width="2"/>
      <path d="M850 220 Q880 240 868 270 Q856 300 880 320" stroke="#3a3a3a" stroke-width="2.5" fill="none"/>
      <g transform="rotate(-6 812 212)"><rect x="788" y="182" width="52" height="40" fill="#f6f1e2" stroke="${INK}" stroke-width="2"/><path d="M790 186 h48" stroke="#c8432f" stroke-width="3"/><path d="M794 196h40M794 204h40M794 212h40" stroke="#c9c1ae" stroke-width="1.2"/></g>
      <path d="M846 190 L866 166" stroke="#e2b23a" stroke-width="4" stroke-linecap="round"/>
      <!-- сёдзи в комнату с татами -->
      <path d="M884 120 L960 108 L960 540 L884 420Z" fill="#e9e2cc" stroke="${INK}" stroke-width="3"/>
      <path d="M884 180 L960 172M884 240 L960 236M884 300 L960 300M884 360 L960 364M922 114 L922 480" stroke="#7a6a50" stroke-width="2"/>
      <!-- пол -->
      <path d="M0 330 H720 L960 540 H0Z" fill="url(#k-floor)"/>
      <g stroke="#2a1a10" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<path d="M${i * 72} 330 L${i * 96 - 48} 540"/>`).join('')}</g>
      <path d="M0 380 H760M0 450 H840" stroke="#2a1a10" stroke-width="1.5" opacity=".6"/>
      <!-- меловой контур: человек упал на бок, рука вытянута к столу -->
      <path d="M44 540 Q52 512 70 500 Q66 488 72 478 Q84 466 98 474 Q106 482 104 494 Q122 490 140 484 L196 472 Q210 466 224 470 L262 476 Q276 478 278 486 Q276 494 262 494 L222 492 Q208 498 196 504 Q222 512 250 520 Q290 528 316 540" fill="none" stroke="#f2efe6" stroke-width="4" stroke-dasharray="12 6" stroke-linecap="round" opacity=".85"/>
      <path d="M112 540 Q130 520 160 516 Q190 516 210 530 Q222 538 226 540" fill="none" stroke="#f2efe6" stroke-width="4" stroke-dasharray="12 6" opacity=".7"/>
      <!-- свет лампы -->
      <path d="M470 0 V64" stroke="#111" stroke-width="3"/>
      <path d="M436 66 Q470 54 504 66 L516 108 Q470 120 424 108Z" fill="#f4e7c8" stroke="${INK}" stroke-width="3"/>
      <path d="M440 82 H500M434 96 H508" stroke="#cdbf9e" stroke-width="2"/>
      <path d="M424 108 L120 540 H820 L516 108Z" fill="url(#k-lamp)"/>
      <!-- стол-тябудай -->
      <ellipse cx="460" cy="414" rx="246" ry="76" fill="#2a1a10"/>
      <rect x="300" y="420" width="22" height="70" fill="#3a2414" stroke="${INK}" stroke-width="2"/><rect x="600" y="420" width="22" height="70" fill="#3a2414" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="460" cy="400" rx="246" ry="76" fill="url(#k-table)" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="440" cy="390" rx="180" ry="44" fill="#9a6a42" opacity=".25"/>
      <!-- тарелка с рыбой -->
      <ellipse cx="465" cy="354" rx="90" ry="31" fill="#000" opacity=".35"/>
      <ellipse cx="465" cy="352" rx="88" ry="30" fill="#1d2a48" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="465" cy="352" rx="80" ry="26" fill="none" stroke="#c9a066" stroke-width="2"/><ellipse cx="465" cy="352" rx="70" ry="21" fill="#24345a"/>
      ${miniCod(468, 350, 0.72)}
      <path d="M430 360 q10 4 20 0 q-6 6 -20 0Z" fill="#d9b48a" opacity=".7"/>
      ${salt([[396, 380, 3], [384, 388, 2.5], [372, 395, 3], [356, 402, 2], [342, 410, 3], [552, 364, 2.5], [566, 372, 2]])}
      <!-- миска риса, чашка, палочки -->
      <path d="M330 362 Q330 394 362 394 Q394 394 394 362Z" fill="#2f3a60" stroke="${INK}" stroke-width="2.5"/><ellipse cx="362" cy="362" rx="32" ry="10" fill="#f4f1ea" stroke="${INK}" stroke-width="2"/>
      <path d="M560 396 L620 374 L630 386 L572 410Z" fill="#7e9a7a" stroke="${INK}" stroke-width="2.5"/><ellipse cx="626" cy="380" rx="7" ry="10" fill="#2a3a2a" transform="rotate(-20 626 380)"/>
      <ellipse cx="596" cy="414" rx="40" ry="9" fill="#9b7a3c" opacity=".55"/>
      <path d="M520 400 L600 430M526 394 L604 422" stroke="#c9a66b" stroke-width="4" stroke-linecap="round"/>
      <!-- папка с отчётом -->
      <g transform="rotate(-8 668 390)"><rect x="612" y="362" width="112" height="56" fill="#d8b56a" stroke="${INK}" stroke-width="2.5"/><path d="M612 362 L640 352 L680 352 L690 362" fill="#c9a55a" stroke="${INK}" stroke-width="2"/>
        <rect x="626" y="374" width="64" height="12" fill="#f6f1e2"/><text x="658" y="384" font-family="Oswald, sans-serif" font-size="9" text-anchor="middle" fill="#c8432f">ПОЛИЦИЯ</text></g>
      ${marker(330, 444, 1)}${marker(548, 414, 2)}${marker(704, 446, 3)}
      <rect width="960" height="540" fill="url(#k-vig)"/>
      <rect width="960" height="540" fill="url(#g-grain)" opacity=".18"/>`, VB, 'scene-svg'));
  }

  /* ================= РЫБНАЯ ЛАВКА МУРАКАМИ ================= */
  function fishshop(sol) {
    sol = sol || {};
    // рыба: тупая голова, хвостовой стебель, вильчатый хвост, плавники, жаберная крышка, чешуя
    const fish = (x, y, l, col, flip, dark) => {
      const h = l * 0.24, hl = l / 2, d = dark || '#3a4a5a';
      let sc = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) sc += `<path d="M${(-hl * 0.35 + i * l * 0.13).toFixed(1)} ${(-h * 0.25 + j * h * 0.45).toFixed(1)} q${(l * 0.04).toFixed(1)} ${(h * 0.18).toFixed(1)} 0 ${(h * 0.36).toFixed(1)}" stroke="${d}" stroke-width=".9" fill="none" opacity=".45"/>`;
      return `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">
        <path d="M${-hl * 0.1} ${-h * 0.95} Q${hl * 0.15} ${-h * 1.6} ${hl * 0.45} ${-h * 0.7}Z" fill="${col}" stroke="${INK}" stroke-width="1.5"/>
        <path d="M${hl * 0.15} ${h * 0.8} Q${hl * 0.35} ${h * 1.35} ${hl * 0.55} ${h * 0.55}Z" fill="${col}" stroke="${INK}" stroke-width="1.5"/>
        <path d="M${hl * 0.72} ${-h * 0.25} L${hl + 16} ${-h * 1.1} Q${hl + 8} 0 ${hl + 16} ${h * 1.1} L${hl * 0.72} ${h * 0.25}Z" fill="${col}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${hl * 0.8} 0 L${hl + 12} ${-h * 0.7}M${hl * 0.8} 0 L${hl + 12} ${h * 0.7}M${hl * 0.8} 0 L${hl + 10} 0" stroke="${d}" stroke-width=".8" opacity=".6"/>
        <path d="M${-hl} 0 Q${-hl + 2} ${-h * 0.95} ${-hl * 0.3} ${-h} Q${hl * 0.4} ${-h * 0.95} ${hl * 0.78} ${-h * 0.25} L${hl * 0.78} ${h * 0.25} Q${hl * 0.4} ${h * 0.9} ${-hl * 0.3} ${h * 0.95} Q${-hl + 2} ${h * 0.9} ${-hl} 0Z" fill="${col}" stroke="${INK}" stroke-width="2"/>
        <path d="M${-hl * 0.85} ${h * 0.35} Q${-hl * 0.2} ${h * 0.95} ${hl * 0.6} ${h * 0.25}" fill="#f4f6f2" opacity=".55"/>
        <path d="M${-hl * 0.7} ${-h * 0.45} Q0 ${-h * 0.85} ${hl * 0.6} ${-h * 0.2}" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>
        ${sc}
        <path d="M${-hl * 0.42} 0 Q${-hl * 0.1} ${-h * 0.08} ${hl * 0.7} 0" stroke="${d}" stroke-width="1" fill="none" opacity=".55"/>
        <path d="M${-hl * 0.55} ${-h * 0.8} Q${-hl * 0.4} 0 ${-hl * 0.55} ${h * 0.8}" stroke="${INK}" stroke-width="1.6" fill="none"/>
        <path d="M${-hl * 0.45} ${h * 0.15} Q${-hl * 0.2} ${h * 0.4} ${-hl * 0.15} ${h * 0.75} Q${-hl * 0.35} ${h * 0.5} ${-hl * 0.45} ${h * 0.15}Z" fill="${col}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="${-hl * 0.76}" cy="${-h * 0.28}" r="${Math.max(2.6, h * 0.2)}" fill="#e9e3c8" stroke="${INK}" stroke-width="1.2"/><circle cx="${-hl * 0.76}" cy="${-h * 0.28}" r="${Math.max(1.4, h * 0.11)}" fill="#111"/><circle cx="${-hl * 0.78}" cy="${-h * 0.32}" r=".9" fill="#fff"/>
        <path d="M${-hl} ${h * 0.05} Q${-hl * 0.9} ${h * 0.18} ${-hl * 0.8} ${h * 0.12}" stroke="${INK}" stroke-width="1.3" fill="none"/></g>`;
    };
    const barrel = (x, y, w, h, num, open) => `<g>
      <path d="M${x} ${y} Q${x - 8} ${y + h / 2} ${x} ${y + h} L${x + w} ${y + h} Q${x + w + 8} ${y + h / 2} ${x + w} ${y}Z" fill="#7a5532" stroke="${INK}" stroke-width="3"/>
      ${[0.1, 0.5, 0.9].map(t => `<path d="M${x - (t === 0.5 ? 8 : 4)} ${y + h * t} H${x + w + (t === 0.5 ? 8 : 4)}" stroke="#2b2b2b" stroke-width="6"/>`).join('')}
      ${[1, 2, 3, 4].map(i => `<path d="M${x + i * w / 5} ${y} Q${x + i * w / 5 + (i - 2.5) * 3} ${y + h / 2} ${x + i * w / 5} ${y + h}" stroke="#4e341c" stroke-width="2"/>`).join('')}
      <ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="12" fill="${open ? '#f4f2ea' : '#6a4a2c'}" stroke="${INK}" stroke-width="3"/>
      ${open ? `<path d="M${x + 10} ${y - 2} Q${x + w / 2} ${y - 18} ${x + w - 10} ${y - 2}" fill="#fffef8" stroke="#c9c6ba" stroke-width="2"/>` : ''}
      <rect x="${x + w / 2 - 16}" y="${y + h * 0.26}" width="32" height="40" fill="#f2ead2" stroke="${INK}" stroke-width="2"/>
      <text x="${x + w / 2}" y="${y + h * 0.26 + 30}" text-anchor="middle" font-family="Noto Serif JP, serif" font-size="26" font-weight="700" fill="#1a1a1a">${num}</text></g>`;
    return uniq(svg(`<defs>
      <linearGradient id="f-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2717"/><stop offset="1" stop-color="#5a3c22"/></linearGradient>
      <linearGradient id="f-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4448"/><stop offset="1" stop-color="#161b1e"/></linearGradient>
      <linearGradient id="f-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ef" stop-opacity=".35"/><stop offset="1" stop-color="#6fb3c4" stop-opacity=".15"/></linearGradient>
      <radialGradient id="f-bulb"><stop offset="0" stop-color="#ffe3a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe3a8" stop-opacity="0"/></radialGradient>
      ${vignette('f-vig')}</defs>
      <rect width="960" height="540" fill="url(#f-wall)"/>
      <g stroke="#2a1a0e" stroke-width="3">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 62} 0 V300"/>`).join('')}</g>
      <path d="M0 0 H960 V22 H0Z" fill="#20140b"/><path d="M0 36 H960" stroke="#20140b" stroke-width="10"/>
      <!-- доска бочек -->
      <rect x="330" y="46" width="282" height="88" fill="#d9c79c" stroke="${INK}" stroke-width="3"/>
      <rect x="336" y="52" width="270" height="76" fill="none" stroke="#7a5a32" stroke-width="2"/>
      <text x="350" y="78" font-family="Noto Serif JP, serif" font-size="20" font-weight="700" fill="#1a1a1a">五</text><text x="376" y="76" font-family="Oswald, sans-serif" font-size="13" fill="#333">скумбрия</text>
      <text x="350" y="102" font-family="Noto Serif JP, serif" font-size="20" font-weight="700" fill="#1a1a1a">六</text><text x="376" y="100" font-family="Oswald, sans-serif" font-size="13" fill="#333">треска · до 12.XI</text>
      <text x="350" y="124" font-family="Noto Serif JP, serif" font-size="20" font-weight="700" fill="#b0241c">七</text><text x="376" y="122" font-family="Oswald, sans-serif" font-size="13" fill="#b0241c">треска · новая соль!</text>
      <path d="M520 62 l60 0 M520 76 l48 0" stroke="#7a5a32" stroke-width="2"/>
      <!-- полки за прилавком -->
      <rect x="120" y="168" width="200" height="10" fill="#2a1a0e"/><rect x="620" y="168" width="230" height="10" fill="#2a1a0e"/>
      ${[140, 170, 200, 236, 270].map((x, i) => `<rect x="${x}" y="${128 - i % 2 * 10}" width="22" height="${40 + i % 2 * 10}" rx="3" fill="${['#2f5d3a', '#7a2a24', '#d9c79c', '#2a3f66', '#5d3a6a'][i]}" stroke="${INK}" stroke-width="2"/>`).join('')}
      ${[640, 680, 720, 770, 810].map((x, i) => `<rect x="${x}" y="${132 - i % 3 * 8}" width="${26 + i % 2 * 8}" height="${36 + i % 3 * 8}" fill="${['#f0e6cc', '#203a30', '#c8432f', '#f0e6cc', '#3d5a80'][i]}" stroke="${INK}" stroke-width="2"/>`).join('')}
      <!-- рыбацкий флаг -->
      <path d="M40 40 L40 150" stroke="#2a1a0e" stroke-width="4"/><path d="M42 44 H110 L104 140 H42Z" fill="#e8e1cf" stroke="${INK}" stroke-width="2"/><path d="M42 70 H108M42 96 H106" stroke="#c8432f" stroke-width="10"/><circle cx="76" cy="122" r="11" fill="#2a5b9a"/>
      <!-- красный фонарь -->
      <path d="M232 22 V48" stroke="#111" stroke-width="3"/><ellipse cx="232" cy="80" rx="30" ry="36" fill="#c8302a" stroke="${INK}" stroke-width="3"/>
      <path d="M204 66 Q232 60 260 66M202 80 H262M204 94 Q232 100 260 94" stroke="#8a1c18" stroke-width="2" fill="none"/><rect x="216" y="42" width="32" height="8" fill="#1a1a1a"/><rect x="216" y="112" width="32" height="8" fill="#1a1a1a"/>
      <text x="232" y="90" text-anchor="middle" font-family="Noto Serif JP, serif" font-size="28" font-weight="700" fill="#1a0c0a">魚</text>
      <ellipse cx="232" cy="80" rx="60" ry="60" fill="#ff5a3a" opacity=".12" filter="url(#g-soft6)"/>
      <!-- полка с кошкой и кассой -->
      <rect x="20" y="282" width="190" height="14" fill="#2a1a0e" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(66 246)"><path d="M-24 34 Q-28 0 -16 -14 L-20 -32 L-6 -20 Q0 -22 6 -20 L20 -32 L16 -14 Q28 0 24 34Z" fill="#f6f2ea" stroke="${INK}" stroke-width="2.5"/><path d="M14 -6 L26 -34 L34 -30 L22 -2Z" fill="#f6f2ea" stroke="${INK}" stroke-width="2"/>
        <path d="M-10 -6 q4 -4 8 0M2 -6 q4 -4 8 0" stroke="#111" stroke-width="2" fill="none"/><path d="M-24 6 H24" stroke="#c8302a" stroke-width="5"/><circle cx="0" cy="12" r="5" fill="#e2b23a" stroke="${INK}" stroke-width="1.5"/><ellipse cx="0" cy="24" rx="12" ry="7" fill="#e2b23a" stroke="${INK}" stroke-width="1.5"/></g>
      <path d="M112 282 L118 236 L196 236 L204 282Z" fill="#b8892e" stroke="${INK}" stroke-width="2.5"/><rect x="128" y="214" width="56" height="24" fill="#c99b3a" stroke="${INK}" stroke-width="2"/>
      <g fill="#f2ead2" stroke="${INK}" stroke-width="1">${Array.from({ length: 10 }, (_, i) => `<circle cx="${130 + (i % 5) * 14}" cy="${250 + Math.floor(i / 5) * 14}" r="4.5"/>`).join('')}</g>
      <!-- лампочки -->
      ${[200, 480, 760].map(x => `<path d="M${x} 0 V70" stroke="#111" stroke-width="2"/><circle cx="${x}" cy="80" r="11" fill="#ffefc4" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="80" r="80" fill="url(#f-bulb)"/>`).join('')}
      <!-- весы на цепи -->
      <path d="M560 0 V150" stroke="#777" stroke-width="2"/><circle cx="560" cy="176" r="26" fill="#e8e1cf" stroke="${INK}" stroke-width="3"/><path d="M560 176 L572 160" stroke="#c8302a" stroke-width="3"/>
      <path d="M538 210 Q560 232 582 210Z" fill="#9aa2a3" stroke="${INK}" stroke-width="2"/><path d="M546 202 L538 210M574 202 L582 210" stroke="#777" stroke-width="2"/>
      <!-- Мураками за прилавком -->
      ${place(Art.murakami(), 552, 86, 176, 220)}
      <!-- постер Сумоиста: Мураками — болельщик -->
      <g transform="rotate(2 910 100)">${place(Art.posterSumo(), 866, 34, 84, 123)}<rect x="866" y="34" width="84" height="123" fill="none" stroke="#1a1008" stroke-width="2"/><circle cx="908" cy="38" r="3" fill="#c9a066"/></g>
      <!-- прилавок-витрина -->
      <path d="M100 288 H760 L770 312 H90Z" fill="#c9d1d4" stroke="${INK}" stroke-width="3"/>
      <rect x="96" y="312" width="670" height="110" fill="#2b3a40" stroke="${INK}" stroke-width="3"/>
      <rect x="106" y="320" width="650" height="92" fill="#e9f6f8"/>
      <g fill="#ffffff" stroke="#c9e6ec" stroke-width="1">${Array.from({ length: 46 }, (_, i) => `<path d="M${110 + (i * 47) % 640} ${390 + (i * 13) % 20} l10 -6 l10 6 l-10 6Z"/>`).join('')}</g>
      ${fish(170, 360, 90, '#8aa3b8')}${fish(290, 368, 80, '#6f8fa8', true)}${fish(410, 356, 96, '#9db2c4')}${fish(520, 370, 70, '#c9584a', false, '#7a2a24')}
      <path d="M600 352 h90 v30 h-90Z" fill="#a8243a" stroke="${INK}" stroke-width="2"/><path d="M600 362 h90M600 372 h90" stroke="#d65a6a" stroke-width="2"/>
      <path d="M706 380 q14 -36 30 0 q-4 10 -15 8 q-11 2 -15 -8Z" fill="#e8b8c8" stroke="${INK}" stroke-width="2"/>
      <rect x="106" y="320" width="650" height="92" fill="url(#f-glass)"/>
      <path d="M120 326 L190 410M330 326 L380 410" stroke="#fff" stroke-width="3" opacity=".35"/>
      <!-- книга заказов и счёты -->
      <g transform="rotate(-3 494 300)"><path d="M424 294 L494 300 L494 344 L420 338Z" fill="#f2ead2" stroke="${INK}" stroke-width="2.5"/><path d="M494 300 L566 292 L570 336 L494 344Z" fill="#ece2c6" stroke="${INK}" stroke-width="2.5"/>
        <path d="M430 306 l56 4M430 314 l56 4M430 322 l56 4M430 330 l50 4M502 306 l58 -6M502 314 l58 -6M502 322 l58 -6M502 330 l46 -5" stroke="#7a6a50" stroke-width="1.5"/><path d="M494 300 V344" stroke="${INK}" stroke-width="2"/></g>
      <rect x="330" y="288" width="78" height="20" fill="#4a2a14" stroke="${INK}" stroke-width="2"/><g fill="#e9d9b0">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${336 + i * 6}" cy="${294 + (i % 3) * 3}" rx="2.6" ry="2"/>`).join('')}</g>
      <!-- бочки -->
      ${barrel(880, 298, 80, 150, '六', false)}
      ${barrel(742, 300, 118, 140, '七', true)}
      <path d="M734 292 L760 220 L800 230 L776 300Z" fill="#6a4a2c" stroke="${INK}" stroke-width="3"/>
      ${sol.barrel ? `<rect x="742" y="290" width="118" height="20" fill="#b48cff" opacity=".25" filter="url(#g-soft6)"/>` : ''}
      <!-- корзина с обрывками -->
      <path d="M176 340 L286 340 L276 418 L186 418Z" fill="#9b7a4a" stroke="${INK}" stroke-width="3"/>
      <g stroke="#6a5030" stroke-width="2">${[352, 366, 380, 394, 408].map(y => `<path d="M${178 + (y - 340) * 0.12} ${y} H${284 - (y - 340) * 0.12}"/>`).join('')}</g>
      <g fill="#f2ead2" stroke="${INK}" stroke-width="1.5"><path d="M196 344 L206 316 L216 320 L208 346Z"/><path d="M222 342 L236 310 L246 314 L234 344Z"/><path d="M254 344 L262 322 L272 326 L266 346Z"/></g>
      <!-- пол -->
      <path d="M0 420 H960 V540 H0Z" fill="url(#f-floor)"/>
      <ellipse cx="420" cy="480" rx="120" ry="16" fill="#9fc4d0" opacity=".12"/><ellipse cx="760" cy="500" rx="80" ry="10" fill="#ffd89a" opacity=".1"/>
      <rect x="420" y="500" width="120" height="14" fill="#0c0f10" stroke="#30383b" stroke-width="2"/><path d="M430 500 v14M442 500 v14M454 500 v14M466 500 v14M478 500 v14M490 500 v14M502 500 v14M514 500 v14M526 500 v14" stroke="#30383b" stroke-width="2"/>
      <rect width="960" height="540" fill="url(#f-vig)"/>
      <rect width="960" height="540" fill="url(#g-grain)" opacity=".18"/>`, VB, 'scene-svg'));
  }

  /* ================= ЗАКУСОЧНАЯ «СВОБОДА» ================= */
  function diner(sol) {
    sol = sol || {};
    const stool = x => `<g><rect x="${x - 4}" y="410" width="8" height="70" fill="#c9d1d6" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="482" rx="22" ry="6" fill="#8a9298" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="404" rx="28" ry="10" fill="#c8302a" stroke="${INK}" stroke-width="3"/><path d="M${x - 28} 404 Q${x} 418 ${x + 28} 404" fill="#8a1c18"/><ellipse cx="${x - 8}" cy="400" rx="10" ry="3" fill="#ff7a6a" opacity=".5"/></g>`;
    return uniq(svg(`<defs>
      <linearGradient id="d-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dfc4"/><stop offset="1" stop-color="#c9bc9a"/></linearGradient>
      <linearGradient id="d-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset=".5" stop-color="#8f9aa2"/><stop offset="1" stop-color="#dfe6ea"/></linearGradient>
      <linearGradient id="d-juke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".5" stop-color="#ff6a3a"/><stop offset="1" stop-color="#b8242a"/></linearGradient>
      <pattern id="d-check" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#e9e6dd"/><rect width="30" height="30" fill="#1a1a1c"/><rect x="30" y="30" width="30" height="30" fill="#1a1a1c"/></pattern>
      ${vignette('d-vig')}</defs>
      <rect width="960" height="540" fill="url(#d-wall)"/>
      <rect y="200" width="960" height="18" fill="#c8302a"/><rect y="222" width="960" height="6" fill="#2f8f8a"/>
      <g stroke="#bfb291" stroke-width="1.5">${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 40} 228 V300"/>`).join('')}<path d="M0 252 H960M0 276 H960"/></g>
      <!-- неон под потолком -->
      <rect x="0" y="0" width="960" height="24" fill="#2a2a30"/><rect x="20" y="22" width="920" height="5" rx="2" fill="#ff5a9a"/><rect x="20" y="20" width="920" height="9" rx="4" fill="#ff5a9a" opacity=".35" filter="url(#g-soft3)"/>
      <!-- меню -->
      <rect x="120" y="58" width="282" height="98" fill="#17191d" stroke="#c9d1d6" stroke-width="5"/>
      <text x="261" y="80" text-anchor="middle" font-family="Oswald, sans-serif" font-size="16" fill="#ffd34a" letter-spacing="3">МЕНЮ</text>
      <g font-family="Oswald, sans-serif" font-size="13" fill="#f2efe6"><text x="134" y="102">Бургер «Герой»</text><text x="134" y="120">Fish &amp; chips (треска)</text><text x="134" y="138">Рамэн «Свобода»</text><text x="134" y="152" font-size="11" fill="#ffd34a">Пирог с бататом — как у бабушки</text>
        <text x="388" y="102" text-anchor="end">680</text><text x="388" y="120" text-anchor="end">720</text><text x="388" y="138" text-anchor="end">650</text></g>
      <path d="M134 116 H310" stroke="#c8302a" stroke-width="2"/>
      <!-- камера и часы -->
      <path d="M494 0 V40" stroke="#333" stroke-width="5"/><rect x="458" y="40" width="72" height="34" rx="5" fill="#ececec" stroke="${INK}" stroke-width="3" transform="rotate(12 494 57)"/>
      <circle cx="520" cy="72" r="11" fill="#111" stroke="${INK}" stroke-width="2"/><circle cx="520" cy="72" r="5" fill="#3a6cff"/><circle cx="470" cy="50" r="3" fill="#ff2a2a"/>
      <circle cx="590" cy="90" r="30" fill="#fbf8ef" stroke="#c9d1d6" stroke-width="6"/><circle cx="590" cy="90" r="30" fill="none" stroke="${INK}" stroke-width="2"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M590 64 V69" stroke="#333" stroke-width="2" transform="rotate(${i * 30} 590 90)"/>`).join('')}
      <path d="M590 90 L590 70" stroke="#111" stroke-width="3" transform="rotate(2 590 90)"/><path d="M590 90 L590 76" stroke="#111" stroke-width="4" transform="rotate(242 590 90)"/>
      <!-- окно раздачи на кухню -->
      <rect x="560" y="132" width="196" height="120" fill="#2a2420" stroke="#c9d1d6" stroke-width="6"/>
      <rect x="570" y="142" width="176" height="100" fill="#3a3028"/><path d="M570 142 H746" stroke="#ff9a3a" stroke-width="8" opacity=".55" filter="url(#g-soft3)"/>
      <path d="M600 150 H716" stroke="#777" stroke-width="3"/>${[620, 650, 690].map(x => `<rect x="${x}" y="150" width="18" height="26" fill="#f6f1e2" stroke="#333" stroke-width="1"/>`).join('')}
      <!-- Кэн за стойкой -->
      ${place(Art.ken(), 548, 98, 160, 200)}
      <!-- старое фото на правой стене -->
      <rect x="760" y="120" width="102" height="90" fill="#3a2414" stroke="${INK}" stroke-width="3"/><rect x="768" y="128" width="86" height="64" fill="#c9ab7a"/>
      <path d="M768 176 H854 V192 H768Z" fill="#a8885a"/><path d="M776 172 L790 150 L800 172M806 172 L822 140 L838 172" fill="#8a6a42"/><path d="M776 160 h10M814 150 h14" stroke="#6a4a2a" stroke-width="2"/>
      <rect x="768" y="128" width="86" height="64" fill="url(#g-ht)" opacity=".2"/><path d="M768 198 H854" stroke="#c9ab7a" stroke-width="3"/>
      <!-- плакаты героев -->
      ${place(Art.posterZenith(), 876, 92, 76, 111)}<rect x="876" y="92" width="76" height="111" fill="none" stroke="#c9d1d6" stroke-width="3"/>
      <g transform="rotate(-3 70 120)">${place(Art.posterStein(), 26, 60, 84, 123)}<rect x="26" y="60" width="84" height="123" fill="none" stroke="#c9d1d6" stroke-width="3"/></g>
      <!-- задняя стойка: кофемашина, пирог -->
      <rect x="250" y="226" width="84" height="64" fill="#9aa2a8" stroke="${INK}" stroke-width="3"/><rect x="262" y="238" width="60" height="18" fill="#202428"/><path d="M276 256 V276M306 256 V276" stroke="${INK}" stroke-width="4"/>
      <rect x="350" y="250" width="22" height="40" fill="#c8d6e0" stroke="${INK}" stroke-width="2"/>
      <!-- стойка -->
      <path d="M150 290 H960 V318 H136Z" fill="#c8302a" stroke="${INK}" stroke-width="3"/>
      <path d="M140 310 H960" stroke="url(#d-chrome)" stroke-width="10"/>
      <path d="M150 318 H960 V398 H150Z" fill="#e9e1cf" stroke="${INK}" stroke-width="3"/>
      <g stroke="#c9bc9a" stroke-width="3">${Array.from({ length: 14 }, (_, i) => `<path d="M${170 + i * 58} 322 V394"/>`).join('')}</g>
      <path d="M150 392 H960" stroke="url(#d-chrome)" stroke-width="10"/>
      <path d="M420 288 Q420 236 460 236 Q500 236 500 288Z" fill="#dff1f6" opacity=".55" stroke="${INK}" stroke-width="2.5"/><path d="M428 288 Q440 260 460 260 Q480 260 492 288Z" fill="#d88a3a" stroke="${INK}" stroke-width="2"/><path d="M434 280 l52 0" stroke="#f6c46a" stroke-width="3"/>
      <rect x="520" y="268" width="26" height="22" fill="url(#d-chrome)" stroke="${INK}" stroke-width="2"/><rect x="726" y="270" width="18" height="22" rx="3" fill="#f2efe6" stroke="${INK}" stroke-width="2"/><rect x="750" y="270" width="18" height="22" rx="3" fill="#2a2a2a" stroke="${INK}" stroke-width="2"/>
      ${[400, 500, 600, 700, 800, 900].map(stool).join('')}
      <!-- музыкальный автомат -->
      <path d="M50 400 V270 Q50 216 102 216 Q154 216 154 270 V400Z" fill="#3a2a22" stroke="${INK}" stroke-width="3"/>
      <path d="M60 396 V272 Q60 226 102 226 Q144 226 144 272 V396" fill="none" stroke="url(#d-juke)" stroke-width="9"/>
      <rect x="74" y="262" width="56" height="40" rx="4" fill="#f6e7b0" stroke="${INK}" stroke-width="2"/><path d="M80 274 h44M80 284 h40M80 294 h36" stroke="#8a6a42" stroke-width="2"/>
      <g stroke="#ffd34a" stroke-width="3" opacity=".9">${[318, 334, 350, 366].map(y => `<path d="M74 ${y} H130"/>`).join('')}</g>
      <path d="M50 270 Q50 216 102 216 Q154 216 154 270" fill="none" stroke="#ff9a3a" stroke-width="14" opacity=".3" filter="url(#g-soft6)"/>
      <!-- кабинка и третий столик -->
      <path d="M150 336 Q150 316 172 316 H406 Q428 316 428 336 V420 H150Z" fill="#a8222a" stroke="${INK}" stroke-width="3"/>
      <g stroke="#7a161c" stroke-width="3">${[200, 250, 300, 350, 400].map(x => `<path d="M${x} 322 V418"/>`).join('')}</g>
      <path d="M180 410 H420 L440 446 H160Z" fill="#e8e1cf" stroke="${INK}" stroke-width="3"/><path d="M160 446 H440" stroke="url(#d-chrome)" stroke-width="8"/>
      <rect x="290" y="446" width="20" height="60" fill="url(#d-chrome)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(70 236 426)"><rect x="224" y="418" width="16" height="24" rx="4" fill="#f4f7f9" stroke="${INK}" stroke-width="2"/><rect x="224" y="412" width="16" height="8" fill="#c9d1d6" stroke="${INK}" stroke-width="2"/></g>
      ${salt([[256, 428, 3], [270, 430, 2.5], [284, 427, 3], [298, 429, 2.5], [312, 426, 2], [326, 428, 3], [340, 426, 2]])}
      <rect x="360" y="416" width="30" height="24" fill="#e9eef2" stroke="${INK}" stroke-width="2"/><path d="M362 416 L376 404 L388 416" fill="none" stroke="#9aa2a8" stroke-width="2"/>
      ${marker(206, 438, 3)}
      <path d="M140 470 L470 400" stroke="#f2c522" stroke-width="14"/><path d="M140 470 L470 400" stroke="${INK}" stroke-width="14" stroke-dasharray="30 30" opacity=".85"/>
      <text transform="translate(260 450) rotate(-12)" font-family="Oswald, sans-serif" font-size="11" fill="#f2c522">ПОЛИЦИЯ · НЕ ПЕРЕСЕКАТЬ</text>
      <!-- пол в клетку -->
      <path d="M0 470 L960 450 V540 H0Z" fill="url(#d-check)"/>
      <path d="M0 470 L960 450" stroke="${INK}" stroke-width="3"/>
      <rect y="450" width="960" height="90" fill="#000" opacity=".25"/>
      ${sol.cook ? `<g transform="translate(700 380)"><path d="M0 0 L120 -8 L124 20 L4 28Z" fill="#c9d1d6" stroke="${INK}" stroke-width="2"/><path d="M10 8 L114 0M8 16 L116 10" stroke="#e2b23a" stroke-width="4"/><text x="60" y="-14" text-anchor="middle" font-family="Oswald, sans-serif" font-size="12" fill="#c8302a">НЕ ОТКРЫВАТЬ!</text></g>` : ''}
      <rect width="960" height="540" fill="url(#d-vig)"/>
      <rect width="960" height="540" fill="url(#g-grain)" opacity=".15"/>`, VB, 'scene-svg'));
  }

  /* ================= ГАВАНЬ, СТРОЙКА ================= */
  function harbor(sol) {
    sol = sol || {};
    const STELE = 'ЗОВИ САЙО ПО ИМЕНИ И ЗАПРИ В КИПАРИС', pm = Art.substPerm(STELE, 5), chars = STELE.replace(/\s/g, '').split('');
    const glyphs = chars.slice(0, 16).map((ch, i) => `<g transform="translate(${232 + (i % 2) * 44} ${196 + Math.floor(i / 2) * 23}) scale(.56)">${Art.glyph(pm[ch], '#e8604a').replace(/<\/?svg[^>]*>/g, '')}</g>`).join('');
    const ghostOn = sol.booth && !sol.capture;
    return uniq(svg(`<defs>
      <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1c"/><stop offset=".6" stop-color="#1c2042"/><stop offset="1" stop-color="#2e2440"/></linearGradient>
      <linearGradient id="h-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3c8" stop-opacity=".45"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></linearGradient>
      <linearGradient id="h-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2c33"/><stop offset="1" stop-color="#0c0d11"/></linearGradient>
      <linearGradient id="h-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8f8c"/><stop offset=".6" stop-color="#5f6461"/><stop offset="1" stop-color="#3e4240"/></linearGradient>
      <radialGradient id="h-ghost"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".6" stop-color="#d8f2f4" stop-opacity=".45"/><stop offset="1" stop-color="#d8f2f4" stop-opacity="0"/></radialGradient>
      <pattern id="h-fence" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 L22 22M22 0 L0 22" stroke="#9aa3ad" stroke-width="1.6" opacity=".55"/></pattern>
      ${vignette('h-vig')}</defs>
      <rect width="960" height="540" fill="url(#h-sky)"/>
      <path d="M140 540 L320 0 H420 L180 540Z" fill="url(#h-beam)" opacity=".6"/><path d="M860 540 L700 0 H600 L820 540Z" fill="url(#h-beam)" opacity=".5"/>
      <!-- каркас башни и кран -->
      <g stroke="#3a4050" stroke-width="5" fill="none">${[20, 70, 120].map(x => `<path d="M${x} 0 V250"/>`).join('')}${[20, 60, 100, 140, 180, 220].map(y => `<path d="M20 ${y} H120"/>`).join('')}<path d="M20 20 L70 60 L120 20M20 100 L70 140 L120 100M20 180 L70 220 L120 180"/></g>
      <circle cx="70" cy="8" r="5" fill="#ff3a3a"/><circle cx="70" cy="8" r="14" fill="#ff3a3a" opacity=".3"/>
      <path d="M150 60 L700 30" stroke="#3a4050" stroke-width="6"/><path d="M150 76 L700 30" stroke="#3a4050" stroke-width="2"/><path d="M520 40 V120" stroke="#666" stroke-width="2"/><rect x="508" y="120" width="24" height="16" fill="#e2b23a"/>
      <!-- море и огни города -->
      <path d="M760 250 H960 V300 H740Z" fill="#141a33"/>
      <g fill="#f2c46b" opacity=".7">${Array.from({ length: 18 }, (_, i) => `<rect x="${770 + i * 10}" y="${236 - (i % 4) * 8}" width="4" height="${6 + (i % 3) * 4}"/>`).join('')}</g>
      <path d="M760 270 H960" stroke="#3a4a80" stroke-width="1" opacity=".6"/>
      <!-- забор -->
      <rect x="0" y="232" width="960" height="96" fill="url(#h-fence)"/><path d="M0 232 H960M0 328 H960" stroke="#7a838d" stroke-width="3"/>
      ${[0, 160, 320, 480, 640, 800, 960].map(x => `<path d="M${x} 222 V330" stroke="#6a737d" stroke-width="5"/>`).join('')}
      <!-- прожекторы -->
      <path d="M120 330 V140" stroke="#444" stroke-width="6"/><rect x="100" y="124" width="40" height="22" fill="#d9d9d9" stroke="${INK}" stroke-width="2"/>
      <path d="M880 330 V150" stroke="#444" stroke-width="6"/><rect x="860" y="134" width="40" height="22" fill="#d9d9d9" stroke="${INK}" stroke-width="2"/>
      <!-- земля -->
      <path d="M0 320 H960 V540 H0Z" fill="url(#h-ground)"/>
      <ellipse cx="300" cy="460" rx="140" ry="18" fill="#fff3c8" opacity=".1"/><ellipse cx="760" cy="430" rx="120" ry="14" fill="#ffd36a" opacity=".12"/>
      <!-- забор стройки с плакатами героев -->
      <rect x="430" y="226" width="190" height="104" fill="#1b2140" stroke="${INK}" stroke-width="3"/>
      <text x="525" y="242" text-anchor="middle" font-family="Dela Gothic One, Oswald, sans-serif" font-size="10" fill="#f2cd52" textLength="176" lengthAdjust="spacingAndGlyphs">БАШНЯ ГЕРОЕВ · ОТКРЫТИЕ ВЕСНОЙ</text>
      ${place(Art.posterZenith({ noText: true }), 438, 248, 52, 76)}${place(Art.posterSumo({ noText: true }), 499, 248, 52, 76)}${place(Art.posterStein({ noText: true }), 560, 248, 52, 76)}
      <path d="M430 300 L620 300" stroke="#000" stroke-width="0" /><rect x="430" y="226" width="190" height="104" fill="url(#g-grain)" opacity=".25"/>
      <path d="M470 250 L486 318M590 260 L566 320" stroke="#0c0d16" stroke-width="2" opacity=".5"/>
      <!-- обгоревшие столбы склада -->
      ${[[150, 190, 180], [394, 236, 140], [176, 250, 110]].map(([x, y, h]) => `<path d="M${x} ${y + h} L${x + 2} ${y + 18} L${x + 5} ${y + 4} L${x + 9} ${y + 14} L${x + 13} ${y} L${x + 17} ${y + 12} L${x + 21} ${y + 6} L${x + 24} ${y + h}Z" fill="#1a1512" stroke="${INK}" stroke-width="2"/><path d="M${x + 4} ${y + 30} l8 3 l6 -2M${x + 3} ${y + 60} l10 4M${x + 6} ${y + 90} l12 -3" stroke="#3a2a20" stroke-width="2" fill="none"/><path d="M${x + 3} ${y + 20} L${x + 5} ${y + h}" stroke="#4a3426" stroke-width="2"/><path d="M${x + 6} ${y + 14} l4 6 l4 -4" stroke="#ff7a3a" stroke-width="1.5" fill="none" opacity=".5"/>`).join('')}
      <!-- стела -->
      <path d="M214 390 L214 196 Q214 160 268 160 Q322 160 322 196 L322 390Z" fill="url(#h-stone)" stroke="${INK}" stroke-width="3"/>
      <path d="M200 390 H336 V404 H200Z" fill="#4a4e4c" stroke="${INK}" stroke-width="2"/>
      ${glyphs}
      <path d="M210 186 Q268 204 326 186" stroke="#c9b48a" stroke-width="6" fill="none"/><path d="M226 194 l-4 30 l8 -10 l4 14M300 196 l4 26 l-8 -8" stroke="#f2ead2" stroke-width="3" fill="none"/>
      <path d="M250 300 l12 -20 l8 22" stroke="#2a2e2c" stroke-width="2" fill="none"/>
      <!-- Спектр у стелы -->
      ${place(Art.svg(Art.spectreFull(), '0 0 240 620'), 330, 232, 96, 248)}
      <!-- будка сторожа -->
      <rect x="640" y="190" width="164" height="190" fill="#e6e8ea" stroke="${INK}" stroke-width="3"/>
      <path d="M630 190 H814 L804 176 H640Z" fill="#9aa2a8" stroke="${INK}" stroke-width="3"/>
      <rect x="656" y="214" width="70" height="56" fill="${sol.booth ? '#ffd36a' : '#ffe08a'}" stroke="${INK}" stroke-width="3"/>
      ${sol.booth ? `<path d="M664 266 l10 -30 l6 22 l8 -26 l6 30" stroke="#f4efe0" stroke-width="3" fill="none"/>` : Art.put(Art.inner(Art.terada()), '50 60 140 112', 657, 215, 68, 54)}
      <rect x="740" y="226" width="50" height="154" fill="#c9cdd1" stroke="${INK}" stroke-width="3"/><circle cx="748" cy="306" r="3.5" fill="#333"/>
      ${sol.booth ? `<path d="M748 250 l30 10M752 280 l26 -6M746 330 l34 8" stroke="#444" stroke-width="2"/><path d="M740 380 Q765 370 790 380" stroke="#e9fbff" stroke-width="5" opacity=".8" filter="url(#g-soft3)"/>` : ''}
      <rect x="664" y="284" width="62" height="18" fill="#f2c522" stroke="${INK}" stroke-width="2"/><text x="695" y="297" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#111">ОХРАНА</text>
      <rect x="656" y="320" width="44" height="30" fill="#c9cdd1" stroke="${INK}" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${660 + i * 8} 324 V346" stroke="#8a9096" stroke-width="2"/>`).join('')}
      <path d="M656 214 H726M691 214 V270M656 242 H726" stroke="#5a5f66" stroke-width="3"/><path d="M640 196 H804" stroke="#b9bec4" stroke-width="3"/>
      <rect x="752" y="300" width="10" height="5" rx="2" fill="#555"/><path d="M748 238 h34 v20 h-34Z" fill="none" stroke="#9aa0a8" stroke-width="2"/>
      <ellipse cx="722" cy="380" rx="120" ry="14" fill="#000" opacity=".4"/>
      ${sol.booth ? place(Art.terada(), 810, 282, 76, 95) : ''}
      <path d="M796 372 H896 V386 H796Z" fill="#8a9096" stroke="${INK}" stroke-width="2.5"/><path d="M806 386 H890 V398 H806Z" fill="#6f757c" stroke="${INK}" stroke-width="2.5"/>
      <!-- призрак над будкой -->
      ${ghostOn ? `<g opacity=".93">${place(Art.svg(Art.sayoFull(), '0 0 260 420'), 532, 18, 124, 200)}</g>` : ''}
      <!-- ящик со шкатулкой -->
      <path d="M404 404 L560 400 L566 476 L398 480Z" fill="#7a5532" stroke="${INK}" stroke-width="3"/>${[418, 432, 446, 460].map(y => `<path d="M${401 + (y - 404) * -0.08} ${y} L${563 + (y - 404) * 0.08} ${y - 3}" stroke="#5a3d22" stroke-width="1.5"/>`).join('')}
      <path d="M404 404 L566 476M560 400 L398 480" stroke="#5a3d22" stroke-width="7" opacity=".85"/><path d="M404 404 L560 400 L566 476 L398 480Z" fill="none" stroke="#4e341c" stroke-width="8"/>
      ${[[408, 408], [554, 404], [404, 474], [560, 470]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#2a2a2a"/>`).join('')}<path d="M412 470 L470 466" stroke="#c9a066" stroke-width="1" opacity=".5"/>
      ${box(484, 392, !!sol.hako)}
      <!-- дождь -->
      ${rainLines(0, 0, 960, 520, 160, '#b9c8ff', 3)}
      <rect width="960" height="540" fill="url(#h-vig)"/>
      <rect width="960" height="540" fill="url(#g-grain)" opacity=".16"/>`, VB, 'scene-svg'));
  }

  /* шкатулка-химицу-бако с узором ёсэги */
  function box(cx, by, open) {
    const tile = (x, y, w, h, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${['#c9a066', '#7a4a26', '#e6cfa0', '#5a3418'][i % 4]}"/>`;
    let t = '';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) t += tile(cx - 48 + i * 12, by - 30 + j * 10, 12, 10, i + j * 2);
    return `<g>${open ? `<path d="M${cx - 50} ${by - 34} L${cx - 40} ${by - 70} L${cx + 56} ${by - 64} L${cx + 50} ${by - 30}Z" fill="#c9a066" stroke="${INK}" stroke-width="2.5"/>` : ''}
      <path d="M${cx - 52} ${by - 32} L${cx + 52} ${by - 32} L${cx + 52} ${by} L${cx - 52} ${by}Z" fill="#5a3418" stroke="${INK}" stroke-width="3"/>${t}
      <path d="M${cx - 52} ${by - 32} L${cx - 40} ${by - 44} L${cx + 64} ${by - 44} L${cx + 52} ${by - 32}Z" fill="${open ? '#2a1a0e' : '#e6cfa0'}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M${cx + 52} ${by - 32} L${cx + 64} ${by - 44} L${cx + 64} ${by - 12} L${cx + 52} ${by}Z" fill="#7a4a26" stroke="${INK}" stroke-width="2.5"/>
      ${open ? `<rect x="${cx - 20}" y="${by - 46}" width="30" height="12" fill="#f6f1e2" stroke="#c8302a" stroke-width="2"/>` : ''}</g>`;
  }

  /* ================= ФОНЫ ДЛЯ СЮЖЕТНЫХ СТРАНИЦ ================= */
  function skyline(w, base, col, seed) {
    let k = seed, out = '';
    const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
    for (let x = -12; x < w;) {
      const bw = Math.floor(32 + rnd() * 68), h = Math.floor(76 + rnd() * 177);
      const side = Math.round(bw * .27), front = bw - side;
      let warm = '', cold = '', balconies = '';
      for (let y = 12; y < h - 8; y += 13) {
        if (rnd() < .24) balconies += `M0 ${y+6}h${front}v3H0Z`;
        for (let i = 4; i < front - 6; i += 8) {
          const a = rnd(), pane = `M${i} ${y}h5v${a < .14 ? 5 : 2}h-5Z`;
          if (a < .16) warm += pane;
          else if (a < .43) cold += pane;
        }
      }
      out += `<g transform="translate(${x} ${base-h})">
        <path d="M0 ${h}V0H6V-7H${side}V0H${bw}V${h}Z" fill="${col}"/>
        <path d="M0 1H${front}V${h}H0Z" fill="#8ca0e3" opacity=".12"/>
        <path d="M0 1H${front}M5 -7H${side}M${front} 0V${h}" stroke="#a5bde3" opacity=".4"/>
        ${rnd() < .46 ? '<path d="M12 -6V-42M6 -26h13M7 -30h10" stroke="#151a31" stroke-width="1.6"/><circle cx="12" cy="-42" r="1.4" fill="#ff7977"/>' : ''}
        <path d="${balconies}" fill="#080c21" opacity=".52"/>
        <path d="${cold}" fill="#8dbceb" opacity=".5"/>
        <path d="${warm}" fill="#ffbf7b" opacity=".8"/>
      </g>`;
      x += bw - 1;
    }
    return out;
  }

  const BG = {
    city: () => `<defs>
      <linearGradient id="b-sky" x2="0" y2="1"><stop stop-color="#111931"/><stop offset=".38" stop-color="#405187"/><stop offset=".7" stop-color="#b37184"/><stop offset="1" stop-color="#382545"/></linearGradient>
      <radialGradient id="b-halo"><stop stop-color="#fffceb"/><stop offset=".29" stop-color="#bde8ff" stop-opacity=".66"/><stop offset=".52" stop-color="#78a6fb" stop-opacity=".28"/><stop offset="1" stop-color="#75baff" stop-opacity="0"/></radialGradient>
      <linearGradient id="b-cloud" x2="0" y2="1"><stop stop-color="#1c2451"/><stop offset="1" stop-color="#6c78a9" stop-opacity=".12"/></linearGradient>
    </defs>
      <rect width="960" height="540" fill="url(#b-sky)"/>
      <circle cx="808" cy="110" r="224" fill="url(#b-halo)"/>
      <circle cx="808" cy="110" r="57" fill="#fff8e3"/>
      <path d="M756 99Q760 77 780 66L778 76L793 81L782 91L785 102L802 110L794 124L776 121L767 111Z M827 66L839 75L832 89L820 82Z M841 136L854 130L839 149L819 156Z" fill="#e2cdbc" opacity=".44"/>
      <path d="M960 42Q924 35 905 61Q877 61 857 82L784 90L901 89L843 99L960 96ZM0 80Q249 4 371 53Q419 45 475 106Q542 78 569 128Q611 115 665 142L816 151L706 156L762 165L430 182L0 214Z" fill="url(#b-cloud)"/>
      <path d="M960 96L849 100L933 100M522 141L617 138L691 146L614 144L648 149M710 162L883 159L790 165" fill="#b4cbff" opacity=".72"/>
      ${skyline(960, 454, '#30375b', 5)}
      <rect y="210" width="960" height="245" fill="url(#b-halo)" opacity=".23"/>
      ${skyline(960, 540, '#10162d', 11)}
      <path d="M0 26Q364 196 960 9M0 32Q364 232 960 10M0 46Q380 281 960 18" stroke="#101127" stroke-width="1.6" fill="none" opacity=".82"/>
      <g transform="translate(323 171) rotate(-4)">
        <path d="M12 158V223L102 156V219L12 158M-6 160H120" stroke="#111322" stroke-width="6" fill="none"/>
        <rect width="116" height="164" fill="#16192a"/>${place(Art.posterZenith(), 4, 4, 108, 156)}
        <path d="M12 0v-8h16M78 0v-8h16" stroke="#191a29" stroke-width="5"/>
        <path d="M19 -5h11M85 -5h11" stroke="#ffd792" stroke-width="3"/>
      </g>
      ${rainLines(0, 0, 960, 540, 190, '#cbdfff', 5)}`,
    office: () => `<rect width="960" height="540" fill="#2a1f1a"/><rect x="0" y="420" width="960" height="120" fill="#1a120e"/>
      <rect x="560" y="60" width="330" height="260" fill="#0d1230" stroke="#3a2a20" stroke-width="10"/>${Array.from({ length: 12 }, (_, i) => `<rect x="566" y="${66 + i * 21}" width="318" height="9" fill="#c9b48a" opacity=".55"/>`).join('')}
      <rect x="600" y="150" width="40" height="20" fill="#ff4f8a" opacity=".7" filter="url(#g-soft3)"/>
      <rect x="80" y="60" width="200" height="140" fill="#e9dfc4" stroke="#3a2a20" stroke-width="6"/><text x="180" y="96" text-anchor="middle" font-family="Oswald, sans-serif" font-size="16" fill="#1a1a1a">ВЕЛИКИЙ СПЕКТР</text><text x="180" y="116" text-anchor="middle" font-family="Oswald, sans-serif" font-size="11" fill="#555">ЛОВИТ НЕУЛОВИМОГО · 1974</text><rect x="100" y="126" width="160" height="60" fill="#9a8a6a"/>
      <path d="M300 420 L340 300 H720 L760 420Z" fill="#4a3022" stroke="#111" stroke-width="4"/><path d="M640 300 V250 L700 230" stroke="#2a2a2a" stroke-width="5" fill="none"/><path d="M680 220 L730 236 L716 256 L670 240Z" fill="#2f5d3a" stroke="#111" stroke-width="2"/><ellipse cx="660" cy="320" rx="90" ry="20" fill="#ffe08a" opacity=".25"/>
      <path d="M880 420 V140" stroke="#3a2a20" stroke-width="6"/><path d="M880 150 Q846 170 850 260 L910 260 Q914 170 880 150Z" fill="#8a7b5e" stroke="#111" stroke-width="3"/>`,
    phone: () => `<rect width="960" height="540" fill="#16202e"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 130}" y="60" width="110" height="300" fill="#1d2a3c" stroke="#0c121c" stroke-width="4"/>`).join('')}
      <rect x="0" y="380" width="960" height="160" fill="#2a2630"/><path d="M0 380 H960" stroke="#111" stroke-width="5"/>
      <g transform="translate(700 330)"><rect x="-70" y="0" width="160" height="60" rx="10" fill="#2a2a2a" stroke="#111" stroke-width="3"/><path d="M-60 0 Q-60 -40 0 -40 Q60 -40 60 0" fill="#3a3a3a" stroke="#111" stroke-width="3"/></g>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${560 + i * 22}" y="${300 - i * 4}" width="80" height="12" fill="#e9dfc4" stroke="#333" transform="rotate(${i * 3 - 6} 600 300)"/>`).join('')}
      ${rainLines(0, 60, 960, 300, 90, '#9fb4d8', 9)}`,
    street: () => `<defs><linearGradient id="b-sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1028"/><stop offset="1" stop-color="#3a2a48"/></linearGradient></defs><rect width="960" height="540" fill="url(#b-sky2)"/>
      ${skyline(960, 380, '#181c38', 21)}
      <path d="M0 380 H960 V540 H0Z" fill="#1c1e26"/><path d="M0 440 H960" stroke="#f2c522" stroke-width="4" stroke-dasharray="40 30" opacity=".6"/>
      ${[140, 480, 820].map(x => `<path d="M${x} 400 V90" stroke="#2a2420" stroke-width="10"/><path d="M${x - 40} 110 H${x + 40}M${x - 30} 130 H${x + 30}" stroke="#2a2420" stroke-width="6"/>`).join('')}
      <path d="M0 120 Q140 150 300 118 Q480 150 640 116 Q820 150 960 120M0 136 Q140 168 300 132 Q480 166 640 132 Q820 166 960 136" stroke="#111" stroke-width="2" fill="none"/>
      ${[260, 380, 600, 720].map(x => `<ellipse cx="${x}" cy="200" rx="16" ry="20" fill="#c8302a"/><ellipse cx="${x}" cy="200" rx="40" ry="40" fill="#ff5a3a" opacity=".15"/>`).join('')}
      ${place(Art.posterSumo(), 660, 236, 74, 108)}${place(Art.posterStein(), 744, 230, 78, 114)}<rect x="40" y="300" width="80" height="90" fill="#d9d9d9" stroke="#111" stroke-width="3"/><rect x="50" y="310" width="60" height="40" fill="#3ab0e0"/><text x="80" y="296" text-anchor="middle" font-family="Oswald, sans-serif" font-size="14" fill="#f2efe6">ЧЕКПЕК</text>
      ${rainLines(0, 0, 960, 540, 130, '#b9c8ff', 13)}`,
    harborNight: () => `<defs><linearGradient id="b-sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1c"/><stop offset="1" stop-color="#2e2440"/></linearGradient></defs><rect width="960" height="540" fill="url(#b-sky3)"/>
      <path d="M0 300 H960 V540 H0Z" fill="#0f1530"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 70} ${320 + (i % 3) * 30} h40" stroke="#4a5a9a" stroke-width="2" opacity=".5"/>`).join('')}
      <path d="M0 380 L620 380 L620 400 L0 400Z" fill="#2a2420"/>${[60, 200, 340, 480, 600].map(x => `<path d="M${x} 400 V540" stroke="#1a1410" stroke-width="12"/>`).join('')}
      <g transform="translate(-300 0)"><path d="M760 300 V160 L790 150 L820 160 V300Z" fill="#d9d4c6" stroke="#111" stroke-width="3"/><path d="M766 200 H814M764 250 H816" stroke="#c8302a" stroke-width="8"/><path d="M780 150 L790 110 L800 150" fill="#c8302a" stroke="#111" stroke-width="2"/><circle cx="790" cy="138" r="6" fill="#fff3c8"/><path d="M790 132 L1000 70 V200Z" fill="#fff3c8" opacity=".13"/><path d="M790 132 L560 80 V190Z" fill="#fff3c8" opacity=".08"/></g>
      ${rainLines(0, 0, 960, 540, 110, '#b9c8ff', 17)}`,
    shelf: () => `<rect width="960" height="540" fill="#2a1f1a"/>${[120, 260, 400].map(y => `<rect x="120" y="${y}" width="720" height="16" fill="#4a3022" stroke="#111" stroke-width="3"/>`).join('')}
      ${Array.from({ length: 12 }, (_, i) => { const x = 150 + (i % 6) * 112, y = [120, 260][Math.floor(i / 6)]; return `<g transform="translate(${x} ${y - 60})">${['#c9a066', '#7a4a26', '#5a3418', '#e6cfa0'].map((c, j) => `<rect x="${j * 20}" y="0" width="20" height="60" fill="${c}" opacity="${0.7 + (i % 3) * 0.1}"/>`).join('')}<rect width="80" height="60" fill="none" stroke="#111" stroke-width="3"/><rect x="20" y="22" width="40" height="14" fill="#f6f1e2" stroke="#c8302a" stroke-width="2"/></g>`; }).join('')}
      <ellipse cx="480" cy="0" rx="300" ry="200" fill="#ffe08a" opacity=".12"/>`
  };

  // портрет героя в заданной рамке (x, y, ширина, высота); data-who и data-side нужны Live для живого лица
  function portraitAt(key, mood, x, y, w, h, side, flip) {
    if (!key || !Art[key]) return '';
    const inner = Art[key]({ mood }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<g transform="translate(${x} ${y})${flip ? ` translate(${w} 0) scale(-1 1)` : ''}"><svg class="pt" data-who="${key}" data-side="${side}" width="${w}" height="${h}" viewBox="0 0 240 300">${inner}</svg></g>`;
  }
  // страница истории: фон + портреты слева/справа; кадры с особым ракурсом рисует Cine
  function page(p) {
    if (window.Cine && Cine.handles(p)) return Cine.page(p, { BG, portraitAt, svg, uniq, VB, INK });
    const put = (key, mood, x, flip, k, y, side) => {
      if (!key || !Art[key]) return '';
      k = k || 1;
      const w = 330 * k, h = 412 * k;
      return portraitAt(key, mood, x, y != null ? y : 540 - h + 22, w, h, side, flip);
    };
    const t = p.layout === 'title';
    return uniq(svg(`<g data-cam="bg">${(BG[p.bg] || BG.city)()}</g><g data-cam="mid">${put(p.left, p.leftMood, t ? 423 : 40, false, t ? 1.18 : 1, null, 'left')}${put(p.right, p.rightMood, t ? 660 : 590, true, t ? .96 : 1, null, 'right')}</g><rect width="960" height="540" fill="url(#g-grain)" opacity=".08"/>`, VB, 'story-svg').replace('<svg ', `<svg preserveAspectRatio="${t ? 'xMax' : 'xMid'}YMid slice" `));
  }

  Object.assign(window.Art, { kitchen, fishshop, diner, harbor, box, page, portraitAt, BG, rainLines, marker });
})();
