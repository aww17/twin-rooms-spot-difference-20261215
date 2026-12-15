// Keyboard and pointer input. Keys are translated to the meaning they have on the screen that is
// showing: the arrow keys walk the gold cursor across the pictures during play, but choose a room
// on the title. Clicks first ask the renderer whether they landed on a button; otherwise a click on
// either picture marks that spot.

const CURSOR_STEP_X = 0.026;
const CURSOR_STEP_Y = 0.03;

const MOVE_KEYS = {
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};

const CONFIRM = new Set(['Enter', 'Space', 'NumpadEnter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput({ canvas, renderer, game, onMark, onAction }) {
  function clampCursor() {
    game.cursor.x = Math.max(0.035, Math.min(0.965, game.cursor.x));
    game.cursor.y = Math.max(0.04, Math.min(0.96, game.cursor.y));
  }

  function readKey(event) {
    const screen = game.screen;
    if (event.code === 'KeyM' && !event.repeat) {
      onAction('mute');
      return true;
    }
    if (screen === 'title') {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
        onAction('nav-left');
        return true;
      }
      if (event.code === 'ArrowRight' || event.code === 'KeyD') {
        onAction('nav-right');
        return true;
      }
      if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
        onAction(`scene:${Number(event.code.slice(5)) - 1}`);
        return true;
      }
      if (CONFIRM.has(event.code)) {
        onAction('start');
        return true;
      }
      if (event.code === 'KeyH') {
        onAction('help');
        return true;
      }
      return false;
    }
    if (screen === 'help') {
      if (event.code === 'Escape' || event.code === 'KeyH') {
        onAction('close-help');
        return true;
      }
      if (CONFIRM.has(event.code)) {
        onAction('close-help');
        return true;
      }
      return false;
    }
    if (screen === 'play') {
      if (MOVE_KEYS[event.code]) {
        const [dx, dy] = MOVE_KEYS[event.code];
        game.cursor.x += dx * CURSOR_STEP_X;
        game.cursor.y += dy * CURSOR_STEP_Y;
        clampCursor();
        return true;
      }
      if (CONFIRM.has(event.code)) {
        onMark(game.cursor.x, game.cursor.y, 'both');
        return true;
      }
      if (event.code === 'KeyH') {
        onAction('hint');
        return true;
      }
      if (PAUSE.has(event.code)) {
        onAction('pause');
        return true;
      }
      if (event.code === 'KeyR') {
        onAction('restart');
        return true;
      }
      return false;
    }
    if (screen === 'paused') {
      if (PAUSE.has(event.code) || CONFIRM.has(event.code)) {
        onAction('resume');
        return true;
      }
      if (event.code === 'KeyR') {
        onAction('restart');
        return true;
      }
      return false;
    }
    if (screen === 'win') {
      if (CONFIRM.has(event.code)) {
        onAction('next');
        return true;
      }
      if (event.code === 'KeyR') {
        onAction('replay');
        return true;
      }
      if (event.code === 'Escape') {
        onAction('menu');
        return true;
      }
      return false;
    }
    if (screen === 'champion') {
      if (CONFIRM.has(event.code)) {
        onAction('play-again');
        return true;
      }
      if (event.code === 'Escape') {
        onAction('menu');
        return true;
      }
      return false;
    }
    return false;
  }

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (readKey(event)) event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = renderer.pointer(event.clientX, event.clientY);
    game.pointer = point;
    const zone = renderer.hitTest(point.x, point.y);
    renderer.hover = zone ? zone.action : null;
  });

  canvas.addEventListener('pointerleave', () => {
    game.pointer = null;
    renderer.hover = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = renderer.pointer(event.clientX, event.clientY);
    game.pointer = point;
    const zone = renderer.hitTest(point.x, point.y);
    if (zone) {
      onAction(zone.action);
      return;
    }
    if (game.screen !== 'play') return;
    const spot = renderer.panelNorm(point.x, point.y);
    if (spot) {
      game.cursor.x = spot.x;
      game.cursor.y = spot.y;
      onMark(spot.x, spot.y, spot.side);
    }
  });

  // A canvas pointer that leaves the window should not leave a stale magnifier ring behind.
  window.addEventListener('blur', () => {
    game.pointer = null;
    renderer.hover = null;
  });
}
