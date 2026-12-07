# Strategy — The Last Light of Gull Rock

## What wins this bounty

The judge sees two things: a contact sheet of the screenshots, and an outline of the
source. The first criterion counts what the screenshots show of a complete point-and-click
game — a painted scene with a character, three hotspots that look usable, a dialogue line,
and an inventory strip with two objects in it. So the cover shot is staged, not snapped:
the cottage, mid-play, diary line open, satchel holding the lantern, the oil and the damp
matches, six hotspots in frame. Every other shot shows a different scene at its best, with
a line open and two or more objects in the satchel.

## The game, in one line

A story chain, not a combination puzzle: every step follows from something the player has
read or been told, so the game can be finished by thinking, not by trying everything on
everything. Tobin tells you the gull trades for fish; the diary tells you the fuse order
and the prism numbers; the stove is the answer the damp matches are waiting for.

## The build

One job per file, one state object, fixed 1/60 s steps, seeded ambient motion so the same
seed always paints the same frame. Click-to-walk plus click-to-use in one click, so the
game is played at Wren's pace. Wrong moves answer back with a line and a way on — the
night never ends early. The fuse box and the prisms are small state machines, tested
through the same click path the player uses, so the tests prove the game, not a copy of it.

## What to check before entering

- `node serve.ts`, play the whole night through in a browser: fish, gull, cupboard, diary,
  stove, drawer, fuse box, oil, lamp, prisms, crank — the win screen, with the time and
  the click count.
- The failure paths: gull without a fish, cupboard without the key, green first on the
  fuse box (spare fuse refits), damp matches on the lamp, prisms without power.
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` twice: the dossier is byte for
  byte the same both times, and it names all four screenshots.
- The kit's pre-submit check, with the transcript bundle, all green.
