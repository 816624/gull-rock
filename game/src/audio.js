// Generated sound: short WebAudio bleeps, no files and no network. A click blips, a line
// murmurs, a solved puzzle chimes, a wrong move thuds. M mutes; the context is made lazily
// on the first sound, so a quiet page load stays quiet.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  /** One note: a sine blip from `from` Hz to `to` Hz over `seconds`. */
  function blip(from, to, seconds, gainValue) {
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(from, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ac.currentTime + seconds);
      gain.gain.setValueAtTime(gainValue, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + seconds);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    click() {
      blip(660, 520, 0.07, 0.08);
    },
    talk() {
      blip(420, 560, 0.12, 0.06);
    },
    good() {
      blip(523, 523, 0.12, 0.09);
      setTimeout(() => blip(659, 659, 0.12, 0.09), 110);
      setTimeout(() => blip(784, 784, 0.2, 0.09), 220);
    },
    bad() {
      blip(220, 140, 0.18, 0.09);
    },
    win() {
      [523, 659, 784, 1047].forEach((note, i) => {
        setTimeout(() => blip(note, note, 0.25, 0.1), i * 140);
      });
    },
  };
}
