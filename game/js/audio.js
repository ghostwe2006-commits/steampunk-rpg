// Música e efeitos feitos na hora com Web Audio, sem arquivos.
const Sound = (() => {
  let ac, out, mus, timer, song = null, step = 0, next = 0, on = true;
  const f = n => 440 * 2 ** ((n - 69) / 12);
  function start() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; mus.connect(lp); lp.connect(out); timer = setInterval(tick, 60); }
  function note(n, t, d, type, v, dst) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst || mus); o.start(t); o.stop(t + d + .02); }
  function noise(t, d, v, fr, dst) { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = fr; q.Q.value = .7; s.buffer = b; g.gain.value = v; s.connect(q); q.connect(g); g.connect(dst || out); s.start(t); }
  const SONGS = {
    titulo: { sp: .27, ch: [[45, 60, 64, 69, 71], [41, 60, 65, 69, 72], [48, 60, 64, 67, 71], [43, 59, 62, 67, 69]], ar: [1, 2, 3, 4, 3, 2, 3, 2], mel: [76, 0, 0, 74, 72, 0, 71, 0, 72, 0, 0, 69, 0, 0, 0, 0, 67, 0, 0, 69, 71, 0, 72, 0, 74, 0, 0, 71, 0, 0, 0, 0] },
    cidade: { sp: .21, ch: [[48, 60, 64, 67, 72], [45, 60, 64, 69, 72], [41, 60, 65, 69, 72], [43, 59, 62, 67, 74]], ar: [1, 3, 2, 4, 1, 3, 2, 3], mel: [79, 0, 76, 0, 0, 0, 74, 72, 76, 0, 0, 0, 0, 0, 0, 0, 77, 0, 76, 0, 72, 0, 69, 0, 71, 0, 74, 0, 0, 0, 0, 0], tick: 1 },
    noite: { sp: .3, ch: [[45, 57, 60, 64, 69], [40, 55, 59, 64, 67], [41, 57, 60, 65, 69], [40, 56, 59, 62, 68]], ar: [1, 2, 3, 2, 4, 2, 3, 2], mel: [0, 0, 76, 0, 0, 0, 75, 0, 76, 0, 0, 0, 0, 0, 0, 0] },
    luta: { sp: .15, ch: [[45, 57, 60, 64, 69], [43, 55, 59, 62, 67], [41, 57, 60, 65, 69], [40, 56, 59, 64, 68]], ar: [1, 3, 2, 3, 4, 3, 2, 3], mel: [69, 0, 72, 0, 76, 0, 74, 72, 71, 0, 0, 67, 71, 0, 74, 0, 72, 0, 69, 0, 77, 0, 76, 72, 71, 0, 68, 0, 71, 0, 76, 0], drum: 1 },
    chefe: { sp: .135, ch: [[38, 50, 53, 57, 62], [36, 48, 52, 55, 60], [34, 50, 53, 58, 62], [33, 49, 52, 57, 61]], ar: [1, 1, 3, 1, 4, 1, 3, 2], mel: [74, 0, 0, 77, 0, 76, 0, 74, 72, 0, 0, 76, 0, 74, 0, 72, 70, 0, 0, 74, 0, 77, 0, 82, 81, 0, 80, 0, 81, 0, 0, 0], drum: 2 },
    viagem: { sp: .24, ch: [[41, 57, 60, 65, 69], [43, 59, 62, 67, 71], [45, 60, 64, 69, 72], [48, 60, 64, 67, 72]], ar: [1, 2, 3, 4, 3, 2, 4, 2], mel: [72, 0, 0, 76, 0, 0, 77, 0, 79, 0, 0, 0, 74, 0, 0, 0, 76, 0, 0, 72, 0, 0, 69, 0, 67, 0, 0, 0, 0, 0, 0, 0] },
    vila: { sp: .25, ch: [[43, 58, 62, 67, 70], [41, 57, 60, 65, 69], [39, 55, 58, 63, 67], [38, 54, 57, 62, 66]], ar: [1, 3, 2, 3, 1, 4, 2, 3], mel: [74, 0, 0, 0, 70, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0, 67, 0, 70, 0, 74, 0, 0, 0, 73, 0, 0, 0, 0, 0, 0, 0], tick: 1 },
    mata: { sp: .32, ch: [[45, 59, 64, 69, 76], [41, 57, 64, 69, 72], [38, 57, 62, 65, 72], [40, 56, 59, 64, 71]], ar: [1, 0, 3, 2, 4, 0, 3, 2], mel: [0, 0, 0, 83, 0, 0, 81, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 77, 0, 0, 76, 0, 0, 0, 71, 0, 0, 0, 0, 0] },
    tensa: { sp: .34, ch: [[36, 48, 54, 60, 63], [35, 47, 53, 59, 62], [37, 49, 55, 61, 64], [34, 46, 52, 58, 61]], ar: [1, 0, 2, 0, 3, 0, 2, 4], mel: [0, 0, 0, 0, 75, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0] },
    zona: { sp: .36, ch: [[45, 60, 64, 67, 72], [44, 59, 62, 65, 71], [41, 57, 60, 65, 69], [40, 56, 59, 62, 68]], ar: [1, 0, 3, 0, 2, 0, 4, 0], mel: [79, 0, 0, 76, 0, 0, 0, 0, 0, 0, 74, 72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0] },
    ruptura: { sp: .5, ch: [[33, 45, 51, 57, 63], [32, 44, 50, 56, 62]], ar: [1, 0, 2, 0, 3, 0, 4, 0], mel: [0, 0, 0, 0, 75, 0, 0, 74] },
  };
  function tick() {
    if (!song || ac.state !== 'running') return; const s = SONGS[song]; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const c = s.ch[(step / 8 | 0) % s.ch.length], a = s.ar[step % 8], m = s.mel[step % s.mel.length];
      if (step % 8 === 0) note(c[0], next, s.sp * 7.5, 'triangle', .3); if (s.drum && step % 8 === 4) note(c[0], next, s.sp * 3, 'triangle', .22);
      if (a) note(c[a], next, s.sp * 2.4, 'triangle', .1); if (m) { note(m, next, s.sp * 3.6, s.drum ? 'square' : 'sine', s.drum ? .05 : .15); if (!s.drum) note(m + 12, next, s.sp * 1.6, 'sine', .035); }
      if (s.tick && step % 2 === 0) noise(next, .02, .05, 5200, mus); if (s.drum) { if (step % 4 === 0) note(28, next, .12, 'sine', .5); if (step % 8 === 4) noise(next, .1, .22, 1800, mus); if (s.drum > 1 && step % 2) noise(next, .03, .08, 6000, mus); }
      next += s.sp; step++;
    }
  }
  const FX = {
    fala: t => note(66 + Math.random() * 5, t, .03, 'square', .025, out), ok: t => { note(76, t, .07, 'square', .06, out); note(83, t + .05, .1, 'square', .05, out); }, move: t => note(70, t, .04, 'square', .04, out), porta: t => { noise(t, .16, .3, 420); note(40, t + .05, .12, 'triangle', .3, out); },
    golpe: t => { noise(t, .12, .55, 900); note(38, t, .14, 'triangle', .45, out); }, critico: t => { noise(t, .2, .7, 1500); note(34, t, .2, 'square', .16, out); note(88, t, .25, 'sine', .12, out); }, eter: t => { for (let i = 0; i < 6; i++) note(72 + i * 4, t + i * .035, .22, 'sine', .1, out); }, sangue: t => { note(45, t, .4, 'sawtooth', .09, out); note(39, t + .08, .4, 'sawtooth', .09, out); },
    cura: t => [72, 76, 79, 84].forEach((n, i) => note(n, t + i * .07, .3, 'sine', .13, out)), bloqueio: t => { note(91, t, .14, 'square', .08, out); noise(t, .05, .3, 4200); }, vapor: t => noise(t, .7, .4, 3200), dano: t => { note(44, t, .16, 'square', .12, out); noise(t, .1, .35, 600); }, item: t => [76, 80, 83, 88].forEach((n, i) => note(n, t + i * .06, .2, 'triangle', .15, out)),
    missao: t => [67, 71, 74, 79].forEach((n, i) => note(n, t + i * .09, .4, 'triangle', .16, out)), vitoria: t => [60, 64, 67, 72, 67, 72, 76].forEach((n, i) => note(n, t + i * .11, .35, 'square', .07, out)), sirene: t => { for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(260, t + i * .9); o.frequency.linearRampToValueAtTime(520, t + i * .9 + .45); o.frequency.linearRampToValueAtTime(260, t + i * .9 + .9); g.gain.value = .07; o.connect(g); g.connect(out); o.start(t + i * .9); o.stop(t + i * .9 + .9); } },
    ruptura: t => { noise(t, 2.4, .9, 160); note(26, t, 2.6, 'sawtooth', .25, out); note(32, t, 2.2, 'square', .1, out); }, trem: t => { note(69, t, .8, 'square', .035, out); note(72, t, .8, 'square', .035, out); note(75, t, .8, 'square', .03, out); },
  };
  return { start, play: s => { if (song !== s) { song = s; step = 0; next = 0; } }, stop: () => { song = null; }, fx: k => { if (ac && on && FX[k]) FX[k](ac.currentTime + .005); }, toggle: v => { on = v == null ? !on : v; if (out) out.gain.value = on ? .5 : 0; return on; }, get on() { return on; } };
})();
