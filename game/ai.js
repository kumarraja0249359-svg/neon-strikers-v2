// Neon Strikers — rival pressing, keeper dives and supporting runs.
// The reds press the carrier, cut the lane to their goal and hold a shape;
// both keepers shadow the ball and dive at fast incoming shots. The blues
// off the ball push into open space ahead of it.
import { FIELD, VIEW_H, VIEW_W, GOAL_TOP, GOAL_BOTTOM } from './config.js';

function steer(p, tx, ty, pace) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 6) {
    p.vx = (dx / d) * pace;
    p.vy = (dy / d) * pace;
  } else {
    p.vx *= 0.8;
    p.vy *= 0.8;
  }
}

function rivalShot(m, p) {
  const b = m.ball;
  if (Math.hypot(b.x - p.x, b.y - p.y) >= p.r + b.r + 12) return false;
  const corner = Math.random() < 0.5 ? GOAL_TOP + 24 : GOAL_BOTTOM - 24;
  const dx = FIELD.left - b.x;
  const dy = corner - b.y;
  const len = Math.hypot(dx, dy) || 1;
  b.vx = (dx / len) * 10;
  b.vy = (dy / len) * 10;
  return true;
}

// A keeper shadows the ball along the line and dives — moves fast sideways —
// when a quick shot is heading for its goal.
function trackKeeper(m, keeper, attacksRight) {
  const b = m.ball;
  const danger = attacksRight
    ? b.vx < -6 && b.x < FIELD.left + 260
    : b.vx > 6 && b.x > FIELD.left + FIELD.width - 260;
  const pace = danger ? 4.6 : 2.4;
  const pull = danger ? 0.35 : 0.08;
  keeper.vy = Math.max(-pace, Math.min(pace, (b.y - keeper.y) * pull));
  keeper.vx = 0;
}

export function runRivals(m, onShoot) {
  const b = m.ball;
  const order = [1, 2, 3].sort((a, c) => {
    const da = (m.away[a].x - b.x) ** 2 + (m.away[a].y - b.y) ** 2;
    const db = (m.away[c].x - b.x) ** 2 + (m.away[c].y - b.y) ** 2;
    return da - db;
  });
  steer(m.away[order[0]], b.x, b.y, 2.7); // nearest presses the carrier
  const laneX = b.x + (FIELD.left - b.x) * 0.35;
  const laneY = b.y + (VIEW_H / 2 - b.y) * 0.35;
  steer(m.away[order[1]], laneX, laneY, 2.4); // cuts the lane to the blue goal
  const third = m.away[order[2]];
  steer(third, third.homeX + (b.x - VIEW_W / 2) * 0.25, third.homeY + (b.y - VIEW_H / 2) * 0.3, 1.9); // holds shape
  if (rivalShot(m, m.away[order[0]])) onShoot();
  trackKeeper(m, m.away[0], false);
  trackKeeper(m, m.home[0], true);
}

export function runSupport(m) {
  const b = m.ball;
  for (let i = 1; i < 4; i++) {
    if (i === m.controlled) continue;
    const lane = i === 1 ? VIEW_H * 0.28 : i === 2 ? VIEW_H * 0.72 : VIEW_H * 0.5;
    const tx = Math.max(FIELD.left + 60, Math.min(FIELD.left + FIELD.width - 120, b.x + 90 + (i - 2) * 40));
    const ty = lane + (b.y - VIEW_H / 2) * 0.15;
    steer(m.home[i], tx, ty, 1.8);
  }
}
