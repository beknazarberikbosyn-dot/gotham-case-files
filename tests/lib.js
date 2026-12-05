/* Общий каркас автотестов: статический сервер, браузер, сбор ошибок консоли.
   Запуск: node tests/<файл>.js  (нужен пакет playwright и предустановленный Chromium). */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };

function serve(port) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(f, (e, d) => {
        if (e) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(d);
      });
    }).listen(port || 0, () => resolve({ srv, url: 'http://localhost:' + srv.address().port + '/' }));
  });
}

const SIZES = { phone: { width: 390, height: 844 }, phone2: { width: 360, height: 800 }, laptop: { width: 1280, height: 720 }, desktop: { width: 1920, height: 1080 } };
// ошибки сети (Google Fonts закрыты) не считаются
const HARMLESS = /ERR_TUNNEL|ERR_CONNECTION|ERR_NAME_NOT_RESOLVED|Failed to load resource|fonts\.g/i;

async function open(browser, url, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: opts.size || SIZES.laptop, hasTouch: !!opts.touch, isMobile: !!opts.touch, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)));
  page.on('console', m => { if (m.type() === 'error' && !HARMLESS.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!HARMLESS.test(r.failure() && r.failure().errorText || '') && !/fonts\./.test(r.url())) errors.push('requestfailed: ' + r.url()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__game && document.getElementById('caseList').children.length);
  return { ctx, page, errors };
}

/* маленький раннер: test('имя', async () => {...}) и итоговая сводка */
function runner(title) {
  const results = [];
  const test = async (name, fn) => {
    const t0 = Date.now();
    try { await fn(); results.push({ name, ok: true, ms: Date.now() - t0 }); console.log('  ok   ' + name + ' (' + (Date.now() - t0) + ' мс)'); }
    catch (e) { results.push({ name, ok: false, err: String(e && e.message || e) }); console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 4).join('\n       ')); }
  };
  const done = () => {
    const bad = results.filter(r => !r.ok);
    console.log('\n' + title + ': ' + (results.length - bad.length) + ' из ' + results.length + ' пройдено' + (bad.length ? ', провалено: ' + bad.map(b => b.name).join('; ') : ''));
    return bad.length ? 1 : 0;
  };
  return { test, done };
}
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };

module.exports = { ROOT, serve, open, runner, assert, SIZES };
