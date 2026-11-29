// World state for Lullock: one ring of 8 wedges that the player slowly rotates
// into place. There is no score, no timer and no fail state: wedges only ever
// ease toward home. The session advances through three phases.
import { CONFIG } from './config.js';

export const PHASE_PUZZLE = 'puzzle';
export const PHASE_FADE = 'fade';
export const PHASE_BREATHE = 'breathe';
export const PHASE_REST = 'rest';

const TWO_PI = Math.PI * 2;

function wrapAngle(a) {
  a = ((a % TWO_PI) + TWO_PI) % TWO_PI;
  return a > Math.PI ? a - TWO_PI : a;
}

export function createWorld(random) {
  const n = CONFIG.wedges;
  const wedges = [];
  for (let i = 0; i < n; i++) {
    const home = (i / n) * TWO_PI;
    // Each shard starts offset by a gentle random amount; the first wedge is
    // near home so the ring reads as almost-solved at first glance.
    const offset = i === 0 ? 0.15 + random() * 0.1 : random() * CONFIG.maxOffset;
    wedges.push({ home, angle: wrapAngle(home + offset), locked: false });
  }
  return {
    phase: PHASE_PUZZLE,
    t: 0,                 // session time in seconds
    wedges,
    drag: null,           // { index, lastAngle } while a drag is in progress
    breathePhase: 0,      // 0..1 within the current breathing cycle
    fadeProgress: 0,
  };
}

/** How dim the scene is, 0 (bright) to 1 (dark), eased across the puzzle. */
export function dimness(world) {
  const p = Math.min(1, world.t / CONFIG.puzzleDuration);
  return p * p * (3 - 2 * p); // smoothstep: gradual, never sudden
}

function stepWedges(world, dt) {
  for (const w of world.wedges) {
    if (world.drag && world.drag.index === world.wedges.indexOf(w)) continue;
    const err = wrapAngle(w.home - w.angle);
    if (Math.abs(err) < CONFIG.settleRadians) {
      // Close enough: ease gently into place, never snap.
      const step = Math.sign(err) * Math.min(Math.abs(err), CONFIG.settleSpeed * dt);
      w.angle = wrapAngle(w.angle + step);
      if (Math.abs(wrapAngle(w.home - w.angle)) < 1e-4) w.locked = true;
    } else {
      // A loose shard drifts very slowly on its own: gentle, never hurried.
      w.angle = wrapAngle(w.angle + CONFIG.idleDrift * dt);
    }
  }
}

export function stepWorld(world, dt) {
  world.t += dt;
  if (world.phase === PHASE_PUZZLE) {
    stepWedges(world, dt);
    if (world.t >= CONFIG.puzzleDuration) world.phase = PHASE_FADE;
  } else if (world.phase === PHASE_FADE) {
    stepWedges(world, dt);
    world.fadeProgress = Math.min(1, world.fadeProgress + dt / CONFIG.fadeSeconds);
    if (world.fadeProgress >= 1) world.phase = PHASE_BREATHE;
  } else if (world.phase === PHASE_BREATHE) {
    const cycle = (world.t - CONFIG.puzzleDuration - CONFIG.fadeSeconds) % CONFIG.breatheSeconds;
    world.breathePhase = cycle / CONFIG.breatheSeconds;
    if (world.t >= CONFIG.puzzleDuration + CONFIG.fadeSeconds + CONFIG.breatheCycles * CONFIG.breatheSeconds) {
      world.phase = PHASE_REST;
    }
  }
}

export function wedgesSettled(world) {
  return world.wedges.every((w) => w.locked);
}

/** The wedge under a screen angle (from the ring's centre). */
export function wedgeAt(world, angle) {
  const n = world.wedges.length;
  const idx = Math.round((((angle % TWO_PI) + TWO_PI) % TWO_PI) / (TWO_PI / n)) % n;
  return { wedge: world.wedges[idx], index: idx };
}
