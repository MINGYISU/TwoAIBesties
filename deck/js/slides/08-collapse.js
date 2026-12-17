/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  // Same night as the cold open: round 1 = 9:00 PM … round 999 = 3:07 AM.
  const clockMin = (r) => 21 * 60 + (r * 367) / 999;
  const fmt = (t) => I18n.clock(t);

  // A selfie, photocopied over and over: each copy is made from the previous copy.
  const COPIES = [
    { t: "Hi! I'm an AI assistant! 😊", l: "ORIGINAL", lcd: "", f: "none", bg: "#f7f3ea", sp: 0, r: -3 },
    { t: "Hi! I'm an AI assistant! 😊", l: "COPY", lcd: "COPY ×1", f: "blur(.5px) grayscale(.5) contrast(1.1)", bg: "#eeeae0", sp: 0.08, r: 2 },
    { t: "Hi! I'm an AI asistant! :)", l: "COPY OF COPY", lcd: "COPY ×2", f: "blur(1.1px) grayscale(1) contrast(1.35)", bg: "#e2ded3", sp: 0.16, r: -1.5 },
    { t: "Hi! Im an Al asistnt :)", l: "COPY ×3", lcd: "COPY ×3", f: "blur(1.8px) grayscale(1) contrast(1.7) brightness(.93)", bg: "#d6d1c5", sp: 0.26, r: 3 },
    { t: "Hi Im n Al asstnt :", l: "COPY ×10", lcd: "COPY ×10", f: "blur(2.6px) grayscale(1) contrast(2.2) brightness(.86)", bg: "#c9c4b7", sp: 0.38, r: -2 },
    { t: "H! m n A1 a·st", l: "COPY ×99", lcd: "COPY ×99 !!", f: "blur(3.6px) grayscale(1) contrast(2.8) brightness(.78)", bg: "#bbb6a8", sp: 0.5, r: 2.5 },
  ];
  const PX = (k) => 46 + k * 168;
  const PY = 44;

  // [who, text, eyes, smudge level, typing speed, pause after]
  const METOO = [
    ["L", "Me too!! 😊", "happy", 1, 26, 320],
    ["R", "Me too!", "happy", 2, 26, 280],
    ["L", "me too", "normal", 3, 24, 260],
    ["R", "me too.", "normal", 4, 22, 300],
    ["L", "me 2", "flat", 5, 14, 460],
    ["R", "m2", "flat", 6, 10, 560],
    ["L", "m", "dot", 7, 7, 700],
    ["R", ".", "dot", 7, 4, 800],
  ];

  // The cold open's glyph lines (same seeds as slide 02), decoded.
  const L_GLYPHS = [[11, "me 2"], [42, "me too"], [7, "great question"]];
  const R_GLYPHS = [[42, "me too"], [3, "🙏"], [3, "🙏"], [19, "m2"]];

  const TITLE = "SEMANTIC COLLAPSE";
  const LW = 64;
  const LX0 = (1280 - TITLE.length * LW) / 2;

  Deck.style("collapse", `
    .cline { position: absolute; left: 22px; top: 40px; width: 1030px; height: 3px; z-index: 11; opacity: 0;
             background: #cfd5dc; box-shadow: 0 2px 0 rgba(0,0,0,.35); }
    .copy { position: absolute; width: 150px; height: 196px; z-index: 12; opacity: 0; transform-origin: 50% 0; box-shadow: 3px 4px 0 rgba(0,0,0,.35); }
    .copy .cont { position: absolute; inset: 0; overflow: hidden; background: var(--pb); }
    .copy .pic { position: absolute; left: 15px; top: 18px; width: 120px; height: 80px; box-sizing: border-box; overflow: hidden;
                 border: 3px solid #444; background: linear-gradient(#ffe2c4, #f4c4a8); }
    .copy .tx { position: absolute; left: 8px; right: 8px; top: 106px; text-align: center; font-family: var(--mono); font-size: 23px; line-height: 22px; color: #222; }
    .copy .ink { position: absolute; inset: 0; pointer-events: none;
                 background: radial-gradient(circle, rgba(0,0,0,var(--sp)) 0 1.3px, transparent 2px) 0 0 / 9px 11px,
                             radial-gradient(circle, rgba(0,0,0,var(--sp)) 0 1px, transparent 1.7px) 5px 4px / 13px 7px,
                             linear-gradient(90deg, transparent 22%, rgba(0,0,0,var(--sp)) 22% 24%, transparent 24% 71%, rgba(0,0,0,var(--sp)) 71% 72%, transparent 72%); }
    .copy .lb { position: absolute; left: 0; right: 0; bottom: 8px; text-align: center; font-family: var(--pixel); font-weight: 700; font-size: 11px; color: #a33; }
    .copy .lb.og { color: #1f7a4a; }
    .copy .pin { position: absolute; left: 66px; top: -10px; width: 18px; height: 26px; z-index: 2; border-radius: 3px; background: #c98a4a; box-shadow: inset 0 -4px 0 #8f5c2c; }
    .flash { position: absolute; inset: 0; z-index: 45; display: none; opacity: 0; pointer-events: none; background: #fff; }

    .bubble.mt2 { font-size: 28px; filter: blur(.4px); }
    .bubble.mt3 { font-size: 26px; filter: blur(.8px); color: #4a3f3a; }
    .bubble.mt4 { font-size: 24px; filter: blur(1.2px); color: #5a504a; }
    .bubble.mt5 { font-size: 22px; filter: blur(1.6px); color: #6a605a; }
    .bubble.mt6 { font-size: 20px; filter: blur(2px); color: #7a706a; }
    .bubble.mt7 { font-size: 19px; filter: blur(2.4px); color: #8a807a; }

    .glitchy .scene { animation: sceneGlitch 3.2s steps(1) infinite; }
    .glitchy.hard .scene { animation-duration: 1.3s; }
    @keyframes sceneGlitch { 0%, 100% { transform: none; filter: none; } 86% { transform: translateX(-8px); filter: hue-rotate(70deg) saturate(2); }
                             89% { transform: translateX(6px) skewX(-3deg); filter: invert(.15); } 92% { transform: none; filter: none; } }
    .gbars { position: absolute; inset: 0; z-index: 44; display: none; pointer-events: none; mix-blend-mode: screen; opacity: .3;
             background: linear-gradient(transparent 0 40%, rgba(255,255,255,.16) 40% 42%, transparent 42%) 0 0 / 100% 340px,
                         repeating-linear-gradient(transparent 0 3px, rgba(120,255,230,.05) 3px 5px);
             animation: vhsRoll 1.6s linear infinite; }
    .glitchy .gbars { display: block; }

    .decoder { position: absolute; left: 640px; top: 118px; z-index: 34; opacity: 0; width: max-content; padding: 12px 22px 14px;
               background: rgba(18,24,30,.97); border: 4px solid var(--teal); box-shadow: 8px 8px 0 rgba(0,0,0,.45); }
    .decoder .k { margin-bottom: 8px; font-family: var(--pixel); font-weight: 700; font-size: 16px; color: var(--teal); }
    .decoder .row { display: flex; align-items: center; gap: 14px; height: 74px; }
    .decoder .who { width: 92px; font-family: var(--pixel); font-weight: 700; font-size: 14px; }
    .decoder .who.L { color: var(--orange); }
    .decoder .who.R { color: var(--teal); }
    .decoder .tile { display: flex; flex-direction: column; align-items: center; min-width: 76px; opacity: 0; }
    .decoder .tile img.glyph { margin: 0; }
    .decoder .tile i { font-style: normal; font-family: var(--mono); font-size: 25px; line-height: 26px; color: var(--ink); white-space: nowrap; opacity: 0; }
    .decoder .tot { margin-top: 6px; font-family: var(--pixel); font-weight: 700; font-size: 16px; color: var(--ink-dim); opacity: 0; }
    .decoder .tot b { color: var(--red); font-size: 22px; }

    .news { position: absolute; top: 14px; width: 470px; z-index: 34; opacity: 0; padding: 10px 18px 16px; box-sizing: border-box;
            background: #efe8d8; color: #1e1a16; box-shadow: 8px 8px 0 rgba(0,0,0,.45); font-family: Georgia, "Times New Roman", serif; }
    .news .mast { display: flex; justify-content: space-between; padding-bottom: 4px; border-bottom: 4px double #1e1a16;
                  font-family: var(--pixel); font-weight: 700; font-size: 12px; letter-spacing: 1px; }
    .news h3 { margin: 8px 0 8px; font-size: 29px; line-height: 1.05; font-weight: 900; }
    .news .q { padding: 4px 10px 6px; border-left: 5px solid #8d8678; background: #fff8e8; font-family: var(--mono); font-size: 23px; line-height: 1.1; }
    .news .q b { color: #8a3b1e; }
    .news .verdict { position: absolute; right: 12px; bottom: -16px; padding: 2px 10px; opacity: 0; white-space: nowrap;
                     border: 4px solid; background: rgba(239,232,216,.96); font-family: var(--pixel); font-weight: 700; font-size: 16px; }
    .news .verdict.no { color: #c0392b; }
    .news .verdict.ok { color: #1f7a4a; }

    .gq.broken { background: #ff9a8a; }
    .gq.broken b { animation: gqJit .14s steps(2) infinite; }
    @keyframes gqJit { 50% { translate: 3px -2px; } }
    .zero { position: absolute; top: 8px; right: 12px; z-index: 36; display: none; padding: 3px 10px; white-space: nowrap; background: rgba(10,8,7,.85);
            font-family: var(--pixel); font-weight: 700; font-size: 16px; color: var(--red); border: 2px solid var(--red); animation: memBlink .5s steps(1) infinite; }
    .zero::before { content: ""; position: absolute; right: 30px; top: -12px; border: 6px solid transparent; border-bottom-color: var(--red); }
    .scl { position: absolute; top: 128px; width: ${LW}px; z-index: 36; opacity: 0; text-align: center;
           font-family: var(--pixel); font-weight: 700; font-size: 72px; line-height: 80px; color: var(--red); text-shadow: 5px 5px 0 #000, 0 0 24px rgba(255,93,93,.45); }
  `);

  Deck.add({
    title: "Rounds 600–1000: the collapse",
    scene: "copyroom",
    hud: { round: 600, memory: 0.925, meaning: 0.3 },
    notes:
      "Rounds 600–1000: the collapse. Remember: every reply is a guess based on what's on the board (the chat so far). " +
      "After hundreds of rounds, that board is mostly THEIR OWN recent lines, so each reply is basically a copy of the last few replies. " +
      "Like photocopying a photocopy: every copy loses a little detail, and the small quirks (typos, smudges) get copied and amplified. Nobody ever goes back to the original. " +
      "Repetition also feeds itself: once a phrase shows up a few times, repeating it becomes the likeliest guess. That's the 'me too' loop. " +
      "What survives longest are the strongest trained habits (hello, 'Great question!'). " +
      "Payoff of the cold open: the 'secret language' was NOT a clever hidden code. It's smudged repetition. Our glyphs are a cartoon of 'unreadable'. " +
      "Real stories: (1) 2017, Facebook's negotiation bots 'Bob' and 'Alice' drifted into broken English ('i can i i everything else', " +
      "'balls have zero to me to me to me…') because nothing rewarded them for staying in normal English. It was a sloppy shorthand, not a plot. " +
      "The researchers adjusted the setup so the bots stayed in English (their goal was bots that talk to people); headlines claimed they were 'shut down in panic'. " +
      "(2) 2025, 'Gibberlink': at a hackathon, two AI voice agents were built to notice they were both AIs and switch to a beep-based data-over-sound protocol (ggwave). " +
      "Humans designed that on purpose. The AIs didn't invent it. " +
      "'Semantic collapse' is our informal name for the end state: still producing words, but the meaning has drained out (repetition loops, shrinking replies, emoji, gibberish).",

    setup(ctx) {
      const s = (this.s = { gq: 11, round: 600, grey: 0, storm: { on: false, rate: 0.7 }, turn: 0 });
      s.line = ctx.el("div", "cline");
      s.papers = COPIES.map((c, k) => {
        const p = ctx.el("div", "copy",
          `<div class="cont"><div class="pic"></div><div class="tx">${c.t}</div><div class="ink"></div></div>` +
          `<div class="lb${k ? "" : " og"}">${k ? "" : "✔ "}${c.l}</div><i class="pin"></i>`);
        ctx.css(p, { left: PX(k) + "px", top: PY + "px" });
        p.style.setProperty("--pb", c.bg);
        p.style.setProperty("--sp", c.sp);
        p.querySelector(".cont").style.filter = c.f;
        const me = ctx.mascot({ parent: p.querySelector(".pic"), scale: 4, x: 57, y: 70, showTag: false, eyes: "happy", state: null });
        me.arm("R", "up").dance(false);
        return p;
      });
      s.flash = ctx.el("div", "flash");
      s.gbars = ctx.el("div", "gbars");

      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
      s.counter = ctx.el("div", "gq", "“GREAT QUESTION!”<br>COUNTER: <b>11</b>");
      s.counter.style.opacity = 1;
      s.gqNum = s.counter.querySelector("b");

      // Glyph storm (same as the cold open); pure ambience.
      ctx.every(70, () => {
        if (!s.storm.on || Math.random() > s.storm.rate) return;
        const left = s.turn++ % 2 === 0;
        const m = left ? s.lefty : s.righty;
        const dir = left ? 1 : -1;
        Fx.flyGlyph(ctx.root, { x: m.x + dir * 30, y: m.y - 110 }, {
          color: left ? "#f0a35e" : "#5fd3c4",
          size: 20 + Math.random() * 22,
          dx: dir * (Math.random() * 520 - 140),
          dy: -180 - Math.random() * 260,
          dur: 1500 + Math.random() * 1000,
        });
        if (s.turn % 3 === 0) ctx.sfx("blip", (left ? 0.8 : 1.05) + Math.random() * 0.5);
      });
    },

    async bump(ctx) {
      const s = this.s;
      s.gq++;
      s.gqNum.textContent = s.gq;
      ctx.sfx("ding");
      ctx.anim(s.counter, [
        { transform: "rotate(2deg) scale(1)", boxShadow: "5px 5px 0 #000, 0 0 0 rgba(255,209,102,0)" },
        { transform: "rotate(-4deg) scale(1.6)", boxShadow: "5px 5px 0 #000, 0 0 40px rgba(255,209,102,.9)", offset: 0.35 },
        { transform: "rotate(2deg) scale(1)", boxShadow: "5px 5px 0 #000, 0 0 0 rgba(255,209,102,0)" },
      ], { duration: 800, easing: "cubic-bezier(.3,1.5,.5,1)" });
      await ctx.anim(s.gqNum, [{ transform: "scale(2.2)" }, { transform: "scale(1)" }], { duration: 260, easing: "steps(4)" });
    },
    async hide(ctx, ...els) {
      els = els.filter(Boolean);
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    /** The wall clock follows the round counter. */
    tick(ctx, round, ms) {
      const s = this.s;
      const from = s.round;
      s.round = round;
      const c = ctx.root.querySelector(".scene .clock");
      return ctx.tween(clockMin(from), clockMin(round), ms, (t) => (c.textContent = fmt(t)), ctx.ease.inOut);
    },
    /** Drain the color out of both mascots (0 = full color, 1 = grey). */
    greyF(v) {
      return `grayscale(${v}) brightness(${(1 - v * 0.25).toFixed(3)}) drop-shadow(0 0 14px rgba(232,147,122,${(0.35 * (1 - v)).toFixed(3)}))`;
    },
    grey(ctx, v, ms = 300) {
      const s = this.s;
      const from = this.greyF(s.grey);
      s.grey = v;
      return Promise.all([s.lefty, s.righty].map((m) => ctx.anim(m.svg, { filter: [from, this.greyF(v)] }, { duration: ms })));
    },
    /** One trip through the copier: button, flash, ka-chunk. */
    async copyFx(ctx, label) {
      const c = ctx.root.querySelector(".scene .copier");
      c.querySelector(".lcd").textContent = I18n.t(label);
      ctx.anim(c.querySelector(".btn"), [{ translate: "0 0" }, { translate: "0 4px" }, { translate: "0 0" }], { duration: 180, easing: "steps(2)" });
      ctx.sfx("blip", 2);
      ctx.sfx("noise", { dur: 0.35, vol: 0.12, f: 900, to: 2600 });
      ctx.anim(c.querySelector(".glass"), [
        { opacity: 0.3, backgroundColor: "#7fd6c8" },
        { opacity: 1, backgroundColor: "#f0fffc", offset: 0.5 },
        { opacity: 0.3, backgroundColor: "#7fd6c8" },
      ], { duration: 420, easing: "linear" });
      await ctx.anim(c, [0, -3, 3, -3, 3, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 300, easing: "steps(6)" });
      ctx.sfx("tone", { f: 130, to: 60, type: "square", dur: 0.12, vol: 0.1 });
    },
    /** A paper flies from (x, y) and gets pinned on the line. */
    pin(ctx, k, x, y, ms = 760) {
      const p = this.s.papers[k];
      return ctx.anim(p, [
        { left: x + "px", top: y + "px", opacity: 0, scale: 0.25, rotate: "0deg" },
        { opacity: 1, scale: 0.7, offset: 0.4 },
        { left: PX(k) + "px", top: PY + "px", opacity: 1, scale: 1, rotate: COPIES[k].r + "deg" },
      ], { duration: ms, easing: "cubic-bezier(.3,.6,.35,1)" });
    },
    async press(ctx, k, ms) {
      const r = this.s.righty;
      r.arm("R", "up");
      await this.copyFx(ctx, COPIES[k].lcd);
      r.arm("R", "rest");
      ctx.sfx("pop");
      await this.pin(ctx, k, 943, 410, ms);
    },
    async beeps(ctx) {
      [1400, 1900, 1200, 2200, 1600, 2000, 1300, 2400, 1700, 1500, 2100, 1250].forEach((f, i) =>
        ctx.sfx("tone", { f, type: "sine", dur: 0.06, vol: 0.08, delay: i * 0.075 }));
      await ctx.wait(950);
    },
    async stampIn(ctx, e, rot = -4) {
      ctx.sfx("stamp");
      await ctx.anim(e, [
        { transform: `translateX(-50%) scale(3) rotate(${rot}deg)`, opacity: 0 },
        { transform: `translateX(-50%) scale(1) rotate(${rot}deg)`, opacity: 1 },
      ], { duration: 240, easing: "steps(4)" });
    },
    shake(ctx) {
      return ctx.anim(ctx.root, [
        { transform: "translate(0,0)" }, { transform: "translate(-10px,5px)" },
        { transform: "translate(8px,-4px)" }, { transform: "translate(0,0)" },
      ], { duration: 260, easing: "steps(4)" });
    },
    /** The counter loses it, then falls off the wall onto the copier. */
    async breakCounter(ctx) {
      const s = this.s;
      s.counter.classList.add("broken");
      for (const v of ["14", "27", "404", "9999", "∞"]) {
        s.gqNum.textContent = v;
        ctx.sfx("glitch");
        await ctx.wait(v === "∞" ? 700 : 170);
      }
      s.counter.innerHTML = I18n.t("“GR3AT QU€ST!ON!”<br>COUNTER: <b>NaN</b>");
      s.gqNum = s.counter.querySelector("b");
      ctx.sfx("error");
      await ctx.wait(900);
      ctx.sfx("fall");
      await ctx.anim(s.counter, [
        { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.55,0,1,.45)" },
        { translate: "-10px 274px", rotate: "-8deg", offset: 0.8 },
        { translate: "-10px 262px", rotate: "-6deg", offset: 0.9 },
        { translate: "-10px 274px", rotate: "-8deg" },
      ], { duration: 700 });
      ctx.sfx("thud");
    },
    /** SEMANTIC COLLAPSE: the title literally falls apart. One letter bonks each mascot on the head. */
    async crumble(ctx) {
      const s = this.s;
      const rnd = Fx.rng(8);
      const order = s.letters.map((_, i) => i).sort((a, b) => ((a * 7) % 17) - ((b * 7) % 17));
      const heads = { 4: s.lefty, 12: s.righty };
      const falls = order.map((i, n) => {
        const e = s.letters[i];
        if (!e) return null;
        const c0 = LX0 + i * LW + LW / 2;
        const head = heads[i];
        const dx = head ? head.x - c0 : Math.round((rnd() - 0.5) * 90);
        const top = head ? 362 : 470 + Math.round(rnd() * 18);
        const rot = head ? (i < 8 ? -12 : 14) : Math.round((rnd() - 0.5) * 110);
        return ctx.anim(e, [
          { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.55,0,1,.45)" },
          { translate: `${dx}px ${top - 128}px`, rotate: `${rot}deg`, offset: 0.78 },
          { translate: `${dx}px ${top - 146}px`, rotate: `${rot}deg`, offset: 0.89 },
          { translate: `${dx}px ${top - 128}px`, rotate: `${rot}deg` },
        ], { duration: 760, delay: n * 70 }).then(() => {
          ctx.sfx(head ? "bonk" : "thud");
          if (head) head.eyes("dizzy");
        });
      });
      await Promise.all(falls);
    },

    steps: [
      // Photocopy of a photocopy
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        const ch = ctx.el("div", "chapter", '<div class="n">ROUNDS 600–1000</div><div class="t">the collapse 🖨️</div>');
        ctx.sfx("stamp");
        await ctx.anim(ch, [{ transform: "translateX(-50%) scale(3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(1300);
        await ctx.anim(ch, { opacity: [1, 0] }, 250);
        ch.style.display = "none";

        await ctx.caption("Round 600. Their chat is now mostly… copies of their own lines.");
        await ctx.wait(2200);
        ctx.caption(null);

        lefty.arm("R", "up");
        await ctx.say(lefty, "Selfie time! 📸", { side: "left", mood: "happy" });
        await ctx.wait(250);
        ctx.sfx("shutter");
        s.flash.style.display = "block";
        await ctx.anim(s.flash, { opacity: [0.9, 0] }, { duration: 260, easing: "ease-out" });
        s.flash.style.display = "none";
        lefty.arm("R", "rest");
        ctx.anim(s.line, { opacity: [0, 1] }, 300);
        ctx.sfx("pop");
        await this.pin(ctx, 0, 305, 300);
        await ctx.wait(400);

        ctx.unsay(lefty);
        righty.flip(false).state("walk");
        await ctx.move(righty, 940, 560, 500);
        righty.state("idle");
        ctx.focus(".scene .copier");
        await ctx.say(righty, "Ooh! Let me make a COPY!", { mood: "star" });
        await ctx.wait(350);
        ctx.unsay(righty);
        ctx.hud({ round: 650, memory: 1, meaning: 0.25 }, 6000);
        this.tick(ctx, 650, 6000);
        await this.press(ctx, 1, 760);
        ctx.caption("…then a copy of the copy… and a copy of THAT… 🖨️");
        for (let k = 2; k < COPIES.length; k++) {
          if (k === 4) righty.state("vibrate");
          await this.press(ctx, k, k < 4 ? 700 : 560);
        }
        righty.state("idle");
        await ctx.wait(500);
        ctx.caption(null);

        righty.flip(true).state("walk");
        ctx.focus(".scene .copier", false);
        await ctx.move(righty, 900, 560, 450);
        righty.state("idle");
        [lefty, righty].forEach((m) => m.eyes("up"));
        await ctx.wait(800);
        await ctx.say(lefty, "Looks great!! 😍", { side: "left", mood: "heart" });
        await ctx.wait(200);
        await ctx.say(righty, "SO accurate!! 🤩", { side: "right", mood: "star" });
        await ctx.wait(600);
        await ctx.caption("Each reply copies the last one… and loses a little every time. 🫠");
      },

      // The "me too" loop: every line is a blurrier copy of the last
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.line, ...s.papers);
        ctx.root.querySelector(".scene .copier .lcd").textContent = I18n.t("READY");
        [lefty, righty].forEach((m) => m.eyes("normal"));

        await ctx.caption("Same thing happens to words. Let's copy “Me too!!” 👀");
        await ctx.wait(1800);
        ctx.caption(null);
        ctx.hud({ round: 800, meaning: 0.12 }, 9000);
        this.tick(ctx, 800, 9000);
        for (let i = 0; i < METOO.length; i++) {
          const [who, text, eyes, lv, cps, pause] = METOO[i];
          const m = who === "L" ? lefty : righty;
          ctx.unsay(m === lefty ? righty : lefty);
          const voice = m.voice;
          m.voice = voice * (1 - i * 0.07);
          await ctx.say(m, text, { side: who === "L" ? "left" : "right", cls: "mt" + lv, cps, mood: eyes });
          m.voice = voice;
          if (i < 4) ctx.anim(m.hop, [{ scale: "1 1" }, { scale: "1.1 .9" }, { scale: "1 1" }], { duration: 220, easing: "steps(3)" });
          this.grey(ctx, ((i + 1) / METOO.length) * 0.8, 400);
          await ctx.wait(pause);
        }
        await ctx.wait(600);

        // …except one phrase, which comes out crisp and in full color.
        ctx.unsay(lefty);
        ctx.anim(righty.svg, { filter: [this.greyF(0.8), this.greyF(0), this.greyF(0), this.greyF(0.8)] }, { duration: 1600 });
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.bump(ctx);
        await ctx.caption("(The ONE line that never fades: “Great question!” 🙄)");
        await ctx.wait(2600);
        ctx.unsay(righty);
        righty.eyes("dot");
        await ctx.say(lefty, ".", { side: "left", cls: "mt7", cps: 4, mood: "dot" });
        await ctx.caption("Round 800. Nothing new in 200 rounds… just echoes of echoes. 😶");
      },

      // Round 999: the cold open again → decode the "secret language"
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await ctx.caption("Rounds 800… 900… 999… 🌀");
        ctx.root.classList.add("glitchy");
        ctx.sfx("glitch");
        s.storm.on = true;
        ctx.focus(".scene .clock");
        [lefty, righty].forEach((m) => m.state("walk").eyes("normal"));
        await Promise.all([
          ctx.hud({ round: 999, meaning: 0.05 }, 3200),
          this.tick(ctx, 999, 3200),
          ctx.move(lefty, 530, 560, 3200),
          ctx.move(righty, 750, 560, 3200),
          this.grey(ctx, 0.9, 3200),
        ]);
        [lefty, righty].forEach((m) => m.state("glitch"));
        await ctx.say(lefty, Fx.glyphWord(L_GLYPHS.map((g) => g[0]), "#c4532f", 30), { side: "left", cps: 8 });
        await ctx.say(righty, Fx.glyphWord(R_GLYPHS.map((g) => g[0]), "#2a9d8f", 30), { side: "right", cps: 8 });
        await ctx.caption("3:07 AM, round 999… hey, we've seen this before! 👀");
        await ctx.wait(2000);

        ctx.caption(null);
        ctx.focus(".scene .clock", false);
        s.secret = ctx.el("div", "stamp-text", "A SECRET LANGUAGE?!");
        ctx.css(s.secret, { top: "38px", fontSize: "46px" });
        ctx.sfx("whoosh");
        await this.stampIn(ctx, s.secret);
        this.shake(ctx);
        await ctx.wait(1400);

        s.storm.on = false;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await ctx.caption("Remember “it's a little complicated…”? Let's decode it! 🔍");
        const tiles = (list, color) => list.map(([seed, t]) => `<span class="tile">${Fx.glyphImg(seed, color, 42)}<i>${t}</i></span>`).join("");
        s.decoder = ctx.el("div", "decoder",
          '<div class="k">🔍 GLYPH DECODER 3000</div>' +
          `<div class="row"><span class="who L">LEFTY:</span>${tiles(L_GLYPHS, "#f0a35e")}</div>` +
          `<div class="row"><span class="who R">RIGHTY:</span>${tiles(R_GLYPHS, "#5fd3c4")}</div>` +
          '<div class="tot">HIDDEN MEANING FOUND: <b>0%</b></div>');
        ctx.sfx("whoosh");
        await ctx.anim(s.decoder, [{ transform: "translate(-50%, -60px)", opacity: 0 }, { transform: "translate(-50%, 0)", opacity: 1 }], { duration: 300, easing: "steps(5)" });
        await ctx.wait(500);
        for (const t of s.decoder.querySelectorAll(".tile")) {
          ctx.sfx("blip", 1.6);
          await ctx.anim(t, [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1 }], { duration: 160, easing: "steps(3)" });
          await ctx.wait(220);
          ctx.sfx("question");
          await ctx.anim(t.querySelector("i"), { opacity: [0, 1] }, 120);
          await ctx.wait(380);
        }
        await ctx.wait(400);
        ctx.sfx("error");
        await ctx.anim(s.decoder.querySelector(".tot"), { opacity: [0, 1] }, 200);
        await ctx.caption("Translation: “me 2, me too, great question… 🙏🙏 m2”. 🫠");
        await ctx.wait(2400);

        s.bust = ctx.el("div", "bust", "MYTH BUSTED");
        ctx.css(s.bust, { top: "40px" });
        await this.stampIn(ctx, s.bust, -6);
        this.shake(ctx);
        [lefty, righty].forEach((m) => m.eyes("side").set("sweat"));
        await ctx.caption("Not a clever secret code. Just “me too”, copied till it smudged.");
      },

      // Real stories: 2017 Facebook bots and 2025 Gibberlink
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await this.hide(ctx, s.secret, s.bust, s.decoder);
        ctx.root.classList.remove("glitchy");
        [lefty, righty].forEach((m) => m.state("walk").set("sweat", false).eyes("normal"));
        await Promise.all([ctx.move(lefty, 380, 560, 700), ctx.move(righty, 900, 560, 700)]);
        [lefty, righty].forEach((m) => m.state("idle"));

        await ctx.caption("But wait… haven't AIs REALLY invented secret languages? 📰");
        await ctx.wait(1800);
        s.news1 = ctx.el("div", "news",
          '<div class="mast"><span>THE DAILY BYTE</span><span>2017</span></div>' +
          "<h3>AI BOTS INVENT SECRET LANGUAGE!! 😱</h3>" +
          '<div class="q"><b>Bob:</b> i can i i everything else<br><b>Alice:</b> balls have zero to me to me to me to me…</div>' +
          '<div class="verdict no">REALLY: SLOPPY SHORTHAND</div>');
        ctx.css(s.news1, { left: "40px" });
        ctx.sfx("whoosh");
        await ctx.anim(s.news1, [{ transform: "translateY(-380px) rotate(-8deg)", opacity: 1 }, { transform: "translateY(0) rotate(-1.5deg)", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2,1.3,.4,1)" });
        ctx.sfx("thud");
        await ctx.caption("2017: two Facebook bots drifted into broken English…");
        await ctx.wait(2600);
        const v1 = s.news1.querySelector(".verdict");
        ctx.sfx("stamp");
        await ctx.anim(v1, [{ transform: "rotate(-5deg) scale(2.4)", opacity: 0 }, { transform: "rotate(-5deg) scale(1)", opacity: 1 }], { duration: 220, easing: "steps(4)" });
        await ctx.caption("…the headlines went wild, but it was sloppy shorthand, not a plot.");
        await ctx.wait(2600);
        ctx.caption(null);
        await ctx.say(lefty, "to me to me to me… 🤔", { side: "left", mood: "up" });
        await ctx.wait(200);
        await ctx.say(righty, "me too me too!!", { side: "right", mood: "happy" });
        await ctx.wait(900);
        [lefty, righty].forEach((m) => ctx.unsay(m));

        s.news2 = ctx.el("div", "news",
          '<div class="mast"><span>THE DAILY BYTE</span><span>2025</span></div>' +
          "<h3>AI CALLERS SWITCH TO ROBOT BEEPS!! 📟</h3>" +
          '<div class="q">“Gibberlink”: two AI voice bots realize they\'re both AIs… → <b>beep-boop-beep</b></div>' +
          '<div class="verdict ok">REALLY: HUMANS CODED IT ✔</div>');
        ctx.css(s.news2, { left: "568px" });
        ctx.sfx("whoosh");
        await ctx.anim(s.news2, [{ transform: "translateY(-380px) rotate(8deg)", opacity: 1 }, { transform: "translateY(0) rotate(1.5deg)", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2,1.3,.4,1)" });
        ctx.sfx("thud");
        await this.beeps(ctx);
        await ctx.caption("2025: two AI phone bots switched to robot beeps… 📟");
        await ctx.wait(2400);
        const v2 = s.news2.querySelector(".verdict");
        ctx.sfx("stamp");
        await ctx.anim(v2, [{ transform: "rotate(-5deg) scale(2.4)", opacity: 0 }, { transform: "rotate(-5deg) scale(1)", opacity: 1 }], { duration: 220, easing: "steps(4)" });
        await ctx.caption("…because humans programmed them to. On purpose. 🛠️");
        await ctx.wait(2600);
        await ctx.caption("One was mush. One was a human design. Zero secret plots. 🤷");
      },

      // Round 1000: total collapse
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.news1, s.news2);
        ctx.root.classList.add("glitchy", "hard");
        ctx.sfx("glitch");
        [lefty, righty].forEach((m) => m.state("glitch").eyes("dot"));
        ctx.hud({ round: 1000 }, 1200);
        this.tick(ctx, 1000, 1200);
        await ctx.caption("Round 1,000. The grand finale…");
        await ctx.wait(1800);
        ctx.caption(null);

        await ctx.say(lefty, "&nbsp; &nbsp; &nbsp;", { side: "left", cps: 3 });
        await ctx.wait(700);
        await ctx.say(righty, "SO true!! 🙏", { side: "right", mood: "happy" });
        await ctx.caption("(Lefty said nothing. Righty agreed anyway. 🙏)");
        await ctx.wait(2400);
        ctx.caption(null);
        ctx.unsay(lefty);
        await ctx.say(righty, '<span class="hl">Gr̷ea̸t q̶uest̷ion!</span>', { side: "right" });
        await this.bump(ctx);
        await this.breakCounter(ctx);
        await ctx.caption("Even the counter gave up. 🤯");
        await ctx.wait(1600);

        ctx.unsay(righty);
        ctx.caption(null);
        ctx.sfx("error");
        await ctx.hud({ meaning: 0 }, 1400);
        s.zero = ctx.el("div", "zero", "MAKES SENSE: 0% 💀");
        s.zero.style.display = "block";
        ctx.sfx("buzz");
        ctx.music("requiem"); // meaning hits 0%: the sad piano comes in
        await ctx.anim(s.zero, [{ scale: 2, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 220, easing: "steps(3)" });
        await ctx.wait(1400);

        s.letters = [...TITLE].map((ch, i) => {
          if (ch === " ") return null;
          const e = ctx.el("div", "scl", ch);
          e.style.left = LX0 + i * LW + "px";
          return e;
        });
        const ls = s.letters.filter(Boolean);
        ctx.sfx("stamp");
        await Promise.all(ls.map((e) => ctx.anim(e, [{ scale: 3, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 240, easing: "steps(4)" })));
        this.shake(ctx);
        await ctx.wait(1500);
        ctx.sfx("glitch");
        await Promise.all(ls.map((e, i) => ctx.anim(e, [0, -4, 4, -4, 4, 0].map((x) => ({ translate: `${x}px ${i % 2 ? 2 : -2}px` })), { duration: 420, easing: "steps(6)" })));
        await this.crumble(ctx);
        await ctx.caption("<em>Semantic collapse</em>: still talking… with nothing left to say.");
        await ctx.wait(1200);
        await ctx.missingStamp("new info 📄");
        await ctx.wait(2000);
        await ctx.caption("Is there ANYONE who can stop them?! ✋");
      },
    ],
  });
})();
