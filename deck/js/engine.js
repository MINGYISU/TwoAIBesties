/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Slide engine.
   A slide = { title, notes, hud, setup(ctx), steps: [async ctx => ...] }.
   Each "step" is one click-beat. Going back/skipping rebuilds the slide and fast-forwards
   earlier steps in "instant" mode (all ctx helpers finish immediately, no sounds). */
(function () {
  const SLIDES = [];
  const Deck = (window.Deck = { slides: SLIDES, add: (s) => SLIDES.push(s) });
  /** Background scenes: Deck.scenes[name] = inner HTML; a slide opts in with `scene: name`. */
  Deck.scenes = {};
  /** Wardrobe: Deck.costumes[scene] = { Lefty: "suit", Righty: "dress" } dresses named mascots created on that scene.
      A slide can override with `costumes: { Lefty: ..., Righty: ... }` (or `costumes: false`); ctx.mascot({ costume }) wins over both. */
  Deck.costumes = {};
  /** Costumes master switch (console button / C key, persisted; on by default). */
  Deck.costumesOn = localStorage.getItem("deck.costumes") !== "0";

  function el(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = I18n.t(html);
    if (parent) parent.appendChild(e);
    return e;
  }
  Deck.el = el;

  /** Inject slide-specific CSS once. */
  Deck.style = (id, css) => {
    if (document.getElementById("style-" + id)) return;
    const st = document.createElement("style");
    st.id = "style-" + id;
    st.textContent = css;
    document.head.appendChild(st);
  };

  const ease = {
    linear: (t) => t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  };
  Deck.ease = ease;

  // ---------- Pace (talking speed) ----------
  /** k > 1 slows typing and stretches pauses (ctx.wait / say holds); motion animations keep their speed.
      Waits shorter than PACE_MIN_MS are treated as choreography (rapid-fire gaps) and are not stretched. */
  const PACES = { slow: 1.8, medium: 1.35, fast: 1 };
  const PACE_MIN_MS = 200;
  const Pace = (Deck.pace = {
    level: PACES[localStorage.getItem("deck.pace")] ? localStorage.getItem("deck.pace") : "medium",
    get k() {
      return PACES[this.level];
    },
    wait(ms) {
      return ms >= PACE_MIN_MS ? ms * this.k : ms;
    },
  });

  // ---------- HUD ----------
  /** Phase milestones; the timeline gives each phase an equal-width segment. */
  const MILESTONES = (Deck.milestones = [0, 10, 100, 300, 600, 1000]);
  Deck.roundPos = (r) => {
    const n = MILESTONES.length - 1;
    if (r <= 0) return 0;
    for (let i = 0; i < n; i++)
      if (r <= MILESTONES[i + 1]) return (i + (r - MILESTONES[i]) / (MILESTONES[i + 1] - MILESTONES[i])) / n;
    return 1;
  };
  const HUD = {
    v: { round: 0, memory: 0, meaning: 1 },
    init() {
      this.wrap = document.getElementById("hud");
      this.roundEl = this.wrap.querySelector(".hud-round b");
      this.tlFill = this.wrap.querySelector(".tl > i");
      this.tlMark = this.wrap.querySelector(".tl > b");
      this.memEl = this.wrap.querySelector(".meter.memory");
      this.meanEl = this.wrap.querySelector(".meter.meaning");
    },
    render() {
      this.roundEl.textContent = String(Math.round(this.v.round)).padStart(4, "0");
      const pos = Deck.roundPos(this.v.round) * 100 + "%";
      this.tlFill.style.width = pos;
      this.tlMark.style.left = pos;
      this.memEl.firstElementChild.style.width = Math.min(100, this.v.memory * 100) + "%";
      this.memEl.classList.toggle("full", this.v.memory >= 0.9);
      this.meanEl.firstElementChild.style.width = Math.max(0, this.v.meaning * 100) + "%";
      this.meanEl.classList.toggle("low", this.v.meaning <= 0.3);
    },
    show(on) {
      this.wrap.classList.toggle("hidden", !on);
    },
  };

  // ---------- Per-slide context ----------
  class Ctx {
    constructor(root, slide) {
      this.root = root;
      this.slide = slide || {};
      this.instant = true;
      this.alive = true;
      this.timers = new Set();
      this.intervals = new Set();
      this.rafs = new Set();
      this.ease = ease;
    }
    kill() {
      this.alive = false;
      this.timers.forEach(clearTimeout);
      this.intervals.forEach(clearInterval);
      this.rafs.forEach(cancelAnimationFrame);
    }
    _g(p) {
      return p.then((v) => (this.alive ? v : new Promise(() => {})));
    }
    wait(ms) {
      if (this.instant || ms <= 0) return Promise.resolve();
      return this._g(
        new Promise((res) => {
          const t = setTimeout(() => {
            this.timers.delete(t);
            res();
          }, Pace.wait(ms));
          this.timers.add(t);
        })
      );
    }
    /** Ambient repeating effect; runs in both modes, cleared when the slide is left. */
    every(ms, fn) {
      const id = setInterval(() => this.alive && fn(), ms);
      this.intervals.add(id);
      return () => {
        clearInterval(id);
        this.intervals.delete(id);
      };
    }
    el(tag, cls, html, parent) {
      return el(tag, cls, parent || this.root, html);
    }
    css(e, styles) {
      Object.assign(e.style, styles);
      return e;
    }
    /** Rack focus: sharpen (or re-blur) out-of-focus scene props (.rack / .mid in scenes.js) while they're the subject of a beat. */
    focus(target, on = true) {
      const els = typeof target === "string" ? [...this.root.querySelectorAll(target)] : [].concat(target).filter(Boolean);
      for (const e of els) {
        if (this.instant) e.style.transition = "none";
        e.classList.toggle("focus", on);
        if (this.instant) {
          e.offsetWidth;
          e.style.transition = "";
        }
      }
      return this.wait(on ? 300 : 0);
    }
    /** Peephole wipe: dark overlay with a round hole at (x, y) whose radius tweens r0 → r1 px (r1 ≥ 900 clears it). */
    async iris(x, y, r0, r1, ms = 900) {
      const e = this.irisEl || (this.irisEl = this.el("div", "iris"));
      e.style.display = "";
      e.style.setProperty("--x", x + "px");
      e.style.setProperty("--y", y + "px");
      await this.tween(r0, r1, ms, (r) => e.style.setProperty("--r", r + "px"), ease.inOut);
      if (r1 >= 900) e.style.display = "none";
    }
    /** Gold "MISSING:" stamp (top-right) naming what a human would have brought to this phase; stays until the slide ends.
        `pos` (optional CSS) moves it where the scene is busy; `pos.stack` puts the item on its own line. */
    async missingStamp(html, pos) {
      const { stack, ...place } = pos || {};
      const e = this.css(this.el("div", "miss-stamp", "<b>MISSING:</b>" + (stack ? "<br>" : " ") + html), place);
      this.sfx("stamp");
      await this.anim(e, [{ opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1 }], { duration: 260, easing: "steps(4)" });
      return e;
    }
    /** Element box in slide coordinates (unscaled 1280-wide space). */
    pos(e) {
      const r = e.getBoundingClientRect();
      const root = this.root.getBoundingClientRect();
      const k = root.width / 1280 || 1;
      return { x: (r.left - root.left) / k, y: (r.top - root.top) / k, w: r.width / k, h: r.height / k };
    }
    /** Web Animation that commits its final frame; instant mode just applies the final frame. */
    anim(e, keyframes, opts = {}) {
      if (typeof opts === "number") opts = { duration: opts };
      const last = Array.isArray(keyframes)
        ? keyframes[keyframes.length - 1]
        : Object.fromEntries(Object.entries(keyframes).map(([k, v]) => [k, Array.isArray(v) ? v[v.length - 1] : v]));
      const apply = () => {
        for (const [k, v] of Object.entries(last)) if (!["offset", "easing", "composite"].includes(k)) e.style[k] = v;
      };
      if (this.instant) {
        apply();
        return Promise.resolve();
      }
      const a = e.animate(keyframes, Object.assign({ duration: 400, easing: "ease", fill: "both" }, opts));
      return this._g(
        a.finished.then(
          () => {
            apply();
            a.cancel();
          },
          () => {}
        )
      );
    }
    tween(from, to, ms, fn, easing = ease.out) {
      if (this.instant || ms <= 0) {
        fn(to);
        return Promise.resolve();
      }
      return this._g(
        new Promise((res) => {
          const t0 = performance.now();
          const tick = (now) => {
            if (!this.alive) return;
            const p = Math.min(1, (now - t0) / ms);
            fn(from + (to - from) * easing(p));
            if (p < 1) {
              const id = requestAnimationFrame(tick);
              this.rafs.add(id);
            } else res();
          };
          this.rafs.add(requestAnimationFrame(tick));
        })
      );
    }
    /** Typewriter for text containing simple inline HTML tags. */
    type(e, html, { cps = 30, sound = null } = {}) {
      html = I18n.t(html);
      if (I18n.zh) cps *= 0.7; // one Chinese character carries far more than one Latin letter
      if (this.instant) {
        e.innerHTML = html;
        return Promise.resolve();
      }
      const tokens = [];
      html.split(/(<[^>]+>)/).forEach((part) => {
        if (part.startsWith("<")) tokens.push(part);
        else for (const ch of part) tokens.push(ch);
      });
      const isTag = (t) => t.startsWith("<") && !t.startsWith("<img"); // <img> glyphs type like letters
      let out = "";
      let i = 0;
      let n = 0;
      return this._g(
        new Promise((res) => {
          const id = setInterval(() => {
            if (!this.alive) return clearInterval(id);
            while (i < tokens.length && isTag(tokens[i])) out += tokens[i++];
            if (i < tokens.length) {
              const ch = tokens[i++];
              out += ch;
              if (sound && ch.trim() && n++ % 2 === 0) sound();
            }
            while (i < tokens.length && isTag(tokens[i])) out += tokens[i++];
            e.innerHTML = out + (i < tokens.length ? '<span class="cursor"></span>' : "");
            if (i >= tokens.length) {
              clearInterval(id);
              this.intervals.delete(id);
              res();
            }
          }, (1000 * Pace.k) / cps);
          this.intervals.add(id);
        })
      );
    }
    sfx(name, ...args) {
      if (this.instant || !this.alive || !window.Sfx || !Sfx[name]) return;
      Sfx[name](...args);
    }
    /** Background music: switch cue (null = fade out). In instant mode this only records the wish;
        the engine applies the final cue once the beat has been rebuilt (so jumping around lands on the right music). */
    music(name, opts) {
      this.musicWant = name || null;
      if (!this.instant && this.alive && window.Music) Music.play(this.musicWant, opts);
    }
    caption(html, { hold = 0 } = {}) {
      const c = document.getElementById("caption");
      if (!html) {
        c.classList.remove("show");
        return Promise.resolve();
      }
      c.innerHTML = I18n.t(html);
      c.classList.add("show");
      return this.wait(hold);
    }
    hud(vals, ms = 900) {
      if ("show" in vals) HUD.show(vals.show);
      const keys = ["round", "memory", "meaning"].filter((k) => k in vals);
      const from = Object.fromEntries(keys.map((k) => [k, HUD.v[k]]));
      return this.tween(0, 1, ms, (p) => {
        keys.forEach((k) => (HUD.v[k] = from[k] + (vals[k] - from[k]) * p));
        HUD.render();
      }, ease.inOut);
    }
    mascot(opts) {
      const s = this.slide;
      const wardrobe = s.costumes === false ? {} : s.costumes || Deck.costumes[s.scene] || {};
      const costume = (opts.name && wardrobe[opts.name]) || "none";
      const o = Object.assign({ parent: this.root, costume }, opts);
      if (!Deck.costumesOn) o.costume = "none";
      return new Mascot(o);
    }
    move(m, x, y, ms = 600, easing = "ease-in-out") {
      const p = this.anim(m.el, { left: [m.x + "px", x + "px"], top: [m.y + "px", y + "px"] }, { duration: ms, easing });
      m.x = x;
      m.y = y;
      return p;
    }
    async jump(m, h = 70, ms = 420) {
      this.sfx("jump");
      await this.anim(m.hop, [
        { transform: "translateY(0)" },
        { transform: `translateY(${-h}px)`, easing: "ease-in" },
        { transform: "translateY(0)" },
      ], { duration: ms, easing: "ease-out" });
    }
    async say(m, html, { hold = 0, cls = "", side = "", cps = 26, mood = null } = {}) {
      this.unsay(m);
      html = I18n.t(html);
      const b = el("div", "bubble " + cls + (side ? " side-" + side : ""), m.anchor);
      m.bubble = b;
      if (mood) m.eyes(mood);
      if (this.instant) {
        b.innerHTML = html;
        b.style.animation = "none";
        return;
      }
      const prev = m.currentState;
      m.talking(true);
      if (prev === "idle") m.state("talk");
      await this.type(b, html, { cps, sound: () => this.sfx("blip", m.voice) });
      m.talking(false);
      if (prev === "idle" && m.currentState === "talk") m.state("idle");
      await this.wait(hold);
    }
    unsay(m) {
      if (m.bubble) m.bubble.remove();
      m.bubble = null;
    }
    /** Pixel dust burst at a mascot's feet (skipped in instant mode). */
    puff(m, color = "#8a776c") {
      if (this.instant) return;
      for (let i = 0; i < 10; i++) {
        const d = this.el("div", "abs");
        const dir = i < 5 ? -1 : 1;
        this.css(d, { left: m.x + dir * (40 + Math.random() * 60) + "px", top: m.y - 8 + "px", width: "8px", height: "8px", background: color });
        d.animate(
          [{ transform: "translate(0,0)", opacity: 0.9 },
           { transform: `translate(${dir * (30 + Math.random() * 60)}px, ${-20 - Math.random() * 30}px)`, opacity: 0 }],
          { duration: 500 + Math.random() * 300, easing: "steps(5)", fill: "forwards" }
        ).finished.then(() => d.remove(), () => {});
      }
    }
    emote(m, text, sound = "question") {
      m.emote(text);
      if (text) this.sfx(sound);
    }
  }
  Deck.Ctx = Ctx;

  // ---------- Navigation ----------
  let layer, notesEl, progressEl;
  let cur = 0;
  let step = 0;
  let ctx = null;
  let playing = false;

  let autoplay = true; // on by default; A / the console button toggles it
  let autoTimer = null;

  function build(idx, target = 0, playLast = true) {
    clearTimeout(autoTimer);
    idx = Math.max(0, Math.min(SLIDES.length - 1, idx));
    const s = SLIDES[idx];
    target = Math.max(0, Math.min(s.steps.length - 1, target));
    const sameSlide = idx === cur && layer.firstElementChild;
    if (ctx) ctx.kill();
    layer.innerHTML = "";
    const root = el("div", "slide " + (s.cls || ""), layer);
    if (sameSlide) root.style.animation = "none";
    if (s.scene) el("div", "scene scene-" + s.scene, root, Deck.scenes[s.scene] || "");
    if (Deck.watermark) Deck.watermark(root, idx);
    ctx = new Ctx(root, s);
    ctx.musicWant = s.music || null;
    cur = idx;
    step = target;

    document.getElementById("caption").classList.remove("show");
    HUD.v = Object.assign({ round: 0, memory: 0, meaning: 1 }, s.hud || {});
    HUD.render();
    HUD.show(s.hud !== false);
    const title = I18n.t(s.title || "");
    notesEl.innerHTML = `<b>${I18n.t("NOTES")} · ${title}</b>${I18n.t(s.notes || "(no notes)")}`;
    progressEl.textContent = `${idx} / ${SLIDES.length - 1}  ·  ${title}`;
    history.replaceState(null, "", `#${idx}.${target}`);

    if (s.setup) s.setup(ctx);
    run(ctx, s, target, playLast);
  }

  Deck.go = build; // (slide, step, playLast): used by tooling that visits every beat

  const atEnd = () => cur + 1 >= SLIDES.length && step + 1 >= SLIDES[cur].steps.length;

  /** Bottom-left light: "playing, hands off" vs "ready, press →" (or "auto-advancing"). */
  function setPlaying(v) {
    playing = v;
    clearTimeout(autoTimer);
    const st = document.getElementById("status");
    const lastStep = step + 1 >= SLIDES[cur].steps.length;
    const end = atEnd();
    const auto = autoplay && !v && !end;
    if (st) {
      st.className = v ? "playing" : end ? "ready end" : auto ? "ready auto" : "ready";
      st.innerHTML = v
        ? "<i></i>" + I18n.t("PLAYING… hands off ✋")
        : end ? "<i></i>" + I18n.t("THE END ♥")
        : auto ? "<i></i>" + I18n.t(lastStep ? "AUTOPLAY · next slide soon…" : "AUTOPLAY · next soon…")
        : "<i></i>" + I18n.t(lastStep ? "READY · press → next slide" : "READY · press → next");
    }
    if (auto) autoTimer = setTimeout(next, readingTime());
    Console.update();
  }

  /** Autoplay pause after a beat: a base beat plus time to read whatever caption is on screen. */
  function readingTime() {
    const c = document.getElementById("caption");
    const chars = c.classList.contains("show") ? c.textContent.trim().length : 0;
    return (1000 + chars * (I18n.zh ? 90 : 30)) * Pace.k;
  }

  async function run(my, s, target, playLast) {
    setPlaying(true);
    my.instant = true;
    for (let i = 0; i < target; i++) {
      await s.steps[i].call(s, my);
      if (!my.alive) return;
    }
    const commitMusic = () => window.Music && my.alive && Music.play(my.musicWant);
    if (playLast) commitMusic();
    my.instant = !playLast;
    await s.steps[target].call(s, my);
    if (!playLast) commitMusic();
    if (my === ctx) {
      setPlaying(false);
      my.instant = false;
    }
  }

  function next() {
    clearTimeout(autoTimer);
    if (playing) return build(cur, step, false); // first press finishes the current beat
    const s = SLIDES[cur];
    if (step + 1 < s.steps.length) {
      step++;
      history.replaceState(null, "", `#${cur}.${step}`);
      const my = ctx;
      setPlaying(true);
      my.instant = false;
      Promise.resolve(s.steps[step].call(s, my)).then(() => {
        if (my === ctx) setPlaying(false);
      });
    } else if (cur + 1 < SLIDES.length) build(cur + 1, 0, true);
  }

  function prev() {
    if (step > 0) build(cur, step - 1, false);
    else if (cur > 0) build(cur - 1, SLIDES[cur - 1].steps.length - 1, false);
  }

  const lastOf = (i) => SLIDES[i].steps.length - 1;
  const home = () => build(0, 0, true);
  /** « : restart the current slide from its first scene. */
  const first = () => build(cur, 0, true);
  /** » : jump to the current slide's last scene (if it's already playing, finish it instantly). */
  function last() {
    if (step === lastOf(cur) && playing) build(cur, step, false);
    else build(cur, lastOf(cur), true);
  }
  const end = () => build(SLIDES.length - 1, lastOf(SLIDES.length - 1), true);

  function setAutoplay(on) {
    autoplay = on;
    toast(I18n.t(on ? "AUTOPLAY ON" : "AUTOPLAY OFF"));
    if (!playing) setPlaying(false); // refresh status + (re)arm the timer
    else Console.update();
  }

  function setPace(level) {
    if (!PACES[level]) return;
    Pace.level = level;
    localStorage.setItem("deck.pace", level);
    toast(I18n.t("SPEED: {level}", { level: I18n.t(level.toUpperCase()) }));
    if (!playing) setPlaying(false); // re-time a pending autoplay advance
    else Console.update();
  }

  /** Costumes on/off: rebuilds the current beat so the mascots re-dress in place. */
  function setCostumes(on) {
    Deck.costumesOn = on;
    localStorage.setItem("deck.costumes", on ? "1" : "0");
    toast(I18n.t(on ? "COSTUMES ON" : "COSTUMES OFF"));
    build(cur, step, false);
  }

  /** Background music on/off (persisted). */
  function setMusic(on) {
    if (!window.Music) return;
    if (window.Sfx) Sfx.ensure();
    Music.toggle(on);
    toast(I18n.t(on ? "MUSIC ON" : "MUSIC OFF"));
    Console.update();
  }

  /** English / 简体中文: relabels the chrome and rebuilds the current beat in the new language. */
  function setLang(lang) {
    I18n.set(lang);
    Console.collapse(Console.el.classList.contains("collapsed"), false);
    toast(lang === "zh" ? "简体中文" : "ENGLISH");
    build(cur, step, false);
  }

  // ---------- Operator console (bottom-center, outside the stage; fades out when the mouse is idle) ----------
  const Console = {
    init() {
      this.el = document.getElementById("console");
      if (!this.el) return;
      const actions = {
        home, first, prev, next, last, end,
        auto: () => setAutoplay(!autoplay),
        costumes: () => setCostumes(!Deck.costumesOn),
        music: () => setMusic(!Music.on),
        lang: () => setLang(I18n.zh ? "en" : "zh"),
      };
      this.el.addEventListener("mousedown", (e) => e.preventDefault()); // keep focus off buttons so Space/Enter stay deck keys
      this.el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.Sfx) Sfx.ensure();
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.act) actions[b.dataset.act]();
        else if (b.dataset.pace) setPace(b.dataset.pace);
      });
      this.autoBtn = this.el.querySelector('[data-act="auto"]');
      this.costumeBtn = this.el.querySelector('[data-act="costumes"]');
      this.musicBtn = this.el.querySelector('[data-act="music"]');
      this.langBtn = this.el.querySelector('[data-act="lang"]');
      this.posEl = this.el.querySelector(".con-pos");
      const wake = () => {
        this.el.classList.add("show");
        clearTimeout(this.t);
        this.t = setTimeout(() => !this.dragging && !this.el.matches(":hover") && this.el.classList.remove("show"), 2500);
      };
      document.addEventListener("mousemove", wake);
      this.el.addEventListener("mouseleave", wake);
      wake();

      // Collapse / expand (persisted)
      this.collapseBtn = this.el.querySelector(".con-collapse");
      this.collapseBtn.addEventListener("click", () => this.collapse(!this.el.classList.contains("collapsed")));
      this.collapse(localStorage.getItem("deck.console.collapsed") === "1", false);

      // Drag by the grip (position persisted; null = default bottom-center)
      try {
        this.placed = JSON.parse(localStorage.getItem("deck.console.pos"));
      } catch (e) {
        this.placed = null;
      }
      const grip = this.el.querySelector(".con-grip");
      grip.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = this.el.getBoundingClientRect();
        const dx = e.clientX - r.left;
        const dy = e.clientY - r.top;
        this.dragging = true;
        this.el.classList.add("dragging");
        grip.setPointerCapture(e.pointerId);
        const move = (ev) => this.place({ x: ev.clientX - dx, y: ev.clientY - dy });
        const up = () => {
          this.dragging = false;
          this.el.classList.remove("dragging");
          grip.removeEventListener("pointermove", move);
          grip.removeEventListener("pointerup", up);
          grip.removeEventListener("pointercancel", up);
          localStorage.setItem("deck.console.pos", JSON.stringify(this.placed));
          wake();
        };
        grip.addEventListener("pointermove", move);
        grip.addEventListener("pointerup", up);
        grip.addEventListener("pointercancel", up);
      });
      grip.addEventListener("dblclick", () => {
        this.placed = null; // double-click the grip to snap back to bottom-center
        localStorage.removeItem("deck.console.pos");
        this.place();
      });
      window.addEventListener("resize", () => this.place(this.placed));
      this.place(this.placed);
      if (document.fonts) document.fonts.ready.then(() => this.place(this.placed)); // width changes once the pixel font loads
    },
    /** Position the console (clamped to the window); no argument = default bottom-center. */
    place(p) {
      const w = this.el.offsetWidth;
      const h = this.el.offsetHeight;
      const x = p ? p.x : (window.innerWidth - w) / 2;
      const y = p ? p.y : window.innerHeight - h - 14;
      const cx = Math.max(4, Math.min(window.innerWidth - w - 4, x));
      const cy = Math.max(4, Math.min(window.innerHeight - h - 4, y));
      if (p) this.placed = { x: cx, y: cy };
      this.el.style.left = cx + "px";
      this.el.style.top = cy + "px";
    },
    collapse(on, save = true) {
      this.el.classList.toggle("collapsed", on);
      this.collapseBtn.textContent = on ? "▸" : "◂";
      this.collapseBtn.title = I18n.t(on ? "Expand console" : "Collapse console");
      if (save) {
        localStorage.setItem("deck.console.collapsed", on ? "1" : "0");
        this.place(this.placed);
      }
    },
    update() {
      if (!this.el) return;
      this.autoBtn.textContent = autoplay ? "❚❚" : "▶";
      this.autoBtn.classList.toggle("on", autoplay);
      this.autoBtn.title = I18n.t(autoplay ? "Autoplay ON — click to pause (A)" : "Autoplay OFF — click to auto-advance (A)");
      this.el.querySelectorAll("[data-pace]").forEach((b) => b.classList.toggle("on", b.dataset.pace === Pace.level));
      if (this.costumeBtn) {
        this.costumeBtn.classList.toggle("on", Deck.costumesOn);
        this.costumeBtn.title = I18n.t(Deck.costumesOn ? "Costumes ON — click to turn off (C)" : "Costumes OFF — click to turn on (C)");
      }
      if (this.musicBtn && window.Music) {
        this.musicBtn.classList.toggle("on", Music.on);
        this.musicBtn.title = I18n.t(Music.on ? "Music ON — click to turn off (M)" : "Music OFF — click to turn on (M)");
      }
      if (this.langBtn) this.langBtn.textContent = I18n.zh ? "EN" : "中";
      this.posEl.textContent = `${cur} · ${step + 1}/${SLIDES[cur].steps.length}`;
    },
  };

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove("show"), 1200);
  }

  function fit() {
    const st = document.getElementById("stage");
    const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    st.style.transform = `translate(-50%, -50%) scale(${k})`;
  }

  function init() {
    layer = document.getElementById("slide-layer");
    notesEl = document.getElementById("notes");
    progressEl = document.getElementById("progress");
    I18n.apply();
    HUD.init();
    Console.init();
    fit();
    window.addEventListener("resize", fit);

    document.addEventListener("keydown", (e) => {
      if (window.Sfx) Sfx.ensure();
      const k = e.key;
      if (["ArrowRight", " ", "PageDown", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "r" || k === "R") build(cur, 0, true);
      else if (k === "f" || k === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } else if (k === "n" || k === "N") notesEl.classList.toggle("show");
      else if (k === "s" || k === "S") {
        if (window.Sfx) { Sfx.on = !Sfx.on; toast(Sfx.on ? "SOUND ON" : "SOUND OFF"); }
        if (window.Music) Music.sync();
      } else if (k === "Home") home();
      else if (k === "End") end();
      else if ((k === "a" || k === "A") && !e.metaKey && !e.ctrlKey) setAutoplay(!autoplay);
      else if ((k === "c" || k === "C") && !e.metaKey && !e.ctrlKey) setCostumes(!Deck.costumesOn);
      else if ((k === "m" || k === "M") && !e.metaKey && !e.ctrlKey) setMusic(!Music.on);
      else if ((k === "l" || k === "L") && !e.metaKey && !e.ctrlKey) setLang(I18n.zh ? "en" : "zh");
      else if ((k === "p" || k === "P") && !e.metaKey && !e.ctrlKey) {
        const lv = Object.keys(PACES);
        setPace(lv[(lv.indexOf(Pace.level) + 1) % lv.length]);
      } else if (/^[0-9]$/.test(k)) build(+k, 0, true);
    });
    document.getElementById("viewport").addEventListener("click", () => {
      if (window.Sfx) Sfx.ensure();
      next();
    });

    const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
    if (m) build(+m[1], +(m[2] || 0), false);
    else build(0, 0, true);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
