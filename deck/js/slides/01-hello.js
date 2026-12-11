/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.style("hello", `
  .spot {
    position: absolute; width: 420px; height: 560px; bottom: 60px; margin-left: -210px; z-index: 1; pointer-events: none;
    background: radial-gradient(ellipse 50% 22% at 50% 92%, rgba(255,230,200,.22), transparent 70%),
                linear-gradient(to bottom, rgba(255,230,200,0) 0%, rgba(255,230,200,.07) 100%);
    clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%);
  }
  .flash { position: absolute; inset: -40px; background: #fff; z-index: 48; pointer-events: none; opacity: 0; }
  .polaroid {
    position: absolute; left: 50%; top: 196px; width: 540px; height: 380px; margin-left: -270px; z-index: 5;
    border: 18px solid #f6efe6; border-bottom-width: 86px; box-shadow: 10px 12px 0 rgba(0,0,0,.45);
    background: rgba(255,240,225,.06); pointer-events: none;
  }
  .polaroid .label {
    position: absolute; left: 0; right: 0; bottom: -74px; text-align: center;
    font-family: "Marker Felt", "Comic Sans MS", "Chalkboard SE", cursive; font-size: 40px; color: #3a2a22;
  }
  .polaroid .tape {
    position: absolute; top: -34px; left: 50%; width: 130px; height: 36px; margin-left: -65px;
    background: rgba(255,209,102,.55); transform: rotate(-4deg);
  }
  .sparkle { position: absolute; z-index: 30; font-family: var(--pixel); font-size: 34px; color: var(--yellow); text-shadow: 2px 2px 0 #000; pointer-events: none; }
`);

Deck.add({
  title: "Hello!",
  scene: "stage",
  hud: false,
  notes:
    "Introduce the stars like a talk show. They're besties — take a friendship photo. " +
    "Then the hook: how do two AIs become besties? Let's sneak a peek at their chat… (screen closes to a peephole; next slide opens on round 999).",

  setup(ctx) {
    const s = (this.s = {});
    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: -200, y: 570, voice: 1 });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 1480, y: 570, voice: 1.3, flip: true });
    s.spotL = ctx.el("div", "spot");
    s.spotR = ctx.el("div", "spot");
    ctx.css(s.spotL, { left: "440px", opacity: 0 });
    ctx.css(s.spotR, { left: "840px", opacity: 0 });
  },

  steps: [
    // This is Lefty
    async function (ctx) {
      const { lefty, spotL } = this.s;
      ctx.caption("Everyone, meet <em>Lefty</em>.");
      ctx.anim(spotL, { opacity: [0, 1] }, 300);
      lefty.state("walk");
      await ctx.move(lefty, 440, 570, 1100, "ease-out");
      lefty.state("idle");
      await ctx.wait(150);
      await ctx.jump(lefty, 60, 380);
      lefty.eyes("happy");
      lefty.arm("R", "wave");
      lefty.arm("L", "wave");
      await ctx.say(lefty, "Hi!! Hi hi hi!", { cps: 18, hold: 500 });
      lefty.arm("L", "rest");
      await ctx.caption("Lefty is… <em>very</em> happy to be here.");
    },

    // This is Righty
    async function (ctx) {
      const { lefty, righty, spotR } = this.s;
      ctx.unsay(lefty);
      lefty.arm("R", "rest");
      lefty.eyes("normal");
      ctx.caption("And this is <strong>Righty</strong>.");
      ctx.anim(spotR, { opacity: [0, 1] }, 300);
      righty.state("walk");
      await ctx.move(righty, 840, 570, 900, "ease-out");
      righty.state("idle");
      ctx.sfx("whoosh");
      await ctx.anim(righty.body, [
        { transform: "rotate(0)" }, { transform: "rotate(-360deg)" },
      ], { duration: 450, easing: "steps(8)" });
      righty.arm("R", "up");
      righty.mouth("smile");
      ctx.sfx("tada");
      await ctx.say(righty, "Hello, humans. ✨", { cps: 18, hold: 400 });
      await ctx.caption("Righty likes to make an entrance.");
    },

    // Besties photo
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.arm("R", "rest");
        m.mouth(null);
      });
      ctx.caption("These two are <em>besties</em>. Best-best friends.");
      [lefty, righty].forEach((m) => m.state("walk"));
      await Promise.all([ctx.move(lefty, 552, 464, 600), ctx.move(righty, 728, 464, 600)]);
      [lefty, righty].forEach((m) => {
        m.state("idle");
        m.eyes("heart");
        m.set("blush", true);
        m.arm("L", "up"); // outer arm (Righty is mirrored)
      });
      ctx.emote(lefty, "♥", "pop");
      ctx.emote(righty, "♥", "pop");
      await ctx.wait(500);
      ctx.caption("Say cheese!");
      await ctx.wait(700);

      ctx.sfx("shutter");
      const flash = ctx.el("div", "flash");
      ctx.anim(flash, { opacity: [1, 0] }, { duration: 500, easing: "ease-out" });
      s.photo = ctx.el("div", "polaroid", '<div class="tape"></div><div class="label">besties 4ever ♥</div>');
      [s.spotL, s.spotR].forEach((e) => (e.style.opacity = 0));
      [lefty, righty].forEach((m) => {
        m.emote(null);
        m.set("idle", false);
        m.state(null);
      });
      ctx.anim(s.photo, [
        { transform: "rotate(0) scale(1.08)" }, { transform: "rotate(-3deg) scale(1)" },
      ], { duration: 350, easing: "steps(5)" });

      if (!ctx.instant) {
        for (let i = 0; i < 6; i++) {
          const sp = ctx.el("div", "sparkle", "✦");
          ctx.css(sp, { left: 380 + Math.random() * 520 + "px", top: 200 + Math.random() * 260 + "px" });
          sp.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)" }, { opacity: 0, transform: "scale(.6)" }],
            { duration: 900, delay: 150 + i * 120, easing: "steps(5)", fill: "both" }).finished.then(() => sp.remove(), () => {});
        }
        ctx.wait(200).then(() => ctx.sfx("sparkle"));
      }
      await ctx.wait(900);
      await ctx.caption("Absolutely inseparable.");
    },

    // The hook
    async function (ctx) {
      const { lefty, righty } = this.s;
      ctx.caption("But wait… how do two AIs even <em>become</em> besties?");
      await ctx.wait(1300);
      [lefty, righty].forEach((m) => {
        m.state("idle");
        m.arm("L", "rest");
        m.eyes("side");
        m.set("blush", false);
        m.emote("?");
      });
      ctx.sfx("question");
      await ctx.wait(1500);
      ctx.caption("Let's sneak a peek at their chat… 👀");
      await ctx.wait(700);
      ctx.sfx("whoosh");
      // close down to a peephole on the pair; the cold open opens back up from the same hole
      await ctx.iris(640, 390, 900, 210, 1200);
    },
  ],
});
