// Neon Strikers — match bootstrap: loop, controls, shooting, passing.
// Wires the modules together, runs one tick per animation frame (unless a
// screenshot scene freezes the match), and keeps the scoreboard in sync.
import { VIEW_H, FIELD, GOAL_TOP, GOAL_BOTTOM, MATCH_LEN } from './config.js';
import { newMatch, resetForKickoff, applyScene } from './state.js';
import { stepBall, clampInside } from './physics.js';
import { runRivals, runSupport } from './ai.js';
import { paint } from './render.js';
import { bindControls } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('pitch');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const scene = params.get('shot') || '';
const seed = Number(params.get('seed') || 1) || 1;

const match = newMatch(seed);
const controls = bindControls(canvas);
let spaceWasHeld = false;

const el = {
  score: document.getElementById('scoreLine'),
  clock: document.getElementById('clockFace'),
  stamina: document.getElementById('staminaFill'),
  overlay: document.getElementById('endCard'),
  title: document.getElementById('endHeading'),
  text: document.getElementById('endLine'),
};

function refreshBoard() {
  el.score.textContent = `${match.homeGoals} - ${match.awayGoals}`;
  const left = Math.max(0, match.clock);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(Math.floor(left % 60)).padStart(2, '0');
  el.clock.textContent = `${mm}:${ss}`;
}

function showFullTime() {
  const h = match.homeGoals;
  const a = match.awayGoals;
  if (h > a) {
    el.title.textContent = 'You Win!';
    el.text.textContent = `Final score ${h} - ${a}. Brilliant finishing, striker!`;
  } else if (a > h) {
    el.title.textContent = 'Rivals Win';
    el.text.textContent = `Final score ${h} - ${a}. So close — run it back!`;
  } else {
    el.title.textContent = 'Draw!';
    el.text.textContent = `Final score ${h} - ${a}. Evenly matched — one more?`;
  }
  el.overlay.style.display = 'flex';
  sfx.whistle();
}

function finishMatch() {
  match.finished = true;
  match.clock = 0;
  refreshBoard();
  showFullTime();
}

function onGoal(side) {
  if (side === 'home') {
    match.homeGoals++;
    match.banner = 'GOAL!  YOU SCORE!';
  } else {
    match.awayGoals++;
    match.banner = 'GOAL!  RIVALS SCORE';
  }
  match.bannerFrames = 90;
  match.shakeFrames = 14;
  match.crowdBuzz = 150;
  match.kickoffPause = 90;
  refreshBoard();
  sfx.goal();
}

function nearestHomeToBall() {
  let best = 1;
  let bd = Infinity;
  for (let i = 1; i < 4; i++) {
    const d = (match.home[i].x - match.ball.x) ** 2 + (match.home[i].y - match.ball.y) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

// Release of Space fires the charged shot: a tap is weak, a full hold is
// fast and lifts the ball off the ground, aimed at the far corner.
function shoot(power) {
  if (match.finished || match.kickoffPause > 0) return;
  const p = match.home[match.controlled];
  const b = match.ball;
  if (Math.hypot(b.x - p.x, b.y - p.y) >= p.r + b.r + 14) return;
  const strength = Math.min(1, power / 45);
  const speed = 8 + strength * 7;
  const corner = match.away[0].y > VIEW_H / 2 ? GOAL_TOP + 22 : GOAL_BOTTOM - 22;
  const dx = FIELD.left + FIELD.width - b.x;
  const dy = corner - b.y;
  const len = Math.hypot(dx, dy) || 1;
  b.vx = (dx / len) * speed;
  b.vy = (dy / len) * speed;
  b.lift = strength;
  sfx.kick();
}

// A click passes to the teammate best aligned with the click direction,
// leading their run so the ball meets them, and marks the target.
function pass() {
  if (match.finished || match.kickoffPause > 0) return;
  const p = match.home[match.controlled];
  const b = match.ball;
  if (Math.hypot(b.x - p.x, b.y - p.y) > p.r + b.r + 14) return;
  let target = -1;
  let best = -Infinity;
  for (let i = 1; i < 4; i++) {
    if (i === match.controlled) continue;
    const along = (match.home[i].x - p.x) * (controls.pointer.x - p.x)
      + (match.home[i].y - p.y) * (controls.pointer.y - p.y);
    if (along > best) {
      best = along;
      target = i;
    }
  }
  if (target < 0) return;
  const mate = match.home[target];
  const rx = mate.x + mate.vx * 10;
  const ry = mate.y + mate.vy * 10;
  const dx = rx - b.x;
  const dy = ry - b.y;
  const len = Math.hypot(dx, dy) || 1;
  b.vx = (dx / len) * 8;
  b.vy = (dy / len) * 8;
  match.passMarker = { x: rx, y: ry, frames: 30 };
  match.controlled = target;
  sfx.kick();
}

function tick() {
  const m = match;
  m.frame++;
  if (m.finished) return;
  if (m.kickoffPause > 0) {
    m.kickoffPause--;
    if (m.kickoffPause === 0) resetForKickoff(m);
    return;
  }
  m.clock -= 1 / 60;
  if (m.clock <= 0) {
    finishMatch();
    return;
  }
  if (Math.floor(m.clock * 60) % 60 === 0) refreshBoard();
  if (m.bannerFrames > 0) m.bannerFrames--;
  if (m.shakeFrames > 0) m.shakeFrames--;
  if (m.crowdBuzz > 0) m.crowdBuzz--;
  if (m.passMarker) {
    m.passMarker.frames--;
    if (m.passMarker.frames <= 0) m.passMarker = null;
  }
  m.charging = controls.charge.held;
  m.chargeFrames = controls.charge.frames;
  if (controls.charge.held) controls.charge.frames = Math.min(60, controls.charge.frames + 1);
  if (spaceWasHeld && !controls.charge.held) {
    shoot(controls.charge.frames);
    controls.charge.frames = 0;
  }
  spaceWasHeld = controls.charge.held;

  m.controlled = nearestHomeToBall();
  const p = m.home[m.controlled];
  const k = controls.keys;
  const mx = ((k.d || k.arrowright) ? 1 : 0) - ((k.a || k.arrowleft) ? 1 : 0);
  const my = ((k.s || k.arrowdown) ? 1 : 0) - ((k.w || k.arrowup) ? 1 : 0);
  const len = Math.hypot(mx, my) || 1;
  const moving = mx !== 0 || my !== 0;
  // Sprinting drains stamina; resting regens it; an empty bar means no sprint.
  const sprinting = !!k.shift && moving;
  if (sprinting && p.energy > 0) p.energy = Math.max(0, p.energy - 0.9);
  else p.energy = Math.min(100, p.energy + 0.45);
  for (const q of [...m.home, ...m.away]) {
    if (q !== p) q.energy = Math.min(100, (q.energy || 100) + 0.3);
  }
  const boost = sprinting && p.energy > 0 ? 1.55 : 1;
  p.vx = moving ? (mx / len) * 3.4 * boost : p.vx * 0.7;
  p.vy = moving ? (my / len) * 3.4 * boost : p.vy * 0.7;
  if (controls.pointer.clicked) {
    controls.pointer.clicked = false;
    pass();
  }

  runRivals(m, () => sfx.kick());
  runSupport(m);

  for (const q of [...m.home, ...m.away]) {
    q.x += q.vx;
    q.y += q.vy;
    clampInside(q);
  }

  const outcome = stepBall(m);
  if (outcome.goal) {
    onGoal(outcome.goal);
    return;
  }
  if (outcome.thump) sfx.kick();
}

function frame() {
  if (!scene) tick(); // screenshot scenes stay frozen for a stable shot
  paint(g, match);
  if (match.frame % 12 === 0 && el.stamina) {
    const pct = match.home[match.controlled].energy || 100;
    el.stamina.style.width = `${pct}%`;
    el.stamina.style.background = pct > 35 ? '#4ade80' : '#f87171';
  }
  requestAnimationFrame(frame);
}

// Play Again: a fresh match, same seed, clock back to 2:00.
function restartMatch() {
  const fresh = newMatch(seed);
  Object.assign(match, fresh);
  match.homeGoals = 0;
  match.awayGoals = 0;
  match.clock = MATCH_LEN;
  el.overlay.style.display = 'none';
  refreshBoard();
  sfx.whistle();
}
window.restartMatch = restartMatch;

applyScene(match, scene);
if (scene === 'end') showFullTime();
refreshBoard();
frame();
