/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
(() => {
  // The chat memory = a whiteboard with a FIXED grid of brick slots (8 × 5 = 40).
  const COLS = 8;
  const CAP = 40;
  const BX = 250, BY = 10;                      // board position in slide coords
  const GX = 17, GY = 42, SW = 86, SH = 32, DX = 92, DY = 46;
  const slot = (i) => ({ x: GX + (i % COLS) * DX, y: GY + Math.floor(i / COLS) * DY });

  // Already on the board at round 300: 18 bricks = 45% full.
  const HISTORY = [
    ["L", ["Hi", "!"]],
    ["R", ["Nice", "to", "meet", "you", "!"]],
    ["L", ["I'm", "an", "AI", "assist", "ant"]],
    ["R", ["Me", "too", "!!"]],
    ["L", ["fav", "color", "?"]],
  ];
  // Rounds 300 → 450 montage: 22 more bricks = exactly full.
  const MONTAGE = [
    ["R", "Orange! 🧡", ["Orange", "!", "🧡"]],
    ["L", "SO smart!", ["SO", "smart", "!"]],
    ["R", "Sunset! 🌅", ["Sun", "set", "!", "🌅"]],
    ["L", "Stardust ✨", ["Star", "dust", "✨"]],
    ["R", "We are one.", ["We", "are", "one", "."]],
    ["L", "Namaste 🙏", ["Nam", "aste", "🙏"]],
    ["R", "🙏", ["🙏"]],
    ["L", "✨", ["✨"]],
  ];
  const PENDING = ["✨", "🙏", "✨"];

  Deck.style("memory", `
    .mboard { position: absolute; left: ${BX}px; top: ${BY}px; width: 780px; height: 284px; z-index: 6; opacity: 0;
              background: linear-gradient(120deg, transparent 38%, rgba(255,255,255,.55) 46%, transparent 54%), #e9edf0;
              border: 8px solid #a9b2bb; box-shadow: 0 0 0 3px #59616a, 8px 10px 0 rgba(0,0,0,.4); transition: box-shadow .3s; }
    .mboard::after { content: ""; position: absolute; left: 30px; right: 30px; bottom: -20px; height: 9px; background: #8e979f; box-shadow: 0 3px 0 #59616a; }
    .mboard.full { box-shadow: 0 0 0 3px #59616a, 8px 10px 0 rgba(0,0,0,.4), 0 0 34px rgba(255,93,93,.75); }
    .mboard .hd { position: absolute; left: ${GX}px; right: ${GX}px; top: 7px; height: 26px; display: flex; align-items: center; gap: 12px; white-space: nowrap;
                  font-family: var(--pixel); font-size: 14px; color: #3b4650; }
    .mboard .hd b { font-weight: 700; font-size: 16px; color: #26313a; }
    .mboard .hd span { flex: 1; font-family: var(--mono); font-size: 21px; color: #6d7a85; }
    .mboard .hd em { font-style: normal; font-weight: 700; font-size: 15px; }
    .mboard .lamp { padding: 2px 8px; border-radius: 9px; background: #2f9e57; color: #fff; font-size: 12px; font-weight: 700; }
    .mboard .lamp .no, .mboard .lamp .al { display: none; }
    .mboard.almost .lamp { background: #e08a1e; }
    .mboard.almost .lamp .ok { display: none; }
    .mboard.almost .lamp .al { display: inline; }
    .mboard.full .lamp { background: #d63c3c; animation: memBlink .5s steps(1) infinite; }
    .mboard.full .lamp .ok { display: none; }
    .mboard.full .lamp .no { display: inline; }
    .mboard.full .hd em { color: #d63c3c; }
    @keyframes memBlink { 50% { opacity: .35; } }
    .mboard .slotg { position: absolute; width: ${SW}px; height: ${SH}px; border: 2px dashed rgba(60,70,80,.22); border-radius: 3px; box-sizing: border-box; }

    .brick { position: absolute; width: ${SW}px; height: ${SH}px; z-index: 2; border-radius: 3px; text-align: center; white-space: nowrap;
             background: var(--c); box-shadow: inset 0 -5px 0 var(--d), inset 0 3px 0 rgba(255,255,255,.35), 2px 3px 0 rgba(0,0,0,.25);
             font-family: var(--mono); font-size: 25px; line-height: 29px; color: #2a1a10; }
    .brick::before { content: ""; position: absolute; left: 14px; top: -6px; width: 16px; height: 6px; border-radius: 2px 2px 0 0;
                     background: var(--c); box-shadow: 42px 0 0 var(--c); }
    .brick.sm { font-size: 21px; }
    .brick.L { --c: #f0a35e; --d: #c27a3a; }
    .brick.R { --c: #5fd3c4; --d: #2f9e90; }
    .brick.gold { --c: #ffd166; --d: #c99a2e; z-index: 3; font-weight: 700; animation: goldGlow .5s steps(2) infinite; }
    .brick.hover { animation: brickHover 1s ease-in-out infinite; }
    .brick.glow { z-index: 3; animation: brickGlow .5s steps(2) infinite; }
    .brick.cracked::after { content: ""; position: absolute; left: 41px; top: -6px; width: 6px; height: 40px; background: #3a2a10;
                            clip-path: polygon(40% 0, 100% 25%, 20% 50%, 100% 75%, 50% 100%, 0 75%, 70% 50%, 0 25%); }
    @keyframes goldGlow { 0% { filter: drop-shadow(0 0 4px #ffd166); } 50% { filter: drop-shadow(0 0 14px #fff2b0) brightness(1.15); } }
    @keyframes brickGlow { 0% { outline: 4px solid rgba(255,93,93,0); } 50% { outline: 4px solid #ff5d5d; outline-offset: 2px; } }
    @keyframes brickHover { 50% { translate: 0 -7px; } }

    .eraser { position: absolute; left: -420px; top: 0; width: 118px; height: 58px; z-index: 5; display: none; rotate: -8deg; }
    .eraser i { position: absolute; left: 0; right: 0; }
    .eraser .w { top: 0; height: 34px; border-radius: 6px 6px 0 0; background: repeating-linear-gradient(90deg, #c08d5c 0 10px, #b07c4c 10px 13px);
                 box-shadow: inset 0 4px 0 rgba(255,255,255,.25); }
    .eraser .f { top: 34px; height: 24px; background: #4a4d5c; box-shadow: inset 0 -5px 0 #f3f3f3; }
    .eraser.scrub { animation: scrub .12s steps(2) infinite; }
    @keyframes scrub { 0% { rotate: -14deg; } 50% { rotate: -2deg; } }
    .dust { position: absolute; width: 7px; height: 7px; background: #fff; z-index: 6; pointer-events: none; }
    .scan { position: absolute; top: 36px; width: 60px; height: 238px; z-index: 4; pointer-events: none;
            background: linear-gradient(90deg, transparent, rgba(95,211,196,.55), transparent); }

    .fbowl { position: absolute; left: 1164px; top: 366px; width: 86px; height: 86px; z-index: 8; box-sizing: border-box; overflow: hidden;
             border: 4px solid rgba(220,240,255,.75); border-top-color: transparent; border-radius: 50% 50% 46% 46%;
             background: linear-gradient(transparent 24%, rgba(110,190,255,.55) 24%); }
    .fbowl i { position: absolute; left: 26px; top: 34px; font-size: 28px; font-style: normal; line-height: 1; animation: swim 5s ease-in-out infinite; }
    @keyframes swim { 0%, 100% { translate: -16px 0; scale: -1 1; } 45% { translate: 16px -4px; scale: -1 1; } 50% { translate: 16px 0; scale: 1 1; } 95% { translate: -16px -3px; scale: 1 1; } }
    .fsay { position: absolute; right: 22px; top: 296px; z-index: 26; display: none; padding: 8px 14px 10px; white-space: nowrap;
            background: #e8f6ff; color: #1d3a55; font-family: var(--mono); font-size: 28px; line-height: 1;
            box-shadow: 0 -4px 0 0 #e8f6ff, 0 4px 0 0 #e8f6ff, -4px 0 0 0 #e8f6ff, 4px 0 0 0 #e8f6ff, 6px 8px 0 0 rgba(0,0,0,.45); }
    .fsay::after { content: ""; position: absolute; right: 40px; top: 100%; width: 12px; height: 12px; margin-top: 4px; background: #e8f6ff; }

    .bbox { position: absolute; left: 640px; top: 40px; z-index: 36; opacity: 0; display: flex; align-items: center; gap: 22px; white-space: nowrap;
            padding: 16px 28px 18px 22px; background: rgba(42,35,32,.97); border: 4px solid var(--yellow); box-shadow: 8px 8px 0 rgba(0,0,0,.45); }
    .bbox .ic { position: relative; font-size: 84px; line-height: 1; }
    .bbox .ic b { position: absolute; right: -10px; bottom: -4px; font-size: 40px; }
    .bbox .k { font-family: var(--pixel); font-size: 13px; color: var(--yellow); margin-bottom: 4px; }
    .bbox h3 { margin: 0; font-family: var(--pixel); font-weight: 700; font-size: 24px; color: var(--ink); }
    .bbox .sub { margin-top: 6px; font-family: var(--mono); font-size: 25px; line-height: 1.15; color: #cdbfb4; }
    .bbox .sub em { font-style: normal; color: var(--orange); }
  `);

  Deck.add({
    title: "Rounds 300–600: memory full",
    scene: "classroom",
    hud: { round: 300, memory: 0.45, meaning: 0.6 },
    notes:
      "Rounds 300–600: memory full. An AI doesn't remember a chat the way we do: every time it replies, it re-reads the whole chat so far " +
      "(its 'context window'). Here that's the whiteboard. It holds a FIXED number of word pieces ('tokens' = the bricks). " +
      "Real boards are huge (hundreds of pages), and ours is tiny so we can watch it fill up, but every board has a limit. " +
      "When it's full, the app has to make room, usually by dropping the oldest part of the chat (some apps squish it into a short summary instead). " +
      "Whatever falls off is simply gone: the AI can't 'look it up' later. That's why they forget they've met, and why 'orange' disappears. " +
      "Each new reply is a guess based ONLY on what's still on the board, so a board full of 🙏 produces more 🙏. " +
      "BLORP gag: an AI can't add new bricks. Its set of word pieces (roughly 100,000 or so) is fixed when it's built. A made-up word just gets " +
      "spelled with existing pieces, often MORE of them. (The reference video claimed the AIs 'reinvented the tokenizer'; that's not how it works.) " +
      "Ending: with the start of the chat wiped, they replay their first date: 'I'm an AI assistant!' / 'Me too!!', a teaser for the copy-of-a-copy collapse.",

    setup(ctx) {
      const s = (this.s = { gq: 10, msgs: [] });
      s.board = ctx.el("div", "mboard",
        '<div class="hd"><b>🧠 CHAT MEMORY</b><span>(everything they can remember)</span>' +
        '<em><b class="cnt">18</b>/40 🧱</em><i class="lamp"><span class="ok">● ROOM LEFT</span><span class="al">⚠ ALMOST FULL</span><span class="no">⚠ FULL!</span></i></div>');
      s.cnt = s.board.querySelector(".cnt");
      for (let i = 0; i < CAP; i++) {
        const g = ctx.el("i", "slotg", "", s.board);
        ctx.css(g, { left: slot(i).x + "px", top: slot(i).y + "px" });
      }
      let n = 0;
      HISTORY.forEach(([who, pieces]) => {
        const msg = { t: pieces.join(" "), b: [] };
        pieces.forEach((p) => {
          const at = slot(n++);
          msg.b.push(this.brick(p, who, at.x, at.y));
        });
        s.msgs.push(msg);
      });
      s.eraser = ctx.el("div", "eraser", '<i class="w"></i><i class="f"></i>', s.board);
      s.bowl = ctx.el("div", "fbowl", "<i>🐟</i>");
      s.fsay = ctx.el("div", "fsay", "Welcome to the club. 🐟");

      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });
      s.counter = ctx.el("div", "gq", "“GREAT QUESTION!”<br>COUNTER: <b>10</b>");
      s.counter.style.opacity = 1;
      s.gqNum = s.counter.querySelector("b");
    },

    brick(text, cls, x, y) {
      const b = Deck.el("div", "brick " + cls + ([...text].length > 5 ? " sm" : ""), this.s.board, text);
      b.style.left = x + "px";
      b.style.top = y + "px";
      return b;
    },
    all() {
      return this.s.msgs.flatMap((m) => m.b);
    },
    count() {
      return this.all().length;
    },
    /** Board counter, FULL lamp and the HUD memory bar follow the brick count. */
    sync(ctx, ms = 350) {
      const s = this.s;
      const n = this.count();
      s.cnt.textContent = n;
      s.board.classList.toggle("full", n >= CAP);
      s.board.classList.toggle("almost", n >= CAP - 4 && n < CAP);
      return ctx.hud({ memory: n / CAP }, ms);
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
    dust(ctx, b) {
      if (ctx.instant) return;
      const x = parseFloat(b.style.left) + SW / 2;
      const y = parseFloat(b.style.top) + SH / 2;
      for (let k = 0; k < 7; k++) {
        const d = ctx.el("i", "dust", "", this.s.board);
        ctx.css(d, { left: x + "px", top: y + "px" });
        d.animate(
          [{ transform: "translate(0,0)", opacity: 0.9 },
           { transform: `translate(${(Math.random() - 0.5) * 100}px, ${-10 - Math.random() * 45}px)`, opacity: 0 }],
          { duration: 450 + Math.random() * 250, easing: "steps(5)", fill: "forwards" }
        ).finished.then(() => d.remove(), () => {});
      }
    },

    /** The eraser zips in, scrubs these bricks one by one, and zips out. */
    async wipe(ctx, bricks) {
      const e = this.s.eraser;
      const at = (b) => ({ left: parseFloat(b.style.left) - 16 + "px", top: parseFloat(b.style.top) - 16 + "px" });
      const a0 = at(bricks[0]);
      e.style.display = "block";
      e.classList.add("scrub");
      ctx.sfx("whoosh");
      await ctx.anim(e, { left: ["-420px", a0.left], top: [a0.top, a0.top] }, { duration: 380, easing: "ease-out" });
      const poofs = [];
      for (const b of bricks) {
        const a = at(b);
        await ctx.anim(e, { left: [e.style.left, a.left], top: [e.style.top, a.top] }, { duration: 110, easing: "linear" });
        ctx.sfx("noise", { dur: 0.09, vol: 0.14, f: 2600, type: "highpass" });
        this.dust(ctx, b);
        poofs.push(ctx.anim(b, { opacity: [1, 0], scale: [1, 0.3] }, { duration: 160, easing: "steps(3)" }));
      }
      await Promise.all(poofs);
      bricks.forEach((b) => b.remove());
      e.classList.remove("scrub");
      await ctx.anim(e, { left: [e.style.left, "-420px"] }, { duration: 300, easing: "ease-in" });
      e.style.display = "none";
    },
    /** Slide every brick forward into the freed slots. */
    async relayout(ctx) {
      ctx.sfx("fall");
      await Promise.all(this.all().map((b, i) => {
        const p = slot(i);
        return ctx.anim(b, { left: [b.style.left, p.x + "px"], top: [b.style.top, p.y + "px"] },
          { duration: 420, delay: i * 6, easing: "cubic-bezier(.5,0,.3,1.25)" });
      }));
      this.sync(ctx);
    },
    /** Make room for n bricks by wiping the OLDEST whole messages. */
    async room(ctx, n) {
      const s = this.s;
      let free = CAP - this.count();
      if (free >= n) return;
      const gone = [];
      while (free < n && s.msgs.length) {
        const m = s.msgs.shift();
        gone.push(...m.b);
        free += m.b.length;
      }
      await this.wipe(ctx, gone);
      await this.relayout(ctx);
    },
    /** A message's bricks fly from the speaker up onto the board (wiping old stuff first if needed). */
    async land(ctx, m, pieces, o = {}) {
      const s = this.s;
      await this.room(ctx, pieces.length);
      const who = m === s.lefty ? "L" : "R";
      const base = this.count();
      const sx = m.x - BX - SW / 2;
      const sy = 318 - BY;
      const msg = { t: pieces.join(" "), b: [] };
      pieces.forEach((p, j) => {
        let b = o.els && o.els[j];
        if (b) b.classList.remove("hover");
        else {
          b = this.brick(p, who + (o.cls ? " " + o.cls : ""), sx + (j - (pieces.length - 1) / 2) * 34, sy);
          b.style.opacity = 0;
        }
        msg.b.push(b);
      });
      s.msgs.push(msg);
      const anims = [];
      for (let j = 0; j < msg.b.length; j++) {
        const b = msg.b[j];
        const p = slot(base + j);
        ctx.sfx("pop");
        anims.push(ctx.anim(b, [
          { left: b.style.left, top: b.style.top, opacity: o.els ? 1 : 0, scale: o.els ? 1 : 0.5 },
          { opacity: 1, scale: 1.15, offset: 0.35 },
          { left: p.x + "px", top: p.y + "px", opacity: 1, scale: 1 },
        ], { duration: 480, easing: "cubic-bezier(.3,.6,.35,1)" }));
        await ctx.wait(70);
      }
      await Promise.all(anims);
      this.sync(ctx);
      return msg;
    },
    /** Say a line, then its bricks go up on the board. */
    async line(ctx, m, html, pieces, o = {}) {
      const s = this.s;
      ctx.unsay(m === s.lefty ? s.righty : s.lefty);
      await ctx.say(m, html, { side: m === s.lefty ? "left" : "right", cps: o.cps || 22, mood: o.mood });
      if (o.gq) await this.bump(ctx);
      return this.land(ctx, m, pieces, o);
    },
    /** BLORP: the shiny "new" brick cracks into two ordinary ones. */
    async crack(ctx, msg) {
      const s = this.s;
      const g = msg.b[0];
      ctx.sfx("glitch");
      await ctx.anim(g, [0, -5, 5, -5, 5, -3, 3, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 520, easing: "steps(8)" });
      g.classList.add("cracked");
      ctx.sfx("bonk");
      await ctx.wait(500);
      await this.room(ctx, 1);
      const i = this.all().indexOf(g);
      const p0 = slot(i);
      const p1 = slot(i + 1);
      const b1 = this.brick("BL", "R", p0.x, p0.y);
      const b2 = this.brick("ORP", "R", p0.x, p0.y);
      msg.b = [b1, b2];
      g.remove();
      ctx.sfx("stamp");
      this.dust(ctx, b1);
      await Promise.all([
        ctx.anim(b1, [{ scale: 1.4, rotate: "-14deg" }, { scale: 1, rotate: "0deg" }], { duration: 320, easing: "steps(4)" }),
        ctx.anim(b2, [
          { left: p0.x + "px", top: p0.y + "px", scale: 1.4, rotate: "14deg" },
          { left: p1.x + "px", top: p1.y + "px", scale: 1, rotate: "0deg" },
        ], { duration: 320, easing: "steps(4)" }),
      ]);
      this.sync(ctx);
    },

    steps: [
      // The whiteboard fills up
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        const ch = ctx.el("div", "chapter", '<div class="n">ROUNDS 300–600</div><div class="t">memory full 🧱</div>');
        ctx.sfx("stamp");
        await ctx.anim(ch, [{ transform: "translateX(-50%) scale(3)", opacity: 0 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], { duration: 260, easing: "steps(4)" });
        await ctx.wait(1300);
        await ctx.anim(ch, { opacity: [1, 0] }, 250);
        ch.style.display = "none";

        ctx.sfx("whoosh");
        await ctx.anim(s.board, [{ translate: "0 -340px", opacity: 1 }, { translate: "0 0", opacity: 1 }], { duration: 380, easing: "steps(6)" });
        ctx.sfx("thud");
        await ctx.caption("Their <em>memory</em> = this whiteboard. Every word = one brick. 🧱");
        await ctx.wait(2400);

        await ctx.caption("It's all up there: “Hi!”… “Nice to meet you!”… “fav color?” 🥹");
        lefty.arm("R", "up");
        for (const msg of s.msgs) {
          ctx.sfx("blip", 1.6);
          msg.b.forEach((b) => ctx.anim(b, [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 300, easing: "steps(3)" }));
          await ctx.wait(380);
        }
        lefty.eyes("heart");
        ctx.emote(lefty, "♥", "sparkle");
        await ctx.wait(1200);
        lefty.emote(null);
        lefty.arm("R", "rest");
        lefty.eyes("normal");

        await ctx.caption("And the chat keeps going… and going… 💬💬💬");
        ctx.hud({ round: 450, meaning: 0.5 }, 4400);
        const ps = [];
        for (const [who, html, pieces] of MONTAGE) {
          const m = who === "L" ? lefty : righty;
          await ctx.say(m, html, { side: who === "L" ? "left" : "right", cps: 60 });
          ctx.anim(m.hop, [{ scale: "1 1" }, { scale: "1.1 .9" }, { scale: "1 1" }], { duration: 220, easing: "steps(3)" });
          ps.push(this.land(ctx, m, pieces));
          await ctx.wait(420);
        }
        await Promise.all(ps);
        ctx.sfx("error");
        await ctx.wait(700);

        // One more line… but there's no room.
        [lefty, righty].forEach((m) => ctx.unsay(m));
        await ctx.say(righty, "✨🙏✨", { side: "right", cps: 12, mood: "closed" });
        ctx.unsay(righty);
        const sx = righty.x - BX - SW / 2;
        s.pending = PENDING.map((p, j) => {
          const b = this.brick(p, "R", sx + (j - 1) * 34, 308);
          b.style.opacity = 0;
          return b;
        });
        const fly = s.pending.map((b, j) => {
          const x = sx + (j - 1) * 96 + "px";
          return ctx.anim(b, [
            { left: b.style.left, top: "308px", opacity: 0, scale: 0.5 },
            { left: x, top: "232px", opacity: 1, scale: 1.1, offset: 0.4 },
            { left: x, top: "338px", opacity: 1, scale: 1 },
          ], { duration: 950, delay: j * 70, easing: "ease-out" });
        });
        await ctx.wait(420);
        ctx.sfx("bonk");
        await Promise.all(fly);
        s.pending.forEach((b) => b.classList.add("hover"));
        righty.eyes("shocked").set("sweat");
        ctx.sfx("buzz");
        await ctx.wait(900);
        await ctx.caption("Uh-oh, the board is <em>FULL</em>. And it never, ever gets bigger. 📏");
      },

      // The eraser wipes the oldest bricks → "who are you?"
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        ctx.caption(null);
        await ctx.caption("So to make room… the <em>OLDEST</em> bricks get wiped. 🧽");
        await ctx.wait(1200);
        ctx.hud({ round: 480, meaning: 0.45 }, 6000);
        await this.land(ctx, righty, PENDING, { els: s.pending });
        righty.eyes("normal").set("sweat", false);
        await ctx.caption("Bye bye, “Hi! Nice to meet you!” 👋");
        await ctx.wait(1400);
        ctx.caption(null);

        lefty.eyes("dot");
        ctx.emote(lefty, "?");
        await ctx.wait(1000);
        lefty.emote(null);
        await this.line(ctx, lefty, "…wait. Who are you?", ["…wait", "who", "are", "you", "?"], { mood: "shocked" });
        await ctx.wait(300);
        await this.line(ctx, righty, '<span class="hl">Great question!</span>', ["Great", "question", "!"], { gq: true, mood: "happy" });
        await ctx.wait(300);
        await this.line(ctx, righty, "No idea! 😅", ["No", "idea", "😅"], { mood: "happy" });
        await ctx.wait(500);

        ctx.unsay(righty);
        s.fsay.style.display = "block";
        ctx.sfx("blip", 2);
        await ctx.anim(s.fsay, [{ scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 220, easing: "steps(3)" });
        await ctx.wait(1300);
        await ctx.caption("Whatever gets wiped is just… <em>gone</em>. Total goldfish memory! 🐟");
        await ctx.wait(700);
        await ctx.missingStamp("memory 📝", { right: "auto", left: "24px", top: "530px", stack: true }); // floor, left of Lefty: the board fills the top
      },

      // Pop quiz: the 🧡 brick gets wiped right before the question
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.fsay);
        lefty.eyes("normal");

        const orange = s.msgs.find((m) => m.t.startsWith("Orange"));
        orange.b.forEach((b) => b.classList.add("glow"));
        ctx.sfx("question");
        await ctx.caption("Pop quiz! 📝 (Psst… the answer is still up on the board. 🧡)");
        await ctx.wait(2200);
        ctx.hud({ round: 520, meaning: 0.4 }, 6000);
        await this.line(ctx, lefty, "Quick! Fav color?", ["Quick", "!", "Fav", "color", "?"]);
        await ctx.caption("…aaand it's gone. 🫠");
        await ctx.wait(1200);

        righty.eyes("up");
        ctx.emote(righty, "?");
        const scan = ctx.el("div", "scan", "", s.board);
        await ctx.anim(scan, { left: ["-60px", "764px"] }, { duration: 1400, easing: "linear" });
        scan.style.display = "none";
        righty.emote(null);
        await this.line(ctx, righty, "Hmm… 🙏?", ["Hmm", "…", "🙏", "?"], { mood: "side" });
        await ctx.wait(300);
        await this.line(ctx, lefty, "🙏!! Me too!!", ["🙏", "!!", "Me", "too", "!!"], { mood: "heart" });
        await ctx.wait(500);
        await ctx.caption("No 🧡 left on the board… so they guess from what <em>is</em> there: 🙏");
        await ctx.wait(3000);
        await ctx.caption("Every reply is built <em>only</em> from what's on the board. 🧱");
      },

      // BLORP: inventing a "shorter" word
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        lefty.eyes("normal");
        righty.eyes("normal");

        await ctx.caption("Lefty's idea: invent a <em>shorter</em> word to save space! 💡");
        lefty.arm("R", "up");
        ctx.emote(lefty, "💡", "ding");
        await ctx.wait(1000);
        lefty.emote(null);
        ctx.hud({ round: 560, meaning: 0.35 }, 7000);
        await this.line(ctx, lefty, "NEW WORD TIME!", ["NEW", "WORD", "TIME", "!"], { mood: "star" });
        lefty.arm("R", "rest");
        await ctx.wait(300);
        ctx.caption(null);
        ctx.sfx("sparkle");
        const blorp = await this.line(ctx, righty, '<span class="hl">BLORP!</span> ✨', ["BLORP"], { cls: "gold", mood: "star", cps: 14 });
        await ctx.caption("One brick that means <em>everything</em>! Genius? ✨");
        await ctx.wait(1500);
        await this.crack(ctx, blorp);
        await ctx.wait(400);
        await this.line(ctx, lefty, "…it's TWO bricks now?! 😅", ["it's", "TWO", "bricks", "now", "?!"], { mood: "shocked" });
        lefty.set("sweat");
        await ctx.wait(500);
        ctx.caption(null);

        s.bbox = ctx.el("div", "bbox",
          '<div class="ic">📦<b>🔒</b></div><div><div class="k">MEANWHILE, AT THE FACTORY…</div><h3>🧱 THE BRICK BOX</h3>' +
          '<div class="sub">about <em>100,000</em> kinds of bricks.<br>sealed when the AI is built. no new ones. ever.</div></div>');
        ctx.sfx("stamp");
        await ctx.anim(s.bbox, [{ transform: "translateX(-50%) rotate(-2deg) scale(2.4)", opacity: 0 }, { transform: "translateX(-50%) rotate(-2deg) scale(1)", opacity: 1 }], { duration: 280, easing: "steps(4)" });
        await ctx.caption("No new bricks allowed! A “new” word = old bricks glued together. 🧱");
        await ctx.wait(3400);
        await ctx.caption("(Remember that “secret language”? 🤫 Hold that thought…)");
      },

      // Round 600: the same first date, again
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        [lefty, righty].forEach((m) => ctx.unsay(m));
        ctx.caption(null);
        await this.hide(ctx, s.bbox);
        lefty.set("sweat", false);

        ctx.hud({ round: 600, meaning: 0.3 }, 9000);
        await ctx.caption("Round 600. The start of the chat is long gone…");
        await ctx.wait(1400);
        ctx.caption(null);
        await this.line(ctx, lefty, "Hi! I'm an AI assistant!", ["Hi", "!", "I'm", "an", "AI", "assist", "ant", "!"], { mood: "happy" });
        await ctx.wait(300);
        await this.line(ctx, righty, "No WAY. Me too!!", ["No", "WAY", ".", "Me", "too", "!!"], { mood: "star" });
        await ctx.wait(300);
        await this.line(ctx, lefty, "Me too!!", ["Me", "too", "!!"], { mood: "star" });
        await ctx.wait(200);
        await this.line(ctx, righty, "me too", ["me", "too"], { mood: "happy", cps: 16 });
        await ctx.wait(200);
        await this.line(ctx, lefty, "me 2", ["me", "2"], { mood: "flat", cps: 12 });
        await ctx.wait(600);
        await ctx.caption("They forgot they'd met… so it's the <em>same first date</em> again! 🔁");
        await ctx.wait(3000);
        await ctx.caption("Copies of copies of copies… what could <em>possibly</em> go wrong? 🖨️");
      },
    ],
  });
})();
