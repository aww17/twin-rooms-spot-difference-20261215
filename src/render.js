import {
  ART,
  BOTTOM_H,
  BOTTOM_Y,
  COLORS,
  HINTS_PER_SCENE,
  PANEL,
  SCENE_H,
  SCENE_W,
  STORY_FONT,
  TOP_H,
  TOTAL_DIFFS,
  UI_FONT,
  VIEW,
} from './config.js';
import { DIFFS, SCENES, drawScene } from './scenes.js';
import { allCompleted, formatTime, foundCount, remaining } from './state.js';

function rr(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillRR(ctx, x, y, w, h, r, fill, stroke, lw) {
  rr(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw || 2;
    ctx.stroke();
  }
}

function circ(ctx, cx, cy, r, fill, stroke, lw) {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw || 2;
    ctx.stroke();
  }
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i += 1) g.addColorStop(stops[i][0], stops[i][1]);
  return g;
}

function starPath(ctx, cx, cy, outer, points, inner) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : outer * (inner || 0.45);
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outer, fill, stroke, points) {
  starPath(ctx, cx, cy, outer, points || 5, 0.45);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function setFont(ctx, size, weight, family) {
  ctx.font = `${weight || '600'} ${size}px ${family || UI_FONT}`;
}

function text(ctx, value, x, y, size, color, align, baseline, weight, family) {
  setFont(ctx, size, weight, family);
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = baseline || 'middle';
  ctx.fillText(value, x, y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function inside(pointer, x, y, w, h) {
  return pointer && pointer.inside && pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0 };
  const regions = [];
  let fixed = false;

  function resize() {
    if (fixed) return;
    const width = Math.max(1, Math.round(window.innerWidth));
    const height = Math.max(1, Math.round(window.innerHeight));
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    view.ox = (canvas.width - VIEW.width * view.scale) / 2;
    view.oy = (canvas.height - VIEW.height * view.scale) / 2;
  }

  function setFixed() {
    fixed = true;
    canvas.width = VIEW.width;
    canvas.height = VIEW.height;
    view.scale = 1;
    view.ox = 0;
    view.oy = 0;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
    const by = ((clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
    return { x: (bx - view.ox) / view.scale, y: (by - view.oy) / view.scale };
  }

  function addRegion(id, x, y, w, h, data) {
    regions.push({ id, x, y, w, h, data });
  }

  function hitRegion(x, y) {
    for (let i = regions.length - 1; i >= 0; i -= 1) {
      const r = regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  function drawBackdrop(game) {
    ctx.fillStyle = grad(ctx, 0, 0, 0, VIEW.height, [
      [0, '#1f1511'],
      [1, '#2d1d15'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.save();
    ctx.globalAlpha = 0.22;
    const glow = ctx.createRadialGradient(640, 340, 40, 640, 340, 620);
    glow.addColorStop(0, 'rgba(232,165,75,.55)');
    glow.addColorStop(0.55, 'rgba(232,165,75,.08)');
    glow.addColorStop(1, 'rgba(232,165,75,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = ((game.seed * 37 + i * 83) % 1280) + 10;
      const y = ((game.seed * 19 + i * 127) % 800) + 6;
      circ(ctx, x, y, 2 + (i % 3), null, COLORS.gold, 2);
    }
    ctx.restore();
  }

  function drawTwinMark(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 34, size / 34);
    fillRR(ctx, 1, 5, 20, 24, 5, '#3a2418', '#b9823f', 2.5);
    fillRR(ctx, 13, 1, 20, 24, 5, '#2e2018', COLORS.gold, 2.5);
    circ(ctx, 23, 11, 6, COLORS.green2, '#0e5c33', 2);
    ctx.beginPath();
    ctx.moveTo(20, 11);
    ctx.lineTo(22, 14);
    ctx.lineTo(27, 8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawButton(id, label, x, y, w, h, pointer, opts) {
    const options = opts || {};
    const disabled = Boolean(options.disabled);
    const hover = !disabled && inside(pointer, x, y, w, h);
    const primary = Boolean(options.primary);
    ctx.save();
    if (!disabled) {
      ctx.shadowColor = primary ? 'rgba(240,169,60,.35)' : 'rgba(0,0,0,.25)';
      ctx.shadowBlur = primary ? 16 : 7;
      ctx.shadowOffsetY = 3;
    }
    const onLight = Boolean(options.onLight);
    const fill = primary
      ? grad(ctx, x, y, x, y + h, [
          [0, hover ? '#ffe08a' : '#ffd166'],
          [1, hover ? '#f6b84e' : '#e8a53a'],
        ])
      : onLight
        ? hover
          ? 'rgba(58,36,24,.16)'
          : 'rgba(58,36,24,.08)'
        : hover
          ? 'rgba(247,232,200,.2)'
          : 'rgba(247,232,200,.11)';
    const border = primary ? '#a86a1f' : onLight ? 'rgba(58,36,24,.38)' : 'rgba(255,209,102,.38)';
    fillRR(ctx, x, y, w, h, Math.min(14, h / 2), disabled ? (onLight ? 'rgba(58,36,24,.04)' : 'rgba(247,232,200,.05)') : fill, border, 2);
    ctx.restore();
    if (options.icon) {
      ctx.save();
      ctx.globalAlpha = disabled ? 0.35 : 1;
      options.icon(options.iconCenter ? x + w / 2 : x + 15, y + h / 2, primary || onLight ? COLORS.ink : COLORS.cream);
      ctx.restore();
    }
    const labelX = options.icon ? x + w / 2 + 7 : x + w / 2;
    ctx.save();
    ctx.globalAlpha = disabled ? 0.4 : 1;
    text(ctx, label, labelX, y + h / 2 + 0.5, options.size || 13, primary || onLight ? COLORS.ink : COLORS.cream, 'center', 'middle', options.weight || '700');
    ctx.restore();
    if (!options.noRegion) addRegion(id, x, y, w, h);
    return hover;
  }

  function iconBulb(x, y, color) {
    circ(ctx, x, y - 2, 6, null, color, 2);
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 6);
    ctx.lineTo(x + 4, y + 6);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI * 2 * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 9, y - 2 + Math.sin(a) * 9);
      ctx.lineTo(x + Math.cos(a) * 12, y - 2 + Math.sin(a) * 12);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  function iconPause(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 6, y - 7, 4, 14);
    ctx.fillRect(x + 2, y - 7, 4, 14);
  }

  function iconRestart(x, y, color) {
    ctx.beginPath();
    ctx.arc(x, y, 7, Math.PI * 0.35, Math.PI * 1.85);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 9);
    ctx.lineTo(x + 10, y - 4);
    ctx.lineTo(x + 4, y - 1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function iconMenu(x, y, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i += 1) ctx.fillRect(x - 8, y - 7 + i * 6, 16, 2.6);
  }

  function iconSpeaker(x, y, color, muted) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 4);
    ctx.lineTo(x - 3, y - 4);
    ctx.lineTo(x + 4, y - 10);
    ctx.lineTo(x + 4, y + 10);
    ctx.lineTo(x - 3, y + 4);
    ctx.lineTo(x - 9, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    if (muted) {
      ctx.beginPath();
      ctx.moveTo(x + 7, y - 6);
      ctx.lineTo(x + 15, y + 6);
      ctx.moveTo(x + 15, y - 6);
      ctx.lineTo(x + 7, y + 6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x + 5, y, 8, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 5, y, 13, -0.6, 0.6);
      ctx.stroke();
    }
  }

  function drawTitleBackground(game) {
    drawBackdrop(game);
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    rr(ctx, 46, 86, 420, 620, 26);
    ctx.stroke();
    rr(ctx, 814, 86, 420, 620, 26);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.16;
    const halo = ctx.createRadialGradient(640, 280, 20, 640, 280, 420);
    halo.addColorStop(0, 'rgba(255,224,150,.8)');
    halo.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(200, 0, 880, 620);
    ctx.restore();
    for (let i = 0; i < 26; i += 1) {
      const x = (game.seed * 53 + i * 149) % 1240;
      const y = (game.seed * 31 + i * 97) % 760;
      const sway = Math.sin(game.clock * 0.5 + i) * 8;
      ctx.save();
      ctx.globalAlpha = 0.14 + (i % 3) * 0.04;
      circ(ctx, x + sway, y, 2 + (i % 3), COLORS.gold);
      ctx.restore();
    }
  }

  function drawPreview(id, x, y, w, h) {
    ctx.save();
    rr(ctx, x, y, w, h, 9);
    ctx.clip();
    const scale = Math.max(w / SCENE_W, h / SCENE_H);
    ctx.translate(x + (w - SCENE_W * scale) / 2, y + (h - SCENE_H * scale) / 2);
    ctx.scale(scale, scale);
    drawScene(ctx, id, 0, 1.4);
    ctx.restore();
    ctx.save();
    rr(ctx, x, y, w, h, 9);
    ctx.clip();
    const shade = ctx.createLinearGradient(0, y + h * 0.5, 0, y + h);
    shade.addColorStop(0, 'rgba(30,18,12,0)');
    shade.addColorStop(1, 'rgba(30,18,12,.38)');
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function drawTitle(game, pointer) {
    drawTitleBackground(game);

    text(ctx, 'A COZY SPOT-THE-DIFFERENCE STORY', 640, 68, 12, COLORS.muted, 'center', 'middle', '700');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    text(ctx, 'The Twin Rooms', 640, 132, 70, COLORS.cream, 'center', 'middle', '700', STORY_FONT);
    ctx.restore();
    drawTwinMark(232, 108, 42);
    drawTwinMark(1048, 108, 42);
    text(ctx, 'Three hand-drawn rooms. Seven differences in each. One sharp eye.', 640, 184, 16, COLORS.muted, 'center', 'middle', '500');

    const cardW = 318;
    const cardH = 354;
    const gap = 28;
    const startX = (VIEW.width - (cardW * 3 + gap * 2)) / 2;
    const cardY = 222;
    for (let i = 0; i < SCENES.length; i += 1) {
      const x = startX + i * (cardW + gap);
      const selected = game.selected === i;
      const hover = inside(pointer, x, cardY, cardW, cardH);
      ctx.save();
      if (selected) {
        ctx.shadowColor = 'rgba(255,209,102,.5)';
        ctx.shadowBlur = 26;
      } else {
        ctx.shadowColor = 'rgba(0,0,0,.35)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
      }
      fillRR(ctx, x, cardY, cardW, cardH, 18, selected ? '#33231a' : hover ? '#2f2118' : '#291c15', selected ? COLORS.gold : '#5b3a24', selected ? 3 : 2);
      ctx.restore();

      drawPreview(SCENES[i].id, x + 14, cardY + 14, cardW - 28, 178);
      fillRR(ctx, x + 14, cardY + 14, 74, 24, 12, 'rgba(30,18,12,.7)', 'rgba(255,209,102,.35)', 1.5);
      text(ctx, `ROOM ${i + 1}`, x + 51, cardY + 26, 10, COLORS.gold, 'center', 'middle', '700');
      if (selected) {
        fillRR(ctx, x + cardW - 96, cardY + 14, 82, 24, 12, COLORS.gold, '#a86a1f', 1.5);
        text(ctx, 'SELECTED', x + cardW - 55, cardY + 26, 9.5, COLORS.ink, 'center', 'middle', '800');
      }

      text(ctx, SCENES[i].name, x + cardW / 2, cardY + 222, 23, selected ? COLORS.cream : '#f1dfbd', 'center', 'middle', '700', STORY_FONT);
      text(ctx, SCENES[i].tagline, x + cardW / 2, cardY + 250, 11.2, COLORS.muted, 'center', 'middle', '500');

      ctx.save();
      ctx.globalAlpha = 0.75;
      for (let d = 0; d < 3; d += 1) {
        circ(ctx, x + 104 + d * 20, cardY + 281, 5, d < SCENES[i].difficulty ? COLORS.gold2 : 'rgba(247,232,200,.16)', d < SCENES[i].difficulty ? '#a86a1f' : 'rgba(247,232,200,.2)', 1.5);
      }
      ctx.restore();
      text(ctx, 'DIFFICULTY', x + 78, cardY + 281, 9, COLORS.muted, 'right', 'middle', '700');

      const best = game.bestTimes[i];
      circ(ctx, x + 32, cardY + 316, 7, null, COLORS.gold, 2);
      ctx.beginPath();
      ctx.moveTo(x + 32, cardY + 311);
      ctx.lineTo(x + 32, cardY + 316);
      ctx.lineTo(x + 36, cardY + 318);
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      text(ctx, best === null ? 'Not yet solved' : `Best time ${formatTime(best)}`, x + 48, cardY + 316, 12, best === null ? COLORS.muted : COLORS.green, 'left', 'middle', '600');

      addRegion(`scene${i}`, x, cardY, cardW, cardH, { index: i });
    }

    drawButton('start', 'Start Adventure', 412, 610, 268, 58, pointer, { primary: true, size: 19, icon: null });
    drawButton('howto', 'How to Play', 700, 610, 196, 58, pointer, { size: 14 });

    text(ctx, 'Arrows choose a room  ·  Enter starts  ·  M mutes sound', 640, 710, 12, COLORS.muted, 'center', 'middle', '500');
    drawButton('mute', '', 1196, 16, 46, 38, pointer, {
      size: 1,
      iconCenter: true,
      noRegion: false,
      icon: (x, y, color) => iconSpeaker(x, y, color, !game.audioOn),
    });
    text(ctx, game.audioOn ? 'SOUND ON' : 'MUTED', 1184, 66, 9, COLORS.muted, 'right', 'middle', '700');
  }

  function drawTopBar(game) {
    ctx.fillStyle = grad(ctx, 0, 0, 0, TOP_H, [
      [0, '#2b1d15'],
      [1, '#211610'],
    ]);
    ctx.fillRect(0, 0, VIEW.width, TOP_H);
    ctx.fillStyle = 'rgba(255,209,102,.35)';
    ctx.fillRect(0, TOP_H - 2, VIEW.width, 2);
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#f7e8c8';
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 97) % 1280;
      const y = (i * 53) % TOP_H;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.restore();

    drawTwinMark(22, 16, 32);
    text(ctx, 'The Twin Rooms', 62, 25, 19, COLORS.cream, 'left', 'middle', '700', STORY_FONT);
    text(ctx, SCENES[game.sceneIndex].name.toUpperCase(), 62, 46, 9.5, COLORS.gold, 'left', 'middle', '700');

    ctx.save();
    ctx.shadowColor = 'rgba(240,169,60,.35)';
    ctx.shadowBlur = 12;
    fillRR(ctx, 350, 9, 252, 46, 23, grad(ctx, 350, 9, 350, 55, [
      [0, '#ffe08a'],
      [1, '#f0a93c'],
    ]), '#a86a1f', 2);
    ctx.restore();
    text(ctx, `Remaining: ${remaining(game)}`, 476, 33, 25, COLORS.ink, 'center', 'middle', '800');

    text(ctx, 'FOUND', 632, 21, 9, COLORS.muted, 'left', 'middle', '700');
    text(ctx, `${foundCount(game)} / ${TOTAL_DIFFS}`, 632, 43, 22, COLORS.cream, 'left', 'middle', '700');

    text(ctx, 'TIME', 754, 21, 9, COLORS.muted, 'left', 'middle', '700');
    text(ctx, formatTime(game.elapsed), 754, 43, 22, COLORS.cream, 'left', 'middle', '700');

    text(ctx, 'SCORE', 872, 21, 9, COLORS.muted, 'left', 'middle', '700');
    text(ctx, String(game.score), 872, 43, 22, COLORS.gold, 'left', 'middle', '700');

    text(ctx, 'MISTAKES', 998, 21, 9, COLORS.muted, 'left', 'middle', '700');
    text(ctx, String(game.mistakes), 998, 43, 22, game.mistakes > 0 ? '#ff9a8f' : COLORS.cream, 'left', 'middle', '700');

    text(ctx, 'BEST', 1178, 21, 9, COLORS.muted, 'right', 'middle', '700');
    const best = game.bestTimes[game.sceneIndex];
    text(ctx, best === null ? '--:--' : formatTime(best), 1178, 43, 19, best === null ? COLORS.muted : COLORS.green, 'right', 'middle', '700');
  }

  function panelArtRect(side) {
    const x = side === 0 ? PANEL.x1 : PANEL.x2;
    return {
      x,
      y: PANEL.y,
      frameX: x,
      frameY: PANEL.y,
      artX: x + PANEL.inset,
      artY: PANEL.y + PANEL.header,
      artW: ART.w,
      artH: ART.h,
    };
  }

  function drawPaper(artX, artY, artW, artH, side) {
    ctx.save();
    rr(ctx, artX, artY, artW, artH, PANEL.artRadius);
    ctx.clip();
    ctx.globalAlpha = 0.055;
    ctx.fillStyle = '#3a2418';
    for (let i = 0; i < 150; i += 1) {
      const x = artX + (((i * 73 + side * 37) % 100) / 100) * artW;
      const y = artY + (((i * 137 + side * 61 + 23) % 100) / 100) * artH;
      ctx.fillRect(x, y, 1.4, 1.4);
    }
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i += 1) {
      const x = artX + (((i * 191 + side * 17 + 11) % 100) / 100) * artW;
      const y = artY + (((i * 59 + side * 43 + 7) % 100) / 100) * artH;
      ctx.fillRect(x, y, 1, 1);
    }
    const vignette = ctx.createRadialGradient(artX + artW / 2, artY + artH / 2, artW * 0.25, artX + artW / 2, artY + artH / 2, artW * 0.78);
    vignette.addColorStop(0, 'rgba(30,18,12,0)');
    vignette.addColorStop(1, 'rgba(30,18,12,.28)');
    ctx.fillStyle = vignette;
    ctx.fillRect(artX, artY, artW, artH);
    ctx.restore();
  }

  function drawFoundMarker(cx, cy, radius) {
    ctx.save();
    ctx.shadowColor = 'rgba(94,224,138,.55)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(14,92,51,.9)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    const bx = cx + radius * 0.72;
    const by = cy - radius * 0.72;
    circ(ctx, bx, by, 14, COLORS.green2, '#0e5c33', 3);
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 1.5, by + 5);
    ctx.lineTo(bx + 7, by - 5);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function drawHintMarker(cx, cy, base, age) {
    ctx.save();
    for (let k = 0; k < 3; k += 1) {
      const phase = ((age * 1.4 + k / 3) % 1);
      const radius = base * (0.85 + phase * 0.75);
      const alpha = (1 - phase) * 0.9;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = k === 1 ? '#fff3c4' : COLORS.gold;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i += 1) {
      const angle = age * 2 + (Math.PI * 2 * i) / 5;
      const distance = base * (0.7 + Math.sin(age * 5 + i) * 0.12);
      drawStar(ctx, cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, 4, '#fff3c4');
    }
    ctx.restore();
  }

  function drawWrongEffect(cx, cy, age) {
    ctx.save();
    const fade = Math.max(0, 1 - age / 0.9);
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.arc(cx, cy, 18 + age * 60, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#ffd0c9';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 14);
    ctx.lineTo(cx + 14, cy + 14);
    ctx.moveTo(cx + 14, cy - 14);
    ctx.lineTo(cx - 14, cy + 14);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawSparkEffect(cx, cy, age) {
    ctx.save();
    const fade = Math.max(0, 1 - age / 0.8);
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.arc(cx, cy, 14 + age * 55, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const angle = (Math.PI * 2 * i) / 7 + age * 2;
      const distance = 12 + age * 70;
      drawStar(ctx, cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, 5, COLORS.gold);
    }
    ctx.restore();
  }

  function drawPenaltyEffect(cx, cy, age) {
    ctx.save();
    const fade = Math.max(0, 1 - age / 1.1);
    ctx.globalAlpha = Math.min(1, fade * 1.6);
    const rise = age * 34;
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    text(ctx, '+3s', cx, cy - 26 - rise, 26, COLORS.red, 'center', 'middle', '800', UI_FONT);
    ctx.restore();
  }

  function drawCursor(ctx, cx, cy, active, clock) {
    if (!active) return;
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -(clock || 0) * 18;
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(58,36,24,.65)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    circ(ctx, cx, cy, 3.5, COLORS.gold, 'rgba(58,36,24,.7)', 1.5);
    ctx.restore();
  }

  function drawMagnifier(ctx, x, y) {
    ctx.save();
    const lens = ctx.createRadialGradient(x, y, 2, x, y, 30);
    lens.addColorStop(0, 'rgba(255,255,255,.22)');
    lens.addColorStop(0.7, 'rgba(255,240,200,.08)');
    lens.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,240,200,.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(58,36,24,.28)';
    ctx.lineWidth = 3;
    ctx.stroke();
    lineHandle(ctx, x + 19, y + 19, x + 31, y + 31);
    ctx.restore();
  }

  function lineHandle(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = 'rgba(58,36,24,.55)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = 'rgba(255,240,200,.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawPanel(game, side, pointer, active) {
    const box = panelArtRect(side);
    let shakeX = 0;
    if (game.shake && game.shake.panel === side) {
      const age = game.clock - game.shake.start;
      if (age >= 0 && game.clock < game.shake.until) shakeX = Math.sin(age * 75) * 6 * (1 - age / 0.5);
    }
    const artX = box.artX + shakeX;
    const artY = box.artY;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 9;
    fillRR(ctx, box.frameX, box.frameY, PANEL.w, PANEL.h, PANEL.radius, grad(ctx, box.frameX, box.frameY, box.frameX, box.frameY + PANEL.h, [
      [0, '#7a4f31'],
      [0.5, '#5b3a24'],
      [1, '#452a19'],
    ]));
    ctx.restore();
    ctx.save();
    fillRR(ctx, box.frameX, box.frameY, PANEL.w, PANEL.h, PANEL.radius, null, '#c99657', 3);
    fillRR(ctx, box.frameX + 4, box.frameY + 4, PANEL.w - 8, PANEL.h - 8, PANEL.radius - 4, null, 'rgba(255,224,150,.25)', 1.5);
    ctx.restore();

    ctx.save();
    rr(ctx, artX, artY, box.artW, box.artH, PANEL.artRadius);
    ctx.clip();
    ctx.fillStyle = '#ead0a4';
    ctx.fillRect(artX, artY, box.artW, box.artH);
    ctx.translate(artX, artY);
    ctx.scale(box.artW / SCENE_W, box.artH / SCENE_H);
    drawScene(ctx, SCENES[game.sceneIndex].id, side, game.clock);
    ctx.restore();

    drawPaper(artX, artY, box.artW, box.artH, side);

    const showFound = active || game.screen === 'win' || game.screen === 'paused';
    const list = DIFFS[game.sceneIndex];
    if (showFound) {
      for (let i = 0; i < list.length; i += 1) {
        if (!game.found[i]) continue;
        const diff = list[i];
        const cx = artX + diff.x * box.artW;
        const cy = artY + diff.y * box.artH;
        drawFoundMarker(cx, cy, Math.max(24, diff.r * box.artW * 0.95));
      }
    }
    if (active) {
      if (game.hint) {
        const diff = list[game.hint.index];
        if (diff) {
          const age = game.clock - game.hint.start;
          if (age >= 0) drawHintMarker(artX + diff.x * box.artW, artY + diff.y * box.artH, Math.max(28, diff.r * box.artW), age);
        }
      }
      for (let i = 0; i < game.effects.length; i += 1) {
        const effect = game.effects[i];
        if (effect.panel !== side) continue;
        const age = game.clock - effect.start;
        if (age < 0) continue;
        if (effect.kind === 'wrong') drawWrongEffect(artX + effect.x * box.artW, artY + effect.y * box.artH, age);
        else if (effect.kind === 'spark') drawSparkEffect(artX + effect.x * box.artW, artY + effect.y * box.artH, age);
        else if (effect.kind === 'penalty') drawPenaltyEffect(artX + effect.x * box.artW, artY + effect.y * box.artH, age);
      }
      const cursorX = artX + game.cursor.x * box.artW;
      const cursorY = artY + game.cursor.y * box.artH;
      drawCursor(ctx, cursorX, cursorY, active, game.clock);
    }

    if (active && pointer && pointer.inside && pointer.x >= artX && pointer.x <= artX + box.artW && pointer.y >= artY && pointer.y <= artY + box.artH) {
      drawMagnifier(ctx, pointer.x, pointer.y);
    }

    const labelW = 170;
    const labelX = box.frameX + PANEL.w / 2 - labelW / 2;
    const labelY = box.frameY + 5;
    fillRR(ctx, labelX, labelY, labelW, 25, 12.5, 'rgba(42,27,18,.9)', 'rgba(255,209,102,.55)', 1.5);
    circ(ctx, labelX + 20, labelY + 12.5, 8, side === 0 ? '#4f8fb8' : COLORS.green2, side === 0 ? '#2f5f80' : '#0e5c33', 2);
    text(ctx, side === 0 ? 'A' : 'B', labelX + 20, labelY + 13.5, 10, '#ffffff', 'center', 'middle', '800');
    text(ctx, side === 0 ? 'ORIGINAL' : 'CHANGED', labelX + labelW / 2 + 9, labelY + 13.5, 10.5, COLORS.cream, 'center', 'middle', '700');

    addRegion(`panel${side}`, box.artX, box.artY, box.artW, box.artH, {
      side,
      artX: box.artX,
      artY: box.artY,
      artW: box.artW,
      artH: box.artH,
    });
  }

  function drawProgressDots(game) {
    text(ctx, 'PROGRESS', 24, 758, 8.5, COLORS.muted, 'left', 'middle', '700');
    for (let i = 0; i < TOTAL_DIFFS; i += 1) {
      const x = 33 + i * 26;
      const y = 779;
      if (game.found[i]) {
        circ(ctx, x, y, 9, COLORS.green2, '#0e5c33', 2);
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x - 1, y + 3);
        ctx.lineTo(x + 5, y - 4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        circ(ctx, x, y, 9, 'rgba(247,232,200,.08)', 'rgba(255,209,102,.5)', 2);
      }
    }
  }

  function drawBottomBar(game, pointer) {
    ctx.fillStyle = grad(ctx, 0, BOTTOM_Y, 0, VIEW.height, [
      [0, '#2b1d15'],
      [1, '#211610'],
    ]);
    ctx.fillRect(0, BOTTOM_Y, VIEW.width, BOTTOM_H);
    ctx.fillStyle = 'rgba(255,209,102,.35)';
    ctx.fillRect(0, BOTTOM_Y, VIEW.width, 2);

    drawProgressDots(game);

    drawButton('hint', `Hint (${game.hintsLeft})`, 236, BOTTOM_Y + 10, 126, 36, pointer, {
      icon: iconBulb,
      size: 12.5,
      disabled: game.hintsLeft <= 0 || game.screen !== 'play',
    });

    text(ctx, game.message, 640, BOTTOM_Y + 28, 12.2, COLORS.cream2, 'center', 'middle', '500');

    drawButton('pause', 'Pause', 878, BOTTOM_Y + 10, 86, 36, pointer, { icon: iconPause, size: 12 });
    drawButton('restart', 'Restart', 972, BOTTOM_Y + 10, 96, 36, pointer, { icon: iconRestart, size: 12 });
    drawButton('menu', 'Menu', 1076, BOTTOM_Y + 10, 84, 36, pointer, { icon: iconMenu, size: 12 });
    drawButton('mute', '', 1168, BOTTOM_Y + 10, 48, 36, pointer, {
      size: 1,
      iconCenter: true,
      icon: (x, y, color) => iconSpeaker(x, y, color, !game.audioOn),
    });
  }

  function drawPlay(game, pointer) {
    drawTopBar(game);
    const active = game.screen === 'play';
    drawPanel(game, 0, pointer, active);
    drawPanel(game, 1, pointer, active);
    drawBottomBar(game, pointer);
  }

  function drawPause(game, pointer) {
    ctx.fillStyle = 'rgba(18,11,8,.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    addRegion('blocker', 0, 0, VIEW.width, VIEW.height);
    const x = 380;
    const y = 210;
    const w = 520;
    const h = 380;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 30;
    fillRR(ctx, x, y, w, h, 24, grad(ctx, x, y, x, y + h, [
      [0, COLORS.cream],
      [1, '#ead0a4'],
    ]), COLORS.gold, 3);
    ctx.restore();
    drawTwinMark(626, y + 32, 40);
    text(ctx, 'Paused', 640, y + 112, 40, COLORS.ink, 'center', 'middle', '700', STORY_FONT);
    text(ctx, 'Take a breath. The rooms will wait.', 640, y + 150, 13, COLORS.inkSoft, 'center', 'middle', '500');
    drawButton('resume', 'Resume', 420, y + 192, 200, 48, pointer, { primary: true, size: 14 });
    drawButton('restart-pause', 'Restart', 640, y + 192, 200, 48, pointer, { size: 14, onLight: true });
    drawButton('pause-howto', 'How to Play', 420, y + 254, 200, 44, pointer, { size: 13, onLight: true });
    drawButton('menu-pause', 'Menu', 640, y + 254, 200, 44, pointer, { size: 13, onLight: true });
    text(ctx, 'P / Esc resumes  ·  R restarts  ·  M mutes', 640, y + 334, 11, COLORS.inkSoft, 'center', 'middle', '600');
  }

  function drawWin(game, pointer) {
    ctx.fillStyle = 'rgba(16,10,8,.74)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    addRegion('blocker', 0, 0, VIEW.width, VIEW.height);
    const x = 280;
    const y = 118;
    const w = 720;
    const h = 558;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 34;
    fillRR(ctx, x, y, w, h, 26, grad(ctx, x, y, x, y + h, [
      [0, '#fbf0d6'],
      [1, '#ecd3a6'],
    ]), COLORS.gold, 4);
    ctx.restore();
    fillRR(ctx, x + 12, y + 12, w - 24, h - 24, 20, null, 'rgba(169,106,31,.35)', 1.5);
    drawTwinMark(612, y + 26, 56);
    text(ctx, `${SCENES[game.sceneIndex].name} Solved!`, 640, y + 112, 36, COLORS.ink, 'center', 'middle', '700', STORY_FONT);
    text(ctx, 'Every difference found.', 640, y + 146, 13, COLORS.inkSoft, 'center', 'middle', '500');

    const earned = game.win ? game.win.stars : 0;
    for (let i = 0; i < 3; i += 1) {
      const sx = 550 + i * 90;
      if (i < earned) {
        ctx.save();
        ctx.shadowColor = 'rgba(240,169,60,.45)';
        ctx.shadowBlur = 14;
        drawStar(ctx, sx, y + 210, 34, COLORS.gold2, '#a86a1f', 5);
        ctx.restore();
        drawStar(ctx, sx, y + 210, 20, '#ffe08a');
      } else {
        drawStar(ctx, sx, y + 210, 34, 'rgba(122,74,44,.12)', 'rgba(122,74,44,.35)', 5);
      }
    }

    const stats = game.win || { time: game.elapsed, mistakes: game.mistakes, hintsUsed: game.hintsUsed, score: game.score, newBest: false };
    const columns = [
      ['TIME', formatTime(stats.time), COLORS.ink],
      ['MISTAKES', String(stats.mistakes), stats.mistakes > 0 ? '#b5473e' : COLORS.green2],
      ['HINTS', String(stats.hintsUsed), stats.hintsUsed > 0 ? '#b9781f' : COLORS.green2],
      ['SCORE', String(stats.score), COLORS.ink],
    ];
    for (let i = 0; i < columns.length; i += 1) {
      const cx = 380 + i * 160;
      text(ctx, columns[i][0], cx, y + 278, 9.5, COLORS.inkSoft, 'center', 'middle', '700');
      text(ctx, columns[i][1], cx, y + 306, 26, columns[i][2], 'center', 'middle', '700');
    }
    text(ctx, stats.newBest ? 'New best time!' : `Best time ${formatTime(game.bestTimes[game.sceneIndex] || stats.time)}`, 640, y + 356, 12.5, stats.newBest ? COLORS.green2 : COLORS.inkSoft, 'center', 'middle', '700');
    ctx.fillStyle = 'rgba(169,106,31,.28)';
    ctx.fillRect(x + 70, y + 380, w - 140, 3);

    const finale = allCompleted(game);
    drawButton('next', finale ? 'Finale' : 'Next Scene', 340, y + 408, 220, 48, pointer, { primary: true, size: 14 });
    drawButton('replay', 'Replay', 580, y + 408, 150, 48, pointer, { size: 13, onLight: true });
    drawButton('menu-win', 'Menu', 750, y + 408, 150, 48, pointer, { size: 13, onLight: true });

    const nextIndex = (game.sceneIndex + 1) % SCENES.length;
    text(ctx, finale ? 'All three rooms complete — see your finale.' : `Up next: ${SCENES[nextIndex].name}`, 640, y + 496, 12, COLORS.inkSoft, 'center', 'middle', '600');
  }

  function drawHowTo(game, pointer) {
    if (game.overlayReturn === 'paused') drawPlay({ ...game, screen: 'play' }, { x: -1, y: -1, inside: false });
    else drawTitleBackground(game);
    ctx.fillStyle = 'rgba(16,10,8,.78)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    addRegion('blocker', 0, 0, VIEW.width, VIEW.height);
    const x = 250;
    const y = 74;
    const w = 780;
    const h = 650;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 34;
    fillRR(ctx, x, y, w, h, 26, grad(ctx, x, y, x, y + h, [
      [0, '#fbf0d6'],
      [1, '#ecd3a6'],
    ]), COLORS.gold, 4);
    ctx.restore();
    fillRR(ctx, x + 12, y + 12, w - 24, h - 24, 20, null, 'rgba(169,106,31,.32)', 1.5);
    text(ctx, 'How to Play', 640, y + 52, 36, COLORS.ink, 'center', 'middle', '700', STORY_FONT);
    text(ctx, 'The Twin Rooms — a cozy spot-the-difference story', 640, y + 84, 12, COLORS.inkSoft, 'center', 'middle', '500');

    const lines = [
      ['1', 'Two pictures, one tiny change at a time. Each room hides exactly 7 differences.'],
      ['2', 'Click a difference in either picture. A green ring and a check mark appear on both.'],
      ['3', 'No mouse? Move the gold ring with Arrow keys or WASD, then press Enter or Space.'],
      ['4', 'A wrong click adds 3 seconds and costs 25 points. Hints cost 40 points (3 per room).'],
      ['5', 'Earn up to 3 stars with a quick time, a clean eye and no hints.'],
    ];
    for (let i = 0; i < lines.length; i += 1) {
      const ly = y + 132 + i * 42;
      circ(ctx, x + 58, ly, 14, i === 0 ? '#e8a53a' : '#d9c09a', '#a86a1f', 2);
      text(ctx, lines[i][0], x + 58, ly + 1, 12, COLORS.ink, 'center', 'middle', '800');
      text(ctx, lines[i][1], x + 84, ly + 1, 12.5, COLORS.ink, 'left', 'middle', '500');
    }

    fillRR(ctx, x + 42, y + 360, w - 84, 192, 16, 'rgba(122,74,44,.08)', 'rgba(169,106,31,.28)', 2);
    text(ctx, 'CONTROLS', x + 70, y + 386, 10, COLORS.inkSoft, 'left', 'middle', '800');
    const controls = [
      ['Arrows / WASD', 'Move the gold ring'],
      ['Enter / Space', 'Mark at the ring'],
      ['H', 'Use a hint'],
      ['P / Esc', 'Pause or resume'],
      ['R', 'Restart the room'],
      ['M', 'Mute sound'],
    ];
    for (let i = 0; i < controls.length; i += 1) {
      const cx = x + 72 + (i % 2) * 340;
      const cy = y + 416 + Math.floor(i / 2) * 42;
      fillRR(ctx, cx, cy - 12, 104, 24, 7, 'rgba(58,36,24,.1)', 'rgba(58,36,24,.2)', 1.5);
      text(ctx, controls[i][0], cx + 52, cy + 1, 10.5, COLORS.ink, 'center', 'middle', '700');
      text(ctx, controls[i][1], cx + 116, cy + 1, 12, COLORS.inkSoft, 'left', 'middle', '500');
    }

    drawButton('close-howto', 'Got it', 540, y + 578, 200, 48, pointer, { primary: true, size: 15 });
  }

  function drawChampion(game, pointer) {
    drawBackdrop(game);
    const halo = ctx.createRadialGradient(640, 250, 20, 640, 250, 480);
    halo.addColorStop(0, 'rgba(255,209,102,.28)');
    halo.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(140, 0, 1000, 620);

    const colors = [COLORS.gold, COLORS.green, '#e0664f', '#8fc9d8', '#d98ab8'];
    for (let i = 0; i < 54; i += 1) {
      const x = (game.seed * 41 + i * 137) % 1240 + 20;
      const y = 40 + ((game.seed * 17 + i * 89) % 560) + Math.sin(game.clock * 0.8 + i) * 10;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(game.clock * 0.3 + i);
      ctx.globalAlpha = 0.35 + (i % 3) * 0.15;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-3, -6, 6, 12);
      ctx.restore();
    }

    drawTwinMark(608, 60, 64);
    text(ctx, 'Twin Rooms Champion!', 640, 158, 58, COLORS.cream, 'center', 'middle', '700', STORY_FONT);
    text(ctx, 'All three rooms solved. Every difference found.', 640, 206, 15, COLORS.muted, 'center', 'middle', '500');

    ctx.save();
    ctx.translate(640, 306);
    ctx.shadowColor = 'rgba(240,169,60,.45)';
    ctx.shadowBlur = 22;
    fillRR(ctx, -58, -54, 116, 86, 22, grad(ctx, 0, -54, 0, 32, [
      [0, '#ffe08a'],
      [1, '#e8a53a'],
    ]), '#a86a1f', 4);
    fillRR(ctx, -38, 32, 76, 18, 8, '#c99657', '#8a5a1f', 3);
    fillRR(ctx, -48, 50, 96, 16, 6, '#a86a3f', '#6b3a2a', 3);
    ctx.beginPath();
    ctx.arc(-58, -16, 24, Math.PI * 0.5, Math.PI * 1.5);
    ctx.strokeStyle = '#a86a1f';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(58, -16, 24, Math.PI * 1.5, Math.PI * 0.5);
    ctx.strokeStyle = '#a86a1f';
    ctx.lineWidth = 8;
    ctx.stroke();
    drawStar(ctx, 0, -16, 22, '#fff3c4', null, 5);
    ctx.restore();

    text(ctx, 'TOTAL SCORE', 640, 394, 10, COLORS.muted, 'center', 'middle', '700');
    text(ctx, String(game.sessionScores.reduce((sum, value) => sum + value, 0)), 640, 428, 42, COLORS.gold, 'center', 'middle', '800');

    const rowY = 494;
    for (let i = 0; i < SCENES.length; i += 1) {
      const y = rowY + i * 44;
      fillRR(ctx, 300, y - 18, 680, 38, 10, i % 2 === 0 ? 'rgba(247,232,200,.06)' : 'rgba(247,232,200,.03)', 'rgba(255,209,102,.14)', 1);
      text(ctx, `${i + 1}. ${SCENES[i].name}`, 326, y + 1, 14, COLORS.cream, 'left', 'middle', '600', STORY_FONT);
      text(ctx, game.bestTimes[i] === null ? '— — : — —' : formatTime(game.bestTimes[i]), 760, y + 1, 13, COLORS.cream2, 'center', 'middle', '700');
      for (let s = 0; s < 3; s += 1) {
        drawStar(ctx, 846 + s * 24, y, 8, s < game.bestStars[i] ? COLORS.gold : 'rgba(247,232,200,.14)', s < game.bestStars[i] ? '#a86a1f' : 'rgba(247,232,200,.22)', 5);
      }
      text(ctx, String(game.sessionScores[i]), 946, y + 1, 13, COLORS.green, 'right', 'middle', '700');
    }

    drawButton('champion-replay', 'Play Again', 460, 664, 176, 50, pointer, { primary: true, size: 14 });
    drawButton('menu-champion', 'Menu', 654, 664, 160, 50, pointer, { size: 13 });
  }

  function draw(game, pointer) {
    regions.length = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.night;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();

    if (game.screen === 'title') {
      drawTitle(game, pointer);
    } else if (game.screen === 'howto') {
      drawHowTo(game, pointer);
    } else if (game.screen === 'champion') {
      drawChampion(game, pointer);
    } else {
      drawPlay(game, pointer);
      if (game.screen === 'paused') drawPause(game, pointer);
      else if (game.screen === 'win') drawWin(game, pointer);
    }
    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);

  return { draw, hitRegion, toLogical, setFixed, resize };
}
