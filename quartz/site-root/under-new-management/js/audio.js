// All sound is made on the spot: no audio files. Kitchen noises, gibberish voices, and a diner band that speeds up.
const VOICES = { dot: [165, 1], gus: [118, 1.15], marisol: [215, 1.15], brayden: [172, 1.35], terrence: [128, .85], colette: [196, .95], denny: [150, .8], ricky: [205, 1.4], lou: [88, .95], bev: [250, 1.3], inspector: [128, .9] };
const VOWELS = [[730, 1090], [530, 1840], [390, 1990], [570, 840], [300, 870], [660, 1720]];

// each kitchen's house band: chord roots over 12 bars, bass walk, stab chord, fast run, and how it swings
const BANDS = {
  diner:    { roots: [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7], walk: [0, 3, 5, 6, 7, 6, 5, 3], stab: [12, 15, 19, 22], run: [24, 27, 29, 30, 31, 30, 29, 27], swing: .22, wave: 'square', hits: [3, 7], key: 82.41 },
  taqueria: { roots: [0, 0, 7, 7, 7, 7, 0, 0, 5, 0, 7, 0], walk: [0, 7, 4, 7, 0, 7, 9, 7], stab: [12, 16, 19], run: [24, 28, 31, 33, 31, 28, 26, 28], swing: 0, wave: 'sawtooth', hits: [1, 3, 5, 7], key: 98 },
  italian:  { roots: [0, 0, 5, 5, 0, 0, 7, 7, 5, 0, 7, 0], walk: [0, 7, 3, 7, 0, 7, 8, 7], stab: [12, 15, 19], run: [24, 26, 27, 31, 32, 31, 27, 26], swing: .06, wave: 'triangle', hits: [2, 3, 6, 7], key: 87.31 },
  hibachi:  { roots: [0, 0, 0, 0, 5, 5, 0, 0, 7, 7, 0, 0], walk: [0, 7, 10, 7, 0, 5, 7, 12], stab: [12, 17, 19], run: [24, 27, 29, 31, 34, 31, 29, 27], swing: .04, wave: 'triangle', hits: [0, 3, 6], key: 92.5 },
  lodge:    { roots: [0, 0, 5, 0, 0, 0, 7, 7, 0, 5, 7, 0], walk: [0, 0, 7, 7, 0, 4, 7, 9], stab: [12, 16, 19, 24], run: [24, 28, 31, 24, 28, 31, 33, 31], swing: .1, wave: 'triangle', hits: [1, 3, 5, 7], key: 98 },
};
export class Sound {
  constructor() { this.on = true; this.musicOn = true; this.heat = 0; this.band = 'diner'; this.mode = 'menu'; this.cook = { grill: 0, fryer: 0, blender: 0, fire: 0 }; }
  start() { // must be called from a tap or click
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let x; try { x = this.ctx = new A(); } catch { return; }
    const comp = x.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.master = x.createGain(); this.master.gain.value = this.on ? .8 : 0; this.master.connect(comp); comp.connect(x.destination);
    this.sfx = this.bus(.75); this.music = this.bus(this.musicOn ? .34 : 0); this.voice = this.bus(.55);
    const b = this.noiseBuf = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = x.createBufferSource(), fl = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.sfx); s.start(); return g; };
    this.loops = { grill: loop('highpass', 4800, .6), fryer: loop('bandpass', 1500, 1.1), fire: loop('lowpass', 520, .7) };
    const o = x.createOscillator(), og = x.createGain(); o.type = 'sawtooth'; o.frequency.value = 108; og.gain.value = 0; const lf = x.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = 700; o.connect(lf); lf.connect(og); og.connect(this.sfx); o.start(); this.loops.blender = og;
    this.beat = 0; this.next = x.currentTime + .1; this.bpm = 92; this.timer = setInterval(() => this.schedule(), 40);
    x.resume?.().catch(() => {});
  }
  bus(v) { const g = this.ctx.createGain(); g.gain.value = v; g.connect(this.master); return g; }
  setOn(v) { this.on = v; if (this.ctx) this.master.gain.setTargetAtTime(v ? .8 : 0, this.ctx.currentTime, .03); }
  setMusic(v) { this.musicOn = v; if (this.ctx) this.music.gain.setTargetAtTime(v ? .34 : 0, this.ctx.currentTime, .08); }
  hush(v) { if (this.ctx) { if (v) this.ctx.suspend().catch(() => {}); else this.ctx.resume().catch(() => {}); } }
  update(c) { if (!this.ctx) return; const t = this.ctx.currentTime, L = this.loops, set = (g, v) => g.gain.setTargetAtTime(v, t, .12); set(L.grill, Math.min(.16, c.grill * .05) * (.85 + Math.random() * .3)); set(L.fryer, Math.min(.2, c.fryer * .1 + (c.pot || 0) * .035) * (.7 + Math.random() * .6)); set(L.blender, c.blender ? .05 : 0); set(L.fire, c.fire ? .5 : 0); }

  tone(f, dur, { type = 'sine', v = .3, at = 0, to = f, bus = this.sfx, a = .004 } = {}) { const x = this.ctx, t = x.currentTime + at, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02); }
  hiss(dur, { f = 2000, q = 1, type = 'bandpass', v = .3, at = 0, bus = this.sfx } = {}) { const x = this.ctx, t = x.currentTime + at, s = x.createBufferSource(), fl = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + dur + .02); }
  play(n, p = {}) {
    if (!this.ctx || !this.on || this.ctx.state !== 'running') return; const T = (f, d, o) => this.tone(f, d, o), H = (d, o) => this.hiss(d, o);
    switch (n) {
      case 'tap': T(520, .05, { type: 'triangle', v: .1 }); break;
      case 'grab': T(260, .08, { type: 'triangle', v: .2, to: 380 }); break;
      case 'drop': T(210, .09, { v: .28, to: 120 }); H(.04, { f: 900, v: .15 }); break;
      case 'plated': T(1850, .1, { v: .09 }); T(2600, .07, { v: .05 }); H(.03, { f: 3500, v: .1 }); break;
      case 'plate': T(2100, .16, { v: .1 }); T(3150, .12, { v: .05 }); break;
      case 'chop': H(.045, { f: 2400, v: .4, q: 2 }); T(170, .07, { v: .32, to: 90 }); break;
      case 'sear': H(.7, { f: 5200, type: 'highpass', v: .28 }); break;
      case 'ding': T(1568, .35, { v: .2 }); T(2093, .3, { v: .12, at: .07 }); break;
      case 'warn': for (let i = 0; i < 3; i++) T(880, .07, { type: 'square', v: .06, at: i * .12 }); break;
      case 'burnt': H(.5, { f: 700, v: .4, type: 'lowpass' }); T(160, .4, { type: 'sawtooth', v: .1, to: 70 }); break;
      case 'bell': T(2350, .9, { v: .24 }); T(4700 * 1.01, .5, { v: .08 }); T(3520, .6, { v: .07 }); break;
      case 'perfect': [1568, 1976, 2349, 3136].forEach((f, i) => T(f, .22, { type: 'triangle', v: .12, at: .05 + i * .055 })); break;
      case 'cash': H(.05, { f: 5000, v: .2 }); T(1318, .1, { type: 'square', v: .06, at: .04 }); T(1760, .3, { type: 'square', v: .06, at: .12 }); break;
      case 'ticket': for (let i = 0; i < 7; i++) H(.028, { f: 2900 + (i % 2) * 700, v: .16, q: 6, at: i * .043 }); break;
      case 'bump': T(130, .1, { type: 'square', v: .08, to: 90 }); break;
      case 'walkout': T(392, .22, { type: 'triangle', v: .2, to: 330 }); T(294, .4, { type: 'triangle', v: .2, at: .2, to: 220 }); break;
      case 'fire': for (let i = 0; i < 4; i++) T(740, .16, { type: 'sawtooth', v: .1, at: i * .22, to: 980 }); break;
      case 'show': H(.9, { f: 480, type: 'lowpass', v: .9 }); T(180, .7, { type: 'sawtooth', v: .07, to: 620 }); for (let i = 0; i < 26; i++) H(.03, { f: 1500 + (i * 397) % 1600, v: .13, q: 1.4, at: .35 + i * .035 + Math.random() * .03 }); break;
      case 'douse': H(.9, { f: 3000, type: 'highpass', v: .35 }); break;
      case 'wash': H(.22, { f: 1100, v: .16, q: .8 }); T(700, .06, { v: .06, to: 1200, at: .1 }); break;
      case 'poweroff': T(420, 1.1, { type: 'sawtooth', v: .13, to: 32 }); break;
      case 'poweron': T(60, .4, { type: 'sawtooth', v: .12, to: 240 }); T(1200, .1, { type: 'square', v: .05, at: .35 }); break;
      case 'step': H(.03, { f: 480, v: .07, q: 1.5 }); break;
      case 'ok': T(988, .1, { type: 'triangle', v: .2 }); T(1319, .2, { type: 'triangle', v: .2, at: .09 }); break;
      case 'bad': T(311, .16, { type: 'square', v: .08 }); T(233, .3, { type: 'square', v: .08, at: .15 }); break;
      case 'stamp': H(.08, { f: 260, type: 'lowpass', v: .9 }); T(85, .22, { v: .6, to: 40 }); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => { T(f, .5, { type: 'triangle', v: .16, at: i * .1 }); }); break;
      case 'card': H(.09, { f: 1800, v: .18, q: .7 }); T(440, .08, { type: 'triangle', v: .1, to: 660 }); break;
    }
  }
  speak(who, text) { // nonsense syllables shaped by a voice, one burst per syllable
    if (!this.ctx || !this.on || this.ctx.state !== 'running') return; const x = this.ctx, [base, rate] = VOICES[who] || [140, 1], n = Math.max(2, Math.min(9, Math.round(text.length / 3.6))), loud = /[A-Z]{3}|!/.test(text) ? 1.25 : .9; let t = x.currentTime + .02;
    for (let i = 0; i < n; i++) {
      const d = (.085 + Math.random() * .06) / rate, o = x.createOscillator(), g = x.createGain(), [f1, f2] = VOWELS[Math.floor(Math.random() * VOWELS.length)], pitch = base * loud * (1.18 - .32 * i / n + (Math.random() - .5) * .22);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(pitch * 1.06, t); o.frequency.linearRampToValueAtTime(pitch * .92, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * loud, t + .015); g.gain.setValueAtTime(.5 * loud, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d);
      for (const [f, q, v] of [[f1, 7, 1], [f2, 9, .6], [2700, 6, .16]]) { const b = x.createBiquadFilter(), bg = x.createGain(); b.type = 'bandpass'; b.frequency.value = f * (base > 190 ? 1.14 : 1); b.Q.value = q; bg.gain.value = v; o.connect(b); b.connect(bg); bg.connect(g); }
      g.connect(this.voice); o.start(t); o.stop(t + d + .02); if (Math.random() < .55) this.hiss(.03, { f: 3000 + Math.random() * 2500, v: .1, at: t - x.currentTime, bus: this.voice }); t += d * (1.05 + Math.random() * .3) + (Math.random() < .18 ? .06 : 0);
    }
  }

  // ---------- the band ----------
  schedule() {
    const x = this.ctx; if (x.state !== 'running') { this.next = x.currentTime + .05; return; } if (this.next < x.currentTime - .3) this.next = x.currentTime + .05;
    while (this.next < x.currentTime + .14) {
      const goal = this.mode === 'rush' ? 104 + this.heat * 76 : 88; this.bpm += (goal - this.bpm) * .06; const e = 30 / this.bpm, q = BANDS[this.band].swing, sw = this.beat % 2 ? e * (1 - q) : e * (1 + q);
      if (this.musicOn && this.on) this.note(this.beat, this.next - x.currentTime, e); this.next += sw; this.beat = (this.beat + 1) % 96;
    }
  }
  note(b, at, e) { // 12 bars of 8 swung eighths
    const bar = Math.floor(b / 8), i = b % 8, B = BANDS[this.band], root = B.roots[bar], h = this.mode === 'rush' ? this.heat : 0, rush = this.mode === 'rush', m = n => B.key * Math.pow(2, n / 12), M = this.music, o = { bus: M, at };
    const walk = B.walk;
    if (i % 2 === 0) this.tone(m(root + walk[(i / 2 + (bar % 2) * 4) % 8]), e * 1.7, { ...o, type: 'triangle', v: .62 }); else if (h > .55) this.tone(m(root), e * .7, { ...o, type: 'triangle', v: .35 });
    if (i === 2 || i === 6) this.hiss(.13, { ...o, f: 1900, v: rush ? .34 : .16, q: .6 }); if (i === 0 || h > .4 && i === 4) this.tone(105, .14, { ...o, v: .5, to: 45 });
    if (rush || i % 2 === 0) this.hiss(.035, { ...o, f: 8200, type: 'highpass', v: i % 2 ? .07 : .13 });
    if (B.hits.includes(i) && (i === 3 || h > .25) && (rush || bar % 2 === 0)) for (const n of B.stab) this.tone(m(root + n), .13, { ...o, type: B.wave, v: B.wave === 'square' ? .055 : B.wave === 'sawtooth' ? .04 : .1 });
    if (h > .5) { this.tone(m(root + B.run[(b * 3 + bar) % 8]), .1, { ...o, type: 'square', v: .05 + h * .03 }); }
    if (h > .8 && i % 2) this.tone(m(root + 36), .06, { ...o, type: 'sawtooth', v: .035 });
    if (!rush && bar % 4 === 1 && i === 4) this.tone(m(root + 22), .9, { ...o, type: 'sine', v: .12, to: m(root + 19) });
  }
}
