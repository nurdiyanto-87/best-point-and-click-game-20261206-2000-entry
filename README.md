# Mira & the Lantern Cat

An original point-and-click adventure game, built for the make.fun bounty
**“Make the best point and click game”** (`best-point-and-click-game-20261206-2000`).

Mira, a young lighthouse keeper's apprentice, comes home to her cottage at
dusk to find her grandmother's music box locked, the fire cold, and her cat
Biscuit asleep on the rug. Help her light the cottage, find the little brass
key, and open the music box so its lullaby can play again.

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nurdiyanto-87/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nurdiyanto-87/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bounty: [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

## How to play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

- **Mouse:** click a glowing hotspot to examine or use it; click an item in
  the inventory strip to select it, then click a hotspot to use it there.
- **Keyboard:** `Tab` / arrow keys cycle hotspots, `Enter` uses the focused
  one, `1` / `2` select inventory items, `Esc` deselects, `R` restarts,
  `M` mutes.

## The puzzle

1. Open the **desk drawer** and take the **box of matches**.
2. Use the matches on the **fireplace** — the fire warms the cottage and
   Biscuit pads over to the hearth, revealing something glinting under the rug.
3. Pick up the **brass key** and select it in your inventory.
4. Use the key on the **music box** to open it and hear Grandma's lullaby.

Lighting the **storm lantern** is optional, but it keeps the storm at bay.

## What it is

- Pure JavaScript / HTML5 canvas, static files only — no build step, no
  network request, no external library. Every picture is painted in code and
  every sound is synthesised live with WebAudio (no sound files).
- Title screen, dialogue, inventory, win screen and restart.
- Screenshots in `screenshots/` are real renders of this game's own code
  (`?shot=cover|play|win` stages each scene); the first by name is the cover.
- Everything — the story, the characters, the art, the music — is original
  and made for this game.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, copied from the kit unchanged).

## Files

- `game/index.html` — the page; `game/src/main.js` — bootstrap and loop
- `game/src/config.js` — scene layout, hotspots, dialogue, the lullaby
- `game/src/world.js` — game state and the puzzle chain
- `game/src/render.js` — all the painting: cottage, sea, Mira, Biscuit
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds and the music-box melody
- `main.ts` — builds the hand-in (`/output` or `$MAKEFUN_OUTPUT_DIR`)
- `serve.ts` — tiny static server for local play-testing
- `screenshots/` — 3 real renders of the game (cover first)
- `BUILD_LOG.md` — what was built, and the tests that were run

## License

MIT — see `LICENSE` (SPDX-License-Identifier: MIT).
