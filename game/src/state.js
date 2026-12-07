// The one state object: everything the game is, in one place, so a screenshot, a save or a
// test can read it whole. Nothing here is wall-clock time: `steps` counts fixed 1/60 s
// updates, so the same clicks always play out the same way.

export const SCENES = ['jetty', 'cottage', 'stair', 'lamp'];

/** A fresh night: Wren on the jetty at dusk, lamp dark, her own lantern in the satchel. */
export function freshState() {
  return {
    scene: 'jetty',
    // Wren's walk: where she stands, where she is headed, and what she will do on arrival.
    wren: { x: 170, targetX: 170, walking: false, facing: 1, queued: null },
    // The satchel: item ids in order. Wren starts with her own lantern, so the strip is
    // never empty and the night never leaves her without light.
    inv: ['lantern'],
    // The item in hand, or null. Click an item to take it in hand, click a scene thing to
    // use it on, click the item again (or empty ground) to put it away.
    held: null,
    // The story, as flags. Nothing is hidden anywhere else.
    flags: {
      metTobin: false,
      fishTaken: false,
      gullTraded: false,
      diaryRead: false,
      cupboardOpen: false,
      oilTaken: false,
      matchesTaken: false,
      matchesDrying: 0,
      matchesDry: false,
      catPetted: false,
      spareFuseTaken: false,
      fuseBlown: false,
      fusePressed: [],
      powerOn: false,
      oilFilled: false,
      lampLit: false,
      prisms: [0, 0, 0],
      prismsAligned: false,
      won: false,
    },
    // The open dialogue line, or null: { who, text }.
    dialogue: null,
    // The open panel, or null: 'fuse' or 'lens'.
    panel: null,
    // Fixed-step count since the night began; ambient motion and the win time read this.
    steps: 0,
    // Clicks the night has taken; the win screen reports it.
    clicks: 0,
    // Sound on or off; M flips it.
    muted: false,
    // The hovered hotspot's label, or null; the renderer paints it by the cursor.
    hover: null,
    // Cursor position in logical coordinates, for the hover label.
    mouse: { x: 0, y: 0 },
  };
}

/** The win time in whole seconds, from the step count. */
export function winSeconds(state) {
  return Math.floor(state.steps / 60);
}

/** Tobin's beat: which of his five lines he is on, from what the night has done. */
export function tobinBeat(state) {
  const f = state.flags;
  if (f.lampLit) return 4;
  if (f.powerOn) return 3;
  if (f.gullTraded) return 2;
  if (f.fishTaken) return 1;
  return 0;
}

/** Has the night been won: lamp lit, prisms lined up, power on, crank turned. */
export function isWon(state) {
  return state.flags.won;
}
