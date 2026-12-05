/* Очки дела. Формула открытая, итог на экране разобран по строкам.
   100 очков = 70 за улики + 10 за находки + 15 за выводы на доске + 5 за сложность.
   • Улика: вес 70 / число улик. Каждая подсказка снимает 20 % веса этой улики (потолок снятия — 60 %),
     две первые ошибки на улике бесплатны, дальше −5 % за ошибку (потолок — 20 %). Время в быстрых решениях
     и поимке очки не снимает: там ошибаются руками, а не головой.
   • Находки: детали мест и улицы, необязательные вопросы на допросах, дополнительные места.
   • Выводы: связи на доске. Вывод, к которому понадобилась подсказка доски, засчитывается наполовину.
   • Сложность: лёгкая +0, средняя +2, сложная +5 (берётся самая лёгкая из выбранных за дело).
   Старые сохранения читаются без изменений: чего нет в записи (ошибки, выводы), считается нулём. */
(function () {
  const MAX = { clues: 70, finds: 10, deds: 15, diff: 5 };
  const DIFF_PTS = { easy: 0, medium: 2, hard: 5 };
  const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };
  const FREE_WRONG = 2, HINT_COST = 0.2, HINT_FLOOR = 0.4, WRONG_COST = 0.05, WRONG_CAP = 0.2;
  const RANKS = [
    { min: 92, name: 'ВЕЛИКИЙ ДЕТЕКТИВ', tier: 100 },
    { min: 75, name: 'ДЕТЕКТИВ', tier: 75 },
    { min: 50, name: 'УЧЕНИК', tier: 50 },
    { min: 0, name: 'НОВИЧОК', tier: 25 }
  ];

  const clueList = C => C.scenes.reduce((a, sc) => a.concat(sc.clues.map(c => ({ id: c.id, name: c.name, scene: sc.id }))), []);
  const dedList = C => (C.board && C.board.deductions) || [];

  /* всё необязательное, что можно найти в деле: считает и сам движок для подсказок «осталось найти» */
  function optionalItems(C) {
    const out = [];
    C.scenes.forEach(sc => (sc.lore || []).forEach(l => out.push({ key: l.id, label: l.name })));
    (C.street.lore || []).forEach(l => out.push({ key: 's:' + l.id, label: l.label }));
    ((C.board && C.board.extras) || []).forEach(x => out.push({ key: 'x:' + x.id, label: x.label }));
    C.scenes.forEach(sc => sc.clues.forEach(c => (c.rounds || []).forEach((r, i) => { if (r.optional) out.push({ key: 'opt:' + c.id + ':' + i, label: c.name + ' · вопрос' }); })));
    return out;
  }
  const found = (st, key) => !!((st.lore || {})[key] || (key.indexOf('x:') === 0 && (st.solved || {})[key.slice(2)]));

  function clueValue(st, id) {
    const h = Math.min(3, (st.hintLevel || {})[id] || 0), w = ((st.wrongs || {})[id] || 0);
    const hintK = Math.max(HINT_FLOOR, 1 - HINT_COST * h);
    const wrongK = 1 - Math.min(WRONG_CAP, WRONG_COST * Math.max(0, w - FREE_WRONG));
    return { k: hintK * wrongK, hints: h, wrongs: w };
  }

  function compute(C, st, diff) {
    const clues = clueList(C), per = MAX.clues / clues.length;
    let clueSum = 0, hintsTotal = 0, wrongTotal = 0, clean = 0;
    const rows = clues.map(c => {
      const solved = !!(st.solved || {})[c.id], v = clueValue(st, c.id), pts = solved ? per * v.k : 0;
      clueSum += pts; hintsTotal += v.hints; wrongTotal += v.wrongs; if (solved && !v.hints) clean++;
      return { id: c.id, name: c.name, solved, hints: v.hints, wrongs: v.wrongs, pts, max: per };
    });
    const opt = optionalItems(C), got = opt.filter(o => found(st, o.key)).length;
    const finds = opt.length ? MAX.finds * got / opt.length : MAX.finds;

    const D = dedList(C), req = D.filter(d => !d.opt), optD = D.filter(d => d.opt);
    const made = d => (st.ded || {})[d.id] ? ((st.dedHint || {})[d.id] ? 0.5 : 1) : 0;
    const reqMade = req.reduce((n, d) => n + made(d), 0), optMade = optD.reduce((n, d) => n + made(d), 0);
    const missPenalty = Math.min(3, 0.5 * Math.max(0, (st.dedMiss || 0) - 6));
    const deds = D.length ? Math.max(0, Math.min(MAX.deds, MAX.deds * (reqMade + 0.5 * optMade) / Math.max(1, req.length) - missPenalty)) : MAX.deds;
    const alone = D.filter(d => (st.ded || {})[d.id] && !(st.dedHint || {})[d.id]).length;

    const used = Object.keys(st.diffs || {}), easiest = used.sort((a, b) => DIFF_RANK[a] - DIFF_RANK[b])[0] || diff || 'medium';
    const dpts = DIFF_PTS[easiest] != null ? DIFF_PTS[easiest] : 2;

    const total = Math.max(0, Math.min(100, Math.round(clueSum + finds + deds + dpts)));
    const rank = RANKS.find(r => total >= r.min);
    return {
      total, rank: rank.name, tier: rank.tier, easiest, rows,
      parts: [
        { key: 'clues', label: 'УЛИКИ', pts: clueSum, max: MAX.clues, note: `решено ${rows.filter(r => r.solved).length} из ${rows.length}; без подсказок ${clean}; подсказок ${hintsTotal}; неверных ответов ${wrongTotal}` },
        { key: 'finds', label: 'НАХОДКИ', pts: finds, max: MAX.finds, note: `найдено ${got} из ${opt.length} необязательных деталей и вопросов` },
        { key: 'deds', label: 'ВЫВОДЫ', pts: deds, max: MAX.deds, note: D.length ? `связей на доске ${D.filter(d => (st.ded || {})[d.id]).length} из ${D.length}; самостоятельно ${alone}` : 'на доске пока нечего связывать' },
        { key: 'diff', label: 'СЛОЖНОСТЬ', pts: dpts, max: MAX.diff, note: { easy: 'лёгкая', medium: 'средняя', hard: 'сложная' }[easiest] + (used.length > 1 ? ' (менялась — засчитана самая лёгкая)' : '') }
      ],
      hints: hintsTotal, wrongs: wrongTotal, solvedN: rows.filter(r => r.solved).length, totalN: rows.length
    };
  }

  /* оценка «на лету» для блокнота: сколько очков уже заработано и сколько осталось */
  const rankOf = pts => RANKS.find(r => pts >= r.min);
  window.Score = { compute, optionalItems, found, clueValue, rankOf, MAX, RANKS, FREE_WRONG };
})();
