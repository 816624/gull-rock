// What clicks do. A click never acts at once: Wren walks to the thing first, and the action
// runs on arrival, so the game is played at her pace, not the mouse's. A held item changes
// what a click means; a dialogue line or an open panel eats the click instead. Every action
// answers with a line, a panel, or a change of scene — never silence.

import { LINES, TOBIN_BEATS } from './dialogue.js';
import { tobinBeat } from './state.js';
import { hitAt, walkRange } from './world.js';
import { pressFuse, refitFuse, turnPrism, crankReady } from './puzzles.js';
import { DRY_SECONDS } from './config.js';

/** Say a line: it stays until the player clicks again. */
export function say(state, line) {
  state.dialogue = { who: line.who, text: line.text };
}

/** Take an item into the satchel, if it is not already there. */
export function take(state, item) {
  if (!state.inv.includes(item)) state.inv.push(item);
}

/** Spend an item out of the satchel (and out of the hand, if held). */
export function spend(state, item) {
  state.inv = state.inv.filter((i) => i !== item);
  if (state.held === item) state.held = null;
}

/**
 * The click the player (or a screenshot) makes, at logical coordinates. Returns what it did:
 * 'dismiss' a line was closed, 'panel' a panel took it, 'walk' Wren set off, 'held' an
 * inventory item was picked up or put away, 'none' the click landed on nothing doable.
 */
export function handleClick(state, x, y) {
  state.clicks += 1;

  // A line open: the click closes it and does nothing else. A panel open: the panel owns it.
  if (state.dialogue) {
    state.dialogue = null;
    return 'dismiss';
  }
  if (state.panel === 'fuse') return handleFuseClick(state, x, y);
  if (state.panel === 'lens') return handleLensClick(state, x, y);
  if (state.flags.won) return 'none';

  // The inventory strip: click an item to take it in hand, click it again to put it away.
  const picked = pickInventory(state, x, y);
  if (picked) return 'held';

  // A thing in the scene: walk to it, then do it. Empty ground: just walk there.
  const hit = hitAt(state, x, y);
  const range = walkRange(state);
  if (hit) {
    state.wren.targetX = Math.max(range.min, Math.min(range.max, hit.walkX));
    state.wren.queued = { kind: 'spot', id: hit.id, exit: hit.exit ?? null };
    state.wren.walking = true;
    return 'walk';
  }
  state.wren.targetX = Math.max(range.min, Math.min(range.max, x));
  state.wren.queued = null;
  state.wren.walking = true;
  return 'walk';
}

/** The inventory strip's boxes, in logical coordinates, matching render.js. */
export function inventoryBoxes(state) {
  const boxes = [];
  let x = 1280 - 56 - state.inv.length * 92;
  for (const item of state.inv) {
    boxes.push({ item, x, y: 18, w: 80, h: 80 });
    x += 92;
  }
  return boxes;
}

/** Click an inventory box: hold the item, or put it away if it is already held. */
function pickInventory(state, x, y) {
  for (const box of inventoryBoxes(state)) {
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
      state.held = state.held === box.item ? null : box.item;
      return true;
    }
  }
  return false;
}

/** Wren arrived: run what the walk was for. */
export function arrive(state) {
  const queued = state.wren.queued;
  state.wren.queued = null;
  if (!queued) return;
  if (queued.exit) {
    state.scene = queued.exit.to;
    state.wren.x = queued.exit.atX;
    state.wren.targetX = queued.exit.atX;
    return;
  }
  doSpot(state, queued.id);
}

/** What a scene thing does when Wren reaches it. */
function doSpot(state, id) {
  const f = state.flags;
  switch (state.scene + ':' + id) {
    case 'jetty:tobin': {
      f.metTobin = true;
      say(state, TOBIN_BEATS[tobinBeat(state)]);
      return;
    }
    case 'jetty:creel': {
      if (f.fishTaken) {
        say(state, LINES.creelEmpty);
      } else {
        f.fishTaken = true;
        take(state, 'fish');
        say(state, LINES.creelFish);
      }
      return;
    }
    case 'jetty:gull': {
      if (f.gullTraded) {
        say(state, LINES.gullGone);
      } else if (state.held === 'fish') {
        spend(state, 'fish');
        f.gullTraded = true;
        take(state, 'brassKey');
        say(state, LINES.gullTrade);
      } else {
        say(state, LINES.gullNoFish);
      }
      return;
    }
    case 'jetty:rowboat': {
      say(state, LINES.rowboat);
      return;
    }
    case 'jetty:steamer': {
      say(state, LINES.steamer);
      return;
    }
    case 'jetty:lighthouseFar': {
      say(state, LINES.lighthouseFar);
      return;
    }
    case 'cottage:cupboard': {
      if (f.cupboardOpen) {
        say(state, LINES.cupboardEmpty);
      } else if (state.held === 'brassKey') {
        spend(state, 'brassKey');
        f.cupboardOpen = true;
        f.oilTaken = true;
        f.matchesTaken = true;
        take(state, 'lampOil');
        take(state, 'dampMatches');
        say(state, LINES.cupboardOpen);
      } else {
        say(state, LINES.cupboardLocked);
      }
      return;
    }
    case 'cottage:diary': {
      say(state, f.diaryRead ? LINES.diaryAgain : LINES.diary);
      f.diaryRead = true;
      return;
    }
    case 'cottage:table': {
      say(state, LINES.table);
      return;
    }
    case 'cottage:stove': {
      if (state.held === 'dampMatches' && !f.matchesDry && f.matchesDrying <= 0) {
        f.matchesDrying = DRY_SECONDS;
        say(state, LINES.stoveDryStart);
      } else {
        say(state, LINES.stoveWarm);
      }
      return;
    }
    case 'cottage:cat': {
      if (f.catPetted) say(state, LINES.catAgain);
      else {
        f.catPetted = true;
        say(state, LINES.cat);
      }
      return;
    }
    case 'stair:drawer': {
      if (f.spareFuseTaken) {
        say(state, LINES.drawerEmpty);
      } else {
        f.spareFuseTaken = true;
        take(state, 'spareFuse');
        say(state, LINES.drawerSpare);
      }
      return;
    }
    case 'stair:stairWindow': {
      say(state, LINES.stairWindow);
      return;
    }
    case 'lamp:fusebox': {
      if (f.powerOn) {
        say(state, LINES.fuseFixed);
      } else if (f.fuseBlown) {
        const result = refitFuse(state);
        if (result === 'refit') {
          // The spare is in: the box opens again, switches ready, no line — the panel
          // itself says what happened, and a line here would eat the next click.
          state.panel = 'fuse';
        } else {
          say(state, LINES.fuseNoSpare);
        }
      } else {
        state.panel = 'fuse';
      }
      return;
    }
    case 'lamp:lamp': {
      if (f.lampLit) {
        say(state, LINES.lampBurning);
      } else if (!f.oilFilled) {
        if (state.held === 'lampOil') {
          spend(state, 'lampOil');
          f.oilFilled = true;
          say(state, LINES.oilPoured);
        } else {
          say(state, LINES.lampNoOil);
        }
      } else if (state.held === 'dryMatches') {
        spend(state, 'dryMatches');
        f.lampLit = true;
        say(state, LINES.lampLit);
      } else if (state.held === 'dampMatches') {
        say(state, LINES.lampDamp);
      } else {
        say(state, LINES.lampNeedsFlame);
      }
      return;
    }
    case 'lamp:prism1':
    case 'lamp:prism2':
    case 'lamp:prism3': {
      if (!f.powerOn) {
        say(state, LINES.prismsNoPower);
      } else {
        state.panel = 'lens';
      }
      return;
    }
    case 'lamp:crank': {
      if (crankReady(state)) {
        f.won = true;
      } else {
        say(state, LINES.crankTooSoon);
      }
      return;
    }
    default: {
      if (state.held === 'lantern') say(state, LINES.lanternUse);
      else if (state.held) say(state, LINES.wrongUse);
    }
  }
}

/** The fuse box panel: three switches and a close button, in logical coordinates. */
export function fusePanelBoxes() {
  return {
    red: { x: 470, y: 330, w: 110, h: 110 },
    blue: { x: 585, y: 330, w: 110, h: 110 },
    green: { x: 700, y: 330, w: 110, h: 110 },
    close: { x: 560, y: 500, w: 160, h: 56 },
  };
}

/** A click inside the fuse box panel. */
function handleFuseClick(state, x, y) {
  const boxes = fusePanelBoxes();
  for (const color of ['red', 'blue', 'green']) {
    const b = boxes[color];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      const result = pressFuse(state, color);
      if (result === 'done') {
        state.panel = null;
        say(state, LINES.fuseFixed);
      } else if (result === 'blown') {
        state.panel = null;
        say(state, LINES.fuseBlown);
      }
      return 'panel';
    }
  }
  const c = boxes.close;
  if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
    state.panel = null;
    return 'panel';
  }
  return 'panel';
}

/** The lens panel: three prisms and a close button, in logical coordinates. */
export function lensPanelBoxes() {
  return {
    prisms: [
      { x: 440, y: 300, w: 120, h: 160 },
      { x: 580, y: 280, w: 120, h: 160 },
      { x: 720, y: 300, w: 120, h: 160 },
    ],
    close: { x: 560, y: 520, w: 160, h: 56 },
  };
}

/** A click inside the lens panel. */
function handleLensClick(state, x, y) {
  const boxes = lensPanelBoxes();
  for (let i = 0; i < 3; i += 1) {
    const b = boxes.prisms[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      const result = turnPrism(state, i);
      if (result === 'aligned') {
        state.panel = null;
        say(state, LINES.prismsAligned);
      } else if (result === 'no-power') {
        state.panel = null;
        say(state, LINES.prismsNoPower);
      }
      return 'panel';
    }
  }
  const c = boxes.close;
  if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
    state.panel = null;
    return 'panel';
  }
  return 'panel';
}

/** The win overlay's button, in logical coordinates: play the night again. */
export function winButtonBox() {
  return { x: 540, y: 560, w: 200, h: 60 };
}
