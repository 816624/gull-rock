// Wren's walk: one speed, one line, no pathfinding — the scenes are flat ground, and the
// player clicks where she should stand. She faces where she walks, stops on arrival, and
// the queued action runs the moment she gets there.

import { WREN } from './config.js';
import { arrive } from './actions.js';

/** Advance the walk by one fixed step. Returns true when Wren arrived this step. */
export function stepWalk(state, dt) {
  const wren = state.wren;
  if (!wren.walking) return false;
  const gap = wren.targetX - wren.x;
  const stride = WREN.speed * dt;
  if (Math.abs(gap) <= stride) {
    wren.x = wren.targetX;
    wren.walking = false;
    arrive(state);
    return true;
  }
  wren.facing = gap > 0 ? 1 : -1;
  wren.x += Math.sign(gap) * stride;
  return false;
}

/** Stop where she stands: drop the walk and whatever it was for. */
export function stopWalk(state) {
  state.wren.walking = false;
  state.wren.targetX = state.wren.x;
  state.wren.queued = null;
}
