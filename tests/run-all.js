/* Все автотесты подряд. Запуск: node tests/run-all.js [--quick]
   --quick: только быстрые проверки, доска, допросы и прохождение на ноутбуке (около 5 минут).
   Без флага: ещё прохождения на телефонах и на большом экране на разных сложностях (около 15 минут).
   Нужны пакет playwright и предустановленный Chromium; сеть не нужна. Код возврата 0 — всё прошло. */
const { spawnSync } = require('child_process');
const path = require('path');
const quick = process.argv.includes('--quick');
const jobs = [
  ['быстрые проверки (ноутбук)', 'smoke.js', ['laptop']],
  ['быстрые проверки (телефон)', 'smoke.js', ['phone']],
  ['доска расследования', 'board.js', []],
  ['допросы', 'interrogation.js', []],
  ['прохождение, ноутбук, средняя', 'walkthrough.js', ['1,2,3', 'laptop', '1']]
];
if (!quick) jobs.push(
  ['прохождение, телефон, лёгкая', 'walkthrough.js', ['1,2,3', 'phone', '0']],
  ['прохождение, узкий телефон, сложная', 'walkthrough.js', ['1,2,3', 'phone2', '2']],
  ['прохождение, большой экран, средняя', 'walkthrough.js', ['1,2,3', 'desktop', '1']]
);
let bad = 0;
for (const [name, file, args] of jobs) {
  const t0 = Date.now();
  const r = spawnSync('node', [path.join(__dirname, file), ...args], { encoding: 'utf8', timeout: 20 * 60 * 1000 });
  const ok = r.status === 0;
  if (!ok) { bad++; console.log((r.stdout || '').split('\n').filter(l => /FAIL|Error|ошибк|провалено/.test(l)).join('\n') + (r.stderr ? '\n' + r.stderr.slice(0, 800) : '')); }
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ' (' + Math.round((Date.now() - t0) / 1000) + ' с)');
}
console.log('\n' + (jobs.length - bad) + ' из ' + jobs.length + ' наборов пройдено');
process.exit(bad ? 1 : 0);
