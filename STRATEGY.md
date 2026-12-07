# Strategy — The Last Light of Gull Rock

## What the judge scores, and how this entry answers it

1. **A complete point-and-click game, shown in the screenshots.** The cover
   (1-cottage.jpg) shows a painted cottage scene with Wren in her yellow
   oilskin, six visible hotspots (cat, diary, cupboard, stove, table,
   window), a dialogue line in the bar, and a satchel holding three objects.
   The other shots show the jetty with Tobin, the lamp room with the beam
   half-lined-up, and the win: the beam sweeping out to sea.
2. **Fun and depth.** Every puzzle is solved from the story: the gull trades
   for fish because Tobin says she steals his; the fuse order and the prism
   count come from Marlow's diary, which the player reads; the damp matches
   dry on the stove because the stove is warm. Tobin remembers what the
   player has done — his lines change at five story beats — and the cat,
   the gull and the logbook reward re-reading the scene.
3. **Feel and polish.** One click walks Wren there and uses the thing; the
   cursor's label always says what will answer back; nothing waits on a
   timer the player cannot see (matches dry in three seconds, on screen).
   Wrong moves answer with a line and a way forward — there is no dead end
   and no fail state.
4. **Look and originality.** One dusk voice: cold blue-grey outside, warm
   amber inside, the lamp room as the goal. Wren reads by silhouette. The
   story, names and art are original; nothing is copied from a commercial
   game.
5. **Structure.** Twelve small files, one job each, named for what they do
   (see the README layout); the vendor library lives under `vendor/` and is
   never shown as the game's own source.

## Build order (what was actually done)

1. Read the kit's RULES.txt and the starter's layout; reused the kit's own
   `main.ts` dossier pattern and `vendor/makefun-game.ts` verbatim.
2. Wrote the game as static files under `game/` (no build, no network, no
   dependencies), with the state in one object (`state.js`) so a headless
   driver can read the whole game.
3. Staged the four screenshots by playing the real game forward in
   `shots.js` (`?shot=jetty|cottage|lamp|win`), then rendered them in
   headless Chromium and converted to JPEG.
4. Verified with a headless playthrough over CDP: the full win path, the
   failure paths (wrong fuse order, damp matches, gull without fish, locked
   cupboard, prisms without power), and determinism (two `main.ts` runs
   byte-identical). Results are in `../build-log.md`.

## Risks watched

- Screenshots must be real renders, ≤256 KiB each, long side ≤1280, short
  side ≥480: rendered at 1280×800 and converted to JPEG quality 82.
- `main.ts` must finish well inside the 10 s wall budget: it only copies
  files and builds the dossier (milliseconds).
- The README's rank/reward badges need the GitHub owner/repo, which only
  exists once the repository is created: they are added at submission time.
