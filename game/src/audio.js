// Sound: small WebAudio blips, generated, no files and no network. The
// context is created on the first user gesture (browsers forbid sound
// before one), and every effect is a short oscillator phrase. M mutes.
let ctx = null;
let muted = false;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function unlockAudio() {
  const ac = audio();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  click() { blip(660, 0.06, 'triangle', 0.05); },
  step() { blip(180, 0.05, 'sine', 0.03); },
  pickup() { blip(520, 0.09, 'sine', 0.07); blip(780, 0.12, 'sine', 0.07, 0.08); },
  talk() { blip(440, 0.08, 'triangle', 0.05); blip(550, 0.08, 'triangle', 0.05, 0.09); },
  gull() { blip(1180, 0.12, 'sawtooth', 0.04); blip(900, 0.14, 'sawtooth', 0.04, 0.12); },
  clunk() { blip(140, 0.12, 'square', 0.06); },
  fuseBlown() { blip(220, 0.25, 'sawtooth', 0.08); blip(110, 0.35, 'sawtooth', 0.08, 0.05); },
  powerOn() { blip(330, 0.12, 'sine', 0.07); blip(495, 0.12, 'sine', 0.07, 0.1); blip(660, 0.2, 'sine', 0.07, 0.2); },
  prism() { blip(880, 0.07, 'triangle', 0.06); },
  lampLit() {
    blip(392, 0.15, 'sine', 0.07);
    blip(523, 0.15, 'sine', 0.07, 0.12);
    blip(659, 0.3, 'sine', 0.07, 0.24);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.35, 'sine', 0.08, i * 0.16));
  },
};
