// Boot and the one loop. The title, the three rooms, pause, win and champion screens are all
// states of `game`; this file feeds the clock in, turns input into actions, makes the little
// WebAudio sounds and asks the renderer for a frame. ?seed=N fixes the paper grain and ambient
// phase; ?shot=1..4 stages a deterministic screenshot scene instead of starting at the title.
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SCENES } from './scenes.js';
import { stageShot } from './shots.js';
import {
  advance,
  beginScene,
  createGame,
  markAt,
  remaining,
  tick,
  useHint,
} from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);
const audio = createAudio();

game.seed = shot ? 1 : seed;
game.muted = audio.isMuted();

function announce(message) {
  status.textContent = message;
}

function sceneTitle() {
  return SCENES[game.scene].name;
}

function markPoint(nx, ny, side = 'both') {
  if (game.screen !== 'play') return;
  const result = markAt(game, nx, ny, side);
  if (result === 'found') {
    audio.find();
    announce(`Found one. ${remaining(game)} differences left.`);
  } else if (result === 'wrong') {
    audio.wrong();
    announce('That was not a difference. One mistake, three seconds added.');
  } else if (result === 'win') {
    audio.win();
    announce(`${sceneTitle()} complete with ${game.stars} stars. Score ${game.score}.`);
  }
}

function resetRun() {
  game.completed = new Set();
  game.finalScores = [null, null, null];
  game.totalScore = 0;
  game.selected = 0;
  game.scene = 0;
  game.screen = 'title';
}

function handleAction(action) {
  if (!action || action === 'noop') return;

  if (action === 'mute') {
    game.muted = audio.toggle();
    announce(game.muted ? 'Sound muted.' : 'Sound on.');
    return;
  }

  if (action.startsWith('scene:')) {
    const index = Number.parseInt(action.slice(6), 10);
    if (Number.isInteger(index) && game.screen === 'title') {
      game.selected = Math.max(0, Math.min(SCENES.length - 1, index));
      audio.click();
    }
    return;
  }

  if (action === 'nav-left' || action === 'nav-right') {
    if (game.screen !== 'title') return;
    const delta = action === 'nav-left' ? -1 : 1;
    game.selected = (game.selected + delta + SCENES.length) % SCENES.length;
    audio.click();
    return;
  }

  if (action === 'start') {
    if (game.screen !== 'title') return;
    beginScene(game, game.selected);
    audio.click();
    announce(`${sceneTitle()}. Find seven differences.`);
    return;
  }

  if (action === 'help') {
    if (game.screen !== 'title') return;
    game.helpFrom = 'title';
    game.screen = 'help';
    announce('How to play.');
    return;
  }

  if (action === 'close-help') {
    if (game.screen !== 'help') return;
    game.screen = game.helpFrom === 'help' ? 'title' : game.helpFrom || 'title';
    announce('The Twin Rooms.');
    return;
  }

  if (action === 'hint') {
    if (game.screen !== 'play') return;
    if (useHint(game)) {
      audio.hint();
      announce(`Hint used. ${Math.max(0, game.hintsUsed)} of 3 spent.`);
    } else {
      audio.click();
      announce('No hints left in this room.');
    }
    return;
  }

  if (action === 'pause') {
    if (game.screen === 'play') {
      game.screen = 'paused';
      announce('Paused.');
    } else if (game.screen === 'paused') {
      game.screen = 'play';
      announce('Playing.');
    }
    return;
  }

  if (action === 'resume') {
    if (game.screen === 'paused') {
      game.screen = 'play';
      announce('Playing.');
    }
    return;
  }

  if (action === 'restart') {
    if (game.screen === 'play' || game.screen === 'paused' || game.screen === 'win') {
      beginScene(game, game.scene);
      audio.click();
      announce(`${sceneTitle()} restarted.`);
    }
    return;
  }

  if (action === 'menu') {
    game.screen = 'title';
    audio.click();
    announce('The Twin Rooms.');
    return;
  }

  if (action === 'next') {
    const screen = advance(game);
    if (screen === 'champion') {
      audio.win();
      announce(`All three rooms complete. Total score ${game.totalScore}.`);
    } else {
      audio.click();
      announce(`${sceneTitle()}. Find seven differences.`);
    }
    return;
  }

  if (action === 'replay') {
    beginScene(game, game.scene);
    audio.click();
    announce(`${sceneTitle()} restarted.`);
    return;
  }

  if (action === 'play-again') {
    resetRun();
    audio.click();
    announce('The Twin Rooms. Choose a room.');
  }
}

if (shot) {
  stageShot(shot, game);
  // Paint synchronously on boot: headless capture must not depend on a requestAnimationFrame
  // callback that virtual time might never run. A second synchronous pass settles any font
  // metrics, then the shot is declared ready.
  renderer.draw(game);
  renderer.draw(game);
  window.__shotReady = true;
  announce('Screenshot ready.');
} else {
  createInput({ canvas, renderer, game, onMark: markPoint, onAction: handleAction });

  let last = performance.now();
  function frame(now) {
    window.requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    tick(game, dt);
    renderer.draw(game);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === 'play') {
      game.screen = 'paused';
      announce('Paused.');
    }
  });

  announce('The Twin Rooms. Choose a room and press Enter, or click Start.');
  window.requestAnimationFrame(frame);
}
