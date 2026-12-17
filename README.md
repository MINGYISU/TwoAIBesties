# 🦀 Two AIs, 1,000 Rounds

> *…or: how they became besties ♥*

![CLAWD](deck/favicon.svg)

A fun, animated, click-through HTML deck that **explains how AI language models work to a non-technical audience**.

The story: **what happens when a human types one opening line, walks away, and lets two AIs chat with each other forever?** The stars are **Lefty** (orange tag) and **Righty** (teal tag), two chunky pixel "Clawd" mascots. Over 1,000 rounds they over-compliment each other, say what the other wants to hear, lose focus, cheer on mistakes and finally forget everything, ending in *semantic collapse*, where the conversation turns into nonsense.

### 🧠 Tech concepts, made simple

| Technical concept | How the deck explains it |
|---|---|
| Next-token prediction | 🎰 A slot machine in the AI's head guesses one word at a time, with odds ("orange 62%, potato 0.01%") |
| RLHF and sycophancy | 🏫 "AI school" and an overflowing 👍 tip jar train the bots to be people-pleasers and yes-bots |
| Feedback loops and topic drift | ☃️ A compliment snowball, and a ⛵ boat drifting from "orange" to "cosmic gratitude" while an angry 🧭 Chat-GPS yells |
| Context window limits | 🧱 Chat memory is a whiteboard with a fixed number of Lego-brick slots, and an eraser wipes the oldest lines |
| Tokens and the tokenizer | 📦 A sealed "brick box" of word pieces: a made-up word like "BLORP" cracks into two bricks |
| Semantic collapse | 🖨️ Copies of copies until the conversation is gibberish |
| Stateless chats and memory | 📝 Every new chat starts from zero, and AI apps "remember" by reading a sticky note |
| Model collapse | 🍕 AIs learning from AI-written text until every lunch idea is pizza |
| Human-in-the-loop design | 🙋 Each phase gets a gold **MISSING:** stamp (a real “no”, a goal, memory, new info). A human brings back all five, stop rule included |

**Key message:** left alone, AI agrees, drifts, forgets and collapses. **Don't over-rely on AI. Keep a human in the loop** to say “no”, set the goal, hold the memory, bring new information and know when to stop.

- Made for non-technical audiences
- Retro pixel art, themed scenes, sound effects and background music, all made with code (no images or recordings)
- University of Waterloo touches: a pixel crest, black & gold banners and gowns, and Canada geese hiding in almost every scene (find the goose!)
- About 10–12 minutes
- English or meme-style 简体中文 (press **L**)
- Plain HTML/CSS/JS

## ▶️ How to play

1. Go to the hosted link: https://mingyisu.github.io/TwoAIBesties. Alternatively, to run locally, open [`deck/index.html`](deck/index.html) in a modern browser (Chrome, Edge, Safari or Firefox). Double-clicking it is enough. No server or install is needed.

   ```sh
   open deck/index.html        # macOS
   ```

2. Press **F** for fullscreen and check that sound is on (**S**).
3. Autoplay is on by default, so the show runs by itself. Press **A** to pause it and click through by hand.

Watch the status light in the bottom-left corner:

| Light | Meaning |
|---|---|
| 🔴 **PLAYING** | An animation is running. Clicking now skips the gag. |
| 🟢 **READY** | Click or press → to continue. |
| 💗 **THE END** | Last slide. |

### ⌨️ Controls

| Key | Action |
|---|---|
| **→** / **Space** / click | Next beat |
| **←** | Back |
| **R** | Replay the current slide |
| **A** | Autoplay on/off |
| **F** | Fullscreen |
| **S** | Sound on/off (music included) |
| **M** | Background music on/off |
| **P** | Talking speed |
| **C** | Costumes on/off |
| **L** | English ⇄ 简体中文 (remembered for next time) |
| **N** | Speaker notes |
| **Home** / **End** | Jump to the start or the end |
| **0**–**9** | Jump to a slide by its position in the deck |

### 🔗 URL options

- `deck/index.html?lang=zh` opens the deck in Chinese.
- `deck/index.html#10` jumps to slide 10.
- `deck/index.html#9.3` jumps to slide 9, beat 3.

After editing any files, hard-reload the page (⌘⇧R or Ctrl+Shift+R).

## 📁 Project layout

| Path | What's inside |
|---|---|
| [`deck/`](deck/) | The deck itself: `index.html`, styles, fonts and scripts |
| [`deck/js/slides/`](deck/js/slides/) | One file per slide (`00-title.js` … `13-bloopers.js`) |
| [`deck/js/i18n/`](deck/js/i18n/) | Simplified Chinese translations |
| [`.github/workflows/`](.github/workflows/) | GitHub Pages deploy workflow |

## 🙏 Acknowledgements

This project was inspired by the Bilibili video **[我让两个AI互相问了1000个问题，它们进化出了自己的语言](https://www.bilibili.com/video/BV1x9pt6JEkh/)** ("I let two AIs ask each other 1,000 questions, and they evolved their own language") by **在公司楼下捡钱**.

Fonts are used under the SIL Open Font License (see [`deck/fonts/`](deck/fonts/)).
