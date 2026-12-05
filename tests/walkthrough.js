/* Боты-прохождения. Каждый проходит дело от выбора сложности до экрана итога и проверяет по дороге:
   • все улики решаются через интерфейс (кнопки, клики, ввод, перетаскивание указателем), тип за типом;
   • подсказка и неверный ответ записываются в счёт; показывается разбор очков;
   • после последней улики идёт финал, затем экран итога; рекорд сохранён, запись дела удалена;
   • в консоли нет ошибок; таймеры быстрых решений не остаются после закрытия окна.
   Исключение: «Сио-юрей» (тип capture, ловля духа в реальном времени) проходится внутренним вызовом __game.solveCurrent():
   ловля на ловкость, бот её не повторяет. Этот тип проверен отдельно в tests/smoke.js (запуск и закрытие без ошибок).
   Запуск: node tests/walkthrough.js [номера дел через запятую] [размер: laptop|phone|phone2|desktop] [сложность 0|1|2]
   Пример: node tests/walkthrough.js 1,3 phone 1 */
const { chromium } = require('playwright');
const L = require('./lib.js');

const wait = (p, ms) => p.waitForTimeout(ms);
// данные улики с поправкой сложности (у лёгкой и сложной есть свои значения: easy: {...}, hard: {...})
const clue = (id, fn) => `(() => { let c; __game.C.scenes.forEach(sc => sc.clues.forEach(x => { if (x.id === ${JSON.stringify(id)}) c = Object.assign({}, x, x[__game.diff] || {}); })); return (${fn})(c); })()`;

/* закрыть всё, что может стоять на пути: сюжетные страницы, реплики, подсказки */
async function clear(page) {
  for (let i = 0; i < 60; i++) {
    if (await page.isVisible('#story:not([hidden])')) { await page.click('#storyNext', { force: true }).catch(() => {}); await wait(page, 40); continue; }
    if (await page.isVisible('#dlg')) { await page.click('#dlg', { force: true }).catch(() => {}); await wait(page, 90); continue; }
    break;
  }
}
async function closeModal(page) { if (await page.isVisible('#modal:not([hidden])')) { await page.click('#mClose'); await wait(page, 120); } }

/* ------- решатели по типам ------- */
const SOLVERS = {
  async choice(page, id) {
    const d = await page.evaluate(clue(id, c => ({ answer: c.answer, n: c.options.length })));
    return pickOptions(page, [d.answer], d.n);
  },
  async multi(page, id) {
    const d = await page.evaluate(clue(id, c => ({ answer: c.answer, n: c.options.length })));
    return pickOptions(page, d.answer, d.n);
  },
  async input(page, id) {
    // проверяющая функция есть в данных. Кодовый замок — перебор четырёх цифр; на сложной «слово» или число из текста улики и подсказок
    const code = await page.evaluate(clue(id, c => {
      const tries = [];
      for (let i = 0; i < 10000; i++) tries.push(String(i).padStart(4, '0'));
      for (let i = 0; i < 400; i++) tries.push(String(i));
      const pool = [c.text, c.q, c.done, c.aid, ...(c.hints || []), ...(c.options || [])].filter(x => typeof x === 'string').join(' ');
      (pool.match(/[А-Яа-яЁё]{4,}/g) || []).forEach(w => { tries.push(w.toLowerCase()); tries.push(w.toLowerCase().slice(0, 6)); tries.push(w.toLowerCase().slice(0, 5)); });
      ['печать', 'печати', 'сегодня', 'полночь', 'ямабуки', 'четыре', 'четыре экспоната', 'ямабуки-сан'].forEach(w => tries.push(w));
      for (const t of tries) { try { if (c.check(t) === true) return t; } catch (e) { /* не тот формат */ } }
      return null;
    }));
    L.assert(code, id + ': не нашёлся ответ');
    await page.fill('.ans-in', code); await page.click('#mCheck');
  },
  async lens(page, id) {
    const d = await page.evaluate(clue(id, c => ({ answer: c.answer, n: (c.options || []).length, type: c.answerType })));
    // сначала водим лупой по записке: указатель должен двигать стекло
    const box = await page.locator('.lens').boundingBox(); await page.mouse.move(box.x + 60, box.y + 40); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    if (d.type === 'input') return SOLVERS.input(page, id); // на сложной вместо вариантов — поле ввода
    return pickOptions(page, [d.answer], d.n);
  },
  async order(page, id) {
    const items = await page.evaluate(clue(id, c => c.items));
    for (const t of items) {
      const ok = await page.evaluate(t => { const b = [...document.querySelectorAll('.pool .strip')].find(x => x.textContent.trim() === t.trim()); if (!b) return false; b.click(); return true; }, t);
      L.assert(ok, 'нет полосы «' + t.slice(0, 40) + '»');
    }
    await page.click('#mCheck');
  },
  async sort(page, id) {
    const d = await page.evaluate(clue(id, c => ({ items: c.items, bins: c.bins })));
    for (const it of d.items) {
      const bin = d.bins.find(b => b.id === it.bin).label;
      const ok = await page.evaluate(({ l, bin }) => {
        const chip = [...document.querySelectorAll('.tray .chip')].find(x => x.textContent.trim() === l.trim()); if (!chip) return 'нет записи';
        chip.click();
        const h = [...document.querySelectorAll('.bin-h')].find(x => x.textContent.trim() === bin.trim()); if (!h) return 'нет корзины';
        h.click(); return 'ok';
      }, { l: it.label, bin });
      L.assert(ok === 'ok', id + ': ' + ok + ' «' + it.label.slice(0, 30) + '»');
    }
    await page.click('#mCheck');
  },
  async subst(page, id) {
    const d = await page.evaluate(clue(id, c => ({ text: c.text, given: c.given || '' })));
    const letters = [...new Set(d.text.replace(/\s/g, '').split(''))];
    const cells = page.locator('.sb-k input');
    for (let i = 0; i < letters.length; i++) { if (d.given.includes(letters[i])) continue; await cells.nth(i).fill(letters[i]); }
    await page.click('#mCheck');
  },
  async rub(page) {
    const cv = page.locator('.rub canvas'); await cv.scrollIntoViewIfNeeded(); const b = await cv.boundingBox();
    await page.mouse.move(b.x + 10, b.y + 10); await page.mouse.down();
    for (let y = 14; y < b.height; y += 16) { await page.mouse.move(b.x + 8, b.y + y, { steps: 2 }); await page.mouse.move(b.x + b.width - 8, b.y + y, { steps: 12 }); }
    await page.mouse.up();
  },
  async spot(page, id) {
    const pts = await page.evaluate(clue(id, c => (typeof c.diffs === 'function' ? c.diffs() : c.diffs).map(d => ({ x: d.x, y: d.y }))));
    for (const p of pts) {
      const xy = await page.evaluate(p => { const s = document.querySelector('.spot .after svg'), pt = s.createSVGPoint(); pt.x = p.x; pt.y = p.y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, p);
      await page.mouse.click(xy[0], xy[1]); await wait(page, 60);
    }
  },
  async uv(page, id) {
    const pts = await page.evaluate(clue(id, c => (typeof c.marks === 'function' ? c.marks() : c.marks).map(d => ({ x: d.x, y: d.y }))));
    for (const p of pts) {
      const xy = await page.evaluate(p => { const s = document.querySelector('.uv-lit svg'), pt = s.createSVGPoint(); pt.x = p.x; pt.y = p.y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, p);
      await page.mouse.move(xy[0], xy[1]); await page.mouse.click(xy[0], xy[1]); await wait(page, 60);
    }
  },
  async qte(page, id) {
    const steps = await page.evaluate(clue(id, c => c.steps.map(s => ({ n: s.options.length, answer: s.answer }))));
    await page.click('.qt-go');
    for (let k = 0; k < steps.length; k++) {
      await wait(page, 300); // короткая блокировка кнопок после нажатия
      const order = Array.from({ length: steps[k].n }, (_, i) => i).sort((a, b) => ((a * 7 + k * 3) % 5) - ((b * 7 + k * 3) % 5));
      await page.locator('.qt-o').nth(order.indexOf(steps[k].answer)).click();
    }
    // шаги быстрых решений не должны оставлять таймер после закрытия окна — проверяется в runCase
  },
  async hako(page, id) {
    const n = await page.evaluate(clue(id, c => c.panels || 4));
    // решаем китайские кольца поиском в ширину по состояниям
    const can = (s, i) => i === 0 || (s[i - 1] === 1 && s.slice(0, i - 1).every(x => x === 0));
    const key = s => s.join(''), start = Array(n).fill(0), goal = key(Array(n).fill(1));
    const prev = { [key(start)]: null }, q = [start];
    while (q.length) { const s = q.shift(); if (key(s) === goal) break; for (let i = 0; i < n; i++) if (can(s, i)) { const t = s.slice(); t[i] ^= 1; if (!(key(t) in prev)) { prev[key(t)] = [key(s), i]; q.push(t); } } }
    const seq = []; for (let k = goal; prev[k]; k = prev[k][0]) seq.unshift(prev[k][1]);
    for (const i of seq) { await page.locator(`.hk-p[data-i="${i}"]`).click({ force: true }); await wait(page, 50); }
  },
  async route(page, id) {
    const d = await page.evaluate(clue(id, c => ({ edges: c.edges, start: c.start, end: c.end, limit: c.limit })));
    // кратчайший путь по открытым перегонам
    const dist = { [d.start]: 0 }, from = {}, todo = [d.start];
    while (todo.length) {
      todo.sort((a, b) => dist[a] - dist[b]); const u = todo.shift();
      d.edges.filter(e => !e.closed && (e.a === u || e.b === u)).forEach(e => { const v = e.a === u ? e.b : e.a, w = dist[u] + e.min; if (dist[v] == null || w < dist[v]) { dist[v] = w; from[v] = u; todo.push(v); } });
    }
    L.assert(dist[d.end] != null && dist[d.end] <= d.limit, id + ': нет пути в лимит');
    const path = []; for (let v = d.end; v; v = from[v]) path.unshift(v);
    for (const v of path.slice(1)) { await page.locator(`.rt-n[data-id="${v}"]`).click({ force: true }); await wait(page, 60); }
  },
  async switches(page, id) {
    const d = await page.evaluate(clue(id, c => ({ levers: c.levers, graph: c.graph, start: c.start, target: c.target })));
    let best = null;
    for (let m = 0; m < (1 << d.levers.length) && best == null; m++) {
      let cur = d.start, seen = 0;
      while (d.graph[cur] && seen++ < 50) { const g = d.graph[cur], i = d.levers.indexOf(cur); cur = i >= 0 ? g[(m >> i) & 1 ? 'отвод' : 'прямо'] : g.next; }
      if (cur === d.target) best = m;
    }
    L.assert(best != null, id + ': нет положения стрелок');
    for (let i = 0; i < d.levers.length; i++) if ((best >> i) & 1) { await page.locator('.sw-lever').nth(i).click({ force: true }); await wait(page, 60); }
    // на сложной путь не показан: решение принимается кнопкой «ПРОВЕРИТЬ»
    await wait(page, 300);
    if (!(await page.evaluate(id => __game.st.solved[id], id)) && await page.isVisible('#mCheck')) await page.click('#mCheck');
  },
  async capture(page) { await page.evaluate(() => __game.solveCurrent()); },
  async interrogate(page, id) {
    const rounds = await page.evaluate(clue(id, c => c.rounds.map(r => ({ kind: r.kind || 'lie', answer: r.answer, all: !!r.all, optional: !!r.optional }))));
    for (const r of rounds.filter(r => !r.optional)) {
      if (r.kind === 'partial') await page.click('.i-press');
      else if (r.kind === 'truth') await page.click('.i-believe');
      else if (r.all) { for (const k of r.answer) await page.click(`.i-opts .opt >> nth=${k}`); await page.click('.i-acts .btn.red.small'); }
      else await page.click(`.i-opts .opt >> nth=${r.answer[0]}`);
      await wait(page, 120);
    }
    if (await page.isVisible('.i-offer')) await page.click('.i-acts .btn.ghost');
  }
};
async function pickOptions(page, answer, n) {
  for (const k of answer) await page.locator('.opts .opt').nth(k).click();
  await page.click('#mCheck');
}

/* ------- один проход дела ------- */
async function runCase(browser, url, no, sizeName, diffIdx) {
  const o = await L.open(browser, url, { size: L.SIZES[sizeName], touch: sizeName.startsWith('phone') });
  const { page, errors } = o, log = [];
  const title = await page.locator('.case-card').nth(no).locator('h3, .cc-title, b').first().textContent().catch(() => '');
  await page.locator('.case-card').nth(no).locator('.btn.red').click();
  await page.click(`.diff-b >> nth=${diffIdx}`);
  await wait(page, 500);
  await clear(page);
  await page.waitForFunction(() => __game.mode === 'street', null, { timeout: 20000 });
  const info = await page.evaluate(() => ({ id: __game.C.id, scenes: __game.C.scenes.map(sc => sc.clues.map(c => ({ id: c.id, name: c.name, type: (c[__game.diff] && c[__game.diff].type) || c.type }))) }));
  let hinted = false, wrongDone = false, solved = 0;
  for (let si = 0; si < info.scenes.length; si++) {
    await page.evaluate(i => __game.enterScene(i), si); await wait(page, 500); await clear(page);
    for (const c of info.scenes[si]) {
      // реплики героев (вступление сцены, ответ после прошлой улики) могут появиться с задержкой: гасим и пробуем снова
      let opened = false;
      for (let k = 0; k < 4 && !opened; k++) {
        await wait(page, 250); await clear(page);
        await page.evaluate(id => __game.openClue(id), c.id);
        opened = await page.waitForSelector('#modal:not([hidden])', { timeout: 2500 }).then(() => true, () => false);
      }
      if (!opened) {
        const w = await page.evaluate(() => ({ mode: __game.mode, dlg: !document.getElementById('dlg').hidden, story: !document.getElementById('story').hidden, cls: document.body.className, dlgText: document.getElementById('dlgText').textContent.slice(0, 80), tip: !document.getElementById('tip').hidden && document.getElementById('tipText').textContent.slice(0, 80) }));
        if (process.env.WT_SHOT) await page.screenshot({ path: process.env.WT_SHOT });
        throw new Error(`${c.id} (${c.type}): окно улики не открылось: ` + JSON.stringify(w));
      }
      await wait(page, 150);
      // одна подсказка и одна ошибка: попадают в счёт
      if (!hinted) { await page.click('#mHint'); await wait(page, 200); hinted = true; L.assert((await page.evaluate(id => __game.st.hintLevel[id] || 0, c.id)) >= 1, 'подсказка не записалась'); }
      if (!wrongDone && (c.type === 'choice' || c.type === 'multi')) {
        const ans = await page.evaluate(clue(c.id, x => [].concat(x.answer))), n = await page.evaluate(clue(c.id, x => x.options.length));
        const bad = Array.from({ length: n }, (_, i) => i).find(i => !ans.includes(i));
        await page.locator('.opts .opt').nth(bad).click(); await page.click('#mCheck'); await wait(page, 200);
        L.assert((await page.evaluate(id => __game.st.wrongs[id] || 0, c.id)) === 1, 'неверный ответ не записался'); wrongDone = true;
        await page.locator('.opts .opt').nth(bad).click(); // снять выбор
      }
      L.assert(SOLVERS[c.type], 'нет решателя для типа ' + c.type);
      try { await SOLVERS[c.type](page, c.id); } catch (e) { throw new Error(`${c.id} (${c.type}): ` + String(e.message).split('\n').slice(0, 8).join(' | ')); }
      await page.waitForFunction(id => __game.st.solved[id], c.id, { timeout: 15000 }).catch(() => { throw new Error(`${c.id} (${c.type}) не решилась`); });
      solved++; log.push(c.type);
      await wait(page, 250); await closeModal(page); await clear(page);
      // таймеры быстрых решений: после закрытия окна не должно оставаться живого кадра
      if (c.type === 'qte') L.assert(await page.evaluate(() => !document.querySelector('.qte')), 'после закрытия окна остался .qte');
      if (await page.evaluate(() => __game.mode) === 'result') break;
    }
    await clear(page);
    if (await page.evaluate(() => __game.mode) === 'result') break;
  }
  // финал и экран итога
  for (let i = 0; i < 80 && (await page.evaluate(() => __game.mode)) !== 'result'; i++) { await clear(page); await wait(page, 120); }
  await page.waitForFunction(() => __game.mode === 'result', null, { timeout: 20000 });
  const res = await page.evaluate(() => ({ rank: document.getElementById('resRank').textContent, rows: document.querySelectorAll('#resBreak .rb-row').length, threads: document.querySelectorAll('#resBreak .thread').length, best: localStorage.getItem('hsg_best_' + __game.C.id), run: localStorage.getItem('hsg_run_' + __game.C.id), detail: document.getElementById('resDetail').textContent }));
  L.assert(res.rank, 'нет звания'); L.assert(res.rows === 4, 'разбор очков: строк ' + res.rows); L.assert(res.best, 'рекорд не сохранён'); L.assert(!res.run, 'запись дела не удалена');
  await o.ctx.close();
  return { id: info.id, solved, total: info.scenes.flat().length, res, errors, types: [...new Set(log)] };
}

(async () => {
  const cases = (process.argv[2] || '1,2,3').split(',').map(n => +n - 1), size = process.argv[3] || 'laptop', diff = +(process.argv[4] || 1);
  const { srv, url } = await L.serve(0);
  const browser = await chromium.launch();
  const T = L.runner('Боты-прохождения (' + size + ', сложность ' + diff + ')');
  for (const no of cases) {
    await T.test('Дело №' + (no + 1) + ': от выбора сложности до экрана итога', async () => {
      const r = await runCase(browser, url, no, size, diff);
      console.log(`       улик ${r.solved} из ${r.total}; типы: ${r.types.join(', ')}; звание: ${r.res.rank}; ${r.res.detail}; нитей на экране итога: ${r.res.threads}`);
      L.assert(r.solved === r.total, 'решено не всё');
      L.assert(!r.errors.length, 'ошибки консоли: ' + r.errors.join(' | '));
    });
  }
  await browser.close(); srv.close();
  process.exit(T.done());
})().catch(e => { console.error(e); process.exit(1); });
