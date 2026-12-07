// Keyboard and pointer input. Clicks are queued as logical coordinates and taken once by
// the loop, so a click between two frames is never lost and never counted twice. Hovering
// finds the thing under the cursor and leaves its label for the renderer; M mutes the sound,
// Escape closes a panel, Space or Enter dismisses a line.

import { hitAt } from './world.js';

export function createInput(canvas, state) {
  let clicks = [];
  let mutePressed = false;
  let escapePressed = false;
  let confirmPressed = false;

  /** Canvas client coordinates to logical 1280x800 coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const at = toLogical(event.clientX, event.clientY);
    state.mouse = at;
    if (state.panel || state.dialogue || state.flags.won) {
      state.hover = null;
      return;
    }
    state.hover = hitAt(state, at.x, at.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const at = toLogical(event.clientX, event.clientY);
    state.mouse = at;
    clicks.push(at);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.repeat) mutePressed = true;
    else if (event.code === 'Escape' && !event.repeat) escapePressed = true;
    else if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) confirmPressed = true;
    else return;
    event.preventDefault();
  });

  window.addEventListener('blur', () => {
    clicks = [];
  });

  return {
    /** The clicks since the last call, as logical {x, y} points, oldest first. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** One-shot keys since the last call: mute, escape, confirm. */
    takeKeys() {
      const taken = { mute: mutePressed, escape: escapePressed, confirm: confirmPressed };
      mutePressed = false;
      escapePressed = false;
      confirmPressed = false;
      return taken;
    },
  };
}
