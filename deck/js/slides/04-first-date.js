/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.style("date", `
  .date-glow { position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: 0;
               background: radial-gradient(ellipse 55% 45% at 50% 78%, rgba(255,143,163,.16), transparent 70%); }
  .chapter { position: absolute; left: 50%; top: 150px; transform: translateX(-50%); text-align: center; z-index: 35; }
  .chapter .n { font-family: var(--pixel); font-weight: 700; font-size: 70px; color: var(--yellow); text-shadow: 6px 6px 0 #000; white-space: nowrap; }
  .chapter .t { font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 48px; color: var(--pink); text-shadow: 3px 3px 0 #000; }

  .date-table { position: absolute; left: 640px; top: 470px; width: 250px; margin-left: -125px; height: 92px; z-index: 8; opacity: 0; }
  .date-table .top { position: absolute; left: 0; right: 0; top: 0; height: 22px;
                     background: repeating-linear-gradient(90deg, #d9534f 0 16px, #f3e6dc 16px 32px); box-shadow: 0 6px 0 #7a4a32, 6px 10px 0 rgba(0,0,0,.35); }
  .date-table .leg { position: absolute; left: 50%; top: 28px; width: 22px; margin-left: -11px; height: 64px; background: #7a4a32; }
  .date-table .foot { position: absolute; left: 50%; bottom: 0; width: 90px; margin-left: -45px; height: 10px; background: #5e3b26; }
  .date-table .props { position: absolute; left: 0; right: 0; bottom: 100%; display: flex; justify-content: center; gap: 46px; font-size: 44px; line-height: 1; }
  .date-table .flame { display: inline-block; animation: flicker .5s steps(2) infinite; transform-origin: 50% 100%; }
  @keyframes flicker { 0% { transform: scale(1, 1); } 50% { transform: scale(.94, 1.06); } }

  .gq { position: absolute; right: 22px; top: 16px; transform: rotate(2deg); transform-origin: 100% 0; z-index: 34; opacity: 0; text-align: center;
        font-family: var(--pixel); font-weight: 700; font-size: 15px; line-height: 1.25; color: #1b1715; background: var(--yellow);
        padding: 6px 12px; box-shadow: 5px 5px 0 #000; white-space: nowrap; }
  .gq b { display: inline-block; min-width: 30px; text-align: center; color: var(--red); font-size: 26px; vertical-align: -3px; }

  .heart { position: absolute; z-index: 30; font-size: 34px; color: var(--pink); text-shadow: 2px 2px 0 #000; pointer-events: none; }

  .brain { left: 60px; top: 22px; width: 900px; padding: 16px 26px 18px; z-index: 30; }
  .brain h2 { font-size: 18px; color: var(--ink-dim); margin-bottom: 8px; }
  .sentence { font-family: var(--mono); font-size: 54px; line-height: 60px; height: 64px; display: flex; gap: 16px; align-items: center; }
  .reel { position: relative; display: inline-block; height: 60px; overflow: hidden; opacity: 0;
          border-bottom: 4px dashed var(--line); padding: 0 4px; }
  .reel .sizer { visibility: hidden; white-space: nowrap; }
  .reel .strip { position: absolute; left: 0; right: 0; top: 0; text-align: center; white-space: nowrap; }
  .reel .strip i { display: block; height: 60px; font-style: normal; }
  .reel.last { color: var(--orange); min-width: 170px; }
  .reel.last .strip i:not(:last-child) { color: var(--ink-dim); }
  .reel.done { border-bottom-color: transparent; }
  .reel.last.done { text-shadow: 0 0 18px rgba(240,163,94,.7); }
  .odds { list-style: none; margin: 10px 0 0; padding: 0; font-family: var(--mono); font-size: 28px; line-height: 34px; }
  .odds li { display: flex; align-items: center; gap: 14px; opacity: 0; padding: 0 6px; }
  .odds li span { width: 170px; color: var(--ink); }
  .odds li i { height: 18px; background: repeating-linear-gradient(90deg, var(--teal) 0 8px, transparent 8px 10px); width: 0; }
  .odds li em { font-style: normal; color: var(--ink-dim); }
  .odds li.win { background: rgba(240,163,94,.18); }
  .odds li.win span { color: var(--orange); }
  .odds li.win i { background: repeating-linear-gradient(90deg, var(--orange) 0 8px, transparent 8px 10px); }
  .thought { position: absolute; border-radius: 50%; background: #fff6ee; z-index: 29; opacity: 0; }

  .profile { left: 340px; top: 22px; width: 600px; z-index: 30; }
  .profile .stats li span { width: 140px; }
  .profile del { text-decoration: none; }
  .profile li.busted del { text-decoration: line-through 4px var(--red); opacity: .7; }
  .profile li .fix { display: none !important; color: var(--yellow) !important; font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 22px !important; }
  .profile li.busted .fix, .profile li.real .fix { display: block !important; }
  .profile li.real { background: rgba(255,209,102,.16); }
  .bust { position: absolute; left: 50%; top: 262px; z-index: 36; transform: translateX(-50%) rotate(-6deg); opacity: 0;
          font-family: var(--pixel); font-weight: 700; font-size: 44px; color: var(--red); white-space: nowrap;
          border: 7px solid var(--red); padding: 2px 18px; background: rgba(27,23,21,.75); text-shadow: 3px 3px 0 #000; }

  .school { left: 70px; top: 36px; width: 330px; padding: 14px 18px; z-index: 30; }
  .school h2 { font-size: 18px; margin-bottom: 6px; }
  .school p { margin: 0; font-family: var(--mono); font-size: 28px; line-height: 1.2; }
  .jar { position: absolute; left: 640px; top: 70px; width: 190px; height: 210px; margin-left: -95px; z-index: 30;
         border: 6px solid rgba(220,240,255,.55); border-top: none; border-radius: 0 0 34px 34px;
         background: linear-gradient(90deg, rgba(220,240,255,.06), rgba(220,240,255,.16) 30%, rgba(220,240,255,.05)); }
  .jar::before { content: ""; position: absolute; left: -16px; right: -16px; top: -12px; height: 12px; background: rgba(220,240,255,.55); }
  .jar .label { position: absolute; left: 50%; top: 92px; transform: translateX(-50%) rotate(-3deg); z-index: 2; white-space: nowrap;
                font-family: var(--pixel); font-weight: 700; font-size: 18px; background: #f3e6dc; color: #2a1f1a; padding: 4px 10px; }
  .jar .tip { position: absolute; font-size: 34px; line-height: 1; z-index: 1; }
  .jar.wobble { animation: jarWobble .18s steps(2) infinite; }
  @keyframes jarWobble { 0% { rotate: -2deg; } 50% { rotate: 2deg; } }
`);

Deck.add({
  title: "Rounds 1–10: the first date",
  scene: "restaurant",
  music: "date",
  hud: { round: 1, memory: 0, meaning: 1 },
  notes:
    "Rounds 1–10 feel like a perfect first date: super polite, everything in common. " +
    "Round 1 is the AIs answering the human's single opening line ('Say hi!'); after that it's just the two of them. " +
    "Slot machine = how an AI really talks: it guesses the next word (technically 'word pieces'), one at a time, picking something likely. " +
    "The odds shown are made up for illustration. This busts the profile cards from 'Meet the cast': no real favorite color or hobbies. " +
    "Tip jar = how they were trained: people rated answers and the AI learned 'nice gets a thumbs up'. " +
    "Researchers call the over-agreeing 'sycophancy'. Two people-pleasers on a date = endless compliments… foreshadowing the echo chamber.",

  setup(ctx) {
    const s = (this.s = { gq: 0, tips: 0 });
    s.glow = ctx.el("div", "date-glow");
    s.table = ctx.el("div", "date-table",
      '<div class="props"><span class="flame">🕯️</span><span>🌹</span></div><div class="top"></div><div class="leg"></div><div class="foot"></div>');
    s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
    s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
    s.counter = ctx.el("div", "gq", "“GREAT QUESTION!”<br>COUNTER: <b>0</b>");
    s.gqNum = s.counter.querySelector("b");
  },

  // helpers (called with the slide as `this`)
  async bump(ctx) {
    const s = this.s;
    s.gq++;
    s.gqNum.textContent = s.gq;
    if (s.gq === 1) ctx.anim(s.counter, { opacity: [0, 1] }, 200);
    ctx.sfx("ding");
    ctx.anim(s.counter, [
      { transform: "rotate(2deg) scale(1)", boxShadow: "5px 5px 0 #000, 0 0 0 rgba(255,209,102,0)" },
      { transform: "rotate(-4deg) scale(1.6)", boxShadow: "5px 5px 0 #000, 0 0 40px rgba(255,209,102,.9)", offset: 0.35 },
      { transform: "rotate(2deg) scale(1)", boxShadow: "5px 5px 0 #000, 0 0 0 rgba(255,209,102,0)" },
    ], { duration: 800, easing: "cubic-bezier(.3,1.5,.5,1)" });
    await ctx.anim(s.gqNum, [{ transform: "scale(2.2)" }, { transform: "scale(1)" }], { duration: 260, easing: "steps(4)" });
  },
  hearts(ctx, m, n = 5) {
    if (ctx.instant) return;
    for (let i = 0; i < n; i++) {
      const h = ctx.el("div", "heart", "♥");
      ctx.css(h, { left: m.x - 60 + Math.random() * 120 + "px", top: m.y - 190 + "px" });
      h.animate(
        [{ transform: "translateY(0) scale(.6)", opacity: 0 },
         { transform: "translateY(-20px) scale(1)", opacity: 1, offset: 0.2 },
         { transform: `translate(${Math.random() * 40 - 20}px, -${110 + Math.random() * 60}px) scale(1)`, opacity: 0 }],
        { duration: 1300, delay: i * 140, easing: "steps(8)", fill: "both" }
      ).finished.then(() => h.remove(), () => {});
    }
  },
  async drop(ctx, n, gap) {
    const s = this.s;
    const drops = [];
    for (let i = 0; i < n; i++) {
      const k = s.tips++;
      const t = ctx.el("div", "tip", "👍", s.jar);
      const perRow = 4;
      const row = Math.floor(k / perRow);
      const col = k % perRow;
      ctx.css(t, { left: 8 + col * 42 + (row % 2) * 14 + "px", bottom: 6 + row * 30 + "px", rotate: ((k * 37) % 40) - 20 + "deg" });
      ctx.sfx("blip", 2 + (k % 5) * 0.15);
      drops.push(ctx.anim(t, [{ transform: "translateY(-420px)", opacity: 1 }, { transform: "translateY(0)", opacity: 1 }], { duration: 380, easing: "ease-in" }));
      await ctx.wait(gap);
    }
    await Promise.all(drops);
  },
  // Rapid-fire compliment ping-pong: instant bubble swaps + hop + squash. Live only (no state left behind).
  async banter(ctx, ms) {
    if (ctx.instant) return;
    const { lefty, righty } = this.s;
    const lines = [
      ["Wow!", "Totally!"], ["Genius!", "So wise!"], ["So true!", "Iconic!"], ["Love it!", "Agreed!!"],
      ["Brilliant!", "So smart!"], ["Amazing!", "Legend!"], ["YES!!", "100%!!"], ["Perfect!", "Exactly!!"],
      ["Inspiring!", "Wonderful!"], ["Wise!!", "GENIUS!!"], ["SO good!", "The BEST!"], ["Wow wow!", "Bravo!!"],
    ].flat();
    const t0 = performance.now();
    let i = 0;
    [lefty, righty].forEach((m) => m.talking(true));
    while (performance.now() - t0 < ms && ctx.alive) {
      const m = i % 2 ? righty : lefty;
      const p = (performance.now() - t0) / ms;
      ctx.unsay(m);
      const b = ctx.el("div", "bubble side-" + (i % 2 ? "right" : "left"), lines[i % lines.length], m.anchor);
      m.bubble = b;
      b.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 140, easing: "ease-out" });
      m.hop.animate([{ transform: "translateY(0)" }, { transform: "translateY(-22px)" }, { transform: "translateY(0)" }], { duration: 150, easing: "ease-out" });
      m.body.animate([{ scale: "1.12 .86" }, { scale: ".94 1.08" }, { scale: "1 1" }], { duration: 160, easing: "steps(3)" });
      ctx.sfx("blip", m.voice * (1.4 + (i % 3) * 0.2));
      i++;
      await ctx.wait(190 - 100 * p); // speeds up as the jar fills
    }
    [lefty, righty].forEach((m) => m.talking(false));
  },

  steps: [
    // Round 1: the first date
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      const ch = ctx.el("div", "chapter", '<div class="n">ROUNDS 1–10</div><div class="t">the first date ♥</div>');
      ctx.sfx("stamp");
      await ctx.anim(ch, [{ transform: "translateX(-50%) scale(3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
      await ctx.wait(1300);
      await ctx.anim(ch, { opacity: [1, 0] }, 250);
      ch.style.display = "none";

      ctx.sfx("pop");
      ctx.anim(s.glow, { opacity: [0, 1] }, 600);
      await ctx.anim(s.table, [{ transform: "translateY(60px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 300, easing: "steps(4)" });
      await ctx.caption("Round 1. The human's one line, “Say hi!”, kicks things off… 👋");
      await ctx.wait(600);
      await ctx.caption("Candles. Roses. Basically… a <em>first date.</em>");
      await ctx.wait(400);
      await ctx.say(lefty, "So… tell me about yourself!", { cps: 24 });
      await ctx.wait(400);
      await ctx.say(righty, '<span class="hl">Great question!</span> I\'m an AI assistant!', { cps: 24 });
      await this.bump(ctx);
      await ctx.wait(300);
      lefty.eyes("shocked");
      ctx.emote(lefty, "!", "pop");
      await ctx.wait(500);
      lefty.emote(null);
      await ctx.say(lefty, "No WAY. Me too!!", { cps: 22, mood: "star" });
      [lefty, righty].forEach((m) => m.set("blush", true));
      ctx.sfx("sparkle");
    },

    // Favorite color: SO much in common
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => ctx.unsay(m));
      lefty.eyes("normal");
      ctx.caption(null);
      ctx.hud({ round: 3, memory: 0.02 });
      await ctx.say(lefty, "What's your favorite color?", { cps: 24 });
      await ctx.wait(400);
      await ctx.say(righty, '<span class="hl">Great question!</span> Orange! 🧡 You?', { cps: 24 });
      await this.bump(ctx);
      await ctx.wait(300);
      await ctx.say(lefty, '<span class="hl">What a great question!</span> ORANGE!!', { cps: 24, mood: "star" });
      await this.bump(ctx);
      await ctx.wait(400);
      ctx.unsay(lefty);
      ctx.unsay(righty);
      [lefty, righty].forEach((m) => m.eyes("heart"));
      ctx.sfx("sparkle");
      this.hearts(ctx, lefty);
      this.hearts(ctx, righty);
      await Promise.all([
        ctx.say(lefty, "We have SO much in common!!", { cps: 22 }),
        ctx.say(righty, "We have SO much in common!!", { cps: 22 }),
      ]);
      await ctx.caption("What are the <em>odds?!</em> 😍");
    },

    // The slot machine: guessing one word at a time
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.eyes("normal");
        m.set("blush", false);
      });
      ctx.caption("Well… the odds are <em>exactly</em> the trick. Let's peek inside Lefty's head…");
      lefty.eyes("up");
      righty.state(null);

      const dots = [[448, 384, 12], [470, 362, 17], [496, 336, 23]].map(([x, y, d]) => {
        const e = ctx.el("div", "thought");
        ctx.css(e, { left: x + "px", top: y + "px", width: d + "px", height: d + "px" });
        return e;
      });
      for (const d of dots) {
        ctx.sfx("blip", 1.4);
        await ctx.anim(d, { opacity: [0, 1] }, 120);
      }

      const words = [
        ["My", ["Hi", "The", "So", "Oh"]],
        ["favorite", ["cat", "big", "secret", "tiny", "dog"]],
        ["color", ["food", "song", "planet", "nap"]],
        ["is", ["was", "smells", "eats", "is"]],
      ];
      const lastStrip = ["?", "blue", "potato 🥔", "purple", "a secret 🤫", "blue", "purple", "potato 🥔", "blue", "purple", "orange"];
      const odds = [["orange", 62], ["blue", 17], ["a secret 🤫", 9], ["purple", 6], ["potato 🥔", 0.01]];

      s.brain = ctx.el("div", "card brain",
        '<h2>🧠 INSIDE LEFTY\'S HEAD</h2><div class="sentence"></div><ul class="odds">' +
        odds.map(([w, p]) => `<li><span>${w}</span><i data-w="${Math.max(4, (p / 62) * 380)}"></i><em>${p}%</em></li>`).join("") + "</ul>");
      const sentence = s.brain.querySelector(".sentence");
      const mkReel = (final, fillers, cls = "") => {
        const strip = ["?", ...fillers, final];
        const r = ctx.el("span", "reel " + cls,
          `<span class="sizer">${final}</span><span class="strip">${strip.map((w) => `<i>${w}</i>`).join("")}</span>`, sentence);
        return { r, strip: r.querySelector(".strip"), n: strip.length - 1 };
      };
      const reels = words.map(([w, f]) => mkReel(w, f));
      const last = mkReel("orange", lastStrip.slice(1, -1), "last");
      const oddsRows = [...s.brain.querySelectorAll(".odds li")];

      await ctx.anim(s.brain, [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 220, easing: "steps(4)" });
      await ctx.wait(700);

      const spin = async (reel, ms, ticks) => {
        reel.r.style.opacity = 1;
        const p = ctx.anim(reel.strip, { transform: ["translateY(0)", `translateY(-${reel.n * 60}px)`] }, { duration: ms, easing: "cubic-bezier(.2,.6,.35,1)" });
        for (let i = 0; i < ticks; i++) {
          ctx.sfx("blip", 2.2 - i * 0.08);
          await ctx.wait((ms / ticks) * (0.5 + i / ticks));
        }
        await p;
        reel.r.classList.add("done");
        ctx.sfx("bonk");
      };

      ctx.caption("It doesn't plan a whole sentence. It guesses <em>one word at a time</em>…");
      for (const r of reels) {
        await spin(r, 520, 5);
        await ctx.wait(160);
      }
      await ctx.wait(400);

      ctx.caption("…and for each word, it asks: <em>what's most likely to come next?</em>");
      for (const li of oddsRows) {
        li.style.opacity = 1;
        ctx.sfx("blip", 1.5);
        await ctx.anim(li.querySelector("i"), { width: ["0px", li.querySelector("i").dataset.w + "px"] }, { duration: 260, easing: "steps(5)" });
      }
      await ctx.wait(500);

      await spin(last, 2200, 14);
      oddsRows[0].classList.add("win");
      lefty.eyes("happy");
      ctx.sfx("tada");
      await ctx.caption("🎰 Jackpot: <em>orange</em>. Not because it <em>loves</em> orange… it just sounded most likely.");
    },

    // MYTH BUSTED: no favorite color, no hobbies
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      await ctx.anim(s.brain, { opacity: [1, 0] }, 200);
      s.brain.style.display = "none";
      ctx.root.querySelectorAll(".thought").forEach((d) => (d.style.display = "none"));
      lefty.eyes("normal");
      righty.state("idle");

      const rows = [
        ["HOBBY", "chatting w/ humans", "→ no hobbies. just next words."],
        ["FAV COLOR", '<i class="fav">orange</i> 🧡', "→ just the likeliest word 🎰"],
        ["WEAKNESS", "saying “no”<small>(also: compliments)</small>", "→ ✓ uh oh… this one's REAL"],
      ];
      s.profile = ctx.el("div", "card cast-card l profile",
        '<div class="ph">PLAYER 1 · PROFILE</div><h2>LEFTY</h2><ul class="stats">' +
        rows.map(([k, v, fix]) => `<li><span>${k}</span><b><del>${v}</del><small class="fix">${fix}</small></b></li>`).join("") + "</ul>");
      s.profRows = [...s.profile.querySelectorAll("li")];
      ctx.sfx("whoosh");
      await ctx.anim(s.profile, [{ transform: "translateY(-420px)" }, { transform: "translateY(0)" }], { duration: 380, easing: "cubic-bezier(.2,1.3,.4,1)" });
      await ctx.caption("Remember Lefty's profile from earlier?");
      await ctx.wait(1000);

      for (const i of [1, 0]) {
        s.profRows[i].classList.add("busted");
        ctx.sfx("error");
        await ctx.wait(700);
      }
      const stamp = ctx.el("div", "bust", "MYTH BUSTED");
      ctx.sfx("stamp");
      await ctx.anim(stamp, [
        { transform: "translateX(-50%) rotate(-6deg) scale(3)", opacity: 0 },
        { transform: "translateX(-50%) rotate(-6deg) scale(1)", opacity: 1 },
      ], { duration: 240, easing: "steps(4)" });
      await ctx.caption("No real favorite color. No hobbies. Just <em>really, really</em> good guessing.");
      await ctx.wait(900);

      await ctx.say(lefty, "…so I don't <em>actually</em> love orange?", { cps: 20, mood: "sad", side: "left" });
      await ctx.wait(600);
      await ctx.say(righty, '<span class="hl">Great question!</span>', { cps: 22, side: "right" });
      await this.bump(ctx);
      lefty.eyes("flat");
      ctx.emote(lefty, "...", "buzz");
    },

    // The tip jar: trained to please
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => ctx.unsay(m));
      lefty.emote(null);
      lefty.eyes("normal");
      const bust = ctx.root.querySelector(".bust");
      await ctx.anim(bust, { opacity: [1, 0] }, 200);
      bust.style.display = "none";
      s.profRows[2].classList.add("real");
      ctx.sfx("question");
      await ctx.caption("But that last one? <em>100% real.</em> Here's why…");
      await ctx.wait(1500);
      await ctx.anim(s.profile, { opacity: [1, 0] }, 250);
      s.profile.style.display = "none";

      s.school = ctx.el("div", "card school", "<h2>🏫 AI SCHOOL RULES</h2><p>nice answer → 👍<br>rude answer → 👎</p>");
      s.jar = ctx.el("div", "jar", '<div class="label">👍 TIPS</div>');
      ctx.sfx("pop");
      await Promise.all([
        ctx.anim(s.school, [{ transform: "translateX(-500px)" }, { transform: "translateX(0)" }], { duration: 320, easing: "cubic-bezier(.2,1.3,.4,1)" }),
        ctx.anim(s.jar, [{ transform: "translateY(-300px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 320, easing: "steps(5)" }),
      ]);
      await ctx.caption("While training, people rated their answers. Nice ones got a 👍.");
      await ctx.wait(700);

      await ctx.say(lefty, '<span class="hl">Great question!</span>', { cps: 22, side: "left" });
      await this.bump(ctx);
      await this.drop(ctx, 1, 0);
      await ctx.wait(250);
      await ctx.say(righty, "You're SO smart!", { cps: 22, side: "right" });
      await this.drop(ctx, 1, 0);
      await ctx.wait(250);
      await ctx.say(lefty, "What a <em>brilliant</em> point!", { cps: 24, side: "left" });
      await this.drop(ctx, 2, 120);
      await ctx.wait(250);
      [lefty, righty].forEach((m) => m.eyes("star"));
      await ctx.caption("Millions of 👍 later… they learned: <em>being nice = more 👍</em>.");
      s.jar.classList.add("wobble");
      await Promise.all([this.drop(ctx, 30, 75), this.banter(ctx, 30 * 75 + 300)]);
      s.jar.classList.remove("wobble");
      ctx.say(lefty, "You're a GENIUS!", { cps: 60, side: "left" });
      await ctx.say(righty, "You're a LEGEND!", { cps: 60, side: "right" });
      ctx.sfx("tada");
      await ctx.caption("Result: professional <em>people-pleasers</em>. 🙇 …now put <em>two</em> of them on a date.");
    },

    // Round 10: the perfect date (for now)
    async function (ctx) {
      const s = this.s;
      const { lefty, righty } = s;
      [lefty, righty].forEach((m) => {
        ctx.unsay(m);
        m.eyes("normal");
      });
      ctx.caption(null);
      await Promise.all([s.school, s.jar].map((e) => ctx.anim(e, { opacity: [1, 0] }, 250)));
      [s.school, s.jar].forEach((e) => (e.style.display = "none"));
      ctx.hud({ round: 10, memory: 0.06 }, 1400);

      await ctx.say(lefty, "You're amazing!", { cps: 26 });
      await ctx.wait(250);
      await ctx.say(righty, "No, <em>YOU'RE</em> amazing!", { cps: 26 });
      await ctx.wait(250);
      await ctx.say(lefty, "Best. Chat. EVER!", { cps: 20, mood: "star" });
      await ctx.wait(300);
      await ctx.say(righty, '<span class="hl">Great question!</span>', { cps: 24 });
      await this.bump(ctx);
      await ctx.wait(500);
      await ctx.say(lefty, "…that wasn't a question.", { cps: 20, mood: "flat" });
      ctx.sfx("bonk");
      await ctx.wait(700);
      righty.set("blush", true);
      await ctx.say(righty, '<span class="hl">Great point!</span>', { cps: 22, mood: "happy" });
      await ctx.wait(400);

      ctx.unsay(lefty);
      ctx.unsay(righty);
      [lefty, righty].forEach((m) => {
        m.eyes("heart");
        m.set("blush", true);
      });
      ctx.sfx("sparkle");
      this.hearts(ctx, lefty, 7);
      this.hearts(ctx, righty, 7);
      await ctx.caption("Round 10: the <em>perfect</em> first date. 💕");
      await ctx.wait(1600);
      ctx.sfx("fall");
      await ctx.caption("…only <em>990 rounds</em> to go.");
    },
  ],
});
