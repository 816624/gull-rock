// The screenshot scenes behind ?shot=jetty|cottage|lamp|win. Each one plays the real game
// forward from a fresh night — real clicks through the same handleClick the player uses,
// real walks, real puzzle rules — so the frame is what a played night really looks like,
// and the same seed always gives the same frame. The cover is the cottage: a painted room,
// a dialogue line, and a satchel with three objects in it.

import { LINES } from './dialogue.js';

/** Step the world until `ready()` is true, or `maxSteps` pass; returns whether it readied. */
function settle(api, ready, maxSteps) {
  for (let i = 0; i < maxSteps; i += 1) {
    if (ready()) return true;
    api.step(1);
  }
  return ready();
}

/** Click, then settle until the night is at rest: no walk, no open line, no open panel. */
function clickRest(api, x, y) {
  api.click(x, y);
  return settle(
    api,
    () => !api.state.wren.walking && !api.state.dialogue && !api.state.panel,
    1500,
  );
}

/** Click, then settle until a dialogue line is open (or the night rests without one). */
function clickLine(api, x, y) {
  api.click(x, y);
  return settle(api, () => !!api.state.dialogue || (!api.state.wren.walking && !api.state.panel), 1500);
}

/** Click to dismiss whatever line is open. */
function dismiss(api) {
  if (!api.state.dialogue) return true;
  api.click(640, 740);
  return settle(api, () => !api.state.dialogue, 30);
}

/** Click, then settle until a panel is open. */
function clickPanel(api, x, y) {
  api.click(x, y);
  return settle(api, () => !!api.state.panel, 1500);
}

/** The centre of an inventory box by item id, for holding an item. */
function itemAt(api, item) {
  const boxes = api.inventoryBoxes();
  const box = boxes.find((b) => b.item === item);
  if (!box) throw new Error('no such item in the satchel: ' + item);
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

/** Hold an item from the satchel. */
function hold(api, item) {
  const at = itemAt(api, item);
  api.click(at.x, at.y);
  return settle(api, () => api.state.held === item, 30);
}

/** The opening moves every shot shares: fish from the creel, trade with the gull. */
function opening(api) {
  clickLine(api, 640, 600); // the creel: take the fish
  dismiss(api);
  hold(api, 'fish');
  clickLine(api, 430, 460); // the gull: trade the fish for the brass key
  dismiss(api);
}

/** Walk through an exit at (x, y) and settle in the next scene. */
function walkExit(api, x, y, scene) {
  api.click(x, y);
  return settle(api, () => api.state.scene === scene && !api.state.wren.walking, 1500);
}

/** The cover: cupboard opened with the brass key, the line left open, Wren at the cupboard. */
function cottageCover(api) {
  opening(api);
  walkExit(api, 1230, 550, 'cottage');
  hold(api, 'brassKey');
  clickLine(api, 1060, 510); // the cupboard: oil and damp matches, line left open
}

/** The cottage prefix: cupboard opened with the brass key, diary read. */
function cottagePrefix(api) {
  cottageCover(api);
  dismiss(api);
  clickLine(api, 640, 500); // the diary: the order and the numbers
  dismiss(api);
}

/** The lamp prefix: matches dried on the stove, spare fuse from the drawer. */
function lampPrefix(api) {
  cottagePrefix(api);
  hold(api, 'dampMatches');
  clickLine(api, 205, 540); // the stove: the matches go on to dry
  dismiss(api);
  settle(api, () => api.state.flags.matchesDry, 400); // three seconds on the stove
  dismiss(api);
  walkExit(api, 1210, 550, 'stair');
  clickLine(api, 315, 565); // the drawer: the spare fuse
  dismiss(api);
  walkExit(api, 1210, 550, 'lamp');
}

/** The tower lit: fuse box set right, oil poured, lamp lit, prisms lined up. */
function lightTheTower(api) {
  lampPrefix(api);
  clickPanel(api, 195, 425); // the fuse box
  api.click(525, 385); // red
  api.step(5);
  api.click(640, 385); // blue
  api.step(5);
  clickLine(api, 755, 385); // green: power on, line opens
  dismiss(api);
  hold(api, 'lampOil');
  clickLine(api, 640, 470); // the lamp: pour the oil in
  dismiss(api);
  hold(api, 'dryMatches');
  clickLine(api, 640, 470); // the lamp: strike the match
  dismiss(api);
  clickPanel(api, 505, 295); // the prisms
  api.click(500, 380); // first prism: one notch
  api.step(5);
  api.click(640, 360); // second prism: three notches
  api.step(5);
  api.click(640, 360);
  api.step(5);
  api.click(640, 360);
  api.step(5);
  api.click(780, 380); // third prism: two notches
  api.step(5);
  clickLine(api, 780, 380); // aligned: the line opens
}

/**
 * Set the night to the named scene (jetty, cottage, lamp or win; any other name is jetty)
 * and return the screen to draw over it.
 */
export function stageShot(name, api) {
  api.reset();
  if (name === 'cottage') {
    cottageCover(api);
  } else if (name === 'lamp') {
    lightTheTower(api);
  } else if (name === 'win') {
    lightTheTower(api);
    dismiss(api);
    api.click(1070, 560); // the crank
    settle(api, () => api.state.flags.won, 1500);
  } else {
    opening(api);
    clickLine(api, 890, 550); // Tobin, his second beat, left open
  }
  return { screen: 'play' };
}

/** The shot names the game offers, in dossier order: the cover first. */
export const SHOT_NAMES = ['cottage', 'jetty', 'lamp', 'win'];
