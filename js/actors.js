/* Кто живёт в каждом месте и что делает. Координаты — метры в мире сцены (см. scenes*.js).
   Шаги сценария: wait, walk:[x,z], face:угол|'cam', look:[x,y,z]|'cam', wave, talk(to), anim:'wipe'|'write'|'cross'|'crouch'|'scratch'|'point'|'nod'|'shrug'|'stir'|'watch'|'hips'|'sit'|'eat'|'grab'|'struggle'|'hold'|'lean'.
   После последнего шага сценарий начинается заново (приветствие — только при входе). */
(function () {
  const S = Live.SCENES, C = () => Art.CAM;

  /* ---------- кухня Кавабаты: Ода записывает, Спектр осматривает стол ---------- */
  S.kitchen = {
    get cam() { return C().kitchen; },
    actors: () => [
      { id: 'oda', look: 'oda', x: 1.15, z: 2.75, yaw: 200, slot: 'room', greet: true, prop: { kind: 'notebook', side: -1 },
        script: [{ anim: 'write', t: 4 }, { look: [0.1, 0.35, 1.4], t: 2 }, { anim: 'write', t: 3 }, { walk: [0.75, 3.0], speed: 0.7 }, { face: 230 }, { talk: 1, t: 2.6, to: 'spectre' }, { anim: 'cross', t: 3.5 }, { walk: [1.15, 2.75], speed: 0.7 }, { face: 200 }] },
      { id: 'spectre', look: 'spectre', x: -1.6, z: 2.75, yaw: 160, slot: 'room', greet: true,
        script: [{ walk: [-0.55, 2.4], speed: 0.8 }, { look: [0.12, 0.33, 1.45], t: 1.6 }, { anim: 'crouch', t: 3.6 }, { walk: [-1.9, 2.3], speed: 0.8 }, { face: -100 }, { look: [-2.6, 0.75, 2.05], t: 2.6 }, { anim: 'scratch', t: 1.6 }, { walk: [-1.3, 3.0], speed: 0.8 }, { face: 'cam' }, { talk: 1, t: 2.6, to: 'oda' }, { anim: 'hips', t: 2 }] }
    ]
  };

  /* ---------- рыбная лавка: Мураками за прилавком, Спектр смотрит книгу, Сан скучает у бочек ---------- */
  S.fishshop = {
    get cam() { return C().fishshop; },
    actors: () => [
      { id: 'murakami', look: 'murakami', x: 0.6, z: 1.32, yaw: 180, slot: 'counter', greet: true,
        script: [{ anim: 'wipe', t: 4.5, y: 0.1 }, { look: 'cam', t: 1.4 }, { talk: 1, t: 2.6 }, { anim: 'cross', t: 3 }, { walk: [-0.5, 1.4], speed: 0.6 }, { face: 180 }, { anim: 'wipe', t: 3.2, y: 0.1 }, { anim: 'scratch', t: 1.4 }, { walk: [0.6, 1.32], speed: 0.6 }, { face: 180 }, { anim: 'hips', t: 2.4 }] },
      { id: 'spectre', look: 'spectre', x: -2.0, z: 0.05, yaw: 120, slot: 'floor',
        script: [{ walk: [-0.85, -0.12], speed: 0.7 }, { face: 0 }, { look: [-0.35, 1.05, 0.62], t: 2.8 }, { anim: 'point', t: 1.4, at: [-0.35, 1.05, 0.62] }, { talk: 1, t: 2.4, to: 'murakami' }, { walk: [-2.15, 0.35], speed: 0.7 }, { face: -60 }, { look: [-3.2, 1.1, 1.5], t: 2.6 }, { anim: 'scratch', t: 1.4 }, { face: 'cam' }, { wait: 1.2 }] },
      { id: 'san', look: 'san', x: 3.05, z: 2.25, yaw: 215, slot: 'back', mood: 'grumpy',
        script: [{ anim: 'cross', t: 5 }, { look: [2.1, 0.85, 1.05], t: 2.2 }, { anim: 'hips', t: 2.6 }, { look: 'cam', t: 1.4 }, { anim: 'shrug', t: 1.8 }, { anim: 'cross', t: 4 }] }
    ]
  };

  /* ---------- закусочная: Кэн нервничает, Дорис с кофейником, посетитель ест, Спектр у столика №3 ---------- */
  S.diner = {
    get cam() { return C().diner; },
    actors: () => [
      { id: 'ken', look: 'ken', x: 1.75, z: 2.95, yaw: 180, slot: 'staff', mood: 'nervous', prop: { kind: 'rag' },
        script: [{ anim: 'wipe', t: 4, y: 0.16 }, { look: 'cam', t: 1 }, { anim: 'scratch', t: 1.3 }, { walk: [2.3, 2.95], speed: 0.55 }, { face: 180 }, { anim: 'wipe', t: 3, y: 0.16 }, { look: [0.55, 2.42, 1.6], t: 1.2 }, { walk: [1.75, 2.95], speed: 0.55 }, { face: 180 }, { anim: 'cross', t: 2.4 }] },
      { id: 'doris', look: 'doris', x: 3.7, z: 2.95, yaw: 180, slot: 'staff', greet: true, mood: 'happy', prop: { kind: 'pot' },
        script: [{ walk: [0.35, 2.95], speed: 0.9 }, { face: 180 }, { anim: 'hold', t: 2.2 }, { talk: 1, t: 2.4, to: 'ken' }, { walk: [3.7, 2.95], speed: 0.9 }, { face: 180 }, { anim: 'hold', t: 2 }, { look: 'cam', t: 1.5 }] },
      { id: 'guest', look: 'worker', x: 3.58, z: 1.47, yaw: 0, slot: 'stools',
        script: [{ anim: 'eat', t: 6, y: 0.78 }, { anim: 'sit', t: 2.2, y: 0.78 }, { anim: 'eat', t: 5, y: 0.78 }] },
      { id: 'spectre', look: 'spectre', x: -0.75, z: 0.25, yaw: 250, slot: 'aisle',
        script: [{ look: [-2.4, 0.8, 0.33], t: 2.4 }, { anim: 'crouch', t: 3.2 }, { walk: [0.15, 0.55], speed: 0.75 }, { face: 20 }, { look: [0.55, 2.42, 1.6], t: 2.2 }, { anim: 'point', t: 1.5, at: [0.55, 2.42, 1.6] }, { walk: [-0.75, 0.25], speed: 0.75 }, { face: 'cam' }, { talk: 1, t: 2.2 }, { face: 250 }] }
    ]
  };

  /* ---------- гавань: Спектр у стелы; Тэрада в окне будки, потом снаружи; призрак над будкой ---------- */
  S.harbor = {
    get cam() { return C().harbor; },
    actors: sol => {
      const list = [
        { id: 'spectre', look: 'spectre', x: -1.7, z: 2.2, yaw: 200, slot: 'stele',
          script: [{ look: [-2.7, 1.2, 2.6], t: 3 }, { walk: [-1.95, 1.55], speed: 0.6 }, { anim: 'crouch', t: 3 }, { walk: [-1.6, 2.25], speed: 0.6 }, { face: 200 }, { anim: 'scratch', t: 1.4 }, { look: sol.booth && !sol.capture ? [3.0, 3.2, 3.4] : 'cam', t: 2 }, { talk: 1, t: 2.2 }] }
      ];
      if (!sol.booth) list.push({ id: 'terada', look: 'terada', x: 2.9, z: 3.55, yaw: 180, slot: 'window', mood: 'scared', shadowOp: 0,
        script: [{ look: 'cam', t: 2 }, { anim: 'cross', t: 3 }, { look: [-1.7, 1.6, 2.2], t: 2 }, { anim: 'scratch', t: 1.2 }, { look: [5, 1.6, 0], t: 1.6 }] });
      else list.push({ id: 'terada', variant: 'out', look: 'terada', x: 4.75, z: 2.7, yaw: 200, slot: 'outside', mood: 'scared',
        script: [{ anim: 'cross', t: 4 }, { look: sol.capture ? 'cam' : [3.0, 3.4, 3.4], t: 2.2 }, { anim: 'scratch', t: 1.2 }, { walk: [4.45, 2.45], speed: 0.45 }, { walk: [4.85, 2.75], speed: 0.45 }, { face: 200 }] });
      return list;
    }
  };
  /* ---------- переезд Ватари-доори: Хаттори с фонарём у дзидзо, Спектр у следов, прохожая под зонтом ---------- */
  S.crossing = {
    get cam() { return C().crossing; },
    actors: () => [
      { id: 'hattori', look: 'hattori', x: 4.85, z: -2.3, yaw: 215, slot: 'hattori', prop: { kind: 'lantern' }, greet: true,
        script: [{ look: [-5.2, 1.4, -2.4], t: 3 }, { anim: 'nod', t: 1.4 }, { look: 'cam', t: 2 }, { walk: [4.55, -1.5], speed: 0.32 }, { face: 230 }, { look: [-1.8, 0, -2], t: 2.4 }, { walk: [4.85, -2.3], speed: 0.32 }, { face: 215 }, { anim: 'scratch', t: 1.4 }] },
      { id: 'spectre', look: 'spectre', x: -0.45, z: -2.1, yaw: 250, slot: 'road',
        script: [{ look: [-1.8, 0, -2.0], t: 2 }, { anim: 'crouch', t: 3.6 }, { walk: [-0.3, -0.4], speed: 0.7 }, { face: -10 }, { look: [-3.85, 2.3, 5.5], t: 2.4 }, { anim: 'point', t: 1.6, at: [-3.85, 2.3, 5.5] }, { walk: [-0.45, -2.1], speed: 0.7 }, { face: 'cam' }, { talk: 1, t: 2.2 }, { face: 250 }] },
      { id: 'walker', look: 'woman', x: 2.25, z: 7.5, yaw: 180, slot: 'road', prop: { kind: 'umbrella', clear: true, side: 1 },
        script: [{ walk: [2.4, -5.2], speed: 1.0 }, { face: 20 }, { wait: 0.6 }, { walk: [2.2, 7.5], speed: 1.0 }, { face: 180 }, { wait: 2.5 }] }
    ]
  };

  /* ---------- гараж Рюто: Кумагаи сторожит, Спектр ходит у красной машины ---------- */
  S.garage = {
    get cam() { return C().garage; },
    actors: () => [
      { id: 'kumagai', look: 'kumagai', x: 2.75, z: 0.55, yaw: 205, slot: 'kumagai', mood: 'grumpy',
        script: [{ anim: 'nod', t: 1.2 }, { anim: 'cross', t: 5 }, { look: 'cam', t: 1.5 }, { anim: 'watch', t: 2.2 }, { anim: 'cross', t: 4 }, { look: [-1.0, 0.9, 2.7], t: 2 }, { talk: 1, t: 2.2, to: 'spectre' }, { anim: 'hips', t: 2.5 }] },
      { id: 'spectre', look: 'spectre', x: -1.55, z: 0.45, yaw: 120, slot: 'spec',
        script: [{ look: [-0.3, 0.9, 1.0], t: 2.5 }, { anim: 'crouch', t: 3 }, { walk: [-2.05, 0.05], speed: 0.6 }, { face: -95 }, { look: [-3.05, 1.55, -0.1], t: 2.5 }, { walk: [-1.5, 0.45], speed: 0.6 }, { face: 40 }, { talk: 1, t: 2.2, to: 'kumagai' }, { anim: 'hips', t: 2 }] }
    ]
  };

  /* ---------- Мукаси-гай: Тиё в своей собе, по проходу ходят люди — ближе к нам они крупнее ---------- */
  const corridorSlot = a => { const zs = Art.CAM.arcadeZ || []; let k = -1; for (let i = 0; i < zs.length; i++) if (zs[i] > a.z) k = i; return k < 0 ? 'cfar' : 'c' + k; };
  S.arcade = {
    get cam() { return C().arcade; },
    actors: () => [
      { id: 'chiyo', look: 'chiyo', x: 2.55, z: 2.45, yaw: -90, slot: 'soba', greet: true, mood: 'happy',
        script: [{ face: -90 }, { anim: 'wipe', t: 3.5, y: 0.12 }, { face: 40 }, { anim: 'stir', t: 3.5 }, { face: -90 }, { talk: 1, t: 2 }, { anim: 'nod', t: 1.5 }] },
      { id: 'salary', look: 'salary', x: 0.35, z: 10.5, yaw: 180, slot: corridorSlot, prop: { kind: 'briefcase' },
        script: [{ walk: [0.55, -2.3], speed: 1.15 }, { face: 0 }, { walk: [0.25, 10.8], speed: 1.15 }, { face: 180 }, { wait: 3 }] },
      { id: 'granny', look: 'granny', x: -0.75, z: -1.0, yaw: 0, slot: corridorSlot,
        script: [{ walk: [-0.6, 9.5], speed: 0.55 }, { face: 180 }, { look: [-2.2, 1.6, 8.0], t: 2 }, { walk: [-0.8, -1.2], speed: 0.55 }, { face: 0 }, { wait: 1.5 }] },
      { id: 'student', look: 'student', x: -0.4, z: 11.2, yaw: 0, slot: corridorSlot,
        script: [{ look: [-0.2, 1.75, 12], t: 4 }, { anim: 'scratch', t: 1.5 }, { walk: [1.0, 4.0], speed: 1.0 }, { face: -90 }, { look: [2.6, 1.6, 2.4], t: 2 }, { walk: [-0.4, 11.2], speed: 1.0 }, { face: 0 }] }
    ]
  };

  /* ---------- Линия Ноль: Спектр с фонариком; после погони Сан держит Фонарщика ---------- */
  S.line0 = {
    get cam() { return C().line0; },
    actors: sol => sol.chase ? [
      { id: 'san', look: 'san', x: 4.8, y: 1.0, z: -0.95, yaw: 75, slot: 'chase', mood: 'grumpy', script: [{ anim: 'grab', t: 8 }] },
      { id: 'lantern', look: 'lantern', x: 5.5, y: 1.0, z: -0.75, yaw: 200, slot: 'chase', mood: 'scared', script: [{ anim: 'struggle', t: 8 }] }
    ] : [
      { id: 'spectre', look: 'spectre', x: -2.5, y: 1.0, z: -2.65, yaw: 90, slot: 'platform', prop: { kind: 'flashlight' },
        script: [{ walk: [1.0, -2.55], speed: 0.55 }, { face: 60 }, { look: [2.45, 1.6, -0.95], t: 2.5 }, { walk: [-2.5, -2.65], speed: 0.55 }, { face: -60 }, { look: [-4.0, 2.0, -2.2], t: 2.5 }, { anim: 'crouch', t: 2.5 }] }
    ]
  };

  // в деле №2 места называются по функциям рисования
  S.tCrossingScene = S.crossing; S.tGarage = S.garage; S.tArcade = S.arcade; S.tLine0 = S.line0;
})();
