// Every tuning number and colour in one place. The playfield is a fixed 1280x800 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const VIEW = { width: 1280, height: 800, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Wren, the apprentice keeper: how fast she walks and how big she is drawn. */
export const WREN = { speed: 270, height: 66, width: 34 };

/** Seconds damp matches spend on the warm cottage stove before they are dry. */
export const DRY_SECONDS = 3;

/** The fuse box order, from Marlow's diary: red, then blue, then green. */
export const FUSE_ORDER = ['red', 'blue', 'green'];

/** The lens prisms' notches, sunwise, from Marlow's diary: one, three, two. */
export const PRISM_TARGETS = [1, 3, 2];

/** The night is dusk, not midnight: indigo sky, a last band of amber at the horizon. */
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#3a3f66',
  skyLow: '#c97e4a',
  sea: '#232c4a',
  seaLight: '#31406b',
  rock: '#2c2f3d',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  cottageWall: '#8a6b4d',
  cottageFloor: '#5d4128',
  stairWall: '#3a3f55',
  lampWall: '#4a4038',
  brass: '#d9a441',
  glass: '#bfe3ea',
  text: '#f2ead8',
  muted: '#a89f8d',
  dialogue: '#1d1a26',
  panel: '#262033',
  panelEdge: '#d9a441',
  hover: '#ffd97a',
  wrenCloak: '#3f6b4f',
  wrenHood: '#2f5240',
  tobinCoat: '#5d4a68',
  gull: '#e8e4da',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the win screen's best time is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';
