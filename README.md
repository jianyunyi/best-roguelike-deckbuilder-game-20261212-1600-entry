# TIDEBINDER

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jianyunyi/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jianyunyi/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Play](https://img.shields.io/badge/play-in%20browser-0ea5e9)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

*A moon fell into the sea. Bind its wild tides into a deck, chart a living archipelago, and face the guardian that keeps the night below water.*

Maris sails a shattered ocean where waves become wards, storm-light becomes a weapon, and every harbor offers a different bargain. Each seeded voyage builds a fresh route, hand, and plan toward the Drowned Moon.

## How to play

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Start sailing / choose a map room | Click | Enter |
| Play a card | Select, then click a target; drag upward for untargeted cards | 1–9 or 0, then target with Tab / arrows and Enter |
| End your turn | Click **End turn** | Enter, E, or Space |
| Cancel / pause | Escape | Escape |
| Deck, help, sound | Click the screen controls | D, H, M |

Read each enemy's intent before spending Tide. Hull blocks incoming hits; Soak makes the next attack hit for four more damage. Pick a path through battles, strange events, harbors, markets, and treasure. Upgrade cards, collect relics, and adapt your deck until the moon comes within reach.

## Run it

Serve the static `game/` directory with any local web server, then open its `index.html`. No build step, network requests, or third-party runtime libraries are required. To assemble the make.fun submission with Node 22 or later, run `node main.ts`; set `MAKEFUN_OUTPUT_DIR` to choose the package destination.

Add `?seed=2408` for a repeatable voyage. The four staged browser captures use `?shot=cover|map|reward|boss&seed=2408`.

## Content

- A five-column branching sea map with seven room types and a final moon guardian.
- Original tide, sail, lantern, eel, anchor, gull, coral, and storm cards with upgrades and cross-card combos.
- Ten sea creatures, from reef scavengers and fog phantoms to two elites and a shifting two-phase boss.
- Card rewards, relics, upgrades, healing, shops, treasure, and choice-driven events.
- Animated hand, intent badges, waves, moonlight, boat, hit effects, and synthesized sound.

## Tech notes

The game uses a 1280×720 logical 2D canvas scaled for high-density displays. Its deterministic seed drives the map and draws. Game rules, room flow, illustration, card rendering, and HUD are separate modules; unit tests run with Node's built-in test runner.
