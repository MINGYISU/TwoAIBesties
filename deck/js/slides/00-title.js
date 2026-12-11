/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.style("title", `
  .uw-pre { top: 46px; opacity: 0; display: flex; align-items: center; gap: 14px; white-space: nowrap;
            font-family: var(--pixel); font-weight: 700; font-size: 18px; letter-spacing: 3px; color: var(--yellow); }
  .uw-pre span { min-width: 1px; }
`);

Deck.add({
  title: "Title",
  scene: "marquee",
  music: "title", // starts on the first click/key (browsers keep audio muted until then)
  hud: false,
  notes:
    "Welcome! Today: what happens when you let two AIs chat with each other… for 1,000 rounds. " +
    "Click to drop in our two stars (and meet a Waterloo local: the goose). The 'Great question!' joke pays off later.",

  setup(ctx) {
    const s = (this.s = {});
    s.pre = ctx.el("div", "abs center-x uw-pre", `${UW.crest(1.25)}<span></span>${UW.crest(1.25)}`);
    s.preText = s.pre.querySelector("span");
    s.l1 = ctx.el("div", "abs pixel-title glow-clay center-x", "");
    ctx.css(s.l1, { top: "92px", fontSize: "76px", whiteSpace: "nowrap" });
    s.l2 = ctx.el("div", "abs pixel-title glow-teal center-x", "");
    ctx.css(s.l2, { top: "180px", fontSize: "76px", whiteSpace: "nowrap" });
    s.sub = ctx.el("div", "abs center-x dim", "");
    ctx.css(s.sub, { top: "280px", fontSize: "34px", whiteSpace: "nowrap" });

    // twinkling background pixels
    for (let i = 0; i < 40; i++) {
      const p = ctx.el("div", "abs");
      const size = Math.random() < 0.2 ? 6 : 3;
      ctx.css(p, {
        left: Math.random() * 1280 + "px", top: Math.random() * 640 + "px", width: size + "px", height: size + "px",
        background: Math.random() < 0.5 ? "var(--clay)" : "var(--teal)", opacity: 0.25,
      });
      p.animate([{ opacity: 0.05 }, { opacity: 0.45 }, { opacity: 0.05 }], {
        duration: 1500 + Math.random() * 2500, iterations: Infinity, delay: -Math.random() * 3000, easing: "steps(4)",
      });
    }

    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 470, y: 590, voice: 1, showTag: false });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 810, y: 590, voice: 1.3, flip: true, showTag: false });
    [s.lefty, s.righty].forEach((m) => ctx.css(m.hop, { transform: "translateY(-900px)" }));
    s.goose = UW.goose(ctx, { x: 1400, y: 640, px: 5 });
  },

  steps: [
    async function (ctx) {
      const s = this.s;
      await ctx.wait(300);
      ctx.sfx("pop");
      await ctx.anim(s.pre, { opacity: [0, 1] }, 250);
      await ctx.type(s.preText, "UNIVERSITY OF WATERLOO PRESENTS", { cps: 34, sound: () => ctx.sfx("blip", 1.2) });
      await ctx.wait(250);
      await ctx.type(s.l1, "TWO AIs,", { cps: 14, sound: () => ctx.sfx("blip", 0.7) });
      await ctx.type(s.l2, "1,000 ROUNDS", { cps: 14, sound: () => ctx.sfx("blip", 0.9) });
      ctx.sfx("ding");
      await ctx.wait(400);
      await ctx.type(s.sub, 'or: how they became besties <span style="color:var(--pink)">♥</span>', { cps: 30, sound: () => ctx.sfx("blip", 1.4) });
    },

    async function (ctx) {
      const s = this.s;
      const drop = async (m) => {
        await ctx.anim(m.hop, [{ transform: "translateY(-900px)" }, { transform: "translateY(0)" }], { duration: 520, easing: "cubic-bezier(.55,0,1,.45)" });
        ctx.sfx("thud");
        ctx.puff(m);
        await ctx.anim(m.body, [
          { transform: "scale(1.25, .7)" }, { transform: "scale(.92, 1.1)" }, { transform: "scale(1, 1)" },
        ], { duration: 320, easing: "steps(6)" });
      };
      await drop(s.lefty);
      await ctx.wait(150);
      await drop(s.righty);
      await ctx.wait(250);
      s.lefty.showTag(true);
      ctx.sfx("pop");
      await ctx.wait(200);
      s.righty.showTag(true);
      ctx.sfx("pop");

      // A Waterloo local wanders across the stage to inspect the new arrivals.
      await ctx.wait(300);
      await UW.waddle(ctx, s.goose, 640, 1500);
      await ctx.wait(200);
      [s.lefty, s.righty].forEach((m) => m.eyes("shocked"));
      await UW.honk(ctx, s.goose);
      await ctx.wait(250);
      await UW.waddle(ctx, s.goose, -140, 1600);
      [s.lefty, s.righty].forEach((m) => m.eyes("normal"));
    },

    async function (ctx) {
      const { lefty, righty } = this.s;
      lefty.arm("R", "wave");
      await ctx.say(lefty, "Hi!", { hold: 500, mood: "happy" });
      lefty.arm("R", "rest");
      righty.eyes("star");
      righty.mouth("smile");
      await ctx.say(righty, 'That\'s a <span class="hl">great question!</span>', { hold: 500 });
      ctx.unsay(lefty);
      lefty.eyes("dot");
      ctx.emote(lefty, "?");
      await ctx.wait(300);
      await ctx.caption("(Nobody asked a question.)");
    },
  ],
});
