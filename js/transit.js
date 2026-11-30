/* Transit: переезды между кварталами — такси, ночные автобусы, трамвай, катер и свои ноги.
   Данные берутся из дела: C.street.transit = { zones, lines, budget, talk }.
   zones: [{ id, name, note, x0, x1, stop, at:[x,y] на схеме }]
   lines: [{ id, kind:'taxi'|'bus'|'tram'|'boat'|'walk', name, stops:[id], fare, minutes, via:{ 'a-b': [[x,y]] }, note }]
   Такси возит куда угодно и дорого берёт, пешком — только в соседний квартал, остальные — по своим остановкам.
   Transit.open({ data, from, next, news, spent, onArrive(dest, ride), onClose() }) */
(function () {
  const $ = id => document.getElementById(id);
  const sfx = n => { if (window.Sound) Sound.sfx(n); };
  const yen = n => '¥' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const COL = { taxi: '#f2c522', bus: '#3fae6a', bus2: '#e98a2a', tram: '#e0483a', boat: '#4a9ad8', walk: '#c9c4b8' };
  let root = null, cfg = null, dest = null, ride = null;

  const colorOf = l => l.color || COL[l.kind];
  const zone = id => cfg.data.zones.find(z => z.id === id);
  const index = id => cfg.data.zones.findIndex(z => z.id === id);

  // что и за сколько везёт из from в to; null — линия туда не идёт
  function quote(l, from, to) {
    const d = Math.abs(index(from) - index(to));
    if (l.kind === 'taxi') return { fare: l.fare + l.step * d, minutes: l.minutes + 3 * d };
    if (l.kind === 'walk') return d === 1 ? { fare: 0, minutes: l.minutes } : null;
    return l.stops.includes(from) && l.stops.includes(to) ? { fare: l.fare, minutes: l.minutes * Math.max(1, Math.abs(l.stops.indexOf(from) - l.stops.indexOf(to))) } : null;
  }
  // ломаная маршрута на схеме: по остановкам линии, с изгибами из via
  function path(l, from, to) {
    const bend = (a, b) => { const v = l.via || {}; if (v[a + '-' + b]) return v[a + '-' + b]; if (v[b + '-' + a]) return v[b + '-' + a].slice().reverse(); return []; };
    let chain = [from, to];
    if (l.stops) { const i = l.stops.indexOf(from), j = l.stops.indexOf(to); if (i >= 0 && j >= 0) chain = i < j ? l.stops.slice(i, j + 1) : l.stops.slice(j, i + 1).reverse(); }
    const pts = [zone(chain[0]).at];
    for (let k = 1; k < chain.length; k++) pts.push(...bend(chain[k - 1], chain[k]), zone(chain[k]).at);
    return pts;
  }
  const poly = pts => 'M' + pts.map(p => p.join(' ')).join('L');

  /* ---------- значки транспорта (смотрят вправо, центр в нуле) ---------- */
  const wheel = x => `<circle cx="${x}" cy="10" r="5" fill="#101014" stroke="#c9ccd2" stroke-width="1.6"/>`;
  const VEHICLE = {
    taxi: () => `<path d="M-24 8V-2L-14 -4L-8 -14H10L17 -4L25 -1V8Z" fill="#f2c522" stroke="#0c0d14" stroke-width="2.4" stroke-linejoin="round"/><path d="M-9 -11H0V-4H-13ZM3 -11H8L13 -4H3Z" fill="#1c2a44"/><rect x="-6" y="-20" width="12" height="5" fill="#111"/><path d="M-22 3H23" stroke="#111" stroke-width="3" stroke-dasharray="4 4"/>${wheel(-13)}${wheel(14)}`,
    bus: c => `<rect x="-28" y="-18" width="56" height="27" rx="5" fill="${c}" stroke="#0c0d14" stroke-width="2.4"/>${[-23, -11, 1, 13].map(x => `<rect x="${x}" y="-13" width="9" height="9" fill="#fff2c0"/>`).join('')}<path d="M-28 2H28" stroke="#f2efe6" stroke-width="3"/>${wheel(-16)}${wheel(17)}`,
    tram: c => `<path d="M-4 -19L4 -27L-6 -33" stroke="#c9ccd2" stroke-width="2" fill="none"/><rect x="-30" y="-19" width="60" height="28" rx="9" fill="${c}" stroke="#0c0d14" stroke-width="2.4"/><rect x="-24" y="-13" width="48" height="10" fill="#fff2c0"/><path d="M-12 -13V-3M0 -13V-3M12 -13V-3" stroke="#0c0d14" stroke-width="2"/><path d="M-30 3H30" stroke="#f2efe6" stroke-width="2.4"/>${wheel(-18)}${wheel(18)}`,
    boat: c => `<path d="M-30 -2H30L20 11H-22Z" fill="${c}" stroke="#0c0d14" stroke-width="2.4" stroke-linejoin="round"/><path d="M-16 -2V-14H10L16 -2Z" fill="#f2efe6" stroke="#0c0d14" stroke-width="2.4"/><rect x="-12" y="-10" width="8" height="6" fill="#1c2a44"/><rect x="0" y="-10" width="8" height="6" fill="#1c2a44"/><path d="M-40 14q8 -6 16 0t16 0t16 0t16 0t16 0" stroke="#9fd7ff" stroke-width="2" fill="none"/>`,
    walk: () => `<g stroke="#0c0d14" stroke-width="1.6"><path d="M-14 14L-11 2L-9 14M-18 4V-10Q-12 -15 -6 -10V4Z" fill="#a89a7d"/><circle cx="-12" cy="-17" r="5" fill="#f4efe6"/><path d="M-19 -20H-5M-16 -20L-15 -26H-9L-8 -20" fill="#57524c"/><path d="M6 14L9 2L11 14M3 4V-6Q9 -11 15 -6V4Z" fill="#c8432f"/><circle cx="9" cy="-13" r="5" fill="#e8c3a0"/><path d="M3 -15q6 -10 13 0" fill="#1c1a24"/></g>`
  };

  /* ---------- схема города ---------- */
  function mapSvg(sel, moving) {
    const D = cfg.data, from = cfg.from;
    let s = `<rect width="960" height="430" fill="#10131f"/>`;
    // кварталы и канал
    s += `<path d="M-20 392C120 384 150 330 262 300C340 278 330 190 440 196C560 204 600 400 720 352C840 304 860 222 990 214" stroke="#16304e" stroke-width="46" fill="none" stroke-linecap="round"/><path d="M-20 392C120 384 150 330 262 300C340 278 330 190 440 196C560 204 600 400 720 352C840 304 860 222 990 214" stroke="#2a5078" stroke-width="2" stroke-dasharray="3 12" fill="none"/>`;
    for (let i = 0; i < 90; i++) { const x = (i * 137) % 940 + 6, y = (i * 89) % 400 + 10; s += `<rect x="${x}" y="${y}" width="${8 + (i % 4) * 6}" height="${6 + (i % 3) * 5}" fill="#1b2034" opacity=".8"/>`; }
    // линии: сначала все тонкие, потом выбранная — толстой
    D.lines.filter(l => l.stops).forEach(l => { const full = l.stops.slice(1).map((b, k) => path(l, l.stops[k], b)); full.forEach(p => { s += `<path d="${poly(p)}" stroke="${colorOf(l)}" stroke-width="5" fill="none" stroke-linejoin="round" opacity="${sel && sel.line !== l ? 0.22 : 0.75}"${l.kind === 'boat' ? ' stroke-dasharray="14 8"' : ''}/>`; }); const m = full[0][Math.floor(full[0].length / 2) - (full[0].length > 2 ? 0 : 1)] || full[0][0], n = full[0][Math.floor(full[0].length / 2)] || full[0][0], cx = (m[0] + n[0]) / 2, cy = (m[1] + n[1]) / 2; s += `<g transform="translate(${cx} ${cy})"><rect x="-26" y="-11" width="52" height="22" rx="4" fill="#0c0d14" stroke="${colorOf(l)}" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Oswald, sans-serif" font-size="13" fill="#f2efe6">${l.badge}</text></g>`; });
    if (sel) s += `<path id="trRoute" d="${poly(path(sel.line, from, sel.to))}" stroke="${colorOf(sel.line)}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"${sel.line.kind === 'taxi' || sel.line.kind === 'walk' ? ' stroke-dasharray="4 12"' : ''}/>`;
    D.zones.forEach(z => {
      const [x, y] = z.at, here = z.id === from, pick = dest === z.id && !moving;
      const news = cfg.news && cfg.news(z.id), next = cfg.next === z.id, low = y > 220;
      s += `<g class="tr-node${here ? ' here' : ''}${pick ? ' pick' : ''}" data-z="${z.id}" role="button" tabindex="${here || moving ? -1 : 0}" aria-label="${z.name}${here ? ', вы здесь' : ''}${next ? ', следующее место' : ''}">
        <circle cx="${x}" cy="${y}" r="46" fill="#000" opacity="0"/>
        <circle cx="${x}" cy="${y}" r="${pick ? 22 : 17}" fill="${here ? '#c8302a' : pick ? '#f2c522' : '#f2efe6'}" stroke="#0c0d14" stroke-width="4"/>
        <circle cx="${x}" cy="${y}" r="6" fill="#0c0d14"/>
        <g transform="translate(${x} ${low ? y + 52 : y - 46})"><rect x="-92" y="-19" width="184" height="42" rx="3" fill="#0c0d14" stroke="${pick ? '#f2c522' : '#5a6078'}" stroke-width="2"/><text y="0" text-anchor="middle" font-family="Oswald, sans-serif" font-size="19" fill="#f2efe6">${z.name.toUpperCase()}</text><text y="16" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" fill="#a8adc0">${here ? 'вы здесь' : z.note}</text></g>
        ${next ? `<g transform="translate(${x + 20} ${y - 14})"><path d="M0 0V-30" stroke="#f2efe6" stroke-width="3"/><path d="M1 -30L24 -24L1 -16Z" fill="#ffd34a" stroke="#0c0d14" stroke-width="2"/></g>` : ''}
        ${news ? `<g transform="translate(${x - 28} ${y - 20})"><path d="M-13 -11h26v17h-13l-6 6v-6h-7Z" fill="#f2efe6" stroke="#0c0d14" stroke-width="2"/><path d="M-6 -3h2M-1 -3h2M4 -3h2" stroke="#222" stroke-width="3"/></g>` : ''}
      </g>`;
    });
    return `<svg viewBox="0 0 960 430" class="tr-svg" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }

  /* ---------- окно ---------- */
  function build() {
    root = document.createElement('div');
    root.id = 'transit'; root.className = 'transit'; root.hidden = true;
    root.innerHTML = `<div class="tr-card" role="dialog" aria-modal="true" aria-labelledby="trTitle">
      <div class="tr-head"><b id="trTitle">СХЕМА НОЧНОГО ТРАНСПОРТА</b><span class="tr-money"></span><button type="button" class="tr-x" aria-label="Закрыть">✕</button></div>
      <div class="tr-map"></div><p class="tr-ask" aria-live="polite"></p><div class="tr-opts"></div></div>`;
    document.body.appendChild(root);
    root.querySelector('.tr-x').onclick = () => close();
    root.addEventListener('click', e => { if (e.target === root && !ride) close(); });
    document.addEventListener('keydown', e => { if (root.hidden) return; if (e.key === 'Escape') { e.stopPropagation(); if (ride) arrive(); else close(); } }, true);
  }
  // на узком экране схема шире окна: показываем середину пути
  function centre(map, to) {
    const x = (zone(cfg.from).at[0] + zone(to || cfg.from).at[0]) / 2;
    map.scrollLeft = x / 960 * map.scrollWidth - map.clientWidth / 2;
  }
  function render() {
    const map = root.querySelector('.tr-map'), ask = root.querySelector('.tr-ask'), opts = root.querySelector('.tr-opts');
    map.innerHTML = mapSvg(null, false);
    centre(map, dest);
    map.querySelectorAll('.tr-node:not(.here)').forEach(n => {
      const go = () => { dest = n.dataset.z; sfx('click'); render(); const first = root.querySelector('.tr-opt:not(:disabled)'); if (first) first.focus({ preventScroll: true }); };
      n.addEventListener('click', go); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    root.querySelector('.tr-money').textContent = `в конверте ${yen(cfg.data.budget - cfg.spent)}`;
    opts.innerHTML = '';
    if (!dest) {
      ask.textContent = `Вы — в квартале ${zone(cfg.from).name}. Куда едем? Нажми на квартал.`;
      cfg.data.zones.filter(z => z.id !== cfg.from).forEach(z => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tr-opt tr-where';
        b.innerHTML = `<b>${z.name}${cfg.next === z.id ? ' <em>следующее место</em>' : ''}</b><i>${z.note}</i>`;
        b.onclick = () => { dest = z.id; sfx('click'); render(); };
        opts.appendChild(b);
      });
      return;
    }
    ask.textContent = `${zone(cfg.from).name} → ${zone(dest).name}. На чём?`;
    const list = cfg.data.lines.map(l => ({ l, q: quote(l, cfg.from, dest) })).sort((a, b) => (a.q ? 0 : 1) - (b.q ? 0 : 1));
    list.forEach(({ l, q }) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tr-opt'; b.style.setProperty('--c', colorOf(l));
      const poor = q && q.fare > cfg.data.budget - cfg.spent;
      b.disabled = !q || poor;
      // почему не везёт: пешком далеко, у линии другие остановки
      const why = () => l.kind === 'walk' ? 'далеко: пешком — только в соседний квартал' : `не идёт: ${l.stops.map(s => zone(s).name).join(' — ')}`;
      b.innerHTML = `<svg viewBox="-42 -36 84 56" aria-hidden="true">${VEHICLE[l.kind](colorOf(l))}</svg><b>${l.name}</b><i>${!q ? why() : poor ? 'в конверте не хватит' : l.note}</i><span>${q ? `${q.fare ? yen(q.fare) : 'даром'} · ${q.minutes} мин` : '—'}</span>`;
      if (q && !poor) {
        b.onclick = () => start(l, q);
        b.onmouseenter = b.onfocus = () => { map.innerHTML = mapSvg({ line: l, to: dest }, true); };
      }
      opts.appendChild(b);
    });
    const back = document.createElement('button'); back.type = 'button'; back.className = 'tr-back'; back.textContent = '← другой квартал';
    back.onclick = () => { dest = null; sfx('click'); render(); };
    opts.appendChild(back);
  }

  /* ---------- поездка: значок едет по маршруту, водитель что-нибудь рассказывает ---------- */
  function start(l, q) {
    sfx(l.kind === 'tram' ? 'beep' : l.kind === 'walk' ? 'step' : 'whoosh');
    const to = dest, map = root.querySelector('.tr-map'), ask = root.querySelector('.tr-ask'), opts = root.querySelector('.tr-opts');
    map.innerHTML = mapSvg({ line: l, to }, true);
    const svg = map.querySelector('svg'), route = svg.querySelector('#trRoute');
    centre(map, to);
    const car = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    car.innerHTML = VEHICLE[l.kind](colorOf(l)); svg.appendChild(car);
    const pool = (cfg.data.talk || {})[l.kind] || [], n = (cfg.rides || {})[l.kind] || 0, line = pool.length ? pool[n % pool.length] : null;
    ask.textContent = `${l.name}: ${zone(cfg.from).name} → ${zone(to).name} · ${q.minutes} мин${q.fare ? ' · ' + yen(q.fare) : ''}`;
    opts.innerHTML = `<div class="tr-talk">${line ? line.map(([who, text]) => `<p><b>${who}</b> ${text}</p>`).join('') : ''}</div><button type="button" class="btn red tr-skip">ПРИЕХАЛИ →</button>`;
    const calm = document.body.classList.contains('calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = route.getTotalLength(), t0 = performance.now(), dur = calm ? 1 : 2600 + Math.min(1600, length);
    ride = { to, line: l, q, raf: 0 };
    const btn = opts.querySelector('.tr-skip');
    btn.onclick = () => arrive();
    btn.focus({ preventScroll: true });
    const step = now => {
      if (!ride) return;
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const p = route.getPointAtLength(e * length), a = route.getPointAtLength(Math.min(length, e * length + 4));
      const left = a.x < p.x - 0.2, bob = l.kind === 'boat' ? Math.sin(now / 220) * 3 : l.kind === 'walk' ? -Math.abs(Math.sin(now / 130)) * 5 : 0;
      car.setAttribute('transform', `translate(${p.x} ${p.y - 16 + bob}) scale(${left ? -1.15 : 1.15} 1.15)`);
      // под конец пути кнопка подсказывает, что пора выходить
      if (k >= 1) { btn.classList.add('ready'); return; }
      ride.raf = requestAnimationFrame(step);
    };
    ride.raf = requestAnimationFrame(step);
  }
  function arrive() {
    if (!ride) return;
    const r = ride; ride = null; cancelAnimationFrame(r.raf); root.hidden = true; dest = null;
    sfx('door');
    cfg.onArrive(r.to, { kind: r.line.kind, fare: r.q.fare, minutes: r.q.minutes, line: r.line });
  }
  function close() {
    if (!root || root.hidden) return;
    if (ride) { cancelAnimationFrame(ride.raf); ride = null; }
    root.hidden = true; dest = null; sfx('page');
    cfg.onClose && cfg.onClose();
  }
  function open(c) {
    if (!root) build();
    cfg = c; dest = null; ride = null;
    root.hidden = false; render(); sfx('page');
    root.querySelector('.tr-x').focus({ preventScroll: true });
  }
  // квартал по координате улицы
  const zoneAt = (data, x) => data.zones.find(z => x >= z.x0 && x < z.x1) || data.zones[data.zones.length - 1];

  window.Transit = { open, close, zoneAt, get isOpen() { return !!root && !root.hidden; } };
})();
