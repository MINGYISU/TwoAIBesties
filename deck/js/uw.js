/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* University of Waterloo touches, all drawn in code (no official artwork):
   - UW.crest(px): a pixel-art shield *inspired by* the UW arms (gold field, black chevron, three red lions). Not the official logo.
   - UW.goose(px, cls): a pixel Canada goose, the campus's most famous (and most feared) resident.
     Like a mascot, the element is a zero-size anchor at the goose's feet: place it with left/top = feet position.
     State classes: walk · run (wings flapping) · float (bobbing on water) · charge (neck out, hissing) · honk (beak open) · flip (face left).
   - UW.honk(ctx, goose, text): open the beak, honk, pop a "HONK!" bubble (skipped in instant mode). */
(function () {
  const P = {
    gold: "#f2c230", goldL: "#ffe07a", goldD: "#b88a12", ink: "#141414", red: "#c8102e", white: "#f6f1e6",
  };
  const G = {
    ink: "#17181c", bill: "#34343a", white: "#f4f1ea", body: "#7a6655", wing: "#584a3e", wingL: "#9c8a77",
    chest: "#bfb09c", belly: "#ddd3c4", leg: "#26262b", pink: "#ff8fa3",
  };

  const rects = (list, color) =>
    list.map((r) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${r[4] || color}"/>`).join("");
  const g = (cls, list, color) => `<g class="${cls}">${rects(list, color)}</g>`;

  // ---------- Crest: 24×28 pixel grid, built cell by cell and merged into horizontal runs ----------
  const CW = 24, CH = 28;
  const HW = [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 11, 10, 10, 9, 8, 7, 6, 4, 3, 1];
  const outer = (x, y) => y >= 0 && y < CH && x >= 12 - HW[y] && x < 12 + HW[y];
  const inner = (x, y) => outer(x, y) && outer(x - 1, y) && outer(x + 1, y) && outer(x, y - 1) && outer(x, y + 1);
  const LION = [".XX..", "XXX.X", ".XXXX", ".XXX.", ".X.X."];
  const LIONS = [[4, 3], [15, 3], [10, 16]];
  const crestCells = (() => {
    const rows = [];
    for (let y = 0; y < CH; y++) {
      const row = [];
      for (let x = 0; x < CW; x++) {
        let c = null;
        if (inner(x, y)) {
          c = P.gold;
          if (y < 3) c = P.goldL;
          const dx = Math.round(Math.abs(x + 0.5 - 12) - 0.5);
          const band = y - (7 + dx);
          if (band >= 0 && band < 5) c = band === 2 ? P.white : P.ink;
        } else if (outer(x, y)) c = P.ink;
        row.push(c);
      }
      rows.push(row);
    }
    for (const [lx, ly] of LIONS)
      LION.forEach((line, j) => [...line].forEach((ch, i) => ch === "X" && (rows[ly + j][lx + i] = P.red)));
    return rows;
  })();
  const crestRects = (() => {
    const out = [];
    crestCells.forEach((row, y) => {
      for (let x = 0; x < CW; ) {
        const c = row[x];
        let n = 1;
        while (x + n < CW && row[x + n] === c) n++;
        if (c) out.push([x, y, n, 1, c]);
        x += n;
      }
    });
    return out;
  })();
  const crestSvg = (px = 4) =>
    `<svg class="uw-crest-svg" xmlns="http://www.w3.org/2000/svg" width="${CW * px}" height="${CH * px}" viewBox="0 0 ${CW} ${CH}" shape-rendering="crispEdges">${rects(crestRects)}</svg>`;

  // ---------- Goose: faces right; grid x 0..25, y 0..17 ----------
  const GOOSE = {
    tail: [[0, 9, 3, 2, G.ink], [1, 8, 2, 1, G.ink]],
    body: [[4, 8, 8, 1, G.body], [3, 9, 9, 3, G.body], [4, 12, 8, 1, G.body], [3, 12, 3, 1, G.white],
      [12, 8, 3, 1, G.chest], [12, 9, 4, 3, G.chest], [12, 12, 3, 1, G.chest], [6, 13, 8, 1, G.belly]],
    wing: [[5, 9, 7, 1, G.wing], [4, 10, 8, 1, G.wing], [5, 11, 6, 1, G.wing], [5, 10, 7, 0.3, G.wingL], [6, 11, 5, 0.3, G.wingL]],
    wingUp: [[3, 3, 2, 1, G.wing], [3, 4, 4, 1, G.wing], [4, 5, 6, 1, G.wing], [5, 6, 7, 2, G.wing], [6, 8, 5, 1, G.wing],
      [4, 4.6, 5, 0.3, G.wingL], [6, 6.6, 5, 0.3, G.wingL]],
    neckUp: [[13, 3, 2, 5, G.ink], [14, 0, 3, 1, G.ink], [13, 1, 4, 1, G.ink], [13, 2, 1, 2, G.ink], [14, 2, 2, 2, G.white],
      [16, 2, 1, 2, G.ink], [15.2, 0.9, 0.6, 0.6, G.white]],
    billUp: [[17, 1.5, 2, 1, G.bill]],
    billUpOpen: [[17, 0.9, 2, 0.8, G.bill], [17, 2.4, 2, 0.8, G.bill], [17, 1.7, 1.3, 0.7, G.pink]],
    neckCharge: [[13, 6, 2, 3, G.ink], [15, 8, 3, 2, G.ink], [18, 7, 4, 1, G.ink], [18, 8, 1, 2, G.ink], [19, 8, 2, 2, G.white],
      [21, 8, 1, 2, G.ink], [20.2, 7.1, 0.6, 0.6, G.white]],
    billCharge: [[22, 8, 2, 1, G.bill]],
    billChargeOpen: [[22, 7.4, 2, 0.8, G.bill], [22, 8.9, 2, 0.8, G.bill], [22, 8.2, 1.4, 0.7, G.pink]],
    legsA: [[8, 14, 1, 2], [11, 14, 1, 2], [8, 16, 2, 1], [11, 16, 2, 1]],
    legsB: [[9, 14, 1, 2], [9, 16, 2, 1], [11, 14, 1, 1], [11, 15, 2, 1]],
  };
  const GW = 26, GH = 17;
  const gooseSvg = (px = 4) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${GW * px}" height="${GH * px}" viewBox="0 0 ${GW} ${GH}" shape-rendering="crispEdges">` +
    g("g-legs-a", GOOSE.legsA, G.leg) + g("g-legs-b", GOOSE.legsB, G.leg) +
    g("g-tail", GOOSE.tail) + g("g-body", GOOSE.body) + g("g-wing", GOOSE.wing) + g("g-wingup", GOOSE.wingUp) +
    `<g class="g-up">${g("bill-c", GOOSE.billUp)}${g("bill-o", GOOSE.billUpOpen)}${rects(GOOSE.neckUp)}</g>` +
    `<g class="g-charge">${g("bill-c", GOOSE.billCharge)}${g("bill-o", GOOSE.billChargeOpen)}${rects(GOOSE.neckCharge)}</g>` +
    "</svg>";

  Deck.style("uw", `
    .goose { position: absolute; width: 0; height: 0; z-index: 3; pointer-events: none; }
    .goose > svg { position: absolute; left: 0; bottom: 0; translate: -50% 0; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.3)); }
    .goose.flip > svg { scale: -1 1; }
    .goose .g-legs-b, .goose .g-wingup, .goose .g-charge, .goose .bill-o { display: none; }
    .goose.charge .g-up { display: none; }
    .goose.charge .g-charge { display: inline; }
    .goose.honk .bill-c { display: none; }
    .goose.honk .bill-o { display: inline; }
    .goose.walk .g-legs-b, .goose.run .g-legs-b { display: inline; }
    .goose.walk .g-legs-a { animation: gooseA .36s steps(1) infinite; }
    .goose.walk .g-legs-b { animation: gooseB .36s steps(1) infinite; }
    .goose.walk > svg { animation: gooseBob .36s steps(1) infinite; }
    .goose.run .g-legs-a, .goose.run .g-wing { animation: gooseA .2s steps(1) infinite; }
    .goose.run .g-legs-b, .goose.run .g-wingup { display: inline; animation: gooseB .2s steps(1) infinite; }
    .goose.run > svg { animation: gooseBob .2s steps(1) infinite; }
    .goose.float .g-legs-a, .goose.float .g-legs-b { display: none; }
    .goose.float > svg { animation: gooseFloat 1.8s ease-in-out infinite; }
    @keyframes gooseA { 50% { visibility: hidden; } }
    @keyframes gooseB { 0% { visibility: hidden; } 50% { visibility: visible; } }
    @keyframes gooseBob { 50% { translate: -50% -3px; } }
    @keyframes gooseFloat { 50% { translate: -50% 5px; rotate: -3deg; } }

    .uw-honk { position: absolute; left: 0; bottom: var(--hb, 80px); translate: -50% 0; z-index: 40; padding: 3px 9px 5px; white-space: nowrap;
               background: #fffdf6; color: #141414; border: 3px solid #141414; box-shadow: 3px 3px 0 rgba(0,0,0,.4);
               font-family: var(--pixel); font-weight: 700; font-size: 20px; }
    .uw-honk::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -7px; border: 7px solid transparent; border-top-color: #141414; }

    .uw-crest-svg { display: block; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.35)); }
  `);

  window.UW = {
    COLORS: P,
    crest: crestSvg,
    /** Goose markup for scene strings: a positioned anchor at its feet. */
    gooseHtml: (px = 4, cls = "", style = "") => `<div class="goose ${cls}" style="${style}">${gooseSvg(px)}</div>`,
    /** Goose element on a slide (ctx.el wrapper); x/y = feet. */
    goose(ctx, { x = 0, y = 560, px = 5, cls = "", parent } = {}) {
      const e = ctx.el("div", "goose " + cls, gooseSvg(px), parent);
      e.style.setProperty("--hb", GH * px + 14 + "px");
      return ctx.css(e, { left: x + "px", top: y + "px" });
    },
    /** Walk (or run) a goose to x; instant mode just lands there. */
    async waddle(ctx, e, x, ms, mode = "walk") {
      const from = parseFloat(e.style.left) || 0;
      e.classList.toggle("flip", x < from);
      e.classList.add(mode);
      await ctx.anim(e, { left: [from + "px", x + "px"] }, { duration: ms, easing: "linear" });
      e.classList.remove(mode);
    },
    async honk(ctx, e, text = "HONK!", hold = 650) {
      if (ctx.instant) return;
      e.classList.add("honk");
      ctx.sfx("honk");
      const b = ctx.el("div", "uw-honk", text, e);
      await ctx.anim(b, [{ scale: 0.3, opacity: 0 }, { scale: 1.15, opacity: 1 }, { scale: 1, opacity: 1 }], { duration: 220, easing: "steps(4)" });
      await ctx.wait(hold);
      e.classList.remove("honk");
      b.remove();
    },
  };
})();
