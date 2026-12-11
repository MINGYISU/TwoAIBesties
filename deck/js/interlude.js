/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Round interlude: a short "time passes" slide between two story phases.
   The HUD round counter flies to center stage, the mascots trade ever-faster bubbles
   (one bubble = one round), the room fades into the next phase's scene, and the counter
   slams onto the next milestone with a chapter stamp. Click again and it flies back up to the HUD. */
Deck.style("interlude", `
  .il-to { opacity: 0; }
  .il-panel { position: absolute; left: 220px; top: 26px; width: 840px; z-index: 30; padding: 14px 26px 18px; text-align: center;
              background: rgba(27,23,21,.92); border: 3px solid var(--line); box-shadow: 8px 8px 0 rgba(0,0,0,.45); opacity: 0; }
  .il-count { display: inline-flex; align-items: baseline; gap: 14px; font-family: var(--pixel); font-weight: 700; }
  .il-count .lbl { font-size: 30px; color: var(--ink-dim); letter-spacing: 3px; }
  .il-count b { font-size: 96px; line-height: .9; color: var(--yellow); letter-spacing: 4px; text-shadow: 6px 6px 0 #000; display: inline-block; }
  .il-count .of { font-size: 26px; color: var(--ink-dim); }
  .il-tl { position: relative; margin-top: 14px; }
  .il-tl .segs { display: flex; }
  .il-tl .seg { flex: 1; font-family: var(--pixel); font-size: 13px; color: #6d5f57; white-space: nowrap; padding-bottom: 6px; transition: color .3s; }
  .il-tl .seg i { display: block; font-style: normal; font-size: 24px; filter: grayscale(1) brightness(.6); transition: filter .3s; }
  .il-tl .seg.done { color: var(--ink-dim); }
  .il-tl .seg.done i { filter: none; }
  .il-tl .seg.on { color: var(--yellow); }
  .il-tl .seg.on i { filter: none; animation: ilBob .5s steps(2) infinite; }
  @keyframes ilBob { 50% { transform: translateY(-4px); } }
  .il-tl .track { position: relative; height: 18px; border: 2px solid var(--line); background: #15110f; }
  .il-tl .track::after { content: ""; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent calc(20% - 2px), var(--line) 0 20%, transparent 0 calc(40% - 2px), var(--line) 0 40%,
                                       transparent 0 calc(60% - 2px), var(--line) 0 60%, transparent 0 calc(80% - 2px), var(--line) 0 80%, transparent 0); }
  .il-tl .track > i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--clay); }
  .il-tl .track > b { position: absolute; top: -9px; width: 8px; height: 32px; margin-left: -4px; background: var(--ink); box-shadow: 3px 3px 0 #000; }
  .il-tl .ticks { position: relative; height: 22px; font-family: var(--pixel); font-size: 14px; color: var(--ink-dim); }
  .il-tl .ticks span { position: absolute; top: 4px; transform: translateX(-50%); }
  .il-tl .ticks span:first-child { transform: none; }
  .il-tl .ticks span:last-child { transform: translateX(-100%); }
  .il-ping { position: absolute; z-index: 26; pointer-events: none; white-space: nowrap; font-family: var(--mono); font-size: 26px; line-height: 1;
             padding: 6px 12px 8px; background: #fff6ee; color: #2a1f1a; box-shadow: 4px 5px 0 rgba(0,0,0,.4); }
  .il-ping.l { border-bottom: 4px solid var(--orange); }
  .il-ping.r { border-bottom: 4px solid var(--teal); }
  .il-stamp { position: absolute; left: 50%; top: 262px; z-index: 35; text-align: center; white-space: nowrap; transform: translateX(-50%) rotate(-3deg); }
  .il-stamp .n { font-family: var(--pixel); font-weight: 700; font-size: 46px; color: var(--yellow); text-shadow: 5px 5px 0 #000; }
  .il-stamp .t { font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 46px; color: var(--pink); text-shadow: 3px 3px 0 #000; }
`);

Deck.phases = [
  { emoji: "♥", name: "first date" },
  { emoji: "🪞", name: "echo chamber" },
  { emoji: "⛵", name: "drift" },
  { emoji: "🧱", name: "memory full" },
  { emoji: "🖨️", name: "collapse" },
];

/**
 * Add an interlude slide.
 * o = { from, to, scene, sceneTo, start: {memory, meaning}, end: {memory, meaning},
 *       lines: [readable opening lines, alternating Lefty/Righty], filler: [short lines for the fast part],
 *       chapter: { n, t }, caption, notes }
 */
Deck.interlude = function (o) {
  const pad = (r) => String(Math.round(r)).padStart(4, "0");
  const phase = o.phase ?? Math.min(Deck.phases.length - 1, Deck.milestones.findLastIndex((m) => m <= o.from)); // chapter we're entering

  Deck.add({
    title: `Rounds ${o.from} → ${o.to} (interlude)`,
    scene: o.scene,
    music: o.music,
    hud: Object.assign({ round: o.from }, o.start),
    notes: o.notes,

    setup(ctx) {
      const s = (this.s = {});
      const base = ctx.root.querySelector(".scene");
      if (o.sceneTo) {
        s.to = Deck.el("div", "scene scene-" + o.sceneTo + " il-to", null, Deck.scenes[o.sceneTo] || "");
        base.after(s.to);
      }
      s.lefty = ctx.mascot({ name: "Lefty", tag: "orange", x: 380, y: 560, voice: 1 });
      s.righty = ctx.mascot({ name: "Righty", tag: "teal", x: 900, y: 560, voice: 1.3, flip: true });

      const M = Deck.milestones;
      s.panel = ctx.el("div", "il-panel",
        `<div class="il-count"><span class="lbl">ROUND</span><b>${pad(o.from)}</b><span class="of">/1000</span></div>` +
        '<div class="il-tl"><div class="segs">' +
        Deck.phases.map((p, i) => `<div class="seg${i < phase ? " done" : i === phase ? " on" : ""}"><i>${p.emoji}</i>${I18n.t(p.name)}</div>`).join("") +
        '</div><div class="track"><i></i><b></b></div><div class="ticks">' +
        M.map((m, i) => `<span style="left:${(i / (M.length - 1)) * 100}%">${m}</span>`).join("") +
        "</div></div>");
      s.num = s.panel.querySelector(".il-count b");
      s.fill = s.panel.querySelector(".track > i");
      s.mark = s.panel.querySelector(".track > b");
      this.render(o.from);
    },

    render(r) {
      const s = this.s;
      s.num.textContent = pad(r);
      const pos = Deck.roundPos(r) * 100 + "%";
      s.fill.style.width = pos;
      s.mark.style.left = pos;
    },

    /** Transform that shrinks the big counter onto the HUD's round number. */
    toHud(ctx) {
      const s = this.s;
      const hud = ctx.pos(document.querySelector("#hud .hud-round b"));
      const p = ctx.pos(s.panel);
      const d = ctx.pos(s.num);
      const ox = d.x + d.w / 2 - p.x, oy = d.y + d.h / 2 - p.y;
      s.panel.style.transformOrigin = `${ox}px ${oy}px`;
      const k = hud.h / d.h;
      return `translate(${hud.x + hud.w / 2 - (p.x + ox)}px, ${hud.y + hud.h / 2 - (p.y + oy)}px) scale(${k})`;
    },

    fly(ctx, from, to, text, dur) {
      const dir = from === this.s.lefty ? 1 : -1;
      const p = ctx.el("div", "il-ping " + (dir > 0 ? "l" : "r"), text);
      const x0 = from.x + dir * 50, y0 = from.y - 190, dx = to.x - from.x - dir * 100, arc = 50 + Math.random() * 90;
      ctx.css(p, { left: x0 + "px", top: y0 + "px" });
      p.animate([
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.15}px), calc(-50% - ${arc * 0.5}px)) scale(1)`, opacity: 1, offset: 0.15 },
        { transform: `translate(calc(-50% + ${dx * 0.85}px), calc(-50% - ${arc * 0.5}px)) scale(1)`, opacity: 1, offset: 0.85 },
        { transform: `translate(calc(-50% + ${dx}px), -50%) scale(.3)`, opacity: 0 },
      ], { duration: dur, easing: "linear", fill: "both" }).finished.then(() => p.remove(), () => {});
    },

    steps: [
      // The chat keeps going: counter takes center stage and the rounds pile up, faster and faster
      async function (ctx) {
        const s = this.s;
        const { lefty, righty } = s;
        const both = [lefty, righty];
        both.forEach((m) => m.eyes("happy"));
        ctx.caption("Meanwhile… they just. Keep. <em>Chatting.</em>");

        const fromHud = this.toHud(ctx);
        ctx.sfx("whoosh");
        await ctx.anim(s.panel, [{ transform: fromHud, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.3,1.3,.5,1)" });
        await ctx.wait(500);

        const total = o.to - o.from;
        const nRead = Math.min(o.lines.length, total);
        const rushMs = o.rushMs || Math.min(5000, 2200 + (total - nRead) * 12);
        let r = 0, sent = 0;
        const send = (text, gap) => {
          const left = sent++ % 2 === 0;
          const [a, b] = left ? [lefty, righty] : [righty, lefty];
          this.fly(ctx, a, b, text, Math.max(500, Math.min(1400, gap * 2.2)));
          if (gap > 140) {
            a.talking(true);
            b.talking(false);
          } else if (gap > 70) both.forEach((m) => m.talking(true));
          else both.forEach((m) => m.set("vibrate", true));
          const p = r / total;
          this.render(o.from + r);
          ctx.hud({
            round: o.from + r,
            memory: o.start.memory + (o.end.memory - o.start.memory) * p,
            meaning: o.start.meaning + (o.end.meaning - o.start.meaning) * p,
          }, 0);
          if (s.to) s.to.style.opacity = p;
          ctx.sfx("blip", (left ? 0.9 : 1.2) + p * 1.2);
        };

        // readable opening lines, one round each
        for (let i = 0; i < nRead && !ctx.instant; i++) {
          const gap = 750 - i * 70;
          r++;
          send(o.lines[i], gap);
          await ctx.wait(gap);
        }
        // then the rush: rounds pile up faster and faster (ease-in), one bubble per tick
        if (!ctx.instant && total > nRead) {
          ctx.caption("And chatting… and chatting…");
          const TICK = 45;
          for (let t = 0; r < total; t += TICK) {
            const p = Math.min(1, t / rushMs);
            const target = nRead + Math.round((total - nRead) * p * p);
            if (target > r) {
              r = target;
              send(o.filler[sent % o.filler.length], Math.max(45, Math.min(400, (rushMs * (1 - p)) / 4)));
            }
            await ctx.wait(TICK);
          }
        }

        // Land on the milestone
        both.forEach((m) => {
          m.set("vibrate", false);
          m.talking(false);
          m.state("idle");
        });
        this.render(o.to);
        ctx.hud(Object.assign({ round: o.to }, o.end), 0);
        if (s.to) s.to.style.opacity = 1;
        ctx.sfx("stamp");
        ctx.anim(s.num, [{ transform: "scale(1.6)", color: "#fff" }, { transform: "scale(1)", color: "#ffd166" }], { duration: 400, easing: "steps(5)" });
        ctx.anim(ctx.root, [
          { transform: "translate(0,0)" }, { transform: "translate(-8px,4px)" }, { transform: "translate(6px,-3px)" }, { transform: "translate(0,0)" },
        ], { duration: 240, easing: "steps(4)" });
        await ctx.wait(450);

        s.stamp = ctx.el("div", "il-stamp", `<div class="n">${o.chapter.n}</div><div class="t">${o.chapter.t}</div>`);
        ctx.sfx("stamp");
        await ctx.anim(s.stamp, [
          { transform: "translateX(-50%) scale(3) rotate(-12deg)", opacity: 0 },
          { transform: "translateX(-50%) scale(1) rotate(-3deg)", opacity: 1 },
        ], { duration: 260, easing: "steps(5)" });
        both.forEach((m) => m.eyes(o.endEyes || "normal"));
        await ctx.caption(o.caption);
      },

      // Counter flies back home: "watch this number up here"
      async function (ctx) {
        const s = this.s;
        ctx.caption(null);
        ctx.sfx("whoosh");
        await ctx.anim(s.panel, [{ transform: "none", opacity: 1 }, { transform: this.toHud(ctx), opacity: 0.2, offset: 0.9 }, { transform: this.toHud(ctx), opacity: 0 }],
          { duration: 600, easing: "cubic-bezier(.6,0,.8,.4)" });
        ctx.sfx("ding");
        const hud = document.querySelector("#hud .hud-round");
        ctx.anim(hud, [{ transform: "scale(1.5)", filter: "brightness(2)" }, { transform: "scale(1)", filter: "none" }], { duration: 700, easing: "steps(6)" });
        await ctx.caption("(Psst — keep an eye on the <em>round counter</em> up top. ↑)");
      },
    ],
  });
};
