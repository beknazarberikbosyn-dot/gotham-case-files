/* Быстрые проверки запуска: титульный экран, улица, клавиатура, быстрые решения (QTE и поимка),
   очистка таймеров, сохранения старого образца. Запуск: node tests/smoke.js [laptop|phone|phone2|desktop] */
const { chromium } = require('playwright');
const L = require('./lib');
const wait = (p, ms) => p.waitForTimeout(ms);
const size = process.argv[2] || 'laptop';

async function fresh(browser, url, pre) {
  const ctx = await browser.newContext({ viewport: L.SIZES[size], hasTouch: size.startsWith('phone'), isMobile: size.startsWith('phone') });
  if (pre) await ctx.addInitScript(pre);
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_CONNECTION|ERR_NAME|Failed to load resource|fonts\.g/i.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__game && document.getElementById('caseList').children.length);
  return { ctx, page, errors };
}
const startCase = async (page, no, diffIdx) => {
  await page.locator('.case-card').nth(no).locator('.btn.red').click();
  await page.click(`.diff-b >> nth=${diffIdx || 1}`);
  await page.waitForFunction(() => __game.mode === 'story' || __game.mode === 'street', null, { timeout: 20000 });
  // сюжетные страницы пропускаем до улицы
  for (let i = 0; i < 80 && (await page.evaluate(() => __game.mode)) !== 'street'; i++) {
    const nx = page.locator('#storyNext, #story .btn.red, #dlg:not([hidden])').first();
    if (await nx.isVisible().catch(() => false)) await nx.click({ timeout: 800 }).catch(() => {});
    await wait(page, 120);
  }
  await page.waitForFunction(() => __game.mode === 'street', null, { timeout: 20000 });
};
const dismiss = async page => { for (let i = 0; i < 30 && await page.isVisible('#dlg:not([hidden])'); i++) { await page.click('#dlg').catch(() => {}); await wait(page, 80); } };

(async () => {
  const { srv, url } = await L.serve(0);
  const browser = await chromium.launch();
  const T = L.runner('Быстрые проверки (' + size + ')');

  await T.test('запуск: титульный экран, три дела, версия скриптов', async () => {
    const { ctx, page, errors } = await fresh(browser, url);
    const n = await page.locator('.case-card:not(.soon)').count();
    L.assert(n === 3, 'карточек дел: ' + n);
    const vs = await page.evaluate(() => [...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => (e.getAttribute('src') || e.getAttribute('href')).match(/\?v=(\d+)/)).filter(Boolean).map(m => m[1]));
    L.assert(vs.length && vs.every(v => v === vs[0]), 'версии скриптов расходятся: ' + [...new Set(vs)]);
    // в самой странице тегов с моделями нет (их подключает загрузчик по требованию)
    const html = await (await fetch(url)).text();
    L.assert(!/<script[^>]+models\.js/.test(html), 'модели не должны быть тегами script в index.html (ленивая загрузка)');
    L.assert(!errors.length, errors.join(' | ')); await ctx.close();
  });

  await T.test('портреты: слои, выражения лица и маски глаз', async () => {
    const { ctx, page, errors } = await fresh(browser, url);
    const faults = await page.evaluate(() => {
      const host = document.createElement('div'), bad = [];
      document.body.append(host);
      for (const [name, mood] of [['san', 'annoyed'], ['san', 'surprised'], ['san', 'smile'],
        ['spectre'], ['spectre', 'terror'], ['oda'], ['ryuto'], ['yui']]) {
        host.insertAdjacentHTML('beforeend', Art[name]({ mood }));
        const svg = host.lastElementChild;
        Live.face(svg, name);
        if (svg.querySelectorAll('.pf-head').length !== 1 || svg.querySelectorAll('.pf-body').length !== 1) bad.push(name);
        if (name !== 'spectre' && mood !== 'smile' && svg.querySelectorAll('.pf-head [data-gaze]').length !== 2) bad.push(name);
        if (/NaN|undefined/.test(svg.innerHTML)) bad.push(name);
      }
      const masks = [...host.querySelectorAll('clipPath')].map(el => el.id);
      if (new Set(masks).size !== masks.length) bad.push('повтор id маски');
      host.remove();
      return bad;
    });
    L.assert(!faults.length, faults.join(', '));
    L.assert(!errors.length, errors.join(' | '));
    await ctx.close();
  });

  await T.test('модели грузятся лениво, плоский запасной вариант цел', async () => {
    const { ctx, page, errors } = await fresh(browser, url);
    await page.waitForFunction(() => window.Fig3D && (Fig3D.settled || Fig3D.ok === false || Fig3D.ok === true), null, { timeout: 30000 }).catch(() => {});
    const r = await page.evaluate(() => ({ has: !!window.Fig3D, ok: Fig3D.ok, models: !!window.MODELS }));
    L.assert(r.has, 'нет Fig3D');
    await ctx.close();
    // без WebGL2 игра должна запускаться на плоском рисовании
    const c2 = await browser.newContext({ viewport: L.SIZES[size] });
    await c2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return t === 'webgl2' ? null : g.apply(this, arguments); }; });
    const p2 = await c2.newPage(), e2 = [];
    p2.on('pageerror', e => e2.push(String(e)));
    await p2.goto(url, { waitUntil: 'load' });
    await p2.waitForFunction(() => window.__game && document.getElementById('caseList').children.length);
    await p2.locator('.case-card').nth(0).locator('.btn.red').click(); await p2.click('.diff-b >> nth=1');
    await p2.waitForFunction(() => __game.mode === 'story' || __game.mode === 'street', null, { timeout: 20000 });
    L.assert(!e2.length, 'без WebGL2: ' + e2.join(' | ')); await c2.close();
    L.assert(!errors.length, errors.join(' | '));
  });

  await T.test('улица: ходьба клавишами, вход в сцену, Esc закрывает окно и сцену', async () => {
    const { ctx, page, errors } = await fresh(browser, url);
    await startCase(page, 0, 1); await dismiss(page);
    const x0 = await page.evaluate(() => Walk.x);
    await page.keyboard.down('ArrowRight'); await wait(page, 700); await page.keyboard.up('ArrowRight');
    const x1 = await page.evaluate(() => Walk.x);
    L.assert(x1 > x0, 'персонаж не сдвинулся: ' + x0 + ' → ' + x1);
    await page.evaluate(() => __game.enterScene(0)); await wait(page, 600); await dismiss(page);
    L.assert(await page.evaluate(() => __game.mode) === 'scene', 'не вошли в сцену');
    const first = await page.evaluate(() => __game.C.scenes[0].clues[0].id);
    await page.evaluate(id => __game.openClue(id), first); await page.waitForSelector('#modal:not([hidden])');
    await page.keyboard.press('Escape'); await page.waitForSelector('#modal', { state: 'hidden' });
    await page.keyboard.press('Escape'); await wait(page, 500); await dismiss(page);
    L.assert(await page.evaluate(() => __game.mode) === 'street', 'Esc не вернул на улицу: ' + await page.evaluate(() => __game.mode));
    L.assert(!errors.length, errors.join(' | ')); await ctx.close();
  });

  await T.test('быстрое решение (дело №1): закрытие окна гасит кадр и слушатели', async () => {
    const { ctx, page, errors } = await fresh(browser, url);
    await startCase(page, 0, 1); await dismiss(page);
    // «будка сторожа» — QTE, «Сио-юрей» — поимка; последняя ждёт шкатулку
    const idx = await page.evaluate(() => __game.C.scenes.findIndex(sc => sc.clues.some(c => c.type === 'qte')));
    await page.evaluate(i => __game.enterScene(i), idx); await wait(page, 600); await dismiss(page);
    await page.evaluate(() => __game.openClue('booth')); await page.waitForSelector('#modal:not([hidden])');
    L.assert(await page.locator('.qte').count() > 0, 'нет окна QTE');
    await page.keyboard.press('Escape'); await page.waitForSelector('#modal', { state: 'hidden' });
    await wait(page, 1500); // таймер погашен: улика не решается и не проваливается сама
    L.assert(!(await page.evaluate(() => __game.st.solved.booth)), 'QTE решился после закрытия окна');
    L.assert(!errors.length, 'после закрытия QTE: ' + errors.join(' | '));
    // поимка: запуск, одно нажатие Z, закрытие
    await page.evaluate(() => { for (const id of ['hako']) __game.st.solved[id] = true; });
    await page.evaluate(() => __game.openClue('capture')).catch(() => {});
    if (await page.isVisible('#modal:not([hidden])')) {
      if (await page.locator('.cp-go').count()) { await page.click('.cp-go'); await wait(page, 400); await page.keyboard.press('z'); await wait(page, 300); }
      await page.keyboard.press('Escape'); await page.waitForSelector('#modal', { state: 'hidden' });
      await page.keyboard.press('z'); await page.keyboard.press('x'); await wait(page, 1200); // слушатели сняты: клавиши ничего не делают
      L.assert(!(await page.evaluate(() => __game.st.solved.capture)), 'поимка решилась после закрытия окна');
    } else console.log('       (поимка не открылась без улик — пропущена)');
    L.assert(!errors.length, 'после закрытия поимки: ' + errors.join(' | ')); await ctx.close();
  });

  await T.test('сохранения старого образца открываются без потерь', async () => {
    // запись незаконченного дела без новых полей (доска, выводы, ошибки) и рекорд без версии
    const old = () => {
      localStorage.setItem('hsg_run_chekpek', JSON.stringify({ solved: { barrel: true }, helped: {}, hintLevel: { barrel: 1 }, hintsUsed: 1, announced: {}, diffs: { 1: true }, talked: {}, intro: {}, lore: {}, x: 300, diff: 'medium' }));
      localStorage.setItem('hsg_best_chekpek', JSON.stringify({ pts: 640, diff: 'medium' }));
    };
    const { ctx, page, errors } = await fresh(browser, url, old);
    L.assert(await page.locator('.cc-run').count() === 1, 'нет пометки «не закончено»');
    await page.locator('.case-card').nth(0).locator('.btn.red').first().click(); // ПРОДОЛЖИТЬ
    await page.waitForFunction(() => __game.mode === 'street' || __game.mode === 'scene', null, { timeout: 20000 });
    const st = await page.evaluate(() => ({ solved: __game.st.solved, wrongs: __game.st.wrongs, ded: __game.st.ded, topics: __game.st.topics, hints: __game.st.hintsUsed }));
    L.assert(st.solved.barrel && st.wrongs && st.ded && st.topics && st.hints === 1, 'поля старой записи потеряны или новые не созданы: ' + JSON.stringify(st));
    await dismiss(page);
    await page.evaluate(() => { try { document.getElementById('nbToggle') && document.getElementById('nbToggle').click(); } catch (e) {} });
    await wait(page, 400);
    L.assert(!errors.length, errors.join(' | '));
    // Saves: живые ключи попали в «Игру 1»
    const db = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('hsg_db')); } catch (e) { return null; } });
    L.assert(db && db.saves && db.saves.length >= 1, 'нет базы сохранений');
    await ctx.close();
  });

  await T.test('сохранения в localStorage недоступны: игра не падает', async () => {
    const { ctx, page, errors } = await fresh(browser, url, () => { Storage.prototype.setItem = function () { throw new Error('quota'); }; });
    await startCase(page, 0, 1); await dismiss(page);
    L.assert(!errors.length, errors.join(' | ')); await ctx.close();
  });

  await browser.close(); srv.close();
  process.exit(T.done());
})().catch(e => { console.error(e); process.exit(1); });
