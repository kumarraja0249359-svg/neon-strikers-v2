// Neon Strikers — shared tuning for the match.
// One place holds every number the other modules agree on: the canvas size,
// the pitch rectangle, the goal mouth, the match length and the team colours.
export const VIEW_W = 960;
export const VIEW_H = 540;

export const FIELD = { left: 30, top: 30, width: 900, height: 480 };

export const GOAL_MOUTH = 140;
export const GOAL_TOP = (VIEW_H - GOAL_MOUTH) / 2;
export const GOAL_BOTTOM = (VIEW_H + GOAL_MOUTH) / 2;
export const GOAL_DEPTH = 14;

export const MATCH_LEN = 120; // seconds on the clock
export const BALL_R = 9;

export const SHIRT = { home: '#38bdf8', away: '#f87171' };
export const CROWD_COLOURS = ['#fbbf24', '#f472b6', '#a78bfa', '#34d399'];
