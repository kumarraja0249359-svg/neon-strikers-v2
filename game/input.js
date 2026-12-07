// Neon Strikers — keyboard and mouse state for the match.
// bindControls listens once and hands back live objects the loop reads:
// keys by lowercase key name, the pointer in canvas coordinates, and the
// Space-charge state (held, plus how many frames it has been held).
export function bindControls(canvas) {
  const keys = {};
  const pointer = { x: 0, y: 0, clicked: false };
  const charge = { held: false, frames: 0 };

  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') {
      e.preventDefault();
      if (!charge.held) {
        charge.held = true;
        charge.frames = 0;
      }
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    if (e.key === ' ') charge.held = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) * 960) / r.width;
    pointer.y = ((e.clientY - r.top) * 540) / r.height;
  });
  canvas.addEventListener('click', () => {
    pointer.clicked = true;
  });
  return { keys, pointer, charge };
}
