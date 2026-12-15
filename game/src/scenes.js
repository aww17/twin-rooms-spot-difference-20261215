// The three hand-built storybook rooms. Each scene is painted once by a single function that takes
// a variant flag (0 = ORIGINAL, 1 = CHANGED); only the seven difference objects branch on that
// flag, so every other pixel of the two panels is identical. Positions of the differences live in
// normalized panel coordinates beside the art they describe.
import { SCENE_W, SCENE_H } from './config.js';
import {
  circle,
  clamp,
  cloud,
  ellipse,
  fillCircle,
  fillEllipse,
  fillRR,
  leaf,
  line,
  linGrad,
  paperGrain,
  poly,
  radGrad,
  ring,
  rng,
  rr,
  softShadow,
  star,
  starPath,
  strokeRR,
  vignette,
} from './draw.js';

const W = SCENE_W;
const H = SCENE_H;

// ---------------------------------------------------------------- shared bits of furniture ----

function drawSteam(ctx, x, y, scale, phase, color = 'rgba(255,255,255,0.55)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    const sway = Math.sin(phase + i * 1.7) * 4 * scale;
    ctx.moveTo(x + i * 7 * scale, y);
    ctx.bezierCurveTo(
      x - 4 * scale + sway,
      y - 9 * scale,
      x + 8 * scale + sway,
      y - 17 * scale,
      x + 2 * scale,
      y - 26 * scale,
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawBook(ctx, x, y, w, h, color, lean = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (lean) ctx.rotate(lean);
  fillRR(ctx, 0, 0, w, h, 1.5, color);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(w * 0.72, 2, 2, h - 4);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 4, 2, h - 8);
  ctx.strokeStyle = 'rgba(255,248,230,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(4, h * 0.24);
  ctx.lineTo(w - 4, h * 0.24);
  ctx.moveTo(4, h * 0.8);
  ctx.lineTo(w - 4, h * 0.8);
  ctx.stroke();
  ctx.restore();
}

function drawLeafyStem(ctx, x, y, bend, height, color, lean = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + bend, y - height * 0.55, x + lean, y - height);
  ctx.stroke();
  for (let i = 1; i <= 3; i += 1) {
    const t = i / 4;
    const sx = x + bend * (2 * t * (1 - t) + t * t) + lean * t * t;
    const sy = y - height * t;
    leaf(ctx, sx, sy, 18 - i * 2, i % 2 === 0 ? 2.4 : 0.7, color, null);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- 1. The Reading Room ----

function paintReadingRoom(ctx, variant) {
  const A = variant === 0;
  const floorY = 452;

  // wallpaper
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, floorY, [
    [0, '#f8e7c4'],
    [0.6, '#f1d6a8'],
    [1, '#e9c795'],
  ]);
  ctx.fillRect(0, 0, W, floorY);
  for (let x = 4; x < 430; x += 34) {
    ctx.fillStyle = 'rgba(255,251,238,0.26)';
    ctx.fillRect(x, 0, 11, floorY);
  }
  for (let x = 15; x < 430; x += 34) {
    for (let y = 28; y < floorY - 20; y += 54) {
      ctx.fillStyle = 'rgba(176,124,64,0.16)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 5, y + 6);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 5, y + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  // floorboards
  ctx.fillStyle = linGrad(ctx, 0, floorY, 0, H, [
    [0, '#c99a63'],
    [1, '#a97745'],
  ]);
  ctx.fillRect(0, floorY, W, H - floorY);
  for (let y = floorY + 20; y < H; y += 27) line(ctx, 0, y, W, y, 1.4, 'rgba(86,54,26,0.16)');
  for (let x = -30; x < W + 60; x += 82) {
    line(ctx, x, floorY, x + 54, H, 1.2, 'rgba(86,54,26,0.12)');
  }
  // skirting board
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(0, floorY - 12, W, 13);
  ctx.fillStyle = 'rgba(255,240,210,0.35)';
  ctx.fillRect(0, floorY - 12, W, 3);

  // ---- window, curtains and the sun / moon ----
  softShadow(ctx, 130, 228, 116, 20, 0.2);
  fillRR(ctx, 24, 34, 210, 200, 10, '#82502c');
  fillRR(ctx, 31, 41, 196, 186, 7, '#f1e0bd');
  ctx.save();
  rr(ctx, 40, 50, 178, 168, 3);
  ctx.clip();
  ctx.fillStyle = linGrad(ctx, 0, 50, 0, 218, [
    [0, '#b9e1ee'],
    [0.65, '#d7edf0'],
    [1, '#eef6e8'],
  ]);
  ctx.fillRect(40, 50, 178, 168);
  cloud(ctx, 92, 126, 20, '#ffffff', 0.82);
  cloud(ctx, 206, 78, 15, '#ffffff', 0.55);
  if (A) {
    // warm sun with long rays
    ctx.save();
    ctx.strokeStyle = 'rgba(255,213,110,0.75)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      line(ctx, 166 + Math.cos(angle) * 24, 104 + Math.sin(angle) * 24, 166 + Math.cos(angle) * 33, 104 + Math.sin(angle) * 33, 2.2, 'rgba(255,205,96,0.8)');
    }
    ctx.restore();
    fillCircle(ctx, 166, 104, 20, radGrad(ctx, 160, 97, 2, 22, [
      [0, '#fff3bd'],
      [0.6, '#ffd45e'],
      [1, '#f6b93c'],
    ]));
    fillCircle(ctx, 159, 99, 3.2, 'rgba(255,255,255,0.8)');
  } else {
    // crescent moon and little stars
    fillCircle(ctx, 166, 104, 20, '#f3efd2');
    ctx.fillStyle = linGrad(ctx, 0, 50, 0, 218, [
      [0, '#b9e1ee'],
      [0.65, '#d7edf0'],
      [1, '#eef6e8'],
    ]);
    circle(ctx, 176, 98, 18);
    ctx.fill();
    star(ctx, 142, 74, 4.5, '#fff6cc');
    star(ctx, 194, 146, 3.6, '#fff6cc');
    star(ctx, 120, 150, 3, '#fff6cc');
  }
  // mullions
  line(ctx, 129, 50, 129, 218, 6, '#f7ecd4');
  line(ctx, 40, 134, 218, 134, 6, '#f7ecd4');
  line(ctx, 129, 50, 129, 218, 1.4, 'rgba(120,80,40,0.35)');
  ctx.restore();
  fillRR(ctx, 20, 218, 218, 12, 4, '#9c6b43');
  fillRR(ctx, 20, 218, 218, 4, 2, '#c79865');

  // curtains
  fillRR(ctx, 14, 26, 226, 7, 3, '#5a3a22');
  fillCircle(ctx, 14, 29, 5, '#5a3a22');
  fillCircle(ctx, 240, 29, 5, '#5a3a22');
  ctx.fillStyle = '#a63c3a';
  ctx.beginPath();
  ctx.moveTo(18, 30);
  ctx.lineTo(58, 30);
  ctx.quadraticCurveTo(50, 130, 44, 240);
  ctx.lineTo(20, 240);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(196, 30);
  ctx.lineTo(236, 30);
  ctx.lineTo(234, 240);
  ctx.lineTo(210, 240);
  ctx.quadraticCurveTo(204, 130, 196, 30);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    line(ctx, 28 + i * 9, 40, 30 + i * 7, 234, 2, 'rgba(80,20,22,0.28)');
    line(ctx, 204 + i * 8, 40, 212 + i * 6, 234, 2, 'rgba(80,20,22,0.28)');
  }
  fillRR(ctx, 18, 150, 38, 8, 3, '#d9a44a');
  fillRR(ctx, 200, 150, 38, 8, 3, '#d9a44a');

  // ---- bookshelf ----
  softShadow(ctx, 498, 318, 110, 18, 0.2);
  fillRR(ctx, 422, 34, 150, 272, 7, '#7a4b2a');
  fillRR(ctx, 430, 42, 134, 256, 4, '#5b381d');
  // vase on top
  fillRR(ctx, 522, 16, 20, 20, 6, '#3f7b74');
  fillRR(ctx, 526, 12, 12, 6, 3, '#3f7b74');
  drawLeafyStem(ctx, 531, 14, -14, 24, '#4c8a52', -18);
  drawLeafyStem(ctx, 533, 14, 8, 28, '#5d9c5b', 12);

  const rows = [44, 107, 170, 233];
  const shelfColors = [
    ['#c65b4e', '#e0a33c', '#3f7b74', '#7d5a8c', '#d97b4a', '#4f6f92', '#b8555f', '#8aa850', '#c65b4e', '#e0a33c'],
    ['#4f6f92', '#d97b4a', '#8aa850', '#b8555f', '#e0a33c', '#3f7b74', '#c65b4e', '#7d5a8c', '#8aa850', '#d97b4a'],
    ['#7d5a8c', '#c65b4e', '#4f6f92', '#8aa850', '#e0a33c', '#b8555f', '#3f7b74', '#d97b4a', '#c65b4e', '#4f6f92'],
    ['#e0a33c', '#8aa850', '#c65b4e', '#7d5a8c', '#d97b4a', '#4f6f92', '#b8555f', '#3f7b74', '#e0a33c', '#c65b4e'],
  ];
  const heights = [
    [48, 42, 50, 38, 46, 44, 40, 52, 43, 47],
    [44, 50, 39, 48, 42, 51, 45, 40, 47, 43],
    [50, 41, 47, 44, 39, 49, 46, 42, 51, 45],
    [43, 48, 40, 51, 45, 42, 49, 44, 46, 50],
  ];
  for (let row = 0; row < 4; row += 1) {
    let x = 436;
    for (let i = 0; i < 10; i += 1) {
      const bw = 10 + ((i * 7 + row * 3) % 5);
      const bh = heights[row][i];
      const shelfY = rows[row];
      drawBook(ctx, x, shelfY + 56 - bh, bw, bh, shelfColors[row][i], 0);
      x += bw + 1;
    }
    // one leaning book at the end
    drawBook(ctx, x + 1, rows[row] + 22, 11, 34, shelfColors[row][0], 0.2);
    ctx.fillStyle = '#84532e';
    ctx.fillRect(430, rows[row] + 56, 134, 7);
    ctx.fillStyle = 'rgba(255,226,180,0.35)';
    ctx.fillRect(430, rows[row] + 56, 134, 2);
  }
  // the one book whose colour changes
  fillRR(ctx, 494, 118, 16, 45, 2, A ? '#3f8f86' : '#d76a8d');
  ctx.fillStyle = 'rgba(255,252,238,0.85)';
  ctx.fillRect(496, 130, 12, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(494, 121, 2, 39);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(506, 119, 2, 42);

  // ---- wall clock ----
  softShadow(ctx, 322, 132, 46, 10, 0.16);
  fillCircle(ctx, 322, 88, 42, '#7a4b2a');
  fillCircle(ctx, 322, 88, 36, '#f8ecd0');
  fillCircle(ctx, 322, 88, 33, '#fff8e6');
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 24 : 27;
    line(
      ctx,
      322 + Math.cos(angle) * r0,
      88 + Math.sin(angle) * r0,
      322 + Math.cos(angle) * 30,
      88 + Math.sin(angle) * 30,
      i % 3 === 0 ? 3 : 1.6,
      '#6a4728',
    );
  }
  const hand = (angle, length, width, color) => {
    line(ctx, 322, 88, 322 + Math.cos(angle) * length, 88 + Math.sin(angle) * length, width, color);
  };
  if (A) {
    hand(Math.PI / 2, 20, 5, '#3c2a18');
    hand(-Math.PI / 2, 28, 3.5, '#3c2a18');
  } else {
    hand(2.34, 20, 5, '#3c2a18');
    hand(1.05, 27, 3.5, '#3c2a18');
  }
  fillCircle(ctx, 322, 88, 4, '#c98d25');
  fillCircle(ctx, 322, 88, 1.8, '#3c2a18');

  // ---- little framed landscape ----
  fillRR(ctx, 350, 150, 66, 56, 4, '#c99443');
  fillRR(ctx, 354, 154, 58, 48, 2, '#f7efd7');
  ctx.save();
  rr(ctx, 357, 157, 52, 42, 1);
  ctx.clip();
  ctx.fillStyle = linGrad(ctx, 0, 157, 0, 199, [
    [0, '#cfe6e4'],
    [1, '#eef3d8'],
  ]);
  ctx.fillRect(357, 157, 52, 42);
  fillCircle(ctx, 394, 168, 7, '#f2c14e');
  fillEllipse(ctx, 378, 198, 27, 14, '#7aa25a');
  fillEllipse(ctx, 404, 200, 21, 10, '#5d8a4a');
  ctx.restore();

  // ---- pendant light ----
  line(ctx, 250, 0, 250, 116, 2.4, '#4c3520');
  fillRR(ctx, 243, 0, 14, 6, 2, '#4c3520');
  poly(ctx, [[222, 116], [278, 116], [292, 152], [208, 152]], '#d9a44a');
  poly(ctx, [[225, 118], [275, 118], [286, 148], [214, 148]], '#f0bf62');
  line(ctx, 250, 152, 250, 160, 2, '#7a5a2a');
  fillCircle(ctx, 250, 163, 7, '#fff0b0');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  fillCircle(ctx, 250, 160, 26, radGrad(ctx, 250, 160, 2, 26, [
    [0, 'rgba(255,220,130,0.5)'],
    [1, 'rgba(255,220,130,0)'],
  ]));
  ctx.restore();

  // ---- radiator ----
  softShadow(ctx, 126, 312, 84, 10, 0.16);
  fillRR(ctx, 50, 250, 152, 58, 8, '#ead7b2');
  fillRR(ctx, 50, 250, 152, 58, 8, linGrad(ctx, 0, 250, 0, 308, [
    [0, '#f2e0bd'],
    [1, '#d8c19a'],
  ]));
  for (let i = 0; i < 12; i += 1) {
    line(ctx, 58 + i * 12, 258, 58 + i * 12, 300, 2.4, 'rgba(150,118,78,0.35)');
  }
  fillRR(ctx, 46, 246, 160, 8, 4, '#c9a878');
  line(ctx, 202, 278, 216, 278, 3, '#b28b5c');
  fillCircle(ctx, 218, 278, 4.5, '#c9a878');
  ctx.fillStyle = '#b28b5c';
  ctx.fillRect(60, 306, 6, 8);
  ctx.fillRect(186, 306, 6, 8);

  // ---- floor lamp ----
  const lampOn = A;
  softShadow(ctx, 242, 458, 40, 8, 0.24);
  fillEllipse(ctx, 242, 456, 26, 8, '#5a3a22');
  line(ctx, 242, 456, 242, 300, 5, '#8a6a44');
  line(ctx, 240, 450, 240, 300, 1.4, 'rgba(255,240,210,0.4)');
  if (lampOn) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    fillCircle(ctx, 242, 280, 120, radGrad(ctx, 242, 278, 20, 120, [
      [0, 'rgba(255,214,120,0.34)'],
      [0.5, 'rgba(255,206,110,0.14)'],
      [1, 'rgba(255,206,110,0)'],
    ]));
    ctx.restore();
  }
  poly(ctx, [[210, 256], [274, 256], [286, 302], [198, 302]], lampOn ? '#e8b04c' : '#a98f6c');
  poly(ctx, [[213, 258], [271, 258], [279, 296], [205, 296]], lampOn ? '#ffd67a' : '#bda884');
  for (let i = 0; i < 4; i += 1) {
    line(ctx, 219 + i * 14, 258, 211 + i * 14, 298, 1.4, lampOn ? 'rgba(160,100,20,0.28)' : 'rgba(80,60,30,0.25)');
  }
  fillRR(ctx, 214, 298, 56, 6, 3, lampOn ? '#c98d25' : '#8a7354');
  if (lampOn) {
    fillCircle(ctx, 242, 304, 5, '#ffe9a8');
  }

  // ---- armchair ----
  softShadow(ctx, 112, 480, 94, 16, 0.24);
  fillRR(ctx, 34, 338, 154, 104, 34, '#a9553a');
  fillRR(ctx, 44, 348, 134, 86, 28, '#bb6345');
  fillRR(ctx, 52, 360, 118, 64, 22, '#c97352');
  // wings / arms
  fillRR(ctx, 24, 404, 44, 62, 20, '#9c4c34');
  fillRR(ctx, 154, 404, 44, 62, 20, '#9c4c34');
  fillRR(ctx, 22, 396, 44, 18, 9, '#b45a3e');
  fillRR(ctx, 156, 396, 44, 18, 9, '#b45a3e');
  // seat cushion
  fillRR(ctx, 58, 428, 112, 36, 14, '#d98a63');
  line(ctx, 62, 446, 166, 446, 2, 'rgba(120,50,30,0.3)');
  // back pillow
  fillRR(ctx, 70, 370, 76, 44, 16, '#e3b060');
  line(ctx, 74, 388, 142, 388, 1.6, 'rgba(150,100,30,0.3)');
  // throw blanket over the arm
  poly(ctx, [[152, 404], [196, 408], [198, 456], [170, 452], [162, 430]], '#3f7b74');
  line(ctx, 166, 412, 192, 450, 1.6, 'rgba(255,255,255,0.25)');
  // legs
  fillRR(ctx, 44, 462, 10, 18, 3, '#5a3a22');
  fillRR(ctx, 168, 462, 10, 18, 3, '#5a3a22');

  // ---- rug ----
  fillEllipse(ctx, 296, 550, 182, 48, '#a8543d');
  fillEllipse(ctx, 296, 548, 166, 40, '#e6c696');
  fillEllipse(ctx, 296, 548, 124, 29, '#3f7b74');
  fillEllipse(ctx, 296, 548, 100, 22, '#d9a86a');
  for (let i = 0; i < 18; i += 1) {
    const x = 130 + i * 19;
    line(ctx, x, 586, x + 4, 596, 1.4, '#c98d54');
  }

  // ---- ginger cat ----
  const catX = 282;
  const catY = 508;
  // tail first, behind the body
  ctx.save();
  ctx.strokeStyle = '#cf8242';
  ctx.lineCap = 'round';
  if (A) {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(catX + 24, catY + 30);
    ctx.quadraticCurveTo(catX + 52, catY + 22, catX + 52, catY - 16);
    ctx.quadraticCurveTo(catX + 52, catY - 30, catX + 40, catY - 34);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      line(ctx, catX + 40 + i * 2, catY + 12 - i * 12, catX + 56, catY + 10 - i * 12, 3, '#b96f33');
    }
  } else {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(catX + 22, catY + 30);
    ctx.quadraticCurveTo(catX - 14, catY + 44, catX - 34, catY + 36);
    ctx.stroke();
    ctx.lineWidth = 3;
    line(ctx, catX - 10, catY + 38, catX - 8, catY + 48, 3, '#b96f33');
    line(ctx, catX - 22, catY + 37, catX - 20, catY + 47, 3, '#b96f33');
  }
  ctx.restore();
  // body
  fillEllipse(ctx, catX, catY + 22, 33, 34, '#e0954f');
  fillEllipse(ctx, catX - 10, catY + 24, 18, 26, '#eaa765');
  // stripe bands
  ctx.save();
  ellipse(ctx, catX, catY + 22, 33, 34);
  ctx.clip();
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = '#c4763b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(catX - 34, catY + 6 + i * 11);
    ctx.quadraticCurveTo(catX, catY + 2 + i * 11, catX + 34, catY + 8 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  if (A) {
    fillEllipse(ctx, catX + 12, catY + 20, 10, 8, '#f8e3bd', -0.4);
  }
  // head
  fillCircle(ctx, catX - 2, catY - 16, 25, '#e8a05c');
  fillCircle(ctx, catX - 10, catY - 10, 13, '#f4cf9c');
  // ears
  poly(ctx, [[catX - 25, catY - 30], [catX - 20, catY - 50], [catX - 6, catY - 36]], '#e8a05c');
  poly(ctx, [[catX + 12, catY - 34], [catX + 22, catY - 52], [catX + 26, catY - 28]], '#e8a05c');
  poly(ctx, [[catX - 21, catY - 34], [catX - 19, catY - 45], [catX - 11, catY - 37]], '#d17e52');
  poly(ctx, [[catX + 15, catY - 35], [catX + 21, catY - 46], [catX + 22, catY - 33]], '#d17e52');
  // face
  fillEllipse(ctx, catX - 8, catY - 10, 10, 7, '#f8e3bd');
  fillCircle(ctx, catX - 12, catY - 18, 3, '#3c4a2a');
  fillCircle(ctx, catX + 6, catY - 18, 3, '#3c4a2a');
  fillCircle(ctx, catX - 11.4, catY - 19, 1, '#ffffff');
  fillCircle(ctx, catX + 6.6, catY - 19, 1, '#ffffff');
  poly(ctx, [[catX - 6, catY - 9], [catX - 3, catY - 5], [catX - 9, catY - 5]], '#c96a5a');
  line(ctx, catX - 9, catY - 4, catX - 26, catY - 9, 1, 'rgba(250,240,215,0.9)');
  line(ctx, catX - 9, catY - 1, catX - 26, catY + 3, 1, 'rgba(250,240,215,0.9)');
  line(ctx, catX - 1, catY - 4, catX + 16, catY - 9, 1, 'rgba(250,240,215,0.9)');
  line(ctx, catX - 1, catY - 1, catX + 16, catY + 3, 1, 'rgba(250,240,215,0.9)');
  // front paws
  fillEllipse(ctx, catX - 12, catY + 50, 11, 6, '#f4cf9c');
  fillEllipse(ctx, catX + 10, catY + 50, 11, 6, '#f4cf9c');

  // ---- table, teapot / mug ----
  softShadow(ctx, 432, 486, 82, 12, 0.22);
  fillEllipse(ctx, 432, 414, 82, 18, '#a9713f');
  fillEllipse(ctx, 432, 410, 82, 18, '#c98d54');
  fillRR(ctx, 360, 414, 144, 12, 5, '#9a6536');
  fillRR(ctx, 370, 426, 10, 52, 4, '#8a5a36');
  fillRR(ctx, 484, 426, 10, 52, 4, '#8a5a36');
  fillRR(ctx, 362, 470, 10, 8, 3, '#7a4b2a');
  fillRR(ctx, 492, 470, 10, 8, 3, '#7a4b2a');
  // plate with biscuits
  fillEllipse(ctx, 476, 400, 24, 8, '#f2e3c4');
  fillEllipse(ctx, 476, 398, 21, 7, '#fff8e8');
  fillCircle(ctx, 470, 396, 6, '#d9a86a');
  fillCircle(ctx, 482, 398, 6, '#c98d54');
  if (A) {
    // round teapot
    fillCircle(ctx, 402, 388, 22, '#3f7b74');
    fillCircle(ctx, 396, 382, 14, '#4f978d');
    fillRR(ctx, 384, 406, 36, 6, 3, '#2f625c');
    // spout
    ctx.beginPath();
    ctx.moveTo(422, 384);
    ctx.quadraticCurveTo(438, 382, 440, 368);
    ctx.lineTo(432, 366);
    ctx.quadraticCurveTo(430, 376, 418, 376);
    ctx.closePath();
    ctx.fillStyle = '#3f7b74';
    ctx.fill();
    // handle
    ctx.beginPath();
    ctx.arc(378, 388, 15, Math.PI * 0.55, Math.PI * 1.45);
    ctx.strokeStyle = '#3f7b74';
    ctx.lineWidth = 5;
    ctx.stroke();
    // lid
    fillEllipse(ctx, 402, 368, 14, 5, '#2f625c');
    fillCircle(ctx, 402, 362, 4, '#d9a44a');
    fillEllipse(ctx, 396, 380, 7, 4, 'rgba(255,255,255,0.28)');
  } else {
    // striped mug
    fillRR(ctx, 386, 372, 36, 38, 6, '#c96a88');
    fillRR(ctx, 386, 372, 36, 9, 5, '#e394ac');
    fillRR(ctx, 388, 382, 32, 8, 2, '#f7e1c0');
    ctx.beginPath();
    ctx.arc(425, 390, 12, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = '#c96a88';
    ctx.lineWidth = 5;
    ctx.stroke();
    fillEllipse(ctx, 404, 372, 17, 5, '#a84564');
    fillEllipse(ctx, 404, 371, 14, 3.5, '#5a3a22');
  }
  drawSteam(ctx, A ? 400 : 404, A ? 352 : 344, A ? 1 : 0.9, A ? 1.2 : 2.3);

  // ---- potted plant ----
  softShadow(ctx, 542, 556, 42, 10, 0.2);
  ctx.beginPath();
  ctx.moveTo(514, 500);
  ctx.lineTo(568, 500);
  ctx.lineTo(562, 552);
  ctx.lineTo(520, 552);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, 514, 0, 568, 0, [
    [0, '#c46a45'],
    [1, '#9e4d32'],
  ]);
  ctx.fill();
  fillRR(ctx, 509, 492, 64, 14, 5, '#d07a52');
  fillRR(ctx, 513, 494, 56, 5, 3, '#e09368');
  fillEllipse(ctx, 541, 500, 24, 5, '#6b4426');
  for (let i = 0; i < 7; i += 1) {
    const angle = -1.9 + i * 0.36;
    const length = 34 + (i % 3) * 8;
    leaf(ctx, 541, 502, length, angle, i % 2 === 0 ? '#4c8a52' : '#3f7b47', 'rgba(255,255,255,0.16)');
  }
  drawLeafyStem(ctx, 541, 500, -12, 54, '#4c8a52', -18);
  drawLeafyStem(ctx, 541, 500, 12, 62, '#3f7b47', 16);
  drawLeafyStem(ctx, 541, 500, 0, 78, '#5d9c5b', 0);
  if (A) {
    // one big open flower
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      fillEllipse(
        ctx,
        540 + Math.cos(angle) * 12,
        422 + Math.sin(angle) * 12,
        10,
        6,
        i % 2 === 0 ? '#e0725a' : '#e88a6b',
        angle,
      );
    }
    fillCircle(ctx, 540, 422, 8, '#f2c04e');
    fillCircle(ctx, 540, 422, 3.5, '#c98d25');
  }
  // a second, smaller blossom that never changes
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    fillEllipse(ctx, 562 + Math.cos(angle) * 7, 448 + Math.sin(angle) * 7, 6, 4, '#e9b5c6', angle);
  }
  fillCircle(ctx, 562, 448, 5, '#f2c04e');

  // ---- small props: yarn and a book stack ----
  fillCircle(ctx, 182, 562, 15, '#d98a63');
  circle(ctx, 182, 562, 10);
  ctx.strokeStyle = 'rgba(120,50,30,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  line(ctx, 172, 570, 194, 556, 1.6, '#d98a63');
  fillRR(ctx, 196, 500, 44, 8, 2, '#4f6f92');
  fillRR(ctx, 200, 492, 40, 8, 2, '#c65b4e');
  fillRR(ctx, 198, 484, 38, 8, 2, '#e0a33c');
}

// ---------------------------------------------------------------- 2. The Garden Gate ----

function sunflower(ctx, x, y, size, petalColor, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#4c8a52';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-4, 40, 2, 82);
  ctx.stroke();
  leaf(ctx, 1, 34, 24, 2.5, '#4c8a52', 'rgba(255,255,255,0.2)');
  leaf(ctx, 1, 54, 22, 0.7, '#3f7b47', 'rgba(255,255,255,0.2)');
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    fillEllipse(ctx, Math.cos(angle) * size * 0.66, Math.sin(angle) * size * 0.66, size * 0.46, size * 0.2, petalColor, angle);
  }
  fillCircle(ctx, 0, 0, size * 0.52, '#8a5a2a');
  fillCircle(ctx, 0, 0, size * 0.44, '#6b4426');
  ctx.fillStyle = 'rgba(255,230,160,0.35)';
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * size * 0.24, Math.sin(angle) * size * 0.24, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function apple(ctx, x, y, r, color) {
  fillCircle(ctx, x, y, r, color);
  fillCircle(ctx, x - r * 0.3, y - r * 0.28, r * 0.32, 'rgba(255,255,255,0.35)');
  line(ctx, x, y - r, x + 2, y - r - 5, 2, '#5a3a22');
  leaf(ctx, x + 2, y - r - 4, 8, -0.5, '#4c8a52', null);
}

function paintGarden(ctx, variant) {
  const A = variant === 0;
  // sky
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, 340, [
    [0, '#d7edf4'],
    [0.6, '#eef4e2'],
    [1, '#f8f0d4'],
  ]);
  ctx.fillRect(0, 0, W, 340);
  // sun
  ctx.save();
  ctx.strokeStyle = 'rgba(247,200,92,0.65)';
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    line(ctx, 62 + Math.cos(angle) * 40, 62 + Math.sin(angle) * 40, 62 + Math.cos(angle) * 54, 62 + Math.sin(angle) * 54, 2.6, 'rgba(247,200,92,0.65)');
  }
  ctx.restore();
  fillCircle(ctx, 62, 62, 34, radGrad(ctx, 56, 55, 4, 36, [
    [0, '#fff4c2'],
    [0.6, '#ffd764'],
    [1, '#f4bb45'],
  ]));
  // clouds
  cloud(ctx, 190, 66, 30, '#ffffff', 0.9);
  cloud(ctx, 430, 40, 20, '#ffffff', 0.55);
  if (!A) cloud(ctx, 342, 102, 21, '#ffffff', 0.95);

  // distant hills
  ctx.fillStyle = '#b9cf8e';
  ctx.beginPath();
  ctx.moveTo(0, 305);
  ctx.quadraticCurveTo(120, 250, 250, 298);
  ctx.quadraticCurveTo(340, 328, 430, 286);
  ctx.quadraticCurveTo(520, 250, 592, 292);
  ctx.lineTo(592, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a3bd7a';
  ctx.beginPath();
  ctx.moveTo(0, 324);
  ctx.quadraticCurveTo(160, 292, 320, 326);
  ctx.quadraticCurveTo(450, 352, 592, 318);
  ctx.lineTo(592, 380);
  ctx.lineTo(0, 380);
  ctx.closePath();
  ctx.fill();

  // grass
  ctx.fillStyle = linGrad(ctx, 0, 300, 0, H, [
    [0, '#8fb061'],
    [0.5, '#7da354'],
    [1, '#638843'],
  ]);
  ctx.fillRect(0, 300, W, H - 300);
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 89) % W;
    const y = 340 + ((i * 53) % 250);
    line(ctx, x, y, x - 3, y - 8, 1.5, 'rgba(70,100,42,0.35)');
    line(ctx, x + 2, y, x + 5, y - 7, 1.5, 'rgba(70,100,42,0.3)');
  }

  // ---- cottage ----
  softShadow(ctx, 104, 370, 110, 16, 0.18);
  ctx.fillStyle = '#f2ddb5';
  ctx.fillRect(0, 132, 208, 234);
  ctx.fillStyle = 'rgba(160,120,70,0.16)';
  for (let y = 150; y < 360; y += 24) ctx.fillRect(0, y, 208, 2);
  // timber frame
  ctx.fillStyle = '#7a4b2a';
  ctx.fillRect(0, 128, 208, 10);
  ctx.fillRect(0, 350, 208, 14);
  ctx.fillRect(0, 128, 10, 236);
  ctx.fillRect(198, 128, 10, 236);
  line(ctx, 10, 200, 198, 200, 4, '#8a5a36');
  // stone base
  ctx.fillStyle = '#bfae90';
  ctx.fillRect(0, 352, 208, 12);
  for (let i = 0; i < 8; i += 1) ctx.fillRect(i * 27, 352, 18, 12);
  // chimney, tucked behind the roof line
  fillRR(ctx, 150, 44, 30, 76, 2, '#b5715a');
  for (let i = 0; i < 5; i += 1) line(ctx, 152, 54 + i * 13, 178, 54 + i * 13, 1.6, 'rgba(90,45,30,0.28)');
  fillRR(ctx, 145, 40, 40, 9, 3, '#8a5a36');
  // roof
  poly(ctx, [[-18, 138], [102, 54], [224, 138]], '#a95a40');
  poly(ctx, [[-10, 134], [102, 60], [214, 134]], '#bd6b4e');
  for (let i = 0; i < 5; i += 1) {
    line(ctx, 18 + i * 6, 126 + i * 10, 186 - i * 6, 126 + i * 10, 2, 'rgba(100,40,25,0.25)');
  }
  line(ctx, -6, 136, 102, 62, 3, 'rgba(255,230,200,0.3)');
  // door
  fillRR(ctx, 50, 248, 70, 110, 4, '#7a4b2a');
  fillRR(ctx, 56, 254, 58, 104, 3, '#9a6536');
  ctx.fillStyle = 'rgba(255,230,190,0.18)';
  ctx.fillRect(60, 260, 22, 44);
  ctx.fillRect(60, 310, 22, 40);
  ctx.fillRect(90, 260, 20, 44);
  ctx.fillRect(90, 310, 20, 40);
  fillCircle(ctx, 112, 306, 4, '#e0b45c');
  fillEllipse(ctx, 85, 362, 38, 9, '#bfae90');
  // window with shutters and flower box
  fillRR(ctx, 136, 194, 64, 62, 4, '#f6ead0');
  fillRR(ctx, 142, 200, 52, 50, 2, '#bfe0e6');
  line(ctx, 168, 200, 168, 250, 3, '#f6ead0');
  line(ctx, 142, 225, 194, 225, 3, '#f6ead0');
  fillRR(ctx, 128, 192, 10, 66, 3, '#3f7b74');
  fillRR(ctx, 198, 192, 10, 66, 3, '#3f7b74');
  fillRR(ctx, 140, 254, 54, 12, 3, '#8a5a36');
  fillRR(ctx, 143, 256, 48, 5, 2, '#5b381d');
  for (let i = 0; i < 5; i += 1) {
    fillCircle(ctx, 148 + i * 10, 252 - (i % 2) * 3, 4, i % 2 === 0 ? '#e0725a' : '#f2c04e');
    line(ctx, 148 + i * 10, 254, 148 + i * 10, 248 - (i % 2) * 3, 1.4, '#4c8a52');
  }
  // climbing rose on the wall
  for (let i = 0; i < 7; i += 1) {
    leaf(ctx, 14 + (i % 3) * 5, 330 - i * 22, 16, i % 2 === 0 ? 2.2 : 0.8, '#4c8a52', null);
    if (i % 2 === 0) fillCircle(ctx, 20 + (i % 3) * 5, 326 - i * 22, 4, '#e0725a');
  }

  // ---- tree with apples ----
  softShadow(ctx, 528, 596, 70, 12, 0.2);
  ctx.fillStyle = '#7a4b2a';
  ctx.beginPath();
  ctx.moveTo(512, 600);
  ctx.quadraticCurveTo(528, 420, 522, 300);
  ctx.lineTo(552, 290);
  ctx.quadraticCurveTo(556, 430, 566, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.16)';
  ctx.fillRect(530, 330, 6, 250);
  line(ctx, 538, 360, 500, 300, 5, '#7a4b2a');
  line(ctx, 540, 320, 575, 270, 5, '#7a4b2a');
  const canopy = [
    [462, 126, 66],
    [532, 84, 70],
    [588, 128, 58],
    [494, 188, 56],
    [570, 192, 62],
    [426, 176, 46],
    [548, 232, 48],
  ];
  for (const [x, y, r] of canopy) fillCircle(ctx, x, y, r, '#4f8a4a');
  for (const [x, y, r] of canopy) fillCircle(ctx, x - r * 0.18, y - r * 0.26, r * 0.66, '#63a05a');
  for (let i = 0; i < 60; i += 1) {
    const x = 410 + ((i * 47) % 180);
    const y = 50 + ((i * 71) % 200);
    if (Math.hypot(x - 520, y - 140) < 130) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(36,92,48,0.35)' : 'rgba(150,200,120,0.28)';
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // apples: four static, one whose colour flips
  apple(ctx, 438, 172, 10, '#d8433f');
  apple(ctx, 486, 118, 11, '#d8433f');
  apple(ctx, 534, 178, 10, '#d8433f');
  apple(ctx, 574, 126, 11, '#d8433f');
  apple(ctx, 452, 232, 11, A ? '#d8433f' : '#a6c94a');

  // ---- fence and gate ----
  const picket = (x) => {
    ctx.fillStyle = '#e9d8b4';
    ctx.beginPath();
    ctx.moveTo(x, 312);
    ctx.lineTo(x + 9, 302);
    ctx.lineTo(x + 18, 312);
    ctx.lineTo(x + 18, 378);
    ctx.lineTo(x, 378);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(140,100,60,0.22)';
    ctx.fillRect(x + 13, 314, 3, 62);
  };
  for (let x = 216; x < 584; x += 22) {
    if (x > 386 && x < 464) continue;
    picket(x);
  }
  fillRR(ctx, 210, 326, 376, 9, 3, '#d9c49c');
  fillRR(ctx, 210, 356, 376, 9, 3, '#d9c49c');
  // fence posts
  fillRR(ctx, 204, 300, 12, 84, 3, '#b89a6c');
  fillRR(ctx, 578, 300, 12, 84, 3, '#b89a6c');
  fillRR(ctx, 384, 296, 14, 92, 4, '#a8875c');
  fillRR(ctx, 456, 296, 14, 92, 4, '#a8875c');
  // gate, hinged at x = 391
  ctx.save();
  ctx.translate(391, 342);
  if (!A) ctx.rotate(0);
  else ctx.rotate(-0.62);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = '#e9d8b4';
    ctx.beginPath();
    ctx.moveTo(i * 16, -38);
    ctx.lineTo(i * 16 + 7, -46);
    ctx.lineTo(i * 16 + 14, -38);
    ctx.lineTo(i * 16 + 14, 38);
    ctx.lineTo(i * 16, 38);
    ctx.closePath();
    ctx.fill();
  }
  fillRR(ctx, 0, -24, 62, 8, 2, '#c9b288');
  fillRR(ctx, 0, 18, 62, 8, 2, '#c9b288');
  line(ctx, 2, -36, 60, 34, 5, '#c9b288');
  fillCircle(ctx, 4, 0, 4, '#7a4b2a');
  ctx.restore();
  // latch
  fillRR(ctx, 452, 336, 10, 6, 2, '#8a6a44');

  // ---- stone path ----
  ctx.fillStyle = linGrad(ctx, 0, 370, 0, H, [
    [0, '#d9bb85'],
    [1, '#c8a56c'],
  ]);
  ctx.beginPath();
  ctx.moveTo(394, 380);
  ctx.lineTo(456, 380);
  ctx.lineTo(540, 608);
  ctx.lineTo(276, 608);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 16; i += 1) {
    const t = i / 15;
    const y = 392 + t * 200;
    const half = 30 + t * 82;
    const x = 425 + Math.sin(i * 2.1) * 26 * (1 - t * 0.5);
    fillEllipse(ctx, x, y, 12 + (i % 3) * 5, 6 + (i % 2) * 2, i % 2 === 0 ? '#e6d3aa' : '#cdb488');
  }

  // ---- sunflowers ----
  sunflower(ctx, 300, 470, 24, '#f0b93a', 0.1);
  sunflower(ctx, 196, 496, 20, '#f0b93a', -0.12);
  sunflower(ctx, 252, 446, 26, A ? '#f2b32e' : '#d76b8a', 0.05);

  // ---- watering can ----
  softShadow(ctx, 96, 548, 34, 8, 0.2);
  const canColor = A ? '#3d8f86' : '#d9a13b';
  const canDark = A ? '#2c6f68' : '#b2812c';
  ctx.fillStyle = canColor;
  ctx.beginPath();
  ctx.moveTo(66, 496);
  ctx.lineTo(126, 496);
  ctx.quadraticCurveTo(130, 534, 118, 548);
  ctx.lineTo(74, 548);
  ctx.quadraticCurveTo(62, 534, 66, 496);
  ctx.closePath();
  ctx.fill();
  fillRR(ctx, 60, 490, 72, 10, 4, canDark);
  // spout
  ctx.beginPath();
  ctx.moveTo(66, 508);
  ctx.lineTo(30, 484);
  ctx.lineTo(34, 476);
  ctx.lineTo(76, 500);
  ctx.closePath();
  ctx.fillStyle = canColor;
  ctx.fill();
  fillCircle(ctx, 30, 482, 6, canDark);
  // rose
  fillCircle(ctx, 27, 480, 4, '#6a4a2a');
  // top handle
  ctx.beginPath();
  ctx.arc(96, 490, 20, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  // side handle
  ctx.beginPath();
  ctx.arc(128, 520, 12, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(74, 504, 6, 34);

  // ---- birdhouse and bird ----
  line(ctx, 258, 154, 258, 336, 5, '#8a5a36');
  fillRR(ctx, 248, 330, 20, 8, 3, '#6b4426');
  fillRR(ctx, 230, 100, 56, 54, 4, '#c98d54');
  fillRR(ctx, 230, 100, 56, 12, 3, '#e0a86a');
  poly(ctx, [[220, 104], [258, 78], [296, 104]], '#8a5a36');
  fillCircle(ctx, 258, 124, 9, '#4a2f18');
  fillCircle(ctx, 258, 126, 6, '#2c1a0c');
  fillRR(ctx, 264, 136, 4, 12, 2, '#6b4426');
  fillCircle(ctx, 258, 140, 3, '#6b4426');
  if (A) {
    // little bluebird on the roof
    fillEllipse(ctx, 258, 82, 12, 9, '#5a8fd0');
    fillCircle(ctx, 266, 74, 7, '#6ba1df');
    poly(ctx, [[272, 73], [281, 76], [272, 79]], '#e0a33c');
    fillCircle(ctx, 268, 72, 1.6, '#2a2018');
    poly(ctx, [[248, 84], [240, 78], [246, 90]], '#3f6fa8');
    ctx.fillStyle = '#f2c04e';
    ctx.beginPath();
    ctx.arc(258, 86, 6, 0.1, Math.PI - 0.1);
    ctx.fill();
  }

  // ---- butterfly ----
  const bw = A ? '#5b8fd6' : '#e0873c';
  const bwDark = A ? '#3f6fa8' : '#b8642a';
  ctx.save();
  ctx.translate(330, 416);
  fillEllipse(ctx, -11, -6, 13, 9, bw, -0.5);
  fillEllipse(ctx, 11, -6, 13, 9, bw, 0.5);
  fillEllipse(ctx, -9, 8, 10, 7, bwDark, 0.4);
  fillEllipse(ctx, 9, 8, 10, 7, bwDark, -0.4);
  fillCircle(ctx, -12, -6, 3.4, 'rgba(255,255,255,0.65)');
  fillCircle(ctx, 12, -6, 3.4, 'rgba(255,255,255,0.65)');
  fillEllipse(ctx, 0, 2, 3, 12, '#3a2a1e');
  line(ctx, -1, -9, -7, -17, 1.4, '#3a2a1e');
  line(ctx, 1, -9, 7, -17, 1.4, '#3a2a1e');
  fillCircle(ctx, -7, -18, 1.5, '#3a2a1e');
  fillCircle(ctx, 7, -18, 1.5, '#3a2a1e');
  ctx.restore();

  // ---- berry bush ----
  fillEllipse(ctx, 476, 536, 52, 34, '#3f7b47');
  fillCircle(ctx, 442, 526, 24, '#4c8a52');
  fillCircle(ctx, 486, 516, 26, '#4c8a52');
  fillCircle(ctx, 514, 538, 22, '#3f7b47');
  for (let i = 0; i < 12; i += 1) {
    const x = 434 + ((i * 37) % 82);
    const y = 514 + ((i * 23) % 40);
    fillCircle(ctx, x, y, 3.6, '#c94a4a');
    fillCircle(ctx, x - 1, y - 1, 1.2, 'rgba(255,255,255,0.5)');
  }

  // foreground grass tufts and daisies
  for (let i = 0; i < 22; i += 1) {
    const x = 18 + i * 27;
    const y = 586 + (i % 3) * 6;
    line(ctx, x, y, x - 7, y - 16, 2, '#4c8a52');
    line(ctx, x, y, x + 1, y - 20, 2, '#5d9c5b');
    line(ctx, x, y, x + 8, y - 14, 2, '#4c8a52');
  }
  for (let i = 0; i < 8; i += 1) {
    const x = 40 + i * 68;
    const y = 564 + (i % 2) * 18;
    for (let p = 0; p < 5; p += 1) {
      const angle = (p / 5) * Math.PI * 2;
      fillCircle(ctx, x + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 3.2, '#fff8ea');
    }
    fillCircle(ctx, x, y, 2.6, '#f2c04e');
  }
}

// ---------------------------------------------------------------- 3. The Little Harbor ----

function paintHarbor(ctx, variant) {
  const A = variant === 0;
  // sunset sky
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, 306, [
    [0, '#f6c8a2'],
    [0.45, '#fbd9ae'],
    [0.8, '#fde9c8'],
    [1, '#fdf3dc'],
  ]);
  ctx.fillRect(0, 0, W, 306);
  // setting sun
  fillCircle(ctx, 138, 182, 62, radGrad(ctx, 138, 182, 20, 62, [
    [0, 'rgba(255,236,166,0.7)'],
    [1, 'rgba(255,236,166,0)'],
  ]));
  fillCircle(ctx, 138, 182, 40, radGrad(ctx, 132, 172, 3, 42, [
    [0, '#fff1b8'],
    [0.55, '#ffd268'],
    [1, '#f6ac48'],
  ]));
  // long flat clouds
  fillEllipse(ctx, 250, 84, 62, 13, 'rgba(255,246,230,0.8)');
  fillEllipse(ctx, 320, 92, 40, 9, 'rgba(255,246,230,0.6)');
  fillEllipse(ctx, 470, 58, 54, 11, 'rgba(255,240,225,0.55)');
  fillEllipse(ctx, 540, 146, 46, 9, 'rgba(255,240,225,0.45)');
  fillEllipse(ctx, 92, 114, 34, 8, 'rgba(255,246,230,0.5)');

  // sea
  ctx.fillStyle = linGrad(ctx, 0, 300, 0, 560, [
    [0, '#4a97a0'],
    [0.5, '#3a8494'],
    [1, '#2c667c'],
  ]);
  ctx.fillRect(0, 300, W, 260);
  // far bank / island
  ctx.fillStyle = 'rgba(70,95,90,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 306);
  ctx.quadraticCurveTo(60, 286, 128, 304);
  ctx.quadraticCurveTo(200, 320, 250, 302);
  ctx.lineTo(250, 318);
  ctx.lineTo(0, 318);
  ctx.closePath();
  ctx.fill();

  // waves
  for (let i = 0; i < 12; i += 1) {
    const y = 322 + i * 20;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 26) {
      ctx.quadraticCurveTo(x + 6, y - 4, x + 13, y);
      ctx.quadraticCurveTo(x + 19, y + 4, x + 26, y);
    }
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,250,235,0.28)' : 'rgba(20,70,90,0.22)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // ---- lighthouse on its rock ----
  ctx.fillStyle = '#6b6252';
  ctx.beginPath();
  ctx.moveTo(452, 438);
  ctx.quadraticCurveTo(500, 402, 548, 424);
  ctx.quadraticCurveTo(586, 440, 592, 470);
  ctx.lineTo(592, 528);
  ctx.lineTo(466, 528);
  ctx.quadraticCurveTo(444, 480, 452, 438);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#83796a';
  ctx.beginPath();
  ctx.moveTo(470, 470);
  ctx.quadraticCurveTo(516, 446, 560, 462);
  ctx.lineTo(574, 492);
  ctx.quadraticCurveTo(520, 478, 474, 500);
  ctx.closePath();
  ctx.fill();
  // glow behind lantern
  fillCircle(ctx, 522, 116, 46, radGrad(ctx, 522, 116, 8, 46, [
    [0, 'rgba(255,226,140,0.38)'],
    [1, 'rgba(255,226,140,0)'],
  ]));
  // beams
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  poly(ctx, [[512, 112], [360, 72], [360, 150]], 'rgba(255,226,150,0.10)');
  poly(ctx, [[532, 112], [592, 78], [592, 152]], 'rgba(255,226,150,0.10)');
  ctx.restore();
  // tower
  poly(ctx, [[476, 424], [568, 424], [552, 142], [492, 142]], '#f6ead6');
  poly(ctx, [[476, 424], [500, 424], [496, 142], [492, 142]], '#e4d3b8');
  // stripes
  ctx.save();
  poly(ctx, [[476, 424], [568, 424], [552, 142], [492, 142]]);
  ctx.clip();
  ctx.fillStyle = '#c94f42';
  ctx.fillRect(470, 196, 110, 38);
  ctx.fillRect(470, 344, 110, 38);
  if (A) ctx.fillStyle = '#e0a33c';
  else ctx.fillStyle = '#3a8f88';
  ctx.fillRect(470, 266, 110, 40);
  fillRR(ctx, 478, 400, 88, 30, 3, '#c94f42');
  ctx.restore();
  // door and windows
  fillRR(ctx, 508, 384, 28, 44, 12, '#6b4426');
  fillRR(ctx, 514, 390, 16, 34, 8, '#4a2f18');
  fillCircle(ctx, 518, 282, 6, '#5a3a22');
  fillCircle(ctx, 506, 330, 5, '#5a3a22');
  // gallery
  fillRR(ctx, 484, 136, 76, 9, 4, '#6b6252');
  for (let i = 0; i < 8; i += 1) line(ctx, 488 + i * 10, 136, 488 + i * 10, 124, 2, '#5a5144');
  line(ctx, 484, 124, 560, 124, 2.4, '#5a5144');
  // lantern room
  fillRR(ctx, 500, 94, 44, 42, 4, '#5a5144');
  fillRR(ctx, 504, 98, 36, 34, 3, '#ffe9a8');
  line(ctx, 522, 98, 522, 132, 2, '#5a5144');
  fillCircle(ctx, 522, 116, 8, '#fff6cc');
  fillCircle(ctx, 522, 116, 4, '#ffd45e');
  // dome
  ctx.beginPath();
  ctx.arc(522, 94, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#c94f42';
  ctx.fill();
  fillRR(ctx, 496, 90, 52, 6, 3, '#a83e34');
  line(ctx, 522, 68, 522, 54, 2.4, '#5a5144');
  fillCircle(ctx, 522, 52, 4, '#e0a33c');

  // ---- sailboat A (emblem difference) ----
  const drawHull = (x, y, s, color, colorDark) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-48, -16);
    ctx.lineTo(48, -16);
    ctx.quadraticCurveTo(38, 18, 0, 20);
    ctx.quadraticCurveTo(-38, 18, -48, -16);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    fillRR(ctx, -50, -22, 100, 8, 3, colorDark);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-38, -4, 76, 3);
    ctx.restore();
  };
  softShadow(ctx, 168, 426, 60, 8, 0.22);
  drawHull(168, 406, 1, '#3f6f8f', '#2c536d');
  line(ctx, 168, 402, 168, 252, 4, '#6b4426');
  // main sail (left of mast) with optional emblem
  poly(ctx, [[164, 262], [164, 392], [106, 392]], '#fff6e2');
  poly(ctx, [[160, 272], [160, 384], [118, 384]], '#f4e6c8');
  // jib (right)
  poly(ctx, [[172, 268], [172, 392], [216, 392]], '#f7e9cf');
  poly(ctx, [[176, 280], [176, 384], [206, 384]], '#eeddbd');
  if (A) {
    // little gold emblem on the main sail
    fillCircle(ctx, 141, 348, 13, '#d9a44a');
    circle(ctx, 141, 348, 13);
    ctx.strokeStyle = '#fff6dc';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    star(ctx, 141, 348, 7, '#fff3cc');
  }
  // rigging
  line(ctx, 168, 252, 108, 392, 1, 'rgba(90,60,30,0.5)');
  line(ctx, 168, 252, 216, 392, 1, 'rgba(90,60,30,0.5)');
  // tiny pennant
  poly(ctx, [[168, 252], [168, 262], [188, 257]], '#c94f42');
  // boat B, smaller and plainer
  softShadow(ctx, 356, 452, 44, 7, 0.2);
  drawHull(356, 436, 0.78, '#b45a4a', '#8e4235');
  line(ctx, 356, 434, 356, 330, 3, '#6b4426');
  poly(ctx, [[353, 338], [353, 428], [312, 428]], '#fff4de');
  poly(ctx, [[359, 344], [359, 428], [394, 428]], '#f5e4c6');
  line(ctx, 356, 330, 312, 428, 1, 'rgba(90,60,30,0.4)');

  // ---- gulls ----
  const gull = (x, y, s) => {
    ctx.save();
    ctx.strokeStyle = '#4b4a46';
    ctx.lineWidth = 2.4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 12 * s, y);
    ctx.stroke();
    ctx.restore();
  };
  gull(206, 154, 1);
  gull(304, 158, 1.05);
  if (A) gull(254, 126, 0.95);

  // ---- flag mast on the dock ----
  line(ctx, 72, 300, 72, 548, 5, '#7a4b2a');
  fillCircle(ctx, 72, 298, 5, '#8a5a36');
  ctx.beginPath();
  ctx.moveTo(75, 306);
  ctx.quadraticCurveTo(100, 302, 124, 312);
  ctx.quadraticCurveTo(102, 320, 75, 330);
  ctx.closePath();
  ctx.fillStyle = A ? '#d6453d' : '#33518f';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(78, 310);
  ctx.quadraticCurveTo(98, 308, 108, 313);
  ctx.lineTo(78, 320);
  ctx.closePath();
  ctx.fill();

  // ---- buoy ----
  const buoyWaves = () => {
    ctx.strokeStyle = 'rgba(255,250,235,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(298, 496);
    ctx.quadraticCurveTo(310, 492, 322, 496);
    ctx.quadraticCurveTo(334, 500, 346, 496);
    ctx.stroke();
  };
  buoyWaves();
  fillCircle(ctx, 322, 478, 17, A ? '#e0e3d8' : '#f2d268');
  ctx.save();
  circle(ctx, 322, 478, 17);
  ctx.clip();
  ctx.fillStyle = A ? '#d6453d' : '#33518f';
  ctx.fillRect(304, 468, 36, 7);
  ctx.fillRect(304, 484, 36, 7);
  ctx.restore();
  line(ctx, 322, 460, 322, 452, 2.4, '#5a5144');
  fillCircle(ctx, 322, 450, 4.5, '#e0a33c');

  // ---- fish jumping (present only in the original) ----
  if (A) {
    ctx.save();
    ctx.translate(438, 474);
    ctx.rotate(-0.5);
    fillEllipse(ctx, 0, 0, 17, 9, '#7fb6c9');
    poly(ctx, [[14, 0], [28, -8], [28, 8]], '#6a9fb4');
    fillCircle(ctx, -9, -2, 2, '#26404a');
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 7, -1.2, 0.6);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 4; i += 1) {
      fillCircle(ctx, 414 + i * 9, 486 - (i % 2) * 6, 2.4, 'rgba(255,250,235,0.75)');
    }
  }
  // static ripple under the jump spot
  ctx.strokeStyle = 'rgba(255,250,235,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(438, 494, 18 + i * 12, 4 + i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ---- dock ----
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(0, 520, W, 88);
  ctx.fillStyle = linGrad(ctx, 0, 520, 0, H, [
    [0, '#a06b40'],
    [1, '#7a4b2a'],
  ]);
  ctx.fillRect(0, 520, W, 88);
  for (let i = 0; i < 8; i += 1) {
    const y = 526 + i * 11;
    line(ctx, 0, y, W, y, 1.4, 'rgba(60,35,18,0.28)');
  }
  // plank ends
  for (let i = 0; i < 9; i += 1) {
    const x = 20 + i * 68;
    line(ctx, x, 520, x + 10, 608, 1.6, 'rgba(60,35,18,0.25)');
  }
  // posts
  for (const x of [42, 210, 390, 556]) {
    fillRR(ctx, x, 486, 14, 64, 4, '#6b4426');
    fillRR(ctx, x, 486, 14, 8, 3, '#8a5a36');
    fillCircle(ctx, x + 7, 492, 3.4, '#4a2f18');
  }
  // rope coil
  circle(ctx, 300, 566, 13);
  ctx.strokeStyle = '#d9c49c';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 300, 566, 7);
  ctx.stroke();
  line(ctx, 288, 558, 244, 540, 2, '#d9c49c');

  // ---- stacked crates ----
  const crate = (x, y, w, h) => {
    fillRR(ctx, x, y, w, h, 3, '#b8875a');
    ctx.strokeStyle = 'rgba(90,55,28,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
    line(ctx, x + 3, y + 3, x + w - 3, y + h - 3, 2.4, '#a9784a');
    line(ctx, x + w - 3, y + 3, x + 3, y + h - 3, 2.4, '#a9784a');
  };
  crate(228, 486, 58, 40);
  crate(238, 526, 46, 30);

  // ---- barrel or crate on the dock ----
  if (A) {
    ctx.save();
    ctx.translate(152, 536);
    ctx.fillStyle = '#a9713f';
    ctx.beginPath();
    ctx.moveTo(-26, -30);
    ctx.quadraticCurveTo(-34, 0, -26, 30);
    ctx.lineTo(26, 30);
    ctx.quadraticCurveTo(34, 0, 26, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c08a52';
    ctx.beginPath();
    ctx.moveTo(-22, -30);
    ctx.quadraticCurveTo(-30, 0, -22, 30);
    ctx.lineTo(-6, 30);
    ctx.quadraticCurveTo(-14, 0, -6, -30);
    ctx.closePath();
    ctx.fill();
    line(ctx, -30, -18, 30, -18, 5, '#6b4426');
    line(ctx, -32, 18, 32, 18, 5, '#6b4426');
    line(ctx, 0, -30, 0, 30, 1.6, 'rgba(90,55,28,0.3)');
    fillEllipse(ctx, 0, -30, 26, 7, '#c08a52');
    fillEllipse(ctx, 0, -30, 19, 4, '#8a5a36');
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(152, 536);
    fillRR(ctx, -27, -28, 54, 56, 3, '#c99a63');
    ctx.strokeStyle = 'rgba(90,55,28,0.55)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-23, -24, 46, 48);
    line(ctx, -23, -24, 23, 24, 3, '#b8875a');
    line(ctx, 23, -24, -23, 24, 3, '#b8875a');
    ctx.restore();
  }

  // boat masts reflected glints
  ctx.fillStyle = 'rgba(255,246,220,0.22)';
  ctx.fillRect(164, 420, 4, 40);
  ctx.fillRect(354, 442, 3, 22);
}

// ---------------------------------------------------------------- ambient overlays ----

function ambientReading(ctx, variant, time, seed) {
  const random = rng(seed + 31);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i += 1) {
    const baseX = 60 + random() * 480;
    const baseY = 120 + random() * 420;
    const x = baseX + Math.sin(time * 0.5 + i) * 10;
    const y = baseY + Math.cos(time * 0.4 + i * 1.7) * 7;
    ctx.fillStyle = `rgba(255,232,170,${0.10 + (i % 3) * 0.04})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (variant === 0) {
    const pulse = 0.07 + Math.sin(time * 1.6) * 0.02;
    fillCircle(ctx, 242, 286, 105, radGrad(ctx, 242, 286, 10, 105, [
      [0, `rgba(255,214,120,${pulse + 0.05})`],
      [1, 'rgba(255,214,120,0)'],
    ]));
  }
  ctx.restore();
}

function ambientGarden(ctx, variant, time, seed) {
  const random = rng(seed + 57);
  ctx.save();
  for (let i = 0; i < 12; i += 1) {
    const baseX = random() * W;
    const speed = 8 + random() * 10;
    const y = 120 + ((random() * 420 + time * speed) % 470);
    const x = baseX + Math.sin(time * 0.7 + i * 2) * 16;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,250,220,0.5)' : 'rgba(190,220,140,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, 2.6, 1.4, Math.sin(time + i), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function ambientHarbor(ctx, variant, time, seed) {
  const random = rng(seed + 83);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i += 1) {
    const x = 12 + random() * (W - 24);
    const y = 316 + random() * 210;
    const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.9));
    ctx.fillStyle = `rgba(255,246,214,${0.20 * twinkle})`;
    ctx.fillRect(x, y, 6 + (i % 4) * 3, 1.5);
  }
  // lazy lighthouse beam
  ctx.translate(522, 116);
  ctx.rotate(Math.sin(time * 0.22) * 0.28);
  poly(ctx, [[0, 0], [-190, -52], [-190, 52]], 'rgba(255,236,170,0.06)');
  poly(ctx, [[0, 0], [110, -40], [110, 40]], 'rgba(255,236,170,0.05)');
  ctx.restore();
}

// ---------------------------------------------------------------- scene table ----

export const SCENES = [
  {
    id: 'reading',
    name: 'The Reading Room',
    short: 'Reading Room',
    blurb: 'A sunlit hearth, a sleeping cat and one very good book.',
    diffs: [
      { id: 'sun', label: 'Sun or moon', x: 0.284, y: 0.171, r: 0.06 },
      { id: 'tail', label: 'Cat tail and patch', x: 0.507, y: 0.847, r: 0.1 },
      { id: 'clock', label: 'Clock hands', x: 0.544, y: 0.145, r: 0.062 },
      { id: 'book', label: 'Book colour', x: 0.845, y: 0.24, r: 0.056 },
      { id: 'lamp', label: 'Floor lamp', x: 0.409, y: 0.461, r: 0.072 },
      { id: 'flower', label: 'Plant flower', x: 0.912, y: 0.694, r: 0.062 },
      { id: 'teapot', label: 'Teapot or mug', x: 0.682, y: 0.635, r: 0.064 },
    ],
    paint: paintReadingRoom,
    ambient: ambientReading,
  },
  {
    id: 'garden',
    name: 'The Garden Gate',
    short: 'Garden Gate',
    blurb: 'Apples, sunflowers and a latch left just a little open.',
    diffs: [
      { id: 'apple', label: 'Apple colour', x: 0.764, y: 0.382, r: 0.056 },
      { id: 'bird', label: 'Bird on the roof', x: 0.436, y: 0.138, r: 0.058 },
      { id: 'sunflower', label: 'Sunflower petals', x: 0.426, y: 0.733, r: 0.064 },
      { id: 'gate', label: 'Gate open or shut', x: 0.716, y: 0.563, r: 0.062 },
      { id: 'can', label: 'Watering can', x: 0.162, y: 0.826, r: 0.06 },
      { id: 'butterfly', label: 'Butterfly wings', x: 0.557, y: 0.684, r: 0.052 },
      { id: 'cloud', label: 'Extra cloud', x: 0.578, y: 0.168, r: 0.06 },
    ],
    paint: paintGarden,
    ambient: ambientGarden,
  },
  {
    id: 'harbor',
    name: 'The Little Harbor',
    short: 'Little Harbor',
    blurb: 'Two boats, one lighthouse and a fish with somewhere to be.',
    diffs: [
      { id: 'stripe', label: 'Lighthouse stripe', x: 0.882, y: 0.469, r: 0.062 },
      { id: 'emblem', label: 'Sail emblem', x: 0.243, y: 0.562, r: 0.058 },
      { id: 'gull', label: 'Gull count', x: 0.432, y: 0.207, r: 0.055 },
      { id: 'flag', label: 'Flag colour', x: 0.162, y: 0.523, r: 0.056 },
      { id: 'buoy', label: 'Buoy stripes', x: 0.541, y: 0.779, r: 0.06 },
      { id: 'barrel', label: 'Barrel or crate', x: 0.257, y: 0.875, r: 0.06 },
      { id: 'fish', label: 'Jumping fish', x: 0.74, y: 0.776, r: 0.056 },
    ],
    paint: paintHarbor,
    ambient: ambientHarbor,
  },
];

export function paintScene(ctx, index, variant, seed = 1) {
  const scene = SCENES[index];
  if (!scene) return;
  ctx.save();
  scene.paint(ctx, variant === 1 ? 1 : 0);
  paperGrain(ctx, W, H, seed * 17 + index * 131 + variant * 7, 260, 0.05);
  vignette(ctx, W, H, 0.15);
  ctx.restore();
}

export function paintSceneAmbient(ctx, index, variant, time, seed = 1) {
  const scene = SCENES[index];
  if (!scene) return;
  ctx.save();
  scene.ambient(ctx, variant === 1 ? 1 : 0, time, seed * 13 + index * 97 + variant * 5);
  ctx.restore();
}

export { W as SCENE_WIDTH, H as SCENE_HEIGHT };
