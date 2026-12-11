/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  const ROSES = [[468, -14], [566, 22], [700, -30], [806, 12]];

  Deck.style("bloopers", `
    .bl-film { position: absolute; inset: 0; z-index: 31; display: none; pointer-events: none;
               backdrop-filter: sepia(.6) saturate(.85);
               background: radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(40,22,4,.5) 100%);
               animation: blFlick .16s steps(2) infinite; }
    .bl-film::before, .bl-film::after { content: ""; position: absolute; left: 0; right: 0; height: 30px; background-color: #111;
               background-image: linear-gradient(90deg, #e9dcc0 0 18px, transparent 18px); background-size: 44px 12px;
               background-position: 13px 9px; background-repeat: repeat-x; }
    .bl-film::before { top: 0; }
    .bl-film::after { bottom: 0; }
    .bl-film .scratch { position: absolute; top: 30px; bottom: 30px; width: 2px; background: rgba(255,245,220,.35); animation: blScratch 1.3s steps(1) infinite; }
    .bl-film .tag { position: absolute; left: 22px; top: 42px; padding: 5px 12px 6px; background: #111; color: #e9dcc0; border: 3px solid #e9dcc0;
                    font-family: var(--pixel); font-weight: 700; font-size: 16px; letter-spacing: 1px; }
    @keyframes blFlick { 50% { opacity: .9; } }
    @keyframes blScratch { 0% { left: 23%; } 25% { left: 71%; } 50% { left: 44%; opacity: 0; } 75% { left: 88%; opacity: 1; } }

    .bl-clap { position: absolute; left: 640px; top: 96px; width: 340px; margin-left: -170px; z-index: 36; pointer-events: none; }
    .bl-clap .stick { height: 32px; border: 3px solid #111; transform-origin: 2px 100%; rotate: -16deg;
                      background: repeating-linear-gradient(-60deg, #111 0 18px, #f4f1ea 18px 36px); }
    .bl-clap .bd { padding: 0 0 12px; background: #1d1d1f; border: 3px solid #111; box-shadow: 8px 8px 0 rgba(0,0,0,.4);
                   font-family: var(--pixel); font-weight: 700; color: #f4f1ea; text-align: center; }
    .bl-clap .bd::before { content: ""; display: block; height: 22px; margin-bottom: 10px; background: repeating-linear-gradient(60deg, #111 0 18px, #f4f1ea 18px 36px); }
    .bl-clap .row { display: flex; justify-content: space-around; font-size: 22px; }
    .bl-clap .row span { font-size: 12px; display: block; opacity: .7; }
    .bl-clap .ttl { margin-top: 8px; font-size: 12px; opacity: .75; }

    .bl-cut { position: absolute; left: 640px; top: 150px; z-index: 37; transform: translateX(-50%); pointer-events: none; white-space: nowrap;
              font-family: var(--pixel); font-weight: 700; font-size: 84px; color: #ffd166; text-shadow: 6px 6px 0 #b8202c, 10px 10px 0 #000; }
    .bl-ha { position: absolute; z-index: 37; pointer-events: none; font-family: var(--pixel); font-weight: 700; font-size: 26px; color: #fff3c4; text-shadow: 3px 3px 0 #000; }

    .bl-fish { position: absolute; left: 592px; top: 462px; width: 96px; height: 86px; z-index: 19; display: none; }
    .bl-fish > i { position: absolute; left: 46px; bottom: 100%; width: 3px; height: 600px; background: #c9b8a0; }
    .bl-fish .bowl { left: 0; top: 0; }
    .bl-fsay { position: absolute; left: 50%; bottom: calc(100% + 22px); transform: translateX(-50%); display: none; padding: 6px 12px 8px; white-space: nowrap;
               background: #e6f6ff; color: #1d3a50; font-family: var(--mono); font-size: 26px; box-shadow: 4px 5px 0 rgba(0,0,0,.35); }
    .bl-fsay::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -8px; border: 8px solid transparent; border-top-color: #e6f6ff; }

    .bl-roll { position: absolute; left: 640px; top: 66px; width: 620px; height: 456px; margin-left: -310px; z-index: 18; display: none; overflow: hidden;
               -webkit-mask: linear-gradient(transparent, #000 14%, #000 86%, transparent); mask: linear-gradient(transparent, #000 14%, #000 86%, transparent); }
    .bl-roll .in { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-family: var(--pixel); color: #f6efe6; text-shadow: 3px 3px 0 #000; }
    .bl-roll h3 { margin: 0; font-size: 34px; color: var(--yellow); }
    .bl-roll .sub { margin: 6px 0 0; font-size: 16px; color: var(--pink); }
    .bl-roll h4 { margin: 46px 0 12px; font-size: 14px; letter-spacing: 3px; color: var(--yellow); opacity: .85; }
    .bl-roll p { margin: 0 0 10px; display: flex; gap: 18px; font-size: 20px; line-height: 1.3; }
    .bl-roll p b { flex: 1; text-align: right; }
    .bl-roll p span { flex: 1; text-align: left; color: #cfc3b8; font-size: 17px; }
    .bl-roll p.w { display: block; font-size: 17px; color: #e7dccf; }
    .bl-roll p.w u { color: var(--teal); text-decoration: none; }
    .bl-roll p.by b { font-size: 26px; color: var(--clay); }
    .bl-roll .last { margin-top: 70px; font-size: 24px; line-height: 1.4; color: #fff; }
    .bl-roll .last small { font-size: 16px; color: #cfc3b8; }

    .bl-rose { position: absolute; top: 568px; z-index: 21; display: none; font-size: 40px; line-height: 1; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.4)); }

    .bl-drape { position: absolute; top: 58px; width: 670px; height: 508px; z-index: 32; display: none; box-shadow: inset 0 -8px 0 #ffd166, 0 8px 18px rgba(0,0,0,.5);
                background: repeating-linear-gradient(90deg, #5e0f1b 0 6px, #a3202f 6px 22px, #c73a48 22px 28px, #8e1b2a 28px 40px); }
    .bl-drape.l { left: 0; }
    .bl-drape.r { left: 610px; }
    .bl-end { position: absolute; left: 640px; top: 120px; z-index: 33; display: none; transform: translateX(-50%); padding: 16px 44px 18px; white-space: nowrap; text-align: center;
              background: #1d0e12; border: 8px solid #c9962e; box-shadow: 0 0 0 4px #5a3b10, 0 0 40px rgba(255,209,102,.35), 10px 12px 0 rgba(0,0,0,.4);
              font-family: var(--pixel); font-weight: 700; font-size: 66px; color: var(--yellow); text-shadow: 4px 4px 0 #000; }
    .bl-end small { display: block; margin-top: 6px; font-size: 18px; color: #f6efe6; text-shadow: 2px 2px 0 #000; }

    .bl-roll .uwc svg { margin: 0 auto 12px; }

    .gq .real { position: absolute; left: 50%; top: calc(100% + 8px); transform: translateX(-50%) rotate(-3deg); padding: 3px 10px 4px; white-space: nowrap;
                background: #fffdf6; border: 3px solid #2f9a4f; color: #2f9a4f; font-size: 14px; box-shadow: 3px 3px 0 rgba(0,0,0,.4); }
  `);

  Deck.add({
    title: "Bloopers & credits",
    scene: "stage",
    costumes: { Lefty: "tux", Righty: "gown" },
    hud: false,
    notes:
      "Just for fun: a blooper reel, credits and a curtain call. No new ideas here, only callbacks: the first date (04), the 'secret language' glyphs (02/08), " +
      "the goldfish (07/10), a Waterloo goose who steals the show, and the 'Great question!' counter, which broke into NaN in slide 08. " +
      "Credits: the mascot look and the original idea come from the Bilibili video BV1x9pt6JEkh (the mascots are Clawd, Claude Code's pixel buddy). " +
      "Real stories mentioned in the talk: Facebook's negotiation bots drifting into shorthand (2017), Gibberlink voice agents switching to beeps (2025, " +
      "designed by humans), Anthropic's 'spiritual bliss attractor' (Claude 4 system card, 2025) and 'model collapse' (Shumailov et al., Nature, 2024). " +
      "Final beat: 'Any questions?' is the first REAL question all talk, so the counter finally reads 1. Open the floor for Q&A.",

    setup(ctx) {
      const s = (this.s = {});
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: -200, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
      s.counter = ctx.el("div", "gq broken", "<span class=\"lbl\">“GR3AT QU€ST!ON!”</span><br>COUNTER: <b>NaN</b><i class=\"aid\">🩹</i>");
      s.counter.style.opacity = 1;
      s.num = s.counter.querySelector("b");

      s.film = ctx.el("div", "bl-film", '<i class="scratch"></i><div class="tag">🎬 BLOOPER REEL</div>');
      s.fish = ctx.el("div", "bl-fish", '<i></i><div class="bowl"><span>🐟</span></div><div class="bl-fsay"></div>');
      s.fsay = s.fish.querySelector(".bl-fsay");

      s.roll = ctx.el("div", "bl-roll", `<div class="in">
        <div class="uwc">${UW.crest(3)}</div>
        <h3>🎬 TWO AIs, 1,000 ROUNDS</h3>
        <div class="sub">or: how they became besties ♥</div>
        <h4>WRITTEN &amp; DIRECTED BY</h4>
        <p class="w by"><b>MINGYI SU</b><br>University of Waterloo</p>
        <h4>STARRING</h4>
        <p data-r="L"><b>LEFTY</b><span>as Lefty</span></p>
        <p data-r="R"><b>RIGHTY</b><span>as Righty (…also Lefty?!)</span></p>
        <h4>ALSO STARRING</h4>
        <p><b>🐟 GOLDFISH</b><span>as itself (forgot)</span></p>
        <p><b>🧭 CHAT-GPS</b><span>very, very angry</span></p>
        <p><b>🖨️ THE COPIER</b><span>×99 copies</span></p>
        <p data-r="H"><b>🙋 A HUMAN</b><span>the real hero</span></p>
        <p data-r="G"><b>CANADA GOOSE</b><span>campus security (honk)</span></p>
        <h4>CATERING</h4>
        <p><b>🥙 FALAFEL</b><span>(NO beans)</span></p>
        <h4>“GREAT QUESTION!” COUNT</h4>
        <p data-r="N"><b>NaN</b><span>(we lost count)</span></p>
        <h4>MASCOTS &amp; IDEA</h4>
        <p class="w">Clawd, Claude Code's pixel buddy,<br>as seen in Bilibili video <u>BV1x9pt6JEkh</u> ♥</p>
        <h4>REAL STORIES</h4>
        <p class="w">Facebook negotiation bots (2017)<br>Gibberlink beeping voice AIs (2025)<br>Anthropic's “spiritual bliss attractor” (2025)<br>“Model collapse” (Nature, 2024)</p>
        <div class="last">No AIs were harmed<br>in the making of this talk.<br><small>(Some were mildly confused.)</small></div>
      </div>`);
      s.rollIn = s.roll.querySelector(".in");
      s.goose = UW.goose(ctx, { x: 1400, y: 610, px: 5 });

      s.spot = ctx.css(ctx.el("div", "spot"), { left: "640px", width: "620px", marginLeft: "-310px", opacity: 0 });
      s.roses = ROSES.map(([x, r]) => ctx.css(ctx.el("div", "bl-rose", "🌹"), { left: x + "px", rotate: r + "deg" }));
      s.drapes = ["l", "r"].map((k) => ctx.el("div", "bl-drape " + k));
      s.end = ctx.el("div", "bl-end", "THE END ♥<small>thanks for watching!</small>");
    },

    /** Raw animation for throwaway effects (never runs in instant mode). */
    fx(ctx, e, kf, opts) {
      return ctx._g(e.animate(kf, Object.assign({ fill: "forwards" }, opts)).finished.catch(() => {}));
    },
    async hide(ctx, ...els) {
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [getComputedStyle(e).opacity, 0] }, 250)));
      els.forEach((e) => (e.style.display = "none"));
    },
    reset(ctx) {
      const { lefty, righty } = this.s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.emote(null);
        m.eyes("normal");
        m.set("sweat", false);
        m.arm("L", "rest");
      });
    },
    /** Clapperboard: drops in, claps, flies off. */
    async clap(ctx, scene, take) {
      if (ctx.instant) return;
      const c = ctx.el("div", "bl-clap",
        `<div class="stick"></div><div class="bd"><div class="row"><div><span>SCENE</span>${scene}</div><div><span>TAKE</span>${take}</div></div>` +
        '<div class="ttl">“TWO AIs, 1,000 ROUNDS”<br>DIR: a human 🙋</div></div>');
      ctx.sfx("whoosh");
      await this.fx(ctx, c, [{ translate: "0 -260px" }, { translate: "0 0" }], { duration: 320, easing: "cubic-bezier(.3,1.4,.5,1)" });
      await ctx.wait(450);
      ctx.sfx("noise", { dur: 0.05, vol: 0.45, f: 2600, type: "highpass" });
      ctx.sfx("thud");
      await this.fx(ctx, c.firstElementChild, [{ rotate: "-16deg" }, { rotate: "0deg" }], { duration: 110, easing: "ease-in" });
      await ctx.wait(450);
      await this.fx(ctx, c, [{ translate: "0 0", opacity: 1 }, { translate: "0 -260px", opacity: 0 }], { duration: 260, easing: "ease-in" });
      c.remove();
    },
    /** "CUT!" + a laugh track. */
    async cut(ctx, text = "📣 CUT!") {
      if (ctx.instant) return;
      const c = ctx.el("div", "bl-cut", text);
      ctx.sfx("stamp");
      this.fx(ctx, c, [{ scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 220, easing: "steps(4)" });
      await ctx.wait(500);
      this.laugh(ctx);
      await ctx.wait(1100);
      await this.fx(ctx, c, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
      c.remove();
    },
    laugh(ctx) {
      if (ctx.instant) return;
      for (let i = 0; i < 9; i++) {
        ctx.sfx("tone", { f: 340 - i * 10 + (i % 2) * 60, to: 250 - i * 8, type: "triangle", dur: 0.09, vol: 0.07, delay: i * 0.13 });
        ctx.sfx("tone", { f: 520 - i * 14 + (i % 3) * 40, to: 400 - i * 10, type: "triangle", dur: 0.07, vol: 0.04, delay: 0.05 + i * 0.15 });
      }
      ctx.sfx("noise", { dur: 1.3, vol: 0.05, f: 1100, q: 0.4 });
      ["HA HA!", "HAHA", "LOL", "HA!", "😂", "HAHA!"].forEach((t, i) => {
        const h = ctx.css(ctx.el("div", "bl-ha", t), { left: 140 + i * 190 + "px", top: 600 + (i % 2) * 24 + "px" });
        this.fx(ctx, h, [{ opacity: 0, translate: "0 0" }, { opacity: 1, translate: "0 -40px", offset: 0.3 }, { opacity: 0, translate: "0 -110px" }],
          { duration: 1300, delay: i * 90, easing: "steps(6)", fill: "both" }).then(() => h.remove());
      });
    },
    twitch(ctx) {
      ctx.sfx("ding");
      ctx.sfx("glitch");
      return ctx.anim(this.s.counter, [{ scale: 1 }, { scale: 1.4, offset: 0.35 }, { scale: 1 }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" });
    },
    async fishSay(ctx, text) {
      const b = this.s.fsay;
      b.style.display = "block";
      ctx.sfx("pop");
      await ctx.type(b, text, { cps: 20, sound: () => ctx.sfx("blip", 2) });
    },

    steps: [
      // Roll the bloopers! Take 37: the trip
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("Wait, don't leave yet… 🎬");
        await ctx.wait(1000);
        s.film.style.display = "block";
        ctx.sfx("rewind");
        await ctx.anim(s.film, { opacity: [0, 1] }, 500);
        await ctx.caption("Roll the BLOOPERS! 😂");
        await ctx.wait(1000);
        ctx.caption(null);

        await this.clap(ctx, "01", "37");
        lefty.state("walk");
        await ctx.move(lefty, 380, 560, 900, "ease-out");
        lefty.state("idle");
        lefty.arm("L", "wave");
        await ctx.say(lefty, "Hi! I'm Lef—", { side: "left", mood: "happy", cps: 22 });
        lefty.arm("L", "rest");
        ctx.unsay(lefty);
        ctx.sfx("fall");
        await ctx.anim(lefty.hop, [{ rotate: "0deg" }, { rotate: "-20deg", offset: 0.3 }, { rotate: "92deg" }], { duration: 380, easing: "ease-in" });
        ctx.sfx("thud");
        ctx.puff(lefty);
        lefty.eyes("dizzy");
        await ctx.wait(500);
        await ctx.say(lefty, "…ow. 😵", { side: "left", mood: "dizzy" });
        await ctx.wait(300);
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        await this.cut(ctx);

        ctx.unsay(lefty);
        ctx.unsay(righty);
        ctx.sfx("jump");
        await ctx.anim(lefty.hop, { rotate: ["92deg", "0deg"] }, { duration: 300, easing: "steps(4)" });
        lefty.eyes("flat");
        lefty.set("sweat", true);
        righty.eyes("normal");
        await ctx.caption("(Take 38 was perfect. Promise. 😅)");
      },

      // Take 12: the wrong bubble
      async function (ctx) {
        const { lefty, righty } = this.s;
        ctx.caption(null);
        this.reset(ctx);
        await this.clap(ctx, "04", "12");
        await ctx.say(lefty, "So… fav color? 🧡", { side: "left", mood: "happy" });
        await ctx.wait(300);
        await ctx.say(righty, Fx.glyphWord([11, 42, 7], "#2a9d8f", 30), { side: "right", cps: 8 });
        lefty.emote("!");
        ctx.sfx("question");
        lefty.eyes("shocked");
        await ctx.wait(700);
        righty.set("sweat", true);
        await ctx.say(righty, "Oops! Wrong round! 😅", { side: "right", mood: "flat" });
        lefty.emote(null);
        await this.cut(ctx);
        await ctx.caption("(That's the round-999 line. Way too early!)");
      },

      // Take 99: the goldfish forgets its one line
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        this.reset(ctx);
        await this.clap(ctx, "07", "99");
        s.fish.style.display = "block";
        ctx.sfx("whoosh");
        await ctx.anim(s.fish, [{ translate: "0 -560px" }, { translate: "0 0" }], { duration: 700, easing: "cubic-bezier(.3,1.3,.5,1)" });
        await ctx.wait(300);
        await ctx.say(lefty, "…wait. Who are you? 🤔", { side: "left", mood: "side" });
        await ctx.wait(400);
        await this.fishSay(ctx, "Welcome to the…");
        await ctx.wait(1100);
        await this.fishSay(ctx, "…uh. Line? 🫧");
        righty.eyes("flat");
        lefty.eyes("flat");
        await ctx.wait(600);
        await this.cut(ctx);
        s.fsay.style.display = "none";
        ctx.unsay(lefty);
        await ctx.caption("(The goldfish forgot its ONE line. 🐟)");
        ctx.sfx("whoosh");
        await ctx.anim(s.fish, [{ translate: "0 0" }, { translate: "0 -560px" }], { duration: 600, easing: "ease-in" });
        s.fish.style.display = "none";
      },

      // Take 3: a Waterloo goose steals the scene
      async function (ctx) {
        const s = this.s;
        const { lefty, righty, goose } = s;
        ctx.caption(null);
        this.reset(ctx);
        await this.clap(ctx, "UW", "3");
        lefty.arm("L", "wave");
        await ctx.say(lefty, "Welcome to Waterloo! 🏫", { side: "left", mood: "happy" });
        lefty.arm("L", "rest");
        await ctx.wait(300);
        await UW.waddle(ctx, goose, 640, 1300);
        righty.emote("!");
        ctx.sfx("question");
        await ctx.say(righty, "…new co-star? 👀", { side: "right", mood: "side" });
        righty.emote(null);
        await ctx.wait(300);
        goose.classList.add("charge");
        await UW.honk(ctx, goose, "HONK!!", 500);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        lefty.eyes("shocked");
        lefty.set("sweat", true);
        lefty.state("walk");
        ctx.sfx("whoosh");
        await Promise.all([ctx.move(lefty, -260, 560, 900, "ease-in"), UW.waddle(ctx, goose, -320, 1250, "run")]);
        lefty.state("idle");
        goose.classList.remove("charge");
        await this.cut(ctx);
        await ctx.caption("(Never upstage a Waterloo goose.)");
        lefty.state("walk");
        await ctx.move(lefty, 380, 560, 900, "ease-out");
        lefty.state("idle");
        lefty.eyes("flat");
      },

      // The final count + that's a wrap
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        this.reset(ctx);
        await this.clap(ctx, "13", "1");
        await ctx.caption("So… the final “Great question!” count? 🥁");
        if (!ctx.instant) {
          for (let i = 0; i < 26; i++) ctx.sfx("noise", { dur: 0.035, vol: 0.12, f: 260, type: "lowpass", delay: i * 0.055 });
          for (const n of ["13", "27", "404", "9999", "∞"]) {
            s.num.textContent = n;
            ctx.anim(s.counter, [{ scale: 1.25 }, { scale: 1 }], { duration: 220, easing: "steps(3)" });
            await ctx.wait(290);
          }
          ctx.sfx("noise", { dur: 0.6, vol: 0.18, f: 5000, type: "highpass" });
        }
        s.num.textContent = "NaN";
        ctx.sfx("error");
        await ctx.anim(s.counter, [{ scale: 1.5 }, { scale: 1 }], { duration: 300, easing: "steps(3)" });
        await ctx.caption("NaN. We… lost count. 🤷");
        await ctx.wait(1200);
        ctx.caption(null);

        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await this.twitch(ctx);
        ctx.sfx("fall");
        await ctx.anim(s.counter, [
          { translate: "0 0", rotate: "0deg" },
          { translate: "-6px 4px", rotate: "-14deg", offset: 0.25 },
          { translate: "-243px 347px", rotate: "-30deg", offset: 0.6, easing: "ease-out" },
          { translate: "-330px 820px", rotate: "-200deg" },
        ], { duration: 1100, easing: "ease-in" });
        s.counter.style.display = "none";
        if (!ctx.instant) {
          ctx.sfx("bonk");
          ctx.anim(righty.hop, [{ scale: "1 1" }, { scale: "1.15 .8" }, { scale: "1 1" }], { duration: 300, easing: "steps(3)" });
        }
        ctx.unsay(righty);
        righty.eyes("dizzy");
        lefty.eyes("shocked");
        await ctx.wait(500);
        ctx.sfx("thud");
        await ctx.wait(200);
        await this.cut(ctx, "📣 CUT! THAT'S A WRAP!");
        ctx.sfx("rewind");
        await this.hide(ctx, s.film);
        await ctx.caption("…okay, okay. Roll the credits! 🎞️");
      },

      // Credits roll
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        ctx.music("credits");
        this.reset(ctx);
        [lefty, righty].forEach((m) => m.state("walk"));
        await Promise.all([ctx.move(lefty, 250, 560, 700), ctx.move(righty, 1030, 560, 700)]);
        [lefty, righty].forEach((m) => {
          m.state("idle");
          m.eyes("happy");
        });

        s.roll.style.display = "block";
        s.roll.style.opacity = 1;
        const H = 456;
        const last = s.rollIn.querySelector(".last");
        const y0 = H;
        const y1 = Math.round(H / 2 - (last.offsetTop + last.offsetHeight / 2));
        // Base duration at 115px/s; the roll itself follows the talking-speed setting.
        const D = Math.round(((y0 - y1) / 115) * 1000);
        if (!ctx.instant) {
          const react = {
            L: () => { ctx.jump(lefty, 50); lefty.eyes("star"); ctx.emote(lefty, "♥", "pop"); },
            R: () => { righty.eyes("shocked"); ctx.emote(righty, "?!", "question"); },
            H: () => { [lefty, righty].forEach((m) => { m.emote("♥"); m.eyes("heart"); }); ctx.sfx("sparkle"); },
            G: () => { ctx.sfx("honk"); [lefty, righty].forEach((m) => { m.eyes("shocked"); m.set("sweat", true); }); },
            N: () => { [lefty, righty].forEach((m) => { m.emote("😅"); m.eyes("flat"); m.set("sweat", true); }); },
          };
          const clear = () => [lefty, righty].forEach((m) => { m.emote(null); m.eyes("happy"); m.set("sweat", false); });
          s.rollIn.querySelectorAll("[data-r]").forEach((p) => {
            // ctx.wait applies the pace factor (to waits >= 200ms), so pass the unscaled time to stay in sync with the roll.
            const t = Math.max(200, ((y0 - (H / 2 - p.offsetTop)) / (y0 - y1)) * D);
            ctx.wait(t).then(react[p.dataset.r]).then(() => ctx.wait(1600)).then(clear);
          });
        }
        await ctx.anim(s.rollIn, { translate: [`0 ${y0}px`, `0 ${y1}px`] }, { duration: Math.round(D * Deck.pace.k), easing: "linear" });
        [lefty, righty].forEach((m) => {
          m.emote(null);
          m.set("sweat", false);
          m.eyes("happy");
        });
      },

      // Curtain call
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        this.reset(ctx);
        await this.hide(ctx, s.roll);
        await ctx.caption("Thank you for watching! 🙇");
        ctx.anim(s.spot, { opacity: [0, 1] }, 400);
        [lefty, righty].forEach((m) => m.state("walk"));
        await Promise.all([ctx.move(lefty, 530, 560, 800), ctx.move(righty, 750, 560, 800)]);
        [lefty, righty].forEach((m) => {
          m.state("idle");
          m.eyes("happy");
          m.set("blush", true);
          m.arm("L", "up");
        });
        await ctx.wait(400);
        if (!ctx.instant) {
          for (let i = 0; i < 70; i++)
            ctx.sfx("noise", { dur: 0.03, vol: 0.05 + Math.random() * 0.06, f: 1400 + Math.random() * 2600, q: 2, delay: Math.random() * 2.4 });
        }
        for (let k = 0; k < 2; k++) {
          [lefty, righty].forEach((m) => m.eyes("closed"));
          await Promise.all([lefty, righty].map((m) =>
            ctx.anim(m.hop, [{ scale: "1 1", translate: "0 0" }, { scale: "1.12 .72", translate: "0 6px" }, { scale: "1 1", translate: "0 0" }], { duration: 700, easing: "ease-in-out" })));
          [lefty, righty].forEach((m) => m.eyes("happy"));
          await ctx.wait(150);
        }
        for (const [i, r] of s.roses.entries()) {
          r.style.display = "block";
          ctx.sfx("pop");
          ctx.anim(r, [{ opacity: 0, translate: "0 220px" }, { opacity: 1, translate: "0 -120px", offset: 0.55 }, { opacity: 1, translate: "0 0" }],
            { duration: 520, easing: "ease-out" });
          await ctx.wait(i === s.roses.length - 1 ? 520 : 140);
        }
        [lefty, righty].forEach((m) => m.eyes("heart"));
        await ctx.wait(800);

        ctx.caption(null);
        ctx.sfx("whoosh");
        s.drapes.forEach((d) => (d.style.display = "block"));
        await Promise.all([
          ctx.anim(s.drapes[0], { translate: ["-680px 0", "0 0"] }, { duration: 1100, easing: "ease-in-out" }),
          ctx.anim(s.drapes[1], { translate: ["680px 0", "0 0"] }, { duration: 1100, easing: "ease-in-out" }),
        ]);
        ctx.sfx("thud");
        s.end.style.display = "block";
        ctx.sfx("tada");
        await ctx.anim(s.end, [{ opacity: 0, translate: "0 -260px" }, { opacity: 1, translate: "0 12px" }, { opacity: 1, translate: "0 0" }],
          { duration: 600, easing: "ease-out" });
      },

      // Any questions? (the first REAL question)
      async function (ctx) {
        ctx.music(null, { fade: 4 }); // let the room talk
        const s = this.s;
        const { lefty, righty } = s;
        await ctx.caption("Any questions? 🙋");
        await ctx.wait(1200);
        ctx.caption(null);
        // Step out through the curtain seam: start hidden at the gap, then walk out in front.
        [[lefty, 610], [righty, 670]].forEach(([m, x]) => {
          m.set("blush", false);
          m.arm("L", "rest");
          m.eyes("normal");
          m.el.style.opacity = 0;
          m.el.style.zIndex = 33;
          m.place(x, 560);
        });

        ctx.sfx("whoosh");
        if (!ctx.instant)
          s.drapes.forEach((d, i) => this.fx(ctx, d, [0, 1, 0].map((k) => ({ translate: `${(i ? 1 : -1) * k * 26}px 0` })), { duration: 500, easing: "ease-out" }));
        [lefty, righty].forEach((m) => m.state("walk"));
        await Promise.all([
          ctx.anim(lefty.el, { opacity: [0, 1] }, 250),
          ctx.anim(righty.el, { opacity: [0, 1] }, 250),
          ctx.move(lefty, 420, 560, 700, "ease-out"),
          ctx.move(righty, 860, 560, 700, "ease-out"),
        ]);
        [lefty, righty].forEach((m) => m.state("idle"));
        await ctx.wait(200);

        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", mood: "happy" });
        await ctx.wait(500);
        lefty.emote("!");
        ctx.sfx("question");
        await ctx.say(lefty, "…that WAS a question!", { side: "left", mood: "shocked" });
        lefty.emote(null);

        s.counter.style.display = "block";
        ctx.sfx("jump");
        await ctx.anim(s.counter, [{ translate: "-330px 820px", rotate: "-200deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 700, easing: "cubic-bezier(.3,1.3,.5,1)" });
        ctx.sfx("thud");
        const aid = s.counter.querySelector(".aid");
        if (aid) {
          if (!ctx.instant) await this.fx(ctx, aid, [{ translate: "0 0", opacity: 1 }, { translate: "-40px 120px", opacity: 0, rotate: "-200deg" }], { duration: 400, easing: "ease-in" });
          aid.remove();
        }
        s.counter.classList.remove("broken");
        s.counter.querySelector(".lbl").textContent = I18n.t("“GREAT QUESTION!”");
        s.num.textContent = "1";
        ctx.sfx("ding");
        await ctx.anim(s.counter, [{ scale: 1 }, { scale: 1.6, offset: 0.35 }, { scale: 1 }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" });
        if (!s.counter.querySelector(".real")) ctx.el("div", "real", "✔ A REAL ONE!", s.counter);
        ctx.sfx("stamp");

        [lefty, righty].forEach((m) => {
          m.eyes("star");
          m.arm("L", "up");
        });
        if (!ctx.instant) {
          ctx.jump(lefty, 60);
          ctx.jump(righty, 60);
          for (let i = 0; i < 8; i++) {
            const sp = ctx.css(ctx.el("div", "sparkle", "✦"), { left: 360 + i * 80 + "px", top: 150 + (i % 3) * 60 + "px", zIndex: 38 });
            this.fx(ctx, sp, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.2 }, { opacity: 0, scale: 0.6 }],
              { duration: 900, delay: i * 90, easing: "steps(5)", fill: "both" }).then(() => sp.remove());
          }
          ctx.sfx("tada");
        }
        await ctx.wait(900);
        await ctx.caption("Finally, a REAL question! 🎉 Ask away! 🙋");
      },
    ],
  });
})();
