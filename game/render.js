// Neon Strikers — every pixel of the match: pitch, crowd, players, ball.
// paint draws one frame from the match state; it never steps the game.
import { FIELD, VIEW_W, VIEW_H, GOAL_TOP, GOAL_BOTTOM, GOAL_DEPTH } from './config.js';

function paintPitch(g) {
  g.fillStyle = '#0b1220';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.fillStyle = '#15803d';
  g.fillRect(FIELD.left, FIELD.top, FIELD.width, FIELD.height);
  for (let i = 0; i < 12; i += 2) {
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(FIELD.left + (i * FIELD.width) / 12, FIELD.top, FIELD.width / 12, FIELD.height);
  }
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 2.5;
  g.strokeRect(FIELD.left, FIELD.top, FIELD.width, FIELD.height);
  g.beginPath();
  g.moveTo(VIEW_W / 2, FIELD.top);
  g.lineTo(VIEW_W / 2, FIELD.top + FIELD.height);
  g.stroke();
  g.beginPath();
  g.arc(VIEW_W / 2, VIEW_H / 2, 62, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(VIEW_W / 2, VIEW_H / 2, 4, 0, Math.PI * 2);
  g.fill();
  g.strokeRect(FIELD.left, VIEW_H / 2 - 95, 110, 190);
  g.strokeRect(FIELD.left + FIELD.width - 110, VIEW_H / 2 - 95, 110, 190);
  g.strokeRect(FIELD.left, VIEW_H / 2 - 55, 48, 110);
  g.strokeRect(FIELD.left + FIELD.width - 48, VIEW_H / 2 - 55, 48, 110);
  g.fillStyle = '#e2e8f0';
  g.fillRect(FIELD.left - GOAL_DEPTH, GOAL_TOP, GOAL_DEPTH, GOAL_BOTTOM - GOAL_TOP);
  g.fillRect(FIELD.left + FIELD.width, GOAL_TOP, GOAL_DEPTH, GOAL_BOTTOM - GOAL_TOP);
  g.strokeStyle = '#e2e8f0';
  g.strokeRect(FIELD.left - GOAL_DEPTH, GOAL_TOP, GOAL_DEPTH, GOAL_BOTTOM - GOAL_TOP);
  g.strokeRect(FIELD.left + FIELD.width, GOAL_TOP, GOAL_DEPTH, GOAL_BOTTOM - GOAL_TOP);
  const corners = [
    [FIELD.left, FIELD.top, 0],
    [FIELD.left + FIELD.width, FIELD.top, Math.PI / 2],
    [FIELD.left + FIELD.width, FIELD.top + FIELD.height, Math.PI],
    [FIELD.left, FIELD.top + FIELD.height, -Math.PI / 2],
  ];
  for (const [cx, cy, a0] of corners) {
    g.beginPath();
    g.arc(cx, cy, 12, a0, a0 + Math.PI / 2);
    g.stroke();
  }
}

function paintCrowd(g, m) {
  for (const c of m.crowd) {
    const hop = m.crowdBuzz > 0 ? -Math.abs(Math.sin(m.frame * 0.35 + c.phase)) * 9 : 0;
    g.fillStyle = c.colour;
    g.beginPath();
    g.arc(c.x, c.y + hop, 3.2, 0, Math.PI * 2);
    g.fill();
  }
}

function paintPlayer(g, m, p, isControlled) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 3;
  g.fillStyle = p.shirt;
  g.beginPath();
  g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  g.fill();
  g.restore();
  if (isControlled) {
    const w = 34;
    const pct = (p.energy || 100) / 100;
    g.fillStyle = 'rgba(2,6,23,0.6)';
    g.fillRect(p.x - w / 2, p.y - p.r - 27, w, 5);
    g.fillStyle = pct > 0.35 ? '#4ade80' : '#f87171';
    g.fillRect(p.x - w / 2, p.y - p.r - 27, w * pct, 5);
    if (m.charging) {
      const pw = Math.min(1, m.chargeFrames / 45);
      const cw = 44;
      g.fillStyle = 'rgba(2,6,23,0.6)';
      g.fillRect(p.x - cw / 2, p.y + p.r + 10, cw, 6);
      g.fillStyle = pw > 0.66 ? '#f87171' : pw > 0.33 ? '#fbbf24' : '#4ade80';
      g.fillRect(p.x - cw / 2, p.y + p.r + 10, cw * pw, 6);
    }
    g.strokeStyle = '#fff';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(p.x, p.y - p.r - 16);
    g.lineTo(p.x - 6, p.y - p.r - 7);
    g.lineTo(p.x + 6, p.y - p.r - 7);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#0f172a';
  g.font = 'bold 11px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(p.no), p.x, p.y + 0.5);
  if (p.keeper) {
    g.fillStyle = '#fff';
    g.font = 'bold 9px Arial';
    g.fillText('GK', p.x, p.y - p.r - 9);
  }
}

function paintBall(g, m) {
  const b = m.ball;
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > 5) {
    for (let i = 0; i < m.trail.length; i++) {
      g.fillStyle = `rgba(255,255,255,${((i / m.trail.length) * 0.35).toFixed(2)})`;
      g.beginPath();
      g.arc(m.trail[i].x, m.trail[i].y, b.r * (0.4 + (0.6 * i) / m.trail.length), 0, Math.PI * 2);
      g.fill();
    }
  }
  const lift = (b.lift || 0) * 10;
  const r = b.r + (b.lift || 0) * 3;
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(b.x, b.y + b.r + 2, b.r * 0.8, 3, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 4;
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(b.x, b.y - lift, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.fillStyle = '#0f172a';
  g.beginPath();
  g.arc(b.x, b.y - lift, 3.2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(15,23,42,0.55)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(b.x, b.y - lift, 6, 0.4, 2.2);
  g.stroke();
}

export function paint(g, m) {
  g.clearRect(0, 0, VIEW_W, VIEW_H);
  g.save();
  if (m.shakeFrames > 0) {
    g.translate((Math.random() - 0.5) * m.shakeFrames, (Math.random() - 0.5) * m.shakeFrames);
  }
  paintPitch(g);
  paintCrowd(g, m);
  for (const p of m.home) paintPlayer(g, m, p, p === m.home[m.controlled] && !m.finished);
  for (const p of m.away) paintPlayer(g, m, p, false);
  paintBall(g, m);
  if (m.passMarker) {
    g.save();
    g.globalAlpha = m.passMarker.frames / 30;
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(m.passMarker.x, m.passMarker.y, 10, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(m.passMarker.x - 5, m.passMarker.y);
    g.lineTo(m.passMarker.x + 5, m.passMarker.y);
    g.moveTo(m.passMarker.x, m.passMarker.y - 5);
    g.lineTo(m.passMarker.x, m.passMarker.y + 5);
    g.stroke();
    g.restore();
  }
  g.restore();
  if (m.bannerFrames > 0) {
    g.save();
    g.globalAlpha = Math.min(1, m.bannerFrames / 40);
    g.fillStyle = '#fff';
    g.font = '800 44px Arial';
    g.textAlign = 'center';
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = 12;
    g.fillText(m.banner, VIEW_W / 2, 120);
    g.restore();
  }
  if (m.kickoffPause > 0 && !m.finished) {
    g.fillStyle = 'rgba(2,6,23,0.45)';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    g.fillStyle = '#fff';
    g.font = '800 34px Arial';
    g.textAlign = 'center';
    g.fillText('GOAL!  Kick-off...', VIEW_W / 2, VIEW_H / 2);
  }
}
