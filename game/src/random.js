// Ambient motion, as a pure function of time: no random numbers anywhere in
// the game, so the same clicks always play the same game and the same
// screenshot staging always paints the same frame.
export function waveAt(t, x) {
  return Math.sin(t * 1.4 + x * 0.02) * 3 + Math.sin(t * 0.7 + x * 0.043) * 2;
}
