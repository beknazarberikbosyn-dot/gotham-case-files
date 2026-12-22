/* Live: всё, что движется само.
   1) Места преступлений: люди-риги (js/rig.js) по сценариям, в своих «слотах» внутри SVG, чтобы предметы
      впереди их по-прежнему загораживали; эффекты — мигание и тускнение ламп, качание от ветра, дождь,
      секундные стрелки, пар, пыль.
   2) Портреты в диалогах и на сюжетных страницах: голова дышит и чуть поворачивается на шее,
      глаза моргают и бегают, брови ходят, губы двигаются, пока идёт реплика.
   Один общий цикл кадров; если вкладка скрыта, браузер сам его ставит на паузу. */
(function () {
  const Live = { SCENES: {}, speaking: null };
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, last = 0, T0 = performance.now();
  let scene = null;            // { root, art, actors:[], slots:{}, fx:[] }
  const faces = [];            // оживлённые портреты
  const cache = {};            // актёры по месту: возвращаясь, люди продолжают с того же места

  /* ================= ЭФФЕКТЫ ================= */
  // обёртки для сцен: возвращают <g> с data-fx; координаты опор — в системе координат этой группы
  const FX = {
    flicker: (inner, k, sp) => `<g data-fx="flicker" data-k="${k || 0.25}" data-sp="${sp || 1}">${inner}</g>`,
    buzz: (inner, seed) => `<g data-fx="buzz" data-seed="${seed || 1}">${inner}</g>`,
    sway: (inner, px, py, a, p, ph) => `<g data-fx="sway" data-px="${px.toFixed(1)}" data-py="${py.toFixed(1)}" data-a="${a}" data-p="${p || 3}" data-ph="${ph || 0}">${inner}</g>`,
    bob: (inner, a, p, ph) => `<g data-fx="bob" data-a="${a}" data-p="${p || 3}" data-ph="${ph || 0}">${inner}</g>`,
    // дождь уезжает в отдельный слой поверх сцены: его движение — дело видеокарты, сцену не перерисовывает
    rain: (inner, dx, dy, sp) => `<g data-fx="rain" data-dx="${dx || -60}" data-sp="${sp || 1}"><g class="rin">${inner}</g></g>`,
    spin: (inner, cx, cy, mode) => `<g data-fx="spin" data-cx="${cx.toFixed(1)}" data-cy="${cy.toFixed(1)}" data-m="${mode || 's'}">${inner}</g>`,
    blink: (inner, p, d, ph) => `<g data-fx="blink" data-p="${p || 1}" data-d="${d || 0.5}" data-ph="${ph || 0}">${inner}</g>`,
    pulse: (inner, k, p) => `<g data-fx="pulse" data-k="${k || 0.3}" data-p="${p || 2}">${inner}</g>`,
    drift: (inner, h, p, ph) => `<g data-fx="drift" data-h="${h || 40}" data-p="${p || 4}" data-ph="${ph || 0}">${inner}</g>`,
    slot: name => `<g data-live="${name}"></g>`
  };
  Live.FX = FX;
  // шумок: сумма синусов, 0..1
  const nz = (t, s) => 0.5 + 0.5 * (Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 4.3 + s * 2.1) * 0.3 + Math.sin(t * 11.1 + s * 0.7) * 0.2);
  function fxStep(el, t) {
    const d = el.dataset, k = d.fx;
    if (k === 'flicker') { const v = 1 - (+d.k) * nz(t * (+d.sp), +(d.seed || 0) + el._seed); el.setAttribute('opacity', v.toFixed(3)); }
    else if (k === 'buzz') {
      // люминесцентная трубка: почти всегда горит, иногда дрожит и гаснет на миг
      const s = +d.seed, c = (t + s * 7.3) % 9;
      let v = 1; if (c < 0.7) v = Math.sin(c * 60) > 0 ? 1 : 0.15; else if (c < 0.9) v = 0.4;
      el.setAttribute('opacity', v);
    }
    else if (k === 'sway') el.setAttribute('transform', `rotate(${(+d.a * Math.sin(t * 2 * Math.PI / (+d.p) + (+d.ph)) + (+d.a) * 0.3 * Math.sin(t * 5.1 + (+d.ph))).toFixed(2)} ${d.px} ${d.py})`);
    else if (k === 'bob') el.setAttribute('transform', `translate(0 ${(+d.a * Math.sin(t * 2 * Math.PI / (+d.p) + (+d.ph))).toFixed(2)})`);
    else if (k === 'rain') { const u = (t * 1.1 * (+d.sp)) % 1; el.setAttribute('transform', `translate(${(+d.dx * u).toFixed(1)} ${(+d.dy * u).toFixed(1)})`); }
    else if (k === 'spin') {
      const now = new Date(), m = d.m;
      const deg = m === 's' ? (now.getSeconds() + now.getMilliseconds() / 1000) * 6 : m === 'm' ? (now.getMinutes() + now.getSeconds() / 60) * 6 : ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
      el.setAttribute('transform', `rotate(${deg.toFixed(2)} ${d.cx} ${d.cy})`);
    }
    else if (k === 'blink') { const u = ((t + (+d.ph)) / (+d.p)) % 1; el.setAttribute('opacity', u < (+d.d) ? 1 : 0); }
    else if (k === 'pulse') el.setAttribute('opacity', (1 - (+d.k) * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI / (+d.p)))).toFixed(3));
    else if (k === 'drift') { const u = ((t + (+d.ph)) / (+d.p)) % 1; el.setAttribute('transform', `translate(${(Math.sin(u * 6 + (+d.ph)) * 6).toFixed(1)} ${(-u * (+d.h)).toFixed(1)})`); el.setAttribute('opacity', (Math.sin(u * Math.PI)).toFixed(2)); }
  }

  /* ================= МЕСТО ================= */
  Live.mountScene = function (root, art, sol) {
    const svg = root.querySelector('svg'); if (!svg) return;
    if (!svg.querySelector('#rig-glowR')) { const d = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); d.innerHTML = Rig.DEFS; svg.insertBefore(d, svg.firstChild); }
    const def = Live.SCENES[art];
    const slots = {}; svg.querySelectorAll('[data-live]').forEach(g => { slots[g.dataset.live] = g; });
    root.querySelectorAll('.fx-rain').forEach(e => e.remove());
    svg.querySelectorAll('[data-fx="rain"]').forEach(g => {
      const inner = g.querySelector('.rin').innerHTML, dx = +g.dataset.dx || -60, sp = +g.dataset.sp || 1;
      const layer = document.createElement('div'); layer.className = 'fx-rain';
      layer.innerHTML = `<svg viewBox="0 0 960 1080" preserveAspectRatio="none" style="--d:${(0.9 / sp).toFixed(2)}s;--dx:${(dx / 9.6).toFixed(2)}%"><g transform="translate(${-dx} 0)">${inner}</g><g transform="translate(0 540)">${inner}</g></svg>`;
      svg.after(layer); g.remove();
    });
    const fx = Array.from(svg.querySelectorAll('[data-fx]')); fx.forEach((e, i) => { e._seed = i * 1.37; });
    let actors = [];
    if (def) {
      const want = def.actors(sol || {});
      const key = art, old = cache[key] || {};
      actors = want.map(d => {
        const sig = d.id + '|' + (d.variant || '');
        if (old[sig] && !d.reset) return old[sig];
        // keep — тот же человек переходит в следующую сцену из того места и позы, где был
        const prev = d.keep && !d.reset && Object.values(old).find(a => a.id === d.id);
        return prev ? Rig.retarget(prev, d) : Rig.Actor(d, def.cam);
      });
      cache[key] = {}; actors.forEach(a => { cache[key][a.id + '|' + (a.variant || '')] = a; });
    }
    scene = { root, svg, art, actors, slots, fx, def, n: 0 };
    // первый кадр рисуем сразу, без ожидания
    tick(performance.now(), true);
    start();
  };
  Live.unmountScene = () => { scene = null; };
  const posOf = id => { const a = scene && scene.actors.find(x => x.id === id); return a ? [a.x, (a.y || 0) + 1.6 * a.s, a.z] : [0, 1.6, 0]; };

  // пикселей холста на единицу сцены: по ширине картинки и плотности экрана
  const density = svg => Math.max(1, Math.min(2.2, (svg.getBoundingClientRect().width / 960 || 1) * (window.devicePixelRatio || 1)));
  // в слоте остаются ровно эти узлы, в этом порядке; лишние переезды не делаются
  function arrange(slot, nodes) {
    nodes.forEach((n, i) => { if (slot.childNodes[i] !== n) slot.insertBefore(n, slot.childNodes[i] || null); });
    while (slot.childNodes.length > nodes.length) slot.removeChild(slot.lastChild);
  }

  function sceneStep(t, dt) {
    if (!scene) return;
    if (!scene.svg.isConnected) { scene = null; return; }
    const ctx = { speaking: Live.talkEl && Live.talkEl._t ? Live.speaking : null, posOf, t };
    const calm = reduce();
    const buckets = {};
    scene.actors.forEach(a => {
      if (!calm || !a.pose) Rig.update(a, t, calm ? 0.0001 : dt, ctx);
      const slot = typeof a.slot === 'function' ? a.slot(a) : a.slot;
      (buckets[slot] = buckets[slot] || []).push(a);
    });
    if (scene.n % 20 === 0) scene.k = density(scene.svg);
    scene.n++;
    // join — этого человека рисует тот, кто стоит вплотную к нему, в одном холсте
    const joined = new Set(scene.actors.map(a => a.join).filter(Boolean));
    Object.keys(scene.slots).forEach(name => {
      const list = (buckets[name] || []).filter(a => !joined.has(a.id)).sort((p, q) => scene.def.cam.depth([q.x, 1, q.z]) - scene.def.cam.depth([p.x, 1, p.z]));
      // без анимации кадр рисуется один раз (и заново, если изменился размер картинки)
      arrange(scene.slots[name], list.map(a => {
        if (calm && a.fig && a.drawnAt === scene.k) return a.fig.node;
        a.drawnAt = scene.k;
        return Rig.paint(a, t, scene.k, a.join ? scene.actors.filter(m => m.id === a.join) : null);
      }));
    });
    // свет мигает с частотой ~10 раз в секунду — глазу хватает, а перерисовок втрое меньше; качание и стрелки — каждый кадр
    if (!calm) { scene.fx.forEach(e => { const k = e.dataset.fx; if (k === 'sway' || k === 'bob' || k === 'spin' || k === 'drift' || scene.n % 3 === 0) fxStep(e, t); }); }
  }

  /* ================= ПОРТРЕТЫ ================= */
  // где на портрете (viewBox 240×300) глаза, брови, рот; mask — нарисованное лицо не шевелится
  const FACE = {
    spectre: { mask: true }, lantern: { mask: true }, pride: { mask: true }, sayo: { ghost: true }, zenith: { visor: true },
    kumagai: { neck: 200, noEyes: true }, ryuto: { neck: 200 }, goto: { neck: 202 }, yamabuki: { neck: 202 }
  };
  let fid = 0;
  Live.face = function (svg, who, o) {
    if (!svg || svg._face) return;
    o = o || {};
    const F = FACE[who] || {}, neck = F.neck || 194, id = 'pf' + (++fid);
    // У новых портретов уже есть независимые слои. Для остальных оставляем
    // обрезку по шее, но градиенты и маски век нужны в единственном экземпляре.
    if (!svg.querySelector('.pf-head')) {
      const inner = svg.innerHTML;
      svg.innerHTML = `<defs><clipPath id="${id}b"><rect x="-60" y="${neck - 8}" width="360" height="400"/></clipPath><clipPath id="${id}h"><rect x="-60" y="-60" width="360" height="${neck + 66}"/></clipPath></defs>` +
        `<g class="pf-body"><g clip-path="url(#${id}b)">${inner}</g></g><g class="pf-head"><g clip-path="url(#${id}h)">${inner}</g></g>`;
      svg.querySelectorAll('.pf-body defs, .pf-body [data-feature="eye"]').forEach(el => el.remove());
    }
    const shake = !!svg.querySelector('.sp-terror'); // в ужасе голову мелко трясёт
    const rec = { svg, who, o, F, neck, shake, head: svg.querySelector('.pf-head'), body: svg.querySelector('.pf-body'), tagged: false, seed: Math.random() * 10, blink: 0, blinkT: 1 + Math.random() * 2, gaze: 0, gazeT: 0, mouth: 0, talkUntil: 0 };
    svg._face = rec; faces.push(rec);
    start();
    return rec;
  };
  Live.say = (who, el) => { Live.speaking = who; Live.talkEl = el; };
  Live.faceTalk = (svg, secs) => { if (svg && svg._face) svg._face.talkUntil = performance.now() / 1000 + secs; };
  function tagFace(r) {
    const head = r.head; if (!head.getBoundingClientRect().width) return;
    r.eyes = []; r.pupils = []; r.brows = []; r.mouth = [];
    if (r.F.mask || r.F.ghost) { r.tagged = true; return; }
    head.querySelectorAll('[data-blink]').forEach(el => r.eyes.push({ el, cy: 0 }));
    head.querySelectorAll('[data-gaze]').forEach(el => r.pupils.push({ el }));
    head.querySelectorAll('path,circle,ellipse,rect').forEach(el => {
      if (el.closest('defs') || el.closest('clipPath,[data-feature]')) return;
      let b; try { b = el.getBBox(); } catch (e) { return; }
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2, w = b.width, h = b.height;
      if (w > 70 || h > 22 || w < 1.5) return;
      if (cx < 84 || cx > 160) return;
      const fill = el.getAttribute('fill') || '', isDot = (el.tagName === 'circle' || el.tagName === 'ellipse') && w < 10 && h < 10 && /#[0-3][0-9a-f]{5}/i.test(fill);
      if (cy >= 123 && cy <= 141 && h < 16 && !r.F.visor) { if (r.F.noEyes) return; r.eyes.push({ el, cy, cx }); if (isDot) r.pupils.push({ el }); }
      else if (cy >= 104 && cy < 123 && h < 11 && w > 5 && !(fill && /url|#[c-f]/i.test(fill) && w > 30)) r.brows.push({ el, cy });
      else if (cy >= 156 && cy <= 186 && cx > 100 && cx < 140 && w < 46 && h < 18 && w > 5) r.mouth.push({ el, cy, cx, w });
    });
    // проём рта для разговора — поверх губ
    if (r.mouth.length) {
      const m = r.mouth.reduce((a, q) => ({ x0: Math.min(a.x0, q.cx - q.w / 2), x1: Math.max(a.x1, q.cx + q.w / 2), y: a.y + q.cy / r.mouth.length }), { x0: 999, x1: -999, y: 0 });
      r.mc = m;
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      e.setAttribute('cx', ((m.x0 + m.x1) / 2).toFixed(1)); e.setAttribute('cy', m.y.toFixed(1)); e.setAttribute('rx', ((m.x1 - m.x0) * 0.3).toFixed(1));
      e.setAttribute('ry', '0'); e.setAttribute('fill', '#3a1512'); e.setAttribute('stroke', '#6e1a16'); e.setAttribute('stroke-width', '1.2');
      head.appendChild(e); r.open = e;
    }
    r.tagged = true;
  }
  function faceStep(r, t, dt) {
    if (!r.svg.isConnected) return false;
    if (reduce()) return true;
    if (!r.tagged) tagFace(r);
    if (!r.tagged) return true;
    const talk = (r.o.talk && r.o.talk()) || t < r.talkUntil;
    // голова: дыхание, лёгкий поворот на шее; при разговоре — кивки
    const br = Math.sin(t * 1.6 + r.seed);
    r.mt = (r.mt || 0) + (talk ? dt : 0);
    const nod = talk ? Math.sin(r.mt * 3.1) * 1.4 + Math.sin(r.mt * 1.3) * 0.8 : 0;
    const rot = Math.sin(t * 0.45 + r.seed) * 1.3 + Math.sin(t * 0.21 + r.seed * 2) * 0.8 + (talk ? Math.sin(r.mt * 1.7) * 1.2 : 0);
    const ghostY = r.F.ghost ? Math.sin(t * 1.2) * 4 : 0;
    const jx = r.shake ? Math.sin(t * 47) * 1.5 + Math.sin(t * 29) : 0, jy = r.shake ? Math.sin(t * 41) * 0.9 : 0;
    r.head.setAttribute('transform', `translate(${jx.toFixed(2)} ${(br * 0.9 + nod * 0.5 + ghostY + jy).toFixed(2)}) rotate(${rot.toFixed(2)} 120 ${r.neck})`);
    r.body.setAttribute('transform', `translate(0 ${(br * 0.6 + ghostY).toFixed(2)})`);
    if (r.F.mask || r.F.ghost) return true;
    // моргание и взгляд
    r.blinkT -= dt; if (r.blinkT <= 0) { r.blink = 0.15; r.blinkT = 2 + Math.random() * 3.5; }
    r.blink = Math.max(0, r.blink - dt);
    r.gazeT -= dt; if (r.gazeT <= 0) { r.gazeT = 0.8 + Math.random() * 2.4; r.gaze = (Math.random() - 0.5) * 3.2; }
    const ky = r.blink > 0 ? 0.12 : 1;
    r.eyes.forEach(e => { e.el.setAttribute('transform', ky < 1 ? `translate(0 ${e.cy}) scale(1 ${ky}) translate(0 ${-e.cy})` : ''); });
    r.pupils.forEach(p => { if (ky === 1) p.el.setAttribute('transform', `translate(${r.gaze.toFixed(2)} 0)`); });
    // брови: в разговоре приподнимаются на ударных словах
    const raise = talk ? Math.max(0, Math.sin(r.mt * 2.3)) * 2.4 : Math.max(0, Math.sin(t * 0.3 + r.seed)) * 0.8;
    r.brows.forEach(b => b.el.setAttribute('transform', `translate(0 ${(-raise).toFixed(2)})`));
    // губы: открываются по слогам
    const want = talk ? Math.max(0, Math.sin(r.mt * 14) * 0.6 + Math.sin(r.mt * 8.7 + 1) * 0.5) : 0;
    r.mouth.forEach(m => m.el.setAttribute('transform', `translate(0 ${m.cy}) scale(1 ${(1 + r.mouthv * 0.5 || 1).toFixed(3)}) translate(0 ${-m.cy})`));
    r.mouthv = (r.mouthv || 0) + (want - (r.mouthv || 0)) * Math.min(1, dt * 20);
    if (r.open) r.open.setAttribute('ry', (Math.max(0, r.mouthv - 0.12) * 6).toFixed(2));
    return true;
  }

  // сюжетная страница: губы двигает тот портрет, чей герой говорит сейчас. Говорящий записан в данных страницы
  // (p.lines — пары [кто, текст]); игра кладёт его в textEl._speaker, пока печатается его реплика
  Live.page = function (container, p, textEl) {
    container.querySelectorAll('svg.pt').forEach(svg => {
      Live.face(svg, svg.dataset.who, { talk: () => !!(textEl && textEl._t && textEl._speaker && textEl._speaker === svg.dataset.who) });
    });
  };

  /* ================= ЦИКЛ ================= */
  function tick(now, once) {
    const t = (now - T0) / 1000, dt = Math.min(0.1, Math.max(0.001, (now - (last || now)) / 1000));
    last = now;
    sceneStep(t, once ? 0.016 : dt);
    for (let i = faces.length - 1; i >= 0; i--) if (!faceStep(faces[i], t, dt)) faces.splice(i, 1);
  }
  function loop(now) {
    raf = 0;
    if (!scene && !faces.length) return;
    // ~30 кадров в секунду хватает и бережёт батарею телефона
    if (now - last >= 30) tick(now);
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }

  window.Live = Live;
})();
