/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  // Same five things, same order, as slide 09's card and the MISSING stamps on slides 05–08.
  const BADGES = [
    ["🙅", "A “NO!”"],
    ["🎯", "A GOAL"],
    ["📝", "MEMORY"],
    ["🙋", "NEW INFO"],
    ["✋", "A STOP"],
  ];

  Deck.style("takeaway", `
    .tkbar { position: absolute; left: 640px; top: 14px; z-index: 20; display: flex; gap: 10px; transform: translateX(-50%); }
    .tkb { width: 148px; height: 60px; box-sizing: border-box; display: flex; align-items: center; gap: 6px; padding: 0 8px; opacity: 0;
           background: rgba(27,23,21,.5); border: 3px dashed rgba(255,255,255,.6); color: rgba(255,255,255,.8);
           font-family: var(--pixel); font-weight: 700; font-size: 14px; white-space: nowrap; }
    .tkb .ic { font-size: 26px; filter: grayscale(1) opacity(.55); }
    .tkb small { display: block; font-size: 10px; opacity: .7; }
    .tkb.on { background: #fffdf6; border: 3px solid #2f9a4f; color: #1e1a16; box-shadow: 4px 5px 0 rgba(0,0,0,.3); }
    .tkb.on .ic { filter: none; }
    .tkb.on span::after { content: " ✔"; color: #2f9a4f; }

    .tkjob { position: absolute; left: 50%; bottom: 36px; z-index: 2; display: none; transform: translateX(-50%); padding: 3px 8px 4px; white-space: nowrap;
             background: #fffdf6; border: 3px solid; box-shadow: 3px 3px 0 rgba(0,0,0,.35); font-family: var(--pixel); font-weight: 700; font-size: 13px; }
    .tkjob.a { border-color: #e07a3a; color: #b8521c; }
    .tkjob.b { border-color: #2b9c8e; color: #1d7a6e; }

    .tkh { position: absolute; left: 640px; top: 395px; width: 160px; margin-left: -80px; z-index: 19; display: none; text-align: center;
           font-size: 120px; line-height: 150px; transform-origin: 50% 100%; filter: drop-shadow(5px 5px 0 rgba(0,0,0,.3)); }
    .tksay { position: absolute; left: 640px; bottom: 294px; z-index: 23; display: none; transform: translateX(-50%); width: max-content; max-width: 380px;
             padding: 10px 16px 12px; text-align: center; background: #dff0ff; color: #14263a; border: 4px solid #14263a; box-shadow: 6px 8px 0 rgba(0,0,0,.4);
             font-family: var(--mono); font-size: 28px; line-height: 1.1; }
    .tksay .who { position: absolute; left: -4px; top: -27px; padding: 3px 9px; background: #14263a; color: #dff0ff; font-family: var(--pixel); font-weight: 700; font-size: 12px; white-space: nowrap; }
    .tksay::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -10px; border: 10px solid transparent; border-top-color: #14263a; }

    .tkround { position: absolute; left: 22px; top: 176px; width: 214px; z-index: 30; display: none; padding: 7px 10px 8px; box-sizing: border-box; text-align: center;
               background: #2b2b33; border: 4px solid #111; border-radius: 12px; box-shadow: 6px 6px 0 rgba(0,0,0,.4);
               font-family: var(--pixel); font-weight: 700; font-size: 13px; color: #cfcfd8; }
    .tkround .k { font-size: 11px; color: #ffd166; margin-bottom: 4px; }
    .tkround b { font-size: 24px; color: #fff; }
    .tkround.done { border-color: #2f9a4f; box-shadow: 6px 6px 0 rgba(0,0,0,.4), 0 0 22px rgba(80,220,120,.7); }

    .tkstop { position: absolute; left: 640px; top: 120px; width: 176px; height: 176px; margin-left: -88px; z-index: 26; display: none; background: #fff;
              clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%); filter: drop-shadow(6px 6px 0 rgba(0,0,0,.35)); }
    .tkstop b { position: absolute; inset: 8px; display: flex; align-items: center; justify-content: center; background: #d9302c; color: #fff;
                clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
                font-family: var(--pixel); font-size: 38px; letter-spacing: 2px; }

    .tkscoot { position: absolute; left: 0; top: 522px; z-index: 24; font-size: 96px; line-height: 1; pointer-events: none; }
    .tkfood { position: absolute; top: 488px; z-index: 21; display: none; font-size: 46px; line-height: 1; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.3)); }

    .tknote { left: 494px; top: 96px; z-index: 22; display: none; }

    .tkfin { position: absolute; left: 640px; top: 100px; z-index: 22; display: none; transform: translateX(-50%); padding: 10px 24px 12px; white-space: nowrap;
             background: rgba(27,23,21,.92); border: 4px solid var(--yellow); box-shadow: 8px 8px 0 rgba(0,0,0,.35);
             font-family: var(--pixel); font-weight: 700; font-size: 28px; color: var(--yellow); }
    .tkfin em { font-style: normal; color: var(--orange); text-decoration: underline 4px; }
  `);

  Deck.add({
    title: "Takeaway",
    scene: "park",
    hud: false,
    notes:
      "The answer to 'how do we use AI the right way?': same two bots, same lunch job (from slides 09/10), but this time with five simple tricks: " +
      "the same five things as slide 09's card and the MISSING stamps, in the same order. " +
      "(1) A real 'no': give one AI the job of finding mistakes (a 'checker' or 'reviewer'), so a 'no' is actually allowed, and be ready to say no yourself. " +
      "This helps, but similar AIs still share blind spots (slide 11), so it doesn't replace humans for important work. " +
      "(2) A goal: open-ended chats drift (slide 06); with a concrete task and a finish line, the AI can notice when it wanders off. " +
      "(3) Memory: every new chat starts with an empty whiteboard (slides 07/10), so you are the memory: restate the goal, key facts and decisions each time. " +
      "(4) New info: people bring fresh, real-world facts the bots can't guess (Sam is vegan!) and make the final call (slide 09). " +
      "(5) A stop: stop when the job is done, or after N rounds / a budget. That's what prevents the 9,999-email weekend (slide 11). " +
      "Big takeaway: AI works best WITH us. Two AIs left alone together agree (05), drift (06), forget (07) and collapse into mush (08). " +
      "So are they besties? Sure, but the best team has a human in it.",

    setup(ctx) {
      const s = (this.s = { round: 5 });
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
      s.counter = ctx.el("div", "gq broken", "“GR3AT QU€ST!ON!”<br>COUNTER: <b>NaN</b><i class=\"aid\">🩹</i>");
      s.counter.style.opacity = 1;

      s.bar = ctx.el("div", "tkbar",
        BADGES.map(([ic, t], i) => `<div class="tkb"><i class="ic">${ic}</i><div><small>TRICK ${i + 1}</small><span>${t}</span></div></div>`).join(""));
      s.badges = [...s.bar.querySelectorAll(".tkb")];

      s.gpsEl = ctx.el("div", "gps lv0",
        '<div class="hd">🧭 CHAT-GPS <i>●</i></div><div class="scr"><div class="dest">GOAL: 🥙 team lunch</div><div class="face">(^‿^)</div><div class="msg">ON ROUTE ✓</div></div>');
      s.gpsEl.style.display = "none";
      s.scr = s.gpsEl.querySelector(".scr");
      s.face = s.gpsEl.querySelector(".face");
      s.msg = s.gpsEl.querySelector(".msg");

      s.note = ctx.el("div", "memo tknote",
        "<h4>📝 READ ME FIRST!</h4><p>• Team lunch = falafel 🥙</p><p>• NO beans! 🚫</p><p>• Stop after 20 rounds ✋</p>" +
        '<div class="sig">— your human 🙋</div>');
      s.jobs = [[s.lefty, "a", "✍️ WRITER"], [s.righty, "b", "🧐 CHECKER"]].map(([m, k, t]) => ctx.el("div", "tkjob " + k, t, m.anchor));
      s.human = ctx.el("div", "tkh", "🧑‍💼");
      s.hsay = ctx.el("div", "tksay");

      s.chip = ctx.el("div", "tkround", '<div class="k">✋ STOP AT: job done (or 20)</div>ROUND <b>5</b> / 20');
      s.roundEl = s.chip.querySelector("b");
      s.stop = ctx.el("div", "tkstop", "<b>STOP</b>");

      s.food = [500, 596, 692].map((x) => ctx.css(ctx.el("div", "tkfood", "🥙"), { left: x + "px" }));
      s.fin = ctx.el("div", "tkfin", "AI works best <em>with</em> us. 🤝");
      // Photobomber: stands inside the polaroid's picture area (it ends at y≈484) and in front of the human (z 19).
      s.goose = UW.goose(ctx, { x: -140, y: 480, px: 3.5 });
      s.goose.style.zIndex = 20;
    },

    async hide(ctx, ...els) {
      els = els.filter(Boolean);
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    async light(ctx, i) {
      const b = this.s.badges[i];
      b.classList.add("on");
      ctx.sfx("stamp");
      await ctx.anim(b, [{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 360, easing: "steps(4)" });
    },
    async gps(ctx, lv, face, msg, sound) {
      const s = this.s;
      s.gpsEl.className = "gps lv" + lv;
      s.face.innerHTML = I18n.t(face);
      s.msg.innerHTML = I18n.t(msg);
      if (sound) ctx.sfx(sound);
      const a = lv * 2.5;
      await Promise.all([
        ctx.anim(s.face, [{ scale: 1.6 }, { scale: 1 }], { duration: 260, easing: "steps(3)" }),
        ctx.anim(s.scr, { opacity: [0.2, 1] }, { duration: 200, easing: "steps(3)" }),
        a ? ctx.anim(s.gpsEl, [0, a, -a, a, -a, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 420, easing: "linear" }) : null,
      ]);
    },
    async humanSay(ctx, html) {
      const b = this.s.hsay;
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
    async tick(ctx) {
      const s = this.s;
      s.round++;
      s.roundEl.textContent = s.round;
      ctx.sfx("tone", { f: 660, type: "square", dur: 0.05, vol: 0.05 });
      await ctx.anim(s.roundEl, [{ scale: 1.8 }, { scale: 1 }], { duration: 220, easing: "steps(3)" });
    },
    async line(ctx, m, html, opts) {
      await ctx.say(m, html, opts);
      await this.tick(ctx);
      await ctx.wait(250);
    },
    /** Delivery scooter zooms in, drops lunch on the blanket, zooms off (food lands in instant mode too). */
    async deliver(ctx) {
      const s = this.s;
      let sc = null;
      if (!ctx.instant) {
        sc = ctx.el("div", "tkscoot", "🛵");
        ctx.sfx("whoosh");
        await sc.animate([{ translate: "1400px 0" }, { translate: "800px 0" }], { duration: 700, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
        ctx.sfx("ding");
      }
      for (const f of s.food) {
        f.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(f, [{ opacity: 0, translate: "0 -90px" }, { opacity: 1, translate: "0 0" }], { duration: 300, easing: "cubic-bezier(.3,1.6,.5,1)" });
      }
      if (sc) {
        ctx.sfx("whoosh");
        sc.animate([{ translate: "800px 0" }, { translate: "-200px 0" }], { duration: 600, easing: "ease-in", fill: "forwards" })
          .finished.then(() => sc.remove(), () => sc.remove());
      }
    },

    steps: [
      // The five tricks + trick 1: a checker who can say "no"
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("So how DO we use AI the right way? Five small tricks! ✨");
        for (const b of s.badges) {
          ctx.sfx("pop");
          await ctx.anim(b, [{ opacity: 0, translate: "0 -30px" }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: "steps(4)" });
          await ctx.wait(150);
        }
        await ctx.wait(1300);

        await ctx.caption("Trick 1: let one of them say “no”. 🧐");
        await this.light(ctx, 0);
        for (const j of s.jobs) {
          j.style.display = "block";
          ctx.sfx("pop");
          await ctx.anim(j, [{ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }], { duration: 240, easing: "steps(3)" });
          await ctx.wait(300);
        }
        await ctx.wait(800);
        ctx.caption(null);

        await ctx.say(lefty, "EXTRA beans, please! 🫘", { side: "left", mood: "star" });
        await ctx.wait(300);
        await ctx.say(righty, '<span class="hl">Great qu—</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        ctx.sfx("buzz");
        ctx.jump(righty, 40);
        await ctx.say(righty, "…NO! No beans! 🙅", { side: "right", mood: "normal" });
        await ctx.wait(300);
        lefty.emote("!");
        ctx.sfx("question");
        await ctx.say(lefty, "A… “no”?! 😲", { side: "left", mood: "shocked" });
        await ctx.wait(500);
        lefty.emote(null);
        await ctx.say(lefty, "Good catch! Thanks! 🙏", { side: "left", mood: "happy" });
        await ctx.caption("A real “no” catches mistakes. (Remember Feb 30? 📅)");
      },

      // Trick 2: a goal
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await ctx.caption("Trick 2: give them a clear goal. 🎯");
        await this.light(ctx, 1);
        s.gpsEl.style.display = "block";
        ctx.sfx("jump");
        await ctx.anim(s.gpsEl, [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(900);
        ctx.caption(null);

        await ctx.say(lefty, "Team lunch! Falafel? 🥙", { side: "left", mood: "happy" });
        await ctx.wait(250);
        await ctx.say(righty, "Round, like planets! 🪐", { side: "right", mood: "star" });
        await this.gps(ctx, 2, "(¬_¬)", "OFF ROUTE!", "bonk");
        await ctx.wait(300);
        righty.set("sweat", true);
        await ctx.say(righty, "…oops! Back to lunch! 🎯", { side: "right", mood: "flat" });
        righty.set("sweat", false);
        await this.gps(ctx, 0, "(^‿^)", "ON ROUTE ✓", "ding");
        righty.eyes("happy");
        await ctx.caption("With a goal, they notice when they drift. (Unlike the boat! ⛵)");
      },

      // Trick 3: memory (you are the memory: the note from slide 10)
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await ctx.caption("Trick 3: be their memory. 📝");
        await this.light(ctx, 2);
        await ctx.wait(500);
        ctx.caption(null);

        await ctx.say(lefty, "New chat! Hi, I'm an AI assistant! 😊", { side: "left", mood: "happy" });
        await ctx.wait(250);
        s.note.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(s.note, [{ opacity: 0, translate: "0 -120px", rotate: "-10deg" }, { opacity: 1, translate: "0 0", rotate: "2deg" }],
          { duration: 320, easing: "cubic-bezier(.3,1.5,.5,1)" });
        await ctx.wait(400);
        await ctx.say(righty, "Ooh, a note! 📝", { side: "right", mood: "star" });
        await ctx.wait(250);
        await ctx.say(lefty, "Falafel, no beans. Got it! ✔", { side: "left", mood: "happy" });
        await ctx.caption("Every new chat starts from zero. <em>You</em> bring back what matters. 📝");
      },

      // Trick 4: new info from a human in the loop
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await this.hide(ctx, s.note);
        await ctx.caption("Trick 4: bring them new info. 🙋");
        await this.light(ctx, 3);
        await ctx.wait(500);

        s.human.style.display = "block";
        ctx.sfx("jump");
        await ctx.anim(s.human, [{ scale: "1 0", opacity: 0 }, { scale: "1 1.15", opacity: 1 }, { scale: "1 1", opacity: 1 }], { duration: 360, easing: "ease-out" });
        ctx.caption(null);
        await this.humanSay(ctx, "Heads up: Sam is vegan! 🌱");
        await ctx.wait(500);
        await ctx.say(lefty, "Ooh, new info! ✨", { side: "left", mood: "star" });
        await ctx.wait(200);
        await ctx.say(righty, "Checked: it's vegan! ✅", { side: "right", mood: "happy" });
        await ctx.wait(300);
        await this.humanSay(ctx, "Perfect! Order it. 👍");
        await ctx.caption("Humans bring fresh, real info that no bot can guess. ✨");
      },

      // Trick 5: a stop rule
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await this.hide(ctx, s.hsay);
        await ctx.caption("Trick 5: a stop rule. Job done? Chat done. ✋");
        await this.light(ctx, 4);
        s.chip.style.display = "block";
        ctx.sfx("pop");
        await ctx.anim(s.chip, [{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { duration: 240, easing: "steps(4)" });
        await ctx.wait(1000);
        ctx.caption(null);

        await this.line(ctx, lefty, "Lunch ordered! 🥙✅", { side: "left", mood: "happy" });
        await this.line(ctx, righty, "Job done! Thank you! 😊", { side: "right", mood: "happy" });
        await this.line(ctx, lefty, "No, thank YOU! 😊", { side: "left", mood: "heart" });
        await ctx.say(righty, "No, thank Y—", { side: "right", mood: "heart", cps: 30 });

        s.stop.style.display = "block";
        ctx.sfx("stamp");
        ctx.sfx("thud");
        await ctx.anim(s.stop, [{ opacity: 0, translate: "0 -300px", rotate: "-20deg" }, { opacity: 1, translate: "0 0", rotate: "0deg" }],
          { duration: 260, easing: "cubic-bezier(.5,0,.8,.4)" });
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("shocked");
        });
        s.chip.classList.add("done");
        s.chip.firstElementChild.textContent = I18n.t("✅ JOB DONE: chat over");
        await ctx.anim(s.stop, [0, -8, 6, -4, 2, 0].map((r) => ({ rotate: r + "deg" })), { duration: 500, easing: "ease-out" });
        await ctx.wait(600);
        [lefty, righty].forEach((m) => m.eyes("happy"));
        await ctx.caption("8 rounds and done. Not 9,999 emails! 📬");
      },

      // Lunch! + the big takeaway
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await this.hide(ctx, s.stop);
        await ctx.caption("Ding-dong! Lunch is here! 🛵");
        await this.deliver(ctx);
        ctx.caption(null);
        await this.humanSay(ctx, "Lunch is served! 🥙");
        await ctx.wait(200);
        await ctx.say(lefty, "Falafel! 🥙", { side: "left", mood: "heart" });
        await ctx.wait(150);
        await ctx.say(righty, "No beans! ✅", { side: "right", mood: "heart" });
        ctx.emote(lefty, "♥", "sparkle");
        ctx.emote(righty, "♥", null);
        await ctx.wait(1200);

        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.emote(null);
        });
        await this.hide(ctx, s.hsay);
        await ctx.caption("Two AIs alone: they agree, drift, forget and turn to mush. 🌀");
        await ctx.wait(2600);
        await ctx.caption("Add a “no”, a goal, memory, new info and a stop… lunch! 🥙");
        for (const b of s.badges) {
          ctx.sfx("blip", 1.6);
          await ctx.anim(b, [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 260, easing: "steps(3)" });
        }
        await ctx.wait(1400);
        s.fin.style.display = "block";
        ctx.sfx("tada");
        await ctx.anim(s.fin, [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.12 }, { opacity: 1, scale: 1 }], { duration: 420, easing: "steps(5)" });
      },

      // Team photo
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await this.hide(ctx, s.hsay);
        ctx.music("photo"); // the first-date tune, all grown up
        await ctx.caption("Team photo! Everybody squeeze in! 📸");
        [lefty, righty].forEach((m) => m.state("walk"));
        ctx.sfx("jump");
        await Promise.all([
          ctx.move(lefty, 480, 470, 600),
          ctx.move(righty, 800, 470, 600),
          ctx.anim(s.human, { top: ["395px", "318px"] }, { duration: 600, easing: "ease-in-out" }),
        ]);
        [lefty, righty].forEach((m) => {
          m.state("idle");
          m.eyes("happy");
          m.set("blush", true);
          m.arm("L", "up");
        });
        await ctx.caption("Say cheese! 🧀");
        await ctx.wait(300);
        // …and a local photobomber sneaks into the shot.
        await UW.waddle(ctx, s.goose, 640, 1300);
        await ctx.wait(400);

        ctx.sfx("shutter");
        if (!ctx.instant) {
          const flash = ctx.el("div", "flash");
          flash.animate({ opacity: [1, 0] }, { duration: 500, easing: "ease-out" }).finished.then(() => flash.remove(), () => flash.remove());
        }
        s.photo = ctx.el("div", "polaroid", '<div class="tape"></div><div class="label">besties 4ever ♥ (+1 human, +1 goose)</div>');
        ctx.css(s.photo, { width: "760px", marginLeft: "-380px", top: "190px", zIndex: 22 });
        await ctx.anim(s.photo, [{ transform: "rotate(0) scale(1.06)" }, { transform: "rotate(-2deg) scale(1)" }], { duration: 350, easing: "steps(5)" });
        if (!ctx.instant) {
          for (let i = 0; i < 6; i++) {
            const sp = ctx.el("div", "sparkle", "✦");
            ctx.css(sp, { left: 320 + i * 120 + "px", top: 220 + (i % 2) * 150 + "px" });
            sp.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)" }, { opacity: 0, transform: "scale(.6)" }],
              { duration: 900, delay: 150 + i * 120, easing: "steps(5)", fill: "both" }).finished.then(() => sp.remove(), () => sp.remove());
          }
          ctx.sfx("sparkle");
        }
        await ctx.wait(1200);
        await ctx.caption("Are they besties? Sure. But the best team has a human in it. 🙋♥");
        await ctx.wait(2600);
        ctx.caption(null);
        lefty.arm("L", "wave");
        await ctx.say(lefty, "See you next time! 👋", { side: "left", mood: "happy" });
        await ctx.wait(200);
        righty.arm("L", "wave");
        await ctx.say(righty, "No, see YOU next time!!", { side: "right", mood: "heart" });
        await ctx.wait(900);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        s.hsay.style.bottom = "392px";
        ctx.music(null, { fade: 0.2 }); // …a human says STOP, and the music obeys (like slide 09)
        await this.humanSay(ctx, "Okay… STOP. 😄");
        await ctx.wait(500);
        await UW.honk(ctx, s.goose, "HONK! (stop.)", 900);
      },
    ],
  });
})();
