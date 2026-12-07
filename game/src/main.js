// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between two screens — title and play — with the win as an overlay on play.
//
// ?shot=jetty|cottage|lamp|win stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot. The staging
// plays the real game forward, so the frame is what a real playthrough
// reaches. The game itself takes no real randomness: the same clicks always
// play the same game.
import { VIEW } from './config.js';
import { createState } from './state.js';
import { stepGame, restart } from './actions.js';
import { clickAt, clickInventory, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { unlockAudio } from './audio.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce(message) {
  status.textContent = message;
}

// The debug handle the headless playthrough drives: the whole game state,
// clicks through the real pointer path, and synchronous stepping.
window.__game = {
  state,
  clickAt(x, y) {
    return clickAt(state, x, y);
  },
  select(index) {
    return clickInventory(state, index);
  },
  step(seconds) {
    const steps = Math.ceil(seconds / STEP);
    for (let i = 0; i < steps; i += 1) stepGame(state, STEP);
  },
  settle(maxSeconds = 40) {
    let steps = 0;
    const max = Math.ceil(maxSeconds / STEP);
    while (steps < max) {
      stepGame(state, STEP);
      steps += 1;
      if (!state.player.walking && !state.pending) break;
    }
  },
  snapshot() {
    return {
      scene: state.scene,
      x: Math.round(state.player.x),
      y: Math.round(state.player.y),
      walking: state.player.walking,
      inventory: [...state.inventory],
      selected: state.selected,
      flags: { ...state.flags },
      fuse: { thrown: [...state.fuse.thrown], blown: state.fuse.blown },
      prisms: [...state.prisms],
      dialogue: state.dialogue ? { ...state.dialogue } : null,
      panel: state.panel,
      won: state.won,
      clicks: state.clicks,
      actions: state.actions,
      log: state.log.map((e) => e.message),
    };
  },
};

function runShot(name) {
  const screen = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();

  createInput(canvas, state, {
    onAction(result) {
      // A click that only dismissed the win line does not restart; the
      // next click, once the line is gone, starts a new night.
      if (state.won && result !== 'dialogue') {
        restart(state);
        announce('Playing. Talk to Tobin on the jetty.');
      }
    },
    onMute(muted) {
      announce(muted ? 'Sound off.' : 'Sound on.');
    },
    onConfirm() {
      if (screen === 'title') startGame();
    },
    isPlaying() {
      return screen === 'play';
    },
  });

  function startGame() {
    screen = 'play';
    announce('Playing. Talk to Tobin on the jetty.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === 'play') {
      while (accumulator >= STEP) {
        stepGame(state, STEP);
        accumulator -= STEP;
      }
    } else {
      // The title screen's sea keeps moving behind the card.
      accumulator = 0;
      state.time += 1 / 60;
    }
    renderer.draw(state, screen);
  }

  // A click on the title screen starts the game. (The win overlay restarts
  // through the input hook above, so its dismissing click never restarts.)
  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    if (screen === 'title') {
      startGame();
    }
  });

  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
