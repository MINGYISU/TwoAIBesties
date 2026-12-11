/* Two AIs, 1,000 Rounds · © 2026 Mingyi Su · University of Waterloo IST */
/* Background scenes. A slide opts in with `scene: "name"`; the engine paints it behind everything.
   Slide area is 1280×680; mascots usually stand at y≈560, so floors start around y 530. */
// What Lefty & Righty wear in each scene (see Mascot.COSTUMES; slides can override with `costumes`).
Object.assign(Deck.costumes, {
  marquee: { Lefty: "tux", Righty: "gown" },
  bedroom: { Lefty: "pajamas", Righty: "pajamas" },
  restaurant: { Lefty: "suit", Righty: "dress" },
  "restaurant-late": { Lefty: "suit", Righty: "dress" },
  ocean: { Lefty: "pirate", Righty: "deckhand" },
  classroom: { Lefty: "grad", Righty: "grad" },
  copyroom: { Lefty: "suit", Righty: "suit" },
  "bedroom-morning": { Lefty: "pajamas", Righty: "pajamas" },
  office: { Lefty: "suit", Righty: "suit" },
});
Deck.style("scenes", `
  /* Depth of field: everything painted BEFORE .dof (walls, windows, posters, signs…) is out of focus, and the mask fades
     the blur out across the floor, so only the mascots' plane is sharp. Things AFTER .dof:
     .mid  = furniture standing on the floor, just slightly soft;
     .rack = story props on the wall, blurred like the wall until a slide racks focus to them (ctx.focus). */
  .scene { --dof: blur(3.5px) saturate(.8) brightness(.93); --dof-a: 470px; --dof-b: 610px; }
  .scene .dof { inset: 0; -webkit-backdrop-filter: var(--dof); backdrop-filter: var(--dof);
                -webkit-mask: linear-gradient(#000 var(--dof-a), transparent var(--dof-b)); mask: linear-gradient(#000 var(--dof-a), transparent var(--dof-b)); }
  .scene .rack { filter: var(--dof); transition: filter .6s ease; }
  .scene .rack.focus { filter: blur(0) saturate(1) brightness(1); }
  .scene .mid { filter: blur(1.3px); transition: filter .6s ease; }
  .scene .mid.focus { filter: blur(0); }
  .scene .prop.mid { filter: blur(1.3px) drop-shadow(4px 4px 0 rgba(0,0,0,.4)); }

  .scene .wall { inset: 0; }
  .scene .floor { left: 0; right: 0; bottom: 0; }

  /* theater */
  .scene .drape { top: 0; width: 200px; height: 640px;
                  background: repeating-linear-gradient(90deg, #5e0f1b 0 6px, #a3202f 6px 22px, #c73a48 22px 28px, #8e1b2a 28px 40px); }
  .scene .drape.l { left: 0; clip-path: polygon(0 0, 100% 0, 92% 42%, 52% 60%, 72% 100%, 0 100%); }
  .scene .drape.r { right: 0; clip-path: polygon(0 0, 100% 0, 100% 100%, 28% 100%, 48% 60%, 8% 42%); }
  .scene .tie { width: 54px; height: 18px; border-radius: 9px; background: #ffd166; box-shadow: 0 3px 0 #a77a1f; top: 375px; }
  .scene .valance { left: 0; right: 0; top: 0; height: 52px; border-bottom: 6px solid #ffd166;
                    background: repeating-linear-gradient(90deg, #7a1424 0 20px, #a3202f 20px 40px); }
  .scene .scallop { left: 0; right: 0; top: 58px; height: 26px;
                    background: radial-gradient(circle at 50% 0, #8e1b2a 0 26px, transparent 27px) 0 0 / 64px 26px repeat-x; }
  .scene .boards { left: 0; right: 0; top: 548px; bottom: 0; border-top: 6px solid #c48a52;
                   background: repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 3px, transparent 3px 110px), linear-gradient(#93592f, #4e2e1a); }
  .scene .bulbs { left: 128px; top: 18px; width: 1024px; height: 340px;
                  background:
                    radial-gradient(circle, #ffe08a 0 5px, rgba(255,224,138,.3) 6px 9px, transparent 10px) 0 0 / 34px 20px repeat-x,
                    radial-gradient(circle, #ffe08a 0 5px, rgba(255,224,138,.3) 6px 9px, transparent 10px) 0 100% / 34px 20px repeat-x,
                    radial-gradient(circle, #ffe08a 0 5px, rgba(255,224,138,.3) 6px 9px, transparent 10px) 0 0 / 20px 34px repeat-y,
                    radial-gradient(circle, #ffe08a 0 5px, rgba(255,224,138,.3) 6px 9px, transparent 10px) 100% 0 / 20px 34px repeat-y;
                  animation: bulbs 1s steps(1) infinite; }
  .scene .bulbs.b2 { background-position: 17px 0, 17px 100%, 0 17px, 100% 17px; animation-delay: -.5s; }
  .scene .marquee { left: 150px; top: 38px; width: 980px; height: 300px; box-sizing: border-box;
                    border: 8px solid #c9962e; background: rgba(29,14,18,.9); box-shadow: 0 0 0 4px #5a3b10, 0 0 60px rgba(255,209,102,.15); }
  @keyframes bulbs { 50% { opacity: .2; } }

  /* windows */
  .scene .win { overflow: hidden; box-sizing: border-box; border: 10px solid #6b4128; box-shadow: 6px 6px 0 rgba(0,0,0,.35);
                background: radial-gradient(circle, #fff 0 1px, transparent 2px) 0 0 / 37px 29px, linear-gradient(#0b1030, #2a2b5e 85%); }
  .scene .win .moon { right: 22px; top: 18px; width: 38px; height: 38px; border-radius: 50%; background: #fff3c4; box-shadow: 0 0 18px #fff3c4; }
  .scene .win .city { left: 0; right: 0; bottom: 0; height: 52%;
                      background: radial-gradient(#ffd166 0 2px, transparent 3px) 4px 6px / 14px 16px, #141428;
                      clip-path: polygon(0 40%, 16% 40%, 16% 12%, 32% 12%, 32% 55%, 46% 55%, 46% 0, 62% 0, 62% 35%, 78% 35%, 78% 20%, 100% 20%, 100% 100%, 0 100%); }
  .scene .win .bars { inset: 0;
                      background: linear-gradient(90deg, transparent calc(50% - 4px), #6b4128 0 calc(50% + 4px), transparent 0),
                                  linear-gradient(transparent calc(50% - 4px), #6b4128 0 calc(50% + 4px), transparent 0); }

  /* 3 AM bedroom */
  .scene .night { inset: 0; background: radial-gradient(ellipse at 50% 40%, #1f2742, #0c0f1d 75%); }
  .scene .carpet { left: 0; right: 0; top: 526px; bottom: 0; border-top: 4px solid #3b2f55;
                   background: radial-gradient(circle, rgba(255,255,255,.05) 0 2px, transparent 3px) 0 0 / 24px 24px, linear-gradient(#2a2140, #17122a); }
  .scene .clock { right: 120px; top: 70px; padding: 8px 16px; background: #120c0c; border: 4px solid #3a3030; border-radius: 8px;
                  font-family: var(--pixel); font-weight: 700; font-size: 34px; color: #ff4d4d; text-shadow: 0 0 10px #ff4d4d; }
  .scene .prop { font-size: 64px; line-height: 1; filter: drop-shadow(4px 4px 0 rgba(0,0,0,.4)); }

  /* fighting-game arena */
  .scene .sky { left: 0; right: 0; top: 0; height: 470px; background: linear-gradient(#1a1035 0%, #4a1f55 38%, #b8406a 72%, #f0a35e 100%); }
  .scene .sun { left: 520px; top: 240px; width: 240px; height: 240px; border-radius: 50%; background: linear-gradient(#ffd166, #ff8fa3);
                -webkit-mask: linear-gradient(#000 0 50%, transparent 0), repeating-linear-gradient(#000 0 12px, transparent 12px 20px);
                mask: linear-gradient(#000 0 50%, transparent 0), repeating-linear-gradient(#000 0 12px, transparent 12px 20px); }
  .scene .skyline { left: 0; right: 0; top: 360px; height: 112px; background: #2a1233;
                    clip-path: polygon(0 60%, 6% 60%, 6% 30%, 12% 30%, 12% 50%, 19% 50%, 19% 10%, 25% 10%, 25% 45%, 33% 45%, 33% 70%, 40% 70%, 40% 35%,
                      47% 35%, 47% 75%, 55% 75%, 55% 40%, 61% 40%, 61% 20%, 68% 20%, 68% 55%, 75% 55%, 75% 25%, 81% 25%, 81% 5%, 87% 5%, 87% 50%,
                      94% 50%, 94% 30%, 100% 30%, 100% 100%, 0 100%); }
  .scene .grid { left: -300px; right: -300px; top: 470px; height: 460px; transform-origin: 50% 0; transform: perspective(240px) rotateX(58deg);
                 background: repeating-linear-gradient(90deg, rgba(255,143,163,.55) 0 3px, transparent 3px 80px),
                             repeating-linear-gradient(0deg, rgba(255,143,163,.55) 0 3px, transparent 3px 60px), #1a0d24;
                 animation: gridRun 1.2s linear infinite; }
  @keyframes gridRun { to { background-position: 0 0, 0 60px, 0 0; } }

  /* restaurant */
  .scene .paper { left: 0; right: 0; top: 0; height: 440px;
                  background: radial-gradient(circle at 15px 15px, rgba(255,209,102,.12) 0 3px, transparent 4px) 0 0 / 60px 60px,
                              repeating-linear-gradient(90deg, #4f2b29 0 30px, #5a322f 30px 60px); }
  .scene .wainscot { left: 0; right: 0; top: 440px; height: 90px; border-top: 8px solid #7a4a2c;
                     background: repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 3px, transparent 3px 120px), linear-gradient(#5a3520, #3d2414); }
  .scene .tiles { left: 0; right: 0; top: 530px; bottom: 0; box-shadow: inset 0 14px 18px -8px rgba(0,0,0,.6);
                  background: conic-gradient(#4a3631 25%, #2a1e1b 0 50%, #4a3631 0 75%, #2a1e1b 0) 0 0 / 64px 64px; }
  .scene .lamp { top: 0; width: 0; height: 0; }
  .scene .lamp .cord { left: -2px; top: 0; width: 4px; height: 64px; background: #1a1210; }
  .scene .lamp .shade { left: -42px; top: 60px; width: 84px; height: 36px; border-radius: 42px 42px 4px 4px; background: #c9962e; box-shadow: inset 0 -6px 0 #a77a1f; }
  .scene .lamp .glow { left: -170px; top: 90px; width: 340px; height: 260px;
                       background: radial-gradient(ellipse 50% 40% at 50% 0, rgba(255,214,140,.22), transparent 70%); }
  .scene .chalk { right: 60px; top: 104px; width: 200px; padding: 10px 8px 12px; box-sizing: border-box; text-align: center;
                  background: #24302a; border: 8px solid #7a4a2c; box-shadow: 6px 6px 0 rgba(0,0,0,.35);
                  font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 21px; line-height: 1.25; color: #f3e6dc; }
  .scene .chalk * { position: static; }
  .scene .chalk u { text-decoration: none; color: var(--yellow); font-size: 16px; letter-spacing: 1px; }
  .scene .dim { inset: 0; background: rgba(8,12,40,.38); }
  /* ocean */
  .scene .osky { left: 0; right: 0; top: 0; height: 440px; background: linear-gradient(#4a9be0 0%, #8fcdf2 62%, #ffe2b0 100%); }
  .scene .osun { left: 820px; top: 70px; width: 96px; height: 96px; border-radius: 50%; background: #fff4b8;
                 box-shadow: 0 0 0 12px rgba(255,244,184,.35), 0 0 70px rgba(255,244,184,.8); }
  .scene .cloud { left: 1350px; width: 110px; height: 30px; border-radius: 16px; background: #fff; opacity: .92;
                  box-shadow: 30px -16px 0 2px #fff, 64px -6px 0 0 #fff; animation: cloudDrift 70s linear infinite; }
  @keyframes cloudDrift { to { transform: translateX(-1550px); } }
  .scene .sea { left: 0; right: 0; top: 440px; bottom: 0; background: linear-gradient(#3b8fc9, #1d5a8a 60%, #143f66); }
  .scene .horizon { left: 0; right: 0; top: 438px; height: 4px; background: rgba(255,255,255,.55); }
  .scene .wv { left: 0; right: 0; height: 4px; animation: wvRun var(--t) linear infinite;
               background: repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 var(--d), transparent var(--d) 120px); }
  .sailing .scene .wv { animation-duration: calc(var(--t) / 4); }
  @keyframes wvRun { to { background-position: -120px 0; } }

  /* classroom (night) */
  .scene .cwall { left: 0; right: 0; top: 0; height: 450px;
                  background: repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 2px, transparent 2px 46px), linear-gradient(#2f4a43, #3d5c53); }
  .scene .cwains { left: 0; right: 0; top: 450px; height: 80px; border-top: 8px solid #7a5232;
                   background: repeating-linear-gradient(90deg, rgba(0,0,0,.22) 0 3px, transparent 3px 96px), linear-gradient(#5e4129, #43301f); }
  .scene .lino { left: 0; right: 0; top: 530px; bottom: 0; box-shadow: inset 0 14px 18px -8px rgba(0,0,0,.55);
                 background: conic-gradient(#5d5a4c 25%, #4a473b 0 50%, #5d5a4c 0 75%, #4a473b 0) 0 0 / 70px 70px; }
  .scene .wclock { width: 92px; height: 92px; border-radius: 50%; background: #f3eee2; border: 7px solid #262626; box-shadow: 5px 5px 0 rgba(0,0,0,.35); }
  .scene .wclock i { left: 50%; bottom: 50%; width: 6px; margin-left: -3px; background: #222; transform-origin: 50% 100%; }
  .scene .wclock i.h { height: 26px; transform: rotate(-6deg); }
  .scene .wclock i.m { height: 36px; width: 4px; margin-left: -2px; transform: rotate(0deg); }
  .scene .wclock b { left: 50%; top: 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: #c9302c; }
  .scene .tdesk { width: 200px; height: 92px; }
  .scene .tdesk .top { left: -8px; right: -8px; top: 0; height: 14px; background: #a0703f; box-shadow: 0 4px 0 #6b4428; }
  .scene .tdesk .body { left: 0; right: 0; top: 18px; bottom: 0; background: repeating-linear-gradient(#7a5232 0 34px, #5e3f26 34px 37px); }
  .scene .sdesk { width: 150px; height: 70px; }
  .scene .sdesk .top { left: 0; right: 0; top: 0; height: 12px; background: #b5895a; box-shadow: 0 4px 0 #7a5232; }
  .scene .sdesk .leg { top: 14px; width: 8px; bottom: 0; background: #555; }

  /* office copy room (night) */
  .scene .owall { left: 0; right: 0; top: 0; height: 518px;
                  background: repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 3px, transparent 3px 160px), linear-gradient(#353b4a, #464d5e); }
  .scene .obase { left: 0; right: 0; top: 518px; height: 12px; background: #262a34; }
  .scene .ocarpet { left: 0; right: 0; top: 530px; bottom: 0; box-shadow: inset 0 14px 18px -8px rgba(0,0,0,.55);
                    background: conic-gradient(#3b4250 25%, #343a47 0 50%, #3b4250 0 75%, #343a47 0) 0 0 / 80px 80px; }
  .scene .tube { top: 0; width: 280px; height: 12px; border-radius: 0 0 6px 6px; background: #e8f4ff; box-shadow: 0 0 30px rgba(220,240,255,.6), 0 4px 0 #8d96a1; }
  .scene .tube.flk { animation: tubeFlk 5s steps(1) infinite; }
  @keyframes tubeFlk { 0%, 100% { opacity: 1; } 70% { opacity: .2; } 72% { opacity: 1; } 74% { opacity: .3; } 76% { opacity: 1; } }
  .scene .tglow { top: 12px; width: 520px; height: 420px; background: radial-gradient(ellipse 50% 45% at 50% 0, rgba(220,240,255,.1), transparent 70%); }
  .scene .copier { width: 196px; height: 178px; }
  .scene .copier .lid { left: 6px; right: 6px; top: 0; height: 16px; border-radius: 4px 4px 0 0; background: #3a3d45; }
  .scene .copier .glass { left: 0; right: 0; top: 16px; height: 8px; background: #7fd6c8; opacity: .3; }
  .scene .copier .cbody { left: 0; right: 0; top: 24px; bottom: 0; background: linear-gradient(#e4e0d8, #c4bfb4);
                          box-shadow: inset -10px 0 0 rgba(0,0,0,.07), 6px 6px 0 rgba(0,0,0,.35); }
  .scene .copier .lcd { left: 56px; top: 34px; width: 126px; height: 30px; box-sizing: border-box; border: 3px solid #555; background: #9fd39a;
                        font-style: normal; font-family: var(--pixel); font-size: 11px; line-height: 24px; text-align: center; color: #234; white-space: nowrap; }
  .scene .copier .btn { left: 14px; top: 34px; width: 30px; height: 30px; border-radius: 50%; background: #3fbf5f; box-shadow: 0 4px 0 #23803a; }
  .scene .copier .tray { left: -44px; top: 72px; width: 52px; height: 8px; background: #a39e94; transform: rotate(-8deg); box-shadow: 0 3px 0 #6d6960; }
  .scene .copier .drw { left: 12px; right: 12px; height: 26px; box-sizing: border-box; border: 3px solid rgba(0,0,0,.16); border-radius: 3px; }
  .scene .jam { padding: 6px 10px; transform: rotate(3deg); background: #fff7c2; box-shadow: 3px 3px 0 rgba(0,0,0,.35); white-space: nowrap;
                font-family: "Marker Felt", "Comic Sans MS", cursive; font-size: 18px; color: #8a2b1e; }
  .scene .eotm { width: 128px; padding: 6px 6px 8px; box-sizing: border-box; text-align: center; background: #f3e6dc; border: 6px solid #8a6a3a;
                 box-shadow: 4px 4px 0 rgba(0,0,0,.35); font-family: var(--pixel); font-size: 10px; line-height: 1.2; color: #3b2f25; }
  .scene .eotm * { position: static; }
  .scene .eotm big { display: block; font-size: 46px; line-height: 1.1; }

  .scene .closed { left: 92px; top: 150px; transform: rotate(-7deg); padding: 6px 12px; background: #c9302c; border: 4px solid #f3e6dc;
                   font-family: var(--pixel); font-weight: 700; font-size: 20px; color: #fff; white-space: nowrap; box-shadow: 4px 4px 0 rgba(0,0,0,.4); }

  /* morning bedroom */
  .scene .morn { inset: 0; background: radial-gradient(ellipse at 22% 28%, #e4f1f8, #b4cfe0 55%, #8eaec4); }
  .scene .carpet.day { border-top-color: #8a5a3c;
                       background: radial-gradient(circle, rgba(255,255,255,.12) 0 2px, transparent 3px) 0 0 / 24px 24px, linear-gradient(#c58f6a, #9a6a4c); }
  .scene .win.day { background: linear-gradient(#78c6f4, #d4f0ff 85%); }
  .scene .win.day .moon { top: 140px; width: 46px; height: 46px; background: #ffd84d; box-shadow: 0 0 30px 8px rgba(255,216,77,.7); }
  .scene .win.day .city { background: #8a98ba; }
  .scene .beam { left: 120px; top: 90px; width: 760px; height: 470px; background: linear-gradient(115deg, rgba(255,244,200,.32), rgba(255,244,200,0) 70%);
                 clip-path: polygon(0 0, 30% 0, 100% 100%, 42% 100%); }
  .scene .futon { top: 540px; width: 300px; height: 30px; border-radius: 10px; box-shadow: 0 5px 0 rgba(0,0,0,.25);
                  background: repeating-linear-gradient(90deg, #f3e6dc 0 18px, #9fc6e8 18px 36px); }
  .scene .nstand { width: 150px; height: 64px; background: #8a5a3a; box-shadow: inset 0 10px 0 #a5704a, 5px 5px 0 rgba(0,0,0,.3); }
  .scene .nstand::after { content: ""; position: absolute; left: 60px; top: 30px; width: 30px; height: 8px; border-radius: 4px; background: #e0b070; }

  /* office (day): two companies, split by a pillar */
  .scene .offa, .scene .offb { top: 0; width: 640px; height: 518px; }
  .scene .offa { left: 0; background: repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 3px, transparent 3px 90px), linear-gradient(#d4ead9, #afd0b9); }
  .scene .offb { left: 640px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 3px, transparent 3px 90px), linear-gradient(#d3e1f2, #abc1dd); }
  .scene .pillar { left: 622px; top: 0; width: 36px; height: 530px; background: linear-gradient(90deg, #7d8794, #c3cad3 45%, #8a94a1); box-shadow: 4px 0 0 rgba(0,0,0,.15); }
  .scene .ocarpet.day { background: conic-gradient(#6c7a8a 25%, #627080 0 50%, #6c7a8a 0 75%, #627080 0) 0 0 / 80px 80px; }
  .scene .osign { top: 30px; transform: translateX(-50%); padding: 5px 14px 7px; white-space: nowrap; background: #fffdf6; border: 5px solid; box-shadow: 5px 5px 0 rgba(0,0,0,.25);
                  font-family: var(--pixel); font-weight: 700; font-size: 20px; }
  .scene .osign.a { left: 380px; border-color: #e07a3a; color: #b8521c; }
  .scene .osign.b { left: 900px; border-color: #2b9c8e; color: #1d7a6e; }
  .scene .cal { width: 120px; height: 128px; overflow: hidden; text-align: center; background: #fffdf6; box-shadow: 4px 5px 0 rgba(0,0,0,.25); }
  .scene .cal * { position: static; }
  .scene .cal u { display: block; padding: 5px 0; text-decoration: none; background: #d9473a; color: #fff; font-family: var(--pixel); font-size: 13px; }
  .scene .cal b { display: block; font-family: var(--pixel); font-size: 36px; line-height: 92px; color: #2a2a2a; }
  .scene .poster { width: 134px; padding: 8px 6px 10px; box-sizing: border-box; text-align: center; background: #2a3550; border: 5px solid #c9a24a;
                   box-shadow: 4px 5px 0 rgba(0,0,0,.25); font-family: var(--pixel); font-size: 12px; line-height: 1.3; color: #ffd166; }
  .scene .poster * { position: static; }
  .scene .poster big { display: block; font-size: 44px; line-height: 1.15; }
  .scene .odesk { top: 446px; width: 190px; height: 84px; }
  .scene .odesk .top { left: -6px; right: -6px; top: 0; height: 12px; background: #c9a06a; box-shadow: 0 4px 0 #8a6436; }
  .scene .odesk .body { left: 0; right: 0; top: 16px; bottom: 0; background: linear-gradient(#a57a48, #8a6436); box-shadow: 5px 5px 0 rgba(0,0,0,.25); }
  .scene .mon { top: -84px; left: 40px; width: 110px; height: 70px; box-sizing: border-box; border: 6px solid #2b2f38; border-radius: 4px;
                background: linear-gradient(#bfe2ff, #8cc4f0); text-align: center; font-size: 30px; line-height: 58px; }
  .scene .mon::after { content: ""; position: absolute; left: 40px; top: 64px; width: 18px; height: 14px; background: #2b2f38; }

  /* sunny park: picnic */
  .scene .psky { left: 0; right: 0; top: 0; height: 510px; background: linear-gradient(#4aa3e6 0%, #94d2f6 62%, #e2f5ff 100%); }
  .scene .hill { border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
  .scene .hill.a { left: -140px; top: 380px; width: 780px; height: 150px; background: #a3d77f; }
  .scene .hill.b { left: 500px; top: 404px; width: 940px; height: 130px; background: #8dcb6c; }
  .scene .lawn { left: 0; right: 0; top: 508px; bottom: 0; border-top: 5px solid #94d671;
                 background: radial-gradient(circle, rgba(255,255,255,.14) 0 2px, transparent 3px) 0 0 / 30px 22px, linear-gradient(#66b54a, #3e8a31); }
  .scene .tree { width: 0; height: 0; }
  .scene .tree .trunk { left: -17px; bottom: 0; width: 34px; height: 180px; background: linear-gradient(90deg, #6a3e20, #9a6236 50%, #6a3e20); }
  .scene .tree .leaf { left: -100px; bottom: 150px; width: 200px; height: 170px; border-radius: 50%; background: #3f9a3a;
                       box-shadow: -66px 46px 0 -14px #3f9a3a, 66px 46px 0 -14px #3f9a3a, 0 -36px 0 -26px #4fb046, inset -18px -22px 0 rgba(0,0,0,.12); }
  .scene .blanket { top: 528px; height: 40px; border-radius: 6px; box-shadow: 0 5px 0 rgba(0,0,0,.2);
                    background: repeating-linear-gradient(90deg, rgba(255,255,255,.45) 0 20px, transparent 20px 40px),
                                repeating-linear-gradient(0deg, rgba(255,255,255,.45) 0 10px, transparent 10px 20px), #d9473a; }

  /* University of Waterloo touches (art from uw.js) */
  .scene .uwban { top: 84px; width: 118px; height: 236px; padding: 14px 8px 0; box-sizing: border-box; text-align: center;
                  background: linear-gradient(90deg, #f2c230 0 5px, #141414 5px calc(100% - 5px), #f2c230 0);
                  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%); filter: drop-shadow(4px 4px 0 rgba(0,0,0,.4)); }
  .scene .uwban::before { content: ""; position: absolute; left: -6px; right: -6px; top: 0; height: 8px; background: #c9962e; }
  .scene .uwban * { position: static; }
  .scene .uwban svg { margin: 4px auto 10px; }
  .scene .uwban b { display: block; font-family: var(--pixel); font-size: 11px; line-height: 1.35; color: #f2c230; }
  .lang-zh .scene .uwban b { font-size: 16px; letter-spacing: 2px; }
  .scene .uwpen { width: 230px; height: 74px; padding: 10px 0 0 70px; box-sizing: border-box; transform: rotate(-6deg); transform-origin: 0 50%;
                  background: linear-gradient(90deg, #f2c230 0 12px, #141414 12px); clip-path: polygon(0 0, 100% 50%, 0 100%);
                  font-family: var(--pixel); font-weight: 700; font-size: 17px; line-height: 1.1; color: #f2c230; }
  .scene .uwpen .crest { left: 18px; top: 13px; }
  .scene .uwframe { padding: 8px; background: #6b4128; box-shadow: 5px 5px 0 rgba(0,0,0,.3); }
  .scene .uwframe * { position: static; }
  .scene .uwframe > div { width: 96px; padding: 8px 10px 6px; background: #f6f1e6; text-align: center; font-family: var(--pixel); font-size: 10px; line-height: 1.2; color: #141414; }
  .scene .uwframe svg { margin: 0 auto 6px; }
  .scene .poster.uw { background: #141414; border-color: #f2c230; color: #f2c230; font-size: 14px; }
  .scene .poster.uw svg { margin: 4px auto 6px; }
  .scene .uwmug { width: 30px; height: 32px; border-radius: 0 0 5px 5px; background: #141414; box-shadow: inset 0 4px 0 #f2c230;
                  font-family: var(--pixel); font-weight: 700; font-size: 11px; line-height: 36px; text-align: center; color: #f2c230; }
  .scene .uwmug::after { content: ""; position: absolute; left: 28px; top: 7px; width: 9px; height: 13px; border: 4px solid #141414; border-left: 0; border-radius: 0 7px 7px 0; }
  .scene .geesesign { width: 0; height: 0; }
  .scene .geesesign .post { left: -5px; top: -150px; width: 10px; height: 150px; background: linear-gradient(90deg, #6a6f78, #9aa0aa 50%, #6a6f78); }
  .scene .geesesign .dia { left: -50px; top: -200px; width: 100px; height: 100px; box-sizing: border-box; padding-top: 22px; text-align: center; transform: rotate(45deg); }
  .scene .geesesign .dia::before { content: ""; position: absolute; inset: 0; background: #ffd23a; border: 5px solid #141414; box-shadow: 4px 4px 0 rgba(0,0,0,.3); }
  .scene .geesesign .dia > * { transform: rotate(-45deg); }
  .scene .geesesign .goose { left: 50px; top: 66px; z-index: 1; }
  .scene .geesesign .goose > svg { filter: none; }
  .scene .geesesign b { left: -64px; top: -68px; width: 128px; text-align: center; font-family: var(--pixel); font-weight: 700; font-size: 13px; line-height: 1.1;
                        color: #141414; background: #ffd23a; border: 3px solid #141414; padding: 2px 0 3px; }
  /* Passing geese: walk across a window / hill / the sea on a long loop (mostly off-view, so they read as an easter egg). */
  .scene .goose { z-index: auto; } /* scene geese stack in markup order, like every other prop */
  .scene .goose.pass { animation: uwPass var(--t, 16s) linear infinite; animation-delay: var(--dl, 0s); }
  @keyframes uwPass { 0% { translate: var(--x0) 0; } 30%, 100% { translate: var(--x1) 0; } }
  .scene .goose.loop { animation: uwLoop var(--t, 12s) linear infinite; animation-delay: var(--dl, 0s); }
  @keyframes uwLoop { from { translate: var(--x0) 0; } to { translate: var(--x1) 0; } }
  .scene .goose.look > svg { animation: uwLook 4.6s steps(1) infinite; }
  @keyframes uwLook { 55% { scale: -1 1; } }
`);

(function () {
  const S = Deck.scenes;
  const theaterSides =
    '<div class="drape l"></div><div class="drape r"></div>' +
    '<div class="tie" style="left:78px"></div><div class="tie" style="right:78px"></div>' +
    '<div class="valance"></div><div class="scallop"></div>';
  const win = (x, y, w, h, extra = "", inner = "") =>
    `<div class="win" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="moon"></div><div class="city"></div>${inner}<div class="bars"></div></div>${extra}`;
  // A goose strolling past a window (x0 → x1 inside the window box), once every t seconds.
  const winGoose = (y, x0, x1, t, dl = 0, px = 3) =>
    UW.gooseHtml(px, "walk pass" + (x1 < x0 ? " flip" : ""), `top:${y}px;--x0:${x0}px;--x1:${x1}px;--t:${t}s;--dl:-${dl}s`);
  const uwBanner = (side) =>
    `<div class="uwban" style="${side}:214px">${UW.crest(3)}<b>UNIVERSITY OF WATERLOO</b></div>`;
  const lamp = (x) => `<div class="lamp" style="left:${x}px"><i class="cord"></i><i class="shade"></i><i class="glow"></i></div>`;
  const DOF = '<i class="dof"></i>';
  const restaurant = (chalk, extra = "", near = "") =>
    '<div class="paper"></div><div class="wainscot"></div><div class="tiles"></div>' +
    win(60, 70, 230, 250, "", winGoose(228, -60, 280, 15, 4)) + lamp(380) + lamp(900) +
    `<div class="chalk">${chalk}</div>` + extra + DOF + near;

  S.marquee =
    '<div class="wall" style="background:radial-gradient(ellipse at 50% 35%, #3a1418, #120708 75%)"></div>' +
    '<div class="marquee"></div><div class="bulbs"></div><div class="bulbs b2"></div>' +
    '<div class="boards" style="top:568px"></div>' + theaterSides.replace(/<div class="valance.*$/, "");

  S.stage =
    '<div class="wall" style="background:radial-gradient(ellipse at 50% 45%, #2e1622, #110a10 75%)"></div>' +
    '<div class="boards"></div>' + theaterSides + uwBanner("left") + uwBanner("right");

  S.bedroom =
    '<div class="night"></div><div class="carpet"></div>' + win(110, 70, 230, 200) + DOF +
    '<div class="clock rack">3:07 AM</div>' +
    '<div class="prop mid" style="left:120px;top:478px">🍕</div><div class="prop mid" style="left:196px;top:492px;font-size:48px">🥤</div>' +
    '<div class="prop mid" style="left:1080px;top:488px;font-size:54px">🧸</div>';

  S.arena = '<div class="sky"></div><div class="sun"></div><div class="skyline"></div><div class="grid"></div>' + DOF;

  S.restaurant = restaurant("<u>TODAY'S SPECIAL</u><br>spaghetti for two 🍝");

  S["restaurant-late"] = restaurant(
    "<u>LAST CALL: 10 PM</u><br>(…3 hours ago) 🕙",
    '<div class="closed">SORRY, CLOSED</div><div class="dim"></div>',
    '<div class="prop mid" style="right:40px;top:430px;font-size:92px">🧹</div>'
  );

  const wave = (y, d, ms, delay) => `<div class="wv" style="top:${y}px;--d:${d}px;--t:${ms}s;animation-delay:-${delay}s"></div>`;
  S.ocean =
    '<div class="osky"></div><div class="osun"></div>' +
    '<div class="cloud" style="top:60px;animation-delay:-10s"></div><div class="cloud" style="top:130px;animation-delay:-38s;width:76px"></div>' +
    '<div class="cloud" style="top:200px;animation-delay:-58s"></div>' +
    '<div class="sea"></div><div class="horizon"></div>' +
    wave(456, 14, 9, 1) + wave(478, 20, 7, 3) +
    UW.gooseHtml(4, "float loop flip", "top:516px;--x0:1360px;--x1:-120px;--t:48s;--dl:-6s") +
    wave(506, 28, 5.5, 2) + wave(540, 36, 4.5, 4) + wave(578, 46, 3.6, 1) +
    '<i class="dof" style="--dof-a:430px;--dof-b:560px"></i>';

  S.classroom =
    '<div class="cwall"></div><div class="cwains"></div><div class="lino"></div>' + win(40, 70, 180, 210, "", winGoose(200, 200, -60, 13, 2, 2.5)) +
    `<div class="uwframe" style="left:66px;top:304px"><div>${UW.crest(3)}UNIVERSITY OF WATERLOO</div></div>` +
    `<div class="uwpen" style="left:1046px;top:262px"><span class="crest">${UW.crest(1.6)}</span>WATERLOO</div>` +
    '<div class="wclock" style="left:1124px;top:104px"><i class="h"></i><i class="m"></i><b></b></div>' + DOF +
    '<div class="sdesk mid" style="left:46px;top:476px"><i class="top"></i><i class="leg" style="left:12px"></i><i class="leg" style="right:12px"></i></div>' +
    '<div class="prop mid" style="left:66px;top:432px;font-size:40px">📚</div><div class="prop mid" style="left:130px;top:444px;font-size:30px">✏️</div>' +
    '<div class="tdesk mid" style="left:1068px;top:452px"><i class="top"></i><i class="body"></i></div>' +
    '<div class="prop mid" style="left:1076px;top:412px;font-size:40px">🍎</div>';

  S.copyroom =
    '<div class="owall"></div><div class="obase"></div><div class="ocarpet"></div>' +
    '<div class="tglow" style="left:380px"></div><div class="tube" style="left:500px"></div><div class="tube flk" style="left:60px;width:200px"></div>' +
    '<div class="eotm" style="left:40px;top:262px">EMPLOYEE OF<br>THE MONTH<big>🖨️</big></div>' +
    '<div class="jam" style="left:1086px;top:292px">⚠ PLEASE DON\'T JAM</div>' + DOF +
    '<div class="clock rack" style="right:36px;top:96px;font-size:28px">12:40 AM</div>' +
    '<div class="prop mid" style="left:44px;top:468px;font-size:50px">📦</div><div class="prop mid" style="left:104px;top:450px;font-size:62px">🪴</div>' +
    UW.gooseHtml(3, "mid look", "left:70px;top:470px") +
    '<div class="copier mid" style="left:1062px;top:352px"><i class="lid"></i><i class="glass"></i><i class="cbody"></i>' +
    '<i class="lcd">READY</i><i class="btn"></i><i class="tray"></i><i class="drw" style="top:112px"></i><i class="drw" style="top:144px"></i></div>';

  S["bedroom-morning"] =
    '<div class="morn"></div><div class="carpet day"></div>' +
    '<div class="win day" style="left:110px;top:70px;width:230px;height:200px"><div class="moon"></div><div class="city"></div><div class="bars"></div></div>' +
    '<div class="beam"></div>' + DOF +
    '<div class="clock rack" style="right:40px;top:128px">6:59 AM</div>' +
    '<div class="futon" style="left:230px"></div><div class="futon" style="left:750px"></div>' +
    '<div class="nstand mid" style="left:1104px;top:470px"></div>' +
    '<div class="prop mid" style="left:34px;top:478px;font-size:58px">🧸</div><div class="prop mid" style="left:110px;top:490px;font-size:48px">🍕</div>';

  const desk = (x, extra = "") => `<div class="odesk mid" style="left:${x}px"><i class="top"></i><i class="body"></i><i class="mon">📧</i></div>${extra}`;
  S.office =
    '<div class="offa"></div><div class="offb"></div><div class="obase"></div><div class="ocarpet day"></div><div class="pillar"></div>' +
    '<div class="win day" style="left:214px;top:104px;width:190px;height:150px"><div class="moon" style="top:18px"></div><div class="city"></div>' +
    winGoose(122, -60, 240, 12, 1) + '<div class="bars"></div></div>' +
    `<div class="poster uw" style="left:990px;top:104px">${UW.crest(2)}GO WARRIORS!</div>` + DOF +
    '<div class="osign rack a">🛒 SHOP INC.</div><div class="osign rack b">📦 BOX CO.</div>' +
    '<div class="cal rack" style="left:46px;top:104px"><u>📅 TODAY</u><b>FRI</b></div>' +
    '<div class="wclock rack" style="left:1150px;top:110px"><i class="h" style="transform:rotate(150deg)"></i><i class="m"></i><b></b></div>' +
    desk(34, '<div class="uwmug mid" style="left:44px;top:414px">UW</div>') +
    desk(1056, '<div class="prop mid" style="left:1196px;top:392px;font-size:44px">🪴</div>');

  const tree = (x) => `<div class="tree" style="left:${x}px;top:520px"><i class="trunk"></i><i class="leaf"></i></div>`;
  S.park =
    '<div class="psky"></div><div class="osun" style="left:1104px;top:96px"></div>' +
    '<div class="cloud" style="top:120px;animation-delay:-14s"></div><div class="cloud" style="top:200px;animation-delay:-46s;width:80px"></div>' +
    '<div class="hill a"></div><div class="hill b"></div><div class="lawn"></div>' +
    // a pair of geese racing along the far hills, once every ~40 s (behind everything else in the park)
    UW.gooseHtml(2, "run pass", "top:404px;--x0:-80px;--x1:1360px;--t:40s;--dl:-34s") +
    UW.gooseHtml(2, "run pass", "top:412px;--x0:-140px;--x1:1300px;--t:40s;--dl:-34s") +
    tree(76) + tree(1206) + '<div class="prop" style="left:330px;top:190px;font-size:30px">🦋</div>' + DOF +
    `<div class="geesesign" style="left:1100px;top:600px"><i class="post"></i><div class="dia">${UW.gooseHtml(2.5, "", "")}</div><b>CAUTION: GEESE</b></div>` +
    UW.gooseHtml(4, "look", "left:205px;top:590px") + UW.gooseHtml(3.5, "flip", "left:262px;top:612px") +
    UW.gooseHtml(4, "flip look", "left:1010px;top:640px") +
    '<div class="blanket" style="left:470px;width:340px"></div>' +
    '<div class="prop" style="left:760px;top:478px;font-size:52px">🧺</div>' +
    '<div class="prop" style="left:170px;top:600px;font-size:28px">🌼</div><div class="prop" style="left:1040px;top:616px;font-size:26px">🌼</div>' +
    '<div class="prop" style="left:1130px;top:590px;font-size:30px">🌷</div>';

})();
