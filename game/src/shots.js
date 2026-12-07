// Screenshot staging: each shot plays the real game forward from a fresh
// world, through the same clicks a player makes, until the frame is one a
// real playthrough reaches. No state is set by hand and no pixels are
// faked: the same seed always gives the same frame.
import { handleClick, stepGame } from './actions.js';
import { clickAt, clickInventory } from './input.js';

const STEP = 1 / 60;

// Step the simulation until Wren is standing still with nothing pending.
function settle(state, maxSeconds = 40) {
  let steps = 0;
  const max = Math.ceil(maxSeconds / STEP);
  while (steps < max) {
    stepGame(state, STEP);
    steps += 1;
    if (!state.player.walking && !state.pending) break;
  }
  return steps * STEP;
}

// Dismiss any open dialogue line (a click on the floor where Wren stands
// does nothing else once the line is gone).
function dismiss(state) {
  let guard = 0;
  while (state.dialogue && guard < 5) {
    clickAt(state, state.player.x, state.player.y);
    guard += 1;
  }
}

// Click a hotspot and wait for Wren to walk there and use it.
function use(state, x, y) {
  dismiss(state);
  clickAt(state, x, y);
  settle(state);
  dismiss(state);
}

// Like use(), but the line it opens stays on screen — for the shot that
// wants a dialogue line in the frame.
function useKeep(state, x, y) {
  dismiss(state);
  clickAt(state, x, y);
  settle(state);
}

// Click an inventory slot, then a hotspot, and wait.
function useItem(state, index, x, y) {
  dismiss(state);
  clickInventory(state, index);
  clickAt(state, x, y);
  settle(state);
  dismiss(state);
}

// Let game time pass (the stove drying the matches, the beam sweeping).
function wait(state, seconds) {
  let steps = Math.ceil(seconds / STEP);
  while (steps > 0) {
    stepGame(state, STEP);
    steps -= 1;
  }
  dismiss(state);
}

// The opening: Tobin, the fish, the gull's trade, the cottage, the cat and
// the diary, the cupboard's oil and damp matches.
function playOpening(state) {
  use(state, 900, 500); // Talk to Tobin; he gives you a fish.
  useItem(state, 0, 185, 300); // Offer the fish to the gull.
  use(state, 1245, 470); // Into the cottage.
  use(state, 700, 420); // Pet Mackerel; she leaves the diary.
  use(state, 725, 430); // Read Marlow's diary.
  if (state.panel === 'diary') clickAt(state, 640, 100);
  useItem(state, 0, 215, 400); // Unlock the cupboard with the brass key.
}

// From the opening: dry the matches, take the spare fuse, set the fuses,
// and reach the lamp room with oil, dry matches and a diary.
function playToLampRoom(state) {
  playOpening(state);
  // After the opening the satchel holds [diary, oil-can, matches-damp].
  useItem(state, 2, 1065, 470); // Damp matches onto the warm stove.
  wait(state, 3.5); // They dry on their own.
  use(state, 1245, 470); // Up the tower stair.
  use(state, 665, 445); // Take the spare fuse from the drawer.
  use(state, 345, 295); // Open the fuse box.
  clickAt(state, 500, 355); // Red first.
  clickAt(state, 640, 355); // Then blue.
  clickAt(state, 780, 355); // Green last: power on.
  settle(state);
  dismiss(state);
  use(state, 1245, 470); // Up to the lamp room.
}

// Stage one named shot and return the screen to draw over it.
export function stageShot(name, state) {
  if (name === 'jetty') {
    use(state, 900, 500);
    useKeep(state, 900, 500); // Talk again: his second line, while the fish sits in the satchel.
    return 'play';
  }
  if (name === 'cottage') {
    playOpening(state);
    useKeep(state, 690, 470); // The kitchen table, diary line on screen.
    return 'play';
  }
  if (name === 'lamp') {
    playToLampRoom(state);
    // The satchel now holds [diary, oil-can, matches-dry, spare-fuse].
    useItem(state, 1, 430, 320); // Pour the oil into the great lamp.
    useItem(state, 1, 430, 320); // Strike a dry match: the lamp burns.
    useKeep(state, 645, 365); // Turn the first prism onto its line.
    return 'play';
  }
  if (name === 'win') {
    playToLampRoom(state);
    useItem(state, 1, 430, 320);
    useItem(state, 1, 430, 320);
    use(state, 645, 365);
    use(state, 845, 315);
    use(state, 845, 315);
    use(state, 845, 315); // Second prism: three notches.
    use(state, 1035, 345);
    use(state, 1035, 345); // Third prism: two notches.
    use(state, 235, 500); // Crank the lens round.
    wait(state, 1.5); // Let the beam sweep.
    return 'play';
  }
  return 'title';
}

export function shotNames() {
  return ['jetty', 'cottage', 'lamp', 'win'];
}
