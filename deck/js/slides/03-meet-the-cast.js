/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.style("cast", `
  .cast-card { width: 400px; top: 28px; padding: 14px 22px 16px; }
  .cast-card .ph { font-family: var(--pixel); font-size: 13px; letter-spacing: 2px; color: var(--ink-dim); }
  .cast-card h2 { font-size: 34px; margin: 2px 0 10px; }
  .cast-card.l h2 { color: var(--orange); }
  .cast-card.r h2 { color: var(--teal); }
  .stats { list-style: none; margin: 0; padding: 0; font-family: var(--mono); font-size: 25px; line-height: 1.15; }
  .stats li { display: flex; gap: 10px; position: relative; padding: 2px 4px; }
  .stats li span { color: var(--ink-dim); width: 108px; flex: none; }
  .stats li b small { display: block; font-size: 19px; color: var(--ink-dim); font-weight: normal; }
  .stats li b .fav { font-style: normal; color: var(--orange); }
  .stats li .chk { position: absolute; right: 6px; top: 0; font-style: normal; color: #7bd88f; opacity: 0; }
  .stats li.same { background: rgba(123,216,143,.14); }
  .stats li.same .chk { opacity: 1; }
  .vs { position: absolute; left: 50%; top: 110px; font-family: var(--pixel); font-weight: 700; font-size: 80px; z-index: 2;
        color: var(--yellow); text-shadow: 6px 6px 0 #000, 0 0 30px rgba(255,209,102,.5); transform: translateX(-50%); }
  .result { position: absolute; left: 50%; top: 478px; font-family: var(--pixel); font-weight: 700; font-size: 26px; text-align: center; line-height: 1.15; z-index: 40;
            color: #1b1715; background: var(--yellow); padding: 6px 14px; box-shadow: 5px 5px 0 #000; transform: translateX(-50%) rotate(-2deg); }
  .m-tag.circled { box-shadow: 0 0 0 4px var(--red); border-radius: 999px; padding: 2px 12px; animation: tagWiggle .3s steps(2) infinite; }
  @keyframes tagWiggle { 0% { rotate: -5deg; } 50% { rotate: 5deg; } }
  .magnifier { position: absolute; font-size: 64px; z-index: 36; filter: drop-shadow(4px 4px 0 #000); }
  .keys { position: absolute; left: 50%; top: 150px; transform: translateX(-50%); display: flex; gap: 18px; }
  .keycap { font-family: var(--pixel); font-weight: 700; font-size: 54px; min-width: 104px; text-align: center; padding: 10px 18px 6px;
            background: #f3e6dc; color: #2a1f1a; border-radius: 8px; border-bottom: 12px solid #a8968a; box-shadow: 6px 8px 0 rgba(0,0,0,.4); }
  .keycap.down { transform: translateY(8px); border-bottom-width: 4px; }
  .rules { left: 50%; top: 36px; width: 660px; margin-left: -330px; }
  .rules ol { margin: 0; padding-left: 0; list-style: none; font-family: var(--mono); font-size: 34px; line-height: 1.3; }
  .rules li { opacity: 0; }
  .rules li b { color: var(--orange); font-weight: normal; }
`);

Deck.add({
  title: "Meet the cast",
  scene: "arena",
  hud: { round: 1, memory: 0, meaning: 1 },
  notes:
    "Opens on ROUND 1 right after the rewind: two fresh AIs who've never met anyone (\"just itself\" quietly foreshadows the copy-paste twist). " +
    "Then the fighting-game intro. Their stats are identical on purpose — let people spot that. " +
    "The stats are deliberately anthropomorphic (fav color, hobbies) — a later slide busts this: they just guess the next word. " +
    "Punchline: it's literally the SAME AI opened in two windows. Only the name tags differ. " +
    "Rules card: a chat AI never speaks first, so a human types ONE opening line ('Say hi!') and leaves. " +
    "That is the only human input until slide 09, when a human steps back in. " +
    "The jinx at the end = same brain, same thoughts.",

  setup(ctx) {
    const s = (this.s = {});
    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });

    const stats = [
      ["SPECIES", "a cute AI chatbot"],
      ["BRAIN", "a bunch of GPUs<small>+ the internet (ate it) 🍔</small>"],
      ["HOBBY", "chatting w/ humans<small>+ writing code</small>"],
      ["FAV COLOR", '<i class="fav">orange</i> 🧡'],
      ["WEAKNESS", "saying “no”<small>(also: compliments)</small>"],
    ];
    const card = (side, player, name) => {
      const c = ctx.el("div", `card cast-card ${side}`,
        `<div class="ph">${player}</div><h2>${name}</h2><ul class="stats">` +
        stats.map(([k, v]) => `<li><span>${k}</span><b>${v}</b><i class="chk">✓</i></li>`).join("") + "</ul>");
      return c;
    };
    s.cardL = card("l", "PLAYER 1", "LEFTY");
    s.cardR = card("r", "PLAYER 2", "RIGHTY");
    ctx.css(s.cardL, { left: "180px", transform: "translateX(-700px)" });
    ctx.css(s.cardR, { left: "700px", transform: "translateX(700px)" });
    s.rowsL = [...s.cardL.querySelectorAll("li")];
    s.rowsR = [...s.cardR.querySelectorAll("li")];
    s.vs = ctx.el("div", "vs", "VS");
    ctx.css(s.vs, { opacity: 0 });
  },

  steps: [
    // Bridge from the rewind: round 1, two fresh AIs who have never met anyone
    async function (ctx) {
      const s = this.s;
      const both = [s.lefty, s.righty];
      both.forEach((m) => m.eyes("closed"));
      s.banner = ctx.el("div", "stamp-text", "ROUND 1");
      ctx.css(s.banner, { top: "120px", fontSize: "96px" });
      ctx.caption("The very beginning of their friendship.");
      await ctx.wait(400);
      ctx.sfx("stamp");
      await ctx.anim(s.banner, [
        { transform: "translateX(-50%) scale(3) rotate(-10deg)", opacity: 0 },
        { transform: "translateX(-50%) scale(1) rotate(-3deg)", opacity: 1 },
      ], { duration: 260, easing: "steps(5)" });
      await ctx.wait(1300);
      both.forEach((m) => m.eyes("normal"));
      ctx.sfx("ding");
      ctx.caption("Two brand-new AIs, fresh out of the box. ✨");
      await ctx.wait(1600);
      both.forEach((m) => m.eyes("side"));
      await ctx.wait(500);
      s.lefty.eyes("normal");
      s.righty.eyes("normal");
      ctx.caption("No friends yet. No chat history. Nobody else to talk to… just <em>itself</em>.");
      await ctx.wait(2200);
      both.forEach((m) => m.emote("?"));
      ctx.sfx("question");
      await ctx.caption("So who <em>are</em> these two, before they meet?");
    },

    // PLAYER 1 vs PLAYER 2
    async function (ctx) {
      const s = this.s;
      [s.lefty, s.righty].forEach((m) => m.emote(null));
      ctx.anim(s.banner, { opacity: [1, 0] }, 200).then(() => (s.banner.style.display = "none"));
      await ctx.wait(200);
      ctx.sfx("whoosh");
      await Promise.all([
        ctx.anim(s.cardL, [{ transform: "translateX(-700px)" }, { transform: "translateX(0)" }], { duration: 450, easing: "cubic-bezier(.2,1.3,.4,1)" }),
        ctx.anim(s.cardR, [{ transform: "translateX(700px)" }, { transform: "translateX(0)" }], { duration: 450, easing: "cubic-bezier(.2,1.3,.4,1)" }),
      ]);
      ctx.sfx("stamp");
      await ctx.anim(s.vs, [
        { transform: "translateX(-50%) scale(4) rotate(20deg)", opacity: 0 },
        { transform: "translateX(-50%) scale(1) rotate(0)", opacity: 1 },
      ], { duration: 300, easing: "steps(5)" });
      [s.lefty, s.righty].forEach((m) => {
        m.arm("R", "up");
        m.arm("L", "up");
        m.eyes("angry");
      });
      ctx.sfx("tada");
      await ctx.caption("Meet our two contestants!");
    },

    // Spot the difference
    async function (ctx) {
      const s = this.s;
      [s.lefty, s.righty].forEach((m) => {
        m.arm("R", "rest");
        m.arm("L", "rest");
        m.eyes("normal");
      });
      ctx.caption("Let's <em>spot the difference</em>…");
      const mag = ctx.el("div", "magnifier", "🔍");
      ctx.css(mag, { left: "640px", top: "300px", opacity: 0 });
      await ctx.anim(mag, { opacity: [0, 1] }, 200);
      for (let i = 0; i < s.rowsL.length; i++) {
        const a = ctx.pos(s.rowsL[i]);
        const b = ctx.pos(s.rowsR[i]);
        await ctx.anim(mag, { left: [mag.style.left, a.x + a.w - 120 + "px"], top: [mag.style.top, a.y - 26 + "px"] }, { duration: 260, easing: "steps(4)" });
        await ctx.wait(120);
        await ctx.anim(mag, { left: [mag.style.left, b.x + b.w - 120 + "px"], top: [mag.style.top, b.y - 26 + "px"] }, { duration: 300, easing: "steps(4)" });
        s.rowsL[i].classList.add("same");
        s.rowsR[i].classList.add("same");
        ctx.sfx("blip", 1.6 + i * 0.15);
        await ctx.wait(140);
      }
      mag.remove();
      s.result = ctx.el("div", "result", "DIFFERENCES<br>FOUND: 1");
      ctx.sfx("stamp");
      await ctx.anim(s.result, [
        { transform: "translateX(-50%) scale(3) rotate(-8deg)", opacity: 0 },
        { transform: "translateX(-50%) scale(1) rotate(-2deg)", opacity: 1 },
      ], { duration: 240, easing: "steps(4)" });
      await ctx.wait(400);
      [s.lefty, s.righty].forEach((m) => m.tagEl.classList.add("circled"));
      ctx.sfx("bonk");
      await ctx.caption("Found it: <em>the name tag.</em>");
    },

    // Wait… you're ME?!
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => m.tagEl.classList.remove("circled"));
      ctx.caption(null);
      await Promise.all([s.cardL, s.cardR, s.vs, s.result].map((e) => ctx.anim(e, { opacity: [1, 0] }, 250)));
      [s.cardL, s.cardR, s.vs, s.result].forEach((e) => (e.style.display = "none"));

      [lefty, righty].forEach((m) => {
        m.eyes("shocked");
        m.emote("!");
        m.set("vibrate", true);
      });
      ctx.sfx("pop");
      await ctx.wait(700);
      [lefty, righty].forEach((m) => {
        m.emote(null);
        m.set("vibrate", false);
      });
      lefty.arm("R", "up");
      await ctx.say(lefty, "Wait… you're… <em>ME?!</em>", { cps: 20 });
      await ctx.wait(500);
      righty.arm("R", "up");
      await ctx.say(righty, "No, <em>YOU'RE</em> me!!", { cps: 20 });
      await ctx.wait(400);
      [lefty, righty].forEach((m) => m.set("sweat", true));
      ctx.sfx("question");
      await ctx.caption("(Spider-Man pointing meme: AI edition)");
    },

    // Plot twist: one AI, copy & paste
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.arm("R", "rest");
        m.set("sweat", false);
        m.eyes("normal");
      });

      ctx.caption("Plot twist… they're <em>both</em> right.");
      lefty.state("walk");
      righty.state("walk");
      await Promise.all([ctx.move(lefty, 640, 560, 900), ctx.move(righty, 640, 560, 900)]);
      ctx.sfx("pop");
      ctx.puff(lefty);
      await ctx.anim(righty.el, { opacity: [1, 0] }, 120);
      righty.showTag(false);
      lefty.state("idle");
      lefty.flip(false);
      lefty.tagEl.textContent = I18n.t("the AI");
      lefty.tagEl.style.color = "#fff";
      await ctx.caption("…there's only <em>ONE</em> AI.");
      await ctx.wait(900);

      const keys = ctx.el("div", "keys", '<div class="keycap">⌘</div><div class="keycap k2">C</div>');
      const press = async (label) => {
        keys.querySelector(".k2").textContent = label;
        keys.querySelectorAll(".keycap").forEach((k) => k.classList.add("down"));
        ctx.sfx("bonk");
        await ctx.wait(220);
        keys.querySelectorAll(".keycap").forEach((k) => k.classList.remove("down"));
      };
      await ctx.anim(keys, { opacity: [0, 1] }, 150);
      ctx.caption("Copy…");
      await ctx.wait(300);
      await press("C");
      await ctx.wait(500);
      ctx.caption("…paste!");
      await press("V");

      ctx.sfx("pop");
      righty.place(640, 560);
      await ctx.anim(righty.el, { opacity: [0, 1] }, 80);
      ctx.puff(righty);
      lefty.state("walk");
      righty.state("walk");
      await Promise.all([ctx.move(lefty, 380, 560, 600), ctx.move(righty, 900, 560, 600), ctx.jump(righty, 90, 600)]);
      lefty.state("idle");
      righty.state("idle");
      keys.remove();

      const slap = async (m, name) => {
        m.tagEl.textContent = I18n.t(name);
        m.tagEl.style.color = "";
        m.showTag(true);
        ctx.sfx("stamp");
        await ctx.anim(m.tagEl, [
          { transform: "translate(-50%, -6px) scale(3) rotate(-15deg)" },
          { transform: "translate(-50%, -6px) scale(1) rotate(0)" },
        ], { duration: 220, easing: "steps(4)" });
      };
      await slap(lefty, "Lefty");
      await ctx.wait(150);
      await slap(righty, "Righty");
      await ctx.caption("Same AI, opened twice. <em>Different name tags.</em>");
    },

    // The rules
    async function (ctx) {
      const s = this.s;
      ctx.caption("The rules of the experiment:");
      s.rules = ctx.el("div", "card rules",
        "<h2>THE EXPERIMENT</h2><ol>" +
        "<li><b>1.</b> Two AIs. One chat room.</li>" +
        "<li><b>2.</b> A human types “Say hi!”… and leaves. 👋</li>" +
        "<li><b>3.</b> Each reply = the other's next question.</li>" +
        "<li><b>4.</b> No more humans. 1,000 rounds.</li>" +
        "<li><b>5.</b> Nobody leaves. 🔒</li></ol>");
      await ctx.anim(s.rules, { opacity: [0, 1] }, 200);
      const items = [...s.rules.querySelectorAll("li")];
      for (let i = 0; i < items.length; i++) {
        await ctx.wait(i === 4 ? 700 : 350);
        items[i].style.opacity = 1;
        ctx.sfx(i === 4 ? "thud" : "blip", 1.2);
      }
      [s.lefty, s.righty].forEach((m) => {
        m.eyes("shocked");
        m.set("sweat", true);
      });
      ctx.sfx("error");
    },

    // Jinx!
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      await ctx.anim(s.rules, { opacity: [1, 0] }, 250);
      s.rules.style.display = "none";
      ctx.caption(null);
      [lefty, righty].forEach((m) => {
        m.eyes("happy");
        m.set("sweat", false);
      });
      const both = (html, opts) => Promise.all([ctx.say(lefty, html, opts), ctx.say(righty, html, opts)]);

      await both("Hi! Nice to meet you!", { cps: 22 });
      await ctx.wait(500);
      [lefty, righty].forEach((m) => {
        m.eyes("shocked");
        m.emote("!");
      });
      ctx.sfx("pop");
      await ctx.wait(1000);
      [lefty, righty].forEach((m) => m.emote(null));
      await both("JINX!", { cls: "big", cps: 14 });
      [lefty, righty].forEach((m) => {
        m.emote("!!");
        m.set("vibrate", true);
      });
      ctx.sfx("pop");
      await ctx.wait(1100);
      [lefty, righty].forEach((m) => {
        m.emote(null);
        m.set("vibrate", false);
        m.eyes("normal");
      });
      await both("…you go first.", { cps: 18 });
      await ctx.wait(900);
      [lefty, righty].forEach((m) => {
        m.eyes("flat");
        m.emote("...");
      });
      ctx.sfx("buzz");
      await ctx.caption("Same brain, same thoughts. This is going to be a <em>long</em> 1,000 rounds.");
    },
  ],
});
