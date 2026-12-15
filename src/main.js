import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SCENES } from './scenes.js';
import { stageShot } from './shots.js';
import {
  beginAdventure,
  closeHowTo,
  createGame,
  expireEffects,
  goTitle,
  markAt,
  moveCursor,
  nextFromWin,
  openHowTo,
  restartScene,
  startScene,
  togglePause,
  useHint,
} from './state.js';
import { formatTime } from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : shot ? 20261215 : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(canvas, renderer);
const audio = createAudio();
const game = createGame(seed);
game.audioOn = audio.isEnabled();

function announce(message) {
  if (status) status.textContent = message;
}

function toggleMute() {
  const on = audio.toggle();
  game.audioOn = on;
  game.message = on ? 'Sound on.' : 'Sound muted.';
  if (on) audio.click();
}

function reactToMark(result) {
  if (result.type === 'found') {
    if (result.remaining === 0) {
      audio.win();
      const win = game.win;
      announce(`Room solved. ${win.stars} stars. Score ${win.score}.`);
    } else {
      audio.find();
      announce(`Found one. ${result.remaining} remain.`);
    }
  } else if (result.type === 'wrong') {
    audio.wrong();
    announce('Wrong spot. Three second penalty.');
  } else if (result.type === 'already') {
    audio.click();
    announce('That difference is already found.');
  }
}

function restartCurrent() {
  if (game.screen === 'play' || game.screen === 'paused' || game.screen === 'win') {
    restartScene(game);
    announce(`${SCENES[game.sceneIndex].name} restarted.`);
    audio.click();
  }
}

function goMenu() {
  goTitle(game);
  announce('The Twin Rooms. Choose a room and start.');
  audio.click();
}

function handleRegion(region, x, y) {
  if (!region) return;
  const id = region.id;
  if (id === 'scene0' || id === 'scene1' || id === 'scene2') {
    game.selected = region.data.index;
    audio.click();
    announce(`${SCENES[game.selected].name} selected.`);
    return;
  }
  if (id === 'start') {
    beginAdventure(game, game.selected);
    audio.resume();
    audio.click();
    announce(`Playing ${SCENES[game.sceneIndex].name}. Find seven differences.`);
    return;
  }
  if (id === 'howto') {
    openHowTo(game);
    audio.click();
    return;
  }
  if (id === 'mute') {
    toggleMute();
    return;
  }
  if (id === 'panel0' || id === 'panel1') {
    if (game.screen !== 'play') return;
    const data = region.data;
    const nx = (x - data.artX) / data.artW;
    const ny = (y - data.artY) / data.artH;
    game.cursor.x = Math.min(0.97, Math.max(0.03, nx));
    game.cursor.y = Math.min(0.97, Math.max(0.03, ny));
    game.cursorMoved = true;
    reactToMark(markAt(game, nx, ny, data.side));
    return;
  }
  if (id === 'hint') {
    if (game.screen !== 'play') return;
    const result = useHint(game);
    if (result.type === 'hint') {
      audio.hint();
      announce(`Hint used. ${game.hintsLeft} left.`);
    } else if (result.type === 'empty') {
      audio.wrong();
      announce('No hints left.');
    }
    return;
  }
  if (id === 'pause') {
    if (togglePause(game)) {
      audio.click();
      announce(game.screen === 'paused' ? 'Paused.' : 'Playing.');
    }
    return;
  }
  if (id === 'restart' || id === 'restart-pause') {
    restartCurrent();
    return;
  }
  if (id === 'menu' || id === 'menu-pause' || id === 'menu-win' || id === 'menu-champion') {
    goMenu();
    return;
  }
  if (id === 'resume') {
    if (game.screen === 'paused') {
      togglePause(game);
      audio.click();
    }
    return;
  }
  if (id === 'pause-howto') {
    openHowTo(game);
    audio.click();
    return;
  }
  if (id === 'close-howto') {
    closeHowTo(game);
    audio.click();
    announce(game.screen === 'paused' ? 'Paused.' : 'The Twin Rooms. Choose a room and start.');
    return;
  }
  if (id === 'next') {
    nextFromWin(game);
    audio.click();
    if (game.screen === 'champion') announce('All three rooms solved. Champion screen.');
    else announce(`Playing ${SCENES[game.sceneIndex].name}.`);
    return;
  }
  if (id === 'replay') {
    startScene(game, game.sceneIndex);
    audio.click();
    announce(`Replaying ${SCENES[game.sceneIndex].name}.`);
    return;
  }
  if (id === 'champion-replay') {
    beginAdventure(game, 0);
    audio.click();
    announce('New adventure. Playing The Reading Room.');
    return;
  }
  if (id === 'blocker') return;
}

function handleKey(type) {
  if (type === 'mute') {
    toggleMute();
    return;
  }
  if (type === 'pause') {
    if (game.screen === 'howto') {
      closeHowTo(game);
      audio.click();
    } else if (game.screen === 'play' || game.screen === 'paused') {
      if (togglePause(game)) {
        audio.click();
        announce(game.screen === 'paused' ? 'Paused.' : 'Playing.');
      }
    }
    return;
  }
  if (type === 'restart') {
    restartCurrent();
    return;
  }
  if (type === 'hint') {
    if (game.screen === 'play') {
      const result = useHint(game);
      if (result.type === 'hint') {
        audio.hint();
        announce(`Hint used. ${game.hintsLeft} left.`);
      } else if (result.type === 'empty') {
        audio.wrong();
      }
    }
    return;
  }
  if (type === 'navLeft' || type === 'navRight') {
    if (game.screen === 'title') {
      const step = type === 'navLeft' ? -1 : 1;
      game.selected = (game.selected + step + SCENES.length) % SCENES.length;
      audio.click();
      announce(`${SCENES[game.selected].name} selected.`);
    }
    return;
  }
  if (type === 'confirm') {
    if (game.screen === 'title') {
      beginAdventure(game, game.selected);
      audio.resume();
      audio.click();
      announce(`Playing ${SCENES[game.sceneIndex].name}. Find seven differences.`);
    } else if (game.screen === 'play') {
      reactToMark(markAt(game, game.cursor.x, game.cursor.y, 0));
    } else if (game.screen === 'paused') {
      togglePause(game);
      audio.click();
      announce('Playing.');
    } else if (game.screen === 'howto') {
      closeHowTo(game);
      audio.click();
    } else if (game.screen === 'win') {
      nextFromWin(game);
      audio.click();
      if (game.screen === 'champion') announce('All three rooms solved. Champion screen.');
      else announce(`Playing ${SCENES[game.sceneIndex].name}.`);
    } else if (game.screen === 'champion') {
      beginAdventure(game, 0);
      audio.click();
    }
  }
}

function processInput() {
  const events = input.take();
  if (events.length > 0) audio.resume();
  for (let i = 0; i < events.length; i += 1) {
    const event = events[i];
    if (event.type === 'pointer') {
      const region = renderer.hitRegion(event.x, event.y);
      handleRegion(region, event.x, event.y);
    } else {
      handleKey(event.type);
    }
  }
}

function update(dt) {
  game.clock += dt;
  processInput();
  if (game.screen === 'play') {
    game.elapsed += dt;
    const dx = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
    const dy = (input.held.down ? 1 : 0) - (input.held.up ? 1 : 0);
    moveCursor(game, dx, dy, dt);
    expireEffects(game);
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  update(dt);
  renderer.draw(game, input.pointer);
}

function runShot(name) {
  stageShot(game, name);
  renderer.setFixed();
  let painted = 0;
  function paint() {
    renderer.draw(game, { x: -1, y: -1, inside: false });
    painted += 1;
    if (painted < 2) {
      requestAnimationFrame(paint);
    } else {
      document.body.dataset.shotReady = '1';
      window.__shotReady = true;
      announce(`Screenshot ${name} ready. ${formatTime(game.elapsed)}.`);
    }
  }
  requestAnimationFrame(paint);
}

let last = performance.now();

if (shot) {
  runShot(shot);
} else {
  announce('The Twin Rooms. Choose a room and press Start.');
  requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.screen === 'play') {
    game.screen = 'paused';
    announce('Paused.');
  }
});
