/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Watermark: authorship marks that are (nearly) invisible during the show.
   - a faint diagonal tile of the author line across the whole stage,
   - a tiny low-contrast signature tucked into a different spot on every slide (Deck.watermark, called by engine.js build()),
   - Deck.credits + a console signature for anyone poking at the code.
   Press W to reveal every mark at once (and again to hide them). */
(function () {
  const AUTHOR = "Mingyi Su";
  const ORG = "University of Waterloo IST";
  const LINE = `${AUTHOR} · ${ORG}`;
  // Tiny goose silhouette (head, neck, body, tail) that trails the signature.
  const GOOSE =
    '<svg class="wm-goose" viewBox="0 0 13 9" width="13" height="9" shape-rendering="crispEdges" fill="currentColor">' +
    '<rect x="8" y="0" width="3" height="1"/><rect x="11" y="0.5" width="2" height="0.8"/><rect x="8" y="1" width="1.5" height="4"/>' +
    '<rect x="2" y="4" width="8" height="3"/><rect x="0" y="4" width="2" height="1.5"/><rect x="4" y="7" width="1" height="2"/><rect x="7" y="7" width="1" height="2"/></svg>';

  Deck.credits = Object.freeze({ title: "Two AIs, 1,000 Rounds", author: AUTHOR, org: ORG, year: 2026 });

  const tile =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="260">` +
        `<text x="20" y="150" transform="rotate(-18 260 130)" fill="#fff" ` +
        `font-family="monospace" font-size="15" letter-spacing="2">${LINE}</text></svg>`
    );

  Deck.style(
    "watermark",
    `
    #wm-tile { position: absolute; inset: 0; z-index: 49; pointer-events: none;
      background: url("${tile}") repeat; opacity: .022; mix-blend-mode: overlay; transition: opacity .3s; }
    .wm-tag { position: absolute; z-index: 1; pointer-events: none; user-select: none; white-space: nowrap;
      font-family: var(--pixel); font-size: 8px; letter-spacing: 1px; color: #fff; opacity: .07;
      mix-blend-mode: overlay; transition: opacity .3s, color .3s; }
    .wm-tag .wm-goose { position: static; display: inline-block; margin-left: 4px; width: 1.3em; height: .9em; vertical-align: -1px; }
    body.wm-reveal #wm-tile { opacity: .35; mix-blend-mode: normal; }
    body.wm-reveal .wm-tag { opacity: 1; color: var(--yellow, #ffd166); mix-blend-mode: normal; z-index: 99;
      font-size: 12px; text-shadow: 0 1px 0 #000; }
  `
  );

  // Out-of-the-way spots on the 1280×680 slide area (clear of the caption, status light and progress line).
  const SPOTS = [
    { left: "16px", top: "10px" },
    { right: "16px", top: "10px" },
    { left: "16px", top: "330px" },
    { right: "16px", top: "330px" },
    { left: "260px", top: "12px" },
    { right: "260px", top: "12px" },
    { left: "16px", bottom: "48px" },
    { right: "16px", bottom: "48px" },
  ];

  /** Sign a freshly built slide; the spot rotates with the slide index so every slide is marked somewhere different. */
  Deck.watermark = (root, idx) => {
    const tag = document.createElement("div");
    tag.className = "wm-tag";
    tag.setAttribute("aria-hidden", "true");
    tag.dataset.author = AUTHOR;
    tag.dataset.org = ORG;
    tag.textContent = `© ${AUTHOR} · UWaterloo IST`;
    tag.insertAdjacentHTML("beforeend", GOOSE);
    Object.assign(tag.style, SPOTS[idx % SPOTS.length]);
    root.appendChild(tag);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const stage = document.getElementById("stage");
    if (stage && !document.getElementById("wm-tile")) {
      const t = document.createElement("div");
      t.id = "wm-tile";
      t.setAttribute("aria-hidden", "true");
      t.title = LINE;
      stage.appendChild(t);
    }
    console.log(
      `%c🦀 Two AIs, 1,000 Rounds%c\n© 2026 ${AUTHOR} · ${ORG}`,
      "font: bold 14px monospace; color: #e8937a",
      "font: 12px monospace; color: #5fd3c4"
    );
  });

  document.addEventListener("keydown", (e) => {
    if ((e.key === "w" || e.key === "W") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      document.body.classList.toggle("wm-reveal");
    }
  });
})();
