// Boot and the one slow loop for Lullock. Fixed 1/60 s steps, gentle drift,
// dimming scene, then the breathing cue and rest.
// ?seed=N fixes the puzzle layout. ?shot=start|mid|end stages that scene for a
// screenshot (paints twice, sets window.__shotReady, no loop).
import { CONFIG } from './config.js';
import { createRandom } from './random.js';
import { createWorld, stepWorld } from './world.js';
import { createInput, ACTION_NUDGE_LEFT, ACTION_NUDGE_RIGHT } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed));
const render = createRenderer(canvas);
const audio = createAudio();
let input = null;

function nudge(dir) {
  // Arrow keys nudge the first unsettled wedge very gently.
  const w = world.wedges.find((w) => !w.locked);
  if (!w) return;
  w.angle += dir === ACTION_NUDGE_LEFT ? -CONFIG.keyRadians : CONFIG.keyRadians;
}

function fit() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
}
window.addEventListener('resize', fit);
fit();

function beginInteraction() {
  if (!input) {
    input = createInput(canvas, world, nudge);
    audio.start();
  }
}
canvas.addEventListener('pointerdown', beginInteraction, { once: true });
window.addEventListener('keydown', beginInteraction, { once: true });

const shot = params.get('shot');
if (shot) {
  // Stage a scene deterministically for the maker's screenshots.
  const stage = { start: 2, mid: 75, end: CONFIG.puzzleDuration + CONFIG.fadeSeconds + 4 };
  world.t = stage[shot] ?? 0;
  if (shot === 'end') { world.phase = 'breathe'; world.breathePhase = 0.25; }
  for (const w of world.wedges) {
    const err = Math.atan2(Math.sin(w.home - w.angle), Math.cos(w.home - w.angle));
    w.angle += err * (shot === 'start' ? 0.85 : shot === 'mid' ? 0.5 : 1);
    if (shot === 'end') w.locked = true;
  }
  render(world); render(world);
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > MAX_FRAME) dt = MAX_FRAME;
    stepWorld(world, dt);
    render(world);
    audio.update(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
