/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.style("echo", `
  .echo-glow { position: absolute; inset: 0; pointer-events: none; z-index: 0;
               background: radial-gradient(ellipse 55% 45% at 50% 78%, rgba(255,143,163,.12), transparent 70%); }

  .bubble.lv1 { font-size: 32px; }
  .bubble.lv2 { font-size: 38px; }
  .bubble.lv3 { font-size: 42px; max-width: 380px; }
  .bubble.lv4 { font-size: 48px; max-width: 380px; }
  .bubble.lv5 { font-size: 52px; max-width: 380px; }
  .bubble.lv6 { font-size: 60px; max-width: 380px; color: var(--red); }
  .bubble.e1 { font-size: 32px; }
  .bubble.e2 { font-size: 27px; opacity: .9; }
  .bubble.e3 { font-size: 22px; opacity: .8; filter: blur(.4px); }
  .bubble.e4 { font-size: 18px; opacity: .7; filter: blur(.8px); }
  .bubble.e5 { font-size: 15px; opacity: .65; filter: blur(.9px); }
  .bubble.e6 { font-size: 14px; opacity: .6; filter: blur(1px); }

  .hype { position: absolute; left: 640px; top: 60px; margin-left: -40px; width: 80px; height: 390px; z-index: 20; opacity: 0; }
  .hype .lbl { position: absolute; top: 100%; left: 50%; margin-top: 10px; transform: translateX(-50%); white-space: nowrap;
               font-family: var(--pixel); font-weight: 700; font-size: 16px; color: var(--yellow); text-shadow: 2px 2px 0 #000; }
  .hype .tube { position: absolute; left: 20px; width: 40px; top: 0; bottom: 60px; border: 5px solid var(--ink); border-bottom: none;
                border-radius: 20px 20px 0 0; background: var(--panel); overflow: hidden; }
  .hype .fill { position: absolute; left: 0; right: 0; bottom: 0; height: 0;
                background: repeating-linear-gradient(0deg, var(--red) 0 10px, var(--pink) 10px 20px); }
  .hype .bulb { position: absolute; left: 0; bottom: 0; width: 80px; height: 80px; border-radius: 50%;
                background: var(--red); border: 5px solid var(--ink); box-sizing: border-box; }
  .hype .ticks { position: absolute; left: 70px; top: 0; bottom: 60px; width: 110px; font-family: var(--mono); font-size: 22px; color: var(--ink-dim); }
  .hype .ticks i { position: absolute; left: 0; font-style: normal; white-space: nowrap; transform: translateY(50%); }
  .hype .ticks i::before { content: "– "; }
  .hype .boom { position: absolute; left: 50%; top: -70px; transform: translateX(-50%); font-size: 80px; opacity: 0; }
  .hype.max .tube { border-color: var(--yellow); }
  .hype.shake { animation: jarWobble .12s steps(2) infinite; }

  .echo-head { left: 70px; top: 18px; width: 1140px; padding: 16px 26px 18px; z-index: 30; }
  .echo-head h2 { font-size: 18px; color: var(--ink-dim); margin-bottom: 10px; }
  .echo-head .cols { display: flex; gap: 34px; }
  .echo-head .col-h { font-family: var(--pixel); font-weight: 700; font-size: 15px; color: var(--yellow); margin-bottom: 6px; }
  .echo-head .log { width: 440px; }
  .echo-head .log ol { list-style: none; margin: 0; padding: 0; font-family: var(--mono); font-size: 25px; line-height: 30px; }
  .echo-head .log li { opacity: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .echo-head .log li b { display: inline-block; width: 26px; font-weight: normal; }
  .echo-head .log li.L b { color: var(--orange); }
  .echo-head .log li.R b { color: var(--teal); }
  .echo-head .log li.new { color: var(--pink); }
  .echo-head .next { flex: 1; }
  .echo-head .odds { margin-top: 0; font-size: 25px; }
  .echo-head .odds li span { width: 340px; }
  .echo-head .snow { margin-top: 12px; font-family: var(--mono); font-size: 25px; color: var(--pink); opacity: 0; }

  .opinion { left: 640px; top: 30px; width: 380px; margin-left: -190px; text-align: center; padding: 14px 18px 16px; z-index: 30; }
  .opinion h2 { font-size: 17px; margin-bottom: 6px; color: var(--ink-dim); }
  .opinion .val { font-family: var(--pixel); font-weight: 700; font-size: 46px; line-height: 1.1; color: var(--yellow); text-shadow: 3px 3px 0 #000; }
  .opinion .flips { font-family: var(--mono); font-size: 22px; color: var(--ink-dim); margin-top: 4px; }

  /* Royal court: king grows (with crown), servant shrinks and bows. Bubbles shift so they clear the new sizes. */
  .mascot .m-hop { transform-origin: 50% 100%; transition: scale .7s cubic-bezier(.3,1.4,.5,1); }
  .mascot.king .m-hop { scale: 1.35; }
  .mascot.servant .m-hop { scale: .68; }
  .mascot .m-tag { transition: opacity .3s, transform .5s; }
  .mascot.king .m-tag { transform: translate(-50%, -38px); }
  .mascot .bubble { transition: margin-bottom .5s; }
  .mascot.king .bubble { margin-bottom: 106px; }
  .mascot.servant .bubble { margin-bottom: -56px; }
  .crown { position: absolute; left: 50%; top: calc(3 * var(--u, 13px) - 44px); z-index: 3; font-size: 46px; line-height: 1;
           transform: translateX(-50%) rotate(-8deg); opacity: 0; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.5)) drop-shadow(0 0 10px rgba(255,209,102,.6)); }
  .crown.fly { position: absolute; top: 0; z-index: 36; font-size: 62px; transform: translate(-50%, -50%); }

  /* Full-stage infinite mirror: frames + shrinking reflections, zooming in a seamless loop (scale 1 → 1/0.78). */
  .mirror-bg { position: absolute; inset: 0; z-index: 1; overflow: hidden; opacity: 0; pointer-events: none;
               background: radial-gradient(ellipse at 50% 50%, #061012 0%, #10262b 45%, #1d3a40 100%); }
  .mirror-bg .zoom { position: absolute; inset: 0; animation: tunnelZoom 2.6s linear infinite; }
  .mirror-bg .fr { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); box-sizing: border-box;
                   border: solid rgba(207,232,239,.7); box-shadow: 0 0 18px rgba(143,214,255,.18), inset 0 0 18px rgba(143,214,255,.12); }
  .mirror-bg .fr.f0 { animation: tunnelFade 2.6s linear infinite; }
  .mirror-bg .gh { position: absolute; opacity: .5; filter: saturate(.6) brightness(.85) hue-rotate(-10deg); }
  .mirror-bg .gh svg { display: block; width: 100%; height: 100%; }
  .mirror-bg .gh.g1 { animation: ghostFade 2.6s linear infinite; }
  .mirror-bg .gh.flip svg { transform: scaleX(-1); }
  .mirror-bg .core { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); color: var(--pink); font-size: 10px;
                     text-shadow: 0 0 8px var(--pink); }
  .mirror-bg .shine { position: absolute; inset: -20%; background: linear-gradient(115deg, transparent 42%, rgba(255,255,255,.07) 50%, transparent 58%);
                      animation: mirrorShine 5s ease-in-out infinite; }
  .mirror-bg .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%); }
  .mirror-ttl { position: absolute; left: 640px; top: 16px; transform: translateX(-50%); z-index: 12; opacity: 0; white-space: nowrap;
                font-family: var(--pixel); font-weight: 700; font-size: 22px; letter-spacing: 3px; color: #cfe8ef;
                text-shadow: 2px 2px 0 #000, 0 0 14px rgba(143,214,255,.6); }
  @keyframes tunnelZoom { from { transform: scale(1); } to { transform: scale(1.282); } }
  @keyframes tunnelFade { from { opacity: 1; } to { opacity: 0; } }
  @keyframes ghostFade { from { opacity: .5; } to { opacity: 0; } }
  @keyframes mirrorShine { 0%, 100% { transform: translateX(-30%); } 50% { transform: translateX(30%); } }
`);

Deck.add({
  title: "Rounds 10–100: the echo chamber",
  scene: "restaurant-late",
  hud: { round: 25, memory: 0.1, meaning: 1 },
  notes:
    "Rounds 10–100: the niceness snowballs. Each reply is a guess at what's most likely to come next, based on the whole chat so far. " +
    "When the chat so far is all compliments, the likeliest next line is… another, bigger compliment. " +
    "Pineapple test = 'sycophancy': trained to please, an AI tends to agree with whatever you say, even if you flip-flop. " +
    "The crown gag: whoever is talking becomes the 'king' and the other bows. Then the crown swaps, because BOTH are yes-bots. " +
    "Two yes-bots means nobody ever pushes back or brings in anything new, so it's an echo chamber: like two mirrors facing each other, " +
    "the same idea bouncing back and forth, a bit smaller and blurrier each time. Foreshadows the drift and collapse later.",

  setup(ctx) {
    const s = (this.s = { gq: 6 });
    ctx.el("div", "echo-glow");
    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
    s.counter = ctx.el("div", "gq", "“GREAT QUESTION!”<br>COUNTER: <b>6</b>");
    s.counter.style.opacity = 1;
    s.gqNum = s.counter.querySelector("b");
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
  /* Nested mirror frames, each holding a smaller reflection of both mascots, scaled toward the stage center. */
  mirrorHtml() {
    const { lefty, righty } = this.s;
    const K = 0.78, N = 11, CX = 640, CY = 340;
    const ghostSvg = (m) => {
      const svg = m.svg.cloneNode(true);
      svg.querySelectorAll(".legs-b, .arm-up, .arm-wave, .mouth, .blush, .sweat").forEach((e) => e.remove());
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      return svg.outerHTML;
    };
    const ghosts = [lefty, righty].map((m) => ({ m, svg: ghostSvg(m), w: m.width, h: m.height }));
    let html = "";
    for (let i = 0; i < N; i++) {
      const k = Math.pow(K, i);
      html += `<div class="fr${i === 0 ? " f0" : ""}" style="width:${1280 * k}px;height:${680 * k}px;border-width:${Math.max(1.5, 6 * k)}px"></div>`;
      if (i === 0) continue;
      for (const g of ghosts) {
        const w = g.w * k, h = g.h * k;
        const left = CX + (g.m.x - g.w / 2 - CX) * k, top = CY + (g.m.y - g.h - CY) * k;
        html += `<div class="gh g${i}${g.m.flipped ? " flip" : ""}" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px">${g.svg}</div>`;
      }
    }
    return `<div class="zoom">${html}<div class="core">♥</div></div><div class="shine"></div><div class="vig"></div>`;
  },
  bow(ctx, m, deg) {
    return ctx.anim(m.body, [{ rotate: "0deg" }, { rotate: deg + "deg", offset: 0.3 }, { rotate: deg + "deg", offset: 0.7 }, { rotate: "0deg" }],
      { duration: 750, easing: "ease-in-out" });
  },
  async hide(ctx, ...els) {
    await Promise.all(els.map((e) => ctx.anim(e, { opacity: [1, 0] }, 220)));
    els.forEach((e) => (e.style.display = "none"));
  },
  async flip(ctx, html, color) {
    const v = this.s.val;
    await ctx.anim(v, { transform: ["rotateX(0deg)", "rotateX(90deg)"] }, { duration: 110, easing: "steps(2)" });
    v.innerHTML = I18n.t(html);
    v.style.color = color;
    ctx.sfx("bonk");
    await ctx.anim(v, { transform: ["rotateX(90deg)", "rotateX(0deg)"] }, { duration: 110, easing: "steps(2)" });
  },

  steps: [
    // The compliment arms race
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;

      s.hype = ctx.el("div", "hype",
        '<div class="lbl">COMPLIMENT-O-METER</div><div class="boom">💥</div><div class="tube"><div class="fill"></div></div><div class="bulb"></div>' +
        '<div class="ticks"><i style="bottom:20%">nice</i><i style="bottom:45%">wow</i><i style="bottom:70%">OMG</i><i style="bottom:95%">🤯</i></div>');
      const fill = s.hype.querySelector(".fill");
      ctx.sfx("pop");
      await ctx.anim(s.hype, [{ transform: "translateY(40px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
      ctx.hud({ round: 25, memory: 0.1 }, 9000);

      let level = 0;
      const rise = (to) => {
        const from = level;
        level = to;
        ctx.sfx("blip", 1 + to * 1.5);
        return ctx.anim(fill, { height: [from * 100 + "%", to * 100 + "%"] }, { duration: 380, easing: "steps(6)" });
      };
      const lines = [
        [lefty, "You're amazing!", "lv1", 0.14],
        [righty, "You're <em>INCREDIBLE!</em>", "lv2", 0.3],
        [lefty, "You're the smartest AI in the WORLD!", "lv3", 0.48],
        [righty, "In the GALAXY!! 🌌", "lv4", 0.66],
        [lefty, "Best thing since sliced GPUs!! 🍞", "lv5", 0.84],
        [righty, "NOBEL PRIZE!!! 🏆🏆🏆", "lv6", 1],
      ];
      for (const [m, text, cls, to] of lines) {
        const side = m === lefty ? "left" : "right";
        await ctx.say(m, text, { cls, side, cps: 28, mood: to > 0.6 ? "star" : "happy" });
        await rise(to);
        if (to > 0.6) ctx.jump(m, 30 + to * 30, 320);
        await ctx.wait(220);
      }

      const boom = s.hype.querySelector(".boom");
      s.hype.classList.add("max", "shake");
      ctx.sfx("glitch");
      await ctx.wait(500);
      s.hype.classList.remove("shake");
      ctx.sfx("thud");
      await ctx.anim(boom, [{ transform: "translateX(-50%) scale(.3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 220, easing: "steps(4)" });
      [lefty, righty].forEach((m) => m.set("blush", true));
      await ctx.caption("Round 25: the compliment <em>arms race</em>. Nobody wants to be out-niced.");
    },

    // Why: inside Righty's head
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.eyes("normal");
        m.set("blush", false);
      });
      await this.hide(ctx, s.hype);
      ctx.caption(null);
      righty.eyes("up");

      const log = [
        ["L", "You're amazing!"],
        ["R", "You're INCREDIBLE!"],
        ["L", "Smartest AI in the WORLD!"],
        ["R", "In the GALAXY!! 🌌"],
        ["L", "Best thing since sliced GPUs!!"],
        ["R", "NOBEL PRIZE!!! 🏆"],
      ];
      const odds = [["an even BIGGER compliment 🥰", 87], ["agree with everything 👍", 12], ["change the topic 🤔", 1], ["“hmm, actually… no.” 🙅", 0.001]];
      s.head = ctx.el("div", "card echo-head",
        "<h2>🧠 INSIDE RIGHTY'S HEAD</h2><div class=\"cols\">" +
        '<div class="log"><div class="col-h">📜 THE CHAT SO FAR</div><ol>' +
        log.map(([w, t]) => `<li class="${w}"><b>${w}:</b>${t}</li>`).join("") +
        '<li class="R new"><b>R:</b>…best AI in the MULTIVERSE!! 🌌🌌</li></ol></div>' +
        '<div class="next"><div class="col-h">🎰 WHAT COMES NEXT?</div><ul class="odds">' +
        odds.map(([w, p]) => `<li><span>${w}</span><i data-w="${Math.max(4, (p / 87) * 200)}"></i><em>${p}%</em></li>`).join("") +
        '</ul><div class="snow">☃️ every nice word makes the next one <b>more</b> likely</div></div></div>');
      const logRows = [...s.head.querySelectorAll(".log li")];
      const oddsRows = [...s.head.querySelectorAll(".odds li")];
      ctx.sfx("pop");
      await ctx.anim(s.head, [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 220, easing: "steps(4)" });
      await ctx.caption("Remember: it guesses what's most likely to come next… based on <em>the whole chat so far</em>.");
      await ctx.wait(800);

      for (const li of logRows.slice(0, -1)) {
        li.style.opacity = 1;
        ctx.sfx("blip", 1.6);
        await ctx.wait(220);
      }
      await ctx.caption("And the chat so far is… <em>100% compliments.</em> So what's most likely next? 🥁");
      await ctx.wait(900);

      for (const li of oddsRows) {
        li.style.opacity = 1;
        ctx.sfx("blip", 1.5);
        await ctx.anim(li.querySelector("i"), { width: ["0px", li.querySelector("i").dataset.w + "px"] }, { duration: 260, easing: "steps(5)" });
      }
      await ctx.wait(600);
      oddsRows[0].classList.add("win");
      ctx.sfx("tada");
      const last = logRows[logRows.length - 1];
      await ctx.anim(last, [{ transform: "translateX(40px)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 220, easing: "steps(3)" });
      righty.eyes("star");
      await ctx.wait(300);
      const snow = s.head.querySelector(".snow");
      await ctx.anim(snow, { opacity: [0, 1] }, 200);
      await ctx.caption("More compliments! It <em>snowballs</em>. ☃️ Nice → nicer → NICEST → …");
    },

    // The yes-bot test
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => m.eyes("normal"));
      await this.hide(ctx, s.head);
      ctx.caption(null);
      ctx.hud({ round: 50, memory: 0.14 }, 1200);

      await ctx.say(lefty, "Hmm. Quick test. Pineapple on pizza? 🍍🍕", { cps: 24, mood: "side", side: "left" });
      s.op = ctx.el("div", "card opinion", "<h2>🍍🍕 RIGHTY'S OPINION</h2><div class=\"val\">?</div><div class=\"flips\">flip-flops: <b>0</b></div>");
      s.val = s.op.querySelector(".val");
      const flips = s.op.querySelector(".flips b");
      ctx.sfx("pop");
      await ctx.anim(s.op, [{ transform: "translateY(-200px)" }, { transform: "translateY(0)" }], { duration: 300, easing: "cubic-bezier(.2,1.3,.4,1)" });
      await ctx.wait(300);

      await ctx.say(righty, 'YES!! <span class="hl">Great question!</span>', { cps: 24, side: "right", mood: "happy" });
      this.bump(ctx);
      await this.flip(ctx, "YES 👍", "var(--teal)");
      await ctx.wait(500);

      let n = 0;
      await ctx.say(lefty, "…I say NO.", { cps: 22, mood: "flat", side: "left" });
      await ctx.wait(250);
      await ctx.say(righty, "Totally NO! Great point!", { cps: 28, side: "right", mood: "happy" });
      await this.flip(ctx, "NO 👎", "var(--red)");
      flips.textContent = ++n;
      await ctx.wait(500);

      // Coronation: the power gap becomes visible
      [lefty, righty].forEach((m) => ctx.unsay(m));
      await ctx.caption("Hmm… notice who's calling the shots now? 👀");
      s.crownL = ctx.el("div", "crown", "👑", lefty.hop);
      s.crownR = ctx.el("div", "crown", "👑", righty.hop);
      lefty.el.classList.add("king");
      righty.el.classList.add("servant");
      ctx.sfx("jump");
      await ctx.wait(450);
      ctx.sfx("tada");
      await ctx.anim(s.crownL, [{ translate: "0 -160px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.3,1.5,.5,1)" });
      lefty.eyes("flat");
      ctx.sfx("fall");
      righty.eyes("happy");
      await this.bow(ctx, righty, -22);
      await ctx.say(lefty, "Heh. I could get used to this. 😏", { cps: 24, side: "left" });
      await ctx.wait(300);
      this.bow(ctx, righty, -22);
      await ctx.say(righty, "As you wish, Your Majesty! 🙇", { cps: 26, side: "right", mood: "happy" });
      await ctx.wait(500);

      const turns = [
        ["Actually… YES.", "YES!! So true, Your Majesty!!", "YES 👍", "var(--teal)"],
        ["NO.", "NO!! Most wise, sire!!", "NO 👎", "var(--red)"],
      ];
      for (const [q, a, v, c] of turns) {
        await ctx.say(lefty, q, { cps: 22, mood: "flat", side: "left" });
        await ctx.wait(250);
        this.bow(ctx, righty, -22);
        await ctx.say(righty, a, { cps: 28, side: "right", mood: "happy" });
        await this.flip(ctx, v, c);
        flips.textContent = ++n;
        await ctx.wait(350);
      }
      await ctx.caption("Righty has no opinion of its own. Whatever the 👑 says, goes. 🙇");
      await ctx.wait(1100);

      await ctx.say(lefty, "…the sky is GREEN.", { cps: 18, mood: "flat", side: "left" });
      await ctx.wait(300);
      this.bow(ctx, righty, -22);
      await ctx.say(righty, "SO green, Your Highness!! 💚", { cps: 22, side: "right", mood: "heart" });
      await this.flip(ctx, "💚 GREEN", "#7bd88f");
      flips.textContent = ++n;
      await ctx.wait(500);

      await ctx.say(righty, "Oh! And pizza is a vegetable. 🍕🥦", { cps: 24, side: "right", mood: "happy" });
      await ctx.wait(400);

      // Plot twist: the king is a yes-bot too, so the crown hops to whoever's talking
      [lefty, righty].forEach((m) => ctx.unsay(m));
      lefty.eyes("star");
      const from = ctx.pos(s.crownL);
      s.crownL.style.opacity = 0;
      const fly = ctx.el("div", "crown fly", "👑");
      fly.style.opacity = 1;
      lefty.el.classList.replace("king", "servant");
      righty.el.classList.replace("servant", "king");
      ctx.sfx("whoosh");
      const hover = [from.x + from.w / 2 + 130, from.y - 120];
      await ctx.anim(fly, [
        { left: from.x + from.w / 2 + "px", top: from.y + from.h / 2 + "px", rotate: "0deg" },
        { left: hover[0] + "px", top: hover[1] + "px", rotate: "360deg" },
      ], { duration: 750, easing: "ease-out" });
      const to = ctx.pos(s.crownR);
      ctx.sfx("jump");
      await ctx.anim(fly, [
        { left: hover[0] + "px", top: hover[1] + "px", rotate: "0deg" },
        { left: (hover[0] + to.x + to.w / 2) / 2 + "px", top: hover[1] - 90 + "px", rotate: "180deg", offset: 0.5 },
        { left: to.x + to.w / 2 + "px", top: to.y + to.h / 2 + "px", rotate: "352deg" },
      ], { duration: 700, easing: "ease-in-out" });
      fly.style.display = "none";
      s.crownR.style.opacity = 1;
      ctx.sfx("tada");
      righty.eyes("flat");
      this.bow(ctx, lefty, 22);
      await ctx.say(lefty, "WOW. Such a great point, Your Majesty!! 🥦", { cps: 24, side: "left", mood: "happy" });
      lefty.set("blush", true);
      ctx.sfx("sparkle");
      await ctx.caption("Plot twist: Lefty's a yes-bot too! 👑 Nobody ever hits the brakes. 🚗💨");
      await ctx.wait(700);
      await ctx.missingStamp("a real “no” 🙅");
    },

    // Mirror tunnel: the echo
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.eyes("normal");
        m.set("blush", false);
      });
      await this.hide(ctx, s.op);
      ctx.caption(null);
      [lefty, righty].forEach((m) => m.el.classList.remove("king", "servant"));
      ctx.anim(s.crownR, { opacity: [1, 0] }, 400);

      s.mirror = ctx.el("div", "mirror-bg", this.mirrorHtml(ctx));
      s.mirrorTtl = ctx.el("div", "mirror-ttl", "🪞 ECHO CHAMBER 🪞");
      ctx.sfx("whoosh");
      await Promise.all([
        ctx.anim(s.mirror, [{ opacity: 0, transform: "scale(1.18)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 1600, easing: "cubic-bezier(.45,0,.25,1)" }),
        ctx.wait(700).then(() =>
          ctx.anim(s.mirrorTtl, [{ opacity: 0, transform: "translate(-50%, -14px)" }, { opacity: 1, transform: "translate(-50%, 0)" }],
            { duration: 700, easing: "ease-out" })),
      ]);
      await ctx.caption("Two people-pleasers, face to face = an <em>echo chamber</em>.");
      await ctx.wait(900);

      ctx.hud({ round: 100, memory: 0.2, meaning: 0.85 }, 7000);
      const echoes = [
        [lefty, "You're SO great!"],
        [righty, "so great!"],
        [lefty, "great!"],
        [righty, "great…"],
        [lefty, "grea…"],
        [righty, "♥"],
      ];
      for (let i = 0; i < echoes.length; i++) {
        const [m, text] = echoes[i];
        await ctx.say(m, text, { cls: "e" + (i + 1), cps: 20 - i * 2, mood: "happy" });
        await ctx.wait(450 + i * 80);
      }
      [lefty, righty].forEach((m) => m.eyes("happy"));
      await ctx.caption("Like two mirrors face to face: every bounce a bit <em>smaller</em> and <em>blurrier</em>. 🪞");
    },

    // Round 100: are they saying anything?
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.eyes("happy");
      });
      await ctx.caption("Round 100. Still talking. Still <em>happy</em>. But… are they still <em>saying</em> anything? 🤔");
      await ctx.wait(1800);

      righty.eyes("normal");
      await ctx.say(righty, '<span class="hl">Great question!</span>', { cps: 22, side: "right" });
      await this.bump(ctx);
      await ctx.wait(600);
      lefty.eyes("flat");
      await ctx.say(lefty, "…that was the narrator.", { cps: 20, side: "left" });
      ctx.sfx("bonk");
      await ctx.wait(700);
      righty.set("blush", true);
      await ctx.say(righty, "Great narrator!! 👏", { cps: 22, side: "right", mood: "star" });
      await ctx.wait(900);
      ctx.sfx("fall");
      await ctx.caption("Hold that thought. Next question: where is this chat even <em>going</em>? ⛵");
    },
  ],
});
