/* Допросы: все четыре свидетеля, все виды раундов (ложь / недосказано / правда / необязательный по выводу на доске).
   Проверяет, что правильное действие продвигает допрос, неправильное — считается ошибкой (или ничего не стоит, если «бесплатное»),
   необязательные вопросы появляются только после вывода на доске, а находка и очки записываются.
   Запуск: node tests/interrogation.js */
const { chromium } = require('playwright');
const L = require('./lib.js');

async function start(page, no) {
  await page.locator('.case-card').nth(no).locator('.btn.red').click();
  await page.click('.diff-b >> nth=1'); await page.waitForTimeout(400);
  for (let i = 0; i < 40 && (await page.evaluate(() => __game.mode)) === 'story'; i++) { await page.click('#storyNext', { force: true }).catch(() => {}); await page.waitForTimeout(50); }
  await page.waitForFunction(() => __game.mode === 'street'); await page.waitForTimeout(700);
  // реплика-приветствие на улице закрывается кликом: пока она открыта, улика не открывается
  for (let i = 0; i < 12 && (await page.isVisible('#dlg')); i++) { await page.click('#dlg', { force: true }).catch(() => {}); await page.waitForTimeout(150); }
  L.assert(!(await page.isVisible('#dlg')), 'реплика на улице не закрылась');
}

async function interrogate(page, id, withDed) {
  const info = await page.evaluate(({ id, withDed }) => {
    const { C, st } = __game; let clue;
    C.scenes.forEach(sc => sc.clues.forEach(c => { if (c.id === id) clue = c; }));
    if (clue.needs) st.solved[clue.needs] = true;
    if (withDed) clue.rounds.forEach(r => { if (r.needs) st.ded[r.needs] = true; });
    __game.openClue(id);
    return { rounds: clue.rounds.map(r => ({ kind: r.kind || 'lie', answer: r.answer, all: !!r.all, optional: !!r.optional, needs: r.needs || null })), name: clue.name };
  }, { id, withDed });
  const main = info.rounds.filter(r => !r.optional), opt = info.rounds.filter(r => r.optional && (!r.needs || withDed));
  await page.waitForSelector('.interro .i-opts .opt');
  let wrongsBefore = await page.evaluate(id => (__game.st.wrongs || {})[id] || 0, id);
  // 1. неправильное действие на первом вопросе: «поверить» на лжи / «предъявить» на правде и недосказанном
  const first = main[0];
  if (first.kind === 'lie') await page.click('.i-believe'); else if (first.kind === 'truth') await page.click('.i-opts .opt >> nth=0'); else await page.click('.i-believe');
  await page.waitForTimeout(150);
  const wrongsAfter = await page.evaluate(id => (__game.st.wrongs || {})[id] || 0, id);
  L.assert(wrongsAfter === wrongsBefore + 1, `${id}: неверное действие не засчитано ошибкой (${wrongsBefore} → ${wrongsAfter})`);
  // 2. «бесплатное» неверное действие: давить на ложь — предупреждение без штрафа
  if (first.kind === 'lie') {
    await page.click('.i-press'); await page.waitForTimeout(100);
    L.assert((await page.evaluate(id => (__game.st.wrongs || {})[id] || 0, id)) === wrongsAfter, `${id}: давление на ложь не должно штрафовать`);
  }
  // 3. правильное прохождение
  const seq = main.concat(opt);
  for (let i = 0; i < seq.length; i++) {
    const r = seq[i];
    if (r.optional && i === main.length) { await page.waitForSelector('.i-offer', { timeout: 3000 }); await page.click('.i-acts .btn.red'); await page.waitForSelector('.interro .i-opts .opt'); }
    if (r.kind === 'partial') await page.click('.i-press');
    else if (r.kind === 'truth') await page.click('.i-believe');
    else if (r.all) { for (const k of r.answer) await page.click(`.i-opts .opt >> nth=${k}`); await page.click('.i-acts .btn.red.small'); }
    else await page.click(`.i-opts .opt >> nth=${r.answer[0]}`);
    await page.waitForTimeout(120);
  }
  if (!opt.length && info.rounds.some(r => r.optional)) {
    // необязательных вопросов нет, пока вывод не сделан; допрос закрывается сам
    L.assert(!(await page.isVisible('.i-offer')), id + ': необязательный вопрос появился без вывода');
  } else if (opt.length) {
    // после необязательных вопросов допрос заканчивается
  }
  await page.waitForFunction(id => __game.st.solved[id], id, { timeout: 4000 });
  const optDone = await page.evaluate(id => Object.keys(__game.st.lore).filter(k => k.indexOf('opt:' + id) === 0).length, id);
  L.assert(optDone === opt.length, `${id}: записано необязательных находок ${optDone}, ожидали ${opt.length}`);
}

(async () => {
  const { srv, url } = await L.serve(0);
  const browser = await chromium.launch();
  const T = L.runner('Допросы');
  const errors = [];
  const cases = [[0, 'cook', 'Повар Кэн'], [1, 'kumagai', 'Кумагаи'], [2, 'miwako', 'Мивако'], [2, 'kadzama', 'Кадзама']];
  for (const [no, id, name] of cases) {
    for (const withDed of [false, true]) {
      await T.test(`${name}: ${withDed ? 'с выводом на доске (необязательный вопрос)' : 'без вывода'}`, async () => {
        // чистый контекст на каждый допрос: запись дела от прошлого прохода не мешает
        const o = await L.open(browser, url, { size: L.SIZES.laptop });
        try { await start(o.page, no); await interrogate(o.page, id, withDed); } finally { errors.push(...o.errors); await o.ctx.close(); }
      });
    }
  }
  console.log('ошибки консоли:', errors.length ? errors : 'нет');
  await browser.close(); srv.close();
  process.exit(T.done() || (errors.length ? 1 : 0));
})().catch(e => { console.error(e); process.exit(1); });
