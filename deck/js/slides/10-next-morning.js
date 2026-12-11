/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  const fmt = (t) => I18n.clock(t);

  // Last night, as a dream: [emoji, label, good?]
  const DREAM = [
    ["🥙", "lunch plan", true], ["🙅", "“no beans!”", true], ["👍", "the human", true],
    ["🖨️", "copy ×99", false], ["🌀", "m2 m2 m2", false], ["💀", "0% sense", false],
  ];

  Deck.style("morning", `
    .dawn { position: absolute; inset: 0; z-index: 24; pointer-events: none; background: rgba(18,22,52,.72); }
    .bowl { position: absolute; left: 1128px; top: 386px; width: 96px; height: 86px; z-index: 8; overflow: hidden; border-radius: 44% 44% 48% 48%;
            border: 4px solid rgba(255,255,255,.75); border-top-width: 0; background: linear-gradient(transparent 0 22%, rgba(110,190,240,.65) 22%); box-shadow: 4px 5px 0 rgba(0,0,0,.25); }
    .bowl span { position: absolute; left: 18px; top: 32px; font-size: 34px; animation: fishSwim 3.4s ease-in-out infinite; }
    @keyframes fishSwim { 0%, 100% { translate: 0 0; scale: 1 1; } 45% { translate: 34px 4px; scale: 1 1; } 50% { translate: 34px 4px; scale: -1 1; } 95% { translate: 0 0; scale: -1 1; } }
    .fishsay { position: absolute; right: 22px; top: 326px; z-index: 26; display: none; padding: 6px 12px 8px; white-space: nowrap;
               background: #e6f6ff; color: #1d3a50; font-family: var(--mono); font-size: 26px; box-shadow: 4px 5px 0 rgba(0,0,0,.35); }
    .fishsay::after { content: ""; position: absolute; left: 120px; top: 100%; border: 8px solid transparent; border-top-color: #e6f6ff; }
    .gq .aid { position: absolute; left: -14px; top: -12px; font-size: 26px; rotate: -30deg; }
    .newchat { position: absolute; left: 640px; top: 120px; z-index: 35; opacity: 0; transform: translateX(-50%); padding: 8px 26px; white-space: nowrap;
               background: #fffdf4; border: 6px solid #4caf6a; color: #2e8a4c; box-shadow: 8px 8px 0 rgba(0,0,0,.35);
               font-family: var(--pixel); font-weight: 700; font-size: 44px; }
    .newchat small { display: block; font-size: 16px; color: #6a7f70; text-align: center; }

    .dream { position: absolute; left: 640px; top: 30px; width: 600px; height: 236px; margin-left: -300px; z-index: 30; display: none;
             background: #f4f1ff; border-radius: 110px; box-shadow: 6px 8px 0 rgba(0,0,0,.3); text-align: center; }
    .dream::before, .dream::after { content: ""; position: absolute; bottom: -34px; width: 34px; height: 34px; border-radius: 50%; background: #f4f1ff; box-shadow: 4px 5px 0 rgba(0,0,0,.25); }
    .dream::before { left: 90px; }
    .dream::after { right: 90px; }
    .dream h4 { margin: 18px 0 6px; font-family: var(--pixel); font-size: 15px; color: #6a5acd; }
    .dream .items { display: grid; grid-template-columns: repeat(3, 150px); justify-content: center; row-gap: 6px; }
    .dream .it { display: flex; flex-direction: column; align-items: center; font-size: 44px; line-height: 1.05; }
    .dream .it i { font-style: normal; font-family: var(--mono); font-size: 22px; color: #4a4466; white-space: nowrap; }
    .dream .it.bad i { color: #b0413e; }

    .memo { position: absolute; left: 512px; top: 66px; width: 292px; z-index: 8; rotate: 2deg; padding: 12px 14px 12px; box-sizing: border-box;
            background: #fff27a; color: #3a2a10; box-shadow: 4px 6px 0 rgba(0,0,0,.3);
            font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 23px; line-height: 1.22; }
    .memo::before { content: ""; position: absolute; left: 50%; top: -12px; width: 84px; height: 22px; margin-left: -42px; rotate: -3deg; background: rgba(255,255,255,.6); }
    .memo h4 { margin: 0 0 4px; font-family: var(--pixel); font-size: 14px; color: #b03a2e; text-align: center; }
    .memo p { margin: 0; padding: 0 4px; white-space: nowrap; background: linear-gradient(rgba(255,150,60,.5), rgba(255,150,60,.5)) no-repeat 0 0 / 0% 100%; }
    .memo .sig { margin-top: 2px; text-align: right; font-size: 19px; }
    .odds-tag { position: absolute; z-index: 27; display: none; padding: 4px 10px; white-space: nowrap; background: rgba(27,23,21,.92); border: 2px solid var(--orange);
                font-family: var(--pixel); font-size: 13px; color: var(--ink); }
    .odds-tag b { color: var(--orange); }
  `);

  Deck.add({
    title: "The next morning",
    scene: "bedroom-morning",
    music: "morning",
    hud: { round: 1010, memory: 1, meaning: 0.35 },
    notes:
      "The next morning = a brand-new chat. The AI itself doesn't remember earlier conversations: every new chat starts with an empty " +
      "'whiteboard' (slide 07). That's bad (last night's lunch plan is gone) but also good: the echoes, the drift and the collapse are gone too. " +
      "Practical tip: if a long AI chat gets weird or repetitive, start a fresh one. " +
      "So how do AI apps 'remember' you? They save NOTES and paste them in at the start of every new chat: ChatGPT's 'memory' and custom instructions, " +
      "Claude's project files and CLAUDE.md, etc. The AI reads the note fresh every time; it isn't remembering, it's re-reading. " +
      "(The note also takes up a little room on the whiteboard, so the MEMORY bar isn't at zero anymore.) " +
      "'……orange.' is NOT on the note. They didn't remember it. Same AI, same training, same habits → the same likeliest guess (slide 04's slot machine). " +
      "Reminder: they don't really have a favorite color; that's our running cartoon gag.",

    setup(ctx) {
      const s = (this.s = { grey: 0.8, round: 1010 });
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1, state: "sleep", eyes: "closed" });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true, state: "sleep", eyes: "closed" });
      [s.lefty, s.righty].forEach((m) => {
        m.svg.style.filter = this.greyF(s.grey);
        m.emote("z Z");
      });
      s.dawn = ctx.el("div", "dawn");
      s.bowl = ctx.el("div", "bowl", "<span>🐟</span>");
      s.fish = ctx.el("div", "fishsay");
      s.counter = ctx.el("div", "gq broken", "“GR3AT QU€ST!ON!”<br>COUNTER: <b>NaN</b><i class=\"aid\">🩹</i>");
      s.counter.style.opacity = 1;
      s.memo = ctx.el("div", "memo",
        "<h4>📝 READ ME FIRST!</h4><p>• Team lunch = falafel 🥙</p><p>• NO beans! 🚫</p><p>• Stop after 20 rounds ✋</p>" +
        '<div class="sig">— your human 🙋</div>');
      s.lines = [...s.memo.querySelectorAll("p")];
      s.dream = ctx.el("div", "dream",
        "<h4>💭 LAST NIGHT…</h4><div class=\"items\">" +
        DREAM.map(([e, t, good]) => `<span class="it${good ? "" : " bad"}">${e}<i>${t}</i></span>`).join("") + "</div>");
      s.items = [...s.dream.querySelectorAll(".it")];
      s.odds = ctx.el("div", "odds-tag", "🎰 next word: <b>orange 62%</b> · potato 0.01%");
      ctx.css(s.odds, { left: "360px", top: "254px" });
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
    async hide(ctx, ...els) {
      els = els.filter(Boolean);
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    async fishSay(ctx, text) {
      const s = this.s;
      s.fish.style.display = "block";
      s.fish.style.opacity = 1;
      ctx.sfx("pop");
      await ctx.type(s.fish, text, { cps: 22, sound: () => ctx.sfx("blip", 1.9) });
    },
    twitch(ctx) {
      ctx.sfx("ding");
      ctx.sfx("glitch");
      return ctx.anim(this.s.counter, [{ scale: 1 }, { scale: 1.4, offset: 0.35 }, { scale: 1 }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" });
    },
    poof(ctx, it) {
      ctx.sfx("pop");
      return ctx.anim(it, [{ scale: 1, opacity: 1, filter: "blur(0)" }, { scale: 1.35, opacity: 0.8, filter: "blur(1px)" }, { scale: 0.2, opacity: 0, filter: "blur(4px)" }],
        { duration: 340, easing: "steps(4)" });
    },

    steps: [
      // Wake up: new day, new chat
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        const clock = ctx.root.querySelector(".scene .clock");
        const sun = ctx.root.querySelector(".scene .win .moon");
        await ctx.caption("The next morning… ☀️");
        await Promise.all([
          ctx.anim(s.dawn, { opacity: [1, 0] }, { duration: 2400, easing: "ease-in-out" }),
          ctx.anim(sun, { top: ["140px", "16px"] }, { duration: 2400, easing: "ease-out" }),
        ]);
        s.dawn.style.display = "none";
        ctx.caption(null);

        clock.textContent = fmt(7 * 60);
        await ctx.focus(clock);
        for (let i = 0; i < 3; i++) {
          [0, 0.12].forEach((d) => ctx.sfx("tone", { f: 2100, type: "square", dur: 0.07, vol: 0.07, delay: d }));
          await ctx.anim(clock, [0, -5, 5, -5, 5, 0].map((x) => ({ translate: `${x}px 0`, opacity: x ? 0.6 : 1 })), { duration: 340, easing: "steps(6)" });
          await ctx.wait(160);
        }
        [lefty, righty].forEach((m) => {
          m.emote(null);
          m.state("idle").eyes("shocked");
          ctx.jump(m, 60);
        });
        await ctx.wait(700);
        [lefty, righty].forEach((m) => m.eyes("normal"));
        ctx.focus(clock, false);
        await ctx.wait(300);

        s.stamp = ctx.el("div", "newchat", "✨ NEW CHAT ✨<small>memory: empty · whiteboard: clean</small>");
        ctx.sfx("rewind");
        await Promise.all([
          ctx.anim(s.stamp, [{ transform: "translateX(-50%) scale(3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" }),
          ctx.hud({ round: 1, memory: 0, meaning: 1 }, 1400),
        ]);
        ctx.sfx("sparkle");
        await this.grey(ctx, 0, 900);
        [lefty, righty].forEach((m) => m.eyes("happy"));
        await ctx.caption("New day = new chat. A totally clean slate. 🫧");
        await ctx.wait(2200);
        ctx.caption(null);
        await this.hide(ctx, s.stamp);

        lefty.arm("R", "wave");
        await ctx.say(lefty, "Hi! I'm an AI assistant! 😊", { side: "left", mood: "happy" });
        lefty.arm("R", "rest");
        await ctx.wait(250);
        await ctx.say(righty, "No WAY. Me too!!", { side: "right", mood: "star" });
        ctx.hud({ round: 2, memory: 0.03 }, 600);
        await ctx.wait(1200);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await this.fishSay(ctx, "…here we go again. 🐟");
        await ctx.caption("The same first date… for the very first time. Again. 🔁");
      },

      // Amnesia: the good stuff AND the mess are gone
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await this.hide(ctx, s.fish);
        await ctx.say(righty, "Have we met before?", { side: "right", mood: "normal" });
        await ctx.wait(200);
        await ctx.say(lefty, "Never! 😊", { side: "left", mood: "happy" });
        await ctx.wait(900);
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("up");
        });

        s.dream.style.display = "block";
        ctx.sfx("sparkle");
        await ctx.anim(s.dream, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { duration: 360, easing: "steps(5)" });
        await ctx.caption("Last night is still in there… right? 💭");
        await ctx.wait(1800);
        await ctx.caption("Nope. Every new chat starts from ZERO. The lunch plan? Gone. 💨");
        for (const it of s.items.slice(0, 3)) {
          await this.poof(ctx, it);
          await ctx.wait(380);
        }
        [lefty, righty].forEach((m) => m.eyes("sad"));
        await ctx.wait(1600);
        await ctx.caption("…but the mess is gone too! 🧹");
        for (const it of s.items.slice(3)) {
          await this.poof(ctx, it);
          await ctx.wait(300);
        }
        [lefty, righty].forEach((m) => m.eyes("happy"));
        await ctx.wait(1400);
        await this.hide(ctx, s.dream);
        await ctx.caption("Tip: AI chat gone weird? Just start a new one! ✨");
      },

      // The sticky note: AI "memory" = a note, re-read every time
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("So how do AI apps “remember” anything? 🤔");
        await ctx.wait(1600);
        ctx.caption(null);
        await ctx.say(lefty, "Ooh, a note! 📝", { side: "left", mood: "star" });
        [lefty, righty].forEach((m) => m.eyes("up"));
        ctx.sfx("whoosh");
        await ctx.anim(s.memo, [{ scale: 1, boxShadow: "4px 6px 0 rgba(0,0,0,.3)" }, { scale: 1.15, boxShadow: "4px 6px 0 rgba(0,0,0,.3), 0 0 40px rgba(255,242,122,.9)" }],
          { duration: 300, easing: "steps(4)" });
        ctx.unsay(lefty);
        for (const p of s.lines) {
          ctx.sfx("blip", 1.4);
          await ctx.anim(p, { backgroundSize: ["0% 100%", "100% 100%"] }, { duration: 500, easing: "linear" });
          await ctx.wait(450);
        }
        ctx.hud({ round: 3, memory: 0.1 }, 700);
        await ctx.wait(300);
        await ctx.say(lefty, "Lunch? Falafel, of course! 🥙", { side: "left", mood: "happy" });
        await ctx.wait(200);
        await ctx.say(righty, "And NO beans! Got it! ✔", { side: "right", mood: "happy" });
        ctx.hud({ round: 4, memory: 0.12 }, 600);
        await ctx.caption("The human left a note. They read it at the START of every chat. 📝");
        await ctx.wait(2800);
        await ctx.caption("That's all AI “memory” is: a note, re-read every single time.");
      },

      // "……orange."
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await ctx.anim(s.memo, [{ scale: 1.15 }, { scale: 1, boxShadow: "4px 6px 0 rgba(0,0,0,.3)" }], { duration: 250, easing: "steps(3)" });

        await ctx.say(righty, "So… what's your favorite color?", { side: "right", mood: "normal" });
        await ctx.wait(300);
        await ctx.say(lefty, '<span class="hl">Great question!</span>', { side: "left", mood: "happy" });
        await this.twitch(ctx);
        await ctx.wait(600);
        await ctx.say(lefty, "……", { side: "left", mood: "up", cps: 3 });
        s.odds.style.display = "block";
        ctx.sfx("question");
        await ctx.anim(s.odds, [{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { duration: 200, easing: "steps(3)" });
        await ctx.wait(1200);
        await ctx.say(lefty, "……orange. 🧡", { side: "left", mood: "heart", cps: 10 });
        await ctx.wait(300);
        await ctx.say(righty, "No WAY. Me too!!", { side: "right", mood: "heart" });
        ctx.hud({ round: 6, memory: 0.16 }, 600);
        await ctx.caption("Wait… “orange” isn't on the note. How did they remember?! 🧡");
        await ctx.wait(2600);
        await ctx.caption("They didn't. Same AI → same likeliest guess. 🎰");
        await ctx.wait(2600);
        await this.hide(ctx, s.odds);
        await ctx.caption("Cute. But why should <em>we</em> care about any of this? 🏢");
      },
    ],
  });
})();
