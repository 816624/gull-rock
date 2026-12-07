// The world: every scene, hotspot and exit, as data. Positions are in the
// 1280x800 view. Each hotspot has a click box, a label the cursor shows,
// and an approach point Wren walks to before she uses it. What a hotspot
// *does* lives in actions.js; this file only says where things are.
export const SCENES = {
  jetty: {
    floorY: 560,
    walk: [70, 1210],
    spawn: { x: 180, y: 560 },
    hotspots: [
      { id: 'tobin', rect: [840, 330, 120, 230], at: [800, 560], label: 'Talk to Tobin' },
      { id: 'gull', rect: [120, 250, 150, 120], at: [240, 560], label: "The gull's nest" },
      { id: 'rowboat', rect: [330, 500, 200, 90], at: [430, 560], label: 'Your rowboat' },
      { id: 'sea', rect: [1020, 430, 180, 130], at: [1060, 560], label: 'The black water' },
      { id: 'lantern', rect: [590, 330, 60, 230], at: [620, 560], label: 'The jetty lantern' },
      { id: 'drum', rect: [1120, 490, 90, 70], at: [1150, 560], label: 'An empty oil drum' },
    ],
    exits: [
      { id: 'to-cottage', rect: [1210, 380, 70, 180], at: [1210, 560], label: 'Enter the cottage', target: 'cottage' },
    ],
  },
  cottage: {
    floorY: 560,
    walk: [70, 1210],
    spawn: { x: 180, y: 560 },
    hotspots: [
      { id: 'cat', rect: [640, 380, 130, 80], at: [700, 560], label: 'Mackerel the cat' },
      { id: 'diary', rect: [700, 420, 90, 50], at: [700, 560], label: "Marlow's diary" },
      { id: 'cupboard', rect: [150, 280, 130, 280], at: [280, 560], label: 'The cupboard' },
      { id: 'stove', rect: [1000, 380, 130, 180], at: [1000, 560], label: 'The stove' },
      { id: 'table', rect: [560, 440, 260, 70], at: [690, 560], label: 'The kitchen table' },
      { id: 'window', rect: [400, 210, 150, 130], at: [475, 560], label: 'The window' },
    ],
    exits: [
      { id: 'to-jetty', rect: [0, 380, 70, 180], at: [70, 560], label: 'Out to the jetty', target: 'jetty' },
      { id: 'to-stair', rect: [1210, 380, 70, 180], at: [1210, 560], label: 'Up the tower stair', target: 'stair' },
    ],
  },
  stair: {
    floorY: 560,
    walk: [70, 1210],
    spawn: { x: 180, y: 560 },
    hotspots: [
      { id: 'fusebox', rect: [280, 220, 130, 150], at: [345, 560], label: 'The fuse box' },
      { id: 'drawer', rect: [600, 400, 130, 90], at: [665, 560], label: 'The stair drawer' },
      { id: 'portrait', rect: [920, 200, 110, 140], at: [975, 560], label: "Marlow's portrait" },
      { id: 'stair-window', rect: [120, 220, 130, 140], at: [185, 560], label: 'The stair window' },
    ],
    exits: [
      { id: 'to-cottage', rect: [0, 380, 70, 180], at: [70, 560], label: 'Down to the cottage', target: 'cottage' },
      { id: 'to-lamp', rect: [1210, 380, 70, 180], at: [1210, 560], label: 'Up to the lamp room', target: 'lamp' },
    ],
  },
  lamp: {
    floorY: 560,
    walk: [70, 1210],
    spawn: { x: 180, y: 560 },
    hotspots: [
      { id: 'lamp', rect: [340, 180, 180, 280], at: [430, 560], label: 'The great lamp' },
      { id: 'prism0', rect: [600, 320, 90, 90], at: [645, 560], label: 'Prism — click to turn' },
      { id: 'prism1', rect: [800, 270, 90, 90], at: [845, 560], label: 'Prism — click to turn' },
      { id: 'prism2', rect: [990, 300, 90, 90], at: [1035, 560], label: 'Prism — click to turn' },
      { id: 'crank', rect: [180, 440, 110, 120], at: [235, 560], label: 'The lens crank' },
      { id: 'logbook', rect: [900, 480, 130, 70], at: [965, 560], label: 'The logbook' },
      { id: 'lamp-window', rect: [1140, 220, 120, 160], at: [1150, 560], label: 'The great window' },
    ],
    exits: [
      { id: 'to-stair', rect: [0, 380, 70, 180], at: [70, 560], label: 'Down the tower stair', target: 'stair' },
    ],
  },
};

// The click box a hotspot uses right now. The cat moves: before she is
// petted she sits on the diary at the table; after, she naps by the stove.
export function spotRect(state, spot) {
  if (spot.id === 'cat' && state.flags.catPetted) return [930, 500, 110, 60];
  return spot.rect;
}

// Find the hotspot or exit under a point, in the current scene. Exits win
// ties so a door is never hidden behind something standing in front of it.
export function hitAt(state, x, y) {
  const scene = SCENES[state.scene];
  for (const exit of scene.exits) {
    const [ex, ey, ew, eh] = exit.rect;
    if (x >= ex && x <= ex + ew && y >= ey && y <= ey + eh) return { kind: 'exit', ...exit };
  }
  for (const spot of scene.hotspots) {
    if (!spotVisible(state, spot)) continue;
    const [hx, hy, hw, hh] = spotRect(state, spot);
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return { kind: 'hotspot', ...spot };
  }
  return null;
}

// Is this hotspot still something to show? The gull's key, once taken, is
// gone; the diary is hidden under the cat until she is petted.
export function spotVisible(state, spot) {
  if (spot.id === 'diary') return state.flags.catPetted === true;
  return true;
}
