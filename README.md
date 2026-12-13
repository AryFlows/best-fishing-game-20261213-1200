# Stillwater Ledger

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/AryFlows/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/AryFlows/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A dawn-to-dusk fishing day on one quiet lake. Cast to the reed shallows, the
fallen log, or the deep channel — where the lure lands is where you fish, and
the hour decides who is feeding. Read the nibbles, strike on the one clear
BITE, then fight the tension needle: hold to gain line, ease off through
surges, and never let the strain kiss the red. Every catch is weighed,
priced, and written into the creel log; selling the day funds rods that cast
farther, lines that hold more strain, and lures that bring rarer fish looking.
Eight species from Ember Perch to the legendary Old Ledgerback, each with its
own silhouette, spots, hours, and temper.

## How to play

- **Mouse** aims the cast; **hold SPACE / click** to charge power, **release** to cast.
- **1 / 2 / 3** mark the Reed Shallows, Fallen Log, and Deep Channel.
- Wait through the nibbles — pressing early scares the fish. Strike on **BITE!**
- **Hold** to reel, **release** through surges; watch the tension gauge zones.
- **B / Tab** opens the tackle shop and ledger: **S** sell creel, **R** rod,
  **L** line, **U** lure (or click the rows). **C** toggles the creel log.
- **P** pauses, **M** mutes the synthesized lake sounds.
- The day runs 05:40–20:00 in about four minutes; dawn and dusk fish best.

## Layout

- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/config-and-species.js` — species table, spots, gear ladders, clock.
- `game/src/water-and-sky.js` — dawn/noon/dusk palettes, shore, water, dock, angler, rod bend.
- `game/src/fish-art.js` — every species drawn from its own silhouette and pattern.
- `game/src/cast-and-bite.js` — species rolls by spot and hour, line sag, bobber, BITE telegraph.
- `game/src/reel-tension.js` — the fight model, surges, stamina, and the tension gauge.
- `game/src/creel-log-and-shop.js` — HUD, creel log, shop, journal, catch card.
- `game/src/audio-synth.js` — WebAudio cast, plop, bite, reel, chime, lake ambience.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=cover|bite|shop|caught`).
- `game/src/main.js` — state, input, and the loop that ties the day together.
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `serve.ts` — `node serve.ts` plays the game locally at http://localhost:8080

No network requests, no libraries, no image or sound files: all art is canvas
paths and all sound is synthesized.
