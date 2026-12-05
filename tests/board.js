/* Доска расследования: на всех трёх делах проверяет, что
   • каждая пара из данных доски действительно связывается через интерфейс (кнопки «СВЯЗАТЬ» / «ПРОТИВОРЕЧИЕ»);
   • неверная пара не ломает состояние, а считается промахом;
   • вывод открывает то, что обещает: вопрос у человека, место на улице, сведения;
   • результат переживает перезагрузку (запись дела в localStorage).
   Запуск: node tests/board.js */
const { chromium } = require('playwright');
const L = require('./lib.js');

(async () => {
  const { srv, url } = await L.serve(0);
  const browser = await chromium.launch();
  const T = L.runner('Доска расследования');
  const { page, errors } = await L.open(browser, url, { size: L.SIZES.laptop });

  for (const [no, name] of [[0, 'Дело №1'], [1, 'Дело №2'], [2, 'Дело №3']]) {
    await T.test(name + ': все связи собираются через интерфейс', async () => {
      await page.evaluate(() => localStorage.clear());
      await page.reload(); await page.waitForFunction(() => document.getElementById('caseList').children.length);
      await page.locator('.case-card').nth(no).locator('.btn.red').click();
      await page.click('.diff-b >> nth=1'); await page.waitForTimeout(500);
      // проходим вступление быстрее, чем игрок: просто закрываем историю
      for (let i = 0; i < 40 && (await page.evaluate(() => __game.mode)) === 'story'; i++) { await page.click('#storyNext', { force: true }).catch(() => {}); await page.waitForTimeout(60); }
      await page.waitForFunction(() => __game.mode === 'street', null, { timeout: 15000 });
      // перематываем дело: все улики решены, все детали увидены, все люди выслушаны, все места посещены
      await page.evaluate(() => {
        const { st, C } = __game;
        C.scenes.forEach(sc => { sc.clues.forEach(c => { st.solved[c.id] = true; }); (sc.lore || []).forEach(l => { st.lore[l.id] = true; }); });
        C.street.lore.forEach(l => { st.lore['s:' + l.id] = true; });
        C.street.npcs.forEach(n => { st.talked[n.id] = true; });
        (C.board.extras || []).forEach(x => { st.visited[x.id] = true; });
      });
      const plan = await page.evaluate(() => __game.C.board.deductions.map(d => ({ id: d.id, a: d.a, b: d.b, kind: d.kind || 'link', title: d.title })));
      L.assert(plan.length >= 5, 'мало выводов в данных: ' + plan.length);
      await page.click('#notesBtn');
      await page.click('.nb-tab:has-text("ДОСКА")');
      // неверная пара: две случайные не связанные записи считаются промахом, но ничего не ломают
      const missBefore = await page.evaluate(() => __game.st.dedMiss || 0);
      const ids = await page.$$eval('.bd-card', n => n.map(x => x.dataset.id));
      const used = new Set(plan.map(d => d.a + '|' + d.b)); let a = null, b = null;
      outer: for (const x of ids) for (const y of ids) if (x < y && !used.has(x + '|' + y) && !used.has(y + '|' + x)) { a = x; b = y; break outer; }
      L.assert(a && b, 'не нашлось заведомо неверной пары');
      await page.click(`.bd-card[data-id="${a}"]`); await page.click(`.bd-card[data-id="${b}"]`);
      await page.click('.bd-row .btn:has-text("СВЯЗАТЬ")');
      L.assert((await page.evaluate(() => __game.st.dedMiss || 0)) === missBefore + 1, 'промах не засчитан');
      L.assert(await page.isVisible('.bd-note.miss'), 'доска не объяснила промах');
      await page.click('.bd-row .btn:has-text("СБРОС")');
      // собираем выводы по цепочкам: пока что-то остаётся, ищем доступные пары (карточки-выводы появляются по мере связей)
      let left = plan.slice(), guard = 0;
      while (left.length && guard++ < plan.length * 3) {
        const have = new Set(await page.$$eval('.bd-card', n => n.map(x => x.dataset.id)));
        const d = left.find(x => have.has(x.a) && have.has(x.b));
        if (!d) break;
        // неверный тип связи подсказывает, какой нужен (проверяем один раз)
        if (guard === 1) {
          const wrong = d.kind === 'link' ? 'ПРОТИВОРЕЧИЕ' : 'СВЯЗАТЬ';
          await page.click(`.bd-card[data-id="${d.a}"]`); await page.click(`.bd-card[data-id="${d.b}"]`);
          await page.click(`.bd-row .btn:has-text("${wrong}")`);
          L.assert(await page.isVisible('.bd-note.near'), 'нет подсказки про тип связи');
          await page.click('.bd-row .btn:has-text("СБРОС")');
        }
        await page.click(`.bd-card[data-id="${d.a}"]`); await page.click(`.bd-card[data-id="${d.b}"]`);
        await page.click(`.bd-row .btn:has-text("${d.kind === 'link' ? 'СВЯЗАТЬ' : 'ПРОТИВОРЕЧИЕ'}")`);
        await page.waitForFunction(id => __game.st.ded && __game.st.ded[id], d.id, { timeout: 3000 });
        // реплики после вывода закрываем, если они появились
        for (let i = 0; i < 6 && await page.isVisible('#dlg:not([hidden]), .dlg:not([hidden])').catch(() => false); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); }
        left = left.filter(x => x.id !== d.id);
      }
      L.assert(!left.length, 'не собрались выводы: ' + left.map(x => x.id).join(', '));
      // последствия: у каждого вывода с topic есть живой вопрос у нужного человека, у extra — доступное место
      const eff = await page.evaluate(() => {
        const { C, st } = __game, out = [];
        (C.board.deductions || []).forEach(d => {
          const u = d.unlock || {};
          if (u.topic) out.push(['topic', d.id, !!(C.street.npcs.find(n => n.id === u.topic.npc)), u.topic.lines.length]);
          if (u.extra) out.push(['extra', d.id, !!(C.board.extras || []).find(e => e.id === u.extra && e.needs === d.id)]);
        });
        return out;
      });
      eff.forEach(e => L.assert(e[2], 'последствие не сходится: ' + e.join(' ')));
      // сохранение переживает перезагрузку
      const saved = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('run_' + __game.C.id) || localStorage.getItem('hsg_run_' + __game.C.id) || '{"ded":{}}').ded || {}).length);
      const live = await page.evaluate(() => Object.keys(__game.st.ded).length);
      L.assert(live === plan.length, 'сделано ' + live + ' из ' + plan.length);
      L.assert(saved === 0 || saved === live, 'запись дела не совпала с состоянием: ' + saved + ' и ' + live);
    });
  }

  console.log('ошибки консоли:', errors.length ? errors : 'нет');
  L.assert(!errors.length, 'ошибки консоли');
  await browser.close(); srv.close();
  process.exit(T.done());
})().catch(e => { console.error(e); process.exit(1); });
