/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Tiny runtime translation layer.
   English strings stay in the slide sources and act as the dictionary keys; Simplified Chinese lives in js/i18n/zh-*.js
   (`I18n.add({ "English": "中文" })`). Every text sink in the engine (ctx.el / type / say / caption, notes, titles, tags)
   calls I18n.t(): an exact-match lookup first, then a per-text-node lookup for HTML, and finally the English original,
   so an untranslated string simply stays English. Dynamic strings use {placeholders}: I18n.t("Round {n}", { n }). */
(function () {
  const LANGS = ["en", "zh"];
  const q = new URLSearchParams(location.search).get("lang");
  const saved = (() => {
    try { return localStorage.getItem("deck.lang"); } catch (e) { return null; }
  })();
  const dict = {};
  const CJK = /[\u3400-\u9fff\uff00-\uffef]/;
  const WORD = /[A-Za-z]{2,}/;

  const I18n = (window.I18n = {
    lang: LANGS.includes(q) ? q : LANGS.includes(saved) ? saved : "en",
    /** English strings that reached a sink without a Chinese entry (only filled while lang is zh). */
    missing: new Set(),
    /** Every distinct string seen at a sink (opt-in, used by the extraction script). */
    seen: null,
    add(entries) {
      Object.assign(dict, entries);
    },
    set(lang) {
      if (!LANGS.includes(lang)) return;
      this.lang = lang;
      try { localStorage.setItem("deck.lang", lang); } catch (e) {}
      this.apply();
    },
    get zh() {
      return this.lang === "zh";
    },
    t(s, vars) {
      if (s == null || s === "") return s;
      s = String(s);
      if (this.seen) this.seen.add(s);
      let out = s;
      if (this.lang === "zh") {
        out = dict[s];
        if (out == null) {
          if (!/[A-Za-z]/.test(s)) out = s;
          else {
            let hit = false;
            out = s
              .split(/(<[^>]+>)/)
              .map((part) => {
                if (part.startsWith("<") || !/\S/.test(part)) return part;
                const m = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
                const r = dict[m[2]];
                if (r != null) {
                  hit = true;
                  return m[1] + r + m[3];
                }
                if (WORD.test(part) && !CJK.test(part)) this.missing.add(m[2]);
                return part;
              })
              .join("");
            const plain = s.replace(/<[^>]*>/g, "");
            if (!hit && WORD.test(plain) && !CJK.test(plain)) this.missing.add(s);
          }
        }
      }
      return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : out;
    },
    /** Clock label for t minutes since midnight: "9:00 PM", or "晚上9:00" in Chinese. */
    clock(t) {
      const h24 = Math.floor(t / 60) % 24;
      const mm = String(Math.floor(t % 60)).padStart(2, "0");
      const h12 = h24 % 12 || 12;
      if (!this.zh) return `${h12}:${mm} ${h24 < 12 ? "AM" : "PM"}`;
      return `${h24 < 6 ? "凌晨" : h24 < 12 ? "早上" : h24 < 18 ? "下午" : "晚上"}${h12}:${mm}`;
    },
    /** Re-label the static markup in index.html (anything tagged data-i18n / data-i18n-title). */
    apply() {
      document.documentElement.lang = this.zh ? "zh-Hans" : "en";
      document.body.classList.toggle("lang-zh", this.zh);
      document.querySelectorAll("[data-i18n]").forEach((e) => {
        if (e.dataset.en == null) e.dataset.en = e.innerHTML;
        e.innerHTML = this.t(e.dataset.en);
      });
      document.querySelectorAll("[data-i18n-title]").forEach((e) => {
        if (e.dataset.enTitle == null) e.dataset.enTitle = e.title;
        e.title = this.t(e.dataset.enTitle);
      });
      document.title = this.t("Two AIs, 1,000 Rounds");
    },
  });
})();
