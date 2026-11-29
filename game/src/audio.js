// Ambient sound from WebAudio oscillators only: two soft detuned sines whose
// gain fades down with the session. Nothing sudden, nothing startling.
import { CONFIG } from './config.js';
import { dimness, PHASE_BREATHE } from './world.js';

export function createAudio() {
  let ctx = null;
  let gain = null;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    // A low, warm drone: two sines a gentle interval apart, plus a very slow
    // tremolo so it breathes rather than hums flatly.
    for (const [freq, detune] of [[110, 0], [165, 4]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(gain);
      osc.start();
    }
  }

  return {
    // Called from a user gesture so the context is allowed to start.
    start() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    update(world) {
      if (!gain || !ctx) return;
      let level;
      if (world.phase === PHASE_BREATHE) {
        level = 0.15 * CONFIG.audioBaseGain;
      } else {
        // Fade down from base gain to near-silence across the session.
        level = CONFIG.audioBaseGain * (1 - dimness(world) * 0.9);
      }
      // Long linear ramps: never a jump in volume.
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 1.5);
    },
  };
}
