import { SCENE_W, SCENE_H } from './config.js';

export const SCENES = [
  {
    id: 'reading',
    name: 'The Reading Room',
    tagline: 'A warm corner, a sleeping cat, and seven little changes.',
    difficulty: 1,
    accent: '#e8a54b',
  },
  {
    id: 'garden',
    name: 'The Garden Gate',
    tagline: 'Sunflowers, apples, and a gate that will not sit still.',
    difficulty: 2,
    accent: '#7fb069',
  },
  {
    id: 'harbor',
    name: 'The Little Harbor',
    tagline: 'Salt air, bobbing boats, and seven tricks in the tide.',
    difficulty: 3,
    accent: '#5aa6c4',
  },
];

export const DIFFS = [
  [
    { name: 'Sun becomes a crescent moon', x: 0.22, y: 0.165, r: 0.105 },
    { name: 'The cat switches its tail and patch', x: 0.365, y: 0.785, r: 0.1 },
    { name: 'The clock hands move', x: 0.65, y: 0.175, r: 0.078 },
    { name: 'One book changes colour', x: 0.873, y: 0.425, r: 0.06 },
    { name: 'The floor lamp goes out', x: 0.11, y: 0.42, r: 0.09 },
    { name: 'A flower vanishes from the pot', x: 0.93, y: 0.548, r: 0.07 },
    { name: 'Teapot becomes a mug', x: 0.7, y: 0.645, r: 0.078 },
  ],
  [
    { name: 'An apple disappears', x: 0.86, y: 0.285, r: 0.072 },
    { name: 'The bird leaves its house', x: 0.455, y: 0.462, r: 0.062 },
    { name: 'A sunflower changes colour', x: 0.91, y: 0.588, r: 0.066 },
    { name: 'The gate opens', x: 0.67, y: 0.665, r: 0.1 },
    { name: 'The watering can changes colour', x: 0.19, y: 0.812, r: 0.08 },
    { name: 'The butterfly changes colour', x: 0.73, y: 0.47, r: 0.057 },
    { name: 'A cloud changes shape', x: 0.87, y: 0.079, r: 0.075 },
  ],
  [
    { name: 'A lighthouse stripe changes colour', x: 0.165, y: 0.46, r: 0.075 },
    { name: 'The sail emblem is missing', x: 0.724, y: 0.55, r: 0.058 },
    { name: 'A seagull disappears', x: 0.5, y: 0.2, r: 0.082 },
    { name: 'The mast flag changes colour', x: 0.713, y: 0.387, r: 0.062 },
    { name: 'The buoy changes its stripes', x: 0.15, y: 0.73, r: 0.072 },
    { name: 'Barrel becomes a crate', x: 0.81, y: 0.82, r: 0.08 },
    { name: 'The jumping fish disappears', x: 0.48, y: 0.74, r: 0.07 },
  ],
];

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
    ctx.lineWidth = lw || 3;
    ctx.stroke();
  }
}

function ell(ctx, cx, cy, rx, ry, fill, stroke, lw, rotation) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rotation || 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw || 3;
    ctx.stroke();
  }
}

function circ(ctx, cx, cy, r, fill, stroke, lw) {
  ell(ctx, cx, cy, r, r, fill, stroke, lw, 0);
}

function line(ctx, x1, y1, x2, y2, color, width, cap) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 3;
  ctx.lineCap = cap || 'round';
  ctx.stroke();
}

function poly(ctx, points, fill, stroke, lw) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw || 3;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i += 1) g.addColorStop(stops[i][0], stops[i][1]);
  return g;
}

function radial(ctx, cx, cy, r0, r1, stops) {
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  for (let i = 0; i < stops.length; i += 1) g.addColorStop(stops[i][0], stops[i][1]);
  return g;
}

function shadow(ctx, cx, cy, rx, ry, alpha) {
  ell(ctx, cx, cy, rx, ry, `rgba(48,26,14,${alpha})`, null, 0, 0);
}

function glow(ctx, cx, cy, r, inner, outer) {
  ctx.save();
  ctx.fillStyle = radial(ctx, cx, cy, 0, r, [
    [0, inner],
    [0.55, outer],
    [1, 'rgba(255,220,140,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function star(ctx, cx, cy, outer, points, inner, fill, stroke) {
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
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function leaf(ctx, x, y, rx, ry, angle, fill, stroke) {
  ell(ctx, x, y, rx, ry, fill, stroke || null, 2, angle);
}

function flower(ctx, cx, cy, r, petal, center, stroke) {
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI * 2 * i) / 6;
    circ(ctx, cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, r * 0.48, petal, stroke || null, 2);
  }
  circ(ctx, cx, cy, r * 0.46, center, stroke || null, 2);
}

function cloud(ctx, cx, cy, scale, fill, shade) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ell(ctx, -48, 8, 44, 30, shade || 'rgba(180,200,215,.55)');
  ell(ctx, 46, 10, 40, 26, shade || 'rgba(180,200,215,.55)');
  ell(ctx, -50, 0, 42, 32, fill);
  ell(ctx, 0, -14, 52, 42, fill);
  ell(ctx, 48, 4, 38, 30, fill);
  ell(ctx, 2, 8, 58, 30, fill);
  ctx.restore();
}

function drawReading(ctx, variant, t) {
  const changed = variant === 1;

  ctx.fillStyle = grad(ctx, 0, 0, 0, 760, [
    [0, '#f7e3c5'],
    [1, '#e4c397'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 760);
  ctx.save();
  ctx.globalAlpha = 0.07;
  for (let x = 28; x < SCENE_W; x += 64) line(ctx, x, 0, x, 760, '#9c6a43', 2);
  ctx.restore();

  ctx.fillStyle = '#c18e5c';
  ctx.fillRect(0, 512, SCENE_W, 11);
  ctx.fillStyle = 'rgba(86,49,27,.22)';
  ctx.fillRect(0, 523, SCENE_W, 5);

  ctx.fillStyle = grad(ctx, 0, 730, 0, 1090, [
    [0, '#bf8a57'],
    [1, '#9b6740'],
  ]);
  ctx.fillRect(0, 760, SCENE_W, 330);
  ctx.fillStyle = '#e1bf92';
  ctx.fillRect(0, 760, SCENE_W, 20);
  ctx.fillStyle = '#6f4528';
  ctx.fillRect(0, 780, SCENE_W, 10);
  for (let row = 0; row < 8; row += 1) {
    const y = 798 + row * 40;
    line(ctx, 0, y, SCENE_W, y, 'rgba(94,55,30,.28)', 3);
    const offset = row % 2 === 0 ? 0 : 120;
    for (let x = offset; x < SCENE_W; x += 240) line(ctx, x, y, x, y + 40, 'rgba(94,55,30,.2)', 3);
  }

  drawReadingWindow(ctx, changed);
  drawReadingFrame(ctx);
  drawReadingClock(ctx, changed);
  drawReadingShelf(ctx, changed);
  drawReadingPendant(ctx);
  drawReadingFireplace(ctx, t);
  drawReadingLamp(ctx, changed);
  drawReadingChair(ctx);
  drawReadingTable(ctx, changed, t);
  drawReadingRug(ctx);
  drawReadingCat(ctx, changed);
  drawReadingPlant(ctx, changed);
}

function drawReadingWindow(ctx, changed) {
  shadow(ctx, 220, 432, 190, 16, 0.16);
  ctx.fillStyle = '#5d3822';
  fillRR(ctx, 44, 84, 352, 352, 12, '#8a5a37', '#4e2f1c', 5);
  const sky = grad(ctx, 68, 108, 68, 412, [
    [0, '#9fd2ee'],
    [0.68, '#cce9f5'],
    [1, '#eaf6ed'],
  ]);
  fillRR(ctx, 68, 108, 304, 304, 5, sky);

  cloud(ctx, 300, 154, 0.62, 'rgba(255,255,255,.9)');

  if (!changed) {
    glow(ctx, 220, 178, 110, 'rgba(255,228,140,.5)', 'rgba(255,228,140,.12)');
    for (let i = 0; i < 12; i += 1) {
      const a = (Math.PI * 2 * i) / 12;
      line(ctx, 220 + Math.cos(a) * 48, 178 + Math.sin(a) * 48, 220 + Math.cos(a) * 62, 178 + Math.sin(a) * 62, '#f8c95c', 5);
    }
    circ(ctx, 220, 178, 38, '#ffd166', '#d99428', 4);
    circ(ctx, 208, 166, 11, 'rgba(255,255,255,.55)');
  } else {
    glow(ctx, 220, 176, 92, 'rgba(210,226,255,.3)', 'rgba(210,226,255,.08)');
    circ(ctx, 220, 176, 38, '#f4edcb', '#c9bf93', 4);
    circ(ctx, 236, 164, 34, '#a9d8ee');
    star(ctx, 110, 150, 9, 5, 0.45, '#f7f2cf');
    star(ctx, 330, 128, 7, 5, 0.45, '#f7f2cf');
    star(ctx, 146, 330, 6, 5, 0.45, '#f7f2cf');
    star(ctx, 318, 300, 8, 5, 0.45, '#f7f2cf');
    circ(ctx, 250, 220, 3, '#f7f2cf');
    circ(ctx, 174, 250, 2.5, '#f7f2cf');
  }

  ctx.fillStyle = '#8a5a37';
  ctx.fillRect(218, 108, 12, 304);
  ctx.fillRect(68, 256, 304, 12);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.fillRect(218, 108, 4, 304);
  ctx.fillRect(68, 256, 304, 4);

  ctx.fillStyle = '#6a3f26';
  ctx.fillRect(28, 74, 384, 12);
  circ(ctx, 36, 80, 10, '#b9823f', '#5d3822', 3);
  circ(ctx, 404, 80, 10, '#b9823f', '#5d3822', 3);

  ctx.beginPath();
  ctx.moveTo(28, 78);
  ctx.quadraticCurveTo(72, 92, 96, 228);
  ctx.quadraticCurveTo(100, 330, 62, 424);
  ctx.lineTo(28, 424);
  ctx.lineTo(28, 78);
  ctx.closePath();
  ctx.fillStyle = '#b65f4b';
  ctx.fill();
  ctx.strokeStyle = '#7d3a2e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = 'rgba(90,38,30,.35)';
  ctx.lineWidth = 3;
  for (let x = 44; x < 104; x += 18) line(ctx, x, 96, x + 6, 414, 'rgba(90,38,30,.3)', 3);
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(412, 78);
  ctx.quadraticCurveTo(368, 92, 344, 228);
  ctx.quadraticCurveTo(340, 330, 378, 424);
  ctx.lineTo(412, 424);
  ctx.lineTo(412, 78);
  ctx.closePath();
  ctx.fillStyle = '#b65f4b';
  ctx.fill();
  ctx.strokeStyle = '#7d3a2e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  for (let x = 418; x > 356; x -= 18) line(ctx, x, 96, x - 6, 414, 'rgba(90,38,30,.3)', 3);
  ctx.restore();

  fillRR(ctx, 34, 424, 372, 22, 7, '#8a5a37', '#4e2f1c', 4);
  fillRR(ctx, 54, 430, 332, 10, 4, '#a86a3f');
}

function drawReadingFrame(ctx) {
  shadow(ctx, 495, 280, 90, 12, 0.14);
  fillRR(ctx, 420, 120, 150, 150, 8, '#a86a3f', '#5d3822', 5);
  fillRR(ctx, 434, 134, 122, 122, 4, '#5d3822');
  fillRR(ctx, 440, 140, 110, 110, 2, grad(ctx, 440, 140, 440, 250, [
    [0, '#bfe4ef'],
    [0.62, '#e8f3d7'],
    [1, '#b9d48b'],
  ]));
  ctx.save();
  rr(ctx, 440, 140, 110, 110, 2);
  ctx.clip();
  poly(ctx, [[432, 232], [486, 172], [522, 214], [552, 188], [566, 232], [566, 258], [432, 258]], '#7eaa5b');
  poly(ctx, [[432, 244], [468, 206], [510, 250], [566, 250], [566, 258], [432, 258]], '#5f8d4c');
  circ(ctx, 528, 166, 12, '#ffe08a');
  ctx.restore();
  fillRR(ctx, 434, 134, 122, 10, 4, '#c58c4e');
  line(ctx, 495, 104, 495, 120, '#5d3822', 3);
  circ(ctx, 495, 100, 4, '#ffd166', '#7a4a2c', 2);
}

function drawReadingClock(ctx, changed) {
  shadow(ctx, 654, 264, 66, 10, 0.15);
  circ(ctx, 650, 190, 78, '#7a4a2c', '#4e2f1c', 6);
  circ(ctx, 650, 190, 66, '#f6e7c6', '#c9a977', 4);
  for (let i = 0; i < 12; i += 1) {
    const a = (Math.PI * 2 * i) / 12;
    const long = i % 3 === 0;
    line(ctx, 650 + Math.cos(a) * (long ? 52 : 56), 190 + Math.sin(a) * (long ? 52 : 56), 650 + Math.cos(a) * 60, 190 + Math.sin(a) * 60, long ? '#5d3822' : '#8a6a45', long ? 5 : 3);
  }
  const hourDeg = changed ? 110 : 305;
  const minuteDeg = changed ? 240 : 60;
  const hourA = ((hourDeg - 90) * Math.PI) / 180;
  const minuteA = ((minuteDeg - 90) * Math.PI) / 180;
  line(ctx, 650, 190, 650 + Math.cos(hourA) * 34, 190 + Math.sin(hourA) * 34, '#4e2f1c', 9);
  line(ctx, 650, 190, 650 + Math.cos(minuteA) * 50, 190 + Math.sin(minuteA) * 50, '#4e2f1c', 6);
  circ(ctx, 650, 190, 7, '#d9544d', '#7a3a2e', 2);
  line(ctx, 620, 266, 620, 284, '#7a4a2c', 5);
  circ(ctx, 620, 290, 8, '#d9a441', '#7a4a2c', 2);
}

function drawReadingShelf(ctx, changed) {
  shadow(ctx, 875, 728, 128, 14, 0.16);
  fillRR(ctx, 758, 246, 234, 482, 9, '#7a4a2c', '#442918', 6);
  fillRR(ctx, 772, 260, 206, 454, 4, '#4f2f1c');
  fillRR(ctx, 770, 258, 210, 14, 4, '#a86a3f');
  const boards = [386, 514, 642];
  for (let i = 0; i < boards.length; i += 1) {
    fillRR(ctx, 770, boards[i], 210, 14, 3, '#a86a3f', '#5d3822', 2);
    fillRR(ctx, 770, boards[i] + 3, 210, 4, 2, 'rgba(255,236,190,.22)');
  }

  const colors = ['#d9544d', '#4f8fb8', '#e0a53a', '#6b9a5b', '#8a6ab8', '#c46a45', '#4fa3a0', '#d98a4a'];
  const heights = [86, 96, 78, 102, 88, 92, 84, 98];
  let seed = 7;
  for (let row = 0; row < 3; row += 1) {
    let x = 782;
    const count = row === 0 ? 9 : row === 1 ? 8 : 8;
    for (let i = 0; i < count; i += 1) {
      const w = 17 + ((seed * 7) % 9);
      const h = heights[(seed + i) % heights.length] - (row === 0 ? 8 : 0);
      const c = colors[(seed + i * 3) % colors.length];
      const top = boards[row] - h;
      if (row === 1 && i === 3) {
        fillRR(ctx, x, top, w + 8, h, 3, changed ? '#d9544d' : '#3aa6a0', '#3a2418', 2.5);
        fillRR(ctx, x + 5, top + 12, w - 2, 8, 2, 'rgba(255,236,190,.55)');
        line(ctx, x + (w + 8) / 2, top + 26, x + (w + 8) / 2, boards[row] - 8, 'rgba(58,36,24,.35)', 2);
        x += w + 8 + 5;
      } else {
        fillRR(ctx, x, top, w, h, 3, c, '#3a2418', 2.5);
        fillRR(ctx, x + 4, top + 11, w - 8, 8, 2, 'rgba(255,236,190,.42)');
        line(ctx, x + 3, top + 26, x + w - 3, top + 26, 'rgba(58,36,24,.35)', 2);
        x += w + 5;
      }
      seed += 5;
    }
  }

  fillRR(ctx, 782, 314, 44, 72, 3, '#4f8fb8', '#3a2418', 2.5);
  fillRR(ctx, 786, 326, 36, 8, 2, 'rgba(255,236,190,.42)');
  fillRR(ctx, 832, 300, 34, 86, 3, '#e0a53a', '#3a2418', 2.5);
  fillRR(ctx, 836, 312, 26, 8, 2, 'rgba(255,236,190,.5)');
  fillRR(ctx, 872, 318, 28, 68, 3, '#6b9a5b', '#3a2418', 2.5);
  fillRR(ctx, 906, 326, 40, 60, 3, '#8a6ab8', '#3a2418', 2.5);

  fillRR(ctx, 782, 512 - 58, 54, 58, 4, '#c46a45', '#5d3822', 3);
  fillRR(ctx, 788, 512 - 50, 42, 42, 2, '#e0a53a');
  ell(ctx, 809, 500, 18, 10, '#6b9a5b', '#3a2418', 2);
  circ(ctx, 809, 488, 12, '#d9544d', '#7a3a2e', 2);

  fillRR(ctx, 872, 642 - 52, 62, 52, 4, '#4f8fb8', '#3a2418', 2.5);
  fillRR(ctx, 878, 642 - 44, 50, 10, 2, 'rgba(255,236,190,.35)');
  for (let i = 0; i < 3; i += 1) {
    ell(ctx, 890 + i * 16, 594, 9, 5, '#e0a53a', '#8a5a1f', 1.5);
  }

  ell(ctx, 900, 238, 34, 12, '#5d3822');
  fillRR(ctx, 874, 196, 52, 46, 8, '#4f8fb8', '#3a2418', 3);
  fillRR(ctx, 882, 204, 36, 9, 3, 'rgba(255,255,255,.28)');
  for (let i = 0; i < 3; i += 1) {
    line(ctx, 894 + i * 10, 196, 886 + i * 10, 152, '#5f8d4c', 4);
    circ(ctx, 884 + i * 10, 146 - (i % 2) * 10, 13, '#e0a53a', '#8a5a1f', 2);
  }
}

function drawReadingPendant(ctx) {
  line(ctx, 500, 0, 500, 72, '#3a2418', 5);
  ctx.beginPath();
  ctx.moveTo(452, 72);
  ctx.quadraticCurveTo(500, 34, 548, 72);
  ctx.lineTo(532, 108);
  ctx.quadraticCurveTo(500, 122, 468, 108);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 452, 72, 452, 112, [
    [0, '#f0c56a'],
    [1, '#c98a2e'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#7a4a2c';
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, 452, 74, 548, 74, '#8a5a1f', 5);
  glow(ctx, 500, 114, 90, 'rgba(255,224,150,.32)', 'rgba(255,224,150,.07)');
  circ(ctx, 500, 112, 10, '#fff0b8');
}

function drawReadingFireplace(ctx, t) {
  shadow(ctx, 485, 778, 120, 16, 0.18);
  fillRR(ctx, 386, 536, 198, 236, 10, '#b66a4a', '#6b3a2a', 5);
  ctx.save();
  ctx.strokeStyle = 'rgba(92,48,36,.35)';
  ctx.lineWidth = 2.5;
  for (let y = 566; y < 760; y += 30) {
    line(ctx, 392, y, 578, y, 'rgba(92,48,36,.35)', 2.5);
    const offset = (y / 30) % 2 === 0 ? 0 : 27;
    for (let x = 394 + offset; x < 578; x += 54) line(ctx, x, y, x, y + 30, 'rgba(92,48,36,.28)', 2.5);
  }
  ctx.restore();
  fillRR(ctx, 376, 524, 218, 18, 6, '#7a4a2c', '#4e2f1c', 4);
  fillRR(ctx, 386, 518, 198, 10, 4, '#a86a3f');
  fillRR(ctx, 418, 596, 134, 150, 40, '#2a1712', '#552e20', 4);
  ctx.save();
  rr(ctx, 418, 596, 134, 150, 40);
  ctx.clip();
  glow(ctx, 485, 714, 92, 'rgba(255,170,70,.5)', 'rgba(255,140,50,.12)');
  const flick = Math.sin(t * 7) * 6 + Math.sin(t * 11) * 3;
  ctx.beginPath();
  ctx.moveTo(448, 742);
  ctx.quadraticCurveTo(430, 690, 466, 648 + flick);
  ctx.quadraticCurveTo(482, 686, 490, 646 - flick);
  ctx.quadraticCurveTo(510, 690, 524, 742);
  ctx.closePath();
  ctx.fillStyle = '#f0a93c';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(468, 742);
  ctx.quadraticCurveTo(456, 704, 482, 672 + flick * 0.5);
  ctx.quadraticCurveTo(502, 708, 510, 742);
  ctx.closePath();
  ctx.fillStyle = '#ffe08a';
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    circ(ctx, 446 + i * 20, 744, 3 + (i % 2), '#ffcf6a');
  }
  ctx.restore();
  for (let i = 0; i < 3; i += 1) {
    line(ctx, 440 + i * 45, 540, 440 + i * 45, 556, '#4e2f1c', 4);
    circ(ctx, 440 + i * 45, 534, 7, '#f7e8c8', '#7a4a2c', 2);
  }
  fillRR(ctx, 556, 496, 18, 34, 4, '#4f8fb8', '#3a2418', 2);
  ell(ctx, 565, 494, 6, 9, '#ffe08a');
  fillRR(ctx, 540, 480, 52, 22, 4, '#e8d3a8', '#8a5a37', 2);
  ell(ctx, 566, 468, 20, 10, '#6b9a5b', '#3a2418', 2);
  circ(ctx, 560, 456, 8, '#d9544d', '#7a3a2e', 2);
  circ(ctx, 576, 452, 7, '#e0a53a', '#8a5a1f', 2);
}

function drawReadingLamp(ctx, changed) {
  const on = !changed;
  shadow(ctx, 112, 800, 82, 16, 0.2);
  if (on) {
    glow(ctx, 112, 470, 230, 'rgba(255,214,130,.34)', 'rgba(255,214,130,.08)');
  }
  ell(ctx, 112, 792, 66, 17, '#6f4528', '#3a2418', 4);
  ell(ctx, 112, 784, 50, 11, '#a86a3f', '#5d3822', 3);
  fillRR(ctx, 104, 510, 16, 280, 6, '#8a5a37', '#4e2f1c', 3);
  ctx.beginPath();
  ctx.moveTo(52, 418);
  ctx.lineTo(172, 418);
  ctx.quadraticCurveTo(158, 492, 138, 498);
  ctx.lineTo(76, 498);
  ctx.quadraticCurveTo(64, 492, 52, 418);
  ctx.closePath();
  ctx.fillStyle = on
    ? grad(ctx, 52, 418, 52, 498, [
        [0, '#ffe08a'],
        [1, '#e0a53a'],
      ])
    : grad(ctx, 52, 418, 52, 498, [
        [0, '#9b8467'],
        [1, '#745f49'],
      ]);
  ctx.fill();
  ctx.strokeStyle = '#4e2f1c';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = -1; i <= 1; i += 1) line(ctx, 112 + i * 24, 424, 112 + i * 17, 492, 'rgba(78,47,28,.35)', 2);
  line(ctx, 52, 420, 172, 420, '#7a4a2c', 5);
  if (on) {
    circ(ctx, 112, 486, 12, '#fff6cf');
    ctx.save();
    ctx.globalAlpha = 0.12;
    poly(ctx, [[76, 498], [148, 498], [218, 790], [16, 790]], '#ffe6a8');
    ctx.restore();
  } else {
    circ(ctx, 112, 486, 12, '#6f5a45', '#4e3a2a', 2);
  }
}

function drawReadingChair(ctx) {
  shadow(ctx, 190, 964, 145, 22, 0.2);
  ctx.save();
  ctx.translate(190, 800);
  ctx.rotate(-0.03);
  fillRR(ctx, -112, -150, 224, 250, 54, '#5d7f72', '#314f47', 5);
  fillRR(ctx, -96, -136, 192, 196, 42, '#719889');
  fillRR(ctx, -104, -22, 208, 96, 34, '#7ea696', '#3a5b51', 5);
  fillRR(ctx, -118, -26, 56, 130, 26, '#4e7165', '#314f47', 4);
  fillRR(ctx, 62, -26, 56, 130, 26, '#4e7165', '#314f47', 4);
  fillRR(ctx, -96, 54, 192, 22, 8, '#5d7f72');
  fillRR(ctx, -80, 76, 14, 34, 5, '#6f4528', '#3a2418', 2);
  fillRR(ctx, 66, 76, 14, 34, 5, '#6f4528', '#3a2418', 2);
  ctx.save();
  ctx.translate(-32, -48);
  ctx.rotate(-0.16);
  fillRR(ctx, -38, -34, 76, 70, 14, '#e0a53a', '#8a5a1f', 3);
  line(ctx, -24, -20, 24, 20, 'rgba(138,90,31,.35)', 3);
  line(ctx, -24, 20, 24, -20, 'rgba(138,90,31,.35)', 3);
  ctx.restore();
  ctx.restore();
}

function drawReadingTable(ctx, changed, t) {
  shadow(ctx, 704, 892, 158, 22, 0.22);
  fillRR(ctx, 626, 760, 20, 130, 6, '#7a4a2c', '#4e2f1c', 3);
  fillRR(ctx, 762, 760, 20, 130, 6, '#7a4a2c', '#4e2f1c', 3);
  fillRR(ctx, 644, 768, 120, 18, 6, '#5d3822');
  ell(ctx, 704, 786, 152, 42, '#8a5a37', '#4e2f1c', 4);
  ell(ctx, 704, 758, 160, 46, '#b9823f', '#5d3822', 5);
  ell(ctx, 704, 754, 146, 38, '#c99657');
  ell(ctx, 704, 750, 120, 26, 'rgba(255,230,180,.18)');
  fillRR(ctx, 640, 712, 128, 14, 7, '#e8d3a8', '#b99a6a', 2);
  ell(ctx, 618, 716, 34, 13, '#f6e7c6', '#b99a6a', 2);
  circ(ctx, 610, 708, 9, '#c46a45', '#8a4a2c', 2);
  circ(ctx, 626, 704, 9, '#e0a53a', '#8a5a1f', 2);

  if (!changed) {
    ell(ctx, 702, 736, 48, 12, 'rgba(58,36,24,.18)');
    ctx.beginPath();
    ctx.arc(746, 700, 17, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = '#b99a6a';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(746, 700, 17, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = '#f6e7c6';
    ctx.lineWidth = 6;
    ctx.stroke();
    poly(ctx, [[664, 692], [634, 668], [624, 678], [656, 706]], '#f6e7c6', '#b99a6a', 3);
    ell(ctx, 700, 700, 46, 35, '#f6e7c6', '#b99a6a', 3);
    ell(ctx, 700, 666, 30, 10, '#f6e7c6', '#b99a6a', 3);
    circ(ctx, 700, 658, 7, '#e0a53a', '#8a5a1f', 2);
    line(ctx, 662, 698, 738, 698, 'rgba(185,154,106,.65)', 3);
    line(ctx, 664, 712, 736, 712, 'rgba(185,154,106,.4)', 2);
    ell(ctx, 700, 732, 36, 8, 'rgba(255,240,205,.46)');
    drawSteam(ctx, 684, 646, t, 0);
    drawSteam(ctx, 718, 644, t, 1.2);
  } else {
    ell(ctx, 702, 736, 36, 10, 'rgba(58,36,24,.18)');
    ctx.beginPath();
    ctx.arc(732, 706, 16, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = '#b99a6a';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(732, 706, 16, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = '#f6e7c6';
    ctx.lineWidth = 5;
    ctx.stroke();
    fillRR(ctx, 668, 670, 66, 66, 10, '#f6e7c6', '#b99a6a', 3);
    fillRR(ctx, 674, 682, 54, 10, 4, '#e0a53a');
    ell(ctx, 701, 736, 28, 6, 'rgba(255,240,205,.4)');
    drawSteam(ctx, 690, 648, t, 0);
    drawSteam(ctx, 714, 648, t, 1.6);
  }
}

function drawSteam(ctx, x, y, t, offset) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const yy = y - i * 15;
    ctx.beginPath();
    ctx.moveTo(x - 7, yy);
    ctx.quadraticCurveTo(x + Math.sin(t * 2 + offset + i) * 9, yy - 8, x - 4, yy - 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReadingRug(ctx) {
  shadow(ctx, 470, 962, 218, 42, 0.14);
  ell(ctx, 470, 934, 222, 104, '#7a3f2c', '#4e2a1e', 4);
  ell(ctx, 470, 928, 200, 90, '#c9845a');
  ell(ctx, 470, 924, 172, 76, '#e8c49a');
  ell(ctx, 470, 920, 142, 60, '#b65f4b');
  ell(ctx, 470, 916, 112, 44, '#e8c49a');
  for (let i = 0; i < 12; i += 1) {
    const a = (Math.PI * 2 * i) / 12;
    circ(ctx, 470 + Math.cos(a) * 160, 920 + Math.sin(a) * 68, 5, '#7a3f2c');
  }
}

function drawReadingCat(ctx, changed) {
  ctx.save();
  ell(ctx, 472, 916, 118, 54, '#e8944a', '#8a4a20', 4);
  ell(ctx, 490, 906, 78, 34, '#f0a85a');
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(430 + i * 26, 890, 20, Math.PI * 1.1, Math.PI * 1.9);
    ctx.strokeStyle = '#b9692c';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  circ(ctx, 566, 872, 45, '#e8944a', '#8a4a20', 4);
  poly(ctx, [[532, 844], [536, 806], [564, 830]], '#e8944a', '#8a4a20', 4);
  poly(ctx, [[592, 834], [610, 806], [602, 850]], '#e8944a', '#8a4a20', 4);
  poly(ctx, [[538, 838], [541, 818], [556, 832]], '#f4b0a0');
  poly(ctx, [[596, 834], [604, 820], [600, 842]], '#f4b0a0');
  ctx.strokeStyle = '#6b3a1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(552, 874, 8, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(580, 874, 8, 0, Math.PI);
  ctx.stroke();
  ell(ctx, 566, 892, 18, 12, '#f6d7b0');
  circ(ctx, 566, 886, 5, '#c46a45');
  ctx.strokeStyle = 'rgba(90,48,24,.6)';
  ctx.lineWidth = 2;
  line(ctx, 548, 888, 516, 880, 'rgba(90,48,24,.6)', 2);
  line(ctx, 548, 894, 514, 900, 'rgba(90,48,24,.6)', 2);
  line(ctx, 584, 888, 616, 880, 'rgba(90,48,24,.6)', 2);
  line(ctx, 584, 894, 618, 900, 'rgba(90,48,24,.6)', 2);
  ell(ctx, 540, 930, 18, 11, '#f0a85a', '#8a4a20', 2);
  ell(ctx, 596, 930, 18, 11, '#f0a85a', '#8a4a20', 2);

  if (!changed) {
    ctx.beginPath();
    ctx.moveTo(372, 918);
    ctx.bezierCurveTo(318, 906, 314, 836, 356, 792);
    ctx.bezierCurveTo(382, 764, 414, 790, 398, 816);
    ctx.strokeStyle = '#8a4a20';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#e8944a';
    ctx.lineWidth = 17;
    ctx.stroke();
    circ(ctx, 398, 812, 10, '#f4b0a0');
  } else {
    ctx.beginPath();
    ctx.moveTo(372, 918);
    ctx.bezierCurveTo(334, 938, 310, 946, 296, 940);
    ctx.bezierCurveTo(282, 934, 294, 918, 312, 916);
    ctx.strokeStyle = '#8a4a20';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#e8944a';
    ctx.lineWidth = 17;
    ctx.stroke();
    circ(ctx, 432, 898, 24, '#c46a45', '#8a4a20', 3);
    circ(ctx, 424, 890, 7, '#e8944a');
  }
  ctx.fillStyle = 'rgba(90,48,24,.55)';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('z', 612, 826);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('z', 630, 806);
  ctx.restore();
}

function drawReadingPlant(ctx, changed) {
  shadow(ctx, 918, 916, 62, 12, 0.18);
  ctx.save();
  ctx.strokeStyle = '#5f8d4c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(918, 824);
  ctx.quadraticCurveTo(900, 740, 882, 660);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(918, 824);
  ctx.quadraticCurveTo(930, 720, 936, 606);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(918, 824);
  ctx.quadraticCurveTo(906, 700, 902, 552);
  ctx.stroke();
  ctx.restore();
  leaf(ctx, 890, 730, 26, 12, -0.5, '#6fa84f', '#3a5f2a');
  leaf(ctx, 938, 720, 26, 12, 0.45, '#6fa84f', '#3a5f2a');
  leaf(ctx, 898, 660, 24, 11, -0.75, '#7db95a', '#3a5f2a');
  leaf(ctx, 936, 660, 22, 10, 0.7, '#7db95a', '#3a5f2a');

  flower(ctx, 882, 654, 30, '#e0664f', '#f0c05a', '#8a3a2e');
  if (!changed) flower(ctx, 936, 598, 32, '#e0664f', '#f0c05a', '#8a3a2e');
  flower(ctx, 902, 548, 30, '#e0664f', '#f0c05a', '#8a3a2e');

  poly(ctx, [[874, 812], [962, 812], [946, 918], [890, 918]], '#c46a45', '#7a3a24', 4);
  fillRR(ctx, 866, 800, 104, 24, 7, '#d9845a', '#7a3a24', 3);
  ell(ctx, 918, 800, 42, 8, '#3a2216');
}

function drawGarden(ctx, variant, t) {
  const changed = variant === 1;
  ctx.fillStyle = grad(ctx, 0, 0, 0, 650, [
    [0, '#9ed4ee'],
    [0.55, '#cfe9ee'],
    [1, '#eaf5d7'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 660);

  glow(ctx, 150, 120, 150, 'rgba(255,232,150,.5)', 'rgba(255,232,150,.12)');
  for (let i = 0; i < 10; i += 1) {
    const a = (Math.PI * 2 * i) / 10;
    line(ctx, 150 + Math.cos(a) * 62, 120 + Math.sin(a) * 62, 150 + Math.cos(a) * 82, 120 + Math.sin(a) * 82, '#f6c954', 5);
  }
  circ(ctx, 150, 120, 54, '#ffd166', '#d99428', 4);
  circ(ctx, 134, 104, 16, 'rgba(255,255,255,.5)');

  cloud(ctx, 520, 116, 1, 'rgba(255,255,255,.92)');
  cloud(ctx, 870, 86, changed ? 0.42 : 0.82, 'rgba(255,255,255,.85)');

  ctx.fillStyle = '#a9c98c';
  ctx.beginPath();
  ctx.moveTo(0, 590);
  ctx.quadraticCurveTo(170, 520, 360, 590);
  ctx.quadraticCurveTo(560, 650, 760, 570);
  ctx.quadraticCurveTo(900, 520, 1000, 580);
  ctx.lineTo(1000, 680);
  ctx.lineTo(0, 680);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#87b46a';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(200, 580, 420, 630);
  ctx.quadraticCurveTo(680, 680, 1000, 610);
  ctx.lineTo(1000, 700);
  ctx.lineTo(0, 700);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = grad(ctx, 0, 620, 0, 1090, [
    [0, '#8fbf5e'],
    [1, '#689e45'],
  ]);
  ctx.fillRect(0, 640, SCENE_W, 450);
  for (let i = 0; i < 34; i += 1) {
    const x = 20 + ((i * 83) % 960);
    const y = 700 + ((i * 137) % 360);
    line(ctx, x, y, x + 4, y - 14, 'rgba(56,102,40,.45)', 3);
    line(ctx, x + 4, y, x + 8, y - 10, 'rgba(56,102,40,.35)', 2);
  }

  drawGardenCottage(ctx, t);
  drawGardenTree(ctx, changed);
  drawGardenBirdhouse(ctx, changed);
  drawGardenFence(ctx, changed);
  drawGardenPath(ctx);
  drawGardenBush(ctx);
  drawGardenSunflowers(ctx, changed, t);
  drawGardenWateringCan(ctx, changed);
  drawGardenButterfly(ctx, changed, t);
  if (changed) drawGardenOpenGate(ctx);
}

function drawGardenCottage(ctx, t) {
  shadow(ctx, 150, 668, 200, 20, 0.16);
  fillRR(ctx, -30, 212, 356, 446, 6, '#f3e2bd', '#b98a5a', 5);
  ctx.save();
  ctx.strokeStyle = 'rgba(146,100,60,.28)';
  ctx.lineWidth = 4;
  for (let x = -10; x < 320; x += 52) line(ctx, x, 220, x, 652, 'rgba(146,100,60,.22)', 4);
  for (let y = 230; y < 650; y += 54) line(ctx, -20, y, 320, y, 'rgba(146,100,60,.18)', 4);
  ctx.restore();

  poly(ctx, [[-56, 220], [148, 76], [356, 220]], '#a9553f', '#6b2f24', 5);
  ctx.save();
  poly(ctx, [[-50, 218], [148, 82], [350, 218]], null, '#6b2f24', 2);
  ctx.strokeStyle = 'rgba(107,47,36,.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) line(ctx, -20 + i * 46, 212 - i * 4, 30 + i * 46, 170 - i * 4, 'rgba(107,47,36,.32)', 3);
  ctx.restore();

  fillRR(ctx, 236, 104, 46, 116, 5, '#b56a4a', '#6b3a2a', 4);
  fillRR(ctx, 230, 92, 58, 16, 4, '#7a4a2c');
  for (let i = 0; i < 3; i += 1) {
    const drift = Math.sin(t * 1.4 + i * 1.8) * 9;
    circ(ctx, 260 + drift + i * 7, 66 - i * 20, 12 - i * 2, `rgba(255,255,255,${0.5 - i * 0.1})`);
  }

  fillRR(ctx, 150, 470, 104, 182, 5, '#7a4a2c', '#4e2f1c', 4);
  ctx.save();
  for (let x = 158; x < 250; x += 16) line(ctx, x, 478, x, 646, 'rgba(78,47,28,.35)', 3);
  ctx.restore();
  circ(ctx, 238, 562, 6, '#ffd166', '#8a5a1f', 2);
  fillRR(ctx, 160, 486, 84, 54, 4, 'rgba(255,236,190,.16)', '#4e2f1c', 2);

  fillRR(ctx, 38, 286, 88, 88, 4, '#5d3822', '#3a2418', 4);
  fillRR(ctx, 46, 294, 72, 72, 2, grad(ctx, 46, 294, 46, 366, [
    [0, '#bfe4ef'],
    [1, '#e7f3d6'],
  ]));
  line(ctx, 82, 294, 82, 366, '#8a5a37', 4);
  line(ctx, 46, 330, 118, 330, '#8a5a37', 4);
  fillRR(ctx, 28, 282, 16, 96, 4, '#6b9a5b', '#3a5f2a', 3);
  fillRR(ctx, 120, 282, 16, 96, 4, '#6b9a5b', '#3a5f2a', 3);
  fillRR(ctx, 42, 372, 80, 18, 4, '#b56a4a', '#6b3a2a', 3);
  for (let i = 0; i < 4; i += 1) {
    circ(ctx, 54 + i * 18, 370, 7, ['#e0664f', '#ffd166', '#d98ab8', '#f0a85a'][i], '#8a3a2e', 2);
  }

  ctx.fillStyle = '#6b9a5b';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(22, 560, 52, 646);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 5; i += 1) circ(ctx, 10 + i * 11, 606 - (i % 2) * 16, 8, '#7db95a', '#3a5f2a', 2);
}

function drawGardenTree(ctx, changed) {
  shadow(ctx, 770, 792, 190, 30, 0.18);
  ctx.beginPath();
  ctx.moveTo(706, 772);
  ctx.quadraticCurveTo(724, 640, 712, 520);
  ctx.quadraticCurveTo(704, 448, 736, 402);
  ctx.lineTo(804, 402);
  ctx.quadraticCurveTo(830, 472, 816, 548);
  ctx.quadraticCurveTo(804, 654, 834, 772);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 706, 0, 834, 0, [
    [0, '#9a6a42'],
    [0.5, '#b9823f'],
    [1, '#8a5a36'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#5a3520';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = 'rgba(90,53,32,.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) line(ctx, 716 + i * 12, 760, 736 + i * 6, 470, 'rgba(90,53,32,.28)', 3);
  ctx.restore();
  line(ctx, 748, 470, 690, 380, '#8a5a36', 12);
  line(ctx, 780, 458, 846, 366, '#8a5a36', 12);
  line(ctx, 746, 470, 690, 380, '#5a3520', 3);
  line(ctx, 780, 458, 846, 366, '#5a3520', 3);

  const blobs = [
    [566, 300, 128, 102, '#6fa84f'],
    [688, 214, 138, 112, '#7db95a'],
    [824, 252, 132, 106, '#6fa84f'],
    [910, 350, 106, 88, '#5f9a45'],
    [742, 338, 154, 116, '#7db95a'],
    [620, 400, 110, 82, '#5f9a45'],
  ];
  for (let i = 0; i < blobs.length; i += 1) {
    const b = blobs[i];
    ell(ctx, b[0], b[1], b[2], b[3], b[4], '#3e6f2e', 4);
  }
  for (let i = 0; i < 30; i += 1) {
    const x = 500 + ((i * 71) % 470);
    const y = 160 + ((i * 113) % 270);
    circ(ctx, x, y, 6 + (i % 3) * 3, 'rgba(255,255,255,.1)');
  }

  const apples = [
    [636, 284],
    [712, 348],
    [812, 244],
    [880, 330],
    [760, 404],
    [598, 354],
  ];
  for (let i = 0; i < apples.length; i += 1) {
    if (changed && i === 3) continue;
    const a = apples[i];
    circ(ctx, a[0], a[1], 17, '#d9544d', '#8a2f2a', 3);
    circ(ctx, a[0] - 5, a[1] - 6, 5, 'rgba(255,255,255,.45)');
    line(ctx, a[0], a[1] - 15, a[0] + 4, a[1] - 24, '#5a3520', 3);
    leaf(ctx, a[0] + 12, a[1] - 22, 9, 5, 0.5, '#5f9a45', '#3a5f2a');
  }
}

function drawGardenBirdhouse(ctx, changed) {
  shadow(ctx, 458, 806, 60, 10, 0.16);
  fillRR(ctx, 448, 470, 20, 336, 4, '#8a5a36', '#5a3520', 3);
  fillRR(ctx, 432, 666, 52, 12, 3, '#a86a3f', '#5a3520', 2);
  fillRR(ctx, 404, 380, 104, 92, 4, '#e8d3a8', '#8a5a37', 4);
  poly(ctx, [[392, 386], [456, 332], [520, 386]], '#a9553f', '#6b2f24', 4);
  circ(ctx, 456, 422, 16, '#3a2418');
  fillRR(ctx, 426, 446, 10, 26, 4, '#8a5a37');
  circ(ctx, 456, 468, 5, '#5a3520');

  if (!changed) {
    ell(ctx, 456, 500, 22, 17, '#4f8fb8', '#2f5f80', 3);
    circ(ctx, 468, 486, 12, '#6fb8d8', '#2f5f80', 2);
    poly(ctx, [[478, 492], [492, 496], [478, 500]], '#e0a53a', '#8a5a1f', 2);
    circ(ctx, 440, 496, 3, '#3a2418');
    ctx.beginPath();
    ctx.moveTo(438, 508);
    ctx.quadraticCurveTo(456, 520, 474, 506);
    ctx.strokeStyle = '#2f5f80';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 438, 486, 444, 492, '#2f5f80', 2);
  }
}

function drawGardenFence(ctx, changed) {
  ctx.save();
  ctx.strokeStyle = 'rgba(61,86,40,.25)';
  ctx.lineWidth = 10;
  for (let x = 260; x < 1000; x += 46) line(ctx, x, 800, x + 10, 800, 'rgba(61,86,40,.25)', 8);
  ctx.restore();

  const gapL = 588;
  const gapR = 802;

  ctx.fillStyle = '#e8d3a8';
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 4;
  for (let x = 252; x < 1000; x += 46) {
    if (x + 26 > gapL && x < gapR) continue;
    ctx.beginPath();
    ctx.moveTo(x, 664);
    ctx.lineTo(x + 13, 646);
    ctx.lineTo(x + 26, 664);
    ctx.lineTo(x + 26, 802);
    ctx.lineTo(x, 802);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    line(ctx, x + 7, 674, x + 7, 790, 'rgba(138,106,69,.3)', 2);
  }

  fillRR(ctx, 252, 692, gapL - 252, 16, 4, '#dcc394', '#8a6a45', 3);
  fillRR(ctx, 252, 760, gapL - 252, 16, 4, '#dcc394', '#8a6a45', 3);
  fillRR(ctx, gapR, 692, 1000 - gapR, 16, 4, '#dcc394', '#8a6a45', 3);
  fillRR(ctx, gapR, 760, 1000 - gapR, 16, 4, '#dcc394', '#8a6a45', 3);

  function post(x) {
    fillRR(ctx, x - 10, 640, 20, 166, 5, '#dcc394', '#8a6a45', 3);
    poly(ctx, [[x - 10, 642], [x, 626], [x + 10, 642]], '#dcc394', '#8a6a45', 3);
    circ(ctx, x, 680, 3, '#7a4a2c');
    circ(ctx, x, 760, 3, '#7a4a2c');
  }
  post(gapL);
  post(gapR);

  function gatePanel() {
    ctx.fillStyle = '#e8d3a8';
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const x = i * 44;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 11, -18);
      ctx.lineTo(x + 22, 0);
      ctx.lineTo(x + 22, 120);
      ctx.lineTo(x, 120);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      line(ctx, x + 7, 10, x + 7, 108, 'rgba(138,106,69,.3)', 2);
    }
    fillRR(ctx, 0, 24, 176, 14, 4, '#dcc394', '#8a6a45', 3);
    fillRR(ctx, 0, 78, 176, 14, 4, '#dcc394', '#8a6a45', 3);
    line(ctx, 4, 8, 172, 112, 'rgba(138,106,69,.58)', 7);
    circ(ctx, 160, 58, 5, '#7a4a2c');
  }

  if (!changed) {
    ctx.save();
    ctx.translate(600, 680);
    gatePanel();
    ctx.restore();
    circ(ctx, gapL + 14, 720, 5, '#7a4a2c', '#4e2f1c', 2);
    circ(ctx, gapL + 14, 778, 5, '#7a4a2c', '#4e2f1c', 2);
  } else {
    fillRR(ctx, gapL + 6, 792, gapR - gapL - 12, 8, 4, 'rgba(78,47,28,.16)');
    line(ctx, gapL + 18, 796, gapR - 16, 800, 'rgba(78,47,28,.25)', 3);
    for (let i = 0; i < 4; i += 1) {
      line(ctx, 620 + i * 44, 790, 624 + i * 44, 778, '#5f9a45', 3);
      line(ctx, 624 + i * 44, 790, 628 + i * 44, 780, '#6fa84f', 3);
    }
  }
}

function drawGardenOpenGate(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(608, 800);
  ctx.quadraticCurveTo(710, 824, 812, 792);
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.translate(814, 672);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#e8d3a8';
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i += 1) {
    const x = i * 42;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 11, -18);
    ctx.lineTo(x + 22, 0);
    ctx.lineTo(x + 22, 120);
    ctx.lineTo(x, 120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    line(ctx, x + 7, 10, x + 7, 108, 'rgba(138,106,69,.3)', 2);
  }
  fillRR(ctx, 0, 24, 168, 14, 4, '#dcc394', '#8a6a45', 3);
  fillRR(ctx, 0, 78, 168, 14, 4, '#dcc394', '#8a6a45', 3);
  line(ctx, 4, 8, 164, 112, 'rgba(138,106,69,.58)', 7);
  circ(ctx, 154, 58, 5, '#7a4a2c');
  fillRR(ctx, 6, 50, 10, 18, 3, '#8a6a45');
  ctx.restore();
}

function drawGardenPath(ctx) {
  const stones = [
    [636, 822, 46, 22, -0.1],
    [606, 874, 54, 26, 0.12],
    [572, 932, 60, 28, -0.06],
    [542, 992, 64, 30, 0.1],
    [510, 1054, 70, 32, -0.04],
    [674, 900, 40, 20, 0.2],
    [700, 960, 44, 21, -0.15],
  ];
  for (let i = 0; i < stones.length; i += 1) {
    const s = stones[i];
    ell(ctx, s[0], s[1], s[2], s[3], '#d9c9a8', '#a89472', 3, s[4]);
    ell(ctx, s[0] - s[2] * 0.2, s[1] - s[3] * 0.25, s[2] * 0.4, s[3] * 0.25, 'rgba(255,255,255,.22)');
  }
}

function drawGardenBush(ctx) {
  const blobs = [
    [786, 902, 62, 54],
    [850, 884, 70, 62],
    [918, 906, 64, 56],
    [966, 950, 46, 44],
    [804, 962, 54, 48],
  ];
  for (let i = 0; i < blobs.length; i += 1) {
    const b = blobs[i];
    ell(ctx, b[0], b[1], b[2], b[3], i % 2 === 0 ? '#5f9a45' : '#6fa84f', '#3e6f2e', 4);
  }
  for (let i = 0; i < 11; i += 1) {
    const x = 782 + ((i * 37) % 180);
    const y = 880 + ((i * 53) % 100);
    circ(ctx, x, y, 6, '#c93a3a', '#7a2424', 2);
    circ(ctx, x - 2, y - 2, 2, 'rgba(255,255,255,.45)');
  }
}

function drawGardenSunflowers(ctx, changed, t) {
  const heads = [
    [858, 654, 42, '#e0a53a'],
    [922, 604, 40, changed ? '#d95a86' : '#e0a53a'],
    [966, 678, 36, '#e0a53a'],
  ];
  for (let i = 0; i < heads.length; i += 1) {
    const h = heads[i];
    const baseX = h[0] - 8;
    ctx.save();
    ctx.strokeStyle = '#4e7a3a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, 900);
    ctx.quadraticCurveTo(baseX - 16, 790, h[0], h[1] + 10);
    ctx.stroke();
    ctx.restore();
    leaf(ctx, baseX - 20, 834, 28, 13, -0.6, '#5f9a45', '#3a5f2a');
    leaf(ctx, baseX + 12, 800, 26, 12, 0.6, '#6fa84f', '#3a5f2a');
    for (let petal = 0; petal < 12; petal += 1) {
      const a = (Math.PI * 2 * petal) / 12 + Math.sin(t * 0.7 + i) * 0.02;
      ell(ctx, h[0] + Math.cos(a) * h[2] * 0.82, h[1] + Math.sin(a) * h[2] * 0.82, h[2] * 0.36, h[2] * 0.2, h[3], '#8a5a1f', 2, a);
    }
    circ(ctx, h[0], h[1], h[2] * 0.48, '#6b4a2a', '#3a2418', 3);
    for (let dot = 0; dot < 9; dot += 1) {
      const a = (Math.PI * 2 * dot) / 9;
      circ(ctx, h[0] + Math.cos(a) * h[2] * 0.24, h[1] + Math.sin(a) * h[2] * 0.24, 2, '#c9a05a');
    }
  }
}

function drawGardenWateringCan(ctx, changed) {
  shadow(ctx, 196, 948, 74, 12, 0.18);
  const body = changed ? '#4f7ab8' : '#5a9a78';
  const dark = changed ? '#2f4f80' : '#35664e';
  fillRR(ctx, 132, 828, 116, 108, 18, body, dark, 4);
  ctx.beginPath();
  ctx.moveTo(238, 856);
  ctx.lineTo(304, 812);
  ctx.lineTo(320, 836);
  ctx.lineTo(248, 892);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 4;
  ctx.stroke();
  ell(ctx, 318, 822, 18, 9, body, dark, 3, -0.5);
  ctx.beginPath();
  ctx.arc(154, 872, 42, Math.PI * 0.55, Math.PI * 1.45);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 10;
  ctx.stroke();
  fillRR(ctx, 128, 834, 124, 18, 8, changed ? '#6f9ad8' : '#7fbfa0', dark, 3);
  fillRR(ctx, 140, 856, 100, 10, 5, 'rgba(255,255,255,.18)');
  line(ctx, 190, 838, 190, 928, 'rgba(30,50,60,.25)', 3);
  for (let i = 0; i < 4; i += 1) {
    circ(ctx, 330 + i * 4, 842 + i * 6, 3, 'rgba(110,190,220,.7)');
  }
}

function drawGardenButterfly(ctx, changed, t) {
  const flap = Math.sin(t * 4) * 0.18;
  const wing = changed ? '#b06ad8' : '#e08a3a';
  const wingDark = changed ? '#6b3a8a' : '#8a4a20';
  ctx.save();
  ctx.translate(730, 512);
  ell(ctx, -20, -8, 22, 14, wing, wingDark, 3, -0.4 + flap);
  ell(ctx, 20, -8, 22, 14, wing, wingDark, 3, 0.4 - flap);
  ell(ctx, -16, 12, 16, 11, wing, wingDark, 3, 0.35 + flap);
  ell(ctx, 16, 12, 16, 11, wing, wingDark, 3, -0.35 - flap);
  circ(ctx, -22, -8, 5, 'rgba(255,255,255,.5)');
  circ(ctx, 22, -8, 5, 'rgba(255,255,255,.5)');
  fillRR(ctx, -4, -16, 8, 34, 4, '#3a2418');
  line(ctx, -2, -16, -10, -30, '#3a2418', 2);
  line(ctx, 2, -16, 10, -30, '#3a2418', 2);
  circ(ctx, -11, -31, 2, '#3a2418');
  circ(ctx, 11, -31, 2, '#3a2418');
  ctx.restore();
}

function drawHarbor(ctx, variant, t) {
  const changed = variant === 1;
  ctx.fillStyle = grad(ctx, 0, 0, 0, 500, [
    [0, '#f8c98f'],
    [0.55, '#f6ad74'],
    [1, '#f4d3a2'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 500);

  glow(ctx, 812, 192, 190, 'rgba(255,236,160,.55)', 'rgba(255,236,160,.12)');
  circ(ctx, 812, 192, 64, '#ffe08a', '#e8a53a', 4);
  circ(ctx, 794, 174, 18, 'rgba(255,255,255,.5)');

  cloud(ctx, 286, 126, 0.85, 'rgba(255,244,225,.85)', 'rgba(244,190,150,.5)');
  cloud(ctx, 656, 86, 0.7, 'rgba(255,244,225,.8)', 'rgba(244,190,150,.45)');
  cloud(ctx, 470, 232, 0.5, 'rgba(255,240,220,.55)', 'rgba(244,180,140,.35)');

  drawGulls(ctx, changed, t);

  ctx.fillStyle = grad(ctx, 0, 470, 0, 860, [
    [0, '#5fa2b8'],
    [0.5, '#43879f'],
    [1, '#2d6a82'],
  ]);
  ctx.fillRect(0, 470, SCENE_W, 390);

  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 8; i += 1) {
    const y = 500 + i * 38;
    ctx.beginPath();
    for (let x = 0; x <= 1000; x += 20) {
      const yy = y + Math.sin((x / 70) + t * 1.2 + i) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = '#bfe8ef';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 12; i += 1) {
    const y = 500 + i * 26;
    const w = 70 - i * 3;
    fillRR(ctx, 812 - w / 2 + Math.sin(t * 1.5 + i) * 8, y, w, 5, 2, '#ffe6b0');
  }
  ctx.restore();

  ctx.fillStyle = '#7fa38a';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(80, 434, 190, 470);
  ctx.quadraticCurveTo(280, 498, 360, 486);
  ctx.lineTo(360, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();

  drawHarborLighthouse(ctx, changed, t);
  drawHarborBoatBack(ctx, t);
  drawHarborBoatFront(ctx, changed, t);
  drawHarborBuoy(ctx, changed);
  drawHarborFish(ctx, changed, t);
  drawHarborDock(ctx);
  drawHarborCargo(ctx, changed);
  drawHarborWaves(ctx, t);
}

function drawGulls(ctx, changed, t) {
  const gulls = [
    [402, 176, 1],
    [512, 228, 0.85],
    [612, 148, 1.1],
  ];
  for (let i = 0; i < gulls.length; i += 1) {
    if (changed && i === 1) continue;
    const g = gulls[i];
    const bob = Math.sin(t * 1.6 + i * 2) * 4;
    ctx.save();
    ctx.translate(g[0], g[1] + bob);
    ctx.scale(g[2], g[2]);
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-16, -16, 0, -2);
    ctx.quadraticCurveTo(16, -16, 30, 0);
    ctx.strokeStyle = '#4a3a30';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, 2);
    ctx.quadraticCurveTo(-12, -8, 0, 1);
    ctx.quadraticCurveTo(12, -8, 24, 2);
    ctx.strokeStyle = '#6b5848';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function drawHarborLighthouse(ctx, changed, t) {
  shadow(ctx, 170, 790, 130, 22, 0.2);
  for (let i = 0; i < 7; i += 1) {
    const x = 52 + i * 36;
    ell(ctx, x, 748 + (i % 2) * 16, 38, 22, i % 2 === 0 ? '#8a8a80' : '#767a72', '#5d5f58', 3);
  }

  ctx.beginPath();
  ctx.moveTo(108, 700);
  ctx.lineTo(136, 280);
  ctx.lineTo(196, 280);
  ctx.lineTo(224, 700);
  ctx.closePath();
  ctx.fillStyle = '#f2e3c2';
  ctx.fill();
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(108, 700);
  ctx.lineTo(136, 280);
  ctx.lineTo(196, 280);
  ctx.lineTo(224, 700);
  ctx.closePath();
  ctx.clip();
  const stripe = changed ? '#3aa6a0' : '#d9544d';
  fillRR(ctx, 100, 590, 132, 66, 0, '#d9544d');
  fillRR(ctx, 100, 470, 132, 66, 0, stripe);
  fillRR(ctx, 100, 350, 132, 60, 0, '#d9544d');
  ctx.restore();

  fillRR(ctx, 126, 272, 80, 26, 4, '#7a4a2c', '#4e2f1c', 3);
  fillRR(ctx, 136, 218, 60, 58, 5, '#ffe08a', '#8a5a1f', 4);
  fillRR(ctx, 144, 226, 44, 42, 3, 'rgba(255,246,200,.85)');
  line(ctx, 166, 226, 166, 268, '#8a5a1f', 3);
  line(ctx, 144, 246, 188, 246, '#8a5a1f', 3);
  ctx.beginPath();
  ctx.moveTo(126, 218);
  ctx.quadraticCurveTo(166, 176, 206, 218);
  ctx.closePath();
  ctx.fillStyle = '#b5473e';
  ctx.fill();
  ctx.strokeStyle = '#6b2f24';
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, 166, 180, 166, 156, '#4e2f1c', 4);
  circ(ctx, 166, 152, 5, '#ffd166');
  ctx.save();
  ctx.globalAlpha = 0.16 + Math.sin(t * 1.5) * 0.03;
  poly(ctx, [[136, 246], [196, 246], [330, 200], [330, 290]], '#fff4c0');
  poly(ctx, [[136, 246], [196, 246], [40, 330], [40, 220]], '#fff4c0');
  ctx.restore();
  glow(ctx, 166, 244, 90, 'rgba(255,238,170,.4)', 'rgba(255,238,170,.08)');

  fillRR(ctx, 148, 636, 36, 64, 10, '#6b4a2a', '#3a2418', 3);
  circ(ctx, 176, 668, 4, '#ffd166');
  fillRR(ctx, 146, 570, 34, 34, 5, '#9fd8e8', '#6b8a8a', 3);
  line(ctx, 163, 570, 163, 604, '#6b8a8a', 2);
}

function drawHarborBoatBack(ctx, t) {
  const bob = Math.sin(t * 1.4 + 1) * 4;
  ctx.save();
  ctx.translate(0, bob);
  ctx.beginPath();
  ctx.moveTo(292, 744);
  ctx.lineTo(470, 744);
  ctx.lineTo(446, 804);
  ctx.quadraticCurveTo(376, 820, 314, 802);
  ctx.closePath();
  ctx.fillStyle = '#8a5a36';
  ctx.fill();
  ctx.strokeStyle = '#4e2f1c';
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, 306, 766, 456, 766, 'rgba(78,47,28,.45)', 3);
  line(ctx, 390, 604, 390, 750, '#5a3520', 8);
  poly(ctx, [[398, 612], [398, 744], [472, 744]], '#f6ead0', '#b99a6a', 3);
  poly(ctx, [[382, 632], [382, 744], [318, 744]], '#f2d8a8', '#b99a6a', 3);
  line(ctx, 398, 612, 460, 716, 'rgba(185,154,106,.35)', 2);
  poly(ctx, [[390, 604], [390, 624], [352, 618]], '#e0664f', '#8a3a2e', 2);
  ctx.restore();
}

function drawHarborBoatFront(ctx, changed, t) {
  const bob = Math.sin(t * 1.2) * 5;
  ctx.save();
  ctx.translate(0, bob);
  ctx.beginPath();
  ctx.moveTo(546, 700);
  ctx.lineTo(806, 700);
  ctx.lineTo(776, 776);
  ctx.quadraticCurveTo(676, 806, 576, 774);
  ctx.closePath();
  ctx.fillStyle = '#8a5a36';
  ctx.fill();
  ctx.strokeStyle = '#4e2f1c';
  ctx.lineWidth = 5;
  ctx.stroke();
  line(ctx, 562, 728, 786, 728, 'rgba(78,47,28,.45)', 4);
  line(ctx, 584, 760, 768, 760, 'rgba(78,47,28,.3)', 3);
  fillRR(ctx, 656, 690, 34, 12, 4, '#a86a3f', '#4e2f1c', 2);

  line(ctx, 678, 394, 678, 706, '#5a3520', 9);
  poly(ctx, [[690, 420], [690, 686], [822, 686]], '#f6ead0', '#b99a6a', 4);
  poly(ctx, [[666, 448], [666, 682], [560, 682]], '#f2d8a8', '#b99a6a', 4);
  line(ctx, 690, 420, 808, 668, 'rgba(185,154,106,.35)', 3);
  line(ctx, 666, 448, 578, 668, 'rgba(185,154,106,.35)', 3);
  line(ctx, 690, 520, 768, 520, 'rgba(185,154,106,.4)', 3);
  line(ctx, 690, 600, 724, 600, 'rgba(185,154,106,.4)', 3);

  if (!changed) {
    circ(ctx, 726, 600, 26, 'rgba(255,255,255,.35)');
    star(ctx, 726, 600, 20, 8, 0.5, null, '#8a6a45');
    circ(ctx, 726, 600, 6, '#d9544d', '#8a2f2a', 2);
  }

  const flag = changed ? '#4f8fb8' : '#d9544d';
  poly(ctx, [[678, 402], [748, 420], [678, 442]], flag, '#3a2418', 3);
  line(ctx, 678, 394, 678, 446, '#3a2418', 4);
  poly(ctx, [[666, 682], [666, 700], [560, 700], [560, 682]], '#f2d8a8');
  ctx.restore();
}

function drawHarborBuoy(ctx, changed) {
  const bob = Math.sin(0.8) * 2;
  const stripe = changed ? '#e0a53a' : '#d9544d';
  const stripe2 = changed ? '#4f8fb8' : '#f6e7c6';
  ell(ctx, 160, 852, 42, 10, 'rgba(30,70,90,.3)');
  ctx.save();
  ctx.translate(160, 790 + bob);
  circ(ctx, 0, -38, 8, '#ffd166', '#8a5a1f', 3);
  fillRR(ctx, -30, -30, 60, 70, 14, stripe, '#5a3520', 4);
  fillRR(ctx, -31, -12, 62, 18, 2, stripe2);
  fillRR(ctx, 0, -30, 2, 70, 0, 'rgba(58,36,24,.35)');
  poly(ctx, [[-30, 40], [30, 40], [18, 58], [-18, 58]], '#7a4a2c', '#4e2f1c', 3);
  line(ctx, 0, 58, 0, 88, '#4e2f1c', 3);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.25;
  ell(ctx, 160, 872, 48, 8, '#bfe8ef');
  ctx.restore();
}

function drawHarborFish(ctx, changed, t) {
  if (changed) return;
  const splash = Math.sin(t * 2) * 3;
  ctx.save();
  ctx.translate(480, 800 + splash);
  ell(ctx, 0, 0, 42, 18, '#5fc3d8', '#2f7a90', 3, -0.5);
  poly(ctx, [[34, -4], [64, -20], [58, 6], [64, 24], [34, 8]], '#4fa8c4', '#2f7a90', 3);
  circ(ctx, -18, -6, 5, '#3a2418');
  circ(ctx, -19, -7, 2, '#f6e7c6');
  line(ctx, 0, -12, 10, -24, '#2f7a90', 2);
  line(ctx, 8, -10, 20, -20, '#2f7a90', 2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(220,246,250,.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(480, 824, 30, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(480, 824, 44, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i += 1) {
    circ(ctx, 436 + i * 22, 816 - (i % 2) * 10, 3, 'rgba(220,246,250,.8)');
  }
}

function drawHarborDock(ctx) {
  shadow(ctx, 500, 886, 520, 22, 0.25);
  ctx.fillStyle = grad(ctx, 0, 860, 0, 1090, [
    [0, '#a86a3f'],
    [1, '#7a4a2c'],
  ]);
  ctx.fillRect(0, 872, 1000, 218);
  for (let i = 0; i < 8; i += 1) {
    line(ctx, 0, 884 + i * 27, 1000, 884 + i * 27, 'rgba(78,47,28,.28)', 3);
  }
  for (let i = 0; i < 12; i += 1) {
    line(ctx, 30 + i * 86, 872, 30 + i * 86, 1090, 'rgba(78,47,28,.18)', 2);
  }
  ctx.fillStyle = '#c99657';
  ctx.fillRect(0, 868, 1000, 12);

  const posts = [70, 250, 430, 610, 790, 950];
  for (let i = 0; i < posts.length; i += 1) {
    const x = posts[i];
    fillRR(ctx, x - 16, 800, 32, 110, 7, '#6b4a2a', '#3a2418', 3);
    ell(ctx, x, 800, 16, 7, '#a86a3f', '#3a2418', 2);
    ctx.beginPath();
    ctx.arc(x, 842, 20, 0, Math.PI * 2);
    ctx.strokeStyle = '#d9c9a8';
    ctx.lineWidth = 4;
    ctx.stroke();
    line(ctx, x - 18, 852, x + 18, 862, '#d9c9a8', 4);
  }
  ctx.save();
  ctx.strokeStyle = '#e8d3a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(70, 812);
  ctx.quadraticCurveTo(250, 860, 430, 814);
  ctx.quadraticCurveTo(610, 770, 790, 818);
  ctx.stroke();
  ctx.restore();
}

function drawHarborCargo(ctx, changed) {
  fillRR(ctx, 700, 902, 74, 62, 5, '#8a5a36', '#4e2f1c', 4);
  line(ctx, 700, 932, 774, 932, 'rgba(78,47,28,.4)', 3);
  line(ctx, 718, 902, 718, 964, 'rgba(78,47,28,.3)', 3);
  line(ctx, 750, 902, 750, 964, 'rgba(78,47,28,.3)', 3);
  fillRR(ctx, 704, 906, 66, 10, 3, '#a86a3f');

  if (!changed) {
    ell(ctx, 812, 970, 54, 12, 'rgba(48,26,14,.25)');
    fillRR(ctx, 770, 858, 86, 108, 24, '#a86a3f', '#4e2f1c', 4);
    ctx.save();
    ctx.strokeStyle = 'rgba(78,47,28,.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) line(ctx, 782 + i * 20, 862, 782 + i * 20, 962, 'rgba(78,47,28,.35)', 3);
    ctx.restore();
    line(ctx, 770, 892, 856, 892, '#5a3520', 7);
    line(ctx, 770, 934, 856, 934, '#5a3520', 7);
    fillRR(ctx, 764, 880, 98, 16, 5, '#6b4a2a');
    fillRR(ctx, 764, 922, 98, 16, 5, '#6b4a2a');
    ell(ctx, 812, 858, 44, 12, '#c99657', '#4e2f1c', 3);
  } else {
    ell(ctx, 812, 970, 50, 10, 'rgba(48,26,14,.25)');
    fillRR(ctx, 764, 858, 96, 108, 6, '#b9823f', '#4e2f1c', 4);
    line(ctx, 764, 894, 860, 894, 'rgba(78,47,28,.45)', 4);
    line(ctx, 764, 930, 860, 930, 'rgba(78,47,28,.45)', 4);
    line(ctx, 764, 858, 860, 966, 'rgba(78,47,28,.4)', 5);
    line(ctx, 860, 858, 764, 966, 'rgba(78,47,28,.4)', 5);
    fillRR(ctx, 770, 864, 84, 12, 3, 'rgba(255,236,190,.22)');
    line(ctx, 812, 858, 812, 966, 'rgba(78,47,28,.3)', 3);
  }

  fillRR(ctx, 902, 916, 62, 48, 4, '#8a5a36', '#4e2f1c', 3);
  line(ctx, 902, 940, 964, 940, 'rgba(78,47,28,.4)', 3);
}

function drawHarborWaves(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let row = 0; row < 4; row += 1) {
    const y = 834 + row * 18;
    ctx.beginPath();
    for (let x = 0; x <= 1000; x += 24) {
      const yy = y + Math.sin(x / 48 + t * 1.8 + row) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = row % 2 === 0 ? '#c9eef2' : '#8fc9d8';
    ctx.lineWidth = row % 2 === 0 ? 4 : 2.5;
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 18; i += 1) {
    const x = 20 + ((i * 67) % 960);
    const y = 492 + ((i * 41) % 330);
    ctx.save();
    ctx.globalAlpha = 0.18;
    ell(ctx, x, y, 18 + (i % 3) * 6, 3, '#e6fbff');
    ctx.restore();
  }
}

export function drawScene(ctx, id, variant, time) {
  ctx.save();
  if (id === 'reading') drawReading(ctx, variant, time);
  else if (id === 'garden') drawGarden(ctx, variant, time);
  else drawHarbor(ctx, variant, time);
  ctx.restore();
}
