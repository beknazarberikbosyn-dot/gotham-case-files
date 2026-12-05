/* Замер загрузки: время до готового меню, объём скриптов; с замедлением процессора в 4 раза (как слабый телефон).
   node tests/perf.js [метка] */
const { chromium } = require('playwright');
const zlib = require('zlib'), fs = require('fs'), path = require('path');
const L = require('./lib.js');
(async () => {
  const label = process.argv[2] || 'run';
  const { srv, url } = await L.serve(0);
  const b = await chromium.launch();
  const out = { label, runs: [] };
  for (const throttle of [1, 4]) {
    const samples = [];
    for (let i = 0; i < 4; i++) {
      const ctx = await b.newContext({ viewport: L.SIZES.phone, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
      const bytes = { all: 0, js: 0, n: 0 }, reqs = [];
      page.on('response', async r => { try { const b2 = await r.body(); bytes.all += b2.length; if (/\.js/.test(r.url())) { bytes.js += b2.length; bytes.n++; reqs.push(path.basename(r.url().split('?')[0])); } } catch (_) {} });
      const t0 = Date.now();
      await page.goto(url, { waitUntil: 'commit' });
      await page.waitForFunction(() => window.__game && document.getElementById('caseList').children.length, null, { timeout: 120000 });
      const menu = Date.now() - t0;
      const kbAtMenu = Math.round(bytes.js / 1024);
      const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
      // модели людей подгружаются в простое: ждём, пока Fig3D закончит (в старой сборке Fig3D готов сразу)
      await page.waitForFunction(() => !window.Fig3D || Fig3D.settled, null, { timeout: 120000 });
      const models = Date.now() - t0;
      await page.waitForTimeout(300);
      samples.push({ menu, dcl: nav.dcl, load: nav.load, kbAtMenu, jsKB: Math.round(bytes.js / 1024), scripts: bytes.n, models });
      await ctx.close();
    }
    const med = k => samples.map(s => s[k]).sort((a, b) => a - b)[Math.floor(samples.length / 2)];
    out.runs.push({ cpuThrottle: throttle + 'x', menuMs: med('menu'), domContentLoadedMs: med('dcl'), loadMs: med('load'), jsKBAtMenu: med('kbAtMenu'), jsKBTotal: samples[0].jsKB, scriptsTotal: samples[0].scripts, modelsReadyMs: med('models') });
  }
  // для справки: размер основных файлов в gzip
  const gz = f => { try { return Math.round(zlib.gzipSync(fs.readFileSync(path.join(L.ROOT, f))).length / 1024); } catch (_) { return null; } };
  out.gzipKB = { 'models.js': gz('js/models.js'), 'split-models.js': gz('js/split-models.js') };
  console.log(JSON.stringify(out, null, 1));
  await b.close(); srv.close();
})();
