// Neon Strikers — ball movement, bounces, player contact and goals.
// stepBall moves the ball one frame and reports what happened: a goal, or a
// hard touch worth a kick sound. Walls bounce; the goal mouths let it in.
import { FIELD, GOAL_TOP, GOAL_BOTTOM } from './config.js';

export function clampInside(p) {
  p.x = Math.max(FIELD.left + p.r, Math.min(FIELD.left + FIELD.width - p.r, p.x));
  p.y = Math.max(FIELD.top + p.r, Math.min(FIELD.top + FIELD.height - p.r, p.y));
}

function bumpPlayer(m, p) {
  const b = m.ball;
  const dx = b.x - p.x;
  const dy = b.y - p.y;
  const dist = Math.hypot(dx, dy);
  const min = p.r + b.r;
  if (dist === 0 || dist >= min) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  b.x = p.x + nx * min;
  b.y = p.y + ny * min;
  const shove = 3.2 + Math.hypot(p.vx, p.vy) * 0.9;
  b.vx = nx * shove + p.vx * 0.6;
  b.vy = ny * shove + p.vy * 0.6;
  return Math.hypot(p.vx, p.vy) > 2;
}

export function stepBall(m) {
  const b = m.ball;
  b.x += b.vx;
  b.y += b.vy;
  b.vx *= 0.985;
  b.vy *= 0.985;
  if (Math.abs(b.vx) < 0.05) b.vx = 0;
  if (Math.abs(b.vy) < 0.05) b.vy = 0;
  if (b.lift > 0) b.lift = Math.max(0, b.lift - 0.008);
  m.trail.push({ x: b.x, y: b.y });
  if (m.trail.length > 10) m.trail.shift();

  if (b.y - b.r < FIELD.top) {
    b.y = FIELD.top + b.r;
    b.vy = Math.abs(b.vy) * 0.8;
  }
  if (b.y + b.r > FIELD.top + FIELD.height) {
    b.y = FIELD.top + FIELD.height - b.r;
    b.vy = -Math.abs(b.vy) * 0.8;
  }
  if (b.x - b.r < FIELD.left) {
    if (b.y > GOAL_TOP && b.y < GOAL_BOTTOM) return { goal: 'away', thump: false };
    b.x = FIELD.left + b.r;
    b.vx = Math.abs(b.vx) * 0.8;
  }
  if (b.x + b.r > FIELD.left + FIELD.width) {
    if (b.y > GOAL_TOP && b.y < GOAL_BOTTOM) return { goal: 'home', thump: false };
    b.x = FIELD.left + FIELD.width - b.r;
    b.vx = -Math.abs(b.vx) * 0.8;
  }
  let hard = false;
  for (const p of [...m.home, ...m.away]) {
    if (bumpPlayer(m, p)) hard = true;
  }
  return { goal: null, thump: hard };
}
