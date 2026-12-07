// Config: every number the game tunes in one place, so a scene, a puzzle or
// the pacing can be re-balanced without touching the logic that uses it.
export const VIEW = { width: 1280, height: 800 };
export const SCENE = { top: 0, bottom: 620 };
export const STRIP = { top: 620, height: 80 };
export const BAR = { top: 700, height: 100 };

// The player walks this fast; a click on a far hotspot never leaves the
// player waiting long, and the walk itself is the travel time.
export const WALK_SPEED = 300;
// How close the player must be to a hotspot before it is used.
export const USE_RANGE = 90;
// How long damp matches take on the warm stove before they are dry.
export const DRY_SECONDS = 3;

// The steamer Meridian reaches the rocks at midnight. The clock is flavour:
// it advances one minute per action and never ends the game.
export const CLOCK_START_MINUTES = 21 * 60 + 47;
export const CLOCK_DEADLINE = 'midnight';

// The lens puzzle: each prism's correct rotation, in quarter-turns clockwise
// from its drawn rest position. Marlow's diary hints at the order.
export const LENS_SOLUTION = [1, 3, 2];
// The fuse box: the order the switches must be thrown in. The diary says:
// red first, then blue, green last — green before red blows the fuse.
export const FUSE_ORDER = ['red', 'blue', 'green'];

// The inventory strip: slots the renderer paints and the input hit-tests.
export const INVENTORY = { x: 110, y: 630, slot: 64, gap: 8 };

// The fuse box panel: an overlay in the middle of the scene. render.js
// paints it from these numbers and input.js hit-tests against them.
export const FUSE_PANEL = {
  x: 390, y: 140, w: 500, h: 330,
  switches: [
    { colour: 'red', x: 450, y: 300, w: 100, h: 110 },
    { colour: 'blue', x: 590, y: 300, w: 100, h: 110 },
    { colour: 'green', x: 730, y: 300, w: 100, h: 110 },
  ],
  close: { x: 800, y: 160, w: 60, h: 36 },
};

// The diary panel: Marlow's notes, shown as a page.
export const DIARY_PANEL = { x: 340, y: 120, w: 600, h: 380 };

export const SCENE_IDS = ['jetty', 'cottage', 'stair', 'lamp'];
export const SCENE_NAMES = {
  jetty: 'The Jetty',
  cottage: "The Keeper's Cottage",
  stair: 'The Tower Stair',
  lamp: 'The Lamp Room',
};

// Palette: one dusk voice across every scene — cold blue-greys outside,
// warm amber inside, so the lamp room reads as the goal.
export const PALETTE = {
  skyTop: '#1b2a4a',
  skyMid: '#3d4f73',
  skyLow: '#c96f3f',
  sea: '#22384f',
  seaDark: '#16283c',
  rock: '#4a4640',
  rockDark: '#35322d',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  woodLight: '#8a6238',
  plaster: '#cbba90',
  plasterWall: '#c9b896',
  plasterDark: '#a8946e',
  floor: '#5d4128',
  lampGlow: '#ffd27a',
  lampHot: '#fff3c4',
  ink: '#20242c',
  paper: '#efe6c8',
  ui: '#10151d',
  uiEdge: '#3a4a5f',
  accent: '#e8b34b',
  wrenCoat: '#e8c33c',
  wrenSkin: '#e8b98a',
  wrenHair: '#5a3a22',
};
