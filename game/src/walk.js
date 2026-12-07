// Walking: one job — move Wren toward her target in fixed steps, and say
// when she arrives. Actions queue a walk and run when she gets there, so a
// click on a far hotspot answers at once: she walks, then uses.
import { WALK_SPEED } from './config.js';

// Step the player toward her target. Returns true when she arrived (or was
// already there). `onArrive` runs exactly once, at arrival.
export function stepWalk(player, dt, onArrive) {
  if (!player.walking) return true;
  const dx = player.tx - player.x;
  const dy = player.ty - player.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  player.bob += dt * 10;
  if (dist <= Math.max(step, 4)) {
    player.x = player.tx;
    player.y = player.ty;
    player.walking = false;
    if (onArrive) onArrive();
    return true;
  }
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  player.face = dx === 0 ? player.face : Math.sign(dx);
  return false;
}

// Aim Wren at a point on the floor. Returns nothing; arrival is handled by
// the caller through `pending`.
export function walkTo(player, x, y) {
  player.tx = x;
  player.ty = y;
  player.walking = true;
}
