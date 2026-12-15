// Drawing only: the game state goes in, pixels come out. The 1280x800 frame is scaled and centred
// in the window; inside it are the two framed pictures, a HUD you can read at a glance, the title,
// pause and win overlays, and the green rings that mark found differences on both panels.
import {
  BOTTOMBAR,
  COLORS as C,
  FONT,
  HINTS_PER_SCENE,
  PANEL,
  SCENE_H,
  SCENE_W,
  TOPBAR,
  VIEW,
} from './config.js';
import {
  circle,
  clamp,
  fillCircle,
  fillEllipse,
  fillRR,
  linGrad,
  paperGrain,
  radGrad,
  rng,
  rr,
  softShadow,
  star,
  starPath,
  strokeRR,
} from './draw.js';
import { SCENES, paintScene, paintSceneAmbient } from './scenes.js';
import { formatScore, formatTime, hintDiff, remaining } from './state.js';

const ART_W = PANEL.artWidth;
const ART_H = PANEL.artHeight;

const TITLE = 'The Twin Rooms';
const ROOM_COUNT = SCENES.length;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const cache = new Map();
  let zones = [];
  let pointer = null;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(window.innerWidth * ratio));
    const height = Math.max(1, Math.round(window.innerHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  function pointerFrom(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const backingX = (clientX - rect.left) * (canvas.width / Math.max(1, rect.width));
    const backingY = (clientY - rect.top) * (canvas.height / Math.max(1, rect.height));
    return { x: (backingX - view.x) / view.scale, y: (backingY - view.y) / view.scale };
  }

  function sceneImage(index, variant, seed) {
    const key = `${index}:${variant}:${seed}`;
    if (cache.has(key)) return cache.get(key);
    const surface = document.createElement('canvas');
    surface.width = SCENE_W;
    surface.height = SCENE_H;
    const art = surface.getContext('2d');
    paintScene(art, index, variant, seed);
    cache.set(key, surface);
    return surface;
  }

  // ------------------------------------------------------------------ text helpers ----

  function text(value, x, y, size, color, align = 'left', font = FONT.sans, weight = '400') {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function spaced(value, x, y, size, color, spacing = 1.5, align = 'left', weight = '700') {
    ctx.font = `${weight} ${size}px ${FONT.sans}`;
    const chars = [...value];
    let width = 0;
    for (const char of chars) width += ctx.measureText(char).width + spacing;
    width -= spacing;
    let cursor = x;
    if (align === 'center') cursor -= width / 2;
    else if (align === 'right') cursor -= width;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    for (const char of chars) {
      ctx.fillText(char, cursor, y);
      cursor += ctx.measureText(char).width + spacing;
    }
  }

  function wrap(value, x, y, maxWidth, size, color, lineHeight, font = FONT.sans, weight = '400') {
    ctx.font = `${weight} ${size}px ${font}`;
    const words = value.split(' ');
    let line = '';
    let row = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        text(line, x, y + row * lineHeight, size, color, 'left', font, weight);
        line = word;
        row += 1;
      } else {
        line = test;
      }
    }
    if (line) text(line, x, y + row * lineHeight, size, color, 'left', font, weight);
    return row + 1;
  }

  function fontFor(size, font = FONT.sans, weight = '400') {
    ctx.font = `${weight} ${size}px ${font}`;
  }

  // ------------------------------------------------------------------ hit zones ----

  function inRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function zone(x, y, w, h, action) {
    zones.push({ x, y, w, h, action });
  }

  function block() {
    zone(0, 0, VIEW.width, VIEW.height, 'noop');
  }

  function hovered(x, y, w, h) {
    return pointer !== null && inRect(pointer.x, pointer.y, { x, y, w, h });
  }

  function hitTest(x, y) {
    for (let index = zones.length - 1; index >= 0; index -= 1) {
      const entry = zones[index];
      if (inRect(x, y, entry)) return entry;
    }
    return null;
  }

  function panelNorm(x, y) {
    const rects = [
      { side: 'left', x: PANEL.leftX },
      { side: 'right', x: PANEL.rightX },
    ];
    for (const rect of rects) {
      const art = { x: rect.x + PANEL.artX, y: PANEL.y + PANEL.artY, w: ART_W, h: ART_H };
      if (inRect(x, y, art)) {
        return { side: rect.side, x: (x - art.x) / ART_W, y: (y - art.y) / ART_H };
      }
    }
    return null;
  }

  // ------------------------------------------------------------------ small icons ----

  function icon(name, cx, cy, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, size * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (name === 'hint') {
      circle(ctx, cx, cy - size * 0.12, size * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.16, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.16, cy + size * 0.24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.09, cy + size * 0.38);
      ctx.lineTo(cx + size * 0.09, cy + size * 0.38);
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        const angle = -Math.PI * 0.85 + (i / 4) * Math.PI * 1.1;
        const x0 = cx + Math.cos(angle) * size * 0.46;
        const y0 = cy - size * 0.12 + Math.sin(angle) * size * 0.46;
        const x1 = cx + Math.cos(angle) * size * 0.58;
        const y1 = cy - size * 0.12 + Math.sin(angle) * size * 0.58;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    } else if (name === 'pause') {
      fillRR(ctx, cx - size * 0.24, cy - size * 0.3, size * 0.16, size * 0.6, 2, color);
      fillRR(ctx, cx + size * 0.08, cy - size * 0.3, size * 0.16, size * 0.6, 2, color);
    } else if (name === 'restart') {
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.3, -Math.PI * 0.2, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.3, cy - size * 0.45);
      ctx.lineTo(cx + size * 0.3, cy - size * 0.18);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.18);
      ctx.stroke();
    } else if (name === 'menu') {
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.3, cy + i * size * 0.21);
        ctx.lineTo(cx + size * 0.3, cy + i * size * 0.21);
        ctx.stroke();
      }
    } else if (name === 'speaker') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.34, cy - size * 0.1);
      ctx.lineTo(cx - size * 0.16, cy - size * 0.1);
      ctx.lineTo(cx + size * 0.04, cy - size * 0.32);
      ctx.lineTo(cx + size * 0.04, cy + size * 0.32);
      ctx.lineTo(cx - size * 0.16, cy + size * 0.1);
      ctx.lineTo(cx - size * 0.34, cy + size * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + size * 0.06, cy, size * 0.24, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + size * 0.06, cy, size * 0.4, -Math.PI * 0.32, Math.PI * 0.32);
      ctx.stroke();
    } else if (name === 'mute') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.34, cy - size * 0.1);
      ctx.lineTo(cx - size * 0.16, cy - size * 0.1);
      ctx.lineTo(cx + size * 0.04, cy - size * 0.32);
      ctx.lineTo(cx + size * 0.04, cy + size * 0.32);
      ctx.lineTo(cx - size * 0.16, cy + size * 0.1);
      ctx.lineTo(cx - size * 0.34, cy + size * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.14, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.42, cy + size * 0.2);
      ctx.moveTo(cx + size * 0.42, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.14, cy + size * 0.2);
      ctx.stroke();
    } else if (name === 'next') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.18, cy - size * 0.3);
      ctx.lineTo(cx + size * 0.28, cy);
      ctx.lineTo(cx - size * 0.18, cy + size * 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'home') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.34, cy);
      ctx.lineTo(cx, cy - size * 0.32);
      ctx.lineTo(cx + size * 0.34, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.24, cy - size * 0.02);
      ctx.lineTo(cx - size * 0.24, cy + size * 0.32);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.32);
      ctx.lineTo(cx + size * 0.24, cy - size * 0.02);
      ctx.stroke();
    } else if (name === 'clock') {
      circle(ctx, cx, cy, size * 0.34);
      ctx.stroke();
      line(ctx, cx, cy, cx, cy - size * 0.22);
      line(ctx, cx, cy, cx + size * 0.16, cy + size * 0.1);
    } else if (name === 'check') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.28, cy);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.22);
      ctx.lineTo(cx + size * 0.32, cy - size * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // ------------------------------------------------------------------ buttons ----

  function button(x, y, w, h, label, action, options = {}) {
    const { primary = false, iconName = null, disabled = false, small = false } = options;
    const isHover = !disabled && hovered(x, y, w, h);
    const radius = h / 2;
    if (primary) {
      const grad = linGrad(ctx, 0, y, 0, y + h, [
        [0, isHover ? '#55d989' : '#43c574'],
        [1, isHover ? '#319b58' : '#2b8d4f'],
      ]);
      fillRR(ctx, x, y, w, h, radius, grad);
      strokeRR(ctx, x + 1.2, y + 1.2, w - 2.4, h - 2.4, radius - 1, 1.6, 'rgba(255,255,255,0.4)');
      if (isHover) {
        ctx.save();
        ctx.shadowColor = 'rgba(90,230,150,0.6)';
        ctx.shadowBlur = 16;
        strokeRR(ctx, x, y, w, h, radius, 2, 'rgba(150,255,190,0.6)');
        ctx.restore();
      }
    } else {
      fillRR(ctx, x, y, w, h, radius, isHover ? 'rgba(255,248,234,0.16)' : 'rgba(255,248,234,0.08)');
      strokeRR(ctx, x, y, w, h, radius, 1.5, isHover ? C.gold : 'rgba(239,184,74,0.34)');
    }
    const fg = disabled ? 'rgba(255,248,234,0.4)' : primary ? '#0d2a17' : C.cream;
    const labelSize = small ? 11 : 13;
    fontFor(labelSize, FONT.sans, '700');
    const labelWidth = ctx.measureText(label).width;
    const iconSpace = iconName ? 22 : 0;
    const total = labelWidth + iconSpace;
    const start = x + (w - total) / 2;
    if (iconName) icon(iconName, start + 8, y + h / 2, 13, fg);
    text(label, start + iconSpace, y + h / 2 + 4.5, labelSize, fg, 'left', FONT.sans, '700');
    if (!disabled) zone(x, y, w, h, action);
  }

  function muteButton(game, x, y, r = 17) {
    const isHover = hovered(x - r, y - r, r * 2, r * 2);
    fillCircle(ctx, x, y, r, isHover ? 'rgba(255,248,234,0.18)' : 'rgba(255,248,234,0.08)');
    circle(ctx, x, y, r);
    ctx.strokeStyle = isHover ? C.gold : 'rgba(239,184,74,0.4)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    icon(game.muted ? 'mute' : 'speaker', x, y, r * 1.05, isHover ? C.goldPale : C.cream);
    zone(x - r, y - r, r * 2, r * 2, 'mute');
  }

  // ------------------------------------------------------------------ top and bottom bars ----

  function drawTopBar(game) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, TOPBAR.height, [
      [0, '#3d2c1e'],
      [1, '#2b1f15'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, TOPBAR.height);
    ctx.fillStyle = 'rgba(239,184,74,0.55)';
    ctx.fillRect(0, TOPBAR.height - 2, VIEW.width, 1.4);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, TOPBAR.height - 0.6, VIEW.width, 0.6);

    // logo: two tiny framed pictures
    ctx.save();
    ctx.translate(27, 17);
    ctx.rotate(-0.08);
    fillRR(ctx, 0, 0, 24, 27, 4, 'rgba(255,248,234,0.12)');
    strokeRR(ctx, 0, 0, 24, 27, 4, 1.6, C.gold);
    fillRR(ctx, 3.5, 3.5, 17, 17, 2, '#8fc0a0');
    fillCircle(ctx, 14, 11, 3.4, '#ffd45e');
    ctx.restore();
    ctx.save();
    ctx.translate(43, 12);
    ctx.rotate(0.1);
    fillRR(ctx, 0, 0, 24, 27, 4, 'rgba(255,248,234,0.12)');
    strokeRR(ctx, 0, 0, 24, 27, 4, 1.6, C.green);
    fillRR(ctx, 3.5, 3.5, 17, 17, 2, '#b7d98f');
    fillCircle(ctx, 14, 11, 3.4, '#e0725a');
    ctx.restore();

    text('THE TWIN ROOMS', 78, 32, 21, C.cream, 'left', FONT.serif, '700');
    spaced('SPOT THE DIFFERENCE', 79, 48, 8.2, C.gold, 1.8, 'left', '700');

    // scene chip
    const scene = SCENES[game.scene];
    fillRR(ctx, 272, 13, 174, 44, 12, 'rgba(255,248,234,0.07)');
    strokeRR(ctx, 272, 13, 174, 44, 12, 1, 'rgba(239,184,74,0.22)');
    spaced(`ROOM ${game.scene + 1} OF 3`, 288, 29, 8.5, C.gold, 1.2, 'left', '700');
    text(scene.short, 288, 48, 15.5, C.cream, 'left', FONT.serif, '700');

    // the big remaining pill
    const left = remaining(game);
    const pillX = 460;
    const pillY = 10;
    const pillW = 250;
    const pillH = 50;
    ctx.save();
    ctx.shadowColor = left > 0 ? 'rgba(63,196,111,0.45)' : 'rgba(239,184,74,0.5)';
    ctx.shadowBlur = 18;
    fillRR(ctx, pillX, pillY, pillW, pillH, pillH / 2, left > 0
      ? linGrad(ctx, 0, pillY, 0, pillY + pillH, [
        [0, '#39ad61'],
        [1, '#25804a'],
      ])
      : linGrad(ctx, 0, pillY, 0, pillY + pillH, [
        [0, '#e5ac3e'],
        [1, '#c98d25'],
      ]));
    ctx.restore();
    strokeRR(ctx, pillX + 1, pillY + 1, pillW - 2, pillH - 2, pillH / 2 - 1, 1.4, 'rgba(255,255,255,0.34)');
    spaced('REMAINING', pillX + 22, 30, 9.4, 'rgba(255,253,244,0.82)', 1.5, 'left', '700');
    text('DIFFERENCES', pillX + 22, 46, 9.4, 'rgba(255,253,244,0.55)', 'left', FONT.sans, '600');
    text(String(left), pillX + pillW - 22, 47, 34, C.cream, 'right', FONT.sans, '800');

    // stats
    const stat = (x, label, value, accent = C.cream) => {
      spaced(label, x, 27, 8.4, C.faint, 1.3, 'left', '700');
      text(value, x, 52, 20, accent, 'left', FONT.sans, '700');
    };
    stat(734, 'FOUND', `${game.found.size} / 7`, game.found.size === 7 ? C.green : C.cream);
    stat(846, 'TIME', formatTime(game.elapsed));
    stat(958, 'SCORE', formatScore(game.score), C.goldPale);
    stat(1070, 'MISTAKES', String(game.mistakes), game.mistakes > 0 ? '#f0a79b' : C.cream);

    muteButton(game, 1240, 35, 17);
  }

  function drawBottomBar(game) {
    const y = BOTTOMBAR.y;
    ctx.fillStyle = linGrad(ctx, 0, y, 0, VIEW.height, [
      [0, '#352619'],
      [1, '#251b12'],
    ]);
    ctx.fillRect(0, y, VIEW.width, BOTTOMBAR.height);
    ctx.fillStyle = 'rgba(239,184,74,0.4)';
    ctx.fillRect(0, y, VIEW.width, 1.2);

    spaced('FOUND', 36, y + 24, 8.6, C.faint, 1.3, 'left', '700');
    for (let i = 0; i < 7; i += 1) {
      const cx = 96 + i * 22;
      const cy = y + 27;
      if (i < game.found.size) {
        fillCircle(ctx, cx, cy, 7, C.green);
        circle(ctx, cx, cy, 7);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        icon('check', cx, cy, 8, '#ffffff');
      } else {
        circle(ctx, cx, cy, 7);
        ctx.strokeStyle = 'rgba(255,248,234,0.2)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    text(`${game.found.size}/7`, 96 + 7 * 22 + 6, y + 31, 10, C.muted, 'left', FONT.sans, '700');

    const hint = hintDiff(game);
    let message;
    if (game.found.size === 7) message = 'Every difference found — beautifully spotted!';
    else if (hint) message = 'The gold ring is showing you a difference.';
    else if (game.wrongs.length > 0 && game.clock - game.wrongs[game.wrongs.length - 1].at < 1.4) {
      message = 'Not quite — that click cost 3 seconds. Look again.';
    } else message = 'Click a difference in either picture.  H for a hint.';
    text(message, 272, y + 32, 12.5, hint ? C.goldPale : C.muted, 'left', FONT.sans, '500');

    const hintLeft = HINTS_PER_SCENE - game.hintsUsed;
    const buttonY = y + 11;
    button(842, buttonY, 100, 34, `HINT ${hintLeft}`, 'hint', {
      iconName: 'hint',
      disabled: hintLeft <= 0 || game.found.size === 7,
      small: true,
    });
    button(950, buttonY, 86, 34, 'PAUSE', 'pause', { iconName: 'pause', small: true });
    button(1044, buttonY, 96, 34, 'RESTART', 'restart', { iconName: 'restart', small: true });
    button(1148, buttonY, 76, 34, 'MENU', 'menu', { iconName: 'menu', small: true });
  }

  // ------------------------------------------------------------------ the two pictures ----

  function drawFoundMarker(game, cx, cy, diff) {
    const radius = clamp(diff.r * ART_W * 0.82, 25, 46);
    ctx.save();
    ctx.shadowColor = 'rgba(12,70,36,0.55)';
    ctx.shadowBlur = 10;
    circle(ctx, cx, cy, radius);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 8;
    ctx.stroke();
    circle(ctx, cx, cy, radius);
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 5.4;
    ctx.stroke();
    ctx.restore();

    const bx = cx + radius * 0.74;
    const by = cy - radius * 0.74;
    fillCircle(ctx, bx, by, 12.5, C.green);
    circle(ctx, bx, by, 12.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    icon('check', bx, by, 12, '#ffffff');
  }

  function drawHintRing(cx, cy, diff, time, remainingTime) {
    const base = clamp(diff.r * ART_W, 30, 46);
    const pulse = Math.sin(time * 7) * 0.5 + 0.5;
    const radius = base + 4 + pulse * 8;
    ctx.save();
    ctx.shadowColor = 'rgba(239,184,74,0.8)';
    ctx.shadowBlur = 18;
    circle(ctx, cx, cy, radius);
    ctx.setLineDash([9, 7]);
    ctx.strokeStyle = `rgba(255,223,130,${0.55 + 0.3 * (1 - pulse)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, cx, cy, base * 0.6);
    ctx.strokeStyle = 'rgba(255,240,190,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // four little sparkles around the ring
    for (let i = 0; i < 4; i += 1) {
      const angle = (i / 4) * Math.PI * 2 + time * 0.8;
      const sx = cx + Math.cos(angle) * (radius + 13);
      const sy = cy + Math.sin(angle) * (radius + 13);
      star(ctx, sx, sy, 4 + (i % 2) * 1.5, `rgba(255,236,168,${0.5 + 0.4 * pulse})`);
    }
    if (remainingTime > 1.2) {
      text('HINT', cx, cy - radius - 14, 9, C.goldPale, 'center', FONT.sans, '700');
    }
  }

  function drawWrong(ctx2, cx, cy, age) {
    const p = clamp(age / 0.75, 0, 1);
    const radius = 8 + p * 40;
    ctx2.save();
    ctx2.globalAlpha = 1 - p;
    circle(ctx2, cx, cy, radius);
    ctx2.strokeStyle = C.red;
    ctx2.lineWidth = 5;
    ctx2.stroke();
    circle(ctx2, cx, cy, radius * 0.7);
    ctx2.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx2.lineWidth = 2;
    ctx2.stroke();
    ctx2.strokeStyle = C.redDeep;
    ctx2.lineWidth = 6;
    ctx2.lineCap = 'round';
    ctx2.beginPath();
    ctx2.moveTo(cx - 15, cy - 15);
    ctx2.lineTo(cx + 15, cy + 15);
    ctx2.moveTo(cx + 15, cy - 15);
    ctx2.lineTo(cx - 15, cy + 15);
    ctx2.stroke();
    ctx2.restore();
  }

  function drawPanel(game, side, label, variant) {
    const x = side === 'left' ? PANEL.leftX : PANEL.rightX;
    const y = PANEL.y;
    const shake = game.clock < game.shakeUntil ? Math.sin(game.clock * 92) * 5 : 0;
    const px = x + shake;

    softShadow(ctx, px + PANEL.width / 2, y + PANEL.height + 4, PANEL.width * 0.5, 22, 0.3);
    fillRR(ctx, px, y, PANEL.width, PANEL.height, 16, linGrad(ctx, 0, y, 0, y + PANEL.height, [
      [0, C.frameLight],
      [0.14, C.frame],
      [1, C.frameDark],
    ]));
    strokeRR(ctx, px + 2, y + 2, PANEL.width - 4, PANEL.height - 4, 14, 1.4, 'rgba(255,222,166,0.45)');
    fillRR(ctx, px + 5, y + 5, PANEL.width - 10, PANEL.height - 10, 12, '#33241a');

    // header
    fillRR(ctx, px + 5, y + 5, PANEL.width - 10, PANEL.header, 11, '#3b2b1e');
    ctx.fillStyle = 'rgba(239,184,74,0.3)';
    ctx.fillRect(px + 18, y + PANEL.header + 1, PANEL.width - 36, 1);
    fillCircle(ctx, px + 24, y + 22, 9, variant === 0 ? 'rgba(239,184,74,0.18)' : 'rgba(63,196,111,0.18)');
    text(variant === 0 ? 'A' : 'B', px + 24, y + 26, 11, variant === 0 ? C.gold : C.green, 'center', FONT.sans, '800');
    spaced(label, px + 40, y + 26, 10.5, C.cream, 2.1, 'left', '700');
    text(variant === 0 ? 'the picture to compare' : 'seven things changed', px + PANEL.width - 22, y + 25, 9.5, 'rgba(255,248,234,0.32)', 'right', FONT.sans, '500');

    // the art
    const ax = px + PANEL.artX;
    const ay = y + PANEL.artY;
    ctx.save();
    rr(ctx, ax, ay, ART_W, ART_H, 9);
    ctx.clip();
    ctx.drawImage(sceneImage(game.scene, variant, game.seed), ax, ay, ART_W, ART_H);
    paintSceneAmbient(ctx, game.scene, variant, game.clock, game.seed);

    const scene = SCENES[game.scene];
    for (const diff of scene.diffs) {
      if (!game.found.has(diff.id)) continue;
      drawFoundMarker(game, ax + diff.x * ART_W, ay + diff.y * ART_H, diff);
    }
    const hinted = hintDiff(game);
    if (hinted) {
      drawHintRing(ax + hinted.x * ART_W, ay + hinted.y * ART_H, hinted, game.clock, game.hintUntil - game.clock);
    }
    for (const wrong of game.wrongs) {
      if (wrong.side !== undefined && wrong.side !== 'both' && wrong.side !== side) continue;
      const age = game.clock - wrong.at;
      if (age >= 0 && age < 0.75) drawWrong(ctx, ax + wrong.x * ART_W, ay + wrong.y * ART_H, age);
    }
    if (game.screen === 'play') {
      const cx = ax + game.cursor.x * ART_W;
      const cy = ay + game.cursor.y * ART_H;
      ctx.save();
      ctx.setLineDash([6, 5]);
      circle(ctx, cx, cy, 17);
      ctx.strokeStyle = 'rgba(30,20,10,0.45)';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      circle(ctx, cx, cy, 17);
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.setLineDash([]);
      fillCircle(ctx, cx, cy, 2.6, C.goldPale);
      ctx.restore();
    }
    const hoverSpot = game.pointer !== null ? panelNorm(game.pointer.x, game.pointer.y) : null;
    if (game.screen === 'play' && hoverSpot && hoverSpot.side === side) {
      const cx = ax + hoverSpot.x * ART_W;
      const cy = ay + hoverSpot.y * ART_H;
      fillCircle(ctx, cx, cy, 23, 'rgba(255,250,236,0.10)');
      circle(ctx, cx, cy, 23);
      ctx.strokeStyle = 'rgba(255,250,236,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      circle(ctx, cx, cy, 16);
      ctx.strokeStyle = 'rgba(239,184,74,0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      line(ctx, cx - 30, cy, cx - 24, cy);
      line(ctx, cx + 24, cy, cx + 30, cy);
      line(ctx, cx, cy - 30, cx, cy - 24);
      line(ctx, cx, cy + 24, cx, cy + 30);
    }
    ctx.restore();

    strokeRR(ctx, ax, ay, ART_W, ART_H, 9, 1.6, 'rgba(255,226,180,0.3)');
    // little brass corners
    for (const [cx, cy, dx, dy] of [
      [ax + 2, ay + 2, 1, 1],
      [ax + ART_W - 2, ay + 2, -1, 1],
      [ax + 2, ay + ART_H - 2, 1, -1],
      [ax + ART_W - 2, ay + ART_H - 2, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * 14);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * 14, cy);
      ctx.strokeStyle = 'rgba(255,222,166,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawPanels(game) {
    drawPanel(game, 'left', 'ORIGINAL', 0);
    drawPanel(game, 'right', 'CHANGED', 1);
  }

  function drawBackdrop() {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, VIEW.height, [
      [0, '#2a1f16'],
      [1, '#1c140e'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.save();
    ctx.globalAlpha = 0.5;
    paperGrain(ctx, VIEW.width, VIEW.height, 91, 120, 0.05);
    ctx.restore();
  }

  // ------------------------------------------------------------------ title screen ----

  function drawTitle(game) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, VIEW.height, [
      [0, '#2f2318'],
      [0.5, '#37291c'],
      [1, '#231a12'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    fillCircle(ctx, 640, 250, 520, radGrad(ctx, 640, 250, 80, 520, [
      [0, 'rgba(255,200,110,0.13)'],
      [1, 'rgba(255,200,110,0)'],
    ]));
    paperGrain(ctx, VIEW.width, VIEW.height, 33, 260, 0.055);

    // string of little pennants
    ctx.save();
    ctx.strokeStyle = 'rgba(239,184,74,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-20, 42);
    ctx.quadraticCurveTo(640, 86, 1300, 36);
    ctx.stroke();
    const pennantColors = ['#c65b4e', '#e0a33c', '#3f7b74', '#7d5a8c', '#d97b4a'];
    for (let i = 0; i < 12; i += 1) {
      const t = i / 11;
      const x = -10 + t * 1300;
      const y = 44 + Math.sin(t * Math.PI) * 36;
      polyP(ctx, [[x - 9, y], [x + 9, y], [x, y + 18]], pennantColors[i % pennantColors.length]);
    }
    ctx.restore();

    spaced('A COZY SPOT-THE-DIFFERENCE STORY', 640, 120, 12, C.gold, 3.4, 'center', '700');
    // title, with a warm offset shadow
    text(TITLE, 643, 205, 78, 'rgba(20,12,6,0.55)', 'center', FONT.serif, '700');
    text(TITLE, 640, 202, 78, C.cream, 'center', FONT.serif, '700');
    // flourish
    ctx.strokeStyle = 'rgba(239,184,74,0.6)';
    ctx.lineWidth = 1.6;
    line(ctx, 390, 224, 566, 224);
    line(ctx, 714, 224, 890, 224);
    star(ctx, 640, 224, 8, C.gold);
    text('Three rooms. Seven changes each. Find them all.', 640, 258, 17, C.muted, 'center', FONT.serif, '400');

    // scene cards
    const cardW = 304;
    const cardH = 322;
    const cardY = 288;
    const gap = 48;
    const startX = (VIEW.width - (cardW * 3 + gap * 2)) / 2;
    for (let index = 0; index < SCENES.length; index += 1) {
      const x = startX + index * (cardW + gap);
      const selected = game.selected === index;
      const cardHover = hovered(x, cardY, cardW, cardH);
      drawSceneCard(game, index, x, cardY - (selected ? 6 : 0), cardW, cardH, selected, cardHover);
    }

    // buttons
    button(405, 646, 250, 54, `START ${SCENES[game.selected].short.toUpperCase()}`, 'start', { primary: true, iconName: 'next' });
    button(675, 646, 200, 54, 'HOW TO PLAY', 'help', { iconName: 'hint' });

    // footer
    spaced('←  →  CHOOSE ROOM      ENTER  START      H  HOW TO PLAY      M  MUTE', 640, 736, 9.5, C.faint, 1.4, 'center', '700');
    spaced('3 ROOMS  ·  7 DIFFERENCES EACH  ·  HAND-DRAWN VECTOR ART', 640, 762, 8.6, 'rgba(198,180,154,0.55)', 1.7, 'center', '700');

    muteButton(game, 1240, 38, 17);
  }

  function polyP(ctx2, points, fill) {
    ctx2.beginPath();
    ctx2.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) ctx2.lineTo(points[i][0], points[i][1]);
    ctx2.closePath();
    ctx2.fillStyle = fill;
    ctx2.fill();
  }

  function drawSceneCard(game, index, x, y, w, h, selected, isHover) {
    const scene = SCENES[index];
    if (selected) {
      ctx.save();
      ctx.shadowColor = 'rgba(239,184,74,0.5)';
      ctx.shadowBlur = 26;
      fillRR(ctx, x, y, w, h, 18, 'rgba(239,184,74,0.16)');
      ctx.restore();
    }
    fillRR(ctx, x, y, w, h, 18, isHover ? '#fbf0d9' : C.paper);
    strokeRR(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 16.5, selected ? 3 : 1.5, selected ? C.gold : 'rgba(122,79,44,0.35)');
    // preview mount
    const mountX = x + 12;
    const mountY = y + 12;
    const mountW = w - 24;
    const mountH = 190;
    fillRR(ctx, mountX, mountY, mountW, mountH, 11, '#e5cf9f');
    const previewW = 184;
    const previewH = 184;
    const previewX = mountX + (mountW - previewW) / 2;
    const previewY = mountY + (mountH - previewH) / 2;
    ctx.save();
    rr(ctx, previewX, previewY, previewW, previewH, 7);
    ctx.clip();
    ctx.drawImage(sceneImage(index, 0, game.seed), 0, 0, SCENE_W, SCENE_H, previewX, previewY, previewW, previewH * 1.02);
    ctx.restore();
    strokeRR(ctx, previewX, previewY, previewW, previewH, 7, 2, 'rgba(122,79,44,0.35)');
    // room number badge
    fillCircle(ctx, mountX + 18, mountY + 18, 15, 'rgba(36,26,18,0.82)');
    text(String(index + 1), mountX + 18, mountY + 23, 13, C.goldPale, 'center', FONT.serif, '700');
    // selected tick
    if (selected) {
      fillRR(ctx, x + w - 82, y + 20, 62, 20, 10, C.gold);
      text('SELECTED', x + w - 51, y + 34, 8.5, '#3a2a1d', 'center', FONT.sans, '800');
    }
    text(scene.name, x + 20, y + 232, 21, C.ink, 'left', FONT.serif, '700');
    const lines = wrap(scene.blurb, x + 20, y + 253, w - 40, 11.5, 'rgba(60,42,28,0.72)', 15, FONT.sans, '400');
    const best = game.best[scene.id];
    const bestY = y + h - 22;
    icon('clock', x + 26, bestY - 4, 12, C.frameDark);
    text(best === null ? 'BEST  —  —' : `BEST  ${formatTime(best)}`, x + 42, bestY, 12, C.frameDark, 'left', FONT.sans, '700');
    fillRR(ctx, x + w - 98, bestY - 17, 82, 22, 11, 'rgba(63,123,116,0.16)');
    text('7 CHANGES', x + w - 57, bestY - 1, 8.6, '#2f6f6a', 'center', FONT.sans, '800');
    if (isHover && !selected) {
      ctx.strokeStyle = 'rgba(239,184,74,0.8)';
      ctx.lineWidth = 2;
      strokeRR(ctx, x + 1, y + 1, w - 2, h - 2, 17, 2, 'rgba(239,184,74,0.75)');
    }
    zone(x, y, w, h, `scene:${index}`);
    if (lines > 2) {
      // no-op: the blurb wrap is allowed one spill line but cards are sized for two
    }
  }

  // ------------------------------------------------------------------ overlays ----

  function dim(alpha = 0.7) {
    ctx.fillStyle = `rgba(18,12,8,${alpha})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  function modal(x, y, w, h) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    fillRR(ctx, x, y, w, h, 22, C.paper);
    ctx.restore();
    strokeRR(ctx, x + 2, y + 2, w - 4, h - 4, 20, 3, C.gold);
    strokeRR(ctx, x + 11, y + 11, w - 22, h - 22, 14, 1, 'rgba(122,79,44,0.35)');
    ctx.save();
    ctx.translate(x, y);
    paperGrain(ctx, w, h, 77, 90, 0.03);
    ctx.restore();
  }

  function drawHelp(game) {
    drawTitle(game);
    dim(0.72);
    block();
    const x = 232;
    const y = 118;
    const w = 816;
    const h = 566;
    modal(x, y, w, h);

    fillRR(ctx, x + w / 2 - 92, y - 18, 184, 36, 18, C.gold);
    spaced('HOW TO PLAY', x + w / 2, y + 6, 12, '#3a2a1d', 2.6, 'center', '800');

    text('Two pictures. Seven changes.', x + w / 2, y + 78, 38, C.ink, 'center', FONT.serif, '700');
    text('Spot a difference and click it in either picture — the green ring marks both.', x + w / 2, y + 108, 14, 'rgba(60,42,28,0.75)', 'center');
    text('Every room has exactly seven. Find them before the clock (and your patience) runs out.', x + w / 2, y + 130, 14, 'rgba(60,42,28,0.75)', 'center');

    const colY = y + 176;
    fillRR(ctx, x + 38, colY, 356, 220, 14, 'rgba(63,123,116,0.09)');
    fillRR(ctx, x + 422, colY, 356, 220, 14, 'rgba(239,184,74,0.12)');
    spaced('MOUSE', x + 60, colY + 30, 11, '#2f6f6a', 2.2, 'left', '800');
    text('Click either picture', x + 60, colY + 58, 14, C.ink, 'left', FONT.sans, '600');
    text('to mark a difference.', x + 60, colY + 77, 13, 'rgba(60,42,28,0.7)');
    text('Hover to show a soft magnifier ring.', x + 60, colY + 106, 13, 'rgba(60,42,28,0.7)');
    text('The gold cursor mirrors on both panels.', x + 60, colY + 135, 13, 'rgba(60,42,28,0.7)');
    text('Wrong click: red ripple, +1 mistake, +3 seconds.', x + 60, colY + 164, 13, 'rgba(60,42,28,0.7)');

    spaced('KEYBOARD', x + 444, colY + 30, 11, C.goldDeep, 2.2, 'left', '800');
    const keys = [
      ['ARROWS / WASD', 'move the gold cursor'],
      ['ENTER / SPACE', 'mark at the cursor'],
      ['H', 'hint — three per room'],
      ['P / ESC', 'pause'],
      ['R', 'restart the room'],
      ['M', 'mute the sound'],
    ];
    keys.forEach(([key, what], index) => {
      const rowY = colY + 58 + index * 25;
      fillRR(ctx, x + 444, rowY - 13, 112, 19, 5, 'rgba(36,26,18,0.12)');
      text(key, x + 452, rowY + 1, 9.5, C.ink, 'left', FONT.sans, '800');
      text(what, x + 568, rowY + 1, 12.5, 'rgba(60,42,28,0.78)');
    });

    fillRR(ctx, x + 38, y + 414, 740, 62, 12, 'rgba(36,26,18,0.06)');
    text('+100 per find   ·   time bonus at the finish   ·   −25 and +3s per mistake   ·   hints cost 40', x + w / 2, y + 440, 13, 'rgba(60,42,28,0.8)', 'center', FONT.sans, '600');
    text('Finish fast and cleanly to earn all three stars.', x + w / 2, y + 461, 12.5, 'rgba(60,42,28,0.6)', 'center', FONT.serif, '400');

    button(x + w / 2 - 100, y + 494, 200, 46, 'GOT IT', 'close-help', { primary: true, iconName: 'check' });
  }

  function drawPause(game) {
    dim(0.66);
    block();
    const x = 360;
    const y = 224;
    const w = 560;
    const h = 348;
    modal(x, y, w, h);
    fillRR(ctx, x + w / 2 - 74, y - 18, 148, 36, 18, C.gold);
    spaced('PAUSED', x + w / 2, y + 6, 12, '#3a2a1d', 2.6, 'center', '800');
    text(SCENES[game.scene].name, x + w / 2, y + 88, 34, C.ink, 'center', FONT.serif, '700');
    text('The cat is not going anywhere.', x + w / 2, y + 114, 14, 'rgba(60,42,28,0.65)', 'center', FONT.serif, '400');
    button(x + 54, y + 156, 200, 46, 'RESUME', 'resume', { primary: true, iconName: 'next' });
    button(x + 270, y + 156, 130, 46, 'RESTART', 'restart', { iconName: 'restart', small: true });
    button(x + 416, y + 156, 92, 46, 'MENU', 'menu', { iconName: 'menu', small: true });
    const left = remaining(game);
    text(`${left} still hidden  ·  ${formatTime(game.elapsed)} on the clock  ·  ${formatScore(game.score)} points`, x + w / 2, y + 242, 12.5, 'rgba(60,42,28,0.65)', 'center');
    spaced('P  RESUME     R  RESTART     M  MUTE', x + w / 2, y + 300, 9, C.faint, 1.5, 'center', '700');
  }

  function miniStars(count, cx, cy, size, gap) {
    for (let i = 0; i < 3; i += 1) {
      const x = cx + (i - 1) * gap;
      starPath(ctx, x, cy, size, size * 0.46, -Math.PI / 2);
      if (i < count) {
        ctx.fillStyle = C.gold;
        ctx.fill();
        ctx.strokeStyle = C.goldDeep;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(122,79,44,0.12)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(122,79,44,0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }

  function drawWin(game) {
    dim(0.72);
    block();
    const x = 250;
    const y = 104;
    const w = 780;
    const h = 592;
    modal(x, y, w, h);

    fillRR(ctx, x + w / 2 - 106, y - 20, 212, 40, 20, C.gold);
    spaced('ROOM COMPLETE', x + w / 2, y + 7, 12.5, '#3a2a1d', 3, 'center', '800');

    text(SCENES[game.scene].name, x + w / 2, y + 84, 40, C.ink, 'center', FONT.serif, '700');
    text('Every difference found. The room is whole again.', x + w / 2, y + 112, 14, 'rgba(60,42,28,0.68)', 'center', FONT.serif, '400');

    // stars with a little pop
    const since = game.clock - game.winAt;
    for (let i = 0; i < 3; i += 1) {
      const local = clamp((since - i * 0.2) * 3.4, 0, 1);
      const scale = local === 0 ? 0 : local > 0.8 ? 1 + Math.sin((local - 0.8) * 15) * 0.06 : local * 1.08;
      if (scale <= 0) continue;
      const cx = x + w / 2 + (i - 1) * 96;
      const cy = y + 178;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      if (i < game.stars) {
        ctx.shadowColor = 'rgba(239,184,74,0.65)';
        ctx.shadowBlur = 18;
        star(ctx, 0, 0, 38, C.gold);
        star(ctx, 0, 0, 26, C.goldPale);
        star(ctx, 0, 0, 15, '#fff6d8');
      } else {
        starPath(ctx, 0, 0, 38, 38 * 0.46, -Math.PI / 2);
        ctx.fillStyle = 'rgba(122,79,44,0.1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(122,79,44,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // stat panel
    fillRR(ctx, x + 54, y + 232, w - 108, 108, 14, 'rgba(63,123,116,0.09)');
    const stats = [
      ['TIME', formatTime(game.elapsed)],
      ['SCORE', formatScore(game.score)],
      ['MISTAKES', String(game.mistakes)],
      ['HINTS', `${game.hintsUsed} / ${HINTS_PER_SCENE}`],
    ];
    const cell = (w - 108) / 4;
    stats.forEach(([label, value], index) => {
      const cx = x + 54 + cell * index + cell / 2;
      spaced(label, cx, y + 262, 9.4, C.faint, 1.6, 'center', '700');
      text(value, cx, y + 300, 25, index === 1 ? C.goldDeep : C.ink, 'center', FONT.sans, '800');
      if (index > 0) {
        ctx.fillStyle = 'rgba(122,79,44,0.16)';
        ctx.fillRect(x + 54 + cell * index, y + 248, 1, 76);
      }
    });

    const best = game.best[SCENES[game.scene].id];
    icon('clock', x + w / 2 - 88, y + 366, 13, C.frameDark);
    text(best === null ? 'BEST  —' : `BEST  ${formatTime(best)}`, x + w / 2 - 74, y + 371, 13, C.frameDark, 'left', FONT.sans, '700');
    if (game.wasBest) {
      fillRR(ctx, x + w / 2 + 4, y + 353, 86, 23, 11.5, C.green);
      text('NEW BEST!', x + w / 2 + 47, y + 369, 9.2, '#ffffff', 'center', FONT.sans, '800');
    }

    button(x + 72, y + 404, 210, 48, 'NEXT ROOM', 'next', { primary: true, iconName: 'next' });
    button(x + 298, y + 404, 150, 48, 'REPLAY', 'replay', { iconName: 'restart' });
    button(x + 464, y + 404, 120, 48, 'MENU', 'menu', { iconName: 'home' });

    text(`TOTAL THIS RUN  ·  ${formatScore(game.totalScore)} POINTS`, x + w - 72, y + 474, 11, 'rgba(60,42,28,0.65)', 'right', FONT.sans, '700');
    spaced('ENTER  NEXT ROOM     R  REPLAY     M  MUTE', x + w / 2, y + 494, 9.4, C.faint, 1.5, 'center', '700');
    text('“A room is only finished when the last small thing is noticed.”', x + w / 2, y + 536, 13, 'rgba(60,42,28,0.5)', 'center', FONT.serif, '400');
  }

  function drawChampion(game) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, VIEW.height, [
      [0, '#33261a'],
      [1, '#1d150e'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const random = rng(2026);
    ctx.save();
    for (let i = 0; i < 90; i += 1) {
      const x = random() * VIEW.width;
      const y = random() * VIEW.height;
      const color = ['#efb84a', '#3fc46f', '#e05a4f', '#f6e8cd', '#3f7b74'][i % 5];
      ctx.globalAlpha = 0.25 + random() * 0.35;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(random() * Math.PI);
      ctx.fillStyle = color;
      ctx.fillRect(-3, -1.4, 6 + random() * 5, 2.8);
      ctx.restore();
    }
    ctx.restore();
    fillCircle(ctx, 640, 250, 480, radGrad(ctx, 640, 250, 60, 480, [
      [0, 'rgba(255,210,120,0.16)'],
      [1, 'rgba(255,210,120,0)'],
    ]));
    paperGrain(ctx, VIEW.width, VIEW.height, 51, 160, 0.04);

    block();
    const x = 210;
    const y = 82;
    const w = 860;
    const h = 636;
    modal(x, y, w, h);
    fillRR(ctx, x + w / 2 - 128, y - 20, 256, 40, 20, C.gold);
    spaced('ALL THREE ROOMS', x + w / 2, y + 7, 12, '#3a2a1d', 2.8, 'center', '800');

    text('Twin Rooms Master', x + w / 2, y + 92, 52, C.ink, 'center', FONT.serif, '700');
    text('You noticed every little thing. The rooms are whole, and the cat is asleep again.', x + w / 2, y + 122, 14, 'rgba(60,42,28,0.7)', 'center', FONT.serif, '400');
    spaced('TOTAL SCORE', x + w / 2, y + 168, 11, C.faint, 2, 'center', '700');
    text(formatScore(game.totalScore), x + w / 2, y + 234, 66, C.goldDeep, 'center', FONT.serif, '700');
    miniStars(3, x + w / 2, y + 268, 17, 50);

    const rowY = y + 304;
    for (let index = 0; index < SCENES.length; index += 1) {
      const rowHeight = 72;
      const ry = rowY + index * rowHeight;
      fillRR(ctx, x + 52, ry, w - 104, 62, 12, index % 2 === 0 ? 'rgba(63,123,116,0.08)' : 'rgba(239,184,74,0.10)');
      ctx.save();
      rr(ctx, x + 64, ry + 8, 58, 46, 6);
      ctx.clip();
      ctx.drawImage(sceneImage(index, 0, game.seed), 0, 0, SCENE_W, SCENE_H, x + 64, ry + 8, 58, 46);
      ctx.restore();
      strokeRR(ctx, x + 64, ry + 8, 58, 46, 6, 1.4, 'rgba(122,79,44,0.3)');
      text(SCENES[index].name, x + 138, ry + 28, 19, C.ink, 'left', FONT.serif, '700');
      const best = game.best[SCENES[index].id];
      text(best === null ? 'best —' : `best ${formatTime(best)}`, x + 138, ry + 46, 11, 'rgba(60,42,28,0.6)');
      miniStars(3, x + w - 200, ry + 31, 13, 32);
      text(formatScore(game.finalScores[index] ?? 0), x + w - 118, ry + 38, 21, C.goldDeep, 'right', FONT.sans, '800');
    }

    button(x + w / 2 - 220, y + 540, 200, 50, 'PLAY AGAIN', 'play-again', { primary: true, iconName: 'restart' });
    button(x + w / 2 + 12, y + 540, 170, 50, 'TITLE', 'menu', { iconName: 'home' });
    spaced('THANK YOU FOR PLAYING  ·  THE TWIN ROOMS', x + w / 2, y + 616, 9, C.faint, 1.6, 'center', '700');
  }

  // ------------------------------------------------------------------ frame ----

  function draw(game) {
    resize();
    zones = [];
    pointer = game.pointer;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = C.inkDeep;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    rr(ctx, 0, 0, VIEW.width, VIEW.height, 0);
    ctx.clip();

    if (game.screen === 'title' || game.screen === 'help') {
      if (game.screen === 'help') drawHelp(game);
      else drawTitle(game);
    } else if (game.screen === 'champion') {
      drawChampion(game);
    } else {
      drawBackdrop();
      drawTopBar(game);
      drawPanels(game);
      drawBottomBar(game);
      if (game.screen === 'paused') drawPause(game);
      else if (game.screen === 'win') drawWin(game);
    }
    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);

  return { draw, pointer: pointerFrom, hitTest, panelNorm, get hover() { return null; }, set hover(_value) {} };
}
