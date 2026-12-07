// Every word in the game, in one place. Tobin remembers what the night has done, so his
// lines change as the story moves; everything else answers back with a line and a way on.
// Wrong moves never end the night — they say why, and what to try instead.

export const TOBIN_BEATS = [
  {
    who: 'Tobin the ferryman',
    text: "Evening, keeper. Lamp's dark, Marlow's gone, and the Meridian's due at midnight. You're the apprentice, then? Best get moving — the rocks don't wait.",
  },
  {
    who: 'Tobin the ferryman',
    text: "That gull's been at my creel all week, thieving thing. It'd trade its own mother for a fish — and it's sitting on something brass, if your eyes are sharp.",
  },
  {
    who: 'Tobin the ferryman',
    text: "Brass key, eh? That'll be Marlow's cupboard key. Oil and matches in there, if the damp hasn't got them. Mind the stove — wet matches are no use to anyone.",
  },
  {
    who: 'Tobin the ferryman',
    text: "Lights on in the tower? Then there's hope yet. The prisms take Marlow's numbers — his diary has them, one, three, two — and then the crank.",
  },
  {
    who: 'Tobin the ferryman',
    text: "She's burning! Now line the prisms and crank her round. The Meridian's counting on you, keeper.",
  },
];

export const LINES = {
  // The jetty.
  creelFish: {
    who: 'Wren',
    text: 'You lift the lid: one silver fish, still cold from the creel. Tobin won\'t miss one — and the gull has been eyeing it all evening.',
  },
  creelEmpty: {
    who: 'Wren',
    text: 'The creel is empty now. Just damp straw and the smell of the sea.',
  },
  gullNoFish: {
    who: 'The gull',
    text: 'The gull snaps at your empty hands, rattles the brass key in its beak, and goes back to guarding it. It wants a fish. Nothing else will do.',
  },
  gullTrade: {
    who: 'The gull',
    text: 'The gull snatches the fish, drops the brass key at your feet, and is gone over the water before you can blink. A fair trade, by gull law.',
  },
  gullGone: {
    who: 'Wren',
    text: 'The post stands empty. The gull is out over the water, enjoying its fish.',
  },
  steamer: {
    who: 'Wren',
    text: 'The Meridian, out on the dark water, running without a light to steer by. Midnight, the rocks, and no lamp. Not if you can help it.',
  },
  lighthouseFar: {
    who: 'Wren',
    text: 'Gull Rock, standing in the sea with its lamp dark. It looks smaller from here than it does from inside it.',
  },
  rowboat: {
    who: 'Wren',
    text: "Tobin's rowboat, tied up tight. The creel beside it is where the fish are kept.",
  },
  // The cottage.
  cupboardLocked: {
    who: 'Wren',
    text: 'Locked. The keyhole is brass, and old — the same brass as the key the gull was guarding.',
  },
  cupboardOpen: {
    who: 'Wren',
    text: 'The brass key turns. Inside: a tin of lamp oil, and a box of matches — soaked clean through. The oil will do. The matches need drying.',
  },
  cupboardEmpty: {
    who: 'Wren',
    text: 'The cupboard stands open. Oil tin gone, matches gone. Nothing left but dust and the smell of paraffin.',
  },
  diary: {
    who: "Marlow's diary",
    text: "Last page, in a shaking hand: 'Fuse box — red, then blue, then green. Prisms: one, three, two, sunwise. If the lamp won't light, the matches are damp. Dry them on the stove.'",
  },
  diaryAgain: {
    who: "Marlow's diary",
    text: "'Fuse box — red, then blue, then green. Prisms: one, three, two, sunwise.' The ink is smudged where his hand shook.",
  },
  stoveDryStart: {
    who: 'Wren',
    text: 'You lay the damp matches on the warm stove. They need a little while to dry — keep an eye on them.',
  },
  stoveDryDone: {
    who: 'Wren',
    text: 'The matches are dry. They\'ll strike now — carefully does it.',
  },
  stoveWarm: {
    who: 'Wren',
    text: 'The stove is warm. Good for drying things. Or hands. Mostly hands, on a night like this.',
  },
  cat: {
    who: 'The cottage cat',
    text: 'The cat allows exactly one stroke of its head, then returns to guarding the hearth with great seriousness.',
  },
  catAgain: {
    who: 'The cottage cat',
    text: 'The cat has decided you have had your one stroke. It does not negotiate.',
  },
  table: {
    who: 'Wren',
    text: "Marlow's table: a cold cup, a pencil worn to a stub, and his diary, open at the last page.",
  },
  // The stair.
  drawerSpare: {
    who: 'Wren',
    text: 'A spare fuse, wrapped in oilcloth. Marlow thought of everything — except, apparently, staying.',
  },
  drawerEmpty: {
    who: 'Wren',
    text: 'The drawer is empty now, save for a coil of string and a button.',
  },
  stairWindow: {
    who: 'Wren',
    text: 'Through the stair window: the sea, the dark, and the Meridian\'s running lights, coming on.',
  },
  // The lamp room.
  lampNoOil: {
    who: 'Wren',
    text: 'The great lamp is dry as a bone. It needs oil first — Marlow keeps a tin in the cottage cupboard.',
  },
  lampNeedsFlame: {
    who: 'Wren',
    text: 'The lamp is full of oil. Now it needs a flame — dry matches, and a steady hand.',
  },
  lampDamp: {
    who: 'Wren',
    text: "The matches hiss and die. They're soaked through — dry them on the cottage stove first.",
  },
  lampLit: {
    who: 'Wren',
    text: 'The match catches. The great lamp wakes, and the whole room turns gold.',
  },
  lampBurning: {
    who: 'Wren',
    text: 'The lamp burns steady and bright. Now the prisms, and then the crank.',
  },
  oilPoured: {
    who: 'Wren',
    text: 'You pour the oil in, slow and careful. The lamp drinks it down.',
  },
  prismsNoPower: {
    who: 'Wren',
    text: "The prisms won't turn. The mechanism is dead — the tower needs power first. The fuse box is on the wall.",
  },
  prismsAligned: {
    who: 'Wren',
    text: 'Click. Click. The prisms settle, and the beam lines up with the great window. One crank, and she\'s out to sea.',
  },
  crankTooSoon: {
    who: 'Wren',
    text: "The crank won't budge. The lamp must be lit and the prisms lined up first — then she'll turn.",
  },
  fuseBlown: {
    who: 'Wren',
    text: 'The fuse blows with a pop and a smell of burnt wire. The spare is in the stair drawer — Marlow always kept one there.',
  },
  fuseFixed: {
    who: 'Wren',
    text: 'The switches hold. Somewhere below, the tower hums awake — the prisms will turn now.',
  },
  fuseRefit: {
    who: 'Wren',
    text: 'You fit the spare fuse. The box is ready to try again — red, then blue, then green.',
  },
  fuseNoSpare: {
    who: 'Wren',
    text: 'The fuse is blown and you have no spare. Marlow kept one in the stair drawer.',
  },
  // Held-item misses: a line, and the night goes on.
  wrongUse: {
    who: 'Wren',
    text: "That doesn't work here. Some things want doing in their own order — the diary knows it, if you've read it.",
  },
  lanternUse: {
    who: 'Wren',
    text: 'Your lantern. It keeps the dark off your boots, and that is enough work for one lantern.',
  },
  winTitle: 'The Light Is Lit',
  winText:
    'You crank the lens round, and the beam sweeps out across the water — and the Meridian answers with her horn, long and low. Gull Rock is lit. The rocks can wait another night.',
};
