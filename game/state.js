// Neon Strikers — match state: squads, ball, clock, crowd and scene setups.
// A match is one plain object; the loop mutates it, the renderer reads it.
import {
  FIELD, VIEW_H, VIEW_W, MATCH_LEN, BALL_R, SHIRT,
} from './config.js';

// A squad of four: a goalkeeper plus three outfielders, each with a home
// spot it drifts back towards when it has nothing better to do.
function squad(shirt, attacksRight) {
  const anchor = attacksRight ? FIELD.left + 120 : FIELD.left + FIELD.width - 120;
  const keeperX = attacksRight ? FIELD.left + 26 : FIELD.left + FIELD.width - 26;
  const spots = [
    { x: keeperX, y: VIEW_H / 2, r: 15, keeper: true, no: 1 },
    { x: anchor, y: VIEW_H / 2 - 90, r: 13, keeper: false, no: 2 },
    { x: anchor, y: VIEW_H / 2 + 90, r: 13, keeper: false, no: 3 },
    { x: anchor + (attacksRight ? 110 : -110), y: VIEW_H / 2, r: 13, keeper: false, no: 9 },
  ];
  return spots.map((s) => ({
    ...s,
    shirt,
    attacksRight,
    vx: 0,
    vy: 0,
    homeX: s.x,
    homeY: s.y,
    energy: 100,
  }));
}

// A small seeded generator so the crowd dots sit in the same places every
// load with the same seed, keeping screenshots stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCrowd(seed) {
  const rnd = mulberry32(seed);
  const dots = [];
  for (let i = 0; i < 96; i++) {
    const edge = i % 4;
    const colour = ['#fbbf24', '#f472b6', '#a78bfa', '#34d399'][i % 4];
    let x;
    let y;
    if (edge === 0) {
      x = 16 + rnd() * (VIEW_W - 32);
      y = 6 + rnd() * 16;
    } else if (edge === 1) {
      x = 16 + rnd() * (VIEW_W - 32);
      y = VIEW_H - 22 + rnd() * 16;
    } else if (edge === 2) {
      x = 5 + rnd() * 16;
      y = 40 + rnd() * (VIEW_H - 80);
    } else {
      x = VIEW_W - 21 + rnd() * 16;
      y = 40 + rnd() * (VIEW_H - 80);
    }
    dots.push({ x, y, phase: rnd() * Math.PI * 2, colour });
  }
  return dots;
}

export function newMatch(seed = 1) {
  return {
    home: squad(SHIRT.home, true),
    away: squad(SHIRT.away, false),
    ball: { x: VIEW_W / 2, y: VIEW_H / 2, vx: 0, vy: 0, r: BALL_R, lift: 0 },
    homeGoals: 0,
    awayGoals: 0,
    clock: MATCH_LEN,
    finished: false,
    kickoffPause: 0,
    controlled: 3,
    trail: [],
    shakeFrames: 0,
    crowdBuzz: 0,
    banner: '',
    bannerFrames: 0,
    passMarker: null,
    charging: false,
    chargeFrames: 0,
    crowd: buildCrowd(seed),
    frame: 0,
  };
}

// After a goal, everyone goes back to their kickoff spots; the score stays.
export function resetForKickoff(m) {
  const fresh = newMatch(1);
  m.home = fresh.home;
  m.away = fresh.away;
  m.ball = fresh.ball;
  m.controlled = 3;
  m.trail = [];
  m.charging = false;
  m.chargeFrames = 0;
}

// Screenshot scenes: frozen tableaus the maker captures (?shot=…&seed=…).
// start is the default kickoff state, so only play and end need arranging.
export function applyScene(m, scene) {
  if (scene === 'play') {
    m.homeGoals = 1;
    m.awayGoals = 0;
    m.clock = 84;
    m.ball.x = VIEW_W * 0.68;
    m.ball.y = VIEW_H * 0.42;
    m.ball.vx = 6;
    m.ball.vy = 2.5;
    // Seed the motion trail behind the ball so the shot shows it at speed.
    m.trail = [];
    for (let i = 8; i >= 1; i--) {
      m.trail.push({ x: m.ball.x - i * 6, y: m.ball.y - i * 2.5 });
    }
    m.home[1].x = VIEW_W * 0.55;
    m.home[1].y = VIEW_H * 0.30;
    m.home[2].x = VIEW_W * 0.52;
    m.home[2].y = VIEW_H * 0.72;
    m.home[3].x = VIEW_W * 0.62;
    m.home[3].y = VIEW_H * 0.48;
    m.away[1].x = VIEW_W * 0.74;
    m.away[1].y = VIEW_H * 0.30;
    m.away[2].x = VIEW_W * 0.76;
    m.away[2].y = VIEW_H * 0.66;
    m.away[3].x = VIEW_W * 0.70;
    m.away[3].y = VIEW_H * 0.55;
    m.away[0].y = VIEW_H * 0.44;
  } else if (scene === 'end') {
    m.homeGoals = 2;
    m.awayGoals = 1;
    m.clock = 0;
    m.finished = true;
  }
}
