// Small canvas drawing primitives shared by the three scene painters and the HUD: rounded
// rectangles, circles, gradients, soft shadows, stars, clouds and a deterministic paper grain.
// Nothing here knows about the game rules; it is only ink on a page.

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Mulberry32: the same seed paints the same grain, so screenshots repeat exactly. */
export function rng(seed) {
  let a = seed | 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, width, stroke) {
  rr(ctx, x, y, w, h, r);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
}

export function fillCircle(ctx, x, y, r, fill) {
  circle(ctx, x, y, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(ctx, x, y, r, width, stroke) {
  circle(ctx, x, y, r);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rotation, 0, Math.PI * 2);
}

export function fillEllipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ellipse(ctx, x, y, rx, ry, rotation);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, width, stroke, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function strokePoly(ctx, points, width, stroke) {
  poly(ctx, points);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function linGrad(ctx, x0, y0, x1, y1, stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function radGrad(ctx, x, y, r0, r1, stops) {
  const gradient = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.18) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, rx);
  gradient.addColorStop(0, `rgba(48,30,16,${alpha})`);
  gradient.addColorStop(1, 'rgba(48,30,16,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.translate(-x, -y);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function starPath(ctx, cx, cy, outer, inner = outer * 0.46, rotation = -Math.PI / 2, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const angle = rotation + (i * Math.PI) / points;
    const radius = i % 2 === 0 ? outer : inner;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function star(ctx, cx, cy, outer, fill, rotation = -Math.PI / 2) {
  starPath(ctx, cx, cy, outer, outer * 0.46, rotation);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function cloud(ctx, cx, cy, size, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx - size * 0.62, cy + size * 0.14, size * 0.42, 0, Math.PI * 2);
  ctx.arc(cx - size * 0.18, cy - size * 0.2, size * 0.52, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.36, cy - size * 0.04, size * 0.44, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.72, cy + size * 0.18, size * 0.3, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.18, cy + size * 0.28, size * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function leaf(ctx, x, y, length, angle, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.42, length, 0);
  ctx.quadraticCurveTo(length * 0.5, length * 0.42, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (vein) {
    ctx.beginPath();
    ctx.moveTo(length * 0.08, 0);
    ctx.quadraticCurveTo(length * 0.5, -length * 0.04, length * 0.92, 0);
    ctx.strokeStyle = vein;
    ctx.lineWidth = Math.max(0.6, length * 0.045);
    ctx.stroke();
  }
  ctx.restore();
}

/** Sparse warm dots over a finished scene: the paper grain. Deterministic for a seed. */
export function paperGrain(ctx, w, h, seed, count = 230, alpha = 0.05) {
  const random = rng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = random() * w;
    const y = random() * h;
    const r = 0.4 + random() * 1.3;
    ctx.fillStyle = random() > 0.5 ? `rgba(90,58,30,${alpha})` : `rgba(255,250,236,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A soft vignette; keeps the eye on the middle of a panel. */
export function vignette(ctx, w, h, strength = 0.16) {
  const gradient = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.72);
  gradient.addColorStop(0, 'rgba(40,24,12,0)');
  gradient.addColorStop(1, `rgba(40,24,12,${strength})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}
