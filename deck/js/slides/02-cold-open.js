/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.add({
  title: "Cold open",
  scene: "bedroom",
  hud: { round: 990, memory: 0.97, meaning: 0.05 },
  notes:
    "Opens through the peephole from the last slide: same besties, but it's round 999 and they're speaking pure gibberish. " +
    "Play up the confusion: what is happening? Can anyone read this? Why do they talk like that? " +
    "Then: the only way to find out is to rewind and watch how they got here.",

  setup(ctx) {
    const s = (this.s = { storm: { on: false, rate: 0.8 }, turn: 0 });
    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 530, y: 560, voice: 1 });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 750, y: 560, voice: 1.3, flip: true });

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

  steps: [
    // Peek in through the peephole: the besties at round 999, chatting in gibberish
    async function (ctx) {
      const { lefty, righty } = this.s;
      const chatter = (on) =>
        [lefty, righty].forEach((m) => {
          m.state(on ? "talk" : "idle");
          m.talking(on);
        });
      [lefty, righty].forEach((m) => {
        m.eyes("heart");
        m.set("blush", true);
      });
      ctx.caption("<em>*tiptoes in*</em> …there they are. Still chatting. 🤫");
      await ctx.iris(640, 470, 210, 900, 1300);
      this.s.storm.on = true;
      chatter(true);
      ctx.hud({ round: 999 }, 1800);
      await ctx.wait(900);
      await ctx.say(lefty, Fx.glyphWord([11, 42, 7], "#c4532f", 30), { side: "left", cps: 8 });
      chatter(true);
      await ctx.say(righty, Fx.glyphWord([42, 3, 3, 19], "#2a9d8f", 30), { side: "right", cps: 8 });
      chatter(true);
      await ctx.caption("Wait… wait wait wait. What is <em>happening</em>?!");
    },

    // They notice the audience...
    async function (ctx) {
      const { lefty, righty, storm } = this.s;
      storm.on = false;
      [lefty, righty].forEach((m) => {
        m.state(null);
        m.talking(false);
        ctx.unsay(m);
      });
      ctx.caption("<em>Round 999</em> of their chat. Can <em>anyone</em> read this?");
      await ctx.wait(700);
      [lefty, righty].forEach((m) => {
        m.eyes("shocked");
        m.set("blush", false);
        m.emote("!");
      });
      ctx.sfx("pop");
      await ctx.wait(800);
      [lefty, righty].forEach((m) => {
        m.emote(null);
        m.eyes("normal");
        m.set("sweat", true);
      });
      await ctx.wait(900);
      await ctx.caption("Yeah… me neither.");
      await ctx.wait(700);
      [lefty, righty].forEach((m) => {
        m.set("sweat", false);
        m.eyes("side");
        m.state("talk");
        m.talking(true);
      });
      storm.rate = 0.35;
      storm.on = true;
      await ctx.say(lefty, Fx.glyphWord([5, 77], "#c4532f", 24), { side: "left", cls: "whisper", cps: 6 });
      lefty.talking(true);
    },

    // A SECRET LANGUAGE?!
    async function (ctx) {
      const s = this.s;
      ctx.caption(null);
      s.stamp = ctx.el("div", "stamp-text", "A SECRET LANGUAGE?!");
      ctx.css(s.stamp, { top: "70px", fontSize: "64px" });
      ctx.sfx("whoosh");
      await ctx.anim(s.stamp, [
        { transform: "translateX(-50%) scale(3) rotate(-12deg)", opacity: 0 },
        { transform: "translateX(-50%) scale(1) rotate(-4deg)", opacity: 1 },
      ], { duration: 260, easing: "steps(5)" });
      ctx.sfx("stamp");
      ctx.anim(ctx.root, [
        { transform: "translate(0,0)" }, { transform: "translate(-10px,5px)" },
        { transform: "translate(8px,-4px)" }, { transform: "translate(0,0)" },
      ], { duration: 260, easing: "steps(4)" });
      await ctx.wait(600);
      s.spoiler = ctx.el("div", "abs center-x dim", "(well… that's a little complicated…)");
      ctx.css(s.spoiler, { top: "160px", fontSize: "30px", opacity: 0 });
      ctx.anim(s.spoiler, { opacity: [0, 1] }, 300);
      await ctx.caption("What are they even <em>saying</em>? And why do they talk like <em>that</em>?");
    },

    // Rewind to find out how they got here
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      ctx.caption("Only one way to find out… let's <em>rewind</em> and watch how they got here.");
      await ctx.wait(1600);
      s.storm.on = false;
      [s.stamp, s.spoiler].forEach((e) => e && e.remove());
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.talking(false);
        m.eyes("normal");
        m.state("walk");
      });

      ctx.root.classList.add("vhs-on");
      const bars = ctx.el("div", "vhs-bars");
      const label = ctx.el("div", "vhs-label blink", "◀◀ REW");
      ctx.sfx("rewind");

      if (!ctx.instant) {
        ctx.root.querySelectorAll(".glyph-fly").forEach((g) => g.getAnimations().forEach((a) => (a.playbackRate = -3)));
        // glyphs get sucked back into their mouths
        const stopSuck = ctx.every(60, () => {
          const left = Math.random() < 0.5;
          const m = left ? lefty : righty;
          const g = Fx.flyGlyph(ctx.root, { x: m.x, y: m.y - 110 }, {
            color: left ? "#f0a35e" : "#5fd3c4", size: 18 + Math.random() * 18,
            dx: (Math.random() - 0.5) * 700, dy: -150 - Math.random() * 300, dur: 900,
          });
          g.getAnimations().forEach((a) => {
            a.currentTime = 899;
            a.playbackRate = -1.5;
          });
        });
        ctx.wait(1300).then(stopSuck);
        ctx.wait(800).then(() => ctx.sfx("rewind"));
      }

      // the bedroom clock spins back too: 3:07 AM → 9:00 PM (minutes counted from midnight the day before)
      const clock = ctx.root.querySelector(".scene .clock");
      const fmt = (t) => I18n.clock(t);
      ctx.focus(clock);
      await Promise.all([
        clock && ctx.tween(27 * 60 + 7, 21 * 60, 2000, (t) => (clock.textContent = fmt(t))),
        ctx.hud({ round: 1, memory: 0, meaning: 1 }, 2000),
        ctx.move(lefty, 380, 560, 2000, "ease-in-out"),
        ctx.move(righty, 900, 560, 2000, "ease-in-out"),
      ]);

      bars.remove();
      ctx.root.classList.remove("vhs-on");
      label.classList.remove("blink");
      label.textContent = I18n.t("▶ PLAY");
      [lefty, righty].forEach((m) => m.state("idle"));
      ctx.sfx("ding");
      await ctx.wait(900);
      label.remove();
      ctx.focus(clock, false);
      await ctx.caption("Back to <em>round 1</em>… when they were total strangers.");
    },
  ],
});
