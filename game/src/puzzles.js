// The two panels: the fuse box and the lens prisms. Each is a small state machine over the
// flags, so the same rules run whether a player clicks or a screenshot stages them. Nothing
// here touches the screen — actions.js opens the lines, render.js paints the panels.

import { FUSE_ORDER, PRISM_TARGETS } from './config.js';

/**
 * Press a fuse switch. Returns what happened:
 * 'pressed' the switch went in and the order so far is right,
 * 'blown' the order broke and the fuse blew,
 * 'done' the last switch completed the order and the tower has power,
 * 'already' the tower already has power.
 */
export function pressFuse(state, color) {
  const f = state.flags;
  if (f.powerOn) return 'already';
  if (f.fuseBlown) return 'blown';
  f.fusePressed.push(color);
  const at = f.fusePressed.length - 1;
  if (FUSE_ORDER[at] !== color) {
    f.fuseBlown = true;
    f.fusePressed = [];
    return 'blown';
  }
  if (f.fusePressed.length === FUSE_ORDER.length) {
    f.powerOn = true;
    f.fusePressed = [];
    return 'done';
  }
  return 'pressed';
}

/**
 * Fit the spare fuse after a blow. Returns 'refit' when the spare was spent and the box is
 * ready to try again, or 'no-spare' when there is none to fit.
 */
export function refitFuse(state) {
  const f = state.flags;
  if (!f.fuseBlown) return 'already';
  if (!state.inv.includes('spareFuse')) return 'no-spare';
  state.inv = state.inv.filter((item) => item !== 'spareFuse');
  if (state.held === 'spareFuse') state.held = null;
  f.fuseBlown = false;
  f.fusePressed = [];
  return 'refit';
}

/**
 * Turn one prism a notch sunwise. Returns:
 * 'no-power' the mechanism is dead until the fuse box is set right,
 * 'turned' the prism moved but the line is not yet true,
 * 'aligned' the last prism fell into place and the beam is lined up.
 */
export function turnPrism(state, index) {
  const f = state.flags;
  if (f.prismsAligned) return 'aligned';
  if (!f.powerOn) return 'no-power';
  f.prisms[index] = (f.prisms[index] + 1) % 4;
  const lined =
    f.prisms[0] === PRISM_TARGETS[0] &&
    f.prisms[1] === PRISM_TARGETS[1] &&
    f.prisms[2] === PRISM_TARGETS[2];
  if (lined) {
    f.prismsAligned = true;
    return 'aligned';
  }
  return 'turned';
}

/** The crank only turns when the lamp burns and the prisms are lined up. */
export function crankReady(state) {
  const f = state.flags;
  return f.powerOn && f.lampLit && f.prismsAligned;
}
