// The two puzzles, as pure logic over the state: the fuse box on the tower
// stair and the lens prisms in the lamp room. Nothing here draws or talks;
// actions.js calls these and turns the verdict into words.
import { FUSE_ORDER, LENS_SOLUTION } from './config.js';
import { hasFlag } from './state.js';

// Throw one fuse switch. Returns 'ok' (still in order), 'done' (power on),
// 'blown' (wrong switch: the fuse is gone) or 'dead' (already blown).
export function throwFuse(state, colour) {
  if (state.fuse.blown) return 'dead';
  if (state.fuse.thrown.includes(colour)) return 'ok';
  const want = FUSE_ORDER[state.fuse.thrown.length];
  if (colour !== want) {
    state.fuse.blown = true;
    return 'blown';
  }
  state.fuse.thrown.push(colour);
  if (state.fuse.thrown.length === FUSE_ORDER.length) return 'done';
  return 'ok';
}

// Fit the spare fuse: the box is live again and the switches reset.
export function replaceFuse(state) {
  state.fuse.blown = false;
  state.fuse.thrown = [];
}

// Turn one prism a quarter-turn sunwise. Returns 'aligned' when that prism
// now sits on its solution angle, 'turned' when it moved but is not there
// yet, or 'locked' when the lens motor has no power.
export function turnPrism(state, index) {
  if (!hasFlag(state, 'powerOn')) return 'locked';
  state.prisms[index] = (state.prisms[index] + 1) % 4;
  return state.prisms[index] === LENS_SOLUTION[index] ? 'aligned' : 'turned';
}

// Is the light lined up from the lamp to the window?
export function beamLinedUp(state) {
  return state.prisms.every((angle, i) => angle === LENS_SOLUTION[i]);
}

// Can the crank finish the game? Lamp lit, prisms lined up, power on.
export function canCrank(state) {
  return hasFlag(state, 'lampLit') && beamLinedUp(state) && hasFlag(state, 'powerOn');
}
