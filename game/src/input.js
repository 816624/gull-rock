// Input: mouse and keyboard, in view coordinates. The canvas is scaled to
// fit the window, so a pointer event is mapped back into the 1280x800 view
// before anything else sees it. Hovering a hotspot shows its label next to
// the cursor, so the cursor always says what will answer back.
import { BAR, DIARY_PANEL, FUSE_PANEL, INVENTORY, STRIP, VIEW } from './config.js';
import { handleClick } from './actions.js';
import { ITEMS, hasItem } from './state.js';
import { hitAt, spotVisible } from './world.js';
import { sfx, toggleMute, unlockAudio } from './audio.js';

export function createInput(canvas, state, hooks) {
  let mouse = { x: 0, y: 0, inside: false };

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const ox = (rect.width - VIEW.width * scale) / 2;
    const oy = (rect.height - VIEW.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function inventoryHit(x, y) {
    if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.slot) return -1;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
      if (x >= sx && x <= sx + INVENTORY.slot) return i;
    }
    return -1;
  }

  function updateHover() {
    if (!mouse.inside) {
      state.hover = null;
      return;
    }
    const { x, y } = mouse;
    if (state.panel === 'fuse') {
      for (const sw of FUSE_PANEL.switches) {
        if (x >= sw.x && x <= sw.x + sw.w && y >= sw.y && y <= sw.y + sw.h) {
          state.hover = { label: `Throw the ${sw.colour} switch` };
          return;
        }
      }
      state.hover = { label: 'Close the fuse box' };
      return;
    }
    if (state.panel === 'diary') {
      state.hover = { label: 'Close the diary' };
      return;
    }
    const slot = inventoryHit(x, y);
    if (slot !== -1) {
      const id = state.inventory[slot];
      state.hover = { label: `${ITEMS[id].name} — ${ITEMS[id].blurb}` };
      return;
    }
    if (y >= STRIP.top) {
      state.hover = null;
      return;
    }
    const hit = hitAt(state, x, y);
    if (hit) {
      const label = state.selected && hit.kind === 'hotspot'
        ? `Use ${ITEMS[state.selected].name} on ${hit.label}`
        : hit.label;
      state.hover = { label, x, y, hotspotId: hit.kind === 'hotspot' ? hit.id : undefined };
      return;
    }
    state.hover = { label: 'Walk here', x, y };
  }

  canvas.addEventListener('pointermove', (event) => {
    mouse = { ...toView(event), inside: true };
    updateHover();
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
    state.hover = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const { x, y } = toView(event);
    if (event.button === 2) {
      state.selected = null;
      state.panel = null;
      return;
    }
    // The mute button, top right — it works on every screen.
    if (x >= 1210 && x <= 1250 && y >= 12 && y <= 52) {
      hooks.onMute(toggleMute());
      return;
    }
    // Title and win screens are owned by main.js; input only plays.
    if (hooks.isPlaying && !hooks.isPlaying()) return;
    // The inventory strip: click an item to take it in hand.
    const slot = inventoryHit(x, y);
    if (slot !== -1) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      sfx.click();
      return;
    }
    // The diary panel closes on any click; the fuse panel handles its own.
    if (state.panel === 'diary') {
      const p = DIARY_PANEL;
      if (x < p.x || x > p.x + p.w || y < p.y || y > p.y + p.h) {
        state.panel = null;
        return;
      }
      state.panel = null;
      return;
    }
    const before = state.dialogue;
    const result = handleClick(state, x, y);
    if (result === 'walk') sfx.click();
    else if (result === 'dialogue' && before) sfx.talk();
    hooks.onAction(result);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selected = null;
      state.panel = null;
      state.dialogue = null;
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute(toggleMute());
    } else if (event.key === 'Enter' && hooks.onConfirm) {
      hooks.onConfirm();
    }
  });

  return {
    mouse() {
      return mouse;
    },
    updateHover,
  };
}

// For the headless tests and the screenshot staging: drive a click at view
// coordinates through exactly the path a real pointer takes.
export function clickAt(state, x, y, hooks = { onAction() {} }) {
  const before = state.dialogue;
  const result = handleClick(state, x, y);
  if (result === 'walk') sfx.click();
  else if (result === 'dialogue' && before) sfx.talk();
  hooks.onAction(result);
  return result;
}

// Click an inventory item (select it), as a real pointer would.
export function clickInventory(state, index) {
  const id = state.inventory[index];
  if (id === undefined) return false;
  state.selected = state.selected === id ? null : id;
  return true;
}

export function hasItemSelected(state) {
  return state.selected !== null && hasItem(state, state.selected);
}
