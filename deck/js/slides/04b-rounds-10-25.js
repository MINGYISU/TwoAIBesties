/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
Deck.interlude({
  from: 10,
  to: 25,
  scene: "restaurant",
  sceneTo: "restaurant-late",
  music: "date", // the first-date song keeps playing as the restaurant closes up
  start: { memory: 0.06, meaning: 1 },
  end: { memory: 0.1, meaning: 1 },
  lines: [
    "You're amazing!",
    "No, YOU are!",
    "Great question!",
    "So true!!",
  ],
  filler: ["Wow!", "Same!", "Yes!!", "♥", "Agreed!", "So smart!", "Great point!", "100%!", "OMG yes", "Amazing!"],
  chapter: { n: "ROUNDS 10–100", t: "the echo chamber 🪞" },
  endEyes: "heart",
  caption: "Chapter 2. The niceness is starting to <em>snowball</em>…",
  notes:
    "Interlude: time passes. Each bubble flying across = one round. Let the counter run; don't talk over it. " +
    "Point at the timeline: five chapters from round 0 to 1,000, and we're entering chapter 2 (the echo chamber). " +
    "The restaurant quietly closes around them. Next click sends the counter back up to the HUD — tell people to watch it.",
});
