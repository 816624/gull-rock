// The four scenes of the night: the jetty, the cottage, the tower stair and the lamp room.
// Each scene is data — where things stand, what they are called, when they show — and the
// actions live in actions.js, so the world never decides what a click means, only what is
// there to click. Coordinates are logical (1280x800); Wren walks the ground line at y 640.

/** A hotspot: a rectangle, a label, and the walk-to point in front of it. */
function spot(id, x, y, w, h, label, walkX) {
  return { id, x, y, w, h, label, walkX: walkX ?? x + w / 2 };
}

/** An exit: a hotspot that changes the scene, arriving at `atX` on the other side. */
function exit(id, x, y, w, h, label, to, atX) {
  return { id, x, y, w, h, label, walkX: x + w / 2, exit: { to, atX } };
}

export const SCENES = {
  jetty: {
    name: 'The Jetty',
    spots: [
      spot('tobin', 845, 470, 110, 170, 'Tobin the ferryman', 790),
      spot('gull', 395, 420, 90, 80, 'The thieving gull', 430),
      spot('creel', 585, 570, 110, 70, 'The fish creel', 640),
      spot('rowboat', 700, 590, 150, 60, "Tobin's rowboat", 760),
      spot('steamer', 180, 250, 260, 90, 'The steamer Meridian', 300),
      spot('lighthouseFar', 1000, 300, 150, 220, 'Gull Rock, across the water', 1060),
    ],
    exits: [exit('to-cottage', 1180, 470, 100, 170, 'Path to the cottage', 'cottage', 150)],
  },
  cottage: {
    name: "The Keeper's Cottage",
    spots: [
      spot('stove', 130, 430, 150, 210, 'The warm stove', 210),
      spot('cat', 320, 660, 90, 80, 'The cottage cat', 365),
      spot('table', 540, 480, 220, 160, "Marlow's table", 650),
      spot('diary', 600, 470, 90, 60, "Marlow's diary", 640),
      spot('cupboard', 980, 380, 160, 260, "Marlow's cupboard", 1060),
    ],
    exits: [
      exit('to-jetty', 20, 470, 90, 170, 'Door to the jetty', 'jetty', 1150),
      exit('to-stair', 1160, 470, 100, 170, 'Stairs to the tower', 'stair', 150),
    ],
  },
  stair: {
    name: 'The Tower Stair',
    spots: [
      spot('drawer', 250, 520, 130, 90, 'The stair drawer', 315),
      spot('stairWindow', 640, 300, 180, 200, 'The stair window', 700),
    ],
    exits: [
      exit('to-cottage', 20, 470, 90, 170, 'Down to the cottage', 'cottage', 1150),
      exit('to-lamp', 1160, 470, 100, 170, 'Up to the lamp room', 'lamp', 150),
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    spots: [
      spot('fusebox', 130, 330, 130, 190, 'The fuse box', 200),
      spot('lamp', 560, 300, 160, 340, 'The great lamp', 640),
      spot('prism1', 470, 250, 70, 90, 'First prism', 500),
      spot('prism2', 610, 230, 70, 90, 'Second prism', 645),
      spot('prism3', 750, 250, 70, 90, 'Third prism', 785),
      spot('crank', 1010, 480, 120, 160, 'The lens crank', 1070),
    ],
    exits: [exit('to-stair', 20, 470, 90, 170, 'Down to the stair', 'stair', 1150)],
  },
};

/** The spots a scene shows right now: the gull leaves once it has traded, the creel empties. */
export function visibleSpots(state) {
  const scene = SCENES[state.scene];
  const f = state.flags;
  return scene.spots.filter((s) => {
    if (state.scene === 'jetty' && s.id === 'gull' && f.gullTraded) return false;
    if (state.scene === 'jetty' && s.id === 'creel' && f.fishTaken) return false;
    return true;
  });
}

/** The exits a scene shows right now: every exit, always. */
export function visibleExits(state) {
  return SCENES[state.scene].exits;
}

/** Every clickable thing in the scene right now, exits included, in paint order. */
export function clickables(state) {
  return [...visibleSpots(state), ...visibleExits(state)];
}

/** The clickable thing under logical point (x, y), or null. Later ones win ties. */
export function hitAt(state, x, y) {
  const list = clickables(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const s = list[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

/** The walkable range of a scene: Wren never walks off the edge or into the sea. */
export function walkRange(state) {
  return { min: 60, max: 1220 };
}
