// Input: slow mouse drags rotate the ring one wedge at a time; arrow keys nudge
// gently. No fast action anywhere.
import { CONFIG } from './config.js';
import { PHASE_BREATHE, wedgeAt } from './world.js';

export const ACTION_NUDGE_LEFT = 'nudge_left';
export const ACTION_NUDGE_RIGHT = 'nudge_right';

export function createInput(canvas, world, onAction) {
  let drag = null;

  function ringCentre() {
    return { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 - 20 };
  }
  function radius() {
    return Math.min(canvas.clientWidth, canvas.clientHeight) * 0.36;
  }

  function angleAt(e) {
    const rect = canvas.getBoundingClientRect();
    const c = ringCentre();
    return Math.atan2(e.clientY - rect.top - c.y, e.clientX - rect.left - c.x);
  }

  function pickWedge(e) {
    const rect = canvas.getBoundingClientRect();
    const c = ringCentre();
    const dx = e.clientX - rect.left - c.x;
    const dy = e.clientY - rect.top - c.y;
    if (Math.hypot(dx, dy) > radius() * 1.15) return null;
    return wedgeAt(world, angleAt(e));
  }

  function down(e) {
    if (world.phase === PHASE_BREATHE) return;
    const picked = pickWedge(e);
    if (picked) {
      drag = { index: picked.index, last: angleAt(e) };
      canvas.style.cursor = 'grabbing';
      e.preventDefault();
    }
  }
  function move(e) {
    if (!drag) return;
    const a = angleAt(e);
    let d = a - drag.last;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const w = world.wedges[drag.index];
    w.angle += d * (CONFIG.dragRadiansPerPixel > 0 ? 1 : 1);
    w.angle = ((w.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    drag.last = a;
    e.preventDefault();
  }
  function up() {
    drag = null;
    canvas.style.cursor = 'grab';
  }

  function key(e) {
    if (e.key === 'ArrowLeft') onAction(ACTION_NUDGE_LEFT);
    else if (e.key === 'ArrowRight') onAction(ACTION_NUDGE_RIGHT);
    else return;
    e.preventDefault();
  }

  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('keydown', key);
  canvas.style.cursor = 'grab';

  return {
    release() {
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', key);
    },
    activeDrag() {
      return drag;
    },
  };
}
