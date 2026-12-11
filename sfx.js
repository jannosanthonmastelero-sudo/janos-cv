// Amusement-park sound set (Web Audio, no files): a soft music-box theme that loops forever,
// wooden chain-lift ratchet ticks, gentle whooshes, and warm bell chimes for wins.
const sfx = (() => {
  let ac, bus, mus, delay;
  function get() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5000;
      const comp = ac.createDynamicsCompressor(); bus = ac.createGain(); bus.gain.value = 0.55;
      bus.connect(lp); lp.connect(comp); comp.connect(ac.destination);
      // music bus with a soft echo, kept quieter than the effects
      mus = ac.createGain(); mus.gain.value = 0.5; mus.connect(bus);
      delay = ac.createDelay(1); delay.delayTime.value = 0.3;
      const fb = ac.createGain(); fb.gain.value = 0.32; const dl = ac.createBiquadFilter(); dl.type = "lowpass"; dl.frequency.value = 2200;
      mus.connect(delay); delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(bus);
    }
    return ac;
  }
  function tone(f, d = 0.15, o = {}) {
    const { type = "sine", v = 0.1, to = f, delay: dly = 0, att = 0.012, out } = o;
    const a = get(), s = a.currentTime + dly, osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f, s);
    if (to !== f) osc.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + att);
    g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    osc.connect(g).connect(out || bus); osc.start(s); osc.stop(s + d + 0.03);
  }
  const bell = (f, d = 0.55, v = 0.09, delay = 0) => {
    tone(f, d, { v, delay }); tone(f * 2.01, d * 0.6, { v: v * 0.3, delay }); tone(f * 3, d * 0.3, { v: v * 0.1, delay });
  };
  function noise(d, v, freq, q, delay = 0, sweep = freq) {   // filtered noise: ticks and wind
    const a = get(), n = (a.sampleRate * d) | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), z = a.currentTime + delay;
    s.buffer = b; f.type = "bandpass"; f.Q.value = q;
    f.frequency.setValueAtTime(freq, z); f.frequency.exponentialRampToValueAtTime(sweep, z + d);
    g.gain.setValueAtTime(0.0001, z); g.gain.linearRampToValueAtTime(v, z + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, z + d);
    s.connect(f).connect(g).connect(bus); s.start(z);
  }
  const notes = (arr, gap = 0.1, v = 0.08) => arr.forEach((f, i) => bell(f, 0.6, v, i * gap));

  // ---- Background music box (loops forever, starts on first interaction) ----
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);          // MIDI -> Hz
  const chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];   // C  Am  F  G
  const lead = [                                              // one 8-step phrase per chord (0 = rest)
    [76, 0, 79, 0, 76, 74, 72, 0], [72, 0, 76, 0, 74, 72, 71, 0],
    [72, 0, 77, 0, 76, 74, 72, 0], [74, 0, 71, 0, 74, 77, 79, 0],
  ];
  const BEAT = 0.34; let step = 0, nextT = 0, timer = 0;
  function box(m, t, v) {                                     // music-box pluck
    const f = N(m);
    tone(f, 1.1, { v, delay: t - ac.currentTime, att: 0.004, out: mus });
    tone(f * 4, 0.25, { v: v * 0.22, delay: t - ac.currentTime, att: 0.002, out: mus });
  }
  function schedule() {
    while (nextT < ac.currentTime + 0.6) {
      const bar = Math.floor(step / 8) % 4, i = step % 8, c = chords[bar];
      box(c[[0, 1, 2, 1, 0, 1, 2, 1][i]] + 12, nextT, 0.035);                 // arpeggio
      if (i === 0) box(c[0] - 12, nextT, 0.06);                                // bass note on the bar
      if (lead[bar][i]) box(lead[bar][i], nextT, 0.05);                       // melody
      nextT += BEAT; step++;
    }
  }
  function startMusic() {
    if (timer || window.top !== window) return;               // only the main page plays music
    nextT = ac.currentTime + 0.2; schedule(); timer = setInterval(schedule, 200);
  }

  const api = {
    click: () => tone(520, 0.09, { to: 380, v: 0.06 }),
    hover: () => {},
    key: () => tone(700, 0.05, { v: 0.045, type: "triangle" }),
    clack: () => noise(0.035, 0.18, 1800, 3),                  // chain-lift ratchet tick
    whoosh: () => noise(0.9, 0.05, 350, 0.8, 0, 1800),
    launch: () => { noise(1, 0.06, 300, 0.8, 0, 2200); tone(262, 0.9, { to: 523, v: 0.04, type: "triangle" }); },
    shake: () => [0, 0.17, 0.34].forEach((d) => tone(190, 0.09, { to: 120, v: 0.08, delay: d })),
    win: () => notes([523, 659, 784, 1047]),
    lose: () => { tone(330, 0.3, { to: 260, v: 0.07, type: "triangle" }); tone(247, 0.45, { to: 196, v: 0.07, type: "triangle", delay: 0.18 }); },
    draw: () => { tone(440, 0.12, { v: 0.06, type: "triangle" }); tone(440, 0.14, { v: 0.06, type: "triangle", delay: 0.15 }); },
    fanfare: () => { notes([523, 659, 784, 1047, 1319], 0.11, 0.08); [523, 784, 1047].forEach((f) => bell(f, 1.1, 0.06, 0.65)); },
    eq: () => { bell(784, 0.35, 0.07); bell(1047, 0.45, 0.07, 0.08); },
    rumble: () => {},
  };
  const unlock = () => { try { get().resume().then(startMusic); } catch (e) {} };
  ["pointerdown", "keydown", "touchend", "click"].forEach((ev) => addEventListener(ev, unlock, { passive: true }));
  document.addEventListener("visibilitychange", () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
  return api;
})();
