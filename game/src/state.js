// The game's state: one plain object, created fresh for every playthrough.
// Nothing outside this file mutates it except through the helpers below, so
// a headless test can read the whole game by reading one object.
import { CLOCK_START_MINUTES } from './config.js';

export const ITEMS = {
  fish: { id: 'fish', name: 'Smoked fish', blurb: 'Tobins gift. The gull will want this.' },
  'brass-key': { id: 'brass-key', name: 'Brass key', blurb: 'Small, green with salt. Fits the cupboard.' },
  'oil-can': { id: 'oil-can', name: 'Oil can', blurb: 'Heavy with lamp oil. Smells of paraffin.' },
  'matches-damp': { id: 'matches-damp', name: 'Damp matches', blurb: 'Soaked through. They will never catch like this.' },
  'matches-dry': { id: 'matches-dry', name: 'Dry matches', blurb: 'Warm from the stove. Ready to strike.' },
  diary: { id: 'diary', name: "Marlow's diary", blurb: 'Salt-stained pages, in a careful hand.' },
  'spare-fuse': { id: 'spare-fuse', name: 'Spare fuse', blurb: 'A fat ceramic fuse, still good.' },
};

export function createState() {
  return {
    scene: 'jetty',
    // Wren, the apprentice keeper. x/y is the feet; tx/ty the walk target.
    player: { x: 180, y: 560, tx: 180, ty: 560, walking: false, face: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null,
    // Overlay panels: 'fuse' (the fuse box), 'diary' (Marlow's notes).
    panel: null,
    fuse: { thrown: [], blown: false },
    prisms: [0, 0, 0],
    // Ambient clock (seconds since the game started) and story clock.
    time: 0,
    minutes: CLOCK_START_MINUTES,
    clicks: 0,
    actions: 0,
    won: false,
    wonAt: null,
    hover: null,
    // What Wren will do when she finishes walking to it.
    pending: null,
    log: [],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
}

export function replaceItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at !== -1) state.inventory[at] = to;
  else state.inventory.push(to);
  if (state.selected === from) state.selected = to;
}

export function flag(state, name, value = true) {
  state.flags[name] = value;
}

export function hasFlag(state, name) {
  return Boolean(state.flags[name]);
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function note(state, message) {
  state.log.push({ t: Number(state.time.toFixed(2)), message });
}
