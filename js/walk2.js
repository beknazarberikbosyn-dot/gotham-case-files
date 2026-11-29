/* Тэцумити: вокзальный район. Главный вокзал, эстакада, вход в метро, переезд.
   Слои рисуются инструментами Walk.kit; улица (двери и вывески) — в drawStreet. */
(function () {
  if (!window.Walk) return;
  const K = Walk.kit, { W, H, GROUND, PAR, mk, rng, P, text, textW, neonColumn, poster, windowLit } = K;
  const WORLD = 1460;
  const begin = (w) => { const c = mk(w, H); K.ctx = c.getContext('2d'); return c; };
  const midW = Math.ceil(W + (WORLD - W) * PAR.mid) + 8, farW = Math.ceil(W + (WORLD - W) * PAR.far) + 8;
  const DECK = 98; // уровень эстакады в среднем слое

  /* ---------- небо: ночь с оранжевым заревом сортировочной станции ---------- */
  function sky() {
    const c = begin(W), C = K.ctx;
    const gr = C.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#070a1e'); gr.addColorStop(0.5, '#181a3c'); gr.addColorStop(0.8, '#3d2a44'); gr.addColorStop(1, '#6a3a3a');
    C.fillStyle = gr; C.fillRect(0, 0, W, H);
    const r = rng(19);
    for (let i = 0; i < 34; i++) P(r() * W, r() * 60, 1, 1, r() < 0.3 ? '#cfd8ff' : '#5a6298');
    // узкий месяц
    for (let y = -7; y <= 7; y++) { const w = Math.round(Math.sqrt(49 - y * y)); P(52 - w, 26 + y, w, 1, '#efe7cf'); }
    for (let y = -6; y <= 6; y++) { const w = Math.round(Math.sqrt(36 - y * y)); P(54 - w, 26 + y, w + 1, 1, '#121434'); }
    return c;
  }

  /* ---------- дальний слой: башня вокзала с часами, башня «Рюто», жилые кварталы ---------- */
  function far() {
    const c = begin(farW), r = rng(31);
    let x = 0;
    while (x < farW) {
      const bw = 8 + Math.floor(r() * 20), bh = 20 + Math.floor(r() * 42), top = 126 - bh;
      P(x, top, bw, H - top, '#171b40');
      for (let i = 0; i < bw * bh / 36; i++) if (r() < 0.45) P(x + 1 + Math.floor(r() * (bw - 2)), top + 2 + Math.floor(r() * (bh - 4)), 1, 1, r() < 0.8 ? '#e2ad58' : '#7fd8ff');
      x += bw + 1;
    }
    // башня вокзала с часами
    const tx = 118;
    P(tx, 40, 24, 92, '#232848'); P(tx + 2, 34, 20, 6, '#232848'); P(tx + 6, 26, 12, 8, '#2a3058'); P(tx + 11, 18, 2, 8, '#8a90a8');
    for (let y = 0; y < 10; y++) { const w = Math.round(Math.sqrt(36 - (y - 5) * (y - 5)) * 1.1); P(tx + 12 - w, 44 + y, w * 2, 1, '#f2e2a8'); }
    P(tx + 12, 45, 1, 5, '#2a2018'); P(tx + 12, 49, 3, 1, '#2a2018');
    for (let y = 62; y < 128; y += 5) for (let k = 0; k < 4; k++) if ((y + k) % 3) P(tx + 3 + k * 5, y, 2, 2, '#ffd98a');
    // башня «Рюто» — стекло и красный маяк
    const rx = 232;
    P(rx, 14, 22, 118, '#1c2440'); P(rx + 22, 22, 6, 110, '#141a30'); P(rx + 8, 6, 6, 8, '#1c2440'); P(rx + 10, 2, 2, 4, '#8a90a8');
    for (let y = 18; y < 128; y += 3) P(rx + 2, y, 18, 1, (y % 9) ? '#26305a' : '#3a4a80');
    P(rx + 2, 20, 18, 8, '#0e1228'); text('РЮТО', rx + 3, 22, '#ff4a4a');
    return c;
  }

  /* ---------- средний слой: дома, крыши с баками, эстакада ---------- */
  // три крыши, откуда смотрит человек в чёрном (x — в координатах среднего слоя)
  const ROOFS = [[214, 52], [468, 46], [722, 56]];
  function mid() {
    const c = begin(midW), r = rng(57), cols = ['#ff4f8a', '#33e0d0', '#ffd34a', '#ff7a3a', '#b48cff'];
    let x = 0;
    while (x < midW) {
      const bw = 24 + Math.floor(r() * 34), bh = 46 + Math.floor(r() * 44), top = 132 - bh;
      const col = ['#1d2146', '#22264e', '#191c3e'][Math.floor(r() * 3)];
      P(x, top, bw, H - top, col);
      for (let y = top + 4; y < DECK - 2; y += 6) for (let k = x + 3; k < x + bw - 3; k += 5) if (r() < 0.35) P(k, y, 2, 3, r() < 0.7 ? '#d9a54e' : '#5a6aa8');
      if (r() < 0.4) neonColumn(x + 3 + Math.floor(r() * (bw - 12)), top + 5, 2 + Math.floor(r() * 3), cols[Math.floor(r() * cols.length)], Math.floor(r() * 9999));
      x += bw + 2 + Math.floor(r() * 5);
    }
    // крыши-наблюдательные: плоская крыша, бак для воды, антенна
    ROOFS.forEach(([rx, ry], i) => {
      P(rx - 22, ry, 46, H - ry, ['#1b1e42', '#20234a', '#1a1d40'][i]); P(rx - 24, ry - 2, 50, 2, '#14163a');
      for (let y = ry + 6; y < DECK - 2; y += 6) for (let k = rx - 18; k < rx + 20; k += 6) if ((k + y + i) % 4 === 0) P(k, y, 2, 3, '#d9a54e');
      const bx = rx + (i % 2 ? -18 : 8);
      P(bx + 1, ry - 6, 1, 6, '#3a2f2a'); P(bx + 8, ry - 6, 1, 6, '#3a2f2a'); P(bx, ry - 15, 10, 9, '#4a3a2e'); P(bx + 1, ry - 18, 8, 3, '#4a3a2e'); P(bx, ry - 11, 10, 1, '#2e241e');
      P(rx + (i % 2 ? 14 : -16), ry - 14, 1, 14, '#5a5f74'); P(rx + (i % 2 ? 11 : -19), ry - 12, 7, 1, '#5a5f74');
    });
    // щиты героев (только постеры — сами герои сюда не приходят)
    [[330, 18, 'stein'], [590, 14, 'zenith']].forEach(([px, py, k]) => { P(px + 6, py + 44, 2, DECK - py - 44, '#2a2d48'); P(px + 22, py + 44, 2, DECK - py - 44, '#2a2d48'); poster('mid', k, px, py, 30, 44); });
    // эстакада: настил, ограждение, арки и опоры
    P(0, DECK, midW, 8, '#3a3f58'); P(0, DECK, midW, 1, '#6a7090'); P(0, DECK + 8, midW, 2, '#22263a');
    for (let k = 0; k < midW; k += 4) P(k, DECK - 3, 1, 3, '#4a5070');
    P(0, DECK - 3, midW, 1, '#5a6080');
    for (let k = 8; k < midW; k += 44) {
      P(k, DECK + 10, 6, H - DECK - 10, '#2a2e46'); P(k + 1, DECK + 10, 1, H - DECK - 10, '#3a3f5a');
      for (let a = 0; a < 38; a++) { const yy = DECK + 10 + Math.round(10 - Math.sqrt(Math.max(0, 100 - (a - 19) * (a - 19) * 0.28))); P(k + 6 + a, DECK + 10, 1, yy - DECK - 10, '#2a2e46'); }
    }
    // столбы контактной сети на эстакаде
    for (let k = 20; k < midW; k += 88) { P(k, DECK - 22, 2, 19, '#5a6080'); P(k - 6, DECK - 22, 14, 1, '#5a6080'); }
    for (let k = 0; k < midW; k++) P(k, DECK - 20 + Math.round(Math.sin((k % 88) / 88 * Math.PI) * 2), 1, 1, '#3a3f58');
    return c;
  }

  /* ---------- передний слой: мачты контактной сети и провода ---------- */
  function fore() {
    const w = Math.ceil(W + (WORLD - W) * PAR.fore) + 20, c = begin(w);
    const poles = [];
    for (let x = 40; x < w - 260; x += 210) poles.push(x);
    poles.forEach(x => {
      P(x, 0, 4, H, '#14121a'); P(x + 1, 0, 1, H, '#2a2634');
      P(x - 18, 22, 40, 3, '#14121a'); P(x - 14, 25, 2, 8, '#14121a'); P(x + 16, 25, 2, 8, '#14121a');
      P(x - 15, 33, 4, 3, '#3a3846'); P(x + 15, 33, 4, 3, '#3a3846');
      P(x - 2, 70, 8, 12, '#e9e6dd'); P(x - 1, 72, 6, 1, '#c8302a'); P(x - 1, 75, 6, 1, '#2fae5a');
    });
    for (let i = 0; i < poles.length - 1; i++) {
      const a = poles[i], b = poles[i + 1];
      [[-14, 35, 6], [16, 35, 6], [-16, 23, 3]].forEach(([dx, y, sag]) => {
        for (let x = a + dx; x < b + dx; x++) { const t = (x - a - dx) / (b - a); P(x, y + Math.round(Math.sin(t * Math.PI) * sag), 1, 1, '#0c0b10'); }
      });
    }
    return c;
  }

  /* ---------- поезд на эстакаде: проходит раз в ~22 секунды ---------- */
  function train(g, t, cam) {
    const period = 22000, ph = (t % period) / period;
    if (ph > 0.42) return;
    const len = 150, x = Math.round(-len + ph / 0.42 * (midW + len * 2)) - Math.round(cam * PAR.mid), y = DECK - 13;
    for (let k = 0; k < 4; k++) {
      const cx = x + k * 38;
      if (cx > VWsafe() + 4 || cx + 36 < -4) continue;
      P(cx, y, 36, 12, '#c9ced8'); P(cx, y + 3, 36, 2, '#2fae5a'); P(cx, y + 10, 36, 2, '#5a6070');
      for (let j = 0; j < 5; j++) P(cx + 3 + j * 7, y + 5, 5, 4, (j + k) % 3 ? '#ffe3a0' : '#e9b45a');
      P(cx + 35, y, 2, 12, '#1a1c24');
    }
    const head = x + 4 * 38; if (head < VWsafe() + 6) { P(head - 4, y + 6, 3, 2, '#fff6d6'); }
    if (Math.floor(t / 120) % 2) P(x + 60 - 1, y - 6, 1, 3, '#cfe0ff');
  }
  const VWsafe = () => K.vw;


  /* ---------- улица Тэцумити ----------
     0–110 стоянка такси · 110–430 вокзал · 430–540 метро · 540–770 бары под мостом
     770–940 «Рюто Транзит» · 940–1180 переезд · 1180–1460 товарный двор, будка стрелочника, закрытая «Линия 0» */
  function street() {
    const c = begin(WORLD), r = rng(91);
    // тротуар и дорога
    P(0, GROUND, WORLD, 8, '#3c4152'); P(0, GROUND, WORLD, 1, '#5d6478'); P(0, GROUND + 8, WORLD, 2, '#6a7085');
    P(0, GROUND + 10, WORLD, H - GROUND - 10, '#17191f');
    for (let x = 0; x < WORLD; x += 12) P(x, GROUND + 1, 1, 7, '#343849');
    for (let x = 0; x < 950; x += 22) P(x, 170, 11, 1, '#b8912a');
    for (let x = 1190; x < WORLD; x += 22) P(x, 170, 11, 1, '#b8912a');
    /* стоянка такси */
    P(0, 92, 110, 58, '#20243a'); for (let k = 4; k < 104; k += 14) windowLit(k, 100, 9, 10, r() < 0.5, r);
    P(8, 96, 2, 54, '#8a909c'); P(2, 90, 40, 10, '#f2c522'); text('ТАКСИ', 6, 93, '#111');
    P(54, 112, 50, 14, '#f2efe6'); P(54, 112, 50, 2, '#2fae5a'); text('ТЭЦУМИТИ', 57, 116, '#1a2a5a');
    P(60, 126, 2, 24, '#8a909c'); P(96, 126, 2, 24, '#8a909c');
    P(78, 84, 2, 8, '#2a2d48'); P(98, 84, 2, 8, '#2a2d48'); poster('street', 'sumo', 74, 40, 30, 44);
    P(66, 138, 26, 3, '#6a4a32'); P(68, 141, 2, 9, '#3a2a20'); P(88, 141, 2, 9, '#3a2a20');
    P(30, 124, 14, 26, '#d8dde4'); P(31, 126, 12, 12, '#e98a3a'); for (let k = 0; k < 4; k++) P(32 + k * 3, 140, 2, 2, ['#c8302a', '#ffd34a', '#2fae5a', '#fff'][k]); // автомат
    /* вокзал: красный кирпич, белые пояса, гранёные купола */
    const sx = 110, sw = 320;
    P(sx, 46, sw, 104, '#7a3424'); for (let y = 50; y < 150; y += 4) P(sx, y, sw, 1, '#6a2a1c');
    for (let y = 50; y < 150; y += 8) for (let k = sx + ((y / 4) % 2 ? 0 : 6); k < sx + sw; k += 12) P(k, y + 1, 1, 3, '#6a2a1c');
    [72, 106].forEach(y => { P(sx - 2, y, sw + 4, 3, '#e9e2cf'); P(sx - 2, y + 3, sw + 4, 1, '#9a9282'); });
    for (let k = 0; k < 13; k++) {
      const wx = sx + 8 + k * 24; if (wx > 250 && wx < 290) continue;
      [52, 80, 114].forEach((wy, j) => { const lit = r() < 0.55; P(wx, wy + 2, 10, 14, '#e9e2cf'); P(wx + 1, wy + 3, 8, 13, lit ? '#e9b45a' : '#1c2440'); P(wx + 2, wy + 1, 6, 1, '#e9e2cf'); P(wx + 3, wy, 4, 1, '#e9e2cf'); if (lit) P(wx + 4, wy + 3, 1, 13, '#8a5a2a'); });
    }
    const dome = (cx, top, w) => { for (let y = 0; y < 18; y++) { const ww = Math.round(w / 2 * Math.min(1, 0.35 + y / 14)); P(cx - ww, top + y, ww * 2, 1, y < 3 ? '#7aa89c' : '#3e6a62'); } for (let y = 3; y < 18; y += 1) P(cx - 1, top + y, 1, 1, '#2a4a44'); P(cx, top - 6, 1, 6, '#c9a24a'); P(cx - w / 2 - 2, top + 18, w + 4, 3, '#e9e2cf'); };
    dome(sx + 40, 24, 44); dome(sx + sw - 40, 24, 44);
    // центральный фронтон с часами
    for (let y = 0; y < 20; y++) P(270 - 24 + y, 26 + 20 - y - 20 + y * 0, 48 - y * 2, 1, '#7a3424');
    P(244, 26, 52, 20, '#7a3424'); for (let y = 0; y < 14; y++) P(250 + y, 12 + y, 40 - y * 2, 1, '#7a3424'); P(246, 24, 48, 2, '#e9e2cf');
    for (let y = -7; y <= 7; y++) { const w = Math.round(Math.sqrt(49 - y * y)); P(270 - w, 36 + y, w * 2, 1, '#f4ead0'); }
    P(270, 31, 1, 5, '#2a2018'); P(270, 36, 4, 1, '#2a2018');
    // вход: арка и стеклянные двери
    P(240, 112, 60, 38, '#e9e2cf'); P(244, 116, 52, 34, '#f6d08a'); for (let k = 0; k < 4; k++) P(250 + k * 13, 118, 1, 32, '#9a7a3a');
    P(238, 108, 64, 4, '#3a2a24');
    const ew = textW('ТЭЦУМИТИ · ЦЕНТРАЛЬНЫЙ') + 8; P(270 - ew / 2, 96, ew, 9, '#0e1228'); text('ТЭЦУМИТИ · ЦЕНТРАЛЬНЫЙ', 274 - ew / 2, 98, '#ffe08a');
    /* метро */
    P(430, 100, 110, 50, '#22263a');
    P(448, 118, 64, 32, '#0a0b10'); for (let k = 0; k < 7; k++) P(450 + k * 2, 122 + k * 4, 60 - k * 4, 2, '#3a3f52');
    P(446, 116, 68, 2, '#8a909c'); P(446, 116, 2, 34, '#8a909c'); P(512, 116, 2, 34, '#8a909c');
    P(520, 82, 12, 68, '#1d4a8a'); P(520, 82, 12, 2, '#5a8ad8'); text('М', 523, 86, '#ffffff');
    P(440, 104, 80, 10, '#1d4a8a'); text('МЕТРО · 4 ЛИНИИ', 444, 107, '#ffffff');
    /* бары под железнодорожным мостом */
    P(540, 40, 230, 12, '#3a3f58'); P(540, 40, 230, 1, '#6a7090'); P(540, 52, 230, 3, '#22263a');
    for (let k = 540; k < 770; k += 6) { P(k, 55, 1, 6, '#2a2e46'); P(k + 3, 58, 1, 3, '#2a2e46'); }
    [544, 652, 758].forEach(k => { P(k, 52, 8, 98, '#2a2e46'); P(k + 1, 52, 1, 98, '#3a3f5a'); for (let y = 60; y < 150; y += 8) P(k, y, 8, 1, '#22263a'); });
    P(552, 61, 200, 89, '#141220');
    [[556, '#c8302a', 'ЯКИТОРИ'], [604, '#e9e2cf', 'САКЭ'], [662, '#2a6aaa', 'РАМЭН'], [712, '#e9b45a', 'БАР']].forEach(([bx, col, nm], i) => {
      const bw = i === 1 ? 46 : 44;
      P(bx, 92, bw, 58, ['#3a2418', '#2a2030', '#20283a', '#3a2a1a'][i]); P(bx + 4, 108, bw - 8, 42, '#f6d08a'); P(bx + 6, 110, bw - 12, 30, '#e9b45a');
      for (let k = 0; k < 4; k++) P(bx + 4 + k * Math.floor((bw - 8) / 4), 98, Math.floor((bw - 8) / 4) - 1, 12, col); // норэн
      P(bx + 2, 84, bw - 4, 9, '#0e0c14'); text(nm, bx + Math.round((bw - textW(nm)) / 2), 86, col === '#e9e2cf' ? '#ffe08a' : col);
      P(bx + 2, 140, bw - 4, 2, '#5a3a24');
    });
    for (let k = 0; k < 9; k++) { P(560 + k * 22, 64, 6, 8, k % 2 ? '#c8302a' : '#e9b45a'); P(561 + k * 22, 63, 4, 1, '#111'); P(561 + k * 22, 72, 4, 1, '#111'); } // фонарики
    /* «Рюто Транзит»: стекло, гранит, красный логотип */
    const rx = 770;
    P(rx, 30, 170, 120, '#1c2440'); for (let y = 34; y < 104; y += 6) for (let k = rx + 4; k < rx + 166; k += 9) P(k, y, 7, 4, (k + y) % 5 ? '#26305a' : '#e9b45a');
    P(rx, 104, 170, 46, '#3a3e4a'); P(rx, 104, 170, 2, '#8a909c');
    P(rx + 60, 112, 50, 38, '#cfe0f0'); P(rx + 62, 114, 46, 36, '#e9f2fa'); P(rx + 85, 114, 1, 36, '#8a9aa4');
    P(rx + 10, 86, 150, 14, '#0e1228'); const lw = textW('РЮТО ТРАНЗИТ') * 2; text('РЮТО ТРАНЗИТ', rx + 85 - lw / 2, 88, '#ff4a4a', 2);
    P(rx + 18, 120, 26, 22, '#2a2e3a'); P(rx + 126, 120, 26, 22, '#2a2e3a'); P(rx + 20, 122, 22, 18, '#3a4a6a'); P(rx + 128, 122, 22, 18, '#3a4a6a');
    /* переезд: насыпь с рельсами пересекает улицу */
    const cx = 940;
    // в проёме между домами пути уходят вдаль, к горизонту
    P(cx, 96, 240, 54, '#141834');
    for (let y = 104; y < GROUND; y++) {
      const t = (y - 104) / (GROUND - 104), half = Math.round(6 + t * 70), mid = cx + 120;
      P(mid - half - 14, y, (half + 14) * 2, 1, '#2a2622');
      if ((y * 7) % 5 < 2 + t * 2) P(mid - half, y, half * 2, 1, '#3e2e22'); // шпалы
      P(mid - Math.round(half * 0.55), y, 1 + Math.round(t), 1, '#9aa0b0'); P(mid + Math.round(half * 0.55), y, 1 + Math.round(t), 1, '#9aa0b0');
    }
    P(cx + 106, 100, 28, 4, '#2a2e46'); P(cx + 116, 98, 8, 2, '#ffe08a'); // далёкий семафор
    // настил переезда на дороге и рельсы поперёк (уходят на зрителя)
    P(cx + 50, GROUND, 140, H - GROUND, '#2e2a26'); for (let y = GROUND; y < H; y += 4) P(cx + 50, y, 140, 1, '#3a342c');
    [cx + 80, cx + 104, cx + 136, cx + 160].forEach(k => { P(k, GROUND, 2, H - GROUND, '#8a90a0'); P(k + 2, GROUND, 1, H - GROUND, '#4a505e'); });
    const sig = (x, broken) => {
      P(x, 92, 3, 58, '#2a2a30'); P(x - 9, 94, 21, 2, '#f2c522'); P(x - 9, 100, 21, 2, '#f2c522'); for (let k = 0; k < 6; k++) { P(x - 8 + k * 3, 95 + Math.round(k * 0.8), 2, 1, '#111'); }
      P(x - 9, 108, 21, 5, '#1a1a20'); P(x - 8, 109, 6, 6, '#4a1210'); P(x + 5, 109, 6, 6, '#4a1210');
      P(x - 2, 128, 7, 10, '#1a1a20');
      if (broken) { P(x + 4, 132, 18, 3, '#f2efe6'); for (let k = 0; k < 18; k += 6) P(x + 7 + k, 132, 3, 3, '#c8302a'); P(x + 22, 131, 3, 2, '#f2efe6'); P(x + 24, 134, 2, 2, '#f2efe6'); }
      else { for (let k = 0; k < 30; k++) P(x + 3, 128 - k, 3, 1, k % 8 < 4 ? '#f2efe6' : '#c8302a'); }
    };
    sig(cx + 26, true); sig(cx + 210, false);
    // память: цветы, фото, свечи у столба; лента полиции
    P(cx + 14, 140, 4, 10, '#2f6a3a'); P(cx + 12, 136, 3, 3, '#f2efe6'); P(cx + 16, 135, 3, 3, '#e8e2f0'); P(cx + 18, 138, 3, 3, '#f2efe6'); P(cx + 4, 142, 6, 8, '#d9d4c6'); P(cx + 5, 143, 4, 4, '#3a3a4a');
    P(cx + 22, 146, 2, 4, '#f2efe6'); P(cx + 22, 144, 2, 2, '#ffd34a');
    for (let x = cx + 30; x < cx + 60; x++) P(x, 120 + Math.round(Math.sin((x - cx) / 30 * Math.PI) * 2), 1, 2, Math.floor(x / 3) % 2 ? '#f2c522' : '#111');
    // следы шин перед переездом
    for (let k = 0; k < 50; k++) P(cx - 40 + k, 166 + Math.round(k / 25), 2, 1, '#0a0a0c');
    /* товарный двор: забор, будка стрелочника, закрытый вход «Линии 0» */
    for (let k = 1180; k < WORLD; k++) for (let y = 98; y < 150; y++) if (((k + y) % 7 === 0) || ((k - y) % 7 === 0)) P(k, y, 1, 1, '#4a5260');
    P(1180, 96, WORLD - 1180, 2, '#6a727c'); for (let k = 1180; k <= WORLD; k += 32) P(k, 94, 2, 56, '#5a626c');
    // будка стрелочника на сваях
    P(1236, 62, 52, 40, '#3a4a3a'); P(1232, 58, 60, 4, '#2a2e2a'); P(1240, 70, 44, 16, '#e9b45a'); for (let k = 0; k < 4; k++) P(1240 + k * 11, 70, 1, 16, '#3a4a3a');
    P(1240, 102, 3, 48, '#2a2e2a'); P(1281, 102, 3, 48, '#2a2e2a'); for (let k = 0; k < 10; k++) P(1288 + k * 2, 148 - k * 5, 6, 1, '#5a626c');
    const bw2 = textW('ПОСТ 7') + 6; P(1262 - bw2 / 2, 90, bw2, 8, '#f2efe6'); text('ПОСТ 7', 1265 - bw2 / 2, 91, '#1a2a5a');
    // старый вход в метро: кафельная арка, доски крест-накрест, цепь
    P(1340, 90, 100, 60, '#2a2e2a'); P(1346, 100, 88, 50, '#d9d4c0'); for (let y = 100; y < 150; y += 5) for (let k = 1346; k < 1434; k += 8) P(k + ((y / 5) % 2) * 4, y, 1, 5, '#a8a490');
    P(1360, 112, 60, 38, '#060708'); for (let k = 0; k < 5; k++) P(1362 + k * 2, 116 + k * 6, 56 - k * 4, 2, '#1a1c20');
    for (let k = 0; k < 60; k++) { P(1360 + k, 114 + Math.round(k * 0.5), 3, 3, '#6a4a2e'); P(1360 + k, 144 - Math.round(k * 0.5), 3, 3, '#7a5a36'); }
    for (let k = 0; k < 30; k++) P(1376 + k * 1, 130 + Math.round(Math.sin(k / 30 * Math.PI) * 4), 1, 1, '#9aa0aa');
    P(1346, 92, 88, 8, '#1d4a8a'); text('ЛИНИЯ 0 · ЗАКРЫТО', 1350, 94, '#ffffff');
    P(1446, 120, 10, 30, '#c8302a'); P(1446, 120, 10, 3, '#a8222a');
    return c;
  }

  /* ---------- живые детали: такси, дым якитори, сигналы переезда ---------- */
  function live(g, t, cam) {
    const tx = 40 - cam;
    P(tx, 156, 46, 9, '#f2c522'); P(tx + 7, 150, 30, 7, '#f2c522'); P(tx + 10, 151, 11, 5, '#1c2a44'); P(tx + 24, 151, 11, 5, '#1c2a44'); P(tx + 17, 148, 9, 2, '#111'); P(tx + 4, 164, 7, 4, '#111'); P(tx + 35, 164, 7, 4, '#111');
    for (let k = 0; k < 5; k++) { const sy = ((t / 26 + k * 10) % 40); g.globalAlpha = 0.2 * (1 - sy / 40); P(570 - cam + Math.sin((t / 300) + k) * 3, 92 - sy, 9, 4, '#e8e0d0'); }
    g.globalAlpha = 1;
    // каждые 30 секунд переезд звенит: мигают красные фонари
    const ph = (t % 30000) / 30000;
    if (ph < 0.2) {
      const on = Math.floor(t / 400) % 2;
      [966, 1150].forEach(x => { P(x - 8 - cam, 109, 6, 6, on ? '#ff3a2a' : '#4a1210'); P(x + 5 - cam, 109, 6, 6, on ? '#4a1210' : '#ff3a2a'); });
      g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ff3a2a'; g.fillRect(940 - cam, 96, 240, 60); g.restore();
    }
  }

  /* ---------- прохожие Тэцумити (пиксельные, 12×35) ---------- */
  Object.assign(K.NPC, {
    // дежурный по станции: тёмно-синяя форма, фуражка, белые перчатки, флажок
    ekiin(x, y, t) { const b = Math.round(Math.sin(t / 650)); P(x - 3, y - 10, 3, 10, '#16203a'); P(x + 1, y - 10, 3, 10, '#16203a'); P(x - 4, y - 1, 4, 1, '#0a0a0c'); P(x + 1, y - 1, 4, 1, '#0a0a0c');
      P(x - 5, y - 23 - b, 11, 13, '#1d2a4e'); P(x - 1, y - 22 - b, 3, 5, '#e8ecf2'); P(x, y - 22 - b, 1, 5, '#c8302a'); P(x + 2, y - 19 - b, 2, 2, '#d9b44a'); P(x - 5, y - 15 - b, 11, 1, '#121a32');
      P(x - 7, y - 21 - b, 2, 9, '#1d2a4e'); P(x - 7, y - 12 - b, 2, 2, '#f2f2f2'); P(x + 6, y - 21 - b, 2, 7, '#1d2a4e'); P(x + 6, y - 14 - b, 2, 2, '#f2f2f2'); P(x + 7, y - 20 - b, 1, 8, '#8a6a3a'); P(x + 8, y - 20 - b, 4, 3, '#c8302a');
      P(x - 3, y - 31 - b, 7, 8, '#e0b48e'); P(x - 2, y - 27 - b, 1, 1, '#111'); P(x + 2, y - 27 - b, 1, 1, '#111'); P(x - 1, y - 25 - b, 3, 1, '#b07a5a');
      P(x - 4, y - 34 - b, 9, 3, '#16203a'); P(x - 5, y - 31 - b, 11, 1, '#0e1428'); P(x - 1, y - 33 - b, 3, 1, '#d9b44a'); },
    // клерк с портфелем: серый костюм, ослабленный галстук, покачивается
    salary(x, y, t) { const sw = Math.round(Math.sin(t / 380) * 1.4); P(x - 3, y - 10, 3, 10, '#3a3e4a'); P(x + 1, y - 10, 3, 10, '#3a3e4a'); P(x - 4, y - 1, 4, 1, '#0a0a0c'); P(x + 1, y - 1, 4, 1, '#0a0a0c');
      P(x - 5 + sw, y - 23, 11, 13, '#4a4e5a'); P(x - 1 + sw, y - 22, 3, 6, '#e8ecf2'); P(x + sw, y - 20, 2, 6, '#8a2a3a'); P(x - 7 + sw, y - 21, 2, 9, '#4a4e5a'); P(x + 6 + sw, y - 21, 2, 8, '#4a4e5a');
      P(x + 6 + sw, y - 13, 6, 5, '#3a2618'); P(x + 8 + sw, y - 14, 2, 1, '#3a2618');
      P(x - 3 + sw, y - 31, 7, 8, '#e0b48e'); P(x - 2 + sw, y - 27, 1, 1, '#111'); P(x + 2 + sw, y - 27, 1, 1, '#111'); P(x - 3 + sw, y - 25, 2, 1, '#e88a7a'); P(x + 3 + sw, y - 25, 2, 1, '#e88a7a');
      P(x - 3 + sw, y - 33, 8, 3, '#1a1a1e'); P(x - 4 + sw, y - 31, 2, 2, '#1a1a1e'); },
    // повар якитори: белая куртка, повязка хатимаки, веер
    cook(x, y, t) { const f = Math.floor(t / 160) % 2; P(x - 3, y - 10, 3, 10, '#2a2a30'); P(x + 1, y - 10, 3, 10, '#2a2a30'); P(x - 5, y - 23, 11, 13, '#eceae2'); P(x - 5, y - 23, 2, 13, '#d0cec4'); P(x - 4, y - 16, 9, 6, '#2a4a7a');
      P(x - 3, y - 31, 7, 8, '#d9a37e'); P(x - 2, y - 27, 1, 1, '#111'); P(x + 2, y - 27, 1, 1, '#111'); P(x - 4, y - 32, 9, 2, '#f2f2f2'); P(x + 4, y - 33, 2, 2, '#c8302a'); P(x - 3, y - 34, 7, 2, '#1a1a1e');
      P(x + 6, y - 22, 2, 7, '#eceae2'); P(x + 7 + f, y - 25, 4, 4, '#d9b44a'); P(x - 7, y - 21, 2, 8, '#eceae2'); },
    // путеец: оранжевый жилет, каска, фонарь
    trackman(x, y, t) { const b = Math.round(Math.sin(t / 520)); P(x - 3, y - 10, 3, 10, '#2a3448'); P(x + 1, y - 10, 3, 10, '#2a3448'); P(x - 4, y - 1, 4, 1, '#0a0a0c'); P(x + 1, y - 1, 4, 1, '#0a0a0c');
      P(x - 5, y - 23 - b, 11, 13, '#2a3448'); P(x - 5, y - 22 - b, 4, 12, '#ff7a1a'); P(x + 2, y - 22 - b, 4, 12, '#ff7a1a'); P(x - 5, y - 16 - b, 11, 1, '#e6e9ee');
      P(x - 3, y - 31 - b, 7, 8, '#c99b78'); P(x + 2, y - 27 - b, 1, 1, '#111'); P(x - 4, y - 34 - b, 9, 3, '#f2c522'); P(x - 5, y - 32 - b, 11, 1, '#d9a812');
      P(x + 6, y - 20 - b, 2, 8, '#2a3448'); P(x + 6, y - 13 - b, 4, 4, '#3a3a40'); P(x + 7, y - 12 - b, 2, 2, Math.floor(t / 500) % 2 ? '#ffe08a' : '#c8a040'); }
  });

  Walk.district('tetsumichi', {
    world: WORLD, sky, far, mid, street, fore,
    under(g, t, cam) {
      // тёплое зарево над путями
      g.save(); g.globalAlpha = 0.1 + Math.sin(t / 1800) * 0.03; g.fillStyle = '#ff9a4a'; g.fillRect(0, 96, 320, 40); g.restore();
    },
    midOver: train,
    watcher: ROOFS.map(([x, y], i) => ({ x, y: y - 1, layer: 'mid', alpha: 0.75 - i * 0.05, shy: 40 })),
    live
  });
})();
