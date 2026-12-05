/* Движок «Дел Великого Спектра»: титул → брифинг → улица (ходьба) → места (вид от первого лица) → улики → финал. */
(function () {
  const $ = id => document.getElementById(id);
  const CASES = [window.CASE1, window.CASE2, window.CASE3].filter(Boolean);
  const DIFFS = {
    easy: { name: 'ЛЁГКАЯ', note: 'Справочник Спектра под рукой, часть ответов — на выбор' },
    medium: { name: 'СРЕДНЯЯ', note: 'Справочник под рукой, отвечаешь сам' },
    hard: { name: 'СЛОЖНАЯ', note: 'Только улики и твоя голова' }
  };
  const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };
  const NAMES = { spectre: 'ВЕЛИКИЙ СПЕКТР', san: 'САН', oda: 'ИНСПЕКТОР ОДА', murakami: 'МУРАКАМИ', doris: 'ДОРИС', ken: 'ПОВАР КЭН', terada: 'СТОРОЖ ТЭРАДА', sayo: 'СИО-ЮРЕЙ', zenith: 'КАПИТАН ЗЕНИТ', miura: 'ПАТРУЛЬНЫЙ МИУРА', sato: 'БАБУШКА САТО', kids: 'ДЕТИ', narr: '' };
  const nameOf = who => (C && C.names && C.names[who]) || NAMES[who] || '';
  const PREFIX = 'hsg_';
  let C, TOTAL, st, diff = 'medium', current = null, mode = 'title';
  const sfx = n => { if (window.Sound) Sound.sfx(n); };
  const music = n => { if (window.Sound) Sound.play(n); };

  /* ---------- настройки ---------- */
  const SET_KEY = PREFIX + 'settings';
  const settings = Object.assign({ music: 60, sfx: 70, bright: 100, contrast: 100, text: 'normal', rain: true, big: false, calm: false, qte: 'normal' },
    (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } })());
  const TEXT_SPEED = { instant: 0, fast: 0.4, normal: 1, slow: 1.9 };
  // запас времени в быстрых решениях: настройка игрока, с логической сложностью не связана
  const QTE_PACE = { relaxed: 1.8, normal: 1, quick: 0.8 };
  function applySettings() {
    const r = document.documentElement.style;
    r.setProperty('--bright', settings.bright / 100);
    r.setProperty('--contrast', settings.contrast / 100);
    document.body.classList.toggle('no-rain', !settings.rain);
    document.body.classList.toggle('big-text', settings.big);
    document.body.classList.toggle('calm', settings.calm);
    if (window.Walk) Walk.setRain(settings.rain && !settings.calm);
    if (window.Sound) { Sound.setVolume('music', settings.music / 100); Sound.setVolume('sfx', settings.sfx / 100); }
    try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (e) { /* не страшно */ }
  }

  /* ---------- хранилище: лучший результат и незаконченное дело ---------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(PREFIX + k)) || null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* не страшно */ } },
    del(k) { try { localStorage.removeItem(PREFIX + k); } catch (e) { /* не страшно */ } }
  };
  const saveRun = () => { if (st && C && !st.finished) store.set('run_' + C.id, Object.assign({}, st, { x: mode === 'street' && window.Walk ? Walk.x : st.x, diff, inScene: st.inScene })); };

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls); b.type = 'button'; b.textContent = text; if (fn) b.onclick = fn; return b; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }
  function wipe(fn) {
    const w = $('wipe');
    if (settings.calm) { fn(); return; }
    w.classList.remove('out'); w.classList.add('in');
    setTimeout(() => { fn(); w.classList.replace('in', 'out'); setTimeout(() => w.classList.remove('out'), 450); }, 380);
  }

  /* ---------- печатная машинка ---------- */
  function type(node, text, speed) {
    if (node._t) clearInterval(node._t);
    node._t = null; node._finish = null; node._speaker = null;
    node._full = text;
    if (settings.text === 'instant' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = text; return; }
    let i = 0; node.textContent = '';
    node._t = setInterval(() => { i += 2; node.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(node._t); node._t = null; } }, (speed || 16) * TEXT_SPEED[settings.text]);
  }
  function finishType(node) {
    if (node._t) { clearInterval(node._t); node._t = null; if (node._finish) node._finish(); else node.textContent = node._full; return true; }
    return false;
  }
  /* сюжетная страница: реплики с явным говорящим. Строка — [кто, текст]; 'narr' — рассказчик.
     Имя показывается на первой реплике каждого говорящего подряд; печатается по порядку, node._speaker — кто говорит сейчас. */
  const WHO_COLOR = { spectre: '#a82c1e', san: '#2a4f8f', oda: '#2f6b57', zenith: '#b8860b', pride: '#8a5cd6', gendzo: '#3a3a4a', ryuto: '#6b4a2a', yamabuki: '#4a7a2a' };
  const whoColor = who => WHO_COLOR[who] || `hsl(${[...String(who)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 38% 36%)`;
  const pageLines = p => (p.lines && p.lines.length) ? p.lines : (p.text ? [['narr', p.text]] : []);
  function typeLines(node, lines) {
    if (node._t) clearInterval(node._t);
    node._t = null; node._speaker = null;
    node.textContent = '';
    let prev = null;
    const rows = lines.map(([who, text]) => {
      const row = el('span', 'sl sl-' + (who === 'narr' ? 'narr' : 'say'));
      row.dataset.who = who; row.style.setProperty('--c', whoColor(who));
      if (who !== 'narr' && who !== prev) row.appendChild(el('b', 'sl-who who-' + who, esc(nameOf(who) || who)));
      const t = el('span', 'sl-t'); row.appendChild(t); node.appendChild(row); prev = who;
      return { who, text, t };
    });
    node._full = lines.map(l => l[1]).join('\n');
    const showAll = () => { rows.forEach(r => { r.t.textContent = r.text; r.t.parentNode.classList.add('on'); }); node._speaker = null; };
    if (settings.text === 'instant' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { showAll(); return; }
    let ri = 0, ci = 0;
    rows.forEach(r => r.t.parentNode.classList.add('wait'));
    const step = () => {
      const r = rows[ri];
      if (!r) { clearInterval(node._t); node._t = null; node._speaker = null; return; }
      r.t.parentNode.classList.remove('wait'); r.t.parentNode.classList.add('on');
      node._speaker = r.who === 'narr' ? null : r.who;
      ci += 2; r.t.textContent = r.text.slice(0, ci);
      if (ci >= r.text.length) { r.t.textContent = r.text; ri++; ci = 0; if (!rows[ri]) { clearInterval(node._t); node._t = null; node._speaker = null; } }
    };
    node._finish = () => { rows.forEach(r => r.t.parentNode.classList.remove('wait')); showAll(); };
    node._t = setInterval(step, 13 * TEXT_SPEED[settings.text]);
    step();
  }
  const face = (who, mood) => (Art[who] ? Art[who]({ mood }) : '');

  /* ---------- диалог: реплики по очереди ---------- */
  let dlg = null;
  function say(lines, done) {
    if (!lines || !lines.length) { if (done) done(); return; }
    dlg = { lines, i: 0, done };
    tipHide(); // реплика важнее подсказки: на телефоне подсказка закрывала бы диалог целиком
    if (window.Walk) Walk.pause(true);
    $('dlg').hidden = false; document.body.classList.add('talking');
    renderDlg();
  }
  function renderDlg() {
    const [who, text, mood] = dlg.lines[dlg.i];
    const box = $('dlg');
    box.classList.toggle('narr', who === 'narr');
    box.classList.toggle('right', who !== 'spectre' && who !== 'narr' && who !== 'san');
    $('dlgFace').innerHTML = who === 'narr' ? '' : face(who, mood || (who === 'san' ? 'annoyed' : undefined));
    if (window.Live) { Live.face($('dlgFace').querySelector('svg'), who, { talk: () => !!$('dlgText')._t }); Live.say(who === 'narr' ? null : who, $('dlgText')); }
    $('dlgName').textContent = nameOf(who);
    type($('dlgText'), text, 13);
    $('dlgNext').textContent = dlg.i === dlg.lines.length - 1 ? '■' : '▼';
  }
  function dlgNext() {
    if (!dlg) return;
    if (finishType($('dlgText'))) return;
    sfx('page');
    dlg.i++;
    if (dlg.i >= dlg.lines.length) {
      const d = dlg.done; dlg = null;
      $('dlg').hidden = true; document.body.classList.remove('talking');
      setTimeout(() => { if (streetFree()) Walk.pause(false); }, 60);
      if (d) d();
    } else renderDlg();
  }

  /* ---------- подсказка-пузырь Спектра (не останавливает игру) ---------- */
  function tip(text, tag, act) {
    const b = $('tip');
    // портрет вставляется один раз: повторная вставка оживлённого портрета удваивала бы его при каждом показе
    if (!$('tipFace').firstElementChild) $('tipFace').innerHTML = face('spectre');
    if (window.Live) Live.face($('tipFace').querySelector('svg'), 'spectre');
    $('tipTag').textContent = tag || 'ВЕЛИКИЙ СПЕКТР';
    const a = $('tipAct'); a.hidden = !act; if (act) { a.textContent = act.label; a.onclick = act.fn; }
    b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    type($('tipText'), text, 12);
    // поверх окна улики подсказка живёт недолго и не перехватывает нажатия: иначе она закрывает «ПРОВЕРИТЬ»
    clearTimeout(b._to); if (!act && !$('modal').hidden) b._to = setTimeout(tipHide, 7000);
  }
  function tipHide() { $('tip').hidden = true; }

  /* ---------- сюжетные страницы ---------- */
  function playStory(pages, onEnd, lastLabel) {
    let i = 0;
    const box = $('story');
    tipHide();
    if (window.Walk) Walk.pause(true);
    function render() {
      const p = pages[i];
      // страница может быть картинкой с портретами, омакэ или живой 3D-сценой (p.live — функция Art, p.state — её состояние)
      const om = !!(p.omake && window.Omake);
      box.classList.toggle('omake', om);
      if (window.Cine) Cine.stop();
      if (om) {
        $('storyArt').innerHTML = Omake.page(p);
        $('storyArt').classList.remove('live');
        sfx(p.sfx || 'pyon');
      } else {
        $('storyArt').innerHTML = (p.live ? Art[p.live](p.state) : Art.page(p)) + (p.title ? `<h1 class="story-title">${p.title}</h1>` : '');
        $('storyArt').classList.toggle('live', !!p.live);
        if (window.Cine && !p.live) Cine.run($('storyArt'), p, { calm: !!settings.calm });
        if (p.sfx) sfx(p.sfx);
      }
      $('storyCap').textContent = om ? (p.cap || 'ОМАКЭ') : (p.cap || '');
      typeLines($('storyText'), pageLines(p));
      if (p.music) music(p.music);
      if (window.Live && !om) { if (p.live) Live.mountScene($('storyArt'), p.live, p.state); else Live.page($('storyArt'), p, $('storyText')); }
      $('storyNext').textContent = i === pages.length - 1 ? (lastLabel || 'ДАЛЬШЕ →') : 'ДАЛЬШЕ →';
      box.scrollTop = 0;
    }
    $('storyNext').onclick = () => {
      if (finishType($('storyText'))) return;
      sfx('page'); i++;
      if (i >= pages.length) { box.hidden = true; box.classList.remove('omake'); if (window.Cine) Cine.stop(); $('storyArt').innerHTML = ''; onEnd(); } else render();
    };
    box.hidden = false;
    render();
  }

  /* ================= УЛИЦА ================= */
  const sceneDone = i => C.scenes[i].clues.every(c => st.solved[c.id]);
  const sceneLocked = i => (C.scenes[i].requires || []).some(j => !sceneDone(j));
  const allDone = () => C.scenes.every((_, i) => sceneDone(i));
  const ALL_COUNT = () => C.scenes.reduce((n, sc) => n + sc.clues.length, 0);
  const nextScene = () => C.scenes.findIndex((_, i) => !sceneDone(i) && !sceneLocked(i));

  const reqSolved = () => C.scenes.reduce((n, sc) => n + sc.clues.filter(c => st.solved[c.id]).length, 0);
  function hud() {
    $('hudClues').textContent = reqSolved() + '/' + ALL_COUNT();
    $('hudHints').textContent = st.hintsUsed;
    $('hudDiff').textContent = DIFFS[diff].name;
    goal(); nbBadge();
  }
  /* цель: что делать дальше. Считается из данных дела, чтобы игрок не гадал, куда идти */
  function goalText() {
    if (!C || !st || st.finished) return '';
    if (mode === 'scene' && st.inScene != null) {
      const sc = C.scenes[st.inScene], open = sc.clues.filter(c => !st.solved[c.id] && !(c.needs && !st.solved[c.needs]));
      if (!open.length) return sceneDone(st.inScene) ? 'Место осмотрено — выходи на улицу.' : '';
      return 'Сейчас: ' + open[0].name + (open.length > 1 ? ` (и ещё ${open.length - 1})` : '');
    }
    const nx = nextScene();
    if (nx < 0) return '';
    const sc = C.scenes[nx], left = sc.clues.filter(c => !st.solved[c.id]).length;
    const z = transit() && nextZone() && zoneAt(Walk.x) && zoneAt(Walk.x).id !== nextZone() ? ' · квартал ' + transit().zones.find(q => q.id === nextZone()).name : '';
    return `Цель: ${sc.door.label}${z} · улик ${left}`;
  }
  function goal() {
    const t = goalText(), g = $('goal'), sg = $('sceneGoal');
    if (g) { g.textContent = t; g.hidden = !t || mode !== 'street'; }
    if (sg) { sg.textContent = t; sg.hidden = !t || mode !== 'scene'; }
  }
  /* значок на кнопке блокнота: сколько записей появилось с последнего раза */
  function nbBadge() {
    const b = $('notesBtn'); if (!b || !C || !st) return;
    const n = window.Board ? Board.count(C, st) : 0, seen = st.nbSeen || 0, fresh = Math.max(0, n - seen), can = window.Board ? Board.available(C, st) : 0;
    b.dataset.fresh = fresh > 0 ? String(fresh) : ''; b.classList.toggle('has-new', fresh > 0 || can > 0);
    b.setAttribute('aria-label', 'Блокнот' + (fresh ? `, новых записей: ${fresh}` : '') + (can ? `, можно связать: ${can}` : ''));
  }

  function streetItems() {
    const S = C.street, items = [];
    C.scenes.forEach((sc, i) => items.push({ kind: 'door', x: sc.door.x, label: sc.door.label, scene: i }));
    S.npcs.forEach(n => items.push({ kind: 'npc', x: n.x, label: n.label || n.id, sprite: n.sprite, npc: n, hidden: n.hidden ? () => !allDone() : null }));
    S.lore.forEach(l => items.push({ kind: 'lore', x: l.x, label: l.label, lore: l }));
    // места, которые открывают выводы на доске: до вывода их на улице нет
    boardOf().extras.forEach(x => items.push({ kind: 'extra', x: x.x, label: x.label, extra: x, hidden: () => !(st.ded || {})[x.needs] }));
    if (S.transit) S.transit.zones.forEach(z => items.push({ kind: 'stop', x: z.stop, label: 'Остановка · ' + z.name, zone: z.id }));
    return items;
  }
  /* ---------- кварталы и транспорт ---------- */
  const boardOf = () => Object.assign({ cards: [], deductions: [], extras: [], threads: [], lore: {} }, (C && C.board) || {});
  const topicsOf = npcId => boardOf().deductions.filter(d => d.unlock && d.unlock.topic && d.unlock.topic.npc === npcId && (st.ded || {})[d.id] && !(st.topics || {})[d.id]);
  const transit = () => C && C.street.transit;
  const zoneAt = x => transit() ? Transit.zoneAt(transit(), x) : null;
  const nextZone = () => { const i = nextScene(); return i < 0 || !transit() ? null : zoneAt(C.scenes[i].door.x).id; };
  const streetFree = () => mode === 'street' && window.Walk && !dlg && $('story').hidden && $('notebook').hidden && $('settings').hidden && $('modal').hidden && !(window.Transit && Transit.isOpen);
  function openTransit() {
    Walk.pause(true); tipHide();
    const T = transit(), here = zoneAt(Walk.x);
    Transit.open({
      data: T, from: here.id, next: nextZone(), spent: st.spent || 0, rides: st.rides || (st.rides = {}),
      news: id => C.street.npcs.some(n => !st.talked[n.id] && !(n.hidden && !allDone()) && zoneAt(n.x).id === id),
      onClose: () => { if (streetFree()) Walk.pause(false); },
      onArrive: (dest, ride) => {
        const z = T.zones.find(q => q.id === dest);
        st.spent = (st.spent || 0) + ride.fare; st.rides[ride.kind] = (st.rides[ride.kind] || 0) + 1;
        st.x = z.stop + 14; saveRun();
        wipe(() => { goStreet(st.x, 1); tip(`${z.name}. Приехали за ${ride.minutes} мин${ride.fare ? `, минус ¥${ride.fare.toLocaleString('ru-RU')} из конверта` : ', ни иены не потрачено'}.`); });
      }
    });
  }
  function marks() {
    const m = [];
    const nx = nextScene();
    C.scenes.forEach((sc, i) => { if (sceneDone(i)) m.push({ x: sc.door.x, kind: 'done' }); else if (i === nx) m.push({ x: sc.door.x, kind: 'next' }); });
    // следующее место в другом квартале — флажок встаёт над остановкой
    if (transit() && nextZone()) { const here = zoneAt(Walk.x); if (here.id !== nextZone()) m.push({ x: here.stop, kind: 'next' }); }
    C.street.npcs.forEach(n => { if ((!st.talked[n.id] || topicsOf(n.id).length) && !(n.hidden && !allDone())) m.push({ x: n.x, kind: 'talk' }); });
    boardOf().extras.forEach(x => { if ((st.ded || {})[x.needs] && !(st.visited || {})[x.id]) m.push({ x: x.x, kind: 'new' }); });
    return m;
  }
  const VERB = { door: 'ВОЙТИ', npc: 'ГОВОРИТЬ', lore: 'ОСМОТРЕТЬ', stop: 'ЕХАТЬ', extra: 'ОСМОТРЕТЬ' };
  function promptNote(it) {
    if (it.kind === 'door') return sceneLocked(it.scene) ? '· закрыто' : sceneDone(it.scene) ? '· ✓' : (it.scene === nextScene() ? '· цель' : '');
    if (it.kind === 'npc') return topicsOf(it.npc.id).length ? '· новый вопрос' : st.talked[it.npc.id] ? '· ✓' : '';
    if (it.kind === 'lore') return (st.lore || {})['s:' + it.lore.id] ? '· ✓' : '· необязательно';
    if (it.kind === 'extra') return (st.visited || {})[it.extra.id] ? '· ✓' : '· новое место';
    return '';
  }
  function prompt(it) {
    const p = $('prompt');
    if (!it) { p.hidden = true; return; }
    const note = promptNote(it);
    $('promptBtn').innerHTML = `<b>${VERB[it.kind]}</b> ${esc(it.label)}${note ? ` <i>${note}</i>` : ''}`;
    p.dataset.kind = it.kind;
    p.hidden = false;
  }
  function onAct(it) {
    sfx('click');
    if (it.kind === 'stop') { openTransit(); return; }
    if (it.kind === 'door') {
      if (sceneLocked(it.scene)) { say(C.scenes[it.scene].lockSay || [['spectre', 'Сюда — потом.']]); return; }
      enterScene(it.scene);
    } else if (it.kind === 'npc') {
      const n = it.npc, k = Object.keys(n.after || {}).filter(s => sceneDone(+s)).pop();
      let lines = st.talked[n.id] && k != null ? n.after[k] : n.talk;
      // вопросы, которые открыли выводы на доске: каждый звучит один раз, потом человек говорит как раньше
      const tp = topicsOf(n.id);
      if (tp.length) { st.topics = st.topics || {}; lines = tp.reduce((a, d) => { st.topics[d.id] = true; return a.concat(d.unlock.topic.lines); }, []); }
      st.talked[n.id] = true; saveRun(); nbBadge();
      say(lines);
    } else if (it.kind === 'extra') visitExtra(it.extra);
    else { st.lore = st.lore || {}; st.lore['s:' + it.lore.id] = true; saveRun(); nbBadge(); say(it.lore.say); }
  }
  /* дополнительное место: короткая сюжетная сцена и необязательная загадка. Очки за него — в «находках» */
  function visitExtra(x) {
    st.visited = st.visited || {};
    const first = !st.visited[x.id];
    st.visited[x.id] = true;
    if (!x.clue) { st.lore = st.lore || {}; st.lore['x:' + x.id] = true; }
    saveRun(); nbBadge();
    const after = () => { if (x.clue && !st.solved[x.id]) openClue(Object.assign({ id: x.id, name: x.label, hot: null }, x.clue)); else if (streetFree()) Walk.pause(false); };
    if (x.pages && first) playStory(x.pages, after, x.cta || 'ОСМОТРЕТЬСЯ →'); else after();
  }
  function goStreet(x, dir) {
    mode = 'street'; st.inScene = null;
    tipHide();
    show('street');
    music(C.music || 'street');
    const narrow = window.innerWidth < 640 && window.innerHeight > window.innerWidth, viewW = narrow ? 180 : 320;
    $('walkCv').parentNode.style.aspectRatio = viewW + ' / 180';
    $('walkCv').parentNode.classList.toggle('narrow', narrow);
    const at = x != null ? x : st.x, zone = zoneAt(at);
    Walk.start($('walkCv'), { district: C.district || 'chekpek', x: at, dir, viewW, bounds: zone ? [zone.x0, zone.x1] : null, items: streetItems(), onAct, onPrompt: prompt, marks, rain: settings.rain && !settings.calm });
    hud(); saveRun();
    if (!st.hello) { st.hello = true; setTimeout(() => say(C.street.hello), 500); }
  }

  /* ================= МЕСТО ПРЕСТУПЛЕНИЯ ================= */
  function enterScene(i) {
    st.x = Walk.x; Walk.pause(true);
    sfx('door');
    wipe(() => { Walk.stop(); loadScene(i); });
  }
  function renderScene() {
    const sc = C.scenes[st.inScene];
    // состояния точек: решена · закрыта (нужна другая улика) · следующая по ходу дела · необязательная деталь
    const lockedBy = c => c.needs && !st.solved[c.needs] ? (sc.clues.find(x => x.id === c.needs) || {}).name : null;
    const firstOpen = sc.clues.find(c => !st.solved[c.id] && !lockedBy(c));
    $('scene').innerHTML = Art[sc.art](st.solved) + sc.clues.map(c => {
      const lk = lockedBy(c), state = st.solved[c.id] ? 'solved' : lk ? 'later' : (firstOpen && firstOpen.id === c.id ? 'now' : 'open');
      const aria = c.name + ' — ' + { solved: 'изучено', later: 'закрыто: сначала ' + lk, now: 'следующая улика', open: 'улика' }[state];
      return `<button class="hot req ${state}" data-id="${c.id}" aria-label="${aria}" style="left:${c.hot.x}%;top:${c.hot.y}%;width:${c.hot.w}%;height:${c.hot.h}%"><span class="hot-label">${c.name}${lk ? ' · закрыто' : ''}</span></button>`;
    }).join('') +
      (sc.lore || []).map(l => `<button class="hot lore${st.lore[l.id] ? ' seen' : ''}" data-lore="${l.id}" aria-label="Деталь, необязательная: ${l.name}" style="left:${l.hot.x}%;top:${l.hot.y}%;width:${l.hot.w}%;height:${l.hot.h}%"><span class="hot-label">${l.name}</span></button>`).join('');
    if (window.Live) Live.mountScene($('scene'), sc.art, st.solved);
    $('scene').querySelectorAll('.hot[data-id]').forEach(b => b.onclick = () => openClue(sc.clues.find(c => c.id === b.dataset.id)));
    $('scene').querySelectorAll('.hot[data-lore]').forEach(b => b.onclick = () => openLore(sc.lore.find(l => l.id === b.dataset.lore), b));
    const done = sc.clues.filter(c => st.solved[c.id]).length;
    const pan = $('scenePan'); if (pan.scrollWidth > pan.clientWidth && !pan._set) { pan._set = true; pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; }
    const lt = (sc.lore || []).length, ls = (sc.lore || []).filter(l => st.lore[l.id]).length;
    $('sceneCount').textContent = `улик ${done} из ${sc.clues.length}` + (lt ? ` · деталей ${ls} из ${lt}` : '');
  }
  function loadScene(i) {
    mode = 'scene'; st.inScene = i; tipHide();
    const sc = C.scenes[i];
    show('sceneScr');
    music(sc.music || (i === 3 ? 'ghost' : 'scene'));
    $('loc').textContent = sc.loc; $('scenePan')._set = false;
    type($('narr'), sc.narr, 10);
    renderScene(); hud(); saveRun();
    $('sceneScr').scrollTop = 0;
    if (sc.introSay && !st.intro[i]) { st.intro[i] = true; saveRun(); setTimeout(() => say(sc.introSay), 500); }
  }
  function leaveScene() {
    if (st.leaving || dlg) return; st.leaving = true;
    tipHide(); sfx('door');
    wipe(() => { st.leaving = false; goStreet(C.scenes[st.inScene].door.x + 4, 1); });
  }
  function sceneComplete() {
    const i = st.inScene, sc = C.scenes[i];
    st.announced[i] = true; saveRun();
    if (allDone()) { setTimeout(finish, 600); return; }
    const there = transit() && nextZone() && nextZone() !== zoneAt(sc.door.x).id ? transit().zones.find(z => z.id === nextZone()).name : null;
    const after = () => st.inScene === i && mode === 'scene' && tip(there ? `Место осмотрено. Дальше — квартал ${there}: выйди на улицу и поймай транспорт на остановке.` : 'Место осмотрено. Дальше — на улицу: следующая дверь отмечена жёлтым флажком.', 'ВЕЛИКИЙ СПЕКТР', { label: 'НА УЛИЦУ →', fn: leaveScene });
    say(sc.outro, () => {
      st.omake = st.omake || {};
      if (sc.omake && window.Omake && !st.omake[C.id + i]) { st.omake[C.id + i] = true; saveRun(); setTimeout(() => playStory([].concat(sc.omake), after, 'ЛАДНО, ДАЛЬШЕ →'), 350); }
      else after();
    });
  }

  /* блокнот и доска расследования — js/board.js; контекст отдаёт ему состояние дела и последствия выводов */
  const boardCtx = () => ({ root: $('nbBody'), C, st, save: saveRun, onDeduce });
  function renderNotes() { if (window.Board && C && st) Board.render(boardCtx()); }
  function onDeduce(d) {
    sfx('ok');
    const u = d.unlock || {};
    tip(d.title + '. ' + (d.kind === 'contradiction' ? 'Противоречие найдено.' : 'Вывод записан.'), 'ВЫВОД');
    if (u.topic) st.topics = st.topics || {};
    saveRun(); hud(); renderNotes();
    // реплики героев после вывода: у Сана свой голос, у Спектра свой; игрок видит их поверх блокнота
    if (d.after && d.after.length) say(d.after);
  }
  function toggleNotes(on) {
    const n = $('notebook');
    const open = on != null ? on : n.hidden;
    if (open) { renderNotes(); st.nbSeen = window.Board ? Board.count(C, st) : 0; saveRun(); nbBadge(); }
    n.hidden = !open; $('notesBtn').setAttribute('aria-pressed', String(open));
    document.body.classList.toggle('nb-open', open);
    if (window.Walk && mode === 'street') Walk.pause(open || !!dlg);
    sfx('page');
  }

  /* ================= ТИПЫ ЗАГАДОК ================= */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const mod = (n, m) => ((n % m) + m) % m;
  const NSVG = 'http://www.w3.org/2000/svg';
  const svgPoint = (svgEl, e) => { const pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svgEl.getScreenCTM().inverse()); };
  function options(v, A, many) {
    const sel = new Set(), box = el('div', 'opts');
    v.options.forEach((o, i) => {
      const b = btn('opt', o, () => {
        if (!many) { sel.clear(); box.querySelectorAll('.opt').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); }
        if (sel.has(i)) sel.delete(i); else sel.add(i);
        b.classList.toggle('sel', sel.has(i)); b.setAttribute('aria-pressed', String(sel.has(i)));
      });
      b.setAttribute('aria-pressed', 'false'); box.appendChild(b);
    });
    A.appendChild(box);
    const ans = many ? v.answer : [v.answer];
    return { empty: () => !sel.size, check: () => sel.size === ans.length && ans.every(a => sel.has(a)) ? true : (many && sel.size !== ans.length ? `Нужно выбрать ровно ${ans.length}.` : false) };
  }

  const TYPES = {
    input(v, A) {
      A.innerHTML = `<input type="text" class="ans-in" autocomplete="off" spellcheck="false" placeholder="${v.placeholder || ''}" aria-label="Ответ">`;
      const inp = A.firstChild;
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      return { empty: () => !inp.value.trim(), check: () => v.check(inp.value) };
    },
    choice(v, A) { return options(v, A, false); },
    multi(v, A) { return options(v, A, true); },
    /* собрать по порядку */
    order(v, A) {
      let pool = shuffle(v.items.concat(v.decoys || [])), built = [];
      if (v.row) A.classList.add('order-row'); else A.classList.remove('order-row');
      A.innerHTML = `<div class="order-h">${v.poolLabel || 'ВОЗЬМИ'}</div><div class="pool"></div><div class="order-h">${v.builtLabel || 'ТВОЙ ПОРЯДОК'} · нажми, чтобы убрать</div><div class="built"></div>`;
      const P = A.querySelector('.pool'), B = A.querySelector('.built');
      const render = () => {
        const mk = (t, from) => btn('strip', t, () => { sfx('click'); if (from === 'pool') { pool.splice(pool.indexOf(t), 1); built.push(t); } else { built.splice(built.indexOf(t), 1); pool.push(t); } render(); });
        P.replaceChildren(...pool.map(t => mk(t, 'pool'))); B.replaceChildren(...built.map(t => mk(t, 'built')));
      };
      render();
      return { empty: () => !built.length, check: () => built.length === v.items.length && v.items.every((t, i) => built[i] === t) ? true : (built.length !== v.items.length ? `Собрано ${built.length}, а нужно ${v.items.length}.` : false) };
    },
    /* штриховка грифелем */
    rub(v, A, ctx) {
      const box = el('div', 'rub', `<div class="rub-under">${v.reveal}</div><canvas></canvas>`);
      A.append(box, el('p', 'note', 'Води по листу с нажатой кнопкой мыши или пальцем — грифель покажет вмятины.'));
      const cv = box.querySelector('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
      let done = false, moves = 0;
      requestAnimationFrame(() => {
        cv.width = box.clientWidth; cv.height = box.clientHeight;
        g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, cv.width, cv.height);
        g.strokeStyle = 'rgba(80,110,160,.25)'; for (let y = 18; y < cv.height; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(cv.width, y); g.stroke(); }
      });
      const rubAt = e => {
        if (done) return;
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) return;
        const r = cv.getBoundingClientRect();
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.5)';
        if (moves % 5 === 0) sfx('scrape');
        g.beginPath(); g.arc((e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, 20, 0, 7); g.fill();
        if (++moves % 12 === 0) {
          const d = g.getImageData(0, 0, cv.width, cv.height).data;
          let clear = 0, n = 0;
          for (let i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] < 130) clear++; }
          if (clear / n > (v.need || 0.45)) { done = true; cv.style.opacity = 0; setTimeout(() => ctx.solve(), 500); }
        }
      };
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); rubAt(e); });
      cv.addEventListener('pointermove', rubAt);
      return { noCheck: true, empty: () => true, check: () => done };
    },
    /* лупа: выцветшая подпись (magnify) или зеркальный текст */
    lens(v, A) {
      const R = v.radius || 64, mag = v.mode === 'magnify';
      const box = el('div', 'lens' + (mag ? ' magnify' : ''), `<div class="lens-m">${v.text}</div><div class="lens-n" aria-hidden="true">${v.text}</div><div class="lens-ring" aria-hidden="true"></div>`);
      A.append(box, el('p', 'note', mag ? 'Веди лупой по подписи — под стеклом выцветшие буквы видны.' : 'Веди зеркальцем по записке.'));
      const top = box.querySelector('.lens-n'), ring = box.querySelector('.lens-ring');
      const move = (x, y) => {
        const W = box.clientWidth;
        if (mag) { top.style.transform = 'none'; top.style.clipPath = `circle(${R}px at ${x}px ${y}px)`; }
        else { top.style.transform = `translateX(${2 * x - W}px)`; top.style.clipPath = `circle(${R}px at ${W - x}px ${y}px)`; }
        ring.style.transform = `translate(${x - R}px, ${y - R}px)`; ring.style.width = ring.style.height = R * 2 + 'px';
      };
      const on = e => { const r = box.getBoundingClientRect(); move(e.clientX - r.left, e.clientY - r.top); };
      box.addEventListener('pointermove', on); box.addEventListener('pointerdown', on);
      requestAnimationFrame(() => move(R + 10, R + 6));
      const inner = el('div'); A.appendChild(inner);
      return TYPES[v.answerType || 'input'](v, inner);
    },
    /* найти отличия */
    spot(v, A, ctx) {
      const found = new Set();
      const box = el('div', 'spot', `<figure><figcaption>${v.refLabel || 'АТЛАС'}</figcaption>${v.refArt()}</figure><figure class="after"><figcaption>${v.imgLabel || 'ТАРЕЛКА — нажимай здесь'}</figcaption>${v.imgArt()}</figure>`);
      const cnt = el('p', 'spot-count'); A.append(box, cnt);
      const svgEl = box.querySelector('.after svg');
      const upd = () => { cnt.textContent = `Найдено: ${found.size} из ${v.diffs.length}`; };
      upd(); svgEl.style.cursor = 'crosshair';
      svgEl.addEventListener('click', e => {
        const p = svgPoint(svgEl, e);
        const i = v.diffs.findIndex((d, k) => !found.has(k) && Math.hypot(d.x - p.x, d.y - p.y) <= d.r + 6);
        if (i >= 0) {
          found.add(i); sfx('tick');
          const d = v.diffs[i], c = document.createElementNS(NSVG, 'circle');
          c.setAttribute('cx', d.x); c.setAttribute('cy', d.y); c.setAttribute('r', d.r); c.setAttribute('class', 'spot-ring');
          svgEl.appendChild(c); upd();
          if (found.size === v.diffs.length) setTimeout(() => ctx.solve(), 450);
        } else {
          const x = document.createElementNS(NSVG, 'path');
          x.setAttribute('d', `M${p.x - 6} ${p.y - 6}l12 12m0 -12l-12 12`); x.setAttribute('class', 'spot-miss');
          svgEl.appendChild(x); setTimeout(() => x.remove(), 700);
        }
      });
      return { noCheck: true, empty: () => true, check: () => found.size === v.diffs.length };
    },
    /* разложить по коробкам */
    sort(v, A) {
      const where = {}; let pick = null;
      const bins = el('div', 'bins'), tray = el('div', 'tray');
      const render = () => {
        bins.innerHTML = '';
        v.bins.forEach(b => {
          const box = el('div', 'bin');
          box.appendChild(btn('bin-h', b.label, () => { if (pick) { where[pick] = b.id; pick = null; sfx('click'); render(); } }));
          v.items.filter(i => where[i.id] === b.id).forEach(i => box.appendChild(btn('chip in', i.label, () => { delete where[i.id]; render(); })));
          box.onclick = e => { if (e.target === box && pick) { where[pick] = b.id; pick = null; sfx('click'); render(); } };
          bins.appendChild(box);
        });
        tray.replaceChildren(...v.items.filter(i => !where[i.id]).map(i => btn('chip' + (pick === i.id ? ' sel' : ''), i.label, () => { pick = pick === i.id ? null : i.id; sfx('click'); render(); })));
        if (!tray.children.length) tray.appendChild(el('span', 'dim', v.trayDone || 'Всё разложено. Нажми на запись в бочке, чтобы вернуть её.'));
      };
      A.append(el('div', 'order-h', v.trayLabel || 'ЗАКАЗЫ: НАЖМИ НА ЗАПИСЬ, ПОТОМ НА БОЧКУ'), tray, bins);
      render();
      return { empty: () => !Object.keys(where).length, check: () => { if (Object.keys(where).length < v.items.length) return 'Разложи все записи.'; const ok = v.items.filter(i => where[i.id] === i.bin).length; return ok === v.items.length ? true : `Верно лежат ${ok} из ${v.items.length}.`; } };
    },
    /* допрос. Свидетель может лгать (предъяви запись), недоговаривать (надави: «Это не всё») или говорить правду (поверь).
       Раунд: { line, kind: 'lie'|'partial'|'truth', options, answer: [номера], all: нужны все записи сразу, reply, mock, optional, needs: вывод на доске }.
       Необязательные раунды появляются только после вывода на доске и дают находку, а не очки за улику. */
    interrogate(v, A, ctx) {
      const all = v.rounds, mainIdx = all.map((r, i) => i).filter(i => !all[i].optional);
      const optIdx = all.map((r, i) => i).filter(i => all[i].optional && (!all[i].needs || (st.ded || {})[all[i].needs]));
      const lockedOpt = all.some((r, i) => r.optional && r.needs && !(st.ded || {})[r.needs]);
      let queue = mainIdx.slice(), at = 0, picked = new Set(), offered = false, busy = false;
      const box = el('div', 'interro');
      box.innerHTML = `<div class="i-face">${face(v.portrait || 'ken')}</div><div class="i-talk"><div class="i-log"></div><div class="i-now"></div><div class="order-h">${v.optsLabel || 'ПРЕДЪЯВИТЬ'}</div><div class="i-opts opts"></div><div class="i-acts"></div><div class="i-step"></div></div>`;
      const log = box.querySelector('.i-log'), now = box.querySelector('.i-now'), opts = box.querySelector('.i-opts'), acts = box.querySelector('.i-acts'), step = box.querySelector('.i-step'), head = box.querySelector('.order-h');
      const who = v.speaker || 'Сан';
      const fin = () => { now.innerHTML = ''; opts.innerHTML = ''; acts.innerHTML = ''; head.hidden = true; step.textContent = ''; setTimeout(() => ctx.solve(), 300); };
      const talk = text => { if (window.Live) { const fs = box.querySelector('.i-face svg'); Live.face(fs, v.portrait || 'ken'); Live.faceTalk(fs, Math.min(5, 0.9 + text.length / 26)); } };
      const advance = (R, said, ri) => {
        sfx('ok');
        log.insertAdjacentHTML('beforeend', `<p class="i-old">${R.line}</p><p class="i-ev">${esc(who)}: «${said}».</p><p class="i-rep">${R.reply}</p>`);
        if (R.optional) { st.lore = st.lore || {}; st.lore['opt:' + current.clue.id + ':' + ri] = true; saveRun(); nbBadge(); }
        picked = new Set(); at++;
        if (at >= queue.length) {
          // после основных вопросов — предложить необязательные, если вывод на доске их открыл
          if (!offered && optIdx.length && !queue.some(i => all[i].optional)) { offer(); return; }
          fin();
        } else render();
      };
      const offer = () => {
        offered = true; opts.innerHTML = ''; acts.innerHTML = ''; head.hidden = true; step.textContent = '';
        now.innerHTML = `<p class="i-line i-offer">Спектр, не оборачиваясь: «Основное он сказал. Но вывод, который ты записал, подсказывает ещё вопрос. Необязательный».</p>`;
        acts.append(btn('btn red', 'ЗАДАТЬ ЕЩЁ ВОПРОС', () => { queue = optIdx.slice(); at = 0; head.hidden = false; render(); }), btn('btn ghost', 'ХВАТИТ', fin));
      };
      const press = (R, ri) => {
        const kind = R.kind || 'lie';
        if (kind === 'partial') return advance(R, R.pressSay || 'Это не всё. Договаривайте', ri);
        if (kind === 'truth') return wrong(R.pressMock || 'Он не прячет ничего: тут нечего давить. Ты просто тратишь его доверие.', true);
        wrong(R.pressMock || 'Он не недоговаривает — он врёт в лицо. Давить тут нечем, нужна запись из блокнота.', true);
      };
      const believe = (R, ri) => {
        const kind = R.kind || 'lie';
        if (kind === 'truth') return advance(R, R.believeSay || 'Понятно. Верю', ri);
        wrong(kind === 'partial' ? (R.believeMock || 'Он сказал правду, но не всю. Поверить сейчас — значит оставить дыру в деле.') : (R.believeMock || 'Верить нельзя: это неправда, и запись, которая её опровергает, у тебя в блокноте.'));
      };
      const present = (R, ri, idxs) => {
        const kind = R.kind || 'lie';
        if (kind === 'partial') return wrong(R.partialMock || 'Это не ложь — он просто не договорил. Записью тут не ударишь: попроси продолжить.', true);
        if (kind === 'truth') return wrong(R.truthMock || 'Он не лжёт. Предъявлять записи честному свидетелю — только злить его.');
        const need = R.answer;
        const okSet = R.all ? (idxs.length === need.length && need.every(i => idxs.includes(i))) : idxs.length === 1 && need.includes(idxs[0]);
        if (okSet) return advance(R, idxs.map(i => R.options[i]).join('» и «'), ri);
        if (R.all && idxs.every(i => need.includes(i))) return wrong(R.comboMock || 'Одной записи мало: это ложь, которую опровергает только пара записей.', true);
        wrong(v.mock ? v.mock[idxs[0] % v.mock.length] : null);
      };
      const render = () => {
        const ri = queue[at], R = all[ri], kind = R.kind || 'lie';
        now.innerHTML = `<p class="i-line">${R.line}</p>`;
        talk(R.line);
        const n = queue.length;
        step.textContent = `${R.optional ? 'Необязательный вопрос' : kind === 'partial' ? 'Недосказано' : kind === 'truth' ? 'Показание' : (v.stepWord || 'Ложь')} ${at + 1} из ${n}`;
        head.textContent = R.all ? 'ВЫБЕРИ ДВЕ ЗАПИСИ' : (v.optsLabel || 'ПРЕДЪЯВИТЬ');
        picked = new Set();
        const ev = R.options.map((o, i) => btn('opt', o, () => {
          if (!R.all) { present(R, ri, [i]); return; }
          if (picked.has(i)) picked.delete(i); else picked.add(i);
          ev.forEach((b, k) => { b.classList.toggle('sel', picked.has(k)); b.setAttribute('aria-pressed', String(picked.has(k))); });
          go.disabled = picked.size < 2;
        }));
        ev.forEach(b => b.setAttribute('aria-pressed', 'false'));
        opts.replaceChildren(...ev);
        const go = btn('btn red small', 'ПРЕДЪЯВИТЬ ОБЕ', () => present(R, ri, [...picked])); go.disabled = true; go.hidden = !R.all;
        acts.replaceChildren(go, btn('btn small i-press', 'ДАВИТЬ: «ЭТО НЕ ВСЁ»', () => press(R, ri)), btn('btn small ghost i-believe', 'ПОВЕРИТЬ', () => believe(R, ri)));
        if (lockedOpt && !offered && at === 0 && !R.optional) acts.appendChild(el('p', 'i-whisper', 'Спектр шепчет: «Кажется, тут спрятан ещё один вопрос. Загляни на доску».'));
      };
      A.appendChild(box); render();
      return { noCheck: true, empty: () => true, check: () => false };
    },
    /* ультрафиолетовый фонарь */
    uv(v, A, ctx) {
      const found = new Set();
      const box = el('div', 'uv', `<div class="uv-base">${v.art(false)}</div><div class="uv-lit">${v.art(true)}</div><div class="uv-beam"></div>`);
      const cnt = el('p', 'spot-count');
      A.append(box, cnt, el('p', 'note', v.uvNote || 'Води фонарём. Нажимай на то, что светится.'));
      const base = box.querySelector('.uv-base svg'), lit = box.querySelector('.uv-lit svg');
      const upd = () => { cnt.textContent = `Следов найдено: ${found.size} из ${v.marks.length}`; };
      upd();
      const aim = e => { const r = box.getBoundingClientRect(); box.style.setProperty('--x', (e.clientX - r.left) + 'px'); box.style.setProperty('--y', (e.clientY - r.top) + 'px'); box.classList.add('on'); };
      box.addEventListener('pointermove', aim); box.addEventListener('pointerdown', aim);
      box.addEventListener('pointerleave', () => box.classList.remove('on'));
      box.addEventListener('click', e => {
        aim(e);
        const p = svgPoint(lit, e);
        const i = v.marks.findIndex((d, k) => !found.has(k) && Math.hypot(d.x - p.x, d.y - p.y) <= d.r + 8);
        if (i < 0) { sfx('scrape'); return; }
        found.add(i); sfx('tick');
        const d = v.marks[i];
        const gm = lit.querySelector(`[data-mark="${i}"]`); if (gm) base.appendChild(gm.cloneNode(true));
        [base, lit].forEach(s => { const c = document.createElementNS(NSVG, 'circle'); c.setAttribute('cx', d.x); c.setAttribute('cy', d.y); c.setAttribute('r', d.r + 6); c.setAttribute('class', 'spot-ring'); s.appendChild(c); });
        upd();
        if (found.size === v.marks.length) setTimeout(() => ctx.solve(), 450);
      });
      return { noCheck: true, empty: () => true, check: () => found.size === v.marks.length };
    },
    /* тайнопись: вписать буквы под знаки */
    subst(v, A) {
      const text = v.text, letters = [...new Set(text.replace(/\s/g, '').split(''))], pm = Art.substPerm(text, v.seed);
      const given = new Set((v.given || '').split(''));
      const val = {}; letters.forEach(l => { if (given.has(l)) val[l] = l; });
      const wrap = el('div', 'subst'), msg = el('div', 'sb-msg'), key = el('div', 'sb-key');
      const drawMsg = () => { msg.innerHTML = text.split(' ').map(w => `<span class="sb-word">${w.split('').map(ch => `<span class="sb-c${given.has(ch) ? ' given' : ''}">${Art.glyph(pm[ch], '#f2ead2')}<b>${val[ch] || '·'}</b></span>`).join('')}</span>`).join(''); };
      letters.forEach(l => {
        const cell = el('label', 'sb-k' + (given.has(l) ? ' given' : ''));
        cell.innerHTML = Art.glyph(pm[l], '#f2ead2');
        const inp = el('input'); inp.type = 'text'; inp.maxLength = 2; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', 'Буква для знака');
        if (given.has(l)) { inp.value = l; inp.disabled = true; }
        inp.oninput = () => { const c = inp.value.toUpperCase().replace(/Ё/g, 'Е').replace(/[^А-Я]/g, '').slice(-1); inp.value = c; if (c) val[l] = c; else delete val[l]; sfx('key'); drawMsg(); };
        cell.appendChild(inp); key.appendChild(cell);
      });
      wrap.append(el('div', 'order-h', v.msgLabel || 'НАДПИСЬ НА СТЕЛЕ'), msg, el('div', 'order-h', 'КЛЮЧ: ВПИШИ БУКВУ ПОД КАЖДЫМ НЕИЗВЕСТНЫМ ЗНАКОМ'), key);
      A.appendChild(wrap); drawMsg();
      return {
        empty: () => letters.every(l => given.has(l) || !val[l]), emptyMsg: 'Впиши хотя бы одну букву в ключ.',
        check: () => { const ok = letters.filter(l => val[l] === l).length; return ok === letters.length ? true : `Надпись не складывается. Верных знаков: ${ok} из ${letters.length}.`; }
      };
    },
    /* быстрые решения на время.
       Время считается по кадрам и стоит, пока вкладка скрыта: фоновая вкладка не проваливает решение.
       Запас времени задаёт настройка «Темп быстрых решений» и не зависит от сложности дела.
       Провал возвращает на тот же шаг; после двух провалов подряд на нём Спектр прибавляет четверть времени. */
    qte(v, A, ctx) {
      const base = (v.time || 6) * QTE_PACE[settings.qte || 'normal'];
      let k = 0, raf = 0, last = 0, left = 0, total = 0, live = false, lock = 0, fails = 0, bonus = 0;
      const wrap = el('div', 'qte');
      const stop = () => { cancelAnimationFrame(raf); raf = 0; live = false; document.removeEventListener('visibilitychange', vis); };
      const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      current.cleanup.push(stop);
      const fail = msg => {
        stop(); fails++;
        wrap.innerHTML = `<div class="qt-fail"><p>${msg}</p></div>`;
        const b = btn('btn qt-retry', fails >= 2 ? 'ЕЩЁ РАЗ · ДАМ ВРЕМЕНИ' : 'ЕЩЁ РАЗ С ЭТОГО ШАГА', () => { if (fails >= 2) bonus = Math.min(0.75, bonus + 0.25); step(); });
        wrap.appendChild(b); wrong(v.failSay || 'Ещё раз, Сан. Медленно думать — можно. Медленно двигаться — нельзя.', true);
      };
      let bar = null;
      const tick = now => {
        if (!live) return;
        left -= Math.min(100, now - last) / 1000; last = now;
        if (bar) bar.style.width = Math.max(0, left / total * 100) + '%';
        if (left <= 0) { fail(v.steps[k].late || 'Слишком долго.'); return; }
        raf = requestAnimationFrame(tick);
      };
      const step = () => {
        stop();
        if (k >= v.steps.length) { wrap.innerHTML = `<div class="qt-win">${v.winText || 'Успел.'}</div>`; sfx('ok'); setTimeout(() => ctx.solve(), 900); return; }
        const s = v.steps[k];
        const order = s.options.map((_, i) => i).sort((a, b) => ((a * 7 + k * 3) % 5) - ((b * 7 + k * 3) % 5));
        wrap.innerHTML = `<div class="qt-top"><span>${k + 1} / ${v.steps.length}</span><i class="qt-bar"><b></b></i></div><p class="qt-text">${s.text}</p><div class="qt-opts"></div>`;
        const box = wrap.querySelector('.qt-opts'); bar = wrap.querySelector('.qt-bar b');
        order.forEach(i => { const b = btn('opt qt-o', s.options[i], () => { if (!live || performance.now() < lock) return; if (i === s.answer) { sfx('tick'); fails = 0; bonus = 0; k++; step(); } else fail(s.fail || 'Не то.'); }); box.appendChild(b); });
        total = left = base * (1 + bonus);
        live = true; last = performance.now(); lock = last + 220; // короткая блокировка: палец, нажавший прошлый вариант, не выберет новый
        document.addEventListener('visibilitychange', vis);
        raf = requestAnimationFrame(tick);
      };
      const secs = Math.round(base * 10) / 10;
      wrap.innerHTML = `<p class="qt-text">${v.intro || ''}</p><p class="qt-note">На каждый шаг — ${secs} с. Таймер стоит, пока вкладка скрыта. Темп можно поменять в настройках.</p>`;
      const go = btn('btn red', v.startLabel || 'НАЧАТЬ', () => step()); go.classList.add('qt-go');
      wrap.appendChild(go); A.appendChild(wrap);
      return { noCheck: true, empty: () => true, check: () => false };
    },
    /* химицу-бако: сдвигать панели по правилу */
    hako(v, A, ctx) {
      const n = v.panels || 4, s = Array(n).fill(0), RN = ['I', 'II', 'III', 'IV', 'V'];
      let moves = 0, done = false;
      const can = i => i === 0 || (s[i - 1] === 1 && s.slice(0, i - 1).every(x => x === 0));
      const wrap = el('div', 'hako');
      const W = 360, pw = 300 / n;
      // узор ёсэги: ромбы из дерева трёх оттенков
      const pattern = (x, y, w, h, k) => {
        let t = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${['#c9a066', '#7a4a26', '#a8743e', '#5a3418'][k % 4]}"/>`;
        const cw = w / 3, ch = h / 7, c = ['#e6cfa0', '#5a3418', '#c9a066', '#7a4a26'];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) {
          const cx = x + cw * (i + 0.5), cy = y + ch * (j + 0.5);
          t += `<path d="M${cx.toFixed(1)} ${(cy - ch / 2).toFixed(1)}L${(cx + cw / 2).toFixed(1)} ${cy.toFixed(1)}L${cx.toFixed(1)} ${(cy + ch / 2).toFixed(1)}L${(cx - cw / 2).toFixed(1)} ${cy.toFixed(1)}Z" fill="${c[(i + j + k) % 4]}"/><path d="M${cx.toFixed(1)} ${(cy - ch / 2).toFixed(1)}V${(cy + ch / 2).toFixed(1)}" stroke="${c[(i + j + k + 1) % 4]}" stroke-width="1.2"/>`;
        }
        return t;
      };
      const draw = (bad) => {
        let h = `<rect x="20" y="30" width="${W - 40}" height="170" rx="6" fill="#3a2414" stroke="#0e0f18" stroke-width="4"/>`;
        for (let i = 0; i < n; i++) {
          const x = 30 + i * pw, up = s[i] ? -34 : 0;
          h += `<rect x="${x + 2}" y="44" width="${pw - 4}" height="146" fill="#120a06"/>`;
          h += `<g class="hk-p" data-i="${i}" transform="translate(0 ${up})" style="cursor:pointer"><g class="${bad === i ? 'nope' : ''}">${pattern(x + 3, 46, pw - 6, 142, i)}<rect x="${x + 3}" y="46" width="${pw - 6}" height="142" fill="none" stroke="#0e0f18" stroke-width="3"/>${s[i] ? `<path d="M${x + pw / 2 - 8} 60 l8 -10 l8 10" stroke="#fff6d6" stroke-width="3" fill="none"/>` : ''}</g></g>`;
          h += `<text x="${x + pw / 2}" y="218" text-anchor="middle" font-family="Oswald, sans-serif" font-size="15" fill="${s[i] ? '#ffd34a' : '#cfc6b2'}">${RN[i]}</text>`;
        }
        if (done) h += `<rect x="20" y="30" width="${W - 40}" height="170" rx="6" fill="#ffd34a" opacity=".18"/>`;
        wrap.innerHTML = `<svg viewBox="0 0 ${W} 226" class="hk-svg">${h}</svg><p class="spot-count">Сдвинуто: ${s.filter(Boolean).length} из ${n} · ходов: ${moves}</p>`;
        const row = el('div', 'mech-row'); row.appendChild(btn('btn ghost', 'ВЕРНУТЬ ВСЁ НА МЕСТО', () => { if (done) return; s.fill(0); moves = 0; sfx('scrape'); draw(); })); wrap.appendChild(row);
      };
      wrap.addEventListener('click', e => {
        const gp = e.target.closest('.hk-p'); if (!gp || done) return;
        const i = +gp.dataset.i;
        if (!can(i)) {
          sfx('clunk'); draw(i);
          $('mFeedback').textContent = i === 1 ? 'Панель II идёт, только когда I сдвинута.' : `Панель ${RN[i]} не идёт: нужно, чтобы ${RN[i - 1]} была сдвинута, а ${RN.slice(0, i - 1).join(' и ')} — на месте.`;
          return;
        }
        $('mFeedback').textContent = '';
        s[i] ^= 1; moves++; sfx('slide');
        if (s.every(Boolean)) { done = true; sfx('clunk'); draw(); setTimeout(() => { sfx('ok'); ctx.solve(); }, 700); } else draw();
      });
      A.appendChild(wrap); draw();
      return { noCheck: true, empty: () => true, check: () => done };
    },

    /* путь по схеме: нажимать на соседние точки, уложиться в лимит минут */
    route(v, A, ctx) {
      const VW = 760, VH = 440, X = n => 40 + n.x / 100 * (VW - 140), Y = n => 34 + n.y / 100 * (VH - 80);
      const node = id => v.nodes.find(n => n.id === id);
      const LAYER = { 'улица': '#f2cd52', 'Мукаси-гай': '#d9925a', 'метро': '#5a9ae8', 'Линия Ноль': '#8a8f98' };
      const edgeCol = e => { const a = node(e.a).layer, b = node(e.b).layer; if (a === 'Линия Ноль' || b === 'Линия Ноль') return '#8a8f98'; if (a === 'метро' && b === 'метро') return '#5a9ae8'; if (a === 'улица' && b === 'улица') return '#f2cd52'; return '#c9b48a'; };
      const mark = v.markClosed !== false;
      let path = [v.start], mins = 0, done = false;
      const wrap = el('div', 'route');
      const find = (a, b) => v.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
      const draw = () => {
        let h = `<rect width="${VW}" height="${VH}" rx="10" fill="#f1ead6"/><rect x="6" y="6" width="${VW - 12}" height="${VH - 12}" rx="8" fill="none" stroke="#2a2a2a" stroke-width="2"/>`;
        // серая заливка поверх Линии Ноль: «линию когда-то закрасили»
        v.edges.forEach(e => {
          const A1 = node(e.a), B1 = node(e.b), on = path.some((p, i) => i && ((path[i - 1] === e.a && p === e.b) || (path[i - 1] === e.b && p === e.a)));
          const col = edgeCol(e), x1 = X(A1), y1 = Y(A1), x2 = X(B1), y2 = Y(B1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          h += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#2a2a2a" stroke-width="${on ? 11 : 9}" stroke-linecap="round"/>`;
          h += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${on ? '#e8402c' : col}" stroke-width="${on ? 7 : 5}" stroke-linecap="round"${e.closed && mark ? ' stroke-dasharray="8 7"' : ''}/>`;
          if (col === '#8a8f98' && !on) h += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#d8d2c0" stroke-width="5" opacity=".45" stroke-dasharray="2 5"/>`;
          h += `<circle cx="${mx}" cy="${my}" r="11" fill="#fff" stroke="#2a2a2a" stroke-width="1.6"/><text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="12" font-weight="600" fill="#1a1a1a">${e.min}</text>`;
          if (e.closed && mark) h += `<path d="M${mx + 10} ${my - 18} l8 8 m0 -8 l-8 8" stroke="#c8302a" stroke-width="2.6"/>`;
          if (e.label) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, sg = ny < 0 ? -1 : 1; h += `<text x="${(mx + nx * 20 * sg).toFixed(1)}" y="${(my + ny * 20 * sg + 3).toFixed(1)}" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="9" fill="#5a5444" paint-order="stroke" stroke="#f1ead6" stroke-width="3">${e.label}</text>`; }
        });
        v.nodes.forEach(n => {
          const x = X(n), y = Y(n), cur = path[path.length - 1] === n.id, inP = path.includes(n.id), adj = !done && !!find(path[path.length - 1], n.id) && !inP;
          h += `<g class="rt-n${adj ? ' adj' : ''}" data-id="${n.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${cur ? 13 : 10}" fill="${inP ? '#e8402c' : '#fff'}" stroke="${LAYER[n.layer] ? '#1a1a1a' : '#555'}" stroke-width="3"/>`;
          h += `<circle cx="${x}" cy="${y}" r="5" fill="${LAYER[n.layer] || '#999'}"/><circle cx="${x}" cy="${y}" r="22" fill="transparent"/>`;
          const lp = n.lp || (n.y < 30 ? 't' : n.y > 70 ? 'b' : n.x < 50 ? 'l' : 'r');
          const [lx, ly, an] = { t: [x, y - 20, 'middle'], b: [x, y + 28, 'middle'], l: [x - 18, y + 4, 'end'], r: [x + 18, y + 4, 'start'] }[lp];
          h += `<text x="${lx}" y="${ly}" text-anchor="${an}" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" font-weight="700" fill="#1a1a1a" paint-order="stroke" stroke="#f1ead6" stroke-width="4">${n.label}</text></g>`;
        });
        // легенда слоёв
        Object.entries(LAYER).forEach(([k, c], i) => { h += `<circle cx="${VW - 110}" cy="${VH - 78 + i * 15}" r="5" fill="${c}" stroke="#1a1a1a"/><text x="${VW - 100}" y="${VH - 74 + i * 15}" font-family="Zen Kaku Gothic New, sans-serif" font-size="10.5" fill="#3a3a3a">${k}</text>`; });
        wrap.querySelector('svg').innerHTML = h;
        wrap.querySelector('.rt-cnt').innerHTML = `В ПУТИ: <b>${mins}</b> ${v.unit || 'мин'} из ${v.limit}`;
      };
      wrap.innerHTML = `<div class="mech-scroll"><svg viewBox="0 0 ${VW} ${VH}" class="rt-svg"></svg></div><p class="spot-count rt-cnt"></p>`;
      const row = el('div', 'mech-row');
      row.appendChild(btn('btn ghost', 'СБРОС', () => { if (done) return; path = [v.start]; mins = 0; sfx('scrape'); $('mFeedback').textContent = ''; draw(); }));
      wrap.appendChild(row);
      wrap.addEventListener('click', e => {
        const g = e.target.closest('.rt-n'); if (!g || done) return;
        const id = g.dataset.id, last = path[path.length - 1];
        if (id === last && path.length > 1) { path.pop(); mins -= find(path[path.length - 1], id).min; sfx('click'); draw(); return; }
        const ed = find(last, id);
        if (!ed || path.includes(id)) { sfx('clunk'); return; }
        if (ed.closed) { wrong(ed.note); $('mFeedback').textContent = ed.note || 'Этот перегон закрыт.'; return; }
        path.push(id); mins += ed.min; sfx('tick'); $('mFeedback').textContent = '';
        if (id === v.end) {
          if (mins <= v.limit) { done = true; draw(); setTimeout(() => ctx.solve(), 500); return; }
          const m = `Вышло ${mins} ${v.unit || 'мин'}, а у него было ${v.limit === 11 ? 'одиннадцать' : v.limit}.`;
          wrong(m); $('mFeedback').textContent = m; path = [v.start]; mins = 0;
        }
        draw();
      });
      A.appendChild(wrap); draw();
      return { noCheck: true, empty: () => true, check: () => done };
    },
    /* стрелочный пост: перевести рычаги так, чтобы путь с платформы кончился в нужном тупике */
    switches(v, A, ctx) {
      const pos = {}; v.levers.forEach(l => { pos[l] = 'прямо'; });
      const show = v.showPath !== false, L = v.layout;
      let done = false;
      const trace = () => { const seq = [v.start]; let cur = v.start, k = 0; while (v.graph[cur] && k++ < 20) { const g = v.graph[cur]; cur = g.next || g[pos[cur]]; seq.push(cur); } return seq; };
      const wrap = el('div', 'switches');
      const draw = () => {
        const seq = trace(), end = seq[seq.length - 1], lit = new Set(seq.slice(1).map((n, i) => seq[i] + '>' + n));
        let h = `<rect width="600" height="270" rx="10" fill="#10131a"/>`;
        const seg = (a, b, on, dim) => { const [x1, y1] = L[a], [x2, y2] = L[b], mid = L[a + '>' + b]; const d = mid ? `M${x1} ${y1} L${mid[0]} ${mid[1]} L${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`; return `<path d="${d}" stroke="#05060a" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${on && show ? '#ffd34a' : dim ? '#3a3f4c' : '#8a90a0'}" stroke-width="${on && show ? 6 : 4}" fill="none" stroke-linejoin="round"/>`; };
        Object.entries(v.graph).forEach(([n, g]) => {
          if (g.next) h += seg(n, g.next, lit.has(n + '>' + g.next));
          else ['прямо', 'отвод'].forEach(k => { h += seg(n, g[k], lit.has(n + '>' + g[k]), pos[n] !== k); });
        });
        // завал на прямом пути
        if (L.rubbleBlock) { const [x, y] = L.rubbleBlock; h += `<path d="M${x - 16} ${y + 12} L${x - 8} ${y - 14} L${x + 4} ${y - 6} L${x + 16} ${y - 16} L${x + 20} ${y + 12}Z" fill="#5a4a3a" stroke="#000" stroke-width="2"/>`; }
        // стрелки: перо показывает выбранное направление
        v.levers.forEach(n => {
          const [x, y] = L[n], to = L[v.graph[n][pos[n]]], via = L[n + '>' + v.graph[n][pos[n]]] || to, dx = via[0] - x, dy = via[1] - y, d = Math.hypot(dx, dy) || 1;
          h += `<path d="M${x} ${y} L${(x + dx / d * 26).toFixed(1)} ${(y + dy / d * 26).toFixed(1)}" stroke="#f2efe6" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="#c8302a" stroke="#000" stroke-width="2"/>`;
          h += `<text x="${x}" y="${y + (y > 150 ? 28 : -14)}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="14" font-weight="600" fill="#f2efe6">${n}</text>`;
        });
        const [px, py] = L[v.start];
        h += `<rect x="${px - 30}" y="${py + 10}" width="60" height="14" fill="#c9c2a8" stroke="#000"/><text x="${px}" y="${py + 21}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="10" fill="#1a1a1a">ПЛАТФОРМА</text>`;
        h += `<path d="M${px - 8} ${py - 8} h16 v10 h-16Z" fill="#d9a84a" stroke="#000" stroke-width="1.5"/>`;
        Object.entries(v.ends).forEach(([id, e]) => {
          const [x, y] = L[id], on = show && end === id;
          h += `<path d="M${x - 6} ${y - 10} V${y + 10} M${x - 6} ${y - 10} H${x + 4} M${x - 6} ${y + 10} H${x + 4}" stroke="${on ? '#ffd34a' : '#c9c2b0'}" stroke-width="3" fill="none"/>`;
          h += `<text x="${x + (L[id + ':lx'] || 0)}" y="${y + (L[id + ':ly'] || -16)}" text-anchor="${L[id + ':a'] || 'middle'}" font-family="Zen Kaku Gothic New, sans-serif" font-size="12" font-weight="700" fill="${on ? '#ffd34a' : id === 'line2' ? '#ff8a7a' : '#d8d2c0'}">${e.label}</text>`;
        });
        wrap.querySelector('svg').innerHTML = h;
        wrap.querySelector('.sw-levers').replaceChildren(...v.levers.map(n => {
          const b = btn('sw-lever' + (pos[n] === 'отвод' ? ' rev' : ''), '', () => { if (done) return; pos[n] = pos[n] === 'прямо' ? 'отвод' : 'прямо'; sfx('slide'); draw(); });
          b.innerHTML = `<i></i><b>${n}</b><span>${pos[n] === 'прямо' ? '定 прямо' : '反 отвод'}</span>`;
          return b;
        }));
        const info = wrap.querySelector('.sw-info');
        if (show) { const e = v.ends[end]; info.textContent = `Дрезина уйдёт: ${e ? e.label : '—'}.${e && e.msg ? ' ' + e.msg : ''}`; }
        else info.textContent = 'Подсветки нет. Проследи путь по схеме сам и нажми «ПРОВЕРИТЬ».';
        if (show && end === v.target && !done) { done = true; info.textContent = `Дрезина уйдёт: ${v.ends[end].label}.`; setTimeout(() => { sfx('clunk'); ctx.solve(); }, 600); }
      };
      wrap.innerHTML = `<div class="mech-scroll"><svg viewBox="0 0 600 270" class="sw-svg"></svg></div><div class="sw-levers"></div><p class="spot-count sw-info"></p>`;
      A.appendChild(wrap); draw();
      return { noCheck: show, empty: () => false, check: () => { const seq = trace(), end = seq[seq.length - 1]; if (end === v.target) return true; return (v.ends[end] && v.ends[end].msg) || false; } };
    },
    /* поимка Сио-юрей */
    capture(v, A, ctx) {
      const need = v.hits || 3, maxLives = v.lives || 3, sp = v.speed || 1;
      const Z = { x: 196, y: 186, r: diff === 'easy' ? 52 : 44 };
      let hits = 0, lives = maxLives, raf = 0, t0 = 0, tAcc = 0, last = 0, warnAt = 0, warn = 0, phase = 'idle', flash = 0, gx = 240, gy = 100, pull = 0, dodged = false;
      const wrap = el('div', 'capture');
      wrap.innerHTML = `<svg viewBox="0 0 480 300" class="cp-svg">
        <defs><radialGradient id="cp-beam"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient>
        <radialGradient id="cp-g"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#d8f2f4" stop-opacity=".5"/><stop offset="1" stop-color="#d8f2f4" stop-opacity="0"/></radialGradient></defs>
        ${Art.put(Art.inner(Art.harbor({ booth: true, capture: true })), '240 40 640 400', 0, 0, 480, 300)}<rect width="480" height="300" fill="#05060d" opacity=".35"/>
        <g class="cp-salt">${Array.from({ length: 26 }, (_, i) => `<path d="M${30 + i * 17} ${214 + (i * 7) % 60}l3 -3l3 3l-3 3Z" fill="#cfeff2"/>`).join('')}</g>
        <circle cx="${Z.x}" cy="${Z.y}" r="${Z.r + 40}" fill="url(#cp-beam)"/><circle cx="${Z.x}" cy="${Z.y}" r="${Z.r}" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="6 6" class="cp-zone"/>
        <g class="cp-ghost"><circle r="46" fill="url(#cp-g)"/>${Art.put(Art.sayoFull({ noBones: true, noAura: true }), '0 0 260 420', -50, -78, 100, 162)}
          <g class="cp-bones">${Array.from({ length: 6 }, (_, i) => `<path d="M0 -12 L2 0 L0 12 L-2 0Z" fill="#f4efe0" stroke="#7b7262" transform="rotate(${i * 60}) translate(0 -58)"/>`).join('')}</g></g>
        <rect width="480" height="300" fill="#ff3a3a" opacity="0" class="cp-hurt"/><rect width="480" height="300" fill="#fff" opacity="0" class="cp-flash"/>
      </svg>
      <div class="cp-hud"><span class="cp-lives"></span><span class="cp-hits"></span></div>
      <p class="cp-msg">Сайо кружит у будки. Свет фонаря — над шкатулкой.</p>
      <div class="cp-btns"><button type="button" class="btn red cp-call">ПОЗВАТЬ: «САЙО!» <small>[Z]</small></button><button type="button" class="btn cp-dodge">УКЛОНИТЬСЯ <small>[X]</small></button></div>
      <div class="mech-row"><button type="button" class="btn ghost cp-go">НАЧАТЬ</button></div>`;
      const q = s => wrap.querySelector(s);
      const G = q('.cp-ghost'), salt = q('.cp-salt'), hurt = q('.cp-hurt'), fl = q('.cp-flash'), msg = q('.cp-msg'), bones = q('.cp-bones');
      const upd = () => { q('.cp-lives').textContent = 'ПЕЧАТИ: ' + '◆'.repeat(lives) + '◇'.repeat(maxLives - lives); q('.cp-hits').textContent = 'В ШКАТУЛКЕ: ' + hits + ' / ' + need; };
      const stop = () => { cancelAnimationFrame(raf); raf = 0; document.removeEventListener('keydown', key); };
      current.cleanup.push(stop);
      const say1 = t => { msg.textContent = t; };
      const lose = why => {
        lives--; sfx('wrong'); hurt.setAttribute('opacity', '.35'); setTimeout(() => hurt.setAttribute('opacity', '0'), 220); upd();
        if (lives <= 0) { phase = 'over'; stop(); say1('Печати кончились. Сайо смеётся — будто пересыпается соль.'); wrong('Ничего. Она злилась сто лет, мы можем потратить ещё минуту. Жди, пока войдёт в свет целиком.'); q('.cp-go').hidden = false; q('.cp-go').textContent = 'ЕЩЁ РАЗ'; }
        else say1(why);
      };
      const call = () => {
        if (phase !== 'run') return;
        const d = Math.hypot(gx - Z.x, gy - Z.y);
        if (d <= Z.r) {
          hits++; sfx('seal'); fl.setAttribute('opacity', '.6'); setTimeout(() => fl.setAttribute('opacity', '0'), 160); pull = 1; upd();
          if (hits >= need) { phase = 'won'; stop(); say1('«Сайо». Имя легло на неё, как печать. Шкатулка втянула белую дымку и захлопнулась.'); G.style.transition = 'transform .9s ease-in, opacity .9s'; G.setAttribute('transform', `translate(186 262) scale(.05)`); G.style.opacity = '0'; setTimeout(() => ctx.solve(), 1100); return; }
          say1(['Она дёрнулась к шкатулке! Ещё!', 'Кипарис скрипнул. Она слабеет.'][hits - 1] || 'Ещё!');
        } else lose('Мимо — она не в свете. Имя ушло в пустоту, и одна печать сгорела.');
      };
      const dodge = () => { if (phase !== 'run') return; if (warn > 0) { dodged = true; sfx('whoosh'); say1('Сан пригнулся — кости просвистели над головой.'); } };
      const key = e => { if (e.key === 'z' || e.key === 'Z' || e.key === 'я' || e.key === 'Я') { e.preventDefault(); call(); } if (e.key === 'x' || e.key === 'X' || e.key === 'ч' || e.key === 'Ч') { e.preventDefault(); dodge(); } };
      q('.cp-call').onclick = call; q('.cp-dodge').onclick = dodge;
      const loop = now => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; tAcc += dt; const t = tAcc;
        const k = sp * (1 + hits * 0.18);
        gx = 240 + Math.sin(t * 0.9 * k) * 170 + Math.sin(t * 2.3 * k) * 20;
        gy = 120 + Math.sin(t * 1.4 * k + 1) * 62;
        if (pull > 0) { pull -= dt * 1.6; gy += pull * 40; }
        G.setAttribute('transform', `translate(${gx.toFixed(1)} ${gy.toFixed(1)})`);
        bones.setAttribute('transform', `rotate(${(t * 90) % 360})`);
        const d = Math.hypot(gx - Z.x, gy - Z.y);
        q('.cp-zone').setAttribute('stroke', d <= Z.r ? '#ffffff' : '#ffe08a');
        // бросок костей: соль вспыхивает, потом удар
        if (warn > 0) {
          warn -= dt; salt.setAttribute('opacity', (0.5 + Math.sin(now / 50) * 0.5).toFixed(2));
          if (warn <= 0) { salt.setAttribute('opacity', '.5'); if (!dodged) lose('Кости ударили — Сан закрылся, но одна печать порвалась.'); warnAt = t + (2.4 + Math.random() * 1.8) / Math.sqrt(sp); }
        } else if (t > warnAt) { warn = (diff === 'easy' ? 1.4 : diff === 'hard' ? 0.85 : 1.1); dodged = false; sfx('alarm'); say1('Соль вспыхнула! Сейчас полетят кости!'); }
      };
      q('.cp-go').onclick = () => {
        hits = 0; lives = maxLives; upd(); phase = 'run'; t0 = last = performance.now(); tAcc = 0; warnAt = 3; warn = 0; pull = 0;
        G.style.transition = ''; G.style.opacity = ''; q('.cp-go').hidden = true; say1('Жди, пока она войдёт в круг света. Тогда — зови.');
        document.addEventListener('keydown', key); raf = requestAnimationFrame(loop); sfx('boost');
      };
      salt.setAttribute('opacity', '.5');
      A.appendChild(wrap); upd(); G.setAttribute('transform', 'translate(380 110)');
      return { noCheck: true, empty: () => true, check: () => false };
    }
  };

  /* ================= ОКНО УЛИКИ ================= */
  function variant(clue) {
    const v = Object.assign({}, clue, clue[diff] || {});
    if (clue.type === 'qte') v.time = clue.time; // время на решение зависит только от настройки темпа, не от сложности
    return v;
  }
  function openClue(clue) {
    if (dlg) return;
    if (clue.needs && !st.solved[clue.needs]) { tip(clue.needsSay || 'Сначала разберись с другой уликой.', nameOf(clue.needsTag) || 'ВЕЛИКИЙ СПЕКТР'); sfx('clunk'); return; }
    if (current) current.cleanup.forEach(f => f());
    const v = variant(clue);
    current = { clue, v, cleanup: [] };
    const solved = !!st.solved[clue.id];
    $('mTitle').textContent = clue.name;
    let ex = v.exhibit ? v.exhibit(v) : '';
    const aids = [];
    if (diff !== 'hard' && v.aid) aids.push(v.aid);
    if (diff === 'easy' && v.aidEasy) aids.push(v.aidEasy);
    if (aids.length) ex += `<div class="aid"><b>СПРАВОЧНИК СПЕКТРА</b>${aids.map(a => `<p>${a}</p>`).join('')}</div>`;
    $('mExhibit').innerHTML = ex;
    $('mQuestion').textContent = v.q;
    $('mFeedback').textContent = '';
    const A = $('mAnswer'); A.innerHTML = ''; A.className = '';
    if (!solved) current.api = TYPES[v.type](v, A, { solve: () => solve() });
    $('mConclusion').hidden = !solved; $('mConclusion').textContent = clue.done;
    $('mCheck').hidden = solved || !!(current.api && current.api.noCheck);
    $('mCheck').textContent = v.checkLabel || 'ПРОВЕРИТЬ'; $('mCheck').disabled = false;
    $('mHint').hidden = solved;
    hintLabel();
    $('modal').hidden = false; document.body.classList.add('modal-open');
    $('modal').classList.remove('lore-open');
    document.querySelector('.m-body').scrollTop = 0;
    sfx('page');
    const inp = A.querySelector('input[type=text]');
    if (inp && window.innerWidth > 900) inp.focus();
  }
  function openLore(l, b) {
    if (dlg) return;
    if (current) current.cleanup.forEach(f => f());
    current = { clue: { id: 'lore:' + l.id }, v: {}, cleanup: [] };
    st.lore[l.id] = true; if (b) b.classList.add('seen'); saveRun(); renderNotes(); nbBadge();
    if (mode === 'scene') { const sc = C.scenes[st.inScene], lt = (sc.lore || []).length; $('sceneCount').textContent = `улик ${sc.clues.filter(c => st.solved[c.id]).length} из ${sc.clues.length}` + (lt ? ` · деталей ${(sc.lore || []).filter(q => st.lore[q.id]).length} из ${lt}` : ''); }
    $('mTitle').textContent = l.name;
    $('mExhibit').innerHTML = l.card();
    $('mQuestion').textContent = ''; $('mFeedback').textContent = '';
    $('mAnswer').innerHTML = '<p class="lore-ok">Это не улика. Но Спектр говорит, что в Хосигаве всё рано или поздно оказывается связано.</p>';
    $('mConclusion').hidden = true; $('mCheck').hidden = true; $('mHint').hidden = true;
    $('modal').hidden = false; $('modal').classList.add('lore-open'); document.body.classList.add('modal-open');
    sfx('page');
  }
  /* неверный ответ. В быстрых решениях и поимке ошибка — промах рукой, а не головой: очки за неё не снимаются */
  function wrong(msg, free) {
    sfx('wrong');
    st.wrongN = (st.wrongN || 0) + 1;
    const cl = current && current.clue;
    if (cl && !free && !(current.v && (current.v.type === 'qte' || current.v.type === 'capture'))) { st.wrongs = st.wrongs || {}; st.wrongs[cl.id] = (st.wrongs[cl.id] || 0) + 1; saveRun(); }
    $('mFeedback').textContent = 'Неверно.';
    tip(msg || C.wrong[st.wrongN % C.wrong.length]);
    const card = document.querySelector('.modal-card');
    if (!settings.calm && card.animate) card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 220 });
  }
  async function check() {
    const clue = current.clue, api = current.api;
    if (st.solved[clue.id] || !api) return;
    if (api.empty()) { $('mFeedback').textContent = api.emptyMsg || 'Сначала дай ответ.'; return; }
    $('mCheck').disabled = true;
    const ok = await api.check();
    $('mCheck').disabled = false;
    if (ok !== true) return wrong(typeof ok === 'string' ? ok : null);
    solve();
  }
  function solve() {
    const clue = current.clue;
    if (st.solved[clue.id]) return;
    st.solved[clue.id] = true;
    current.cleanup.forEach(f => f()); current.cleanup = [];
    $('mFeedback').textContent = '';
    if (!current.v.keepOnSolve) $('mAnswer').innerHTML = '';
    $('mConclusion').hidden = false;
    $('mCheck').hidden = true; $('mHint').hidden = true;
    tipHide(); sfx('ok');
    if (mode === 'scene') renderScene();
    renderNotes(); hud(); saveRun();
    $('mConclusion').scrollIntoView({ block: 'nearest', behavior: settings.calm ? 'auto' : 'smooth' });
  }
  function hintLabel() {
    const lv = st.hintLevel[current.clue.id] || 0;
    $('mHint').textContent = lv === 0 ? 'СПРОСИТЬ СПЕКТРА (−очки)' : lv < 3 ? `ЕЩЁ ПОДСКАЗКА (${lv}/3)` : 'ПОВТОРИТЬ ПОДСКАЗКУ (3/3)';
  }
  function hint() {
    const clue = current.clue, hints = current.v.hints;
    let lv = st.hintLevel[clue.id] || 0;
    if (lv < hints.length) { lv++; st.hintLevel[clue.id] = lv; st.hintsUsed++; }
    st.helped[clue.id] = true;
    sfx('hint');
    if (window.Omake && !settings.calm) Omake.sticker(document.body, lv);
    tip(hints[lv - 1], `ПОДСКАЗКА ${lv}/3`);
    hintLabel(); hud(); saveRun();
  }
  function closeModal() {
    $('modal').hidden = true; $('modal').classList.remove('lore-open');
    document.body.classList.remove('modal-open');
    if (current) { current.cleanup.forEach(f => f()); current.cleanup = []; }
    tipHide();
    if (mode === 'scene' && sceneDone(st.inScene) && !st.announced[st.inScene]) sceneComplete();
  }

  /* ================= ФИНАЛ ================= */
  const score = () => Score.compute(C, st, diff);
  function finish() {
    if (st.finished) return;
    st.finished = true;
    tipHide();
    music('end');
    const play = () => playStory(C.finale, () => wipe(result), C.finaleCta);
    if (window.Fig3D && C.finale.some(p => p.live === 's3Office')) Promise.race([Fig3D.need('split'), new Promise(r => setTimeout(r, 15000))]).then(play); else play();
  }
  function result() {
    mode = 'result';
    show('result'); document.body.classList.remove('in-case'); goal();
    const sc = score(), pts = sc.total, h = sc.hints;
    $('resRank').textContent = sc.rank;
    $('resDetail').textContent = `СЛОЖНОСТЬ: ${DIFFS[sc.easiest].name}${Object.keys(st.diffs).length > 1 ? ' (менялась)' : ''} · ПОДСКАЗОК: ${h} · НЕВЕРНЫХ ОТВЕТОВ: ${sc.wrongs}`;
    $('resQuote').textContent = (C.result || {})[sc.tier] || '«Дело закрыто. Иди спать, Сан».';
    $('resFace').innerHTML = face('spectre');
    if (window.Live) Live.face($('resFace').querySelector('svg'), 'spectre');
    if (window.Omake) Omake.result($('resFace').parentNode, sc.tier);
    // разбор очков: из чего сложился итог
    const br = $('resBreak');
    br.innerHTML = sc.parts.map(p => `<div class="rb-row"><span class="rb-l">${p.label}</span><i class="rb-bar"><b style="width:${Math.round(p.pts / p.max * 100)}%"></b></i><span class="rb-n">${Math.round(p.pts * 10) / 10 % 1 === 0 ? Math.round(p.pts) : (Math.round(p.pts * 10) / 10)} / ${p.max}</span><small>${esc(p.note)}</small></div>`).join('')
      + `<details class="rb-more"><summary>Улики по одной</summary><table>${sc.rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.hints ? 'подсказок ' + r.hints : '—'}</td><td>${r.wrongs ? 'ошибок ' + r.wrongs : '—'}</td><td>${(Math.round(r.pts * 10) / 10).toString().replace('.', ',')} / ${(Math.round(r.max * 10) / 10).toString().replace('.', ',')}</td></tr>`).join('')}</table></details>`
      + `<p class="rb-rule">Как считаем: подсказка снимает 20 % веса улики (не больше 60 %); две первые ошибки на улике бесплатны, дальше −5 %; время в быстрых решениях очки не снимает. Находки и выводы на доске добавляют до 25 очков.</p>`;
    // вопросы, которые дело оставило открытыми намеренно
    const open = window.Board ? Board.threads(C, st, true) : [];
    if (open.length) br.innerHTML += `<div class="res-threads"><h3>ОСТАЛОСЬ ОТКРЫТЫМ</h3>${open.map(t => `<div class="thread"><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div>`).join('')}</div>`;
    let n = 0;
    const t = setInterval(() => { n = Math.min(pts, n + 3); $('resNum').textContent = n; if (n >= pts) clearInterval(t); }, 30);
    const best = store.get('best_' + C.id), easiest = sc.easiest;
    // старый рекорд (шкала 25/50/75/100) заменяется первым результатом новой шкалы
    if (!best || !best.v || pts > best.pts || (pts === best.pts && DIFF_RANK[easiest] > DIFF_RANK[best.diff])) store.set('best_' + C.id, { pts, diff: easiest, v: 2 });
    store.del('run_' + C.id);
    if (window.Saves) Saves.logRun({ id: C.id, title: C.title, label: 'Дело №' + C.no, diff: easiest, pts, hints: h, total: sc.totalN, rank: sc.rank, wrongs: sc.wrongs, v: 2 });
  }

  /* ================= ЗАПУСК ДЕЛА ================= */
  /* Модели людей (js/models.js, ~6 МБ) качаются отдельно, в простое после первого экрана. Если игрок успел нажать «начать»
     раньше — коротко ждём с надписью; не больше 20 секунд, потом играем с плоским рисованием. Без WebGL2 ждать нечего. */
  function whenModels(cb) {
    const F = window.Fig3D;
    if (!F || F.settled) { cb(); return; }
    const ld = $('loading'); ld.hidden = false;
    Promise.race([F.load(), new Promise(r => setTimeout(r, 20000))]).then(() => { ld.hidden = true; cb(); });
  }
  function startCase(cs, fresh) {
    whenModels(() => startCaseNow(cs, fresh));
    // модели Сплита нужны только в финале дела №3: тянем их заранее, в фоне
    if (window.Fig3D && (cs.finale || []).some(p => p.live === 's3Office')) Fig3D.need('split');
  }
  function startCaseNow(cs, fresh) {
    C = cs;
    TOTAL = ALL_COUNT();
    const saved = !fresh && store.get('run_' + C.id);
    // поля новой системы очков и доски читаются из старых записей как пустые: сохранения прежних версий открываются без потерь
    const blank = () => ({ solved: {}, helped: {}, hintLevel: {}, hintsUsed: 0, announced: {}, diffs: {}, talked: {}, intro: {}, lore: {}, wrongs: {}, ded: {}, dedHint: {}, dedMiss: 0, topics: {}, visited: {}, nbSeen: 0, x: C.street.start });
    st = saved ? Object.assign(blank(), saved) : blank();
    st.finished = false; st.leaving = false;
    if (window.Transit) Transit.close();
    if (saved && saved.diff) diff = saved.diff;
    st.diffs[diff] = true;
    $('hudNo').textContent = 'ДЕЛО №' + C.no;
    $('hudName').textContent = C.title;
    document.body.classList.add('in-case');
    renderNotes();
    if (saved) { if (saved.inScene != null) loadScene(saved.inScene); else goStreet(st.x); return; }
    store.set('run_' + C.id, st);
    mode = 'story'; show('street'); music('title'); goal();
    // дела №2 и №3 открываются коротким «ранее»: кто мы, что было и что осталось открытым
    const pages = (C.recap || []).concat(C.briefing);
    playStory(pages, () => goStreet(C.street.start, 1), 'НА УЛИЦУ →');
  }
  function toTitle() {
    if (window.Walk) Walk.stop();
    saveRun();
    $('modal').hidden = true; document.body.classList.remove('modal-open', 'in-case', 'talking');
    $('dlg').hidden = true; dlg = null; $('story').hidden = true; $('story').classList.remove('omake'); if (window.Cine) Cine.stop(); $('storyArt').innerHTML = ''; tipHide(); toggleNotes(false);
    if (window.Transit) Transit.close();
    mode = 'title'; renderMenu(); show('title'); music('title');
  }

  /* ---------- титульный экран ---------- */
  function renderMenu() {
    const box = $('caseList'); box.innerHTML = '';
    CASES.forEach(cs => {
      const best = store.get('best_' + cs.id), run = store.get('run_' + cs.id);
      const done = run ? Object.keys(run.solved || {}).length : 0, all = cs.scenes.reduce((n, sc) => n + sc.clues.length, 0);
      const b = el('div', 'case-card', `<span class="cc-no">ДЕЛО №${cs.no}</span><b>${cs.title}</b><i>${cs.teaser}</i>${best ? `<em>Закрыто · лучший счёт ${best.pts} · ${(DIFFS[best.diff] || DIFFS.medium).name}</em>` : ''}${run ? `<em class="cc-run">Не закончено: улик ${done} из ${all}</em>` : ''}`);
      const row = el('div', 'cc-btns');
      if (cs.recap && cs.recap.length) row.append(btn('btn ghost small cc-recap', 'ЧТО БЫЛО РАНЬШЕ', () => { sfx('click'); mode = 'story'; playStory(cs.recap, () => { mode = 'title'; $('story').hidden = true; }, 'НАЗАД В МЕНЮ'); }));
      if (run) row.append(btn('btn red', 'ПРОДОЛЖИТЬ', () => { sfx('click'); wipe(() => startCase(cs)); }), btn('btn ghost', 'ЗАНОВО', () => askDiff(cs, true)));
      else row.append(btn('btn red', best ? 'СЫГРАТЬ ЕЩЁ РАЗ' : 'НАЧАТЬ ДЕЛО', () => askDiff(cs, true)));
      b.appendChild(row); box.appendChild(b);
    });
    box.appendChild(el('div', 'case-card soon', `<span class="cc-no">ДЕЛО №${CASES.length + 1}</span><b>Скоро</b><i>${CASES.length > 2 ? 'Одна доля колеса уже закрашена лиловым. Остальные шесть ждут очереди.' : CASES.length > 1 ? 'Глава I только начинается. Кто-то смотрит на город с крыш.' : 'На полке ещё одиннадцать запертых шкатулок.'}</i>`));
  }
  function askDiff(cs, fresh) {
    sfx('click');
    const p = $('diffPanel'), list = $('diffList'); list.innerHTML = '';
    Object.entries(DIFFS).forEach(([k, d]) => {
      const b = el('button', 'diff-b' + (k === diff ? ' cur' : ''), `<b>${d.name}</b><i>${d.note}</i>`); b.type = 'button';
      b.onclick = () => { diff = k; p.hidden = true; sfx('ok'); if (fresh) store.del('run_' + cs.id); wipe(() => startCase(cs, fresh)); };
      list.appendChild(b);
    });
    $('diffCase').textContent = 'ДЕЛО №' + cs.no + ' · ' + cs.title;
    p.hidden = false;
  }

  /* ---------- архив игр ---------- */
  const fmtDate = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  function saveStats(sv) {
    const best = id => { try { return JSON.parse(sv.data[PREFIX + 'best_' + id] || 'null'); } catch (_) { return null; } };
    return { done: CASES.filter(cs => best(cs.id)).length, pts: CASES.reduce((n, cs) => n + ((best(cs.id) || {}).pts || 0), 0), runs: (sv.runs || []).length };
  }
  function initSaves() {
    if (!window.Saves || !Saves.ok) { $('newGameBtn').hidden = true; $('savesBtn').hidden = true; $('gameName').textContent = 'без сохранений'; return; }
    const cur = Saves.active();
    $('gameName').textContent = cur.name;
    const reload = () => { sfx('ok'); wipe(() => location.reload()); };
    $('newGameBtn').onclick = () => {
      sfx('click'); Saves.sync();
      const s0 = saveStats(Saves.active());
      $('ngText').textContent = `Текущая игра «${cur.name}» останется в архиве со всем прогрессом (закрыто дел: ${s0.done}), к ней можно вернуться. Новая игра начнётся с чистого листа.`;
      $('ngName').value = 'Игра ' + (Saves.list().length + 1);
      $('newGame').hidden = false;
      if (window.innerWidth > 900) $('ngName').select();
    };
    $('ngName').onkeydown = e => { if (e.key === 'Enter') $('ngYes').click(); };
    $('ngYes').onclick = () => { Saves.newGame($('ngName').value); reload(); };
    $('ngNo').onclick = () => { sfx('click'); $('newGame').hidden = true; };
    $('savesBtn').onclick = () => { sfx('click'); renderSaves(); $('savesPanel').hidden = false; };
    $('savesBack').onclick = () => { sfx('click'); $('savesPanel').hidden = true; };
    function renderSaves() {
      const box = $('savesList'); box.innerHTML = '';
      Saves.list().forEach(sv => {
        const s1 = saveStats(sv);
        const card = el('div', 'save-card' + (sv.active ? ' cur' : ''));
        card.innerHTML = `<div class="sv-head"><b class="sv-name">${esc(sv.name)}</b>${sv.active ? '<span class="sv-tag">ТЕКУЩАЯ</span>' : ''}</div>
          <p class="sv-meta">Начата ${fmtDate(sv.created)} · последняя запись ${fmtDate(sv.updated)}</p>
          <div class="sv-stats"><span>Дел закрыто <b>${s1.done}/${CASES.length}</b></span><span>Очки <b>${s1.pts}</b></span><span>Записей в журнале <b>${s1.runs}</b></span></div>`;
        const runs = (sv.runs || []).slice().reverse();
        if (runs.length) {
          const det = el('details', 'sv-runs');
          det.innerHTML = `<summary>Журнал дел (${runs.length})</summary><table><tr><th>Дата</th><th>Дело</th><th>Сложность</th><th>Очки</th><th>Подсказки</th></tr>${runs.map(r => `<tr><td>${fmtDate(r.date)}</td><td>${esc(r.label)} · ${esc(r.title)}</td><td>${(DIFFS[r.diff] || {}).name || '—'}</td><td>${r.pts}</td><td>${r.hints}${r.total ? ' из ' + r.total : ''}</td></tr>`).join('')}</table>`;
          card.appendChild(det);
        } else card.appendChild(el('p', 'sv-meta', 'Пока ни одного закрытого дела.'));
        const row = el('div', 'sv-btns');
        if (!sv.active) row.appendChild(btn('btn', 'ИГРАТЬ', () => { if (Saves.switchTo(sv.id)) reload(); }));
        row.appendChild(btn('btn ghost', 'ПЕРЕИМЕНОВАТЬ', () => {
          const head = card.querySelector('.sv-head'), inp = el('input', 'sv-rename'); inp.type = 'text'; inp.maxLength = 40; inp.value = sv.name;
          const saveName = () => { if (Saves.rename(sv.id, inp.value) && sv.active) $('gameName').textContent = inp.value.trim(); renderSaves(); };
          inp.onkeydown = x => { if (x.key === 'Enter') saveName(); if (x.key === 'Escape') renderSaves(); };
          inp.onblur = saveName;
          head.replaceChildren(inp); inp.focus(); inp.select();
        }));
        if (!sv.active) {
          const del = btn('btn ghost sv-del', 'УДАЛИТЬ', () => {
            if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = 'ТОЧНО УДАЛИТЬ?'; sfx('wrong'); return; }
            Saves.remove(sv.id); sfx('scrape'); renderSaves();
          });
          row.appendChild(del);
        }
        card.appendChild(row); box.appendChild(card);
      });
    }
  }

  /* ---------- настройки ---------- */
  function initSettings() {
    const box = $('setBody');
    const slider = (key, name, min, max, unit) => {
      const row = el('label', 'slider', `<span>${name}</span><input type="range" min="${min}" max="${max}" step="1" value="${settings[key]}"><b>${settings[key]}${unit}</b>`);
      const inp = row.querySelector('input');
      inp.oninput = () => { settings[key] = +inp.value; row.querySelector('b').textContent = inp.value + unit; applySettings(); };
      return row;
    };
    const seg = (name, opts, get, set, id) => {
      const row = el('div', 'seg-row', `<span>${name}</span><div class="seg"></div>`);
      if (id) row.id = id;
      const s = row.querySelector('.seg');
      opts.forEach(([v, label]) => {
        const b = btn('seg-b', label, () => { set(v); s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === String(get())))); });
        b.dataset.v = v; b.setAttribute('aria-pressed', String(String(get()) === String(v)));
        s.appendChild(b);
      });
      return row;
    };
    box.append(
      el('h4', 'set-h', 'ЗВУК'), slider('music', 'МУЗЫКА', 0, 100, '%'), slider('sfx', 'ЗВУКИ', 0, 100, '%'),
      el('h4', 'set-h', 'ИЗОБРАЖЕНИЕ'), slider('bright', 'ЯРКОСТЬ', 50, 160, '%'), slider('contrast', 'КОНТРАСТ', 60, 150, '%'),
      seg('ДОЖДЬ', [[true, 'ВКЛ'], [false, 'ВЫКЛ']], () => settings.rain, v => { settings.rain = v; applySettings(); }),
      seg('СПОКОЙНЫЙ РЕЖИМ', [[false, 'ВЫКЛ'], [true, 'ВКЛ']], () => settings.calm, v => { settings.calm = v; applySettings(); }),
      el('h4', 'set-h', 'ТЕКСТ'),
      seg('СКОРОСТЬ ТЕКСТА', [['slow', 'МЕДЛ.'], ['normal', 'ОБЫЧН.'], ['fast', 'БЫСТР.'], ['instant', 'СРАЗУ']], () => settings.text, v => { settings.text = v; applySettings(); }),
      seg('КРУПНЫЙ ТЕКСТ', [[false, 'ВЫКЛ'], [true, 'ВКЛ']], () => settings.big, v => { settings.big = v; applySettings(); }),
      el('h4', 'set-h', 'БЫСТРЫЕ РЕШЕНИЯ'),
      seg('ВРЕМЯ НА ШАГ', [['relaxed', '+80 %'], ['normal', 'ОБЫЧНОЕ'], ['quick', '−20 %']], () => settings.qte || 'normal', v => { settings.qte = v; applySettings(); }),
      el('h4', 'set-h in-case-only', 'ДЕЛО'),
      seg('СЛОЖНОСТЬ', Object.entries(DIFFS).map(([k, d]) => [k, d.name]), () => diff, v => { diff = v; if (st) { st.diffs[v] = true; hud(); saveRun(); } }, 'setDiff')
    );
    const acts = el('div', 'set-acts in-case-only');
    acts.append(
      btn('btn ghost', 'НАЧАТЬ ДЕЛО ЗАНОВО', () => { if (window.confirm('Начать дело заново? Найденные улики пропадут.')) { closeSettings(); toTitle(); store.del('run_' + C.id); askDiff(C, true); } }),
      btn('btn ghost', 'В ГЛАВНОЕ МЕНЮ', () => { closeSettings(); toTitle(); })
    );
    box.appendChild(acts);
    box.appendChild(el('p', 'note', 'Прогресс дела сохраняется сам. В спокойном режиме выключаются тряска, мигание и дождь. Сложность можно менять на ходу: в итоге засчитается самая лёгкая из выбранных.'));
    document.querySelectorAll('.set-open').forEach(b => b.onclick = e => { e.stopPropagation(); openSettings(); });
    $('setClose').onclick = closeSettings;
    $('settings').addEventListener('click', e => { if (e.target === $('settings')) closeSettings(); });
  }
  function openSettings() {
    document.querySelectorAll('#setDiff .seg-b').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === diff)));
    $('settings').hidden = false; sfx('click');
    if (window.Walk) Walk.pause(true);
  }
  function closeSettings() { $('settings').hidden = true; if (streetFree()) Walk.pause(false); }

  /* ---------- общий ввод ---------- */
  function init() {
    applySettings(); initSettings(); initSaves(); renderMenu();
    const titleArt = () => { $('titleArt').innerHTML = Art.page({ bg: 'city', left: 'spectre', right: 'san', rightMood: 'annoyed', layout: 'title' }); if (window.Live) Live.page($('titleArt'), {}, null); };
    titleArt();
    if (window.Fig3D && !Fig3D.settled) {
      Fig3D.onReady(ok => { if (ok && mode === 'title') titleArt(); });
      const idle = window.requestIdleCallback || (f => setTimeout(f, 600));
      idle(() => Fig3D.load(), { timeout: 2500 });
    }
    const unlock = () => { if (window.Sound) { Sound.unlock(); applySettings(); } };
    document.addEventListener('pointerdown', unlock, { capture: true });
    document.addEventListener('keydown', unlock, { capture: true });
    music('title');
    $('dlg').onclick = dlgNext;
    document.addEventListener('keydown', e => {
      if (!$('settings').hidden) { if (e.key === 'Escape') closeSettings(); return; }
      if (dlg && (e.key === 'Enter' || e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'ArrowUp' || e.key === 'у' || e.key === 'Escape')) { e.preventDefault(); e.stopImmediatePropagation(); dlgNext(); return; }
      if (!$('modal').hidden && e.key === 'Escape') { closeModal(); return; }
      if (!$('notebook').hidden && e.key === 'Escape') { toggleNotes(false); return; }
      if (mode === 'scene' && e.key === 'Escape' && $('modal').hidden && !dlg) leaveScene();
    }, true);
    $('mCheck').onclick = check; $('mHint').onclick = hint; $('mClose').onclick = closeModal;
    $('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
    $('tipClose').onclick = tipHide;
    $('notesBtn').onclick = () => toggleNotes(); $('notesClose').onclick = () => toggleNotes(false);
    $('backBtn').onclick = leaveScene;
    $('menuBtn').onclick = () => { sfx('click'); toTitle(); };
    $('resBack').onclick = () => { sfx('click'); wipe(toTitle); };
    $('promptBtn').onclick = () => Walk.act();
    const pad = (id, dir) => { const b = $(id); const on = e => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); Walk.hold(dir, true); }; const off = () => Walk.hold(dir, false); b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, off)); b.oncontextmenu = e => e.preventDefault(); };
    pad('padL', -1); pad('padR', 1);
    $('padAct').onclick = () => Walk.act();
    $('diffClose').onclick = () => { $('diffPanel').hidden = true; };
    window.addEventListener('pagehide', saveRun);
    // поворот телефона: перестроить окно улицы
    let rz = 0;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
      if (mode !== 'street' || dlg) return;
      const narrow = window.innerWidth < 640 && window.innerHeight > window.innerWidth;
      if (narrow !== $('walkCv').parentNode.classList.contains('narrow')) { st.x = Walk.x; Walk.stop(); goStreet(st.x, Walk.dir); }
    }, 250); });
    show('title');
  }

  window.addEventListener('DOMContentLoaded', init);
  // для автотестов
  window.__game = { get st() { return st; }, get diff() { return diff; }, get C() { return C; }, get mode() { return mode; }, openClue: id => { for (const sc of C.scenes) { const c = sc.clues.find(x => x.id === id); if (c) return openClue(c); } }, solveCurrent: () => solve(), enterScene: i => loadScene(i), goStreet: x => goStreet(x) };
})();
