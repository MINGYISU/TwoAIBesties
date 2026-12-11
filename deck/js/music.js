/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Background music, synthesized live with WebAudio (no audio files), like the sound effects.
   A slide opts in with `music: "cue"`; a beat can switch mid-step with ctx.music("cue") / ctx.music(null).
   M toggles music; S (all sound) silences it too.

   A cue is a little step sequencer: 16 steps (16th notes) per bar, `bars` long, looping
   (an optional `intro` of N bars plays once). Its build(T) writes the score:
     T.n(inst, step, notes, lenSteps, vel, opts)   one note or chord ("C4" or ["C4", "E4"])
     T.mel(inst, "A4:6 C5:2 E5:8 | …", step0, vel)  a melody: note:len in 16ths, "-" = rest, "|" = bar line */
(function () {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => {
    if (typeof n === "number") return n;
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
    if (!m) throw new Error("music: bad note " + n);
    return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const notes = (x) => (Array.isArray(x) ? x : typeof x === "number" ? [x] : x.split(/[\s+]+/)).filter((n) => n !== "").map(midi);

  /** Master music level: a quiet bed under the talking blips (cues land around -38 dBFS RMS; requiem and credits a touch louder. Raise/lower this to taste). */
  const LEVEL = 0.055;

  // ---------- Shared per-AudioContext resources (noise, pulse waves, bus, reverb) ----------
  const shared = new WeakMap();
  function res(ac) {
    let r = shared.get(ac);
    if (r) return r;
    r = {};
    const len = ac.sampleRate * 4;
    r.noise = ac.createBuffer(1, len, ac.sampleRate);
    const d = r.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // NES-style pulse waves (duty 25% and 12.5%)
    const pulse = (duty) => {
      const N = 48, re = new Float32Array(N), im = new Float32Array(N);
      for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
      return ac.createPeriodicWave(re, im);
    };
    r.p25 = pulse(0.25);
    r.p12 = pulse(0.125);

    r.bus = ac.createGain();
    r.bus.gain.value = LEVEL;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.3;
    r.bus.connect(comp).connect(ac.destination);

    // Reverb: generated impulse (decaying noise), darkened a little.
    r.verbIn = ac.createBiquadFilter();
    r.verbIn.type = "lowpass";
    r.verbIn.frequency.value = 4200;
    const verb = ac.createConvolver();
    const n = Math.floor(ac.sampleRate * 3.2);
    const ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const x = ir.getChannelData(c);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    }
    verb.buffer = ir;
    r.verbIn.connect(verb).connect(r.bus);
    shared.set(ac, r);
    return r;
  }

  // ---------- Building blocks ----------
  function osc(ac, type, f, t, end, detune = 0) {
    const o = ac.createOscillator();
    if (typeof type === "string") o.type = type;
    else o.setPeriodicWave(type);
    o.frequency.value = f;
    if (detune) o.detune.value = detune;
    o.start(t);
    o.stop(end);
    return o;
  }
  function noiseSrc(ac, t, dur) {
    const s = ac.createBufferSource();
    s.buffer = res(ac).noise;
    s.start(t, Math.random() * 3, dur);
    return s;
  }
  function filter(ac, type, f, q = 0.7) {
    const b = ac.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  }
  function gain(ac, v) {
    const g = ac.createGain();
    g.gain.value = v;
    return g;
  }
  /** ADSR-ish envelope. sus is a fraction of v; decay/rel are ~time to settle (seconds). */
  function voice(ac, out, t, d, v, { a = 0.005, decay = 0.5, sus = 0.5, rel = 0.15 } = {}) {
    const g = ac.createGain();
    const on = Math.max(d, a);
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    if (sus !== 1) g.gain.setTargetAtTime(v * sus, t + a, decay / 3);
    g.gain.setTargetAtTime(0, t + on, rel / 3);
    g.connect(out);
    return { g, end: t + on + rel * 1.6 };
  }
  const cleanup = (src, ...nodes) => (src.onended = () => nodes.forEach((n) => n.disconnect()));

  // ---------- Instruments: fn(ac, out, time, freq, seconds, velocity) ----------
  const INST = {
    /** Mellow electric piano (sine body + a short bell "tine"). */
    ep(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.006, decay: 1.4, sus: 0.25, rel: 0.35 });
      const o = osc(ac, "sine", f, t, end);
      o.connect(g);
      const tine = ac.createGain();
      tine.gain.setValueAtTime(0.35, t);
      tine.gain.setTargetAtTime(0, t, 0.05);
      osc(ac, "sine", f * 4, t, end).connect(tine).connect(g);
      const h = gain(ac, 0.12);
      osc(ac, "triangle", f * 2, t, end).connect(h).connect(g);
      cleanup(o, g);
    },
    /** Vibraphone: sine with motor tremolo. */
    vibes(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.004, decay: 2.6, sus: 0, rel: 0.5 });
      const trem = gain(ac, 0.75);
      const lfo = osc(ac, "sine", 5.2, t, end);
      lfo.connect(gain(ac, 0.25)).connect(trem.gain);
      const o = osc(ac, "sine", f, t, end);
      o.connect(trem).connect(g);
      const h = gain(ac, 0.06);
      osc(ac, "sine", f * 4, t, end).connect(h).connect(trem);
      cleanup(o, g);
    },
    /** Soft piano: a few slightly stretched partials; the high ones fade first, low notes ring longer. */
    piano(ac, out, t, f, d, v) {
      const ring = Math.max(1.2, 5 - Math.log2(f / 110) * 0.9);
      const { g, end } = voice(ac, out, t, d, v, { a: 0.004, decay: ring, sus: 0, rel: 0.6 });
      let first;
      [[1, 1], [2, 0.35], [3, 0.14], [4, 0.06], [5, 0.03]].forEach(([k, amp]) => {
        const hg = ac.createGain();
        hg.gain.setValueAtTime(amp, t);
        hg.gain.setTargetAtTime(0, t, ring / (2.5 * k));
        const o = osc(ac, "sine", f * k * (1 + 0.0003 * k * k), t, end);
        o.connect(hg).connect(g);
        first = first || o;
      });
      const ham = noiseSrc(ac, t, 0.03);
      const hf = filter(ac, "bandpass", Math.min(6000, f * 6), 1);
      const hg = gain(ac, 0.04);
      ham.connect(hf).connect(hg).connect(g);
      cleanup(first, g);
    },
    /** Warm string/synth pad: two detuned saws through a lowpass, slow swell. */
    pad(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.9, sus: 1, rel: 1.6 });
      const lp = filter(ac, "lowpass", Math.min(2200, f * 3), 0.3);
      lp.connect(g);
      const o = osc(ac, "sawtooth", f, t, end, -7);
      o.connect(lp);
      osc(ac, "sawtooth", f, t, end, 7).connect(lp);
      cleanup(o, g);
    },
    /** Breathy flute / ocarina with a lazy vibrato. */
    flute(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.09, decay: 1, sus: 0.8, rel: 0.4 });
      const o = osc(ac, "sine", f, t, end);
      const vib = osc(ac, "sine", 4.6, t, end);
      const depth = ac.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.007, t + 0.5);
      vib.connect(depth).connect(o.frequency);
      o.connect(g);
      const h = gain(ac, 0.07);
      osc(ac, "triangle", f * 2, t, end).connect(h).connect(g);
      const br = noiseSrc(ac, t, end - t);
      const bf = filter(ac, "bandpass", f * 2, 2);
      br.connect(bf).connect(gain(ac, 0.05)).connect(g);
      cleanup(o, g);
    },
    /** Harp-ish pluck. */
    pluck(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.003, decay: 0.9, sus: 0, rel: 0.25 });
      const o = osc(ac, "triangle", f, t, end);
      o.connect(g);
      const h = ac.createGain();
      h.gain.setValueAtTime(0.3, t);
      h.gain.setTargetAtTime(0, t, 0.06);
      osc(ac, "sine", f * 2, t, end).connect(h).connect(g);
      cleanup(o, g);
    },
    /** Music box. */
    bell(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, Math.max(d, 1.2), v, { a: 0.002, decay: 1.6, sus: 0, rel: 0.4 });
      const o = osc(ac, "sine", f, t, end);
      o.connect(g);
      const h = ac.createGain();
      h.gain.setValueAtTime(0.25, t);
      h.gain.setTargetAtTime(0, t, 0.12);
      osc(ac, "sine", f * 3, t, end).connect(h).connect(g);
      cleanup(o, g);
    },
    /** Round, soft bass. */
    bass(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.01, decay: 0.5, sus: 0.55, rel: 0.1 });
      const lp = filter(ac, "lowpass", 700, 0.5);
      lp.connect(g);
      const o = osc(ac, "sine", f, t, end);
      o.connect(lp);
      osc(ac, "triangle", f, t, end).connect(gain(ac, 0.5)).connect(lp);
      cleanup(o, g);
    },
    /** NES triangle bass. */
    tri(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d * 0.92, v, { a: 0.002, sus: 1, rel: 0.02 });
      const o = osc(ac, "triangle", f, t, end);
      o.connect(g);
      cleanup(o, g);
    },
    /** NES pulse lead (25%), vibrato on held notes. */
    pulse(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d * 0.94, v, { a: 0.003, decay: 0.3, sus: 0.65, rel: 0.05 });
      const o = osc(ac, res(ac).p25, f, t, end);
      if (d > 0.3) {
        const vib = osc(ac, "sine", 6, t, end);
        const depth = ac.createGain();
        depth.gain.setValueAtTime(0, t + 0.15);
        depth.gain.linearRampToValueAtTime(f * 0.009, t + 0.35);
        vib.connect(depth).connect(o.frequency);
      }
      o.connect(g);
      cleanup(o, g);
    },
    /** Thin 12.5% pulse for chiptune arpeggios. */
    arp(ac, out, t, f, d, v) {
      const { g, end } = voice(ac, out, t, d, v, { a: 0.002, decay: 0.12, sus: 0.35, rel: 0.03 });
      const o = osc(ac, res(ac).p12, f, t, end);
      o.connect(g);
      cleanup(o, g);
    },
    kick(ac, out, t, f, d, v) {
      const g = gain(ac, 0);
      g.gain.setValueAtTime(v, t);
      g.gain.setTargetAtTime(0, t + 0.01, 0.06);
      const o = osc(ac, "sine", 140, t, t + 0.35);
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
      o.connect(g).connect(out);
      cleanup(o, g);
    },
    snare(ac, out, t, f, d, v) {
      const g = gain(ac, 0);
      g.gain.setValueAtTime(v, t);
      g.gain.setTargetAtTime(0, t + 0.005, 0.045);
      const n = noiseSrc(ac, t, 0.25);
      n.connect(filter(ac, "bandpass", 2200, 0.7)).connect(g).connect(out);
      const tg = gain(ac, 0);
      tg.gain.setValueAtTime(v * 0.6, t);
      tg.gain.setTargetAtTime(0, t, 0.03);
      const o = osc(ac, "triangle", 190, t, t + 0.15);
      o.frequency.exponentialRampToValueAtTime(130, t + 0.1);
      o.connect(tg).connect(out);
      cleanup(n, g);
      cleanup(o, tg);
    },
    hat(ac, out, t, f, d, v) {
      const g = gain(ac, 0);
      g.gain.setValueAtTime(v, t);
      g.gain.setTargetAtTime(0, t + 0.002, 0.014);
      const n = noiseSrc(ac, t, 0.09);
      n.connect(filter(ac, "highpass", 7500, 0.7)).connect(g).connect(out);
      cleanup(n, g);
    },
    /** Brushed snare / shaker swish. */
    brush(ac, out, t, f, d, v) {
      const g = gain(ac, 0);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.02);
      g.gain.setTargetAtTime(0, t + 0.025, 0.04);
      const n = noiseSrc(ac, t, 0.2);
      n.connect(filter(ac, "bandpass", 4200, 0.5)).connect(g).connect(out);
      cleanup(n, g);
    },
    /** A little bird: two quick upward chirps. */
    chirp(ac, out, t, f, d, v) {
      [0, 0.09].forEach((dt, k) => {
        const tt = t + dt;
        const { g, end } = voice(ac, out, tt, 0.05, v, { a: 0.004, decay: 0.05, sus: 0.4, rel: 0.03 });
        const o = osc(ac, "sine", f, tt, end);
        o.frequency.setValueAtTime(f * (1 + k * 0.06), tt);
        o.frequency.exponentialRampToValueAtTime(f * 1.5, tt + 0.06);
        o.connect(g);
        cleanup(o, g);
      });
    },
  };

  // ---------- Score builder ----------
  function builder(ev) {
    const T = {
      n(inst, s, ns, len, v = 1, o = {}) {
        ev.push(Object.assign({ s, inst, m: notes(ns), d: len, v }, o));
      },
      hit(inst, s, v = 1) {
        ev.push({ s, inst, m: [60], d: 1, v });
      },
      /** o.tr transposes by semitones; other o fields (echo, roll…) go on each note. */
      mel(inst, str, s0 = 0, v = 1, o = {}) {
        const { tr = 0, ...extra } = o;
        let s = s0;
        str.split("|").forEach((bar, bi) => {
          let sum = 0;
          bar.trim().split(/\s+/).filter(Boolean).forEach((tok) => {
            const [n, len] = tok.split(":");
            if (n !== "-") T.n(inst, s, notes(n).map((m) => m + tr), +len, v, extra);
            s += +len;
            sum += +len;
          });
          if (sum !== 16) console.warn(`music: ${inst} bar ${bi + 1} is ${sum}/16 steps`);
        });
        return s;
      },
    };
    return T;
  }

  /** NES-style backing band: triangle octave bass, 16th-note pulse arpeggio, kick/snare/hats.
      CH[name] = [bass root, triad]; a prog entry can be an array to split the bar (e.g. ["C", "D"]). */
  function chipBand(T, CH, prog, { tri = 0.42, arp = 0.045, drums = 1 } = {}) {
    prog.forEach((c, b) => {
      const parts = Array.isArray(c) ? c : [c];
      const len = 16 / parts.length;
      parts.forEach((p, k) => {
        const [root, triad] = CH[p];
        const s = b * 16 + k * len;
        const r = midi(root);
        for (let j = 0; j < len / 2; j++) T.n("tri", s + j * 2, r + (j % 2 ? 12 : 0), 2, tri);
        const tones = notes(triad);
        for (let j = 0; j < len; j++) T.n("arp", s + j, tones[j % 3] + 12, 1, arp);
      });
      const s = b * 16;
      T.hit("kick", s, 0.7 * drums); T.hit("kick", s + 8, 0.6 * drums);
      if (b % 2) T.hit("kick", s + 10, 0.45 * drums);
      T.hit("snare", s + 4, 0.32 * drums); T.hit("snare", s + 12, 0.32 * drums);
      for (let j = 0; j < 16; j += 2) T.hit("hat", s + j, (j % 4 ? 0.07 : 0.11) * drums);
    });
  }

  /** The first-date tune (F major, 16 bars over F Dm Gm C7 | Am D7 Gm-C7 F, twice). Reprised for the team photo. */
  const DATE_THEME =
    "A4:6 C5:2 E5:8 | D5:4 C5:4 A4:8 | Bb4:6 D5:2 F5:8 | E5:4 D5:4 C5:4 Bb4:4 |" +
    "C5:6 E5:2 G5:8 | F#5:4 E5:4 D5:4 C5:4 | Bb4:4 D5:4 E5:4 G5:4 | F5:12 -:4 |" +
    "-:4 C5:4 A4:4 C5:4 | F5:8 E5:4 D5:4 | D5:8 Bb4:4 A4:4 | G4:12 -:4 |" +
    "E5:4 G5:4 E5:4 C5:4 | A5:8 F#5:8 | G5:4 F5:4 E5:4 Bb4:4 | A4:4 C5:4 F5:8";
  const DATE_CH = {
    F: ["F2", "C3", "A3 C4 E4"], Dm: ["D2", "A2", "F3 A3 C4"], Gm: ["G2", "D3", "F3 Bb3 D4"],
    C7: ["C2", "G2", "E3 G3 Bb3"], Am: ["A2", "E3", "G3 C4 E4"], D7: ["D2", "A2", "F#3 A3 C4"],
  };
  const DATE_PROG = ["F", "Dm", "Gm", "C7", "Am", "D7", "Gm/C7", "F"];

  // ---------- Cues ----------
  const CUES = {
    /** Title screen: a bouncy little 8-bit overture in G (same band as the credits, so the deck opens and closes alike). */
    title: {
      bpm: 128, bars: 16, vol: 0.85, reverb: 0.12, fadeIn: 0.5, fadeOut: 2.5,
      build(T) {
        const CH = { G: ["G2", "G3 B3 D4"], Em: ["E2", "E3 G3 B3"], C: ["C3", "C4 E4 G4"], D: ["D3", "D4 F#4 A4"] };
        const half = ["G", "Em", "C", "D", "G", "Em", ["C", "D"], "G"];
        chipBand(T, CH, [...half, ...half], { drums: 0.8 });
        T.mel("pulse",
          "G5:2 -:2 D5:2 G5:2 B5:4 A5:2 G5:2 | E5:4 G5:2 B5:2 E6:6 D6:2 | C6:2 B5:2 A5:2 G5:2 E5:4 G5:4 | F#5:4 A5:4 D6:4 C6:4 |" +
          "B5:2 -:2 G5:2 B5:2 D6:4 B5:2 G5:2 | E5:4 G5:4 B5:4 G5:4 | E5:4 G5:4 F#5:4 A5:4 | G5:12 -:4 |" +
          "G5:2 -:2 D5:2 G5:2 B5:4 A5:2 G5:2 | E5:4 G5:2 B5:2 E6:6 D6:2 | C6:2 B5:2 A5:2 G5:2 E5:4 G5:4 | F#5:4 A5:4 D6:4 C6:4 |" +
          "B5:2 -:2 G5:2 B5:2 D6:4 B5:2 G5:2 | E5:4 G5:4 B5:4 G5:4 | C6:4 B5:4 A5:4 F#5:4 | G5:4 D5:4 G5:8", 0, 0.15);
      },
    },

    /** Rounds 1–10, the candle-lit first date: a soft bossa nova in F. */
    date: {
      bpm: 84, bars: 16, vol: 0.56, reverb: 0.3, fadeIn: 2.5, fadeOut: 2.5,
      build(T) {
        const CH = DATE_CH;
        for (let rep = 0; rep < 2; rep++)
          DATE_PROG.forEach((name, b) => {
            const parts = name.split("/");
            parts.forEach((p, k) => {
              const [root, fifth, voicing] = CH[p];
              const s = (rep * 8 + b) * 16 + k * 8;
              if (parts.length === 1) {
                T.n("bass", s, root, 6, 0.55); T.n("bass", s + 6, fifth, 2, 0.4);
                T.n("bass", s + 8, fifth, 6, 0.5); T.n("bass", s + 14, root, 2, 0.4);
                [[0, 3], [6, 2], [10, 4]].forEach(([o, l]) => T.n("ep", s + o, voicing, l, 0.16));
              } else {
                T.n("bass", s, root, 6, 0.55); T.n("bass", s + 6, fifth, 2, 0.4);
                [[0, 3], [6, 2]].forEach(([o, l]) => T.n("ep", s + o, voicing, l, 0.16));
              }
            });
          });
        for (let s = 0; s < 256; s += 2) T.hit("brush", s, [0.12, 0.05, 0.08, 0.05][(s / 2) % 4]);
        T.mel("vibes", DATE_THEME, 0, 0.32);
      },
    },

    /** Rounds 100–300, adrift at sea: dreamy D lydian pads, echoing harp, a lonely flute, waves. */
    drift: {
      bpm: 66, bars: 16, vol: 0.9, reverb: 0.45, fadeIn: 4, fadeOut: 3, echo: [0.68, 0.38, 0.45],
      build(T) {
        const CH = [
          ["D2", "D3 A3 C#4 F#4", "D4 F#4 A4 C#5 E5"],
          ["D2", "D3 G#3 B3 E4", "D4 E4 G#4 B4 E5"],
          ["B1", "B2 F#3 A3 D4", "B3 D4 F#4 A4 C#5"],
          ["G1", "G2 D3 F#3 B3", "G3 B3 D4 F#4 A4"],
        ];
        const pat = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 1, 3, 2, 4, 3, 1];
        for (let i = 0; i < 8; i++) {
          const [bass, pad, arp] = CH[i % 4];
          const s = i * 32;
          T.n("bass", s, bass, 30, 0.35);
          T.n("pad", s, pad, 31, 0.07);
          const tones = notes(arp).map((m) => m + (i >= 4 ? 12 : 0));
          pat.forEach((k, j) => T.n("pluck", s + j * 2, tones[k], 4, i >= 4 ? 0.12 : 0.15, { echo: true }));
        }
        T.mel("flute",
          "F#5:8 A5:8 | E5:16 | G#5:8 F#5:4 E5:4 | B4:16 |" +
          "D5:8 F#5:8 | A5:12 -:4 | B5:8 A5:4 F#5:4 | E5:12 -:4", 0, 0.2);
      },
      /** Ocean: lowpassed noise that swells and recedes. */
      ambient(ac, out, t) {
        const src = ac.createBufferSource();
        src.buffer = res(ac).noise;
        src.loop = true;
        src.start(t);
        const lp = filter(ac, "lowpass", 480, 0.2);
        const g = gain(ac, 0.16);
        const lfo = osc(ac, "sine", 0.09, t, t + 3600);
        lfo.connect(gain(ac, 0.13)).connect(g.gain);
        lfo.connect(gain(ac, 300)).connect(lp.frequency);
        src.connect(lp).connect(g).connect(out);
        return (at) => {
          src.stop(at);
          lfo.stop(at);
        };
      },
    },

    /** Round 1,000, the collapse: a slow, sad piano in A minor over soft strings. */
    requiem: {
      bpm: 56, bars: 18, intro: 2, vol: 1.4, reverb: 0.55, fadeIn: 3, fadeOut: 2.5,
      build(T) {
        const LH = {
          Am: "A2 E3 A3 C4 E4", F: "F2 C3 F3 A3 C4", C: "C3 G3 C4 E4 G4", G: "G2 D3 G3 B3 D4",
          Dm: "D3 A3 D4 F4 A4", E: "E2 B2 E3 G#3 B3", Em: "E2 B2 E3 G3 B3", E7: "E2 B2 D3 G#3 B3",
        };
        const prog = ["Am", "F", // intro
          "Am", "F", "C", "G", "Am", "F", "Dm", "E",
          "F", "G", "Em", "Am", "Dm", "F", "E7", "Am"];
        const pat = [0, 1, 2, 3, 4, 3, 2, 1];
        prog.forEach((c, b) => {
          const tones = notes(LH[c]);
          const s = b * 16;
          // Broken chord in eighths, held like a sustain pedal until the bar ends.
          pat.forEach((k, j) => T.n("piano", s + j * 2, tones[k], 16 - j * 2 + 2, j ? 0.2 : 0.28));
          T.n("pad", s, [tones[0] + 12, tones[1] + 12, tones[3] + 12], 16, b < 2 ? 0.03 : 0.05);
        });
        T.mel("piano",
          "C6:6 B5:2 A5:8 | A5:4 G5:4 F5:4 E5:4 | E5:6 D5:2 C5:4 E5:4 | D5:12 -:4 |" +
          "C6:6 B5:2 A5:8 | A5:4 C6:4 B5:4 A5:4 | F5:6 E5:2 D5:4 F5:4 | E5:16 |" +
          "A4:4 C5:4 F5:8 | G4:4 B4:4 D5:4 G5:4 | B5:6 A5:2 G5:8 | A5:4 E5:4 C5:8 |" +
          "D5:4 F5:4 A5:8 | C6:6 B5:2 A5:8 | G#5:8 B5:4 D6:4 | A5:16", 32, 0.42);
      },
    },

    /** The next morning: a bright little music-box tune in G, with birds. */
    morning: {
      bpm: 100, bars: 16, vol: 0.8, reverb: 0.3, fadeIn: 2, fadeOut: 2,
      build(T) {
        const CH = {
          G: ["G2", "D3", "G3 B3 D4 G4"], Em: ["E2", "B2", "E3 G3 B3 E4"], C: ["C3", "G2", "C4 E4 G4 C5"],
          D: ["D3", "A2", "D4 F#4 A4 D5"], Bm: ["B2", "F#2", "B3 D4 F#4 B4"],
        };
        const prog = ["G", "Em", "C", "D", "G", "Em", "C", "D", "C", "D", "Bm", "Em", "C", "D", "C", "D"];
        const pat = [0, 1, 2, 3, 2, 1, 2, 3];
        prog.forEach((c, b) => {
          const [root, fifth, arp] = CH[c];
          const s = b * 16;
          T.n("bass", s, root, 6, 0.4);
          T.n("bass", s + 8, fifth, 6, 0.32);
          const tones = notes(arp);
          pat.forEach((k, j) => T.n("pluck", s + j * 2, tones[k], 3, 0.1));
          [2, 6, 10, 14].forEach((o) => T.hit("brush", s + o, 0.06));
        });
        T.mel("bell",
          "B4:2 D5:2 G5:4 F#5:2 G5:2 D5:4 | E5:4 G5:4 B5:6 A5:2 | G5:4 E5:4 C5:4 E5:4 | F#5:4 A5:4 D5:8 |" +
          "B4:2 D5:2 G5:4 A5:2 B5:2 D6:4 | B5:4 G5:4 E5:8 | C6:4 B5:4 A5:4 G5:4 | A5:8 F#5:4 D5:4 |" +
          "E5:4 G5:4 C6:8 | D6:4 C6:4 A5:8 | B5:4 A5:4 F#5:4 D5:4 | G5:12 -:4 |" +
          "E5:4 G5:4 A5:4 G5:4 | F#5:4 A5:4 D6:8 | C6:4 B5:4 A5:4 E5:4 | F#5:4 G5:4 A5:8", 0, 0.22);
        [[1, 10, 3100], [3, 3, 3600], [6, 12, 2900], [11, 6, 3400], [14, 9, 3800]].forEach(([b, o, f]) =>
          T.n("chirp", b * 16 + o, 60, 1, 0.05, { f }));
      },
    },

    /** Credits: a warm, nostalgic 8-bit finale in C. */
    credits: {
      bpm: 116, bars: 16, vol: 1, reverb: 0.12, fadeIn: 0.8, fadeOut: 3,
      build(T) {
        const CH = {
          C: ["C3", "C4 E4 G4"], "G/B": ["B2", "B3 D4 G4"], Am: ["A2", "A3 C4 E4"], F: ["F2", "F3 A3 C4"],
          G: ["G2", "G3 B3 D4"], Dm: ["D3", "D4 F4 A4"],
        };
        const prog = ["C", "G/B", "Am", "F", "C", "G", "F", "G", "C", "G/B", "Am", "F", "Dm", "G", "F", "G"];
        chipBand(T, CH, prog);
        T.mel("pulse",
          "E5:4 G5:4 C6:6 B5:2 | B5:4 G5:4 D5:8 | C5:4 E5:4 A5:6 G5:2 | F5:4 E5:4 C5:8 |" +
          "E5:2 F5:2 G5:4 E5:4 C5:4 | D5:4 G5:4 B5:8 | A5:4 G5:4 F5:4 A5:4 | G5:12 -:4 |" +
          "E5:4 G5:4 C6:6 D6:2 | D6:4 B5:4 G5:8 | A5:4 C6:4 E6:6 D6:2 | C6:4 A5:4 F5:8 |" +
          "F5:4 A5:4 D6:4 C6:4 | B5:4 D6:4 G5:8 | A5:4 G5:4 F5:4 D5:4 | G5:4 A5:4 B5:4 D6:4", 0, 0.17);
      },
    },

    /** Team photo: the first-date tune again, now sunny and upbeat (music box + strummed ukulele). Besties! */
    photo: {
      bpm: 108, bars: 16, vol: 0.85, reverb: 0.25, fadeIn: 1, fadeOut: 2,
      build(T) {
        const UKE = { F: "C4 F4 A4 C5", Dm: "D4 F4 A4 D5", Gm: "D4 G4 Bb4 D5", C7: "C4 E4 G4 Bb4", Am: "C4 E4 A4 C5", D7: "C4 D4 F#4 A4" };
        for (let rep = 0; rep < 2; rep++)
          DATE_PROG.forEach((name, b) => {
            const parts = name.split("/");
            const len = 16 / parts.length;
            parts.forEach((p, k) => {
              const s = (rep * 8 + b) * 16 + k * len;
              const [root, fifth] = DATE_CH[p];
              T.n("bass", s, root, 3, 0.5);
              if (len === 16) T.n("bass", s + 8, fifth, 3, 0.42);
              // Island strum: down … down-up … up-down-up
              const hits = len === 16 ? [[0, 0.12], [4, 0.07], [6, 0.1], [10, 0.08], [12, 0.1], [14, 0.07]] : [[0, 0.12], [4, 0.07], [6, 0.1]];
              hits.forEach(([o, v]) => T.n("pluck", s + o, UKE[p], 2, v, { roll: 0.012 }));
            });
            const s = (rep * 8 + b) * 16;
            [4, 12].forEach((o) => T.hit("snare", s + o, 0.12));
            [2, 6, 10, 14].forEach((o) => T.hit("brush", s + o, 0.07));
          });
        T.mel("bell", DATE_THEME, 0, 0.24, { tr: 12 });
      },
    },
  };

  // ---------- Playback ----------
  function compile(c) {
    if (c.ev) return c;
    const ev = [];
    c.build(builder(ev));
    ev.sort((a, b) => a.s - b.s);
    c.ev = ev;
    c.len = c.bars * 16;
    c.loop = (c.intro || 0) * 16;
    c.loopIdx = Math.max(0, ev.findIndex((e) => e.s >= c.loop));
    return c;
  }

  function start(ac, name, t0, fadeIn) {
    const c = compile(CUES[name]);
    const r = res(ac);
    const out = gain(ac, 0);
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(c.vol, t0 + Math.max(0.01, fadeIn));
    out.connect(r.bus);
    const nodes = [out];
    if (c.reverb) {
      const send = gain(ac, c.reverb);
      out.connect(send).connect(r.verbIn);
      nodes.push(send);
    }
    let echoIn = out;
    if (c.echo) {
      const [time, fb, mix] = c.echo;
      echoIn = gain(ac, 1);
      const dl = ac.createDelay(2);
      dl.delayTime.value = time;
      const fg = gain(ac, fb);
      const mg = gain(ac, mix);
      echoIn.connect(out);
      echoIn.connect(dl);
      dl.connect(fg).connect(dl);
      dl.connect(mg).connect(out);
      nodes.push(echoIn, dl, fg, mg);
    }
    const P = { name, c, ac, out, echoIn, nodes, t0, i: 0, sd: 60 / c.bpm / 4, stops: [] };
    if (c.ambient) P.stops.push(c.ambient(ac, out, t0));
    return P;
  }

  function schedule(P, until) {
    const { c, ac } = P;
    if (!c.ev.length) return;
    for (;;) {
      const e = c.ev[P.i];
      const t = P.t0 + e.s * P.sd;
      if (t >= until) break;
      if (t >= ac.currentTime - 0.02) {
        const dest = e.echo ? P.echoIn : P.out;
        const fn = INST[e.inst];
        const human = e.inst === "piano" || e.inst === "ep" || e.inst === "vibes";
        e.m.forEach((m, k) => {
          const jit = (human ? Math.random() * 0.012 + k * 0.006 : 0) + k * (e.roll || 0);
          const v = e.v * (human ? 0.9 + Math.random() * 0.2 : 1);
          fn(ac, dest, t + jit, e.f || hz(m), e.d * P.sd, v);
        });
      }
      if (++P.i >= c.ev.length) {
        P.i = c.loopIdx;
        P.t0 += (c.len - c.loop) * P.sd;
      }
    }
  }

  function release(P, fade) {
    const { ac, out } = P;
    const now = ac.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(out.gain.value, now);
    out.gain.linearRampToValueAtTime(0, now + fade);
    P.stops.forEach((stop) => stop(now + fade + 0.1));
    setTimeout(() => P.nodes.forEach((n) => n.disconnect()), (fade + 1.5) * 1000);
  }

  const Music = {
    /** Music on/off (M key / console button, persisted; on by default). */
    on: localStorage.getItem("deck.music") !== "0",
    want: null,
    P: null,
    cues: CUES,

    get enabled() {
      return this.on && (!window.Sfx || Sfx.on);
    },

    /** Switch to a cue (null = silence). opts.fade overrides the cross-fade time (seconds). */
    play(name, opts = {}) {
      name = name && CUES[name] ? name : null;
      if (name === this.want) return;
      this.want = name;
      this.fade = opts.fade;
      this.sync();
    },

    /** Bring what's playing in line with what's wanted (and whether sound is allowed right now). */
    sync() {
      const ac = window.Sfx && Sfx.ac;
      const live = !!(ac && ac.state === "running" && this.enabled);
      const name = live ? this.want : null;
      if (this.P && this.P.name !== name) {
        release(this.P, this.fade ?? this.P.c.fadeOut ?? 1.5);
        this.P = null;
      }
      if (name && !this.P) {
        this.P = start(ac, name, ac.currentTime + 0.06, this.fade ?? CUES[name].fadeIn ?? 1.5);
        schedule(this.P, ac.currentTime + 0.4);
      }
      this.fade = undefined;
    },

    toggle(on = !this.on) {
      this.on = on;
      localStorage.setItem("deck.music", on ? "1" : "0");
      this.sync();
      return on;
    },

    tick() {
      this.sync();
      if (this.P) schedule(this.P, this.P.ac.currentTime + 0.4);
    },

    /** Offline render of a cue (for previewing / tooling): resolves to an AudioBuffer. */
    render(name, secs = 30, sr = 44100) {
      const ac = new OfflineAudioContext(2, Math.ceil(sr * secs), sr);
      const P = start(ac, name, 0, 0.01);
      schedule(P, secs);
      return ac.startRendering();
    },
  };

  setInterval(() => Music.tick(), 30);
  window.Music = Music;
})();
