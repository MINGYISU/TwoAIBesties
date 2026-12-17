/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  // Same clock as slide 08: round 1 = 9:00 PM … round 999 = 3:07 AM.
  const clockMin = (r) => 21 * 60 + (r * 367) / 999;
  const fmt = (t) => I18n.clock(t);

  // Leftovers of the crumbled SEMANTIC COLLAPSE title: [letter, x, y, rotation]
  const RUBBLE = [
    ["C", 206, 462, 18], ["O", 250, 474, -40], ["S", 546, 462, -24], ["E", 598, 472, 38], ["M", 664, 458, -8],
    ["A", 714, 468, 64], ["L", 796, 470, 14], ["P", 958, 462, -70], ["E", 1008, 472, 30],
  ];

  // The "me too" loop creeping back: [who, text, eyes, pause after]
  const RELAPSE = [
    ["L", "So… falafel! 🥙", "happy", 380],
    ["R", "Great falafel!!", "star", 300],
    ["L", "You're great!!", "heart", 220],
    ["R", "No, YOU'RE great!!", "heart", 180],
    ["L", "Me too!!", "happy", 260],
    ["R", "me too", "normal", 380],
    ["L", "m2", "flat", 520],
  ];

  Deck.style("human", `
    .rub { position: absolute; z-index: 5; width: 64px; text-align: center; font-family: var(--pixel); font-weight: 700; font-size: 72px; line-height: 80px;
           color: var(--red); opacity: .85; text-shadow: 5px 5px 0 #000; }

    .hand { position: absolute; left: 640px; top: 56px; width: 240px; height: 240px; margin-left: -120px; z-index: 33; display: none; text-align: center; pointer-events: none; }
    .hand span { display: block; font-size: 196px; line-height: 240px; filter: drop-shadow(7px 9px 0 rgba(0,0,0,.45)); animation: handBob 1.8s ease-in-out infinite; }
    @keyframes handBob { 50% { translate: 0 -8px; } }
    .burst { position: absolute; left: 640px; top: 176px; width: 380px; height: 380px; margin: -190px 0 0 -190px; z-index: 32; display: none; pointer-events: none;
             background: var(--yellow); clip-path: polygon(50% 0, 59% 30%, 85% 10%, 72% 38%, 100% 42%, 74% 56%, 92% 84%, 62% 70%, 52% 100%, 42% 70%, 12% 90%, 28% 58%, 0 50%, 28% 38%, 12% 12%, 40% 28%); }
    .frz { position: absolute; inset: 0; z-index: 30; display: none; pointer-events: none; background: rgba(150,110,50,.2);
           box-shadow: inset 0 0 120px rgba(0,0,0,.55); }

    .hsay { position: absolute; right: 768px; top: 64px; z-index: 34; display: none; max-width: 450px; width: max-content; transform-origin: 100% 30%;
            padding: 10px 18px 12px; background: #dff0ff; color: #14263a; border: 4px solid #14263a; box-shadow: 6px 8px 0 rgba(0,0,0,.45);
            font-family: var(--mono); font-size: 32px; line-height: 1.05; }
    .hsay .who { position: absolute; left: -4px; top: -27px; padding: 3px 9px; background: #14263a; color: #dff0ff; white-space: nowrap;
                 font-family: var(--pixel); font-weight: 700; font-size: 12px; }
    .hsay::after { content: ""; position: absolute; right: -22px; top: 18px; border: 10px solid transparent; border-left-color: #14263a; }

    .fresh { position: absolute; left: 640px; top: 314px; width: 176px; margin-left: -88px; z-index: 31; display: none; padding: 10px 12px 34px; box-sizing: border-box;
             background: #fffdf6; color: #1e1a16; font-family: var(--mono); font-size: 27px; line-height: 1.12; white-space: nowrap;
             box-shadow: 3px 4px 0 rgba(0,0,0,.35), 0 0 34px rgba(255,236,150,.6); }
    .fresh h4 { margin: 0 0 6px; padding-bottom: 4px; border-bottom: 3px solid #1e1a16; text-align: center; font-family: var(--pixel); font-size: 13px; }
    .fresh .lb { position: absolute; left: 0; right: 0; bottom: 8px; text-align: center; font-family: var(--pixel); font-weight: 700; font-size: 11px; color: #1f7a4a; }
    .spk { position: absolute; z-index: 32; font-size: 30px; pointer-events: none; }

    .hitl { position: absolute; left: 640px; top: 20px; width: 760px; z-index: 34; opacity: 0; padding: 12px 22px 12px; box-sizing: border-box;
            background: rgba(18,24,34,.97); border: 4px solid var(--yellow); box-shadow: 8px 8px 0 rgba(0,0,0,.45); }
    .hitl .k { margin-bottom: 4px; font-family: var(--pixel); font-weight: 700; font-size: 20px; color: var(--yellow); }
    .hitl .row { display: flex; align-items: center; gap: 14px; height: 50px; opacity: 0; }
    .hitl .ic { width: 44px; font-size: 34px; text-align: center; }
    .hitl b { width: 200px; font-family: var(--pixel); font-size: 17px; color: var(--ink); }
    .hitl i { flex: 1; font-style: normal; font-family: var(--mono); font-size: 30px; color: var(--ink-dim); white-space: nowrap; }
    .hitl em { font-style: normal; font-family: var(--pixel); font-weight: 700; font-size: 24px; color: #7bd88f; opacity: 0; }

    .gone { position: absolute; left: 640px; top: 120px; z-index: 34; display: none; transform: translateX(-50%); padding: 6px 22px 8px; border-radius: 999px;
            background: rgba(52,56,68,.95); color: #cfd3dc; font-family: var(--mono); font-size: 32px; white-space: nowrap; box-shadow: 5px 6px 0 rgba(0,0,0,.4); }
    .gone b { color: #8fb8ff; font-weight: normal; }
    .dimr { position: absolute; inset: 0; z-index: 6; opacity: 0; pointer-events: none; background: rgba(6,8,22,.5); }
  `);

  Deck.add({
    title: "A human interrupts",
    scene: "copyroom",
    music: "requiem", // carried over from the collapse; cut dead by the human's STOP
    hud: { round: 1000, memory: 1, meaning: 0 },
    notes:
      "A human interrupts. Left alone, two AIs only ever see their own echoes: every reply is a guess based on the chat so far, " +
      "and after hundreds of rounds the chat so far is just… them. Nothing new ever comes in. " +
      "The last human they saw typed one line at round 0 and left. Now a human steps back in and breaks the loop by adding the five things the two AIs can't give each other, " +
      "one per phase we just watched (the gold MISSING stamps): " +
      "(1) a real 'no': someone who says 'that's wrong' (the AIs are trained people-pleasers and mostly agree with each other, slides 04–05); " +
      "(2) a goal, so the chat doesn't drift off to the cosmos (slide 06); " +
      "(3) memory: the human remembers how it started and what was decided, even when it has fallen off the whiteboard (slide 07); " +
      "(4) new info, a fresh 'original' to work from instead of copies of copies (slide 08); " +
      "(5) a stop, so it doesn't run all night. " +
      "This is called 'human in the loop'. Real multi-AI setups also add simple guard rails: a clear task, a round limit, and a human who checks the result. " +
      "The fix is not permanent: the human's message is still in the chat, but once the AIs only talk to each other again, " +
      "their own echoes pile up and push it out of view (slide 07's whiteboard). So they slide right back into the loop.",

    setup(ctx) {
      const s = (this.s = { round: 1000, grey: 0.9, storm: { on: true, rate: 0.6 }, turn: 0 });
      ctx.root.classList.add("glitchy", "hard");
      ctx.root.querySelector(".scene .clock").textContent = fmt(clockMin(1000));
      ctx.root.querySelector(".scene .copier .lcd").textContent = I18n.t("ERR: ¯\\_(ツ)_/¯");
      RUBBLE.forEach(([ch, x, y, r]) => ctx.css(ctx.el("div", "rub", ch), { left: x + "px", top: y + "px", rotate: r + "deg" }));
      s.gbars = ctx.el("div", "gbars");
      s.dimr = ctx.el("div", "dimr");

      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1, state: "glitch", eyes: "dot" });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true, state: "glitch", eyes: "dot" });
      [s.lefty, s.righty].forEach((m) => (m.svg.style.filter = this.greyF(s.grey)));

      // The counter is still lying where it fell in slide 08 (slid down the copier a bit, clear of Righty's bubbles).
      s.counter = ctx.el("div", "gq broken", "“GR3AT QU€ST!ON!”<br>COUNTER: <b>NaN</b>");
      ctx.css(s.counter, { opacity: 1, translate: "-14px 424px", rotate: "-6deg" });
      s.zero = ctx.el("div", "zero", "MAKES SENSE: 0% 💀");
      s.zero.style.display = "block";

      s.frz = ctx.el("div", "frz");
      s.pause = ctx.el("div", "vhs-label blink", "❚❚ PAUSE");
      s.pause.style.display = "none";
      s.burst = ctx.el("div", "burst");
      s.hand = ctx.el("div", "hand", "<span>✋</span>");
      s.handTx = s.hand.firstElementChild;
      s.hsay = ctx.el("div", "hsay", '<span class="who">🙋 A HUMAN</span><span class="tx"></span>');
      s.hsayTx = s.hsay.querySelector(".tx");
      s.paper = ctx.el("div", "fresh",
        "<h4>TEAM LUNCH 🍽️</h4>👥 6 people<br>🌱 1 vegan<br>💵 $60 total" + '<div class="lb">✨ FRESH ORIGINAL</div>');

      // Glyph storm (as in slides 02/08); pure ambience.
      ctx.every(70, () => {
        if (!s.storm.on || Math.random() > s.storm.rate) return;
        const left = s.turn++ % 2 === 0;
        const m = left ? s.lefty : s.righty;
        const dir = left ? 1 : -1;
        Fx.flyGlyph(ctx.root, { x: m.x + dir * 30, y: m.y - 110 }, {
          color: left ? "#f0a35e" : "#5fd3c4",
          size: 20 + Math.random() * 22,
          dx: dir * (Math.random() * 420 - 140),
          dy: -180 - Math.random() * 240,
          dur: 1500 + Math.random() * 1000,
        });
        if (s.turn % 3 === 0) ctx.sfx("blip", (left ? 0.8 : 1.05) + Math.random() * 0.5);
      });
    },

    async hide(ctx, ...els) {
      els = els.filter(Boolean);
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    tick(ctx, round, ms) {
      const s = this.s;
      const from = s.round;
      s.round = round;
      const c = ctx.root.querySelector(".scene .clock");
      return ctx.tween(clockMin(from), clockMin(round), ms, (t) => (c.textContent = fmt(t)), ctx.ease.inOut);
    },
    /** Next round: HUD + wall clock. */
    advance(ctx, round, meaning, ms = 700) {
      const v = { round };
      if (meaning != null) v.meaning = meaning;
      return Promise.all([ctx.hud(v, ms), this.tick(ctx, round, ms)]);
    },
    greyF(v) {
      return `grayscale(${v}) brightness(${(1 - v * 0.25).toFixed(3)}) drop-shadow(0 0 14px rgba(232,147,122,${(0.35 * (1 - v)).toFixed(3)}))`;
    },
    grey(ctx, v, ms = 300) {
      const s = this.s;
      const from = this.greyF(s.grey);
      s.grey = v;
      return Promise.all([s.lefty, s.righty].map((m) => ctx.anim(m.svg, { filter: [from, this.greyF(v)] }, { duration: ms })));
    },
    shake(ctx) {
      return ctx.anim(ctx.root, [
        { transform: "translate(0,0)" }, { transform: "translate(-12px,6px)" },
        { transform: "translate(9px,-5px)" }, { transform: "translate(0,0)" },
      ], { duration: 280, easing: "steps(4)" });
    },
    /** Record scratch: a fast noise sweep down, then up. */
    scratch(ctx) {
      ctx.sfx("noise", { dur: 0.09, vol: 0.35, f: 3200, to: 500, q: 3 });
      ctx.sfx("noise", { dur: 0.16, vol: 0.3, f: 600, to: 3000, q: 3, delay: 0.09 });
      ctx.sfx("tone", { f: 320, to: 70, type: "sawtooth", dur: 0.28, vol: 0.07, delay: 0.05 });
    },
    /** The human types into a blue chat bubble next to the hand. */
    async human(ctx, html, cps = 26) {
      const s = this.s;
      if (s.hsay.style.display !== "block") {
        s.hsay.style.display = "block";
        ctx.sfx("pop");
        ctx.anim(s.hsay, [{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { duration: 200, easing: "steps(3)" });
      }
      await ctx.type(s.hsayTx, html, { cps, sound: () => ctx.sfx("blip", 0.55) });
    },
    /** The broken counter on the copier wakes up… and still says NaN. */
    twitch(ctx) {
      const s = this.s;
      ctx.sfx("ding");
      ctx.sfx("glitch");
      return ctx.anim(s.counter, [{ scale: 1 }, { scale: 1.4, offset: 0.35 }, { scale: 1 }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" });
    },
    /** Freeze-frame: everything stops mid-air. */
    freeze(ctx) {
      const s = this.s;
      s.storm.on = false;
      ctx.root.classList.remove("glitchy", "hard");
      [s.lefty, s.righty].forEach((m) => m.state(null).eyes("shocked"));
      ctx.root.querySelectorAll(".glyph-fly").forEach((g) => g.getAnimations().forEach((a) => a.pause()));
    },
    /** Frozen glyphs (and the glyph bubbles) drop to the floor. */
    async dropAll(ctx) {
      const s = this.s;
      if (!ctx.instant) {
        ctx.root.querySelectorAll(".glyph-fly").forEach((g, i) => {
          const cs = getComputedStyle(g);
          const tf = cs.transform;
          const op = Math.max(0.5, +cs.opacity);
          const y = ctx.pos(g).y;
          g.getAnimations().forEach((a) => a.cancel());
          g.style.transform = tf;
          g.style.opacity = op;
          g.animate([{ translate: "0 0", opacity: op }, { translate: `0 ${Math.max(40, 520 - y)}px`, opacity: op, offset: 0.85 }, { translate: `0 ${Math.max(40, 520 - y)}px`, opacity: 0 }],
            { duration: 520 + (i % 5) * 60, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" }).finished.then(() => g.remove(), () => {});
        });
      }
      ctx.sfx("fall");
      const bubbles = [s.lefty, s.righty].map((m) => m.bubble).filter(Boolean);
      await Promise.all(bubbles.map((b, i) => ctx.anim(b, [
        { translate: "0 0", rotate: "0deg", opacity: 1 },
        { translate: `0 150px`, rotate: `${i ? 14 : -14}deg`, opacity: 0 },
      ], { duration: 560, easing: "cubic-bezier(.55,0,1,.45)" })));
      [s.lefty, s.righty].forEach((m) => ctx.unsay(m));
      ctx.sfx("thud");
    },
    sparkles(ctx) {
      if (ctx.instant) return;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const d = ctx.el("div", "spk", "✨");
        ctx.css(d, { left: 625 + Math.cos(a) * 110 + "px", top: 386 + Math.sin(a) * 120 + "px" });
        d.animate([
          { scale: 0.2, opacity: 0 },
          { scale: 1.2, opacity: 1, offset: 0.4 },
          { scale: 0.5, opacity: 0, translate: `${Math.cos(a) * 40}px ${Math.sin(a) * 40}px` },
        ], { duration: 900, delay: i * 60, fill: "both" }).finished.then(() => d.remove(), () => {});
      }
    },

    steps: [
      // ✋ STOP!
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("Round 1,000… and still going. Nobody is stopping them. 🌀");
        await ctx.wait(1000);
        await ctx.say(lefty, Fx.glyphWord([11, 42, 7], "#c4532f", 30), { side: "left", cps: 8 });
        await ctx.say(righty, Fx.glyphWord([42, 3, 3, 19], "#2a9d8f", 30), { side: "right", cps: 8 });
        await ctx.wait(1400);
        ctx.caption(null);

        s.hand.style.display = "block";
        ctx.sfx("whoosh");
        await ctx.anim(s.hand, [
          { translate: "0 -440px", rotate: "-14deg" },
          { translate: "0 16px", rotate: "4deg", offset: 0.75 },
          { translate: "0 0", rotate: "0deg" },
        ], { duration: 380, easing: "cubic-bezier(.3,.7,.4,1)" });
        this.scratch(ctx);
        ctx.music(null, { fade: 0.2 });
        this.freeze(ctx);
        s.burst.style.display = s.frz.style.display = s.pause.style.display = "block";
        this.shake(ctx);
        await ctx.anim(s.burst, [{ scale: 0.3, opacity: 1 }, { scale: 1.1, opacity: 1 }], { duration: 160, easing: "steps(3)" });
        await ctx.wait(700);
        await ctx.anim(s.burst, { opacity: [1, 0] }, 300);
        s.burst.style.display = "none";
        await ctx.wait(400);

        await this.human(ctx, "STOP!! What are you two even SAYING?! 😳");
        await ctx.wait(900);
        s.frz.style.display = s.pause.style.display = "none";
        await this.dropAll(ctx);
        [lefty, righty].forEach((m) => m.state("idle"));
        await ctx.wait(500);

        lefty.arm("R", "wave");
        await ctx.say(lefty, "…um. Hi? 👋", { side: "left", mood: "shocked" });
        await ctx.wait(300);
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        await ctx.wait(300);
        await this.human(ctx, "…that wasn't a question.");
        lefty.arm("R", "rest");
        [lefty, righty].forEach((m) => m.eyes("side").set("sweat"));
        await ctx.caption("Finally! A <em>human</em> steps back in. ✋");
      },

      // A fresh original: real input, a real goal, and a "no"
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.set("sweat", false).eyes("normal");
        });
        ctx.caption(null);
        await this.human(ctx, "Real question: team lunch for 6. One is vegan. $60 total. Ideas?");
        await ctx.wait(500);

        s.paper.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(s.paper, [
          { translate: "0 -150px", rotate: "0deg", opacity: 0 },
          { translate: "0 0", rotate: "-2deg", opacity: 1 },
        ], { duration: 600, easing: "cubic-bezier(.3,1.4,.5,1)" });
        ctx.sfx("sparkle");
        this.sparkles(ctx);
        [lefty, righty].forEach((m) => {
          m.eyes("star");
          ctx.jump(m, 50);
        });
        ctx.root.querySelector(".scene .copier .lcd").textContent = I18n.t("READY");
        await Promise.all([this.grey(ctx, 0.35, 900), ctx.hud({ meaning: 0.4 }, 900), this.hide(ctx, s.zero)]);
        await ctx.caption("Something NEW to work with: a fresh original! ✨");
        await ctx.wait(2200);
        ctx.caption(null);

        await ctx.say(lefty, "$60 ÷ 6 = $10 each! 🧮", { side: "left", mood: "happy" });
        this.advance(ctx, 1001, 0.55);
        await ctx.wait(300);
        await ctx.say(righty, "Bean tacos? They're vegan! 🌮", { side: "right", mood: "happy" });
        this.advance(ctx, 1002, 0.65);
        await ctx.wait(600);

        ctx.sfx("buzz");
        ctx.anim(s.handTx, [0, -16, 16, -16, 16, 0].map((r) => ({ rotate: r + "deg" })), { duration: 520, easing: "steps(6)" });
        await this.human(ctx, "Nope. Our vegan hates beans. 🙅");
        [lefty, righty].forEach((m) => m.eyes("shocked"));
        await ctx.caption("Whoa. Someone who says “no”! 😮");
        await ctx.wait(1800);
        ctx.caption(null);
        [lefty, righty].forEach((m) => ctx.unsay(m));

        await ctx.say(righty, "Falafel wraps, then! 🥙", { side: "right", mood: "star" });
        this.advance(ctx, 1003, 0.8);
        await ctx.wait(300);
        await ctx.say(lefty, "$9 each. Under budget! ✔", { side: "left", mood: "happy" });
        ctx.hud({ meaning: 0.9 }, 700);
        await ctx.wait(500);

        s.handTx.textContent = "👍";
        ctx.sfx("ding");
        ctx.anim(s.handTx, [{ scale: 0.6 }, { scale: 1.2 }, { scale: 1 }], { duration: 360, easing: "steps(4)" });
        await this.human(ctx, "Perfect. Thanks! 🙌");
        [lefty, righty].forEach((m) => m.eyes("happy"));
        await ctx.caption("3 rounds with a human → it makes sense again! 📈");
      },

      // Why it worked: human in the loop
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        ctx.sfx("whoosh");
        await Promise.all([
          ctx.anim(s.hand, [{ translate: "0 0" }, { translate: "0 -460px" }], { duration: 420, easing: "ease-in" }),
          this.hide(ctx, s.hsay, s.paper),
        ]);
        s.hand.style.display = "none";
        [lefty, righty].forEach((m) => m.eyes("normal"));

        await ctx.caption("Why did that work? 🤔");
        await ctx.wait(1200);
        s.card = ctx.el("div", "hitl",
          '<div class="k">🙋 WHAT THE HUMAN BROUGHT</div>' +
          [
            ["🙅", "A “NO!”", "no more yes-bots 👑"],
            ["🎯", "A GOAL", "no more drifting off 🌌"],
            ["📝", "MEMORY", "no more forgetting the start 🧱"],
            ["📄", "NEW INFO", "no more copies of copies 🖨️"],
            ["✋", "A STOP", "no more chatting till 3 AM 🕒"],
          ].map(([ic, b, t]) => `<div class="row"><span class="ic">${ic}</span><b>${b}</b><i>→ ${t}</i><em>✔</em></div>`).join(""));
        ctx.sfx("whoosh");
        await ctx.anim(s.card, [{ transform: "translate(-50%, -60px)", opacity: 0 }, { transform: "translate(-50%, 0)", opacity: 1 }], { duration: 300, easing: "steps(5)" });
        ctx.caption(null);
        await ctx.wait(400);

        const rows = s.card.querySelectorAll(".row");
        for (let i = 0; i < rows.length; i++) {
          ctx.sfx("blip", 1.6);
          await ctx.anim(rows[i], [{ opacity: 0, translate: "-30px 0" }, { opacity: 1, translate: "0 0" }], { duration: 200, easing: "steps(4)" });
          await ctx.wait(700);
          ctx.sfx("ding");
          await ctx.anim(rows[i].querySelector("em"), [{ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }], { duration: 180, easing: "steps(3)" });
          if (i === 0) {
            await ctx.wait(300);
            await ctx.say(righty, "“No”?? What's that?! 😳", { side: "right", mood: "shocked" });
            await ctx.wait(200);
            await ctx.say(lefty, "Never heard of it! 😅", { side: "left", mood: "happy" });
            await ctx.wait(1300);
            [lefty, righty].forEach((m) => {
              ctx.unsay(m);
              m.eyes("normal");
            });
          }
          await ctx.wait(700);
        }
        await ctx.caption("That's called a “<em>human in the loop</em>”. 🙋");
        await ctx.wait(2600);
        await ctx.caption("Real setups add a clear goal, a round limit, and a human check. ✔");
      },

      // The human logs off… and the loop creeps back
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await this.hide(ctx, s.card);

        s.gone = ctx.el("div", "gone", "👋 <b>A human</b> has left the chat.");
        s.gone.style.display = "block";
        ctx.sfx("tone", { f: 660, type: "sine", dur: 0.14, vol: 0.12 });
        ctx.sfx("tone", { f: 440, type: "sine", dur: 0.22, vol: 0.12, delay: 0.15 });
        ctx.anim(s.gone, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { duration: 220, easing: "steps(3)" });
        await ctx.wait(500);
        ctx.sfx("tone", { f: 90, type: "square", dur: 0.06, vol: 0.08 });
        const lights = [...ctx.root.querySelectorAll(".scene .tube, .scene .tglow")];
        await Promise.all([ctx.anim(s.dimr, { opacity: [0, 1] }, 500), ...lights.map((l) => ctx.anim(l, { opacity: [1, 0.25] }, 500))]);
        await ctx.caption("…and then the human logs off for the night. 🌙");
        await ctx.wait(2000);
        ctx.caption(null);
        await this.hide(ctx, s.gone);

        lefty.eyes("side");
        righty.eyes("side");
        await ctx.wait(1200);
        for (let i = 0; i < RELAPSE.length; i++) {
          const [who, text, eyes, pause] = RELAPSE[i];
          const m = who === "L" ? lefty : righty;
          ctx.unsay(m === lefty ? righty : lefty);
          await ctx.say(m, text, { side: who === "L" ? "left" : "right", mood: eyes, cps: 30 });
          ctx.anim(m.hop, [{ scale: "1 1" }, { scale: "1.1 .9" }, { scale: "1 1" }], { duration: 200, easing: "steps(3)" });
          const p = (i + 1) / RELAPSE.length;
          this.grey(ctx, 0.35 + p * 0.45, 400);
          this.advance(ctx, 1003 + i + 1, 0.9 - p * 0.55, 400);
          await ctx.wait(pause);
        }
        ctx.root.classList.add("glitchy");
        ctx.sfx("glitch");
        ctx.unsay(lefty);
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        await ctx.caption("No human → nothing new comes in → right back into the loop. 🔁");
        await ctx.wait(3000);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        lefty.state("sleep").eyes("closed");
        righty.state("sleep").eyes("closed");
        ctx.root.classList.remove("glitchy");
        ctx.sfx("tone", { f: 300, to: 150, type: "sine", dur: 0.5, vol: 0.08 });
        await ctx.caption("Will a good night's sleep fix them? 😴☀️");
      },
    ],
  });
})();
