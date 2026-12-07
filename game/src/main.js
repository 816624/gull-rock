// Boot and the one loop: clicks are read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The night moves between four scenes, and the lamp room ends it.
//
// ?seed=N fixes the ambient motion. ?shot=cottage|jetty|lamp|win (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady, so a
// screenshot is a real frame of a real played night.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { freshState } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { handleClick, say, take, spend, inventoryBoxes, winButtonBox } from './actions.js';
import { stepWalk } from './walk.js';
import { stageShot } from './shots.js';
import { LINES } from './dialogue.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const rng = createRandom(seed);
const renderer = createRenderer(canvas, rng);
const audio = createAudio();

let state = freshState();

/** One fixed step of the night: walk, dry the matches, count the time. */
function step(dt) {
  state.steps += 1;
  stepWalk(state, dt);
  const f = state.flags;
  if (f.matchesDrying > 0) {
    f.matchesDrying -= dt;
    if (f.matchesDrying <= 0) {
      f.matchesDrying = 0;
      f.matchesDry = true;
      spend(state, 'dampMatches');
      take(state, 'dryMatches');
      say(state, LINES.stoveDryDone);
    }
  }
}

/** The night's own API: what the shots drive, what a test clicks, what a player plays. */
const api = {
  get state() {
    return state;
  },
  /** Play one click at logical coordinates, through the same path as the mouse. */
  click(x, y) {
    handleClick(state, x, y);
  },
  /** Advance the night `n` fixed steps. */
  step(n) {
    for (let i = 0; i < n; i += 1) step(STEP);
  },
  /** The inventory strip's boxes, for holding an item by its place. */
  inventoryBoxes() {
    return inventoryBoxes(state);
  },
  /** Start the night over from dusk. */
  reset() {
    state = freshState();
  },
  /** A small serialisable summary: scene, satchel, flags, and what is open. */
  snapshot() {
    const f = state.flags;
    return {
      scene: state.scene,
      x: Math.round(state.wren.x),
      walking: state.wren.walking,
      inv: [...state.inv],
      held: state.held,
      dialogue: state.dialogue ? state.dialogue.who + ': ' + state.dialogue.text.slice(0, 60) : null,
      panel: state.panel,
      won: f.won,
      lampLit: f.lampLit,
      powerOn: f.powerOn,
      prisms: [...f.prisms],
      prismsAligned: f.prismsAligned,
      matchesDry: f.matchesDry,
      steps: state.steps,
      clicks: state.clicks,
    };
  },
};

function runShot(name) {
  stageShot(name, api);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, state);
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const keys = input.takeKeys();
    if (keys.mute) {
      state.muted = !state.muted;
      announce(state.muted ? 'Sound off.' : 'Sound on.');
    }
    if (keys.escape && state.panel) {
      state.panel = null;
    }
    if (keys.confirm && state.dialogue) {
      state.dialogue = null;
    }
    if (keys.confirm && state.flags.won) {
      state = freshState();
      announce('A new night. The lamp is dark, and the Meridian is coming.');
    }

    // A click on the win screen's button starts a new night; anywhere else, nothing.
    for (const at of input.takeClicks()) {
      if (state.flags.won) {
        const b = winButtonBox();
        if (at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h) {
          state = freshState();
          announce('A new night. The lamp is dark, and the Meridian is coming.');
        }
        continue;
      }
      const before = state.dialogue;
      handleClick(state, at.x, at.y);
      if (!state.muted) {
        if (state.dialogue && !before) audio.talk();
        else audio.click();
      }
      if (state.flags.won && !state.muted) audio.win();
    }

    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  // Leaving the tab pauses nothing — the night is turnless — but a hidden tab's long stall
  // is dropped by MAX_FRAME, so Wren never walks while no one watches.
  announce('The Last Light of Gull Rock. Click anywhere to walk. Click a thing to use it.');
  requestAnimationFrame(frame);
}

// The test and screenshot handle: the night, its clicks, and its summary.
window.__game = api;

if (shot) runShot(shot);
else runGame();
