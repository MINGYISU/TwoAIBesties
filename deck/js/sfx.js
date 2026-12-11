/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Retro sound effects synthesized with WebAudio — no audio files needed. */
(function () {
  const Sfx = {
    on: true,
    ac: null,
    master: null,

    ensure() {
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ac = new AC();
        this.master = this.ac.createGain();
        this.master.gain.value = 0.55;
        this.master.connect(this.ac.destination);
      }
      if (this.ac.state === "suspended") this.ac.resume();
      return this.ac;
    },

    ready() {
      return this.on && this.ac && this.ac.state === "running";
    },

    tone({ f = 440, to = null, type = "square", dur = 0.08, vol = 0.12, delay = 0, attack = 0.004 } = {}) {
      if (!this.ready()) return;
      const ac = this.ac;
      const t = ac.currentTime + delay;
      const o = ac.createOscillator();
      const gn = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(vol, t + attack);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn).connect(this.master);
      o.start(t);
      o.stop(t + dur + 0.02);
    },

    noise({ dur = 0.2, vol = 0.12, f = 1200, to = null, q = 1, delay = 0, type = "bandpass" } = {}) {
      if (!this.ready()) return;
      const ac = this.ac;
      const t = ac.currentTime + delay;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const flt = ac.createBiquadFilter();
      flt.type = type;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(f, t);
      if (to) flt.frequency.exponentialRampToValueAtTime(to, t + dur);
      const gn = ac.createGain();
      gn.gain.setValueAtTime(vol, t);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt).connect(gn).connect(this.master);
      src.start(t);
      src.stop(t + dur + 0.02);
    },

    // --- named effects ---
    blip(p = 1) { this.tone({ f: 520 * p * (0.92 + Math.random() * 0.16), dur: 0.045, vol: 0.06 }); },
    pop() { this.tone({ f: 320, to: 980, type: "sine", dur: 0.09, vol: 0.18 }); },
    jump() { this.tone({ f: 260, to: 760, type: "square", dur: 0.13, vol: 0.08 }); },
    fall() { this.tone({ f: 900, to: 180, type: "square", dur: 0.35, vol: 0.06 }); },
    thud() {
      this.tone({ f: 150, to: 45, type: "triangle", dur: 0.2, vol: 0.35 });
      this.noise({ dur: 0.12, vol: 0.18, f: 300, type: "lowpass" });
    },
    ding() {
      this.tone({ f: 1320, type: "sine", dur: 0.3, vol: 0.14 });
      this.tone({ f: 1760, type: "sine", dur: 0.4, vol: 0.12, delay: 0.08 });
    },
    buzz() { this.tone({ f: 110, type: "sawtooth", dur: 0.3, vol: 0.1 }); },
    error() {
      this.tone({ f: 180, type: "square", dur: 0.12, vol: 0.08 });
      this.tone({ f: 120, type: "square", dur: 0.2, vol: 0.08, delay: 0.14 });
    },
    whoosh() { this.noise({ dur: 0.4, vol: 0.2, f: 300, to: 3500, q: 0.8 }); },
    rewind() {
      for (let i = 0; i < 10; i++) this.tone({ f: 300 + i * 150, to: 200 + i * 160, dur: 0.06, vol: 0.05, delay: i * 0.06 });
      this.noise({ dur: 0.7, vol: 0.08, f: 800, to: 4000 });
    },
    stamp() {
      this.noise({ dur: 0.15, vol: 0.45, f: 500, type: "lowpass" });
      this.tone({ f: 90, to: 50, type: "triangle", dur: 0.2, vol: 0.35 });
    },
    sparkle() {
      [1568, 2093, 2637, 3136].forEach((f, i) => this.tone({ f, type: "sine", dur: 0.18, vol: 0.06, delay: i * 0.06 }));
    },
    tada() {
      [523, 659, 784, 1047].forEach((f, i) => this.tone({ f, type: "square", dur: i === 3 ? 0.4 : 0.1, vol: 0.07, delay: i * 0.09 }));
    },
    glitch() {
      for (let i = 0; i < 6; i++) this.tone({ f: 80 + Math.random() * 1600, type: "square", dur: 0.03, vol: 0.06, delay: i * 0.035 });
    },
    question() { this.tone({ f: 500, to: 900, type: "square", dur: 0.16, vol: 0.07 }); },
    bonk() { this.tone({ f: 700, to: 300, type: "square", dur: 0.08, vol: 0.09 }); },
    shutter() {
      this.noise({ dur: 0.05, vol: 0.35, f: 3000, type: "highpass" });
      this.noise({ dur: 0.08, vol: 0.25, f: 1500, delay: 0.09 });
    },
    // Canada goose: two nasal, slightly detuned "HONK"s.
    honk() {
      [0, 0.2].forEach((d, i) => {
        this.tone({ f: 470 - i * 40, to: 360 - i * 40, type: "sawtooth", dur: 0.16, vol: 0.09, delay: d });
        this.tone({ f: 482 - i * 40, to: 372 - i * 40, type: "square", dur: 0.16, vol: 0.04, delay: d });
        this.noise({ dur: 0.12, vol: 0.05, f: 900, q: 2, delay: d });
      });
    },
  };

  window.Sfx = Sfx;
})();
