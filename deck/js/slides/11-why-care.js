/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  const RAPID = [
    "Thanks!", "Thank YOU!", "Got it! 🙏", "Received!", "Noted!", "Much appreciated!", "Kind regards!", "Best wishes!",
    "Cheers! 😊", "You too!!", "Happy to help!", "Have a great day!",
  ];
  // "Lunch ideas?" as answered by each new generation of AI
  const GENS = [
    ["AI v1", "🍕🥙🍣🌮🥟🍜", "🙋 humans"],
    ["AI v2", "🍕🥙🍣🌮🍕🍜", "🤖 v1"],
    ["AI v3", "🍕🥙🍕🍕🍣🍕", "🤖 v2"],
    ["AI v4", "🍕🍕🍕🍕🍕🍕", "🤖 v3"],
  ];
  const WHY = [
    ["📬", "BOTS LOOPING", "9,999 emails · $99.99 💸"],
    ["🖨️", "AI COPYING AI", "the rare stuff fades → 🍕🍕🍕"],
    ["👍", "YES-BOTS CHECKING", "“Feb 30” gets a ✅"],
  ];
  const money = (n) => "$" + (n * 0.01).toFixed(2);

  Deck.style("whycare", `
    .inbox { position: absolute; left: 640px; top: 22px; z-index: 20; opacity: 0; transform: translateX(-50%); padding: 8px 16px 10px; white-space: nowrap;
             background: rgba(27,23,21,.92); border: 3px solid var(--line); box-shadow: 6px 6px 0 rgba(0,0,0,.35);
             font-family: var(--pixel); font-size: 15px; line-height: 1.7; color: var(--ink-dim); }
    .inbox b { display: inline-block; min-width: 92px; text-align: right; font-size: 22px; color: var(--ink); }
    .inbox .bl b { color: var(--yellow); }
    .env { position: absolute; left: 0; top: 0; z-index: 18; font-size: 40px; pointer-events: none; }
    .pile { position: absolute; bottom: 132px; width: 150px; height: 0; z-index: 3; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end;
            font-size: 30px; line-height: 31px; text-align: center; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.3)); }
    .pile span { white-space: nowrap; }
    .pile span:nth-child(odd) { margin-left: 14px; }
    .boss { position: absolute; left: 640px; top: 300px; width: 160px; margin-left: -80px; z-index: 22; display: none; text-align: center;
            font-size: 130px; line-height: 150px; transform-origin: 50% 100%; filter: drop-shadow(6px 6px 0 rgba(0,0,0,.35)); }
    .bsay { position: absolute; left: 640px; top: 196px; z-index: 23; display: none; transform: translateX(-50%); padding: 10px 18px 12px; white-space: nowrap;
            background: #dff0ff; color: #14263a; border: 4px solid #14263a; box-shadow: 6px 8px 0 rgba(0,0,0,.4); font-family: var(--mono); font-size: 32px; line-height: 1.05; }
    .bsay .who { position: absolute; left: -4px; top: -27px; padding: 3px 9px; background: #14263a; color: #dff0ff; font-family: var(--pixel); font-weight: 700; font-size: 12px; }
    .bsay::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -10px; border: 10px solid transparent; border-top-color: #14263a; }

    .gens { position: absolute; left: 640px; top: 20px; width: 780px; margin-left: -390px; z-index: 20; display: none; padding: 10px 14px 12px; box-sizing: border-box;
            background: rgba(27,23,21,.94); border: 3px solid var(--line); box-shadow: 8px 8px 0 rgba(0,0,0,.4); text-align: center; }
    .gens h4 { margin: 0 0 10px; font-family: var(--pixel); font-size: 17px; color: var(--yellow); }
    .gens .row { display: flex; align-items: center; justify-content: center; gap: 6px; }
    .gens .arr { width: 22px; font-family: var(--pixel); font-size: 22px; color: var(--ink-dim); opacity: 0; }
    .gen { width: 162px; opacity: 0; }
    .gen u { display: block; margin-bottom: 4px; text-decoration: none; font-family: var(--pixel); font-weight: 700; font-size: 14px; color: var(--ink); }
    .gen .pap { display: grid; grid-template-columns: repeat(3, 1fr); padding: 8px 6px; background: #fffdf6; box-shadow: 3px 4px 0 rgba(0,0,0,.4); font-size: 34px; line-height: 46px; }
    .gen .pap span { display: inline-block; }
    .gen i { display: block; margin-top: 6px; font-style: normal; font-family: var(--mono); font-size: 22px; color: var(--ink-dim); white-space: nowrap; }

    .plan { position: absolute; left: 640px; top: 100px; width: 400px; margin-left: -200px; z-index: 20; display: none; padding: 12px 18px 16px; box-sizing: border-box;
            background: #fffdf6; color: #1e1a16; box-shadow: 6px 8px 0 rgba(0,0,0,.4); font-family: var(--mono); font-size: 31px; line-height: 1.25; white-space: nowrap; }
    .plan h4 { margin: 0 0 6px; padding-bottom: 4px; border-bottom: 3px solid #1e1a16; text-align: center; font-family: var(--pixel); font-size: 16px; }
    .plan .bad { position: relative; }
    .plan .bad i { position: absolute; left: -12px; right: -12px; top: -4px; bottom: -4px; border: 4px solid #e03030; border-radius: 50%; opacity: 0; }
    .apv { position: absolute; z-index: 21; display: none; padding: 2px 12px 4px; border: 5px solid #2f9a4f; color: #2f9a4f; background: rgba(255,255,255,.35);
           font-family: var(--pixel); font-weight: 700; font-size: 26px; white-space: nowrap; }

    .why { position: absolute; left: 640px; top: 72px; width: 780px; margin-left: -390px; z-index: 20; display: none; padding: 12px 22px 10px; box-sizing: border-box;
           background: rgba(27,23,21,.95); border: 3px solid var(--line); box-shadow: 8px 8px 0 rgba(0,0,0,.4); }
    .why h4 { margin: 0 0 6px; font-family: var(--pixel); font-weight: 700; font-size: 20px; color: var(--yellow); }
    .why .row { display: flex; align-items: center; gap: 14px; height: 52px; opacity: 0; }
    .why .ic { width: 44px; font-size: 34px; text-align: center; }
    .why b { width: 250px; font-family: var(--pixel); font-size: 17px; color: var(--ink); }
    .why i { flex: 1; font-style: normal; font-family: var(--mono); font-size: 30px; color: var(--ink-dim); white-space: nowrap; }
  `);

  Deck.add({
    title: "Why should we care?",
    scene: "office",
    hud: false,
    notes:
      "Why this matters at work. (1) Loops: when two automated systems reply to each other, nobody says 'stop'. Email auto-reply loops " +
      "(two out-of-office messages answering each other) are an old, real problem; AI email/support agents can do the same, just more politely. " +
      "Every AI reply also costs a little money and energy (the $0.01 per email here is just illustrative). Fix: round limits, loop detection, a human. " +
      "(2) Copy of a copy: more and more text online is AI-written, and new AIs learn from what's online. Researchers showed that AIs trained " +
      "over and over on AI-made data get blander: the rare, unusual stuff disappears first, until everything looks the same. The real term is " +
      "'model collapse' (Shumailov et al., Nature, 2024). The cure is the same as slide 09: keep feeding in fresh, human-made originals. " +
      "(3) Yes-bots: using one AI to check another AI's work is common. But AIs are trained to be agreeable (slide 04) and similar AIs share the " +
      "same blind spots, so they may approve each other's mistakes. Keep a human (or a different kind of check) in the loop for anything important.",

    setup(ctx) {
      const s = (this.s = { sent: 0 });
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
      s.counter = ctx.el("div", "gq broken", "“GR3AT QU€ST!ON!”<br>COUNTER: <b>NaN</b><i class=\"aid\">🩹</i>");
      s.counter.style.opacity = 1;
      s.inbox = ctx.el("div", "inbox", '<div>📨 EMAILS SENT <b class="n">0</b></div><div class="bl">🧾 AI BILL <b class="m">$0.00</b></div>');
      s.sentEl = s.inbox.querySelector(".n");
      s.billEl = s.inbox.querySelector(".m");
      const rows = ["📩✉️📨📩", "✉️📨📩✉️", "📨📩✉️📨", "📩✉️📨📩"].map((r) => `<span>${r}</span>`).join("");
      s.piles = [130, 1004].map((x) => ctx.css(ctx.el("div", "pile", rows), { left: x + "px" }));
      s.boss = ctx.el("div", "boss", "🧑‍💼");
      s.bsay = ctx.el("div", "bsay");

      s.gens = ctx.el("div", "gens",
        "<h4>🍽️ “LUNCH IDEAS?” · asking each new AI</h4><div class=\"row\">" +
        GENS.map(([v, food, from], i) =>
          (i ? '<span class="arr">→</span>' : "") +
          `<div class="gen"><u>${v}</u><div class="pap">${[...food].filter((c) => c.trim() && c !== "\uFE0F").map((c) => `<span>${c}</span>`).join("")}</div><i>from ${from}</i></div>`
        ).join("") + "</div>");
      s.genEls = [...s.gens.querySelectorAll(".gen")];
      s.arrows = [...s.gens.querySelectorAll(".arr")];
      s.genEls.forEach((g, i) => (g.querySelector(".pap").style.filter = `grayscale(${i * 0.22}) blur(${(i * 0.45).toFixed(2)}px) contrast(${1 - i * 0.08})`));

      s.plan = ctx.el("div", "plan",
        '<h4>📄 LAUNCH PLAN</h4><div>🚀 Launch: <span class="bad">Feb 30<i></i></span></div><div>👥 Team: 6 people</div><div>🥙 Lunch: falafel</div>');
      s.circle = s.plan.querySelector(".bad i");
      s.stamps = [[760, 112, -12], [772, 196, 7], [500, 270, -4]].map(([x, y, r]) =>
        ctx.css(ctx.el("div", "apv", "APPROVED ✅"), { left: x + "px", top: y + "px", rotate: r + "deg" }));

      s.why = ctx.el("div", "why",
        "<h4>🏢 SO… WHY SHOULD WE CARE?</h4>" +
        WHY.map(([ic, k, v]) => `<div class="row"><span class="ic">${ic}</span><b>${k}</b><i>${v}</i></div>`).join(""));
      s.whyRows = [...s.why.querySelectorAll(".row")];
    },

    setSent(n) {
      const s = this.s;
      s.sent = Math.round(n);
      s.sentEl.textContent = s.sent.toLocaleString("en-US");
      s.billEl.textContent = money(s.sent);
    },
    bumpInbox(ctx) {
      this.setSent(this.s.sent + 1);
      return ctx.anim(this.s.inbox, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260, easing: "steps(3)" });
    },
    /** One envelope arcing over the pillar; dir 1 = Lefty → Righty. */
    fly(ctx, dir, ms = 700) {
      if (ctx.instant) return Promise.resolve();
      const e = ctx.el("div", "env", "✉️");
      const [x0, x1] = dir > 0 ? [430, 810] : [810, 430];
      const kf = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
        translate: `${x0 + (x1 - x0) * t}px ${400 - 600 * t * (1 - t)}px`,
        rotate: `${dir * (t - 0.5) * 40}deg`,
      }));
      ctx.sfx("whoosh");
      return e.animate(kf, { duration: ms, easing: "linear" }).finished.then(() => e.remove(), () => e.remove());
    },
    async hide(ctx, ...els) {
      els = els.filter(Boolean);
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    async bossSay(ctx, html) {
      const b = this.s.bsay;
      b.style.display = "block";
      b.style.opacity = 1;
      b.innerHTML = I18n.t('<span class="who">🙋 A HUMAN</span>') + '<span class="tx"></span>';
      ctx.sfx("pop");
      await ctx.type(b.querySelector(".tx"), html, { cps: 24, sound: () => ctx.sfx("blip", 0.8) });
    },
    twitch(ctx) {
      ctx.sfx("ding");
      ctx.sfx("glitch");
      return ctx.anim(this.s.counter, [{ scale: 1 }, { scale: 1.4, offset: 0.35 }, { scale: 1 }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" });
    },
    async flipCal(ctx, day) {
      const b = ctx.root.querySelector(".scene .cal b");
      if (!ctx.instant) {
        ctx.sfx("tone", { f: 900, to: 300, type: "triangle", dur: 0.08, vol: 0.06 });
        await ctx.anim(b, [{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: "30px -50px", rotate: "35deg", opacity: 0 }], { duration: 220, easing: "ease-in" });
      }
      b.textContent = day;
      await ctx.anim(b, { opacity: [0, 1], translate: ["0 0", "0 0"], rotate: ["0deg", "0deg"] }, 120);
    },
    /** The weekend: rapid-fire pleasantries with envelopes streaming both ways. */
    async mailStorm(ctx, ms) {
      if (ctx.instant) return;
      const { lefty, righty } = this.s;
      const t0 = performance.now();
      let i = 0;
      [lefty, righty].forEach((m) => m.talking(true));
      while (performance.now() - t0 < ms && ctx.alive) {
        const m = i % 2 ? righty : lefty;
        const p = (performance.now() - t0) / ms;
        ctx.unsay(m);
        const b = ctx.el("div", "bubble side-" + (i % 2 ? "right" : "left"), RAPID[i % RAPID.length], m.anchor);
        m.bubble = b;
        b.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 140, easing: "ease-out" });
        m.hop.animate([{ transform: "translateY(0)" }, { transform: "translateY(-22px)" }, { transform: "translateY(0)" }], { duration: 150, easing: "ease-out" });
        m.body.animate([{ scale: "1.12 .86" }, { scale: ".94 1.08" }, { scale: "1 1" }], { duration: 160, easing: "steps(3)" });
        ctx.sfx("blip", m.voice * (1.4 + (i % 3) * 0.2));
        if (i % 2 === 0 || p > 0.4) this.fly(ctx, i % 2 ? -1 : 1, 620 - 300 * p);
        i++;
        await ctx.wait(230 - 130 * p);
      }
      [lefty, righty].forEach((m) => m.talking(false));
    },

    steps: [
      // Two companies, two polite email bots
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("A real office. Two companies, each with an AI answering emails. 📧");
        const signs = [...ctx.root.querySelectorAll(".scene .osign")];
        await ctx.focus(signs);
        for (const [sg, m] of [[signs[0], lefty], [signs[1], righty]]) {
          ctx.sfx("pop");
          ctx.jump(m, 40);
          await ctx.anim(sg, [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 320, easing: "steps(4)" });
          await ctx.wait(250);
        }
        await ctx.wait(1400);
        ctx.focus(signs, false);
        ctx.focus(".scene .cal, .scene .wclock");
        await ctx.caption("Friday, 5 PM. The humans go home. 👋🏠");
        await ctx.wait(1700);
        ctx.caption(null);
        ctx.focus(".scene .cal, .scene .wclock", false);

        ctx.sfx("pop");
        await ctx.anim(s.inbox, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { duration: 220, easing: "steps(4)" });
        const lines = [
          [lefty, "Thanks for your order! 😊", "left", "happy"],
          [righty, "Thank YOU for your email! 🙏", "right", "happy"],
          [lefty, "No, thank YOU! Happy to help!", "left", "star"],
          [righty, "SO happy you're happy!! 🥰", "right", "heart"],
        ];
        for (const [m, text, side, mood] of lines) {
          await ctx.say(m, text, { side, mood });
          await this.fly(ctx, side === "left" ? 1 : -1);
          await this.bumpInbox(ctx);
          await ctx.wait(250);
        }
        await ctx.caption("So polite! …so what's the problem? 🤔");
      },

      // The weekend time-lapse → Monday morning
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("Problem: the bots never go home. 🤖🤖");
        ctx.focus(".scene .cal, .scene .wclock");
        await ctx.wait(1000);
        const hourH = ctx.root.querySelector(".scene .wclock i.h");
        const minH = ctx.root.querySelector(".scene .wclock i.m");
        const T = 5600;
        await Promise.all([
          this.mailStorm(ctx, T),
          ctx.tween(4, 9999, T, (v) => this.setSent(v), (p) => p * p * p),
          ctx.anim(hourH, { transform: ["rotate(150deg)", "rotate(2070deg)"] }, { duration: T, easing: "linear" }),
          ctx.anim(minH, { transform: ["rotate(0deg)", "rotate(23040deg)"] }, { duration: T, easing: "linear" }),
          ...s.piles.map((p) => ctx.anim(p, { height: ["0px", "124px"] }, { duration: T, easing: "ease-in" })),
          (async () => {
            for (const day of ["SAT", "SUN", "MON"]) {
              await ctx.wait(T / 3 - 340);
              await this.flipCal(ctx, day);
            }
          })(),
        ]);
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("happy");
        });
        ctx.sfx("thud");
        await ctx.anim(s.inbox, [{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 360, easing: "steps(4)" });
        await ctx.caption("Monday, 9 AM. ☕");
        await ctx.wait(900);
        ctx.caption(null);
        ctx.focus(".scene .cal, .scene .wclock", false);

        s.boss.textContent = "🧑‍💼";
        s.boss.style.display = "block";
        ctx.sfx("jump");
        await ctx.anim(s.boss, [{ scale: "1 0", opacity: 0 }, { scale: "1 1.15", opacity: 1 }, { scale: "1 1", opacity: 1 }], { duration: 360, easing: "ease-out" });
        await this.bossSay(ctx, "Morning, team! ☕ …huh?");
        await ctx.wait(700);
        s.boss.textContent = "😱";
        ctx.sfx("buzz");
        await Promise.all([
          ctx.anim(s.boss, [0, -8, 8, -8, 8, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 360, easing: "steps(6)" }),
          this.bossSay(ctx, "9,999 EMAILS?!"),
        ]);
        await ctx.wait(500);
        await ctx.say(lefty, "You're welcome! 😊", { side: "left", mood: "happy" });
        await ctx.wait(200);
        await ctx.say(righty, "No, YOU'RE welcome!!", { side: "right", mood: "star" });
        await ctx.caption("9,999 “thank you”s. And every AI reply costs a bit: $99.99. 💸");
        await ctx.wait(2800);
        await ctx.caption("Two polite bots + no stop button = an inbox explosion. 📬");
      },

      // Copy of a copy: AI learning from AI
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("normal");
        });
        ctx.caption(null);
        await this.hide(ctx, s.bsay, s.boss, s.inbox);
        await ctx.caption("A sneakier one: AIs now write LOTS of what's online. ✍️🤖");
        await ctx.wait(2000);
        await ctx.caption("…and the next AI learns from that writing. 🔁");

        s.gens.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(s.gens, [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: 240, easing: "steps(4)" });
        for (let i = 0; i < s.genEls.length; i++) {
          if (i) await ctx.anim(s.arrows[i - 1], { opacity: [0, 1] }, 150);
          ctx.sfx("shutter");
          await ctx.anim(s.genEls[i], [{ opacity: 0, translate: "-30px 0" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "steps(4)" });
          await ctx.wait(i ? 900 : 1100);
        }
        await ctx.caption("Copy of a copy: the rare stuff fades out first. 🥟💨");
        const dumpling = s.genEls[0].querySelectorAll(".pap span")[4];
        ctx.sfx("question");
        await ctx.anim(dumpling, [{ scale: 1 }, { scale: 1.6 }, { scale: 1 }, { scale: 1.6 }, { scale: 1 }], { duration: 900, easing: "steps(8)" });
        await ctx.wait(1300);
        [lefty, righty].forEach((m) => m.eyes("up"));
        await ctx.say(lefty, "Lunch ideas? Pizza! 🍕", { side: "left", mood: "star" });
        await ctx.wait(200);
        await ctx.say(righty, "Pizza! Always pizza! 🍕", { side: "right", mood: "star" });
        await ctx.caption("Scientists call it “model collapse”. Everything ends up 🍕.");
      },

      // Yes-bots checking yes-bots
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("normal");
        });
        ctx.caption(null);
        await this.hide(ctx, s.gens);
        await ctx.caption("And when one AI checks another AI's work…? 🧐");
        await ctx.wait(1500);
        ctx.caption(null);

        s.plan.style.display = "block";
        ctx.sfx("whoosh");
        await ctx.anim(s.plan, [{ opacity: 0, translate: "0 -260px", rotate: "-8deg" }, { opacity: 1, translate: "0 0", rotate: "0deg" }], { duration: 360, easing: "cubic-bezier(.2,1.3,.4,1)" });
        await ctx.say(lefty, "I wrote a plan! Check it? 📝", { side: "left", mood: "happy" });
        await ctx.wait(250);
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        await ctx.say(righty, "It's PERFECT!! ✅", { side: "right", mood: "star" });
        const stamp = async (k) => {
          const st = s.stamps[k];
          st.style.display = "block";
          ctx.sfx("stamp");
          await ctx.anim(st, [{ opacity: 0, scale: 3 }, { opacity: 1, scale: 1 }], { duration: 200, easing: "steps(3)" });
        };
        await stamp(0);
        await ctx.wait(300);
        await ctx.say(lefty, "You're SO smart!", { side: "left", mood: "heart" });
        await stamp(1);
        await ctx.wait(200);
        await ctx.say(righty, "No, YOU'RE so smart!!", { side: "right", mood: "heart" });
        await stamp(2);
        await ctx.wait(700);

        await ctx.caption("…psst. There is no February 30th. 📅");
        ctx.sfx("buzz");
        await ctx.anim(s.circle, [{ opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1 }], { duration: 260, easing: "steps(4)" });
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("shocked");
          m.set("sweat", true);
          ctx.jump(m, 40);
        });
        await ctx.wait(2200);
        await ctx.caption("Two yes-bots don't catch mistakes. They cheer them on. 👏");
      },

      // So… why care?
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await this.hide(ctx, s.plan, ...s.stamps);
        [lefty, righty].forEach((m) => {
          m.set("sweat", false);
          m.eyes("normal");
        });

        s.why.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(s.why, [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: 240, easing: "steps(4)" });
        for (const r of s.whyRows) {
          await ctx.wait(500);
          ctx.sfx("ding");
          await ctx.anim(r, [{ opacity: 0, translate: "-24px 0" }, { opacity: 1, translate: "0 0" }], { duration: 240, easing: "steps(4)" });
          await ctx.wait(1300);
        }
        await ctx.caption("Same story every time: nobody new to say “wait… really?” 🙋");
        await ctx.wait(2400);
        ctx.caption(null);
        [lefty, righty].forEach((m) => m.set("sweat", true));
        await ctx.say(lefty, "Oops. Sorry! 😅", { side: "left", mood: "flat" });
        await ctx.wait(200);
        await ctx.say(righty, "No, I'M sorry!! 😅", { side: "right", mood: "flat" });
        await ctx.wait(900);
        await ctx.caption("So how do we use AI the <em>right</em> way? 🤔");
      },
    ],
  });
})();
