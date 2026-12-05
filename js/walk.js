/* Пиксельные улицы Хосигавы: по ним можно идти только вперёд и назад.
   cfg.bounds ограничивает прогулку одним кварталом (дело №3: между кварталами ездят транспортом, js/transit.js).
   Холст 320×180, слои с параллаксом рисуются один раз, в кадре — дождь, неон, люди.
   Каждый район (Чекпек здесь, Тэцумити в walk2.js) регистрирует свои слои через Walk.district(имя, описание).
   Walk.start(canvas, cfg) — cfg: { district, start, items: [{x, kind:'door'|'npc'|'lore', label, id, sprite}], onAct(item), onPrompt(item|null), marks() } */
(function () {
  const W = 320, H = 180, GROUND = 150;
  const PAR = { far: 0.2, mid: 0.48, fore: 1.3 };
  const DIST = {}, CACHE = {};
  let WORLD = 1460; // длина текущего района
  let cv, g, L = {}, S = null, raf = 0, last = 0, VW = W; // VW — ширина окна в пикселях мира (на телефоне уже, крупнее)
  const keys = { left: false, right: false };

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = seed => { let s = seed % 2147483647 || 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
  let C = null; // текущий контекст рисования
  const P = (x, y, w, h, c) => { C.fillStyle = c; C.fillRect(Math.round(x), Math.round(y), w, h); };

  /* ---------- пиксельный шрифт 3×5 (кириллица, цифры) ---------- */
  const F = {
    'А': ['.#.', '#.#', '###', '#.#', '#.#'], 'Б': ['###', '#..', '###', '#.#', '###'], 'В': ['##.', '#.#', '##.', '#.#', '##.'], 'Г': ['###', '#..', '#..', '#..', '#..'],
    'Д': ['.##.', '.#.#', '.#.#', '####', '#..#'], 'Е': ['###', '#..', '##.', '#..', '###'], 'Ж': ['#.#.#', '#.#.#', '.###.', '#.#.#', '#.#.#'], 'З': ['##.', '..#', '.#.', '..#', '##.'],
    'И': ['#..#', '#..#', '#.##', '##.#', '#..#'], 'К': ['#.#', '#.#', '##.', '#.#', '#.#'], 'Л': ['.##', '#.#', '#.#', '#.#', '#.#'], 'М': ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
    'Н': ['#.#', '#.#', '###', '#.#', '#.#'], 'О': ['###', '#.#', '#.#', '#.#', '###'], 'П': ['###', '#.#', '#.#', '#.#', '#.#'], 'Р': ['##.', '#.#', '##.', '#..', '#..'],
    'С': ['###', '#..', '#..', '#..', '###'], 'Т': ['###', '.#.', '.#.', '.#.', '.#.'], 'У': ['#.#', '#.#', '###', '..#', '##.'], 'Ф': ['.#.', '###', '#.#', '###', '.#.'],
    'Х': ['#.#', '#.#', '.#.', '#.#', '#.#'], 'Ц': ['#.#.', '#.#.', '#.#.', '####', '...#'], 'Ч': ['#.#', '#.#', '###', '..#', '..#'], 'Ш': ['#.#.#', '#.#.#', '#.#.#', '#.#.#', '#####'],
    'Ь': ['#..', '#..', '##.', '#.#', '##.'], 'Ъ': ['##..', '.#..', '.##.', '.#.#', '.##.'], 'Щ': ['#.#.#.', '#.#.#.', '#.#.#.', '#####.', '.....#'], 'Й': ['#.##', '#..#', '#.##', '##.#', '#..#'], 'Ё': ['#.#', '###', '#..', '##.', '###'], 'Ы': ['#...#', '#...#', '##..#', '#.#.#', '##..#'], 'Э': ['##.', '..#', '.##', '..#', '##.'], 'Я': ['.##', '#.#', '.##', '#.#', '#.#'], 'Ю': ['#.##.', '#.#.#', '###.#', '#.#.#', '#.##.'],
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['##.', '..#', '.#.', '#..', '###'], '3': ['##.', '..#', '.#.', '..#', '##.'], '4': ['#.#', '#.#', '###', '..#', '..#'],
    '5': ['###', '#..', '##.', '..#', '##.'], '6': ['.##', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'], '9': ['###', '#.#', '###', '..#', '##.'],
    ' ': ['..', '..', '..', '..', '..'], '.': ['.', '.', '.', '.', '#'], '!': ['#', '#', '#', '.', '#'], '·': ['.', '.', '#', '.', '.'], '-': ['..', '..', '##', '..', '..'], '«': ['..', '.#', '#.', '.#', '..'], '»': ['..', '#.', '.#', '#.', '..']
  };
  const textW = s => s.split('').reduce((n, ch) => n + (F[ch] || F[' '])[0].length + 1, -1);
  function text(s, x, y, col, k) {
    k = k || 1;
    for (const ch of s) {
      const gl = F[ch] || F[' '];
      gl.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') P(x + i * k, y + j * k, k, k, col); });
      x += (gl[0].length + 1) * k;
    }
  }
  // псевдо-иероглиф для неоновых вывесок: штрихи в клетке 7×7, без реального текста
  function glyph(x, y, col, r) {
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.4) P(x + Math.floor(r() * 2), y + 1 + Math.floor(r() * 3) * 2, 5 + Math.floor(r() * 2), 1, col);
      else if (t < 0.8) P(x + 1 + Math.floor(r() * 3) * 2, y + Math.floor(r() * 2), 1, 5 + Math.floor(r() * 2), col);
      else { P(x + 1, y + 1, 5, 1, col); P(x + 1, y + 5, 5, 1, col); P(x + 1, y + 1, 1, 5, col); P(x + 5, y + 1, 1, 5, col); }
    }
  }
  function neonColumn(x, y, n, col, seed, bg) {
    const r = rng(seed);
    P(x - 1, y - 1, 9, n * 9 + 1, bg || '#120c18');
    for (let i = 0; i < n; i++) glyph(x, y + i * 9, col, r);
  }

  /* ---------- постеры героев: векторные картинки, ужатые до пикселей ---------- */
  let PLACES = [];
  function poster(layer, key, x, y, w, h) {
    P(x - 1, y - 1, w + 2, h + 2, '#0c0d16'); P(x, y, w, h, '#2a2d48');
    PLACES.push({ layer, key, x, y, w, h });
  }
  function loadPosters(list, layers) {
    if (!window.Art || !Art.POSTERS) return;
    list.forEach(p => {
      const img = new Image();
      img.onload = () => { const c = layers[p.layer].getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(img, p.x, p.y, p.w, p.h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(p.x, p.y, p.w, 1); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Art.POSTERS[p.key]({ noText: true }));
    });
  }

  /* ---------- небо ---------- */
  function drawSky() {
    const c = mk(W, H); C = c.getContext('2d');
    const gr = C.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#080b24'); gr.addColorStop(0.55, '#1b1a44'); gr.addColorStop(0.85, '#43284f'); gr.addColorStop(1, '#5a2f52');
    C.fillStyle = gr; C.fillRect(0, 0, W, H);
    const r = rng(11);
    for (let i = 0; i < 40; i++) P(r() * W, r() * 70, 1, 1, r() < 0.3 ? '#cfd8ff' : '#6a72a8');
    // луна за облаками
    for (let y = -10; y <= 10; y++) { const w = Math.round(Math.sqrt(100 - y * y)); P(262 - w, 30 + y, w * 2, 1, '#efe7cf'); }
    P(256, 26, 3, 2, '#d8cfb2'); P(266, 32, 4, 3, '#d8cfb2'); P(259, 36, 2, 2, '#d8cfb2');
    return c;
  }

  /* ---------- дальний слой: горы, силуэты, башня Ассоциации ---------- */
  function drawFar() {
    const w = Math.ceil(W + (WORLD - W) * PAR.far) + 8, c = mk(w, H); C = c.getContext('2d');
    const r = rng(23);
    // горы
    let hgt = 92;
    for (let x = 0; x < w; x++) { hgt += (r() - 0.5) * 2.4; hgt = Math.max(70, Math.min(104, hgt)); P(x, hgt, 1, H - hgt, '#141a3c'); }
    // силуэты
    let x = 0;
    while (x < w) {
      const bw = 10 + Math.floor(r() * 22), bh = 24 + Math.floor(r() * 46), top = 124 - bh;
      P(x, top, bw, H - top, '#191e45');
      if (r() < 0.2) { P(x - 2, top - 2, bw + 4, 2, '#191e45'); P(x + 2, top - 5, bw - 4, 3, '#191e45'); }
      for (let i = 0; i < bw * bh / 40; i++) if (r() < 0.4) P(x + 1 + Math.floor(r() * (bw - 2)), top + 2 + Math.floor(r() * (bh - 4)), 1, 1, r() < 0.8 ? '#e8b65a' : '#7fd8ff');
      x += bw + 1;
    }
    // радиомачта
    const tx = 86; for (let y = 30; y < 110; y += 2) { const ww = Math.round((y - 30) / 8); P(tx - ww, y, ww * 2 + 1, 1, (Math.floor(y / 10) % 2) ? '#a33a3a' : '#c9c2c2'); }
    P(tx, 24, 1, 6, '#c9c2c2');
    // штаб Ассоциации героев
    const hx = 196; P(hx, 22, 26, 110, '#232a5a'); P(hx + 4, 16, 18, 6, '#232a5a'); P(hx + 9, 8, 8, 8, '#2c357a');
    for (let y = 26; y < 128; y += 4) for (let k = 0; k < 5; k++) if ((y + k) % 3) P(hx + 3 + k * 5, y, 2, 2, '#ffe08a');
    P(hx + 8, 34, 10, 10, '#f2cd52'); P(hx + 10, 32, 6, 14, '#f2cd52'); P(hx + 6, 36, 14, 6, '#f2cd52'); P(hx + 11, 37, 4, 4, '#fff6d6');
    return c;
  }

  /* ---------- средний слой: крыши, баки для воды, неон, кран у гавани ---------- */
  function drawMid() {
    const w = Math.ceil(W + (WORLD - W) * PAR.mid) + 8, c = mk(w, H); C = c.getContext('2d');
    const r = rng(41), cols = ['#ff4f8a', '#33e0d0', '#ffd34a', '#ff7a3a', '#b48cff'];
    const seaX = w - 170;
    let x = 0;
    while (x < seaX - 80) {
      const bw = 26 + Math.floor(r() * 34), bh = 50 + Math.floor(r() * 50), top = 134 - bh;
      const col = ['#1e2248', '#232750', '#1a1d40'][Math.floor(r() * 3)];
      P(x, top, bw, H - top, col);
      for (let y = top + 4; y < 130; y += 6) for (let k = x + 3; k < x + bw - 3; k += 5) if (r() < 0.35) P(k, y, 2, 3, r() < 0.7 ? '#d9a54e' : '#5a6aa8');
      const t = r();
      if (t < 0.3) { // бак для воды на ножках, как в американских городах
        const bx = x + 4 + Math.floor(r() * (bw - 16));
        P(bx + 1, top - 6, 1, 6, '#3a2f2a'); P(bx + 9, top - 6, 1, 6, '#3a2f2a'); P(bx, top - 16, 11, 10, '#4a3a2e'); P(bx + 1, top - 19, 9, 3, '#4a3a2e'); P(bx + 4, top - 21, 3, 2, '#4a3a2e');
        P(bx, top - 12, 11, 1, '#2e241e');
      } else if (t < 0.65) neonColumn(x + 3 + Math.floor(r() * (bw - 12)), top + 6, 3 + Math.floor(r() * 3), cols[Math.floor(r() * cols.length)], Math.floor(r() * 9999));
      else if (t < 0.8) { const bx = x + 2; P(bx, top - 14, bw - 4, 12, '#0f1028'); P(bx + 2, top - 12, bw - 8, 8, cols[Math.floor(r() * 3)]); P(bx + 4, top - 2, 1, 2, '#333'); P(bx + bw - 8, top - 2, 1, 2, '#333'); }
      else { P(x - 2, top - 2, bw + 4, 2, '#151830'); P(x + 2, top - 6, bw - 4, 4, '#151830'); }
      x += bw + 2 + Math.floor(r() * 6);
    }
    // рекламные щиты героев на крышах
    [[150, 10, 'zenith'], [430, 16, 'sumo'], [610, 12, 'stein']].forEach(([x, y, k]) => { P(x + 6, y + 44, 2, 40, '#2a2d48'); P(x + 22, y + 44, 2, 40, '#2a2d48'); P(x + 2, y + 84, 26, 2, '#2a2d48'); poster('mid', k, x, y, 30, 44); });
    // стройка башни героев и кран
    const fx = seaX - 120;
    for (let y = 30; y < 140; y += 12) P(fx, y, 60, 2, '#3a4262');
    for (let k = 0; k <= 60; k += 12) P(fx + k, 30, 2, 110, '#3a4262');
    for (let y = 30; y < 140; y += 24) for (let k = 0; k < 60; k += 12) for (let i = 0; i < 12; i++) P(fx + k + i, y + i, 1, 1, '#2e3552');
    P(fx + 30, 24, 2, 2, '#ff3a3a');
    P(fx + 80, 10, 3, 130, '#4a5070'); P(fx + 20, 10, 150, 2, '#4a5070'); for (let k = 20; k < 170; k += 6) P(fx + k, 12, 1, 3, '#4a5070');
    P(fx + 120, 12, 1, 40, '#6a6a6a'); P(fx + 116, 52, 9, 5, '#e2b23a');
    // море и маяк
    P(seaX, 118, w - seaX, H - 118, '#11173a');
    for (let k = seaX; k < w; k += 7) P(k, 122 + (k % 5), 4, 1, '#2a3a7a');
    const lx = w - 60; P(lx, 86, 6, 32, '#d9d4c6'); P(lx - 1, 82, 8, 4, '#c8302a'); P(lx + 1, 79, 4, 3, '#ffe08a');
    return c;
  }

  /* ---------- улица ---------- */
  const T = { wall: '#5a5f6a', dark: '#2a2d36', glass: '#1c2a44', lit: '#f2c46b', ink: '#0e0f18' };
  function windowLit(x, y, w, h, on, r) {
    P(x, y, w, h, on ? '#e9b45a' : T.glass);
    if (on) { P(x, y, w, 1, '#ffd98a'); if (r() < 0.5) P(x + 1, y + h - 3, w - 2, 2, '#b07a3a'); }
    P(x - 1, y - 1, w + 2, 1, '#2a2d36');
  }
  function tape(x0, x1, y) { for (let x = x0; x < x1; x++) P(x, y + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 2), 1, 2, Math.floor(x / 3) % 2 ? '#f2c522' : '#111'); }
  function drawStreet() {
    const c = mk(WORLD, H); C = c.getContext('2d');
    const r = rng(77);
    /* тротуар и дорога */
    P(0, GROUND, WORLD, 8, '#3c4152'); P(0, GROUND, WORLD, 1, '#5d6478'); P(0, GROUND + 8, WORLD, 2, '#6a7085');
    P(0, GROUND + 10, WORLD, H - GROUND - 10, '#17191f');
    for (let x = 0; x < WORLD; x += 12) P(x, GROUND + 1, 1, 7, '#343849');
    for (let x = 0; x < 1080; x += 22) P(x, 170, 11, 1, '#b8912a');
    P(0, 164, 1080, 1, '#4a4f60'); P(0, 175, 1080, 1, '#4a4f60'); // рельсы трамвая
    /* 0–90: остановка трамвая */
    P(0, 70, 92, 80, '#2b2534'); for (let x = 0; x < 92; x += 4) P(x, 66 + (x % 8 ? 0 : 1), 4, 4, '#3a3a52'); P(0, 70, 92, 2, '#1c1a26');
    windowLit(10, 88, 14, 10, true, r); windowLit(60, 88, 14, 10, false, r);
    P(8, 98, 76, 4, '#9aa2b0'); P(8, 102, 76, 1, '#4a5060'); P(14, 102, 2, 48, '#8a909c'); P(74, 102, 2, 48, '#8a909c');
    P(24, 106, 40, 10, '#f2efe6'); P(24, 106, 40, 2, '#3a6cc8'); text('ЧЕКПЕК', 27, 109, '#1a2a5a');
    P(22, 136, 40, 3, '#6a4a32'); P(24, 139, 2, 11, '#3a2a20'); P(58, 139, 2, 11, '#3a2a20');
    P(78, 120, 10, 28, '#c8302a'); P(80, 122, 6, 6, '#ffd34a'); // расписание
    /* 92–250: дом Кавабаты, бетонный дом с наружной галереей */
    const ax = 92;
    P(ax, 36, 156, 114, '#5d626c'); P(ax, 36, 156, 3, '#474b54');
    for (let f = 0; f < 3; f++) {
      const y = 42 + f * 34;
      for (let k = 0; k < 5; k++) { const dx = ax + 8 + k * 28; P(dx, y + 6, 10, 18, '#3a3f4a'); P(dx + 1, y + 7, 8, 16, k === 2 && f === 1 ? '#6a4a32' : '#4a4f5c'); windowLit(dx + 13, y + 8, 9, 8, r() < 0.45, r); }
      P(ax, y + 24, 156, 2, '#9aa0ac'); for (let k = ax; k < ax + 156; k += 3) P(k, y + 26, 1, 6, '#8a909c'); P(ax, y + 31, 156, 2, '#40444e');
      for (let k = 0; k < 3; k++) { const hx = ax + 12 + Math.floor(r() * 130); P(hx, y + 20, 8, 1, '#7a7a7a'); P(hx + 1, y + 21, 3, 4, ['#e9e3d6', '#7aa8d8', '#d86a5a'][k]); }
      P(ax + 140, y + 14, 8, 6, '#c9ccd2'); P(ax + 141, y + 15, 6, 4, '#9aa0aa');
    }
    for (let k = 0; k < 34; k++) P(ax + 158 + Math.floor(k / 2), 148 - k * 3, 6, 1, '#7a808c'); // лестница
    P(ax + 156, 40, 2, 110, '#7a808c');
    P(166, 128, 20, 22, '#1c1e26'); P(168, 130, 16, 20, '#2a2d38'); P(166, 126, 20, 2, '#9aa0ac'); // подъезд
    tape(150, 206, 132);
    P(120, 126, 14, 24, '#d8dde4'); P(121, 128, 12, 12, '#3ab0e0'); for (let k = 0; k < 4; k++) P(122 + k * 3, 142, 2, 2, ['#c8302a', '#ffd34a', '#2fae5a', '#fff'][k]); P(120, 126, 14, 1, '#fff'); // автомат
    /* 250–340: проулок */
    P(250, 56, 90, 94, '#16131e'); P(256, 60, 36, 90, '#211c2a'); P(300, 74, 40, 76, '#1e1a28');
    neonColumn(262, 66, 4, '#ff4f8a', 301); neonColumn(318, 60, 3, '#33e0d0', 302);
    poster('street', 'sumo', 298, 92, 28, 41);
    P(270, 138, 16, 12, '#4a3a2e'); P(270, 138, 16, 1, '#6a5a4e'); P(276, 132, 6, 6, '#1a1a1a'); P(277, 131, 1, 1, '#1a1a1a'); P(280, 131, 1, 1, '#1a1a1a'); P(277, 134, 1, 1, '#d8e84a'); P(280, 134, 1, 1, '#d8e84a'); // кот
    P(292, 140, 10, 10, '#1a1c24'); P(296, 142, 10, 8, '#24262e');
    P(330, 118, 6, 8, '#c8302a'); P(331, 116, 4, 2, '#111'); P(331, 126, 4, 1, '#111');
    /* 340–490: рыбная лавка Мураками, деревянный дом-матия */
    const fx = 340;
    P(fx, 60, 150, 90, '#4a2f1c'); P(fx, 96, 150, 54, '#3a2414');
    for (let k = fx; k < fx + 150; k += 3) P(k, 66, 1, 26, '#2e1c10'); // решётка второго этажа
    P(fx + 10, 68, 60, 20, '#6a4a2e'); P(fx + 80, 68, 60, 20, '#6a4a2e'); for (let k = 0; k < 20; k += 3) { P(fx + 12 + k * 3, 68, 1, 20, '#2e1c10'); P(fx + 82 + k * 3, 68, 1, 20, '#2e1c10'); }
    for (let k = 0; k < 20; k++) { P(fx + 12 + k * 3, 70, 2, 16, '#e9b45a'); P(fx + 82 + k * 3, 70, 2, 16, '#e9b45a'); }
    for (let k = fx - 6; k < fx + 156; k += 4) { P(k, 52, 4, 8, '#2c3444'); P(k, 58, 4, 2, '#1c2230'); P(k + 1, 52, 2, 1, '#4a5468'); } // черепица
    for (let k = fx - 4; k < fx + 154; k += 4) { P(k, 92, 4, 6, '#2c3444'); P(k, 96, 4, 2, '#1c2230'); }
    const sw = textW('РЫБА МУРАКАМИ') + 8, sx = fx + 75 - Math.round(sw / 2);
    P(sx, 76, sw, 12, '#d9c79c'); P(sx, 76, sw, 1, '#f2e6c2'); P(sx, 87, sw, 1, '#8a7650'); text('РЫБА МУРАКАМИ', sx + 4, 79, '#2a1a0e');
    P(fx + 52, 104, 46, 14, '#1f3a6a'); for (let k = 0; k < 4; k++) P(fx + 63 + k * 12, 104, 1, 14, '#162a4e'); P(fx + 66, 108, 12, 4, '#f2efe6'); P(fx + 78, 107, 3, 6, '#f2efe6'); // норэн с рыбой
    P(fx + 54, 118, 42, 32, '#e9b45a'); P(fx + 56, 120, 38, 30, '#f6d08a'); P(fx + 60, 132, 30, 2, '#9aa0aa');
    P(fx + 8, 128, 38, 4, '#c9d1d4'); P(fx + 104, 128, 38, 4, '#c9d1d4'); P(fx + 10, 132, 2, 18, '#555'); P(fx + 42, 132, 2, 18, '#555'); P(fx + 106, 132, 2, 18, '#555'); P(fx + 138, 132, 2, 18, '#555');
    for (let k = 0; k < 5; k++) { P(fx + 10 + k * 7, 125, 6, 3, '#9db2c4'); P(fx + 106 + k * 7, 125, 6, 3, k % 2 ? '#c9584a' : '#8aa3b8'); }
    P(fx + 44, 100, 8, 10, '#c8302a'); P(fx + 45, 98, 6, 2, '#111'); P(fx + 45, 110, 6, 1, '#111'); // фонарь
    P(fx + 140, 120, 8, 30, '#7a5532'); P(fx + 140, 126, 8, 1, '#2b2b2b'); P(fx + 140, 140, 8, 1, '#2b2b2b');
    /* 490–570: маленькое святилище Инари */
    P(490, 96, 80, 54, '#141a22');
    for (let k = 0; k < 9; k++) P(500 + k * 3, 76 + Math.abs(k - 4), 18 - Math.abs(k - 4) * 2, 2, '#1e3a2a'); // сосна
    P(512, 102, 40, 3, '#d8402c'); P(508, 100, 48, 2, '#1a1a1a'); P(516, 108, 32, 2, '#d8402c'); P(518, 102, 3, 48, '#d8402c'); P(543, 102, 3, 48, '#d8402c'); P(530, 108, 4, 4, '#1a1a1a');
    P(526, 132, 12, 18, '#6a4a2e'); P(524, 130, 16, 3, '#2c3444'); P(530, 138, 4, 4, '#ffd34a');
    P(510, 142, 4, 8, '#e9e6dd'); P(509, 140, 3, 3, '#e9e6dd'); P(512, 144, 2, 2, '#d8402c');
    P(550, 142, 4, 8, '#e9e6dd'); P(552, 140, 3, 3, '#e9e6dd'); P(550, 144, 2, 2, '#d8402c');
    /* 570–760: закусочная «Свобода», вагончик в американском стиле */
    const dx = 572;
    for (let y = 84; y < 150; y++) { const inset = y < 90 ? (90 - y) : 0; P(dx + inset, y, 184 - inset * 2, 1, y < 96 ? '#c9d1d6' : '#b7c0c6'); }
    P(dx, 96, 184, 2, '#e9eef2'); P(dx, 126, 184, 6, '#c8302a'); P(dx, 132, 184, 2, '#2f8f8a'); for (let k = dx; k < dx + 184; k += 4) P(k, 134, 1, 16, '#9aa4ac');
    for (let k = 0; k < 7; k++) { const wx = dx + 8 + k * 25; P(wx, 100, 20, 22, '#2a2030'); P(wx + 1, 101, 18, 20, '#3a2a3a'); P(wx + 2, 112, 16, 9, '#a8222a'); P(wx + 2, 101, 16, 1, '#ff9ac0'); }
    P(dx + 86, 98, 16, 36, '#3a2a3a'); P(dx + 88, 100, 12, 34, '#5a3a4a'); P(dx + 89, 112, 10, 6, '#f2efe6'); P(dx + 90, 114, 8, 1, '#c8302a');
    tape(dx + 80, dx + 110, 116);
    P(dx + 30, 52, 2, 32, '#555'); P(dx + 120, 52, 2, 32, '#555'); P(dx + 22, 50, 108, 22, '#151018'); P(dx + 22, 50, 108, 1, '#ff4f8a'); P(dx + 22, 71, 108, 1, '#ff4f8a');
    text('СВОБОДА', dx + 38, 56, '#ff4f8a', 2);
    P(dx + 138, 60, 26, 18, '#151018'); text('24', dx + 144, 64, '#33e0d0', 2);
    P(dx + 150, 40, 6, 6, '#ffd34a'); P(dx + 148, 42, 10, 2, '#ffd34a'); P(dx + 152, 38, 2, 10, '#ffd34a');
    /* 760–920: комбини и билборд героя */
    const kx = 768;
    P(kx, 98, 136, 52, '#e9eef2'); P(kx, 98, 136, 6, '#2fae5a'); P(kx, 104, 136, 3, '#3a6cc8'); P(kx + 4, 110, 128, 36, '#fdfbe9');
    for (let k = 0; k < 6; k++) { P(kx + 8 + k * 21, 114, 16, 20, ['#f2c46b', '#e98a7a', '#9ad0f0', '#f2c46b', '#c9e89a', '#e98a7a'][k]); P(kx + 8 + k * 21, 116, 16, 1, '#fff'); }
    P(kx + 54, 120, 26, 30, '#c9d6de'); P(kx + 66, 120, 1, 30, '#8a9aa4');
    P(kx - 6, 34, 148, 60, '#0e1230'); P(kx - 4, 36, 144, 56, '#1b3a8a'); // билборд
    poster('street', 'zenith', kx - 2, 37, 37, 54);
    text('КАПИТАН', kx + 54, 46, '#f2cd52', 2); text('ЗЕНИТ', kx + 60, 60, '#f2cd52', 2); text('ХОСИГАВА ПОД ЗАЩИТОЙ!', kx + 50, 78, '#ffffff');
    P(kx + 10, 94, 2, 4, '#555'); P(kx + 126, 94, 2, 4, '#555');
    /* 920–1080: мостик через канал, лестница вниз, фонарь */
    P(920, 100, 160, 50, '#121626'); for (let k = 920; k < 1080; k += 10) P(k, 128, 2, 22, '#5a6070'); P(920, 128, 160, 2, '#7a808c'); P(920, 136, 160, 1, '#5a6070');
    for (let k = 0; k < 8; k++) P(986 + k * 6, 132 + k * 2, 12, 2, '#3a3e4c');
    P(944, 134, 6, 16, '#c8302a'); P(943, 132, 8, 3, '#c8302a'); P(942, 140, 10, 2, '#a8222a'); // гидрант
    P(962, 126, 10, 24, '#c8302a'); P(962, 126, 10, 3, '#a8222a'); P(964, 132, 6, 1, '#111'); // почтовый ящик
    P(1040, 70, 2, 80, '#3a3e4c'); P(1034, 66, 14, 5, '#3a3e4c'); P(1036, 71, 10, 3, '#ffe08a');
    P(940, 96, 3, 32, '#2a2d36'); P(1010, 96, 3, 32, '#2a2d36'); P(922, 32, 112, 66, '#0c0d16'); P(924, 34, 108, 62, '#1a1f36');
    poster('street', 'stein', 926, 36, 40, 58);
    text('СТАЛЬНОЙ', 970, 42, '#cfe0ff'); text('ШТАЙН', 970, 50, '#ffffff', 2); text('КЛИНОК', 970, 66, '#6ae4ff'); text('ХОСИГАВЫ', 970, 73, '#6ae4ff');
    for (let k = 0; k < 4; k++) P(976 + k * 14, 84, 6, 4, ['#6ae4ff', '#cfe0ff', '#6ae4ff', '#cfe0ff'][k]);
    /* 1080–1460: гавань, забор стройки, будка, пирс */
    for (let k = 1086; k < 1310; k++) for (let y = 92; y < 150; y += 1) if (((k + y) % 7 === 0) || ((k - y) % 7 === 0)) P(k, y, 1, 1, '#6a7480');
    P(1086, 90, 224, 2, '#8a929c'); for (let k = 1086; k <= 1310; k += 32) P(k, 88, 2, 62, '#7a828c');
    P(1088, 92, 90, 58, '#141a34'); P(1088, 92, 90, 1, '#3a4262'); text('БАШНЯ ГЕРОЕВ', 1110, 95, '#f2cd52');
    poster('street', 'sumo', 1094, 103, 32, 46); poster('street', 'stein', 1138, 103, 32, 46);
    P(1180, 94, 26, 56, '#6a6f6c'); P(1182, 90, 22, 4, '#6a6f6c'); P(1184, 88, 18, 2, '#6a6f6c'); for (let y = 100; y < 144; y += 6) { P(1186, y, 4, 3, '#c8402c'); P(1196, y + 2, 4, 3, '#c8402c'); } // стела за забором
    P(1236, 108, 30, 42, '#2a2d36'); P(1238, 110, 26, 40, '#8a929c'); for (let k = 1238; k < 1264; k += 4) P(k, 110, 1, 40, '#5a626c'); // ворота
    P(1251 - Math.round((textW('ОХРАНА') + 6) / 2), 96, textW('ОХРАНА') + 6, 10, '#f2c522'); text('ОХРАНА', 1254 - Math.round((textW('ОХРАНА') + 6) / 2), 99, '#111');
    P(1300, 104, 50, 46, '#e6e8ea'); P(1296, 100, 58, 4, '#9aa2a8'); P(1306, 112, 20, 14, '#ffe08a'); P(1332, 112, 12, 38, '#c9cdd1'); P(1334, 130, 2, 2, '#333');
    P(1360, 60, 3, 90, '#444'); P(1354, 56, 16, 6, '#d9d9d9');
    P(1370, GROUND, 90, 4, '#5a4632'); for (let k = 1370; k < 1460; k += 9) P(k, GROUND, 1, 4, '#3a2a1e'); // настил пирса
    P(1370, GROUND + 4, 90, H - GROUND - 4, '#10183a'); for (let k = 1372; k < 1460; k += 8) P(k, 168 + (k % 3), 5, 1, '#2a3a7a');
    P(1396, 140, 6, 10, '#2a2a2a'); P(1394, 138, 10, 3, '#2a2a2a'); P(1436, 140, 6, 10, '#2a2a2a'); P(1434, 138, 10, 3, '#2a2a2a');
    P(1310, 158, 60, H - 158, '#17191f');
    return c;
  }

  /* ---------- передний слой: столбы и провода ---------- */
  function drawFore() {
    const w = Math.ceil(W + (WORLD - W) * PAR.fore) + 20, c = mk(w, H); C = c.getContext('2d');
    const poles = [];
    for (let x = 60; x < w - 300; x += 190) poles.push(x);
    poles.forEach(x => {
      P(x, 0, 5, H, '#14121a'); P(x + 1, 0, 1, H, '#2a2634');
      P(x - 12, 18, 30, 3, '#14121a'); P(x - 8, 32, 22, 3, '#14121a');
      P(x + 6, 40, 9, 12, '#24222c'); P(x + 7, 41, 7, 2, '#3a3846');
      P(x - 1, 60, 7, 10, '#e9e6dd'); P(x, 62, 5, 1, '#c8302a'); P(x, 65, 5, 1, '#3a6cc8');
    });
    for (let i = 0; i < poles.length - 1; i++) {
      const a = poles[i], b = poles[i + 1];
      [[-10, 19, 14], [16, 19, 10], [-6, 33, 12], [12, 33, 16]].forEach(([dx, y, sag]) => {
        for (let x = a + dx; x < b + dx; x++) { const t = (x - a - dx) / (b - a); P(x, y + Math.round(Math.sin(t * Math.PI) * sag), 1, 1, '#0c0b10'); }
      });
    }
    return c;
  }

  /* ---------- Чекпек: живые детали кадра ---------- */
  DIST.chekpek = {
    world: 1460, sky: drawSky, far: drawFar, mid: drawMid, street: drawStreet, fore: drawFore,
    under(g, t, cam) {
      // прожектор штаба героев
      const hx = 209 - Math.round(cam * PAR.far), ang = Math.sin(t / 2400) * 0.5 - 1.57;
      g.save(); g.globalAlpha = 0.12; g.fillStyle = '#fff3c8'; g.beginPath(); g.moveTo(hx, 14); g.lineTo(hx + Math.cos(ang - 0.06) * 260, 14 + Math.sin(ang - 0.06) * 260); g.lineTo(hx + Math.cos(ang + 0.06) * 260, 14 + Math.sin(ang + 0.06) * 260); g.fill(); g.restore();
    },
    live(g, t, cam) {
      // мигалки полиции у дома Кавабаты
      const blink = Math.floor(t / 260) % 2;
      const pc = 214 - cam;
      P(pc, 156, 50, 9, '#f2f2f2'); P(pc, 161, 50, 4, '#111'); P(pc + 7, 150, 32, 7, '#f2f2f2'); P(pc + 10, 151, 11, 5, '#1c2a44'); P(pc + 24, 151, 11, 5, '#1c2a44');
      P(pc + 18, 148, 5, 2, blink ? '#ff2a2a' : '#601010'); P(pc + 23, 148, 5, 2, blink ? '#202060' : '#2a6aff');
      P(pc + 4, 164, 7, 4, '#111'); P(pc + 39, 164, 7, 4, '#111'); text('ПОЛИЦИЯ', pc + 11, 156, '#1b2f57');
      if (blink) { g.save(); g.globalAlpha = 0.08; g.fillStyle = '#ff2a2a'; g.fillRect(150 - cam, 100, 100, 60); g.restore(); }
      // жёлтое такси у закусочной
      const tx = 606 - cam;
      P(tx, 156, 46, 9, '#f2c522'); P(tx + 7, 150, 30, 7, '#f2c522'); P(tx + 10, 151, 11, 5, '#1c2a44'); P(tx + 24, 151, 11, 5, '#1c2a44'); P(tx + 17, 148, 9, 2, '#111'); P(tx + 4, 164, 7, 4, '#111'); P(tx + 35, 164, 7, 4, '#111');
      for (let k = 0; k < 11; k++) P(tx + k * 4 + 1, 160, 2, 1, k % 2 ? '#111' : '#f2c522');
      // неон мигает
      if (Math.floor(t / 1700) % 5 === 0) P(572 + 22 - cam, 50, 108, 22, 'rgba(0,0,0,.45)');
      // пар из люка
      for (let k = 0; k < 4; k++) { const sy = ((t / 30 + k * 12) % 48); g.globalAlpha = 0.16 * (1 - sy / 48); P(560 - cam + Math.sin((t / 400) + k) * 3, GROUND + 6 - sy, 8, 4, '#d8dde8'); }
      g.globalAlpha = 1;
      // море бликует
      for (let k = 0; k < 10; k++) if (Math.sin(t / 300 + k * 1.7) > 0.6) P(1376 + k * 9 - cam, 166 + (k % 3) * 4, 3, 1, '#7a8ad8');
    }
  };

  /* ---------- тот, кто смотрит с крыш: еле заметный силуэт, гаснет, когда подходишь ---------- */
  // w: [{x, y, layer:'mid'|'far', from}] — x в координатах слоя; from — с какого шага дела он появляется
  function watchers(list, t, cam) {
    list.forEach((w, i) => {
      if (w.when && !w.when()) return;
      const k = w.layer === 'far' ? PAR.far : PAR.mid;
      const sx = Math.round(w.x - cam * k);
      if (sx < -8 || sx > VW + 8) return;
      // герой под ним — силуэт уходит за край крыши
      const under = Math.abs((S.x - cam) - sx) < (w.shy || 34);
      w.a = Math.max(0, Math.min(1, (w.a == null ? 1 : w.a) + (under ? -0.04 : 0.006)));
      if (w.a <= 0.01) return;
      g.save(); g.globalAlpha = w.a * (w.alpha || 0.85);
      const c = w.col || '#0a0b16', y = w.y, s = w.s || 1;
      if (s === 1) {
        P(sx - 1, y - 9, 3, 3, c); P(sx - 2, y - 6, 5, 4, c); P(sx - 2, y - 2, 2, 3, c); P(sx + 1, y - 2, 2, 3, c); P(sx + 3, y - 6, 1, 3, c);
        if (Math.sin(t / 900 + i * 2.1) > 0.93) P(sx, y - 8, 1, 1, w.glint || '#5a2a32');
      } else {
        P(sx - 1, y - 13, 4, 4, c); P(sx - 3, y - 9, 7, 6, c); P(sx - 2, y - 3, 2, 4, c); P(sx + 1, y - 3, 2, 4, c); P(sx - 4, y - 8, 1, 4, c); P(sx + 4, y - 8, 1, 4, c);
        if (Math.sin(t / 900 + i * 2.1) > 0.93) P(sx, y - 12, 2, 1, w.glint || '#5a2a32');
      }
      g.restore();
    });
  }

  /* ---------- люди ---------- */
  function drawSan(x, y, dir, ph, moving) {
    C.save(); C.translate(Math.round(x), Math.round(y)); if (dir < 0) C.scale(-1, 1);
    const sw = moving ? Math.round(Math.sin(ph) * 3) : 0, bob = moving ? Math.abs(Math.round(Math.sin(ph) * 1)) : 0;
    P(-4 - sw, -11, 3, 9, '#22252e'); P(-5 - sw, -2, 5, 2, '#e9e9e9'); // дальняя нога
    P(-2 + sw, -11, 3, 9, '#2c303a'); P(-2 + sw, -2, 5, 2, '#f4f4f4');
    P(-6 + sw, -20 - bob, 3, 8, '#8d2a1c'); // дальняя рука
    P(-6, -22 - bob, 11, 12, '#c8432f'); P(-6, -22 - bob, 2, 12, '#a8382a'); P(3, -21 - bob, 2, 11, '#d8583f'); P(-6, -11 - bob, 11, 1, '#8d2a1c');
    P(-5, -23 - bob, 9, 2, '#1f4f52'); P(-6, -22 - bob, 2, 3, '#1b1d22'); P(4, -22 - bob, 2, 3, '#1b1d22'); P(5, -21 - bob, 1, 1, '#2bb3a3');
    P(1 - sw, -20 - bob, 3, 8, '#b5392a'); P(1 - sw, -12 - bob, 3, 2, '#e8c3a0');
    P(-3, -31 - bob, 8, 8, '#e8c3a0'); P(-3, -25 - bob, 8, 2, '#c99b78'); P(3, -28 - bob, 1, 1, '#1a1416'); P(1, -26 - bob, 2, 1, '#f2dcb8');
    P(-4, -33 - bob, 9, 4, '#1c1a24'); P(-5, -31 - bob, 3, 5, '#1c1a24'); P(-3, -34 - bob, 2, 1, '#1c1a24'); P(1, -35 - bob, 2, 2, '#1c1a24'); P(4, -30 - bob, 2, 2, '#1c1a24'); P(0, -33 - bob, 3, 1, '#3a3a55');
    C.restore();
  }
  function drawSpectre(x, y, dir, ph, moving) {
    C.save(); C.translate(Math.round(x), Math.round(y)); if (dir < 0) C.scale(-1, 1);
    const sw = moving ? Math.round(Math.sin(ph) * 2) : 0;
    P(-3 - sw, -10, 3, 9, '#1e1e24'); P(-4 - sw, -1, 5, 1, '#0c0c10');
    P(0 + sw, -10, 3, 9, '#26262e'); P(0 + sw, -1, 5, 1, '#0c0c10');
    P(-7, -30, 13, 22, '#a89a7d'); P(-8, -14, 15, 6, '#a89a7d'); P(-7, -30, 3, 22, '#8a7d65'); P(4, -29, 2, 20, '#bfb196'); // пальто
    P(-8, -20, 15, 2, '#6e624b'); P(-1, -29, 1, 20, '#7d7055'); P(1, -26, 1, 1, '#3a3128'); P(1, -22, 1, 1, '#3a3128');
    P(-6, -31, 4, 3, '#b8a988'); P(2, -31, 4, 3, '#b8a988'); // поднятый воротник
    P(-9, -27, 3, 10, '#988a6e'); P(-9, -17, 3, 2, '#1a1a1a'); // руки за спиной
    P(-3, -39, 8, 9, '#f4efe6'); P(-3, -33, 8, 2, '#ddd5c6'); P(2, -36, 2, 1, '#18120f'); P(-1, -36, 1, 1, '#18120f'); P(3, -34, 1, 1, '#f08f95'); P(1, -32, 2, 1, '#b8322b'); // маска окамэ
    P(-4, -35, 1, 3, '#c9c5bd');
    P(-6, -40, 13, 2, '#4a4540'); P(-3, -45, 8, 5, '#57524c'); P(-3, -42, 8, 2, '#151413'); P(-1, -45, 2, 1, '#3d3934'); // шляпа
    C.restore();
  }
  const NPC = {
    cop(x, y, t) { const b = Math.round(Math.sin(t / 600)); P(x - 3, y - 10, 3, 10, '#1b2f57'); P(x + 1, y - 10, 3, 10, '#1b2f57'); P(x - 5, y - 22 - b, 11, 12, '#203a6b'); P(x - 1, y - 21 - b, 3, 6, '#e8ecf2'); P(x + 3, y - 18 - b, 2, 3, '#d9b44a');
      P(x - 3, y - 30 - b, 7, 8, '#e0b48e'); P(x - 4, y - 32 - b, 9, 3, '#0f1a33'); P(x - 5, y - 30 - b, 11, 1, '#0f1a33'); P(x - 2, y - 27 - b, 1, 1, '#111'); P(x + 6, y - 20 - b, 2, 8, '#203a6b'); P(x + 7, y - 12 - b, 2, 2, '#ffe08a'); },
    granny(x, y, t) { const b = Math.round(Math.sin(t / 700)); P(x - 4, y - 8, 9, 8, '#5d4060'); P(x - 5, y - 18 - b, 10, 11, '#7a5a7d'); P(x - 4, y - 25 - b, 7, 7, '#d8ad8c'); P(x - 5, y - 27 - b, 8, 3, '#d9d6d2'); P(x - 6, y - 29 - b, 4, 4, '#cfcbc6');
      P(x - 3, y - 22 - b, 1, 1, '#111'); P(x - 8, y - 14, 1, 14, '#6a4a2e'); P(x - 9, y - 15, 3, 1, '#6a4a2e'); },
    kids(x, y, t) { const j = Math.abs(Math.round(Math.sin(t / 220) * 2));
      P(x - 9, y - 6, 2, 6, '#2a2d36'); P(x - 6, y - 6, 2, 6, '#2a2d36'); P(x - 10, y - 14 - j, 7, 8, '#3d7fc4'); P(x - 9, y - 20 - j, 5, 6, '#e8c3a0'); P(x - 10, y - 21 - j, 7, 2, '#2b1d18'); P(x - 4, y - 18 - j, 6, 2, '#f2cd52');
      P(x + 3, y - 7, 2, 7, '#2a2d36'); P(x + 6, y - 7, 2, 7, '#2a2d36'); P(x + 2, y - 16, 8, 9, '#e2b23a'); P(x + 3, y - 22, 6, 6, '#e8c3a0'); P(x + 2, y - 23, 8, 2, '#151318'); P(x + 1, y - 18, 2, 2, '#c8302a'); },
    guard(x, y, t) { const b = Math.round(Math.sin(t / 500)); P(x - 3, y - 10, 3, 10, '#26324a'); P(x + 1, y - 10, 3, 10, '#26324a'); P(x - 6, y - 23 - b, 13, 13, '#26324a'); P(x - 5, y - 22 - b, 4, 12, '#d7ef3c'); P(x + 2, y - 22 - b, 4, 12, '#d7ef3c'); P(x - 5, y - 16 - b, 11, 1, '#e6e9ee');
      P(x - 3, y - 31 - b, 8, 8, '#dcae86'); P(x - 4, y - 33 - b, 10, 3, '#1f2a40'); P(x + 4, y - 31 - b, 3, 1, '#121a2a'); P(x + 2, y - 26 - b, 3, 1, '#9b9b9b'); }
  };

  /* ---------- игровой цикл ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - (last || now)); last = now;
    if (!S) return;
    const t = now;
    // движение
    let vx = 0;
    if (!S.paused) {
      if (keys.left) vx = -1; else if (keys.right) vx = 1;
      else if (S.walkTo != null) { const d = S.walkTo - S.x; if (Math.abs(d) < 1.5) S.walkTo = null; else vx = Math.sign(d); }
    }
    const sp = 0.062;
    if (vx) { S.x = Math.max(S.lo + 10, Math.min(S.hi - 12, S.x + vx * sp * dt)); S.dir = vx; S.ph += dt * 0.018; if (S.ph - S.lastStep > Math.PI) { S.lastStep = S.ph; if (window.Sound) Sound.sfx('step'); } }
    const target = S.x - S.dir * 20, ds = target - S.sx;
    S.smove = Math.abs(ds) > 3;
    if (S.smove) { S.sx += Math.sign(ds) * Math.min(Math.abs(ds), sp * 0.92 * dt); S.sdir = Math.sign(ds); S.sph += dt * 0.012; } else S.sdir = S.dir;
    S.cam += ((S.x - VW * 0.42) - S.cam) * Math.min(1, dt * 0.006);
    S.cam = Math.max(S.lo, Math.min(S.hi - VW, S.cam));
    // ближайшая точка интереса
    let best = null, bd = 16;
    S.items.forEach(it => { if (it.hidden && it.hidden()) return; const d = Math.abs(it.x - S.x); if (d < bd) { bd = d; best = it; } });
    if (best !== S.near) { S.near = best; S.cfg.onPrompt && S.cfg.onPrompt(best); }
    // рисуем
    C = g;
    g.drawImage(L.sky, VW - W, 0);
    const cam = Math.round(S.cam);
    const D = S.def;
    if (D.under) D.under(g, t, cam);
    g.drawImage(L.far, -Math.round(cam * PAR.far), 0);
    if (D.midUnder) D.midUnder(g, t, cam);
    g.drawImage(L.mid, -Math.round(cam * PAR.mid), 0);
    if (D.midOver) D.midOver(g, t, cam);
    if (D.watcher) watchers(D.watcher, t, cam);
    g.drawImage(L.street, -cam, 0);
    if (D.live) D.live(g, t, cam);
    // метки над дверями
    (S.cfg.marks ? S.cfg.marks() : []).forEach(m => {
      const mx = Math.round(m.x - cam), my = 112 + Math.round(Math.sin(t / 260) * 2);
      if (mx < -10 || mx > VW + 10) return;
      if (m.kind === 'next') { P(mx - 2, my - 9, 5, 7, '#ffd34a'); P(mx - 2, my, 5, 2, '#ffd34a'); P(mx - 3, my - 10, 7, 1, '#000'); }
      else if (m.kind === 'done') { P(mx - 3, my - 2, 2, 2, '#5fe08a'); P(mx - 1, my, 2, 2, '#5fe08a'); P(mx + 1, my - 2, 2, 2, '#5fe08a'); P(mx + 3, my - 4, 2, 2, '#5fe08a'); }
      else if (m.kind === 'new') { P(mx, my - 10, 1, 1, '#fff'); P(mx - 1, my - 9, 3, 1, '#7fd8ff'); P(mx - 2, my - 8, 5, 3, '#7fd8ff'); P(mx - 1, my - 5, 3, 1, '#7fd8ff'); P(mx, my - 4, 1, 1, '#7fd8ff'); }
      else if (m.kind === 'talk') { P(mx - 3, my - 4, 7, 5, '#f2efe6'); P(mx - 1, my + 1, 2, 2, '#f2efe6'); P(mx - 2, my - 2, 1, 1, '#333'); P(mx, my - 2, 1, 1, '#333'); P(mx + 2, my - 2, 1, 1, '#333'); }
    });
    // прохожие
    S.items.forEach(it => { if (it.kind === 'npc' && NPC[it.sprite] && !(it.hidden && it.hidden())) { C.save(); const dx = Math.abs(it.x - S.x); if (dx < 18) C.globalAlpha = 0.25 + 0.75 * dx / 18; /* герои прошли сквозь прохожего: он блекнет, чтобы зонт или флажок не «торчали» из головы */ if (it.x < S.x) { C.translate(Math.round(it.x - cam) * 2, 0); C.scale(-1, 1); } NPC[it.sprite](Math.round(it.x - cam), GROUND, t); C.restore(); } });
    // герои
    const sanFirst = S.dir < 0 ? S.sx < S.x : S.sx > S.x;
    if (sanFirst) drawSan(S.x - cam, GROUND, S.dir, S.ph, !!vx);
    drawSpectre(S.sx - cam, GROUND, S.sdir, S.sph, S.smove);
    if (!sanFirst) drawSan(S.x - cam, GROUND, S.dir, S.ph, !!vx);
    // отражения в лужах
    g.save(); g.globalAlpha = 0.16; g.translate(0, (GROUND + 9) * 2); g.scale(1, -1);
    g.drawImage(cv, 0, GROUND - 26, VW, 26, 0, GROUND + 9 - 26, VW, 26);
    g.restore();
    g.drawImage(L.fore, -Math.round(cam * PAR.fore), 0);
    // дождь
    if (S.rain) {
      g.fillStyle = 'rgba(170,190,240,.5)';
      S.drops.forEach(d => { d.y += d.v * dt; d.x -= d.v * dt * 0.25; if (d.y > d.floor) { if (d.y < d.floor + 2) { g.fillRect(Math.round(d.x) - 1, d.floor, 1, 1); g.fillRect(Math.round(d.x) + 1, d.floor, 1, 1); } d.y = -4 - Math.random() * 40; d.x = Math.random() * (VW + 40); d.floor = GROUND + 2 + Math.random() * 26; } g.fillRect(Math.round(d.x), Math.round(d.y), 1, 3); });
    }
  }

  function onKey(e, down) {
    if (!S || S.paused) { if (!down) { keys.left = keys.right = false; } return; }
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'ф' || k === 'Ф') { keys.left = down; S.walkTo = null; e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D' || k === 'в' || k === 'В') { keys.right = down; S.walkTo = null; e.preventDefault(); }
    else if (down && !e.repeat && (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'e' || k === 'E' || k === 'ц' || k === 'у' || k === 'Enter' || k === ' ')) { e.preventDefault(); act(); }
  }
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  function act() { if (S && !S.paused && S.near && S.cfg.onAct) S.cfg.onAct(S.near); }
  function tap(e) {
    if (!S || S.paused) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW;
    S.walkTo = Math.max(S.lo + 10, Math.min(S.hi - 12, S.cam + x));
  }

  window.Walk = {
    get WORLD() { return WORLD; },
    // для районов в других файлах: регистрация и инструменты рисования
    district(name, def) { DIST[name] = def; },
    kit: { W, H, GROUND, PAR, mk, rng, P, text, textW, glyph, neonColumn, poster, windowLit, tape, NPC, get world() { return WORLD; }, get vw() { return VW; }, set ctx(c) { C = c; }, get ctx() { return C; } },
    start(canvas, cfg) {
      cv = canvas; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      VW = cfg.viewW || W; cv.width = VW; cv.height = H; g.imageSmoothingEnabled = false;
      const name = DIST[cfg.district] ? cfg.district : 'chekpek', def = DIST[name];
      WORLD = def.world;
      if (!CACHE[name]) {
        PLACES = [];
        const Lx = { sky: def.sky(), far: def.far(), mid: def.mid(), street: def.street(), fore: def.fore() };
        loadPosters(PLACES, Lx); CACHE[name] = Lx;
      }
      L = CACHE[name];
      // bounds — квартал, дальше которого пешком не уйти (между кварталами ездят транспортом)
      const lo = cfg.bounds ? cfg.bounds[0] : 0, hi = cfg.bounds ? cfg.bounds[1] : WORLD;
      const x = Math.max(lo + 10, Math.min(hi - 12, cfg.x != null ? cfg.x : (cfg.start || 40)));
      S = { cfg, def, lo, hi, items: cfg.items || [], x, sx: x - 20, dir: cfg.dir || 1, sdir: cfg.dir || 1, ph: 0, sph: 0, lastStep: 0, cam: Math.max(lo, Math.min(hi - VW, x - VW * 0.42)), near: undefined, paused: false, walkTo: null, rain: cfg.rain !== false,
        drops: Array.from({ length: Math.round(110 * VW / W) }, () => ({ x: Math.random() * (VW + 40), y: Math.random() * H, v: 0.16 + Math.random() * 0.1, floor: GROUND + 2 + Math.random() * 26 })) };
      keys.left = keys.right = false;
      if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      cv.onpointerdown = tap;
    },
    stop() { cancelAnimationFrame(raf); raf = 0; window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); keys.left = keys.right = false; },
    pause(p) { if (S) { S.paused = !!p; S.walkTo = null; keys.left = keys.right = false; } },
    hold(dir, on) { if (!S) return; S.walkTo = null; if (dir < 0) keys.left = on; else keys.right = on; },
    act,
    get x() { return S ? S.x : 0; },
    get dir() { return S ? S.dir : 1; },
    setRain(on) { if (S) S.rain = on; },
    refresh() { if (S) { S.near = undefined; } }
  };
})();
