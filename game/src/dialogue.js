// Every word in the game, in one place. Tobin the ferryman remembers what
// you have done: his lines change as flags are set, so talking to him twice
// is never the same conversation twice.
import { hasFlag } from './state.js';

export const DIARY_PAGES = [
  'Marlow’s diary — the last pages, in a careful hand:',
  '“The lamp drinks a can of oil a night. Fill her before you strike a match, or you’ll burn the wick dry.”',
  '“Fuses: red feeds the lamp, blue turns the lens, green sounds the foghorn. Red first, then blue, green last. Green before red and she blows — there’s a spare in the stair drawer.”',
  '“The prisms turn sunwise. One notch, three notches, two — that’s the line the light wants. Crank her round once she’s lit.”',
  '“If you’re reading this, I’ve gone to walk the rocks at low tide. Keep the light, Wren. The Meridian comes tonight.”',
];

// Tobin's line depends on where the player is in the story.
export function tobinLine(state) {
  if (hasFlag(state, 'lampLit')) {
    return '“There she burns! Look at her go — the Meridian will see that from twenty miles. You’ve got the makings of a keeper, Wren.”';
  }
  if (hasFlag(state, 'powerOn')) {
    return '“Heard the lens motor hum from the jetty. You’re nearly there — oil her, light her, and crank her round. I’ll keep the boat ready.”';
  }
  if (hasFlag(state, 'keyTaken')) {
    return '“Aye, the gull gave up her treasure. Marlow kept his oil in the cottage cupboard — and mind, the matches in there are damp as dishcloths. Warm them on the stove.”';
  }
  if (hasFlag(state, 'gotFish')) {
    return '“The gull nests above the door, thieving magpie that she is. Wave that fish at her and she’ll trade you whatever she’s hoarding.”';
  }
  if (hasFlag(state, 'metTobin')) {
    return '“The lamp’s been dark three nights, and the Meridian makes the rocks by midnight. Take a fish — the gull’s been stealing mine all week, and she owes me one.”';
  }
  return '“Wren! You made it before the weather turned. Marlow’s gone walkabout and the great lamp is dark — and the steamer Meridian makes the rocks by midnight. You’ll have to be the keeper tonight.”';
}

export const LINES = {
  // Jetty
  gullRefuses: 'The gull eyes you, head cocked, and shuffles closer to her nest. Something glints under her wing — but she is not moving for nothing.',
  gullTrade: 'You hold out the fish. The gull snatches it, gulps it down in two bites, and hops aside with a satisfied croak. Under her wing: a small brass key.',
  gullAfter: 'The gull is busy with the fish and ignores you entirely. Her nest is empty now.',
  keyTaken: 'A small brass key, green with salt. It looks like it fits the cottage cupboard.',
  rowboat: 'Your rowboat, tied fast and rocking. Tobin will row you home in the morning — if there is still a morning worth rowing home to.',
  sea: 'Black water, white rocks, and somewhere out there the Meridian, steaming closer by the hour. The light has to burn tonight.',
  lanternPost: 'The jetty lantern, unlit. Its glass is cracked and its oil is long gone — the great lamp is the one that matters.',
  oilDrum: 'An empty oil drum, rusted through. Marlow must have carried the last of the oil inside.',
  doorLocked: 'The cottage door is shut against the weather. It opens — it just needs a push.',
  // Cottage
  catFirst: 'Mackerel, the lighthouse cat, is asleep on Marlow’s diary, curled tight as a knot. She opens one eye. She is not moving for nothing.',
  catPetted: 'You scratch behind Mackerel’s ear. She purrs like a small engine, stretches, and pads off to the stove. The diary is free.',
  catAfter: 'Mackerel watches you from the stove, tail curled around her paws. She has done her part.',
  diaryBlocked: 'The diary is under the cat. Mackerel does not look like she plans to move.',
  cupboardLocked: 'Locked. The keyhole is brass, and small.',
  cupboardOpen: 'The key turns. Inside: a full can of lamp oil, and a box of matches — soaked through, worse luck.',
  cupboardAfter: 'The cupboard stands open and empty. Everything useful is in your satchel now.',
  stoveDry: 'You set the damp matches on the warm stove. Steam curls up. Give them a moment.',
  stoveDrying: 'The matches are still steaming on the stove. Not yet.',
  stoveDryDone: 'The matches are dry and warm to the touch. You pocket them.',
  stovePlain: 'The stove is banked low, but its top is still warm — warm enough to dry damp matches.',
  table: 'A tin mug, a cold plate, and a chart of the rocks with Marlow’s crossings marked in pencil. He knew these waters by heart.',
  cottageWindow: 'Rain needling the glass. Beyond it, nothing but dark water and the rocks waiting for a ship.',
  // Stair
  portrait: 'Marlow in his prime, oilskin and beard, one hand on the lamp room rail. Under the frame, in pencil: “Keep the light.”',
  drawerEmpty: 'The stair drawer. Empty now — the spare fuse is in your satchel.',
  drawer: 'The stair drawer. Inside, wrapped in cloth: a fat ceramic fuse, still good.',
  fuseLocked: 'The fuse box. Three switches — red, blue, green — and a fuse socket, dark. The lamp room above is dead quiet.',
  fuseBlown: 'A sharp crack, a smell of hot wire, and the box goes dead. The fuse has blown. Marlow’s diary said there was a spare in the stair drawer.',
  fuseFixed: 'The spare fuse seats with a click. The box is live again — and you know the order now.',
  fuseDone: 'The switches stand red, blue, green, and the box hums. Power is running up the tower.',
  // Lamp room
  lampNeedsOil: 'The great lamp, cold and dark. Her oil reservoir is empty — she needs a full can before any match is struck.',
  lampNeedsMatches: 'The lamp is full of oil, but your matches are still damp. Warm them on the cottage stove first.',
  lampNeedsPower: 'The lamp is oiled and your matches are dry — but the lens motor is dead. The fuse box on the stair has to be set right first.',
  lampLit: 'The match catches. The wick takes, and the great lamp blooms — warm, gold, alive. Now the light needs a line to follow.',
  lampAlreadyLit: 'The lamp burns steady and bright. Now the prisms, then the crank.',
  prismLocked: 'The prism will not turn. Its motor is dead — no power is reaching the lamp room yet.',
  prismTurn: 'The prism clicks round a notch. The light bends a little further toward the window.',
  prismAligned: 'The prism clicks home. The beam runs true through it now.',
  crankTooSoon: 'The crank turns, but nothing follows — the light has no line to the window yet. Oil her, light her, line up the prisms.',
  crankWin: 'You crank the lens round, and the beam sweeps out across the black water — one long, gold arm of light, reaching for the Meridian.',
  logbook: 'The lamp room logbook, open at tonight’s page. In Marlow’s hand: “Wren keeps the light tonight. She will.”',
  lampWindow: 'The great window, salt-streaked, facing the sea. Once the beam is lined up, this is where it goes out.',
  // Generic
  nothing: 'Nothing to do there.',
  useWrong: 'That does not work here.',
  needKey: 'It is locked. It needs a key.',
  needDryMatches: 'The matches are still damp. They need the warm stove.',
  walkBlocked: 'Wren shakes her head — that way is not open yet.',
};
