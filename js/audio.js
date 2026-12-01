/* Музыка и звуки. Всё синтезируется в браузере через Web Audio — файлов нет.
   Лад ин (ре, ми-бемоль, соль, ля, си-бемоль), кото, флейта, тайко. Темы: title, street, scene, ghost, end. */
(function () {
  let ctx = null, master, musicBus, sfxBus, reverb, rainGain, timer = null;
  let track = null, trackGain = null, step = 0, nextTime = 0, wanted = null, thunderAt = 0;
  const vol = { music: 0.6, sfx: 0.7 };

  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Гц
  const N = { Eb4: 63, Eb3: 51, Eb5: 75, Bb5: 82, C6: 84, C2: 36, D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, Bb2: 46, C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, Bb3: 58, Cs4: 61, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, Gs4: 68, A4: 69, Bb4: 70, B4: 71, C5: 72, Cs5: 73, D5: 74, E5: 76, F5: 77, Fs5: 78, G5: 79, Gs5: 80, A5: 81, B5: 83, D6: 86, B3: 59, B2: 47, Ds4: 63, Fs4: 66 };

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); sfxBus = ctx.createGain();
    musicBus.connect(master); sfxBus.connect(master);
    // реверберация: синтетический импульс
    reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    reverb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.32;
    reverb.connect(wet); wet.connect(musicBus);
    // дождь: шум через полосовой фильтр
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1600; bp.Q.value = 0.4;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
    rainGain = ctx.createGain(); rainGain.gain.value = 0;
    src.connect(bp); bp.connect(hp); hp.connect(rainGain); rainGain.connect(musicBus);
    src.start();
    apply();
    timer = setInterval(tick, 50);
    return true;
  }

  function apply() {
    if (!ctx) return;
    musicBus.gain.setTargetAtTime(vol.music * 0.9, ctx.currentTime, 0.1);
    sfxBus.gain.setTargetAtTime(vol.sfx, ctx.currentTime, 0.05);
  }

  /* ---------- инструменты ---------- */
  function env(g, t, a, peak, d, sustain, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    if (sustain != null) { g.gain.setValueAtTime(peak, t + a + sustain); g.gain.exponentialRampToValueAtTime(0.0001, t + a + sustain + rel); }
    else g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function out(node, send) { node.connect(trackGain); if (send) { const s = ctx.createGain(); s.gain.value = send; node.connect(s); s.connect(reverb); } }

  function pad(notes, t, dur, level) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(820, t + dur * 0.5); f.frequency.linearRampToValueAtTime(420, t + dur);
    const g = ctx.createGain(); env(g, t, 1.6, level || 0.05, 0, Math.max(0.1, dur - 1.6), 2.2);
    f.connect(g); out(g, 0.6);
    notes.forEach(n => [-7, 7].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTE(n); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 2.5); }));
  }
  function bass(n, t, dur, level) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = NOTE(n);
    const g = ctx.createGain(); env(g, t, 0.02, level || 0.16, 0, Math.max(0.05, dur - 0.1), 0.25);
    o.connect(g); out(g, 0.1); o.start(t); o.stop(t + dur + 0.4);
  }
  function piano(n, t, level) {
    const g = ctx.createGain(); env(g, t, 0.008, level || 0.07, 2.6);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
    f.connect(g); out(g, 0.8);
    [[1, 'sine', 1], [2, 'triangle', 0.35], [3, 'sine', 0.12]].forEach(([m, ty, a]) => {
      const o = ctx.createOscillator(); o.type = ty; o.frequency.value = NOTE(n) * m;
      const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(t + 3);
    });
  }
  function celesta(n, t, level) {
    const g = ctx.createGain(); env(g, t, 0.004, level || 0.06, 1.3);
    g.connect(trackGain); const s = ctx.createGain(); s.gain.value = 0.7; g.connect(s); s.connect(reverb);
    [[1, 1], [4, 0.25], [6.8, 0.06]].forEach(([m, a]) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = NOTE(n) * m; const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.5); });
  }
  function pluck(n, t, level) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = NOTE(n);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.25);
    const g = ctx.createGain(); env(g, t, 0.005, level || 0.12, 0.35);
    o.connect(f); f.connect(g); out(g, 0.2); o.start(t); o.stop(t + 0.5);
  }
  function square(n, t, dur, level, cut) {
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = NOTE(n);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut || 1800;
    const g = ctx.createGain(); env(g, t, 0.005, level || 0.03, 0, Math.max(0.02, dur - 0.04), 0.06);
    o.connect(f); f.connect(g); out(g, 0.25); o.start(t); o.stop(t + dur + 0.15);
  }
  // «голос»: треугольник с вибрато через форманту — оперная ария Пыга
  function voice(n, t, dur, level) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = NOTE(n);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5.4;
    const lg = ctx.createGain(); lg.gain.value = NOTE(n) * 0.012; lfo.connect(lg); lg.connect(o.frequency);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 1.1;
    const g = ctx.createGain(); env(g, t, 0.22, level || 0.1, 0, Math.max(0.1, dur - 0.3), 0.5);
    o.connect(f); f.connect(g); out(g, 0.75); o.start(t); lfo.start(t); o.stop(t + dur + 0.9); lfo.stop(t + dur + 0.9);
  }
  function kick(t, level) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    const g = ctx.createGain(); env(g, t, 0.003, level || 0.35, 0.28); o.connect(g); out(g); o.start(t); o.stop(t + 0.35);
  }
  function noiseHit(t, dur, freq, level, type) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = type || 'highpass'; f.frequency.value = freq;
    const g = ctx.createGain(); env(g, t, 0.002, level, dur);
    s.connect(f); f.connect(g); return { s, g };
  }
  function hat(t, level) { const h = noiseHit(t, 0.05, 7000, level || 0.04); out(h.g); h.s.start(t); }
  function thunder(t) {
    const h = noiseHit(t, 4.5, 140, 0.0001, 'lowpass');
    h.g.gain.cancelScheduledValues(t);
    h.g.gain.setValueAtTime(0.0001, t); h.g.gain.exponentialRampToValueAtTime(0.5, t + 0.08); h.g.gain.exponentialRampToValueAtTime(0.12, t + 0.9); h.g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
    out(h.g, 0.5); h.s.start(t);
  }


  // кото: щипок с коротким «подтягом» высоты
  function koto(n, t, level) {
    const f0 = NOTE(n);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.018, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.04);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f0 * 2;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.6);
    const g = ctx.createGain(); env(g, t, 0.003, level || 0.07, 1.4);
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); out(g, 0.45); o.start(t); o2.start(t); o.stop(t + 1.6); o2.stop(t + 1.6);
  }
  // флейта-сякухати: синус с вибрато и дыханием
  function flute(n, t, dur, level, bend) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(NOTE(n) * (bend ? 0.94 : 1), t); o.frequency.linearRampToValueAtTime(NOTE(n), t + (bend ? 0.35 : 0.05));
    const lfo = ctx.createOscillator(); lfo.frequency.value = 4.6; const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(NOTE(n) * 0.01, t + dur * 0.6); lfo.connect(lg); lg.connect(o.frequency);
    const g = ctx.createGain(); env(g, t, 0.18, level || 0.06, 0, Math.max(0.1, dur - 0.3), 0.5);
    o.connect(g); out(g, 0.8); o.start(t); lfo.start(t); o.stop(t + dur + 0.8); lfo.stop(t + dur + 0.8);
    const h = noiseHit(t, dur * 0.6, 1800, (level || 0.06) * 0.25, 'bandpass'); out(h.g, 0.6); h.s.start(t);
  }
  function taiko(t, level) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.35);
    const g = ctx.createGain(); env(g, t, 0.004, level || 0.3, 0.6); o.connect(g); out(g, 0.3); o.start(t); o.stop(t + 0.7);
    const h = noiseHit(t, 0.12, 300, (level || 0.3) * 0.4, 'lowpass'); out(h.g); h.s.start(t);
  }

  /* ---------- темы ---------- */
  const IN = [N.D3 + 12, N.Eb4, N.G4, N.A4, N.Bb4, N.D5, N.Eb5, N.G5, N.A5]; // лад ин: ре, ми-бемоль, соль, ля, си-бемоль
  const TRACKS = {
    // титул: дождь, кото и редкая флейта
    title: {
      bpm: 66, div: 2, len: 32, rain: 0.08,
      play(i, t, s) {
        const bar = Math.floor(i / 8) % 4;
        const roots = [N.D2 + 12, N.Bb2, N.G2, N.A2];
        if (i % 8 === 0) { pad([roots[bar] + 12, roots[bar] + 19, roots[bar] + 24], t, s * 8, 0.03); bass(roots[bar], t, s * 7, 0.11); }
        const arp = [0, 2, 4, 5, 4, 2, 3, 1];
        if (i % 2 === 0) koto(IN[arp[(i / 2) % 8]] + (bar === 2 ? -2 : 0), t, 0.05);
        if (i % 32 === 20) [[N.A4, 0, 1.4], [N.Bb4, 1.5, 0.7], [N.A4, 2.2, 0.6], [N.G4, 2.9, 1.8]].forEach(([n, d, l]) => flute(n, t + d * s * 2, l * s * 2, 0.045, d === 0));
      }
    },
    // улица: медленный шаг, бас, кото-мотив, мягкая бочка
    street: {
      bpm: 84, div: 2, len: 64, rain: 0.06,
      play(i, t, s) {
        const k = i % 16, bar = Math.floor(i / 16) % 4;
        const roots = [N.D2, N.Bb2 - 12, N.G2 - 12, N.A2 - 12];
        if (k === 0 || k === 10) kick(t, 0.22);
        if (k === 4 || k === 12) { const h = noiseHit(t, 0.14, 1800, 0.05, 'bandpass'); out(h.g, 0.2); h.s.start(t); }
        if (k % 2 === 1) hat(t + s * 0.12, 0.018);
        if (k % 4 === 0) bass(roots[bar] + 12 + [0, 7, 12, 10][k / 4], t, s * 1.8, 0.12);
        if (k === 0) pad([roots[bar] + 24, roots[bar] + 31, roots[bar] + 36], t, s * 16, 0.02);
        const mel = [[0, 5], [3, 7], [6, 6], [8, 4], [11, 5], [14, 3]];
        if (bar % 2 === 0) mel.forEach(([at, n]) => { if (k === at) koto(IN[n], t, 0.045); });
        else if (k === 0 || k === 6 || k === 9) koto(IN[[4, 3, 2][[0, 6, 9].indexOf(k)]], t, 0.04);
      }
    },
    // место преступления: пустота, часы, редкие щипки
    scene: {
      bpm: 60, div: 2, len: 32, rain: 0.03,
      play(i, t, s) {
        const bar = Math.floor(i / 16) % 2;
        if (i % 16 === 0) { pad(bar ? [N.Bb2, N.F3, N.D4] : [N.D3, N.A3, N.Eb4], t, s * 16, 0.028); bass(bar ? N.Bb2 - 12 : N.D2, t, s * 14, 0.08); }
        if (i % 2 === 0) hat(t, 0.012);
        if (Math.random() < 0.18) koto(IN[Math.floor(Math.random() * IN.length)], t, 0.035);
      }
    },
    // гавань: гул, тайко, флейта с подтягом
    ghost: {
      bpm: 70, div: 2, len: 32, rain: 0.09, storm: true,
      play(i, t, s) {
        const k = i % 16;
        if (i % 32 === 0) { pad([N.D2 + 12, N.Eb3, N.A3], t, s * 32, 0.035); bass(N.D2, t, s * 30, 0.1); }
        if (k === 0 || k === 3 || k === 8) taiko(t, k === 0 ? 0.32 : 0.18);
        if (k === 12 && Math.random() < 0.6) koto(N.Eb5, t, 0.04);
        if (i % 32 === 18) flute(N.Eb5, t, s * 6, 0.04, true);
      }
    },
    // Тэцумити: ночной вокзальный джаз — шагающий бас, щётки, фортепиано септаккордами, перестук колёс
    station: {
      bpm: 92, div: 2, len: 64, rain: 0.05,
      play(i, t, s) {
        const k = i % 16, bar = Math.floor(i / 16) % 4;
        const roots = [N.D2, N.G2, N.C2 + 12, N.A2 - 12]; // Dm7 · G7 · Cmaj7 · A7
        const ch = [[N.F3, N.A3, N.C4, N.E4], [N.F3, N.B3, N.D4, N.G4], [N.E3, N.G3, N.B3, N.D4], [N.Cs4, N.E4, N.G4, N.Bb4 - 12 + 12]][bar];
        if (k % 2 === 0) bass(roots[bar] + 12 + [0, 3, 7, 10, 12, 10, 7, 5][k / 2], t, s * 1.7, 0.11);
        if (k % 2 === 1) hat(t + s * 0.15, 0.016);
        if (k % 4 === 2) { const h = noiseHit(t, 0.16, 2500, 0.03, 'bandpass'); out(h.g, 0.2); h.s.start(t); }
        if (k === 3 || k === 10) ch.forEach((n, j) => piano(n, t + j * 0.012, 0.035));
        // перестук колёс: два удара, пауза
        if (i % 64 === 32 || i % 64 === 33 || i % 64 === 36 || i % 64 === 37) { const h = noiseHit(t, 0.06, 900, 0.05, 'bandpass'); out(h.g, 0.1); h.s.start(t); }
        if (bar === 3 && k === 8) [[N.A4, 0], [N.G4, 1], [N.E4, 2]].forEach(([n, d]) => celesta(n + 12, t + d * s, 0.03));
      }
    },
    // старая линия метро: гул, металл, тайко, тревожный щипок
    tunnel: {
      bpm: 96, div: 2, len: 32, rain: 0,
      play(i, t, s) {
        const k = i % 16;
        if (i % 32 === 0) { pad([N.D2 + 12, N.Eb3, N.A3], t, s * 32, 0.03); bass(N.D2, t, s * 30, 0.1); }
        if (k === 0 || k === 6 || k === 10) taiko(t, k === 0 ? 0.3 : 0.16);
        if (k % 2 === 0) pluck([N.D4, N.D4, N.Eb4, N.D4, N.A3, N.D4, N.Bb3, N.A3][(k / 2) % 8], t, 0.06);
        if (k === 13) { const h = noiseHit(t, 0.3, 3200, 0.025, 'bandpass'); out(h.g, 0.6); h.s.start(t); }
        if (i % 64 === 40) flute(N.Eb5, t, s * 5, 0.035, true);
      }
    },
    // финал: тёплый лад, кото и флейта
    end: {
      bpm: 76, div: 2, len: 32, rain: 0.02,
      play(i, t, s) {
        const bar = Math.floor(i / 8) % 4, roots = [N.D3, N.G2, N.B2, N.A2];
        if (i % 8 === 0) { pad([roots[bar] + 12, roots[bar] + 16, roots[bar] + 19], t, s * 8, 0.03); bass(roots[bar] - 12, t, s * 7, 0.1); }
        const sc = [N.D4, N.E4, N.Fs4, N.A4, N.B4, N.D5, N.E5, N.Fs5];
        if (i % 2 === 0) koto(sc[Math.min(7, [0, 2, 3, 5, 4, 3, 2, 1][(i / 2) % 8] + (bar === 1 ? 1 : 0))], t, 0.045);
        if (i % 32 === 8) [[N.Fs5, 0, 1], [N.E5, 1, 1], [N.D5, 2, 2]].forEach(([n, d, l]) => flute(n, t + d * s * 2, l * s * 2, 0.04));
      }
    }
  };

  function tick() {
    if (!ctx || !track) return;
    const s = 60 / track.bpm / track.div;
    while (nextTime < ctx.currentTime + 0.25) {
      try { track.play(step, nextTime, s); } catch (e) { if (!track._warned) { track._warned = true; console.warn('music:', e); } }
      step = (step + 1) % (track.len * 8);
      nextTime += s;
    }
    if (track.storm && ctx.currentTime > thunderAt) { thunder(ctx.currentTime + 0.1); thunderAt = ctx.currentTime + 35 + Math.random() * 40; }
  }

  function play(name) {
    wanted = name;
    if (!ctx || ctx.state !== 'running') return;
    if (track === TRACKS[name]) return;
    const old = trackGain;
    if (old) { old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5); setTimeout(() => old.disconnect(), 3500); }
    track = TRACKS[name] || null;
    if (!track) { rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.6); return; }
    trackGain = ctx.createGain(); trackGain.gain.value = 0.0001; trackGain.connect(musicBus);
    trackGain.gain.setTargetAtTime(1, ctx.currentTime + 0.1, 0.6);
    rainGain.gain.setTargetAtTime(track.rain, ctx.currentTime, 0.8);
    step = 0; nextTime = ctx.currentTime + 0.15; thunderAt = ctx.currentTime + 12;
    track._m = null;
  }

  /* ---------- звуки интерфейса ---------- */
  function sfx(name) {
    if (!ctx || ctx.state !== 'running' || vol.sfx <= 0) return;
    const t = ctx.currentTime + 0.01;
    const tone = (f, at, dur, type, lvl) => { const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = f; const g = ctx.createGain(); env(g, at, 0.005, lvl || 0.12, dur); o.connect(g); g.connect(sfxBus); o.start(at); o.stop(at + dur + 0.05); };
    const nz = (at, dur, freq, lvl, type) => { const h = noiseHit(at, dur, freq, lvl, type); h.g.connect(sfxBus); h.s.start(at); };
    switch (name) {
      case 'click': tone(900, t, 0.04, 'square', 0.03); break;
      case 'tick': nz(t, 0.03, 3000, 0.12); tone(2200, t, 0.02, 'square', 0.02); break;
      case 'clunk': tone(90, t, 0.18, 'triangle', 0.25); nz(t, 0.08, 600, 0.12, 'lowpass'); break;
      case 'ok': [NOTE(74), NOTE(78), NOTE(81)].forEach((f, k) => tone(f, t + k * 0.09, 0.5, 'sine', 0.1)); break;
      case 'wrong': tone(110, t, 0.3, 'sawtooth', 0.06); tone(104, t + 0.05, 0.3, 'sawtooth', 0.05); break;
      case 'hint': tone(NOTE(69), t, 0.8, 'sine', 0.07); tone(NOTE(76), t + 0.12, 0.9, 'sine', 0.05); break;
      case 'page': nz(t, 0.18, 2500, 0.06, 'bandpass'); break;
      case 'scrape': nz(t, 0.06, 1200, 0.05, 'bandpass'); break;
      case 'boost': { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(60, t); o.frequency.exponentialRampToValueAtTime(420, t + 1.6); const g = ctx.createGain(); env(g, t, 0.1, 0.08, 0, 1.3, 0.4); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 2); break; }
      case 'whoosh': nz(t, 0.5, 900, 0.08, 'bandpass'); break;
      case 'boom': { const o = ctx.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.4); const g = ctx.createGain(); env(g, t, 0.005, 0.55, 1.6); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 1.8); nz(t, 2.6, 380, 0.5, 'lowpass'); nz(t + 0.05, 0.6, 1500, 0.2, 'bandpass'); break; }
      case 'alarm': [0, 0.36, 0.72].forEach(d => { tone(880, t + d, 0.16, 'square', 0.035); tone(660, t + d + 0.18, 0.16, 'square', 0.035); }); break;
      case 'beep': tone(1320, t, 0.06, 'square', 0.03); break;
      case 'n0': tone(NOTE(81), t, 0.3, 'triangle', 0.12); break;
      case 'n1': tone(NOTE(57), t, 0.35, 'square', 0.06); break;
      case 'n2': tone(NOTE(74), t, 0.12, 'sine', 0.12); tone(NOTE(74), t + 0.15, 0.12, 'sine', 0.12); break;
      case 'n3': nz(t, 0.3, 2400, 0.09, 'bandpass'); break;
      case 'punch': nz(t, 0.08, 500, 0.25, 'lowpass'); tone(80, t, 0.12, 'triangle', 0.2); break;
      case 'flash': nz(t, 0.6, 3000, 0.18); tone(2600, t, 0.5, 'sine', 0.04); break;
      case 'key': nz(t, 0.02, 4000, 0.05); break;
      case 'step': nz(t, 0.05, 700, 0.03, 'lowpass'); nz(t, 0.03, 3500, 0.012); break;
      case 'door': nz(t, 0.35, 500, 0.08, 'bandpass'); tone(150, t, 0.2, 'triangle', 0.06); break;
      case 'slide': nz(t, 0.18, 900, 0.07, 'bandpass'); tone(300, t + 0.12, 0.06, 'triangle', 0.08); break;
      case 'seal': tone(NOTE(62), t, 0.9, 'sine', 0.1); tone(NOTE(69), t + 0.06, 0.9, 'sine', 0.08); nz(t, 0.4, 5000, 0.05); break;
      case 'pyon': { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(1100, t + 0.12); const g = ctx.createGain(); env(g, t, 0.004, 0.14, 0.2); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.25); tone(NOTE(88), t + 0.13, 0.25, 'triangle', 0.05); break; }
      case 'sparkle': [88, 93, 97, 100].forEach((n, k) => tone(NOTE(n), t + k * 0.06, 0.35, 'sine', 0.05)); break;
      case 'boing': { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.2); o.frequency.exponentialRampToValueAtTime(220, t + 0.4); const g = ctx.createGain(); env(g, t, 0.005, 0.16, 0.45); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.5); break; }
      case 'shutter': nz(t, 0.05, 4500, 0.1); nz(t + 0.07, 0.08, 2500, 0.08); tone(1800, t + 0.02, 0.03, 'square', 0.02); break;
      case 'zap': { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.25); const g = ctx.createGain(); env(g, t, 0.003, 0.06, 0.25); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.3); break; }
    }
  }

  window.Sound = {
    unlock() {
      if (!init()) return;
      const go = () => { if (wanted && !track) play(wanted); };
      if (ctx.state === 'suspended') ctx.resume().then(go); else go();
    },
    play,
    sfx,
    setVolume(kind, v) { vol[kind] = Math.max(0, Math.min(1, v)); apply(); },
    get ready() { return !!ctx && ctx.state === 'running'; }
  };
})();
