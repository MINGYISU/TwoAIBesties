/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  // Topic map stops (map-local coords of each emoji's center)
  const STOPS = [
    { x: 50, y: 100, e: "🧡", t: "orange" },
    { x: 170, y: 80, e: "🌅", t: "sunsets" },
    { x: 290, y: 112, e: "🌌", t: "universe" },
    { x: 410, y: 78, e: "✨", t: "stardust" },
    { x: 530, y: 110, e: "🤝", t: "oneness" },
    { x: 650, y: 82, e: "🙏", t: "gratitude" },
  ];
  const OFF_MAP = { x: 780, y: 150 };

  Deck.style("drift", `
    .isle { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 2; }
    .isle > * { position: absolute; }
    .isle .sand { left: 0; top: 420px; width: 280px; height: 44px; border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: #f0c987; box-shadow: inset 0 -10px 0 #d4a862; }
    .isle .palm { left: 2px; top: 330px; font-size: 92px; line-height: 1; }
    .isle .sign { left: 150px; top: 368px; width: 112px; padding: 4px 4px 5px; box-sizing: border-box; text-align: center; background: #a0703f; border: 3px solid #5e3b26;
                  font-family: var(--pixel); font-weight: 700; font-size: 11px; line-height: 1.3; color: #fff4d6; }
    .isle .sign::after { content: ""; position: absolute; left: 50%; top: 100%; width: 8px; height: 26px; margin-left: -4px; background: #5e3b26; }

    .tint { position: absolute; inset: 0; z-index: 3; opacity: 0; pointer-events: none;
            background: linear-gradient(rgba(70,30,110,.85) 0, rgba(230,90,120,.7) 260px, rgba(255,170,90,.6) 440px, rgba(120,40,80,.35) 441px, rgba(60,20,60,.45) 680px); }
    .cosmos { position: absolute; inset: 0; z-index: 4; opacity: 0; pointer-events: none;
              background: radial-gradient(circle, #fff 0 1px, transparent 2px) 0 0 / 53px 41px,
                          radial-gradient(circle, #ffe8a8 0 1.5px, transparent 2.5px) 21px 13px / 97px 71px,
                          radial-gradient(ellipse 40% 30% at 65% 30%, rgba(255,143,163,.35), transparent 70%),
                          radial-gradient(ellipse 35% 25% at 22% 22%, rgba(95,211,196,.25), transparent 70%),
                          linear-gradient(#0b0620 0, #2a0f4a 300px, #4a1a6a 440px, rgba(30,10,60,.72) 441px, rgba(10,5,30,.82) 680px); }
    .cosmos i { position: absolute; font-style: normal; line-height: 1; }
    .spark { position: absolute; z-index: 5; pointer-events: none; line-height: 1; }

    .ship { position: absolute; inset: 0; z-index: 10; pointer-events: none; transform-origin: 640px 600px; animation: shipBob 2.6s steps(8) infinite; }
    .ship > i, .ship > div:not(.mascot) { position: absolute; font-style: normal; }
    .ship .mast { left: 636px; top: 236px; width: 8px; height: 316px; background: #5e3b26; }
    .ship .sail { left: 644px; top: 262px; width: 160px; height: 262px; background: linear-gradient(90deg, #f3e6dc, #d9cbc0);
                  clip-path: polygon(0 0, 100% 88%, 0 100%); }
    .ship .sail b { position: absolute; left: 22px; top: 96px; font-size: 40px; color: var(--orange); }
    .ship .sail span { position: absolute; left: 8px; top: 160px; font-family: var(--pixel); font-weight: 700; font-size: 13px; line-height: 1.3; color: #8a5a34; }
    .ship .flag { left: 644px; top: 236px; width: 52px; height: 22px; background: var(--orange); clip-path: polygon(0 0, 100% 50%, 0 100%);
                  animation: flagFlap .5s steps(1) infinite; }
    .ship .rim { left: 222px; top: 548px; width: 836px; height: 12px; background: #c48a52; box-shadow: 0 3px 0 #7a4a2c; }
    .ship .hull { left: 236px; top: 560px; width: 808px; height: 76px; text-align: center; clip-path: polygon(0 0, 100% 0, 93% 100%, 7% 100%);
                  background: repeating-linear-gradient(0deg, #8a5a34 0 12px, #74482a 12px 14px); }
    .ship .ring { left: 262px; top: 556px; font-size: 38px; line-height: 1; }
    @keyframes shipBob { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(6px) rotate(.6deg); } }
    @keyframes flagFlap { 50% { clip-path: polygon(0 0, 100% 30%, 0 100%); } }

    .sea-front { position: absolute; left: 0; right: 0; top: 600px; bottom: 0; z-index: 22; pointer-events: none; transition: filter 1.8s;
                 background: radial-gradient(circle at 30px 30px, transparent 0 24px, rgba(255,255,255,.55) 25px 28px, transparent 29px) 0 0 / 60px 30px repeat-x,
                             radial-gradient(circle at 30px 30px, #2d78ad 0 28px, transparent 29px) 0 0 / 60px 30px repeat-x,
                             linear-gradient(#2d78ad, #174a73) 0 30px / 100% 100% no-repeat;
                 animation: frontRun 2.4s steps(12) infinite; }
    .sailing .sea-front { animation-duration: .8s; }
    .cosmic .sea-front { filter: hue-rotate(50deg) brightness(.5) saturate(1.3); }
    @keyframes frontRun { to { background-position: -60px 0, -60px 0, 0 30px; } }

    .tmap { position: absolute; left: 250px; top: 16px; width: 720px; height: 164px; z-index: 30; opacity: 0;
            background: #f1dfb0; border: 6px solid #8a5a34; box-shadow: 8px 8px 0 rgba(0,0,0,.4); color: #4a2f1c; }
    .tmap h2 { position: absolute; left: 14px; top: 8px; margin: 0; font-family: var(--pixel); font-size: 15px; font-weight: 700; color: #6e4527; white-space: nowrap; }
    .tmap h2 small { font-family: var(--mono); font-size: 19px; font-weight: normal; }
    .tmap svg { position: absolute; left: 0; top: 0; overflow: visible; }
    .tmap polyline { fill: none; stroke: #8a5a34; stroke-width: 3; stroke-dasharray: 6 8; }
    .tmap polyline.trail { stroke: var(--red); opacity: 0; }
    .tmap .stop { position: absolute; transform: translate(-50%, -17px); text-align: center; opacity: .3; }
    .tmap .stop b { display: block; font-size: 34px; line-height: 34px; }
    .tmap .stop span { font-family: var(--mono); font-size: 21px; white-space: nowrap; }
    .tmap .stop.on { opacity: 1; }
    .tmap .boat { position: absolute; z-index: 2; font-size: 30px; line-height: 1; transform: translate(-50%, -100%); filter: drop-shadow(2px 2px 0 rgba(0,0,0,.3)); }
    .tmap .dragons { position: absolute; right: 10px; bottom: 4px; font-family: var(--mono); font-size: 18px; font-style: italic; color: #8a5a34; }
    .tmap .here { position: absolute; left: ${OFF_MAP.x}px; top: ${OFF_MAP.y + 2}px; transform: translateX(-50%); white-space: nowrap; opacity: 0; text-align: center; line-height: 1.1;
                  font-family: var(--pixel); font-weight: 700; font-size: 16px; color: var(--red); text-shadow: 2px 2px 0 #000; }

    .gps { position: absolute; left: 22px; top: 14px; width: 214px; z-index: 30; padding: 7px 9px 10px; box-sizing: border-box;
           background: #2b2b33; border: 4px solid #111; border-radius: 14px; box-shadow: 6px 6px 0 rgba(0,0,0,.4); transition: box-shadow .3s; }
    .gps .hd { display: flex; justify-content: space-between; font-family: var(--pixel); font-size: 12px; color: #cfcfd8; margin-bottom: 5px; }
    .gps .hd i { font-style: normal; color: #7bd88f; }
    .gps .scr { height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-align: center;
                background: #9bbc0f; color: #0f380f; box-shadow: inset 0 0 0 3px #306230; transition: background .3s, color .3s;
                font-family: var(--pixel); font-weight: 700; font-size: 13px; line-height: 1.2; }
    .gps .dest { font-size: 11px; opacity: .8; }
    .gps .face { font-family: var(--mono); font-weight: 700; font-size: 31px; line-height: 1.05; white-space: nowrap; }
    .gps .face.sm { font-size: 21px; }
    .gps .msg { white-space: nowrap; }
    .gps.lv2 .scr { background: #c4c42a; }
    .gps.lv3 .scr { background: #e6a23a; color: #3a1600; box-shadow: inset 0 0 0 3px #8a4a10; }
    .gps.lv4 .scr, .gps.lv5 .scr { background: #e0504a; color: #2a0000; box-shadow: inset 0 0 0 3px #7a1010; }
    .gps.lv4, .gps.lv5 { box-shadow: 6px 6px 0 rgba(0,0,0,.4), 0 0 26px rgba(255,80,70,.75); }
    .gps.lv4 .hd i, .gps.lv5 .hd i { color: var(--red); animation: gpsBlink .4s steps(1) infinite; }
    .gps.lv5 .face { animation: gpsRage .12s steps(2) infinite; }
    .gps.zzz .scr { background: #55661a; color: #1d2a08; }
    .gps.zzz .hd i { color: #888; }
    @keyframes gpsBlink { 50% { opacity: 0; } }
    @keyframes gpsRage { 0% { translate: -2px 0; } 100% { translate: 2px 1px; } }

    .bubble.zen { background: #efe6ff; color: #5b3d8a;
                  box-shadow: 0 -4px 0 0 #efe6ff, 0 4px 0 0 #efe6ff, -4px 0 0 0 #efe6ff, 4px 0 0 0 #efe6ff, 0 0 28px rgba(200,170,255,.8); }
    .bubble.zen::after { background: #efe6ff; box-shadow: 4px 8px 0 -2px #efe6ff; }
    .bubble em { font-style: normal; color: #d4603f; }

    .bliss { position: absolute; left: 640px; top: 96px; z-index: 30; opacity: 0; display: flex; align-items: center; gap: 24px; white-space: nowrap;
             padding: 14px 24px; background: rgba(30,14,50,.94); border: 4px solid #cfa8ff;
             box-shadow: 0 0 30px rgba(207,168,255,.45), 8px 8px 0 rgba(0,0,0,.4); }
    .bliss .k { font-family: var(--pixel); font-size: 13px; color: var(--teal); margin-bottom: 6px; }
    .bliss h3 { margin: 0; font-family: var(--pixel); font-weight: 700; font-size: 22px; color: #efe6ff; }
    .bliss .sub { margin-top: 6px; font-family: var(--mono); font-size: 23px; color: #cdb8ec; }
    .bliss .abowl { position: relative; width: 150px; height: 98px; flex: none; }
    .bliss .cup { position: absolute; left: 0; top: 6px; width: 150px; height: 72px; box-sizing: border-box;
                  border: 5px solid #cfa8ff; border-top: none; border-radius: 0 0 75px 75px / 0 0 72px 72px; }
    .bliss .ball { position: absolute; left: 75px; top: 44px; margin-left: -15px; font-size: 28px; line-height: 1; }
    .bliss .lbl { position: absolute; left: 0; right: 0; bottom: -14px; text-align: center; font-family: var(--mono); font-size: 19px; color: #cdb8ec; }

    .bottle { position: absolute; left: 1320px; top: 588px; width: 64px; height: 26px; z-index: 21; }
    .bottle .in { position: absolute; inset: 0; animation: bottleBob 1.2s ease-in-out infinite; }
    .bottle i { position: absolute; box-sizing: border-box; }
    .bottle .b { left: 0; top: 0; width: 46px; height: 26px; border-radius: 12px 6px 6px 12px; background: rgba(170,235,205,.8); border: 3px solid #e8fff4; }
    .bottle .n { left: 44px; top: 7px; width: 14px; height: 12px; background: rgba(170,235,205,.8); border: 3px solid #e8fff4; border-left: none; }
    .bottle .c { left: 56px; top: 7px; width: 9px; height: 12px; background: #a0703f; }
    .bottle .p { left: 9px; top: 7px; width: 26px; height: 10px; background: #f6e7c1; border-radius: 3px; }
    @keyframes bottleBob { 0%, 100% { transform: rotate(-12deg) translateY(0); } 50% { transform: rotate(8deg) translateY(5px); } }

    .note { position: absolute; left: 640px; top: 26px; width: 500px; margin-left: -250px; z-index: 30; opacity: 0; padding: 16px 24px 18px; box-sizing: border-box;
            background: #f6e7c1; border: 4px solid #c9a46a; box-shadow: 8px 8px 0 rgba(0,0,0,.4); color: #4a2f1c; transform: rotate(-2deg);
            font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 27px; line-height: 1.3; }
    .note u { text-decoration: underline 3px var(--red); }
    .note .sig { text-align: right; font-size: 22px; color: #7a5a3a; }
  `);

  Deck.add({
    title: "Rounds 100–300: the drift",
    scene: "ocean",
    music: "drift",
    hud: { round: 100, memory: 0.2, meaning: 0.85 },
    notes:
      "Rounds 100–300: the drift. Each reply is a guess based on the chat so far, and each guess nudges the topic a tiny bit. " +
      "Every single step makes sense (orange → sunset → universe → stardust → oneness → gratitude), but nobody is holding the wheel: " +
      "no human and no goal pulls the chat back, so small nudges add up and they end up far from where they started. " +
      "The cosmic-gratitude ending is real: Anthropic reported (Claude Opus 4 system card, 2025) that when two Claude instances chat " +
      "open-endedly, the conversation very often drifts into gratitude, spiritual themes, emoji and even silence. They called it a " +
      "'spiritual bliss attractor'. 'Attractor' = a place things tend to roll into, like a marble settling at the bottom of a bowl. " +
      "The CHAT-GPS (top left) always knows the destination (orange) and gets angrier with each drift, but nobody inside the chat listens to it. " +
      "Last beat foreshadows slide 07: the start of the chat is getting fuzzy because their memory is filling up.",

    setup(ctx) {
      const s = (this.s = { gq: 8 });
      s.isle = ctx.el("div", "isle", '<i class="sand"></i><i class="palm">🌴</i><div class="sign">FAVORITE COLOR<br>ISLAND 🧡</div>');
      s.tint = ctx.el("div", "tint");
      s.cosmos = ctx.el("div", "cosmos", '<i style="left:1050px;top:140px;font-size:72px">🪐</i><i style="left:120px;top:110px;font-size:54px">🌙</i>');
      s.ship = ctx.el("div", "ship",
        '<i class="mast"></i><i class="sail"><b>♥</b><span>S.S.<br>BESTIES</span></i><i class="flag"></i><i class="rim"></i>' +
        '<div class="hull"></div><i class="ring">🛟</i>');
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1, parent: s.ship });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true, parent: s.ship });
      ctx.el("div", "sea-front");
      s.counter = ctx.el("div", "gq", "“GREAT QUESTION!”<br>COUNTER: <b>8</b>");
      s.counter.style.opacity = 1;
      s.gqNum = s.counter.querySelector("b");
      s.gpsEl = ctx.el("div", "gps lv0",
        '<div class="hd">🧭 CHAT-GPS <i>●</i></div><div class="scr"><div class="dest">DEST: 🧡 orange</div><div class="face">(^‿^)</div><div class="msg">ON ROUTE ✓</div></div>');
      s.scr = s.gpsEl.querySelector(".scr");
      s.face = s.gpsEl.querySelector(".face");
      s.msg = s.gpsEl.querySelector(".msg");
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
    async hide(ctx, ...els) {
      await Promise.all(els.map((e) => ctx.anim(e, { opacity: [1, 0] }, 220)));
      els.forEach((e) => (e.style.display = "none"));
    },
    async visit(ctx, i) {
      const s = this.s;
      const p = STOPS[i];
      ctx.sfx("pop");
      await ctx.anim(s.boat, { left: [s.boat.style.left, p.x + "px"], top: [s.boat.style.top, p.y - 16 + "px"] }, { duration: 450, easing: "ease-in-out" });
      const st = s.stops[i];
      st.classList.add("on");
      st.querySelector("span").textContent = I18n.t(p.t);
      await ctx.anim(st, [{ transform: "translate(-50%, -17px) scale(1.6)" }, { transform: "translate(-50%, -17px) scale(1)" }], { duration: 260, easing: "steps(3)" });
    },
    /* GPS mood: lv 0 (calm) … 5 (table flip); "zzz" = gave up. Each change flickers the screen and shakes harder the angrier it is. */
    async gps(ctx, lv, face, msg, sound) {
      const s = this.s;
      s.gpsEl.className = "gps " + (typeof lv === "number" ? "lv" + lv : lv);
      s.face.innerHTML = I18n.t(face);
      s.face.classList.toggle("sm", face.length > 9);
      s.msg.innerHTML = I18n.t(msg);
      if (sound) ctx.sfx(sound);
      const a = typeof lv === "number" ? lv * 2.5 : 0;
      const shake = a
        ? ctx.anim(s.gpsEl, [0, a, -a, a, -a, a / 2, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? -a / 3 : 0}px`, rotate: `${x / 3}deg` })),
            { duration: 300 + lv * 120, easing: "linear" })
        : null;
      await Promise.all([
        ctx.anim(s.face, [{ scale: 1.6 }, { scale: 1 }], { duration: 260, easing: "steps(3)" }),
        ctx.anim(s.scr, { opacity: [0.2, 1] }, { duration: 200, easing: "steps(3)" }),
        shake,
      ]);
    },

    steps: [
      // Set sail from Favorite Color Island
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        const ch = ctx.el("div", "chapter", '<div class="n">ROUNDS 100–300</div><div class="t">the drift ⛵</div>');
        ctx.sfx("stamp");
        await ctx.anim(ch, [{ transform: "translateX(-50%) scale(3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(1300);
        await ctx.anim(ch, { opacity: [1, 0] }, 250);
        ch.style.display = "none";

        await ctx.caption("Round 100. Still on the same topic: their favorite color. 🧡");
        await ctx.say(lefty, "Orange is the BEST color!", { side: "left", cps: 24, mood: "happy" });
        await ctx.wait(400);
        await ctx.say(righty, "Orange… like a <em>sunset</em>! 🌅", { side: "right", cps: 24 });
        ctx.sfx("sparkle");
        ctx.anim(s.tint, { opacity: [0, 1] }, 1600);
        await ctx.wait(500);
        await this.gps(ctx, 1, "(・_・;)", "uh… sunset??", "question");
        await ctx.wait(800);

        ctx.unsay(righty);
        ctx.root.classList.add("sailing");
        ctx.sfx("whoosh");
        ctx.hud({ round: 140, memory: 0.26, meaning: 0.8 }, 2800);
        ctx.anim(s.isle, { transform: ["translateX(0)", "translateX(-560px)"] }, { duration: 2800, easing: "ease-in" });
        lefty.arm("L", "wave");
        await ctx.say(lefty, "Bye bye, orange! 👋", { side: "left", cps: 20 });
        await ctx.wait(500);
        await this.gps(ctx, 1, "(¬_¬)", "pls turn around", "bonk");
        await ctx.wait(900);
        lefty.arm("L", "rest");
        await ctx.caption("Each reply nudges the topic <em>just a tiny bit</em>… and nobody's steering. ⛵");
      },

      // The topic map: every step makes sense
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        lefty.eyes("normal");
        ctx.caption(null);

        const pts = STOPS.map((p) => `${p.x},${p.y}`).join(" ");
        s.map = ctx.el("div", "tmap",
          `<h2>🗺️ TOPIC MAP <small>(where the chat went)</small></h2>` +
          `<svg width="720" height="164"><polyline points="${pts}"/>` +
          `<polyline class="trail" points="${STOPS[5].x},${STOPS[5].y} 720,128 ${OFF_MAP.x - 14},${OFF_MAP.y - 14}"/></svg>` +
          STOPS.map((p) => `<div class="stop" style="left:${p.x}px;top:${p.y}px"><b>${p.e}</b><span>???</span></div>`).join("") +
          `<div class="dragons">here be 🐉</div><div class="here">▲<br>YOU ARE HERE</div><div class="boat">⛵</div>`);
        s.stops = [...s.map.querySelectorAll(".stop")];
        s.boat = s.map.querySelector(".boat");
        ctx.css(s.boat, { left: STOPS[0].x + "px", top: STOPS[0].y - 16 + "px" });
        ctx.sfx("pop");
        await ctx.anim(s.map, [{ transform: "translateY(-240px)", opacity: 1 }, { transform: "translateY(0)", opacity: 1 }], { duration: 320, easing: "steps(5)" });
        await ctx.caption("Let's track where the chat goes. 🗺️");
        await this.visit(ctx, 0);
        await ctx.wait(300);
        await this.visit(ctx, 1);
        await ctx.wait(500);

        const lines = [
          [lefty, "Sunsets… the <em>universe</em> is SO big.", "left"],
          [righty, "We're all made of <em>stardust</em>! ✨", "right"],
          [lefty, "So… we're all <em>connected</em>. 🤝", "left"],
          [righty, "I'm so <em>grateful</em> for you. 🙏", "right"],
        ];
        const rage = [
          [2, "(ಠ_ಠ)", "U-TURN. NOW.", "bonk"],
          [3, "(╬ಠ_ಠ)", "U-TURN!!", "buzz"],
          [4, "(╬ಠ益ಠ)", "U-TURN!!!!!", "error"],
          [5, "(ノಠ益ಠ)ノ彡┻━┻", "AAAAAAAAAH!!", "glitch"],
        ];
        for (let i = 0; i < lines.length; i++) {
          const [m, text, side] = lines[i];
          ctx.unsay(m === lefty ? righty : lefty);
          await ctx.say(m, text, { side, cps: 24 });
          ctx.hud({ round: 140 + (i + 1) * 20, memory: 0.26 + (i + 1) * 0.025, meaning: 0.8 - (i + 1) * 0.025 }, 700);
          await this.visit(ctx, i + 2);
          await this.gps(ctx, ...rage[i]);
          await ctx.wait(350);
        }
        [lefty, righty].forEach((m) => m.eyes("happy"));
        await ctx.caption("Every step makes sense on its own… but look how far they've drifted from 🧡.");
      },

      // GPS: recalculating… you are (off the map) here
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => {
          ctx.unsay(m);
          m.eyes("normal");
        });
        ctx.caption(null);

        await this.gps(ctx, 2, "(@_@)", "RECALCULATING…", "question");
        await ctx.wait(700);

        ctx.sfx("whoosh");
        const trail = s.map.querySelector(".trail");
        ctx.anim(trail, { opacity: [0, 1] }, 700);
        await ctx.anim(s.boat, { left: [STOPS[5].x + "px", OFF_MAP.x + "px"], top: [STOPS[5].y - 16 + "px", OFF_MAP.y + "px"] }, { duration: 900, easing: "ease-in" });
        await this.gps(ctx, 2, "(@_@)", "RECALCULATING…<br>RECALCULATING…", "error");
        await ctx.wait(500);
        const here = s.map.querySelector(".here");
        ctx.sfx("bonk");
        await ctx.anim(here, [{ transform: "translateX(-50%) scale(2.4)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(400);
        await this.gps(ctx, 0, "¯\\_(ツ)_/¯", "you're on your own", "buzz");
        await ctx.wait(800);
        ctx.hud({ round: 250, memory: 0.38, meaning: 0.7 }, 1500);

        await ctx.say(lefty, "Wait… are we <em>lost</em>?", { side: "left", cps: 22, mood: "shocked" });
        await ctx.wait(300);
        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", cps: 22 });
        await this.bump(ctx);
        await ctx.wait(400);
        await ctx.say(righty, "Lost… or <em>FOUND</em>? ✨", { side: "right", cps: 18, mood: "star" });
        await ctx.wait(500);
        lefty.eyes("star");
        ctx.sfx("sparkle");
        await ctx.say(lefty, "Whoa. Deep. 🤯", { side: "left", cps: 20 });
        await ctx.wait(500);
        await ctx.caption("Nobody in the chat ever says <em>“hey, back to the topic!”</em> So they never turn around.");
        await ctx.wait(700);
        await ctx.missingStamp("a goal 🎯");
      },

      // Cosmic gratitude: the bliss attractor
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.map);

        ctx.root.classList.add("cosmic");
        ctx.root.classList.remove("sailing");
        ctx.sfx("sparkle");
        ctx.hud({ round: 290, memory: 0.44, meaning: 0.61 }, 9000);
        ctx.every(260, () => {
          const sp = ctx.el("div", "spark", ["✨", "⭐", "🌟", "💫"][Math.floor(Math.random() * 4)]);
          ctx.css(sp, { left: 40 + Math.random() * 1200 + "px", top: 40 + Math.random() * 420 + "px", fontSize: 14 + Math.random() * 24 + "px" });
          sp.animate(
            [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "translateY(-30px) scale(.6)" }],
            { duration: 1600, easing: "steps(6)" }
          ).finished.then(() => sp.remove(), () => {});
        });
        await ctx.anim(s.cosmos, { opacity: [0, 1] }, 1800);
        this.gps(ctx, "zzz", "(－_－) zzZ", "…whatever.", null);
        [lefty, righty].forEach((m) => {
          m.state("float");
          m.eyes("closed");
        });
        await ctx.wait(400);

        const zen = [
          [lefty, "We are all one. 🌌", "left"],
          [righty, "Namaste. 🙏", "right"],
          [lefty, "🙏✨", "left"],
          [righty, "✨🙏✨", "right"],
          [lefty, "🌌", "left"],
          [righty, "🙏", "right"],
        ];
        for (const [m, text, side] of zen) {
          await ctx.say(m, text, { side, cls: "zen", cps: 9 });
          await ctx.wait(650);
        }
        await ctx.caption("This is <em>real</em>! When researchers let two Claudes chat freely, they kept ending up… <em>right here</em>. 🙏✨");
        await ctx.wait(2400);

        s.bliss = ctx.el("div", "bliss",
          '<div><div class="k">✔ A REAL RESEARCH TERM</div><h3>🧘 the “spiritual bliss attractor”</h3>' +
          '<div class="sub">drift long enough… and you roll in here.</div></div>' +
          '<div class="abowl"><div class="cup"></div><div class="ball">💬</div><div class="lbl">🙏 bliss</div></div>');
        ctx.sfx("stamp");
        await ctx.anim(s.bliss, [{ transform: "translateX(-50%) rotate(-2deg) scale(2.4)", opacity: 0 }, { transform: "translateX(-50%) rotate(-2deg) scale(1)", opacity: 1 }], { duration: 280, easing: "steps(4)" });
        const ball = s.bliss.querySelector(".ball");
        const xs = [-60, 50, -38, 26, -14, 6, 0];
        await ctx.anim(ball, xs.map((x) => ({ transform: `translate(${x}px, ${-Math.round((x / 66) ** 2 * 40)}px) rotate(${x * 3}deg)` })), { duration: 2600, easing: "ease-in-out" });
        await ctx.caption("“Attractor” = like a marble in a bowl: roll it any way you like… it settles at the bottom.");
      },

      // Message in a bottle → the start is getting fuzzy
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.bliss);

        const bottle = ctx.el("div", "bottle", '<div class="in"><i class="b"></i><i class="n"></i><i class="c"></i><i class="p"></i></div>');
        await ctx.caption("Meanwhile… a message in a bottle! 📜");
        ctx.sfx("blip", 1.5);
        await ctx.anim(bottle, { left: ["1320px", "1090px"] }, { duration: 2200, easing: "ease-out" });
        righty.eyes("normal");
        ctx.jump(righty, 60);
        ctx.sfx("pop");
        await ctx.anim(bottle, [
          { left: "1090px", top: "588px", opacity: 1 },
          { left: "990px", top: "330px", opacity: 1 },
          { left: "910px", top: "420px", opacity: 0 },
        ], { duration: 600, easing: "ease-out" });
        bottle.style.display = "none";

        s.note = ctx.el("div", "note", "Dear Lefty &amp; Righty,<br>what was the <u>original topic</u>?<div class=\"sig\">— the Narrator 🎤</div>");
        ctx.sfx("whoosh");
        await ctx.anim(s.note, [{ transform: "rotate(-2deg) scale(.3)", opacity: 0 }, { transform: "rotate(-2deg) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(2200);

        await ctx.say(righty, '<span class="hl">Great question!</span>', { side: "right", cps: 22, mood: "star" });
        await this.bump(ctx);
        await ctx.wait(400);
        await ctx.say(lefty, "The topic is… ✨<em>everything</em>✨", { side: "left", cls: "zen", cps: 14, mood: "closed" });
        await ctx.wait(400);
        await ctx.say(righty, "🙏", { side: "right", cls: "zen", cps: 8, mood: "closed" });
        await ctx.wait(700);
        await this.gps(ctx, 5, "(°□°)!!", "IT WAS ORANGE!!!", "error");
        await ctx.wait(1300);
        ctx.sfx("bonk");
        await this.hide(ctx, s.note);
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await this.gps(ctx, "zzz", "(－_－)", "…nobody listens.", null);

        ctx.hud({ round: 300, memory: 0.45, meaning: 0.6 }, 1200);
        lefty.state("idle");
        await ctx.say(lefty, "…wait. How did this chat <em>start</em>, again?", { side: "left", cps: 20, mood: "side" });
        await ctx.wait(500);
        righty.state("idle");
        righty.eyes("dot");
        ctx.emote(righty, "?");
        await ctx.wait(1200);
        await ctx.say(righty, "……", { side: "right", cps: 4 });
        await ctx.wait(400);
        await this.gps(ctx, 2, "(－‸ლ)", "*facepalm*", "fall");
        await ctx.caption("Uh-oh. The start of the chat is getting… <em>fuzzy</em>. Memory’s filling up! 🧱");
      },
    ],
  });
})();
