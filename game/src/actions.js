// Actions: what happens when Wren is clicked somewhere. A click never does
// its work at once when the target is far away — she walks there first, then
// uses it — so walking and using answer a single click. Using an inventory
// item on a hotspot is the same path with the item in hand.
import { FUSE_ORDER, FUSE_PANEL } from './config.js';
import { SCENES, hitAt } from './world.js';
import { DIARY_PAGES, LINES, tobinLine } from './dialogue.js';
import { beamLinedUp, canCrank, replaceFuse, throwFuse, turnPrism } from './puzzles.js';
import { flag, giveItem, hasFlag, hasItem, note, replaceItem, say, takeItem } from './state.js';
import { stepWalk, walkTo } from './walk.js';

// The story clock advances one minute per thing Wren does.
function tick(state) {
  state.actions += 1;
  state.minutes += 1;
}

function clockText(state) {
  const h = Math.floor(state.minutes / 60) % 24;
  const m = state.minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function timeLeft(state) {
  return clockText(state);
}

// ---- the click pipeline -------------------------------------------------

// A click at view coordinates. Returns 'dialogue' when it only dismissed a
// line, 'panel' when it hit an open panel, 'walk' when Wren set off, or
// 'used' when something happened at once (an item used from where she stood).
export function handleClick(state, x, y) {
  state.clicks += 1;
  if (state.panel === 'fuse') return fusePanelClick(state, x, y);
  if (state.panel === 'diary') {
    state.panel = null;
    note(state, 'Closed the diary.');
    return 'panel';
  }
  if (state.dialogue) {
    state.dialogue = null;
    return 'dialogue';
  }
  const hit = hitAt(state, x, y);
  if (hit) {
    // An inventory item in hand is used on the hotspot once Wren reaches it.
    if (state.selected && hit.kind === 'hotspot') {
      const item = state.selected;
      walkTo(state.player, hit.at[0], hit.at[1]);
      state.pending = { kind: 'use', item, id: hit.id };
      return 'walk';
    }
    walkTo(state.player, hit.at[0], hit.at[1]);
    state.pending = { kind: hit.kind, id: hit.id, target: hit.target };
    return 'walk';
  }
  // Clicking empty floor with an item in hand puts the item away.
  if (state.selected) {
    state.selected = null;
    return 'used';
  }
  // Plain floor: walk there. Clamp to the scene's walkable stretch.
  const scene = SCENES[state.scene];
  const cx = Math.min(scene.walk[1], Math.max(scene.walk[0], x));
  walkTo(state.player, cx, scene.floorY);
  state.pending = null;
  return 'walk';
}

// Advance the game one fixed step: the walk, the drying matches, the lamp.
export function stepGame(state, dt) {
  state.time += dt;
  stepWalk(state.player, dt, () => {
    const pending = state.pending;
    state.pending = null;
    if (!pending) return;
    if (pending.kind === 'exit') changeScene(state, pending.target);
    else if (pending.kind === 'use') useItemOn(state, pending.item, pending.id);
    else resolveHotspot(state, pending.id);
  });
  // Damp matches on the warm stove dry on their own after a few seconds.
  if (hasFlag(state, 'matchesDrying') && state.time >= state.flags.matchesDryAt) {
    flag(state, 'matchesDrying', false);
    replaceItem(state, 'matches-damp', 'matches-dry');
    say(state, 'Wren', LINES.stoveDryDone);
    note(state, 'Matches dried on the stove.');
  }
}

function changeScene(state, target) {
  state.scene = target;
  const spawn = SCENES[target].spawn;
  state.player.x = spawn.x;
  state.player.y = spawn.y;
  state.player.tx = spawn.x;
  state.player.ty = spawn.y;
  state.player.walking = false;
  note(state, `Entered ${target}.`);
}

// ---- hotspots -----------------------------------------------------------

function resolveHotspot(state, id) {
  tick(state);
  switch (id) {
    case 'tobin': {
      if (!hasFlag(state, 'metTobin')) {
        flag(state, 'metTobin');
        giveItem(state, 'fish');
        flag(state, 'gotFish');
        note(state, 'Tobin gave Wren a smoked fish.');
      }
      say(state, 'Tobin', tobinLine(state));
      return;
    }
    case 'gull': {
      if (hasFlag(state, 'gullFed')) {
        say(state, 'Wren', LINES.gullAfter);
        return;
      }
      say(state, 'Wren', LINES.gullRefuses);
      return;
    }
    case 'rowboat': say(state, 'Wren', LINES.rowboat); return;
    case 'sea': say(state, 'Wren', LINES.sea); return;
    case 'lantern': say(state, 'Wren', LINES.lanternPost); return;
    case 'drum': say(state, 'Wren', LINES.oilDrum); return;
    case 'cat': {
      if (!hasFlag(state, 'catPetted')) {
        flag(state, 'catPetted');
        say(state, 'Wren', LINES.catPetted);
        note(state, 'Mackerel moved off the diary.');
      } else {
        say(state, 'Wren', LINES.catAfter);
      }
      return;
    }
    case 'diary': {
      if (!hasFlag(state, 'catPetted')) {
        say(state, 'Wren', LINES.diaryBlocked);
        return;
      }
      if (!hasFlag(state, 'diaryRead')) {
        flag(state, 'diaryRead');
        giveItem(state, 'diary');
        note(state, 'Wren took Marlow’s diary.');
      }
      state.panel = 'diary';
      return;
    }
    case 'cupboard': {
      if (hasFlag(state, 'cupboardOpen')) {
        say(state, 'Wren', LINES.cupboardAfter);
        return;
      }
      say(state, 'Wren', LINES.cupboardLocked);
      return;
    }
    case 'stove': {
      if (hasItem(state, 'matches-damp') && !hasFlag(state, 'matchesDrying')) {
        flag(state, 'matchesDrying');
        state.flags.matchesDryAt = state.time + 3;
        say(state, 'Wren', LINES.stoveDry);
        note(state, 'Matches set on the stove to dry.');
        return;
      }
      if (hasFlag(state, 'matchesDrying')) {
        say(state, 'Wren', LINES.stoveDrying);
        return;
      }
      say(state, 'Wren', LINES.stovePlain);
      return;
    }
    case 'table': say(state, 'Wren', LINES.table); return;
    case 'window': say(state, 'Wren', LINES.cottageWindow); return;
    case 'portrait': say(state, 'Wren', LINES.portrait); return;
    case 'drawer': {
      if (hasFlag(state, 'spareFuseTaken')) {
        say(state, 'Wren', LINES.drawerEmpty);
        return;
      }
      flag(state, 'spareFuseTaken');
      giveItem(state, 'spare-fuse');
      say(state, 'Wren', LINES.drawer);
      note(state, 'Wren took the spare fuse.');
      return;
    }
    case 'stair-window': say(state, 'Wren', LINES.cottageWindow); return;
    case 'fusebox': {
      state.panel = 'fuse';
      return;
    }
    case 'lamp': {
      if (hasFlag(state, 'lampLit')) {
        say(state, 'Wren', LINES.lampAlreadyLit);
        return;
      }
      if (!hasFlag(state, 'lampOiled')) {
        say(state, 'Wren', LINES.lampNeedsOil);
        return;
      }
      if (!hasItem(state, 'matches-dry')) {
        say(state, 'Wren', hasItem(state, 'matches-damp') ? LINES.needDryMatches : LINES.lampNeedsMatches);
        return;
      }
      takeItem(state, 'matches-dry');
      flag(state, 'lampLit');
      say(state, 'Wren', LINES.lampLit);
      note(state, 'The great lamp is lit.');
      return;
    }
    case 'prism0':
    case 'prism1':
    case 'prism2': {
      const index = Number(id.slice(-1));
      const verdict = turnPrism(state, index);
      if (verdict === 'locked') say(state, 'Wren', LINES.prismLocked);
      else if (verdict === 'aligned') say(state, 'Wren', LINES.prismAligned);
      else say(state, 'Wren', LINES.prismTurn);
      note(state, `Prism ${index + 1} turned to ${state.prisms[index]}.`);
      return;
    }
    case 'crank': {
      if (canCrank(state)) {
        state.won = true;
        state.wonAt = state.time;
        say(state, 'Wren', LINES.crankWin);
        note(state, 'The beam is out. The Meridian is safe. Wren won.');
      } else {
        say(state, 'Wren', LINES.crankTooSoon);
      }
      return;
    }
    case 'logbook': say(state, 'Wren', LINES.logbook); return;
    case 'lamp-window': say(state, 'Wren', LINES.lampWindow); return;
    default:
      say(state, 'Wren', LINES.nothing);
  }
}

// ---- using an inventory item on a hotspot -------------------------------

export function useItemOn(state, itemId, hotspotId) {
  tick(state);
  state.selected = null;
  switch (`${itemId}|${hotspotId}`) {
    case 'fish|gull': {
      if (hasFlag(state, 'gullFed')) {
        say(state, 'Wren', LINES.gullAfter);
        return;
      }
      takeItem(state, 'fish');
      flag(state, 'gullFed');
      giveItem(state, 'brass-key');
      say(state, 'Wren', LINES.gullTrade);
      note(state, 'The gull traded a brass key for the fish.');
      return;
    }
    case 'brass-key|cupboard': {
      if (hasFlag(state, 'cupboardOpen')) {
        say(state, 'Wren', LINES.cupboardAfter);
        return;
      }
      flag(state, 'cupboardOpen');
      takeItem(state, 'brass-key');
      giveItem(state, 'oil-can');
      giveItem(state, 'matches-damp');
      say(state, 'Wren', LINES.cupboardOpen);
      note(state, 'Cupboard opened: oil can and damp matches taken.');
      return;
    }
    case 'oil-can|lamp': {
      if (hasFlag(state, 'lampOiled')) {
        say(state, 'Wren', LINES.lampAlreadyLit);
        return;
      }
      flag(state, 'lampOiled');
      takeItem(state, 'oil-can');
      say(state, 'Wren', 'You pour the oil in, slow and steady. The reservoir is full.');
      note(state, 'Lamp oiled.');
      return;
    }
    case 'spare-fuse|fusebox': {
      if (!state.fuse.blown) {
        say(state, 'Wren', 'The fuse in the box is fine. This one is a spare — keep it.');
        return;
      }
      takeItem(state, 'spare-fuse');
      replaceFuse(state);
      say(state, 'Wren', LINES.fuseFixed);
      note(state, 'Spare fuse fitted.');
      return;
    }
    case 'matches-dry|lamp': {
      // Striking a dry match on the lamp is the same as clicking the lamp.
      resolveHotspot(state, 'lamp');
      return;
    }
    case 'matches-damp|lamp': {
      say(state, 'Wren', LINES.needDryMatches);
      return;
    }
    case 'matches-damp|stove': {
      // Same as clicking the stove while carrying them.
      resolveHotspot(state, 'stove');
      return;
    }
    default:
      say(state, 'Wren', LINES.useWrong);
  }
}

// ---- the fuse box panel ---------------------------------------------------

function fusePanelClick(state, x, y) {
  const close = FUSE_PANEL.close;
  if (x >= close.x && x <= close.x + close.w && y >= close.y && y <= close.y + close.h) {
    state.panel = null;
    return 'panel';
  }
  for (const sw of FUSE_PANEL.switches) {
    if (x >= sw.x && x <= sw.x + sw.w && y >= sw.y && y <= sw.y + sw.h) {
      const verdict = throwFuse(state, sw.colour);
      tick(state);
      if (verdict === 'blown') {
        say(state, 'Wren', LINES.fuseBlown);
        note(state, `Fuse blown on ${sw.colour}.`);
      } else if (verdict === 'done') {
        flag(state, 'powerOn');
        state.panel = null;
        say(state, 'Wren', LINES.fuseDone);
        note(state, 'Power on: red, blue, green.');
      } else if (verdict === 'dead') {
        say(state, 'Wren', 'The box is dead. The fuse has blown — fit the spare first.');
      } else {
        say(state, 'Wren', `The ${sw.colour} switch clunks over. The box hums a little louder.`);
      }
      return 'panel';
    }
  }
  return 'panel';
}

// ---- misc -----------------------------------------------------------------

export function diaryText() {
  return DIARY_PAGES;
}

export function fuseOrderHint() {
  return FUSE_ORDER.join(' → ');
}

export function restart(state) {
  const fresh = state;
  const keepLog = fresh.log;
  Object.assign(fresh, {
    scene: 'jetty',
    player: { x: 180, y: 560, tx: 180, ty: 560, walking: false, face: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null,
    panel: null,
    fuse: { thrown: [], blown: false },
    prisms: [0, 0, 0],
    time: 0,
    minutes: 21 * 60 + 47,
    clicks: 0,
    actions: 0,
    won: false,
    wonAt: null,
    hover: null,
    pending: null,
    log: keepLog,
  });
}
