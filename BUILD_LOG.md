# BUILD_LOG — Mira & the Lantern Cat

**Bounty:** Make the best point and click game
(`best-point-and-click-game-20261206-2000`, $100, free entry)
**Built:** 7 Dec 2026, in a fresh session started after the competition opened
(7 Dec 2026 03:00 WIB). Repo created after opening, public, MIT licensed.

## What the game is

An original point-and-click adventure in a lighthouse keeper's cottage at
dusk. Mira, a young keeper's apprentice, comes home to find her grandmother's
music box locked, the fire cold, and her cat Biscuit asleep on the rug. The
player lights the cottage, finds a little brass key, and opens the music box
so its lullaby can play again. Everything — story, characters, art, music —
is original and made for this game; no commercial game is copied.

**The puzzle chain:** desk drawer → box of matches → light the fireplace
(the fire warms the cottage; Biscuit pads to the hearth and reveals a brass
key under the rug) → pick up the brass key → select it in the inventory →
use it on the music box → win screen with the lullaby. Lighting the storm
lantern is an optional side delight. Title screen, dialogue, inventory
strip, win screen and restart are all in; mouse and keyboard both work
(Tab/arrows + Enter, 1/2 select items, Esc deselect, R restart, M mute).
All art is painted in code on a canvas; all sound is synthesised live with
WebAudio (click, pickup chime, fire whoosh, unlock, an original lullaby,
Biscuit's purr). No sound files, no network requests, no external libraries.

## Files

- `LICENSE` — MIT, SPDX-License-Identifier: MIT on the first line
  (license text from the kit starter, as permitted)
- `README.md` — how to play, the puzzle, the hand-in
- `main.ts` — builds the hand-in: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
  vendored make.fun library; prints every dossier refusal and exits 1
- `serve.ts` — tiny static server for local play-testing (`node serve.ts`)
- `vendor/makefun-game.ts` — copied from the kit unchanged (sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`)
- `game/index.html` + `game/src/config.js` (scene, hotspots, dialogue,
  lullaby) + `game/src/world.js` (state, puzzle chain) +
  `game/src/render.js` (all painting) + `game/src/input.js` (mouse +
  keyboard) + `game/src/audio.js` (synthesised sounds) +
  `game/src/main.js` (bootstrap, loop, `?shot=` presets)
- `screenshots/1-cover.jpg` (78,304 B), `2-play.jpg` (73,896 B),
  `3-win.jpg` (93,050 B) — 1280x800 JPEGs, each under 256 KiB, first by
  name is the cover
- `shots.json` — the `?shot=` preset for each screenshot
- `.makefun/owner.json` — `{"wallet": "AS58ZTPHWqxS6UD9cezzsGVrP7EYTLsXMqbaLYM1JDka"}`
- `BUILD_LOG.md` — this file

All game source and `main.ts` were written fresh in this session; nothing
was copied from the starter's game code or from any prior entry (only the
kit library `vendor/makefun-game.ts` and the MIT license text were reused,
as the kit allows).

## Tests run (all passed)

Playwright headless Chromium (`/tmp/pwtest/playtest.cjs`, kept outside the
repo), served by `node serve.ts`:

1. **Mouse play-through:** title → click to start → drawer opens → matches
   picked up → fireplace lights (key revealed) → brass key picked up →
   `2` selects the key → music box opens → win screen. All state
   transitions asserted. **PASS**
2. **Restart + keyboard:** `R` restarts to a fresh game; `Tab` cycles
   hotspots and `Enter` opens the drawer. **PASS**
3. **Zero network:** 7 requests total, all to localhost; 0 external;
   no `http(s)://` in any file under `game/`; no `fetch`/`XMLHttpRequest`/
   `WebSocket` anywhere in the game. **PASS**
4. **No page errors** in the console during the whole run. **PASS**
5. **Screenshots:** 3 files, 1280x800, each ≤ 256 KiB; pixel scan shows
   130+ distinct colours and ~80% lit pixels per shot (not blank).
   Each screenshot was also opened and looked at. **PASS**
6. **`main.ts` dossier:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
   writes `dossier.json` (schema `makefun/dossier/v1`, 3 images, no
   refusals); run twice, dossier byte-identical. **PASS**
7. **No symlinks** under `game/` or `screenshots/`. **PASS**

## Bugs found and fixed

1. **Wrong import in `game/src/main.js`** — `DIALOGUE` was imported from
   `./world.js` but lives in `./config.js`; the module failed to load.
   Fixed the import; the play-test then passed.
2. **Matchbox invisible in the open drawer** — the drawer front was drawn
   over the cavity and the matchbox. Fixed by sliding the drawer front
   down 34 px when open so the cavity and matchbox show. Verified in the
   re-taken `2-play.jpg`.
3. **Win overlay hid the music box** — the top dim band (0–330 px) covered
   the open music box and its rising notes. Moved the win text up and
   shrank the band to 0–240 px at lower opacity; the glowing open box is
   now visible under the win text. Verified in the re-taken `3-win.jpg`.
4. **Title screen had an unpainted band at the bottom** — the floor was
   only painted to y=622 (where the dialogue box starts in play), leaving
   the canvas transparent below it on the title screen. Extended the
   floor gradient to the bottom of the canvas. Verified in a re-taken
   title screenshot.

## Notes for the submitter (parent)

- Do **not** submit until the parent's own pre-submit checks pass
  (repo public + created after opening, LICENSE, transcripts bundle,
  quota re-check).
- The `?shot=` presets stage scenes deterministically; the screenshots
  are real renders of this game's code, taken in headless Chromium.
- Screenshots were taken with JPEG quality 82; all three are well under
  the 256 KiB cap.
