/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Shared visual effects reused across slides. */
(function () {
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }

  const Fx = {
    rng,

    /** Deterministic 5x5 pixel "alien word" glyph (mirrored like a space invader). */
    glyphSvg(seed, color = "#5fd3c4") {
      const r = rng(seed + 7);
      const cells = new Set();
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 3; x++)
          if (r() < 0.48) {
            cells.add(x + "," + y);
            cells.add(4 - x + "," + y);
          }
      if (cells.size < 6) ["2,0", "2,2", "2,4", "1,1", "3,1", "0,3", "4,3"].forEach((c) => cells.add(c));
      const rects = [...cells].map((c) => {
        const [x, y] = c.split(",");
        return `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
      });
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 5" shape-rendering="crispEdges">${rects.join("")}</svg>`;
    },

    glyphImg(seed, color, size = 28) {
      const src = "data:image/svg+xml," + encodeURIComponent(Fx.glyphSvg(seed, color));
      return `<img class="glyph" src="${src}" width="${size}" height="${size}" alt="">`;
    },

    glyphWord(seeds, color, size) {
      return seeds.map((s) => Fx.glyphImg(s, color, size)).join("");
    },

    /** One glyph flying out of a mascot's head along an arc, then fading. Not tracked by ctx (pure ambience). */
    flyGlyph(root, from, { color, size = 30, dx = 0, dy = -260, dur = 1800, seed = Math.random() * 1e6 } = {}) {
      const g = document.createElement("div");
      g.className = "glyph-fly";
      g.innerHTML = Fx.glyphImg(Math.floor(seed), color, size);
      g.style.left = from.x - size / 2 + "px";
      g.style.top = from.y - size / 2 + "px";
      root.appendChild(g);
      const midX = dx * 0.5 + (Math.random() - 0.5) * 120;
      const a = g.animate(
        [
          { transform: "translate(0,0) scale(.3)", opacity: 0 },
          { transform: `translate(${midX}px, ${dy * 0.7}px) scale(1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) scale(.9)`, opacity: 0 },
        ],
        { duration: dur, easing: "ease-out", fill: "both" }
      );
      a.finished.then(() => g.remove(), () => {});
      return g;
    },
  };

  window.Fx = Fx;
})();
