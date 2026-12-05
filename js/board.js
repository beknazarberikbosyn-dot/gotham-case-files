/* Блокнот Сана и доска расследования.
   Вкладки: ЗАПИСИ (улики по категориям), ДОСКА (связать две записи), ВЫВОДЫ (что уже понято и что это открыло),
   НИТИ (вопросы, которые дело оставило открытыми намеренно).
   Данные доски лежат в CASEn.board (js/boards.js): карточки-свидетельства, версии Сана, связи-выводы, дополнительные места, нити.
   Связь — это пара карточек. Верная пара даёт вывод; вывод — тоже карточка и может связываться дальше (цепочки).
   Вывод что-то открывает на самом деле: новый вопрос у человека на улице, место на улице, необязательный вопрос на допросе,
   карточку с новыми сведениями. Неверная связь ничего не ломает: доска объясняет, почему не сошлось.
   Состояние в записи дела: st.ded (сделанные выводы), st.dedHint (выводы с подсказкой доски), st.dedMiss (промахи), st.topics (услышанные вопросы). */
(function () {
  const CATS = { people: 'ЛЮДИ', thing: 'ВЕЩИ', doc: 'БУМАГИ', trace: 'СЛЕДЫ', detail: 'ДЕТАЛИ', theory: 'ВЕРСИИ', ded: 'ВЫВОДЫ' };
  const TYPE_CAT = { interrogate: 'people', uv: 'trace', rub: 'doc', lens: 'doc', order: 'doc', subst: 'doc', sort: 'doc', spot: 'thing', multi: 'thing', choice: 'thing', input: 'thing', qte: 'trace', capture: 'trace', hako: 'thing', route: 'doc', switches: 'thing' };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const B = {};
  let tab = 'notes', chip = 'all', sel = [], note = '', noteKind = '';

  const data = C => C.board || { cards: [], deductions: [], extras: [], threads: [], lore: {} };
  const placeOf = sc => (sc.loc.split(' · ').slice(1).join(' · ') || sc.loc);

  /* ---------- карточки, которые сейчас лежат на доске ---------- */
  function open(C, st, w) {
    if (!w) return true;
    if (w.clue && !st.solved[w.clue]) return false;
    if (w.ded && !(st.ded || {})[w.ded]) return false;
    if (w.scene != null && !C.scenes[w.scene].clues.every(c => st.solved[c.id])) return false;
    if (w.intro != null && !(st.intro || {})[w.intro]) return false;
    if (w.talk && !st.talked[w.talk]) return false;
    if (w.lore && !(st.lore || {})[w.lore]) return false;
    return true;
  }
  B.cards = function (C, st) {
    const D = data(C), out = [];
    C.scenes.forEach(sc => {
      sc.clues.forEach(c => {
        if (!st.solved[c.id]) return;
        out.push({ id: c.id, kind: 'clue', name: c.name, text: c.done, cat: (D.cat || {})[c.id] || TYPE_CAT[c.type] || 'thing', place: placeOf(sc), helped: !!st.helped[c.id] });
      });
      (sc.lore || []).forEach(l => {
        if (!(st.lore || {})[l.id]) return;
        out.push({ id: 'lore:' + l.id, kind: 'lore', name: l.name, text: (D.lore || {})[l.id] || '', cat: 'detail', place: placeOf(sc) });
      });
    });
    // уличные детали попадают на доску только если дело их выбрало (D.streetLore): остальные — шутки и настроение
    const who = w => ({ san: 'Сан', spectre: 'Спектр' }[w] || (C.names && C.names[w]) || w);
    ((C.street && C.street.lore) || []).forEach(l => {
      if (!(st.lore || {})['s:' + l.id] || (D.streetLore || []).indexOf(l.id) < 0) return;
      const t = (l.say || []).map(x => x[0] === 'narr' ? x[1] : who(x[0]) + ': «' + x[1] + '»').join(' ');
      out.push({ id: 'lore:s:' + l.id, kind: 'lore', name: l.label, text: t, cat: 'detail', place: 'Улица' });
    });
    (D.extras || []).forEach(x => {
      if (x.card && (st.visited || {})[x.id]) out.push({ id: 'x:' + x.id, kind: 'card', name: x.card.name, text: x.card.text, cat: x.card.cat || 'detail', place: 'Улица' });
    });
    (D.cards || []).forEach(cd => { if (open(C, st, cd.when)) out.push({ id: cd.id, kind: cd.cat === 'theory' ? 'theory' : 'card', name: cd.name, text: cd.text, cat: cd.cat || 'detail', place: cd.place || (cd.cat === 'theory' ? 'Версия Сана' : 'Показания') }); });
    (D.deductions || []).forEach(d => {
      if (!(st.ded || {})[d.id]) return;
      out.push({ id: 'ded:' + d.id, kind: 'ded', name: d.title, text: d.text, cat: 'ded', place: d.kind === 'contradiction' ? 'Противоречие' : 'Вывод' });
      if (d.unlock && d.unlock.info) out.push({ id: 'info:' + d.id, kind: 'card', name: d.unlock.info.title, text: d.unlock.info.text, cat: 'detail', place: 'Новые сведения' });
    });
    return out;
  };
  B.count = (C, st) => B.cards(C, st).length;

  /* ---------- связи ---------- */
  const samePair = (d, a, b) => (d.a === a && d.b === b) || (d.a === b && d.b === a);
  function involved(C, st, id) { return (data(C).deductions || []).some(d => !(st.ded || {})[d.id] && (d.a === id || d.b === id)); }
  function makeable(C, st) {
    const have = new Set(B.cards(C, st).map(c => c.id));
    return (data(C).deductions || []).filter(d => !(st.ded || {})[d.id] && have.has(d.a) && have.has(d.b));
  }
  B.available = (C, st) => makeable(C, st).length;
  B.total = C => (data(C).deductions || []).length;

  function link(ctx, kind) {
    const { C, st } = ctx;
    if (sel.length < 2) { note = 'Выбери две записи на доске.'; noteKind = ''; return render(ctx); }
    const [a, b] = sel, D = data(C).deductions || [];
    const d = D.find(x => samePair(x, a, b));
    st.ded = st.ded || {};
    if (d && st.ded[d.id]) { note = 'Эта связь уже на доске. Выводы лежат на вкладке «ВЫВОДЫ».'; noteKind = ''; }
    else if (d) {
      if ((d.kind || 'link') !== kind) {
        note = d.wrongKind || (kind === 'link' ? 'Эти записи не складываются в одно, а спорят друг с другом. Попробуй «ПРОТИВОРЕЧИЕ».' : 'Они не спорят — они дополняют друг друга. Попробуй «СВЯЗАТЬ».');
        noteKind = 'near';
      } else {
        st.ded[d.id] = true; sel = []; note = ''; noteKind = '';
        ctx.save();
        render(ctx);
        ctx.onDeduce(d);
        return;
      }
    } else {
      st.dedMiss = (st.dedMiss || 0) + 1; ctx.save();
      const ia = involved(C, st, a), ib = involved(C, st, b);
      note = ia && ib ? 'Обе записи важны, но не друг для друга. Подумай, с чем каждая из них сходится на самом деле.'
        : ia || ib ? 'Одна из этих записей — ключевая, но эта пара ничего не даёт. Поищи ей другого соседа.'
        : 'Между ними нет связи: эти записи говорят о разном.';
      noteKind = 'miss';
      if (window.Sound) Sound.sfx('wrong');
    }
    render(ctx);
  }
  function nudge(ctx) {
    const { C, st } = ctx, list = makeable(C, st);
    if (!list.length) { note = 'Пока связывать нечего: собери ещё улик или загляни в «ВЫВОДЫ» — возможно, всё уже понято.'; noteKind = ''; return render(ctx); }
    const d = list[0];
    st.dedHint = st.dedHint || {}; st.dedHint[d.id] = true; ctx.save();
    const cards = B.cards(C, st), name = id => (cards.find(c => c.id === id) || {}).name || id;
    note = (d.nudge || 'Присмотрись к этим двум записям.') + ' (' + name(d.a) + ' · ' + name(d.b) + ')'; noteKind = 'hint';
    sel = [d.a, d.b]; render(ctx);
  }

  /* что открыл вывод — одной строкой для вкладки «ВЫВОДЫ» */
  function gains(C, d) {
    const u = d.unlock || [], o = [];
    if (u.topic) { const n = (C.names && C.names[u.topic.npc]) || u.topic.npc; o.push('новый вопрос: ' + n); }
    if (u.extra) { const x = (data(C).extras || []).find(e => e.id === u.extra); o.push('новое место на улице' + (x ? ': ' + x.label : '')); }
    if (u.round) o.push('необязательный вопрос на допросе');
    if (u.info) o.push('новые сведения: ' + u.info.title);
    return o;
  }
  B.gains = gains;

  /* ---------- вкладки ---------- */
  function tabNotes(ctx, box) {
    const { C, st } = ctx, cards = B.cards(C, st);
    const have = Object.keys(CATS).filter(k => cards.some(c => c.cat === k));
    const bar = el('div', 'nb-chips');
    [['all', 'ВСЕ']].concat(have.map(k => [k, CATS[k]])).forEach(([k, n]) => {
      const b = el('button', 'nb-chip' + (chip === k ? ' on' : ''), n); b.type = 'button'; b.setAttribute('aria-pressed', String(chip === k));
      b.onclick = () => { chip = k; render(ctx); }; bar.appendChild(b);
    });
    if (!cards.length) { box.appendChild(el('p', 'dim', 'Пока пусто. Найденные улики Сан записывает сюда — их можно предъявлять на допросе и связывать на доске.')); return; }
    box.appendChild(bar);
    const ol = el('ol', 'nb-list');
    let place = '';
    cards.filter(c => chip === 'all' || c.cat === chip).sort((x, y) => (x.place > y.place) - (x.place < y.place) || 0).forEach(c => {
      if (c.place !== place) { place = c.place; ol.appendChild(el('li', 'place', esc(place))); }
      const li = el('li', 'k-' + c.kind + (c.helped ? ' helped' : ''));
      li.innerHTML = `<b>${esc(c.name)}<em class="nb-cat">${CATS[c.cat] || ''}</em></b>`;
      if (c.text) li.appendChild(document.createTextNode(c.text));
      ol.appendChild(li);
    });
    box.appendChild(ol);
  }

  function tabBoard(ctx, box) {
    const { C, st } = ctx, cards = B.cards(C, st), D = data(C);
    if (!(D.deductions || []).length) { box.appendChild(el('p', 'dim', 'В этом деле доска пустая: всё понятно по уликам.')); return; }
    if (cards.length < 2) { box.appendChild(el('p', 'dim', 'На доске пока меньше двух записей. Собери улики — потом соединяй их красной нитью.')); return; }
    const hintLine = el('p', 'bd-help', 'Выбери две записи. «СВЯЗАТЬ» — если они вместе дают вывод. «ПРОТИВОРЕЧИЕ» — если одна опровергает другую. Ошибка ничего не ломает: доска объяснит.');
    box.appendChild(hintLine);
    const wrap = el('div', 'bd-wrap');
    const grid = el('div', 'bd-cards');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'bd-lines'); svg.setAttribute('aria-hidden', 'true');
    wrap.append(svg, grid);
    cards.forEach(c => {
      const b = el('button', 'bd-card c-' + c.cat + (sel.indexOf(c.id) >= 0 ? ' sel' : '') + (involved(C, st, c.id) ? ' live' : ''));
      b.type = 'button'; b.dataset.id = c.id; b.setAttribute('aria-pressed', String(sel.indexOf(c.id) >= 0));
      b.innerHTML = `<i>${CATS[c.cat] || ''}</i><b>${esc(c.name)}</b>`;
      b.title = c.text || c.name;
      b.onclick = () => {
        const i = sel.indexOf(c.id);
        if (i >= 0) sel.splice(i, 1); else { if (sel.length >= 2) sel.shift(); sel.push(c.id); }
        note = ''; noteKind = ''; render(ctx);
      };
      grid.appendChild(b);
    });
    box.appendChild(wrap);
    // выбранные карточки читаются целиком под доской
    const read = el('div', 'bd-read');
    if (sel.length) sel.forEach(id => { const c = cards.find(x => x.id === id); if (c) read.appendChild(el('p', '', `<b>${esc(c.name)}</b> ${esc(c.text || '')}`)); });
    else read.appendChild(el('p', 'dim', 'Нажми на карточку, чтобы прочитать её целиком.'));
    box.appendChild(read);
    const row = el('div', 'bd-row');
    const mk = (cls, text, fn, dis) => { const b = el('button', 'btn small ' + cls, text); b.type = 'button'; b.onclick = fn; if (dis) b.disabled = true; return b; };
    row.append(mk('red', 'СВЯЗАТЬ', () => link(ctx, 'link'), sel.length < 2), mk('', 'ПРОТИВОРЕЧИЕ', () => link(ctx, 'contradiction'), sel.length < 2), mk('ghost', 'СБРОС', () => { sel = []; note = ''; render(ctx); }, !sel.length), mk('ghost', 'ПОДСКАЗКА ДОСКИ', () => nudge(ctx)));
    box.appendChild(row);
    if (note) box.appendChild(el('p', 'bd-note ' + noteKind, esc(note)));
    box.appendChild(el('p', 'bd-count', `Выводов: ${Object.keys(st.ded || {}).length} из ${D.deductions.length}`));
    // красные нити для сделанных выводов
    requestAnimationFrame(() => drawLines(ctx, wrap, svg, grid));
  }

  function drawLines(ctx, wrap, svg, grid) {
    if (!wrap.isConnected) return;
    const { C, st } = ctx, W = wrap.getBoundingClientRect();
    svg.setAttribute('width', W.width); svg.setAttribute('height', W.height); svg.setAttribute('viewBox', `0 0 ${W.width} ${W.height}`);
    const at = id => { const n = grid.querySelector(`[data-id="${CSS.escape(id)}"]`); if (!n) return null; const r = n.getBoundingClientRect(); return [r.left - W.left + r.width / 2, r.top - W.top + r.height / 2]; };
    let h = '';
    (data(C).deductions || []).forEach(d => {
      if (!(st.ded || {})[d.id]) return;
      const p = at(d.a), q = at(d.b), r = at('ded:' + d.id);
      if (!p || !q || !r) return;
      const col = d.kind === 'contradiction' ? '#2f6fa8' : '#c8302a', dash = d.kind === 'contradiction' ? ' stroke-dasharray="6 5"' : '';
      h += `<path d="M${p[0]} ${p[1]} L${r[0]} ${r[1]} L${q[0]} ${q[1]}" fill="none" stroke="${col}" stroke-width="2.6" opacity=".9"${dash}/>`;
      [p, q].forEach(z => { h += `<circle cx="${z[0]}" cy="${z[1]}" r="4" fill="${col}"/>`; });
    });
    svg.innerHTML = h;
  }

  function tabDeds(ctx, box) {
    const { C, st } = ctx, D = data(C).deductions || [];
    const made = D.filter(d => (st.ded || {})[d.id]);
    if (!D.length) { box.appendChild(el('p', 'dim', 'Здесь будут выводы, которые ты сделаешь на доске.')); return; }
    box.appendChild(el('p', 'bd-count', `Понято: ${made.length} из ${D.length}. Остальное ещё не сошлось: ищи, что с чем связано.`));
    if (!made.length) box.appendChild(el('p', 'dim', 'Пока ни одной связи. Загляни на вкладку «ДОСКА».'));
    made.forEach(d => {
      const c = el('div', 'ded k-' + (d.kind || 'link'));
      c.innerHTML = `<b>${d.kind === 'contradiction' ? 'ПРОТИВОРЕЧИЕ · ' : 'ВЫВОД · '}${esc(d.title)}${(st.dedHint || {})[d.id] ? '<em class="nb-cat">с подсказкой доски</em>' : '<em class="nb-cat ok">сам</em>'}</b><p>${esc(d.text)}</p>`;
      const g = gains(C, d);
      if (g.length) c.appendChild(el('p', 'ded-gain', 'Открылось: ' + esc(g.join(' · '))));
      box.appendChild(c);
    });
  }

  B.threads = (C, st, onlyFinal) => (data(C).threads || []).filter(t => open(C, st, t.when) && (!onlyFinal || t.final));
  function tabThreads(ctx, box) {
    const { C, st } = ctx, T = B.threads(C, st);
    box.appendChild(el('p', 'bd-help', 'Нити — вопросы, на которые дело не отвечает. Они оставлены открытыми намеренно: к ним вернутся следующие главы.'));
    if (!T.length) { box.appendChild(el('p', 'dim', 'Пока таких нитей нет. Они появятся по ходу дела.')); return; }
    T.forEach(t => box.appendChild(el('div', 'thread', `<b>${esc(t.title)}</b><p>${esc(t.text)}</p>${t.clues ? `<small>${esc(t.clues)}</small>` : ''}`)));
  }

  /* ---------- общий вход ---------- */
  function render(ctx) {
    const root = ctx.root; if (!root) return;
    const { C, st } = ctx, D = data(C);
    const hasBoard = !!((D.deductions || []).length);
    const tabs = [['notes', 'ЗАПИСИ']].concat(hasBoard ? [['board', 'ДОСКА'], ['deds', 'ВЫВОДЫ']] : []).concat((D.threads || []).length ? [['threads', 'НИТИ']] : []);
    if (!tabs.some(t => t[0] === tab)) tab = 'notes';
    root.innerHTML = '';
    const bar = el('div', 'nb-tabs'); bar.setAttribute('role', 'tablist');
    tabs.forEach(([k, n]) => {
      let badge = '';
      if (k === 'board') { const a = B.available(C, st); if (a) badge = `<u>${a}</u>`; }
      if (k === 'deds') badge = `<u>${Object.keys(st.ded || {}).length}</u>`;
      const b = el('button', 'nb-tab' + (tab === k ? ' on' : ''), n + badge); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(tab === k));
      b.onclick = () => { tab = k; note = ''; render(ctx); };
      bar.appendChild(b);
    });
    root.appendChild(bar);
    const pane = el('div', 'nb-pane'); pane.dataset.pane = tab;
    root.appendChild(pane);
    ({ notes: tabNotes, board: tabBoard, deds: tabDeds, threads: tabThreads })[tab](ctx, pane);
    root.dataset.tab = tab;
  }
  B.render = render;
  B.setTab = t => { tab = t; };
  B.reset = () => { tab = 'notes'; chip = 'all'; sel = []; note = ''; };
  window.Board = B;
})();
