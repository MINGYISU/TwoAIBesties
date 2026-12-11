/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Pixel mascot (Clawd-style chunky blob from the reference video), drawn as SVG rects.
   Grid: body x 0..11, y 0..7; 2x2 arm nubs at x -2 / 12; legs y 8..9. Left-eye shapes are defined
   once and mirrored (or shifted) for the right eye. */
(function () {
  const C = {
    body: "#e8937a", hi: "#f3ad95", shade: "#cf7a60",
    eye: "#1c1310", pink: "#ff8fa3", sweat: "#8fd6ff", white: "#ffffff", gold: "#ffd166", teal: "#5fd3c4",
  };

  // Measured from the reference video: body 12x8, eyes 1x2 at cols 2/9, 2x2 arm nubs, stubby legs.
  const mirror = (r) => [12 - r[0] - r[2], r[1], r[2], r[3], r[4]];
  const shift = (r) => [r[0] + 7, r[1], r[2], r[3], r[4]];

  const EYES = {
    normal: { l: [[2, 2, 1, 2]] },
    closed: { l: [[1.5, 3, 2, 1]] },
    flat: { l: [[1, 3, 3, 1]] },
    happy: { l: [[1, 3, 1, 1], [2, 2, 1, 1], [3, 3, 1, 1]] },
    shocked: { l: [[1.5, 1, 2, 3], [1.5, 1, 1, 1, C.white]] },
    dizzy: { l: [[1, 1, 1, 1], [3, 1, 1, 1], [2, 2, 1, 1], [1, 3, 1, 1], [3, 3, 1, 1]] },
    dot: { l: [[2, 3, 1, 1]] },
    sad: { l: [[1, 2, 1, 1], [2, 3, 1, 1], [3, 2, 1, 1]] },
    cry: { l: [[2, 2, 1, 2], [2, 4, 1, 2, C.sweat]] },
    angry: { l: [[1, 1, 1, 1], [2, 2, 1, 1], [2, 3, 1, 1]] },
    heart: { l: [[1, 2, 1, 1, C.pink], [3, 2, 1, 1, C.pink], [1, 3, 3, 1, C.pink], [2, 4, 1, 1, C.pink]] },
    star: { l: [[2, 1, 1, 3, C.gold], [1, 2, 3, 1, C.gold]] },
    side: { l: [[3, 2, 1, 2]], mode: "shift" },
    up: { l: [[2, 1, 1, 2]], mode: "shift" },
    glyph: { l: [[1, 1, 3, 1, C.teal], [2, 2, 1, 1, C.teal], [1, 3, 3, 1, C.teal]] },
  };

  const MOUTHS = {
    talk: [[5, 5, 2, 1]],
    o: [[5, 5, 2, 2]],
    smile: [[4, 5, 1, 1], [5, 6, 2, 1], [7, 5, 1, 1]],
  };

  const ARM_REST_R = [[12, 4, 2, 2]];
  const ARM_UP_R = [[12, 4, 2, 2], [13, 2, 2, 2], [14, 0, 2, 2], [15, -2, 2, 2]];
  const ARM_WAVE_R = [[12, 4, 2, 2], [13, 2, 2, 2], [13, 0, 2, 2], [12, -2, 2, 2]];
  const LEGS_A = [[1, 8, 1, 2], [3, 8, 1, 2], [8, 8, 1, 2], [10, 8, 1, 2]];
  const LEGS_B = [[2, 8, 1, 2], [4, 8, 1, 1], [7, 8, 1, 1], [9, 8, 1, 2]];
  const VB = [-5, -3, 22, 13];

  /* Costumes, in the same grid. front = over the torso (under eyes/mouth), top = hats & eyepatches (over the face),
     arms/legs = sleeve & trouser colors, hat = how many units the hat sticks up (lifts the name tag / bubbles). */
  const K = {
    navy: "#2f3a5c", navyD: "#222a44", ink: "#1d1b22", inkL: "#3a3742", shirt: "#f4efe6", red: "#d94a4a", redD: "#a8333a",
    dress: "#3fb7a8", dressD: "#2a8a7e", gown: "#8a3fb5", gownD: "#5f2a80", brown: "#4a3426", blue: "#3a6ea5",
    pj: "#8fb3ff", pjL: "#c7d8ff",
  };
  const COSTUMES = {
    none: {},
    suit: {
      arms: K.navy, legs: K.navyD,
      front: [[0, 5, 1, 1, K.navy], [11, 5, 1, 1, K.navy], [0, 6, 4, 2, K.navy], [8, 6, 4, 2, K.navy],
        [4, 6, 1, 1, K.shirt], [7, 6, 1, 1, K.shirt], [4, 7, 1, 1, K.navy], [7, 7, 1, 1, K.navy],
        [5, 6, 2, 1, K.redD], [5, 7, 2, 1, K.red], [9, 6, 1.5, 0.6, K.shirt]],
    },
    tux: {
      arms: K.ink, legs: K.ink, hat: 4,
      front: [[0, 6, 4, 2, K.ink], [8, 6, 4, 2, K.ink], [4, 6, 4, 2, K.shirt], [5.75, 7.2, 0.5, 0.5, K.ink],
        [4, 5.5, 1.5, 1.5, K.redD], [6.5, 5.5, 1.5, 1.5, K.redD], [5.5, 5.8, 1, 0.9, K.red]],
      top: [[1, -1, 10, 1, K.ink], [2.5, -5, 7, 4, K.ink], [2.5, -2, 7, 1, K.red], [3, -4.6, 1, 2.4, K.inkL]],
    },
    dress: {
      hat: 1,
      front: [[0, 6, 12, 2, K.dress], [-1, 8, 14, 1, K.dress], [-1, 9, 14, 0.4, K.dressD],
        [2, 6.6, 0.6, 0.6, K.shirt], [6, 7.2, 0.6, 0.6, K.shirt], [9.4, 6.5, 0.6, 0.6, K.shirt], [1, 8.3, 0.6, 0.6, K.shirt], [10.5, 8.3, 0.6, 0.6, K.shirt]],
      top: [[7, -1.5, 2, 2, K.dress], [10, -1.5, 2, 2, K.dress], [9, -1, 1, 1, K.dressD]],
    },
    gown: {
      arms: K.shirt, hat: 1.5,
      front: [[0, 6, 12, 2, K.gown], [-1, 8, 14, 1, K.gown], [-2, 9, 16, 1, K.gown], [-2, 9.6, 16, 0.4, K.gownD],
        [5.5, 6, 1, 1, C.gold], [2, 7.2, 0.6, 0.6, C.gold], [9.4, 6.8, 0.6, 0.6, C.gold], [0.5, 9, 0.6, 0.6, C.gold], [11, 8.4, 0.6, 0.6, C.gold]],
      top: [[3, -0.6, 6, 0.6, C.gold], [3, -1.6, 1, 1, C.gold], [5.5, -2.4, 1, 1.8, C.gold], [8, -1.6, 1, 1, C.gold], [5.75, -1.4, 0.5, 0.5, C.pink]],
    },
    pirate: {
      legs: K.brown, hat: 2,
      front: [[0, 6, 12, 1, K.shirt], [0, 7, 12, 1, K.red]],
      top: [[-1, -1, 14, 1, K.ink], [1, -3, 10, 2, K.ink], [-1, -2, 1, 1, K.ink], [12, -2, 1, 1, K.ink], [1, -3, 10, 0.4, C.gold],
        [5, -2.4, 2, 1, K.shirt], [5.4, -2.2, 0.4, 0.4, K.ink], [6.2, -2.2, 0.4, 0.4, K.ink],
        [1, 1.5, 3, 2.5, K.ink], [4, 1, 1.5, 0.5, K.ink], [5.5, 0.5, 1.5, 0.5, K.ink], [7, 0, 1.5, 0.5, K.ink]],
    },
    deckhand: {
      legs: K.brown, hat: 0.5,
      front: [[0, 6, 12, 1, K.shirt], [0, 7, 12, 1, K.blue]],
      top: [[0, -1, 12, 1.6, K.red], [12, -0.6, 1, 1, K.red], [13, 0.2, 1, 1.4, K.redD],
        [2, -0.6, 0.6, 0.6, K.shirt], [5.5, -0.2, 0.6, 0.6, K.shirt], [9, -0.6, 0.6, 0.6, K.shirt], [-0.7, 3, 0.7, 0.9, C.gold]],
    },
    pajamas: {
      arms: K.pj, legs: K.pj, hat: 3,
      front: [[0, 6, 12, 2, K.pj], [2, 6, 0.6, 2, K.pjL], [5.7, 6, 0.6, 2, K.pjL], [9.4, 6, 0.6, 2, K.pjL]],
      top: [[2, -2, 9, 1, K.pj], [5, -3, 6, 1, K.pj], [9, -4, 3, 1, K.pj], [12, -3.6, 1, 1.4, K.pj],
        [0, -1, 12, 1, K.pjL], [12, -2.6, 1.6, 1.6, K.shirt]],
    },
    // Waterloo black & gold: gown with gold hood stripes, gold-tasselled cap.
    grad: {
      hat: 2, arms: K.ink,
      front: [[0, 6, 12, 2, K.ink], [0, 6, 12, 0.4, C.gold], [2.5, 6, 1, 2, C.gold], [8.5, 6, 1, 2, C.gold]],
      top: [[2, -1.5, 8, 1.5, K.ink], [-1.5, -2.5, 15, 1, K.ink], [5.5, -3, 1, 0.5, C.gold], [11.5, -2, 0.5, 2.5, C.gold], [11.2, 0.3, 1.1, 1, C.gold]],
    },
  };

  const rectsSvg = (list, color) =>
    list.map((r) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${r[4] || color}"/>`).join("");
  const g = (cls, list, color) => `<g class="${cls}">${rectsSvg(list, color)}</g>`;

  function buildSvg(scale, bodyColor, costume) {
    const body = bodyColor || C.body;
    const cos = COSTUMES[costume] || COSTUMES.none;
    const arms = cos.arms || body, legs = cos.legs || body;
    const vb = VB;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${vb[2] * scale}" height="${vb[3] * scale}" viewBox="${vb.join(" ")}">
      ${g("legs legs-a", LEGS_A, legs)}
      ${g("legs legs-b", LEGS_B, legs)}
      ${g("armL arm-rest", ARM_REST_R.map(mirror), arms)}
      ${g("armR arm-rest", ARM_REST_R, arms)}
      ${g("armL arm-up", ARM_UP_R.map(mirror), arms)}
      ${g("armR arm-up", ARM_UP_R, arms)}
      ${g("armL arm-wave", ARM_WAVE_R.map(mirror), arms)}
      ${g("armR arm-wave", ARM_WAVE_R, arms)}
      <g class="torso"><rect x="0" y="0" width="12" height="8" fill="${body}"/>
        <rect x="0" y="0" width="12" height="1" fill="${C.hi}" opacity=".6"/>
        <rect x="0" y="7" width="12" height="1" fill="${C.shade}" opacity=".7"/></g>
      ${cos.front ? g("costume cos-front", cos.front) : ""}
      ${g("blush", [[0.5, 4, 2, 1], [9.5, 4, 2, 1]], C.pink)}
      <g class="eyes"></g>
      ${g("mouth talk", MOUTHS.talk, C.eye)}
      ${g("mouth o", MOUTHS.o, C.eye)}
      ${g("mouth smile", MOUTHS.smile, C.eye)}
      ${cos.top ? g("costume cos-top", cos.top) : ""}
      ${g("sweat", [[11, -3, 1, 1], [10.5, -2, 2, 2]], C.sweat)}
    </svg>`;
  }

  const STATES = ["idle", "talk", "walk", "shake", "float", "vibrate", "glitch", "sleep"];
  // Gushing eyes trigger the little side-to-side "crab dance" so mutual-compliment beats read at a glance.
  const GUSH_EYES = ["heart", "star", "happy"];

  class Mascot {
    constructor(opts = {}) {
      this.o = Object.assign(
        { name: "", tag: "orange", x: 640, y: 560, scale: 13, flip: false, eyes: "normal", state: "idle", showTag: true, voice: 1, color: null, costume: "none" },
        opts
      );
      const el = (this.el = document.createElement("div"));
      el.className = "mascot tag-" + this.o.tag;
      el.style.setProperty("--u", this.o.scale + "px");
      el.style.setProperty("--blink-delay", (-Math.random() * 4).toFixed(2) + "s");
      this.anchor = document.createElement("div");
      this.anchor.className = "m-anchor";
      this.hop = document.createElement("div");
      this.hop.className = "m-hop";
      this.hop.style.position = "relative";
      this.body = document.createElement("div");
      this.body.className = "m-body";
      this.costume(this.o.costume);
      this.tagEl = document.createElement("div");
      this.tagEl.className = "m-tag";
      this.tagEl.textContent = I18n.t(this.o.name);
      this.hop.append(this.tagEl, this.body);
      this.shadow = document.createElement("div");
      this.shadow.className = "m-shadow";
      this.anchor.append(this.shadow, this.hop);
      el.append(this.anchor);

      this.voice = this.o.voice;
      this.place(this.o.x, this.o.y);
      this.eyes(this.o.eyes);
      this.state(this.o.state);
      this.flip(this.o.flip);
      this.showTag(this.o.showTag && !!this.o.name);
      if (this.o.parent) this.o.parent.appendChild(el);
    }
    place(x, y) {
      this.x = x;
      this.y = y;
      this.el.style.left = x + "px";
      this.el.style.top = y + "px";
      return this;
    }
    // Swap outfits (see Mascot.COSTUMES). Rebuilds the SVG, keeping the current eyes and any inline svg style (e.g. filters).
    costume(name) {
      if (!COSTUMES[name]) name = "none";
      const style = this.svg ? this.svg.getAttribute("style") : null;
      this.body.innerHTML = buildSvg(this.o.scale, this.o.color, name);
      this.svg = this.body.querySelector("svg");
      if (style) this.svg.setAttribute("style", style);
      this.eyesG = this.svg.querySelector(".eyes");
      if (this.currentEyes) this.eyes(this.currentEyes);
      this.el.style.setProperty("--hat", COSTUMES[name].hat || 0);
      this.el.dataset.costume = name;
      this.currentCostume = name;
      return this;
    }
    eyes(name) {
      const v = EYES[name] || EYES.normal;
      const right = v.l.map(v.mode === "shift" ? shift : mirror);
      this.eyesG.innerHTML = rectsSvg(v.l.concat(right), C.eye);
      this.el.classList.toggle("no-blink", name !== "normal");
      this.currentEyes = name;
      if (this.danceMode == null) this.el.classList.toggle("dance", GUSH_EYES.includes(name));
      return this;
    }
    // dance(true/false) forces the crab dance on/off; dance(null) returns to following the eyes.
    dance(on) {
      this.danceMode = on == null ? null : !!on;
      this.el.classList.toggle("dance", on == null ? GUSH_EYES.includes(this.currentEyes) : !!on);
      return this;
    }
    state(s) {
      STATES.forEach((k) => this.el.classList.remove(k));
      if (s) this.el.classList.add(s);
      this.currentState = s;
      return this;
    }
    set(cls, on = true) {
      this.el.classList.toggle(cls, on);
      return this;
    }
    arm(side, mode = "rest") {
      ["up", "wave"].forEach((m) => this.el.classList.remove(`arm${side}-${m}`));
      if (mode !== "rest") this.el.classList.add(`arm${side}-${mode}`);
      return this;
    }
    mouth(mode) {
      ["o", "smile"].forEach((m) => this.el.classList.remove("mouth-" + m));
      if (mode) this.el.classList.add("mouth-" + mode);
      return this;
    }
    talking(on) {
      this.el.classList.toggle("talking", on);
      return this;
    }
    flip(on) {
      this.el.classList.toggle("flip", !!on);
      this.flipped = !!on;
      return this;
    }
    showTag(on) {
      this.tagEl.classList.toggle("hidden", !on);
      return this;
    }
    emote(text) {
      if (this.emoteEl) this.emoteEl.remove();
      this.emoteEl = null;
      if (text) {
        this.emoteEl = document.createElement("div");
        this.emoteEl.className = "m-emote";
        this.emoteEl.textContent = text;
        this.hop.appendChild(this.emoteEl);
      }
      return this;
    }
    get width() {
      return VB[2] * this.o.scale;
    }
    get height() {
      return VB[3] * this.o.scale;
    }
  }

  Mascot.EYES = Object.keys(EYES);
  Mascot.STATES = STATES;
  Mascot.COSTUMES = Object.keys(COSTUMES);
  Mascot.COLORS = C;
  window.Mascot = Mascot;
})();
