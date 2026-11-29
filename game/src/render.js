// Renderer: everything is drawn in code on one canvas. Soft low-contrast
// palette that lerps from light to dark as the session dims, then a breathing
// circle with in/out text. Nothing flashes or startles.
import { CONFIG } from './config.js';
import { dimness, PHASE_BREATHE, PHASE_FADE, PHASE_REST } from './world.js';

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}
function css(c, alpha = 1) {
  return alpha >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function palette(d) {
    return {
      bg: mix(CONFIG.light.bg, CONFIG.dark.bg, d),
      ring: mix(CONFIG.light.ring, CONFIG.dark.ring, d),
      shard: mix(CONFIG.light.shard, CONFIG.dark.shard, d),
      shardEdge: mix(CONFIG.light.shardEdge, CONFIG.dark.shardEdge, d),
      home: mix(CONFIG.light.home, CONFIG.dark.home, d),
      text: mix(CONFIG.light.text, CONFIG.dark.text, d),
    };
  }

  function drawRing(ctx, world, p, cx, cy, R) {
    const n = world.wedges.length;
    const inner = R * 0.52;
    ctx.save();
    // Home notches, faint, so the goal reads without urgency.
    for (const w of world.wedges) {
      ctx.beginPath();
      ctx.arc(cx, cy, inner - 10, w.home - 0.03, w.home + 0.03);
      ctx.strokeStyle = css(p.home, 0.9);
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
      const w = world.wedges[i];
      const span = (Math.PI * 2) / n;
      const a0 = w.angle + 0.012;
      const a1 = w.angle + span - 0.012;
      ctx.beginPath();
      ctx.arc(cx, cy, R, a0, a1);
      ctx.arc(cx, cy, inner, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = css(p.shard, w.locked ? 0.9 : 0.62);
      ctx.fill();
      ctx.strokeStyle = css(p.shardEdge, 0.55);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // A soft moon-like hub, purely decorative calm.
    ctx.beginPath();
    ctx.arc(cx, cy, inner * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = css(p.ring, 0.5);
    ctx.fill();
    ctx.restore();
  }

  function drawBreathing(ctx, world, p, cx, cy) {
    // 4 s in, 4 s out: a circle grows while inhaling, shrinks while exhaling.
    const half = world.breathePhase < 0.5;
    const t = half ? world.breathePhase * 2 : (world.breathePhase - 0.5) * 2;
    const eased = 0.5 - Math.cos(Math.PI * t) / 2; // smooth at both ends
    const r = 110 + eased * 90;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = css(p.shard, 0.35);
    ctx.fill();
    ctx.strokeStyle = css(p.shardEdge, 0.6);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = css(p.text, 0.85);
    ctx.font = '300 34px Georgia, serif';
    ctx.fillText(half ? 'breathe in' : 'breathe out', cx, cy - r - 44);
  }

  return function render(world) {
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    const d = dimness(world);
    const p = palette(d);
    ctx.fillStyle = css(p.bg);
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 - 20;
    const R = Math.min(w, h) * 0.36;

    if (world.phase === PHASE_BREATHE || world.phase === PHASE_REST) {
      drawBreathing(ctx, world, p, cx, cy);
    } else {
      drawRing(ctx, world, p, cx, cy, R);
      if (world.phase === PHASE_FADE) {
        // Cross-fade the breathing circle in over the ring, gently.
        ctx.save();
        ctx.globalAlpha = world.fadeProgress;
        drawBreathing(ctx, { ...world, breathePhase: 0.25 }, p, cx, cy);
        ctx.restore();
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = css(p.text, 0.7);
    ctx.font = '300 22px Georgia, serif';
    if (world.phase === PHASE_PUZZLE) {
      ctx.fillText('turn each shard home — slowly', cx, h - 44);
    } else {
      ctx.fillText('let the day go', cx, h - 44);
    }
    ctx.font = '300 18px Georgia, serif';
    ctx.fillStyle = css(p.text, 0.45);
    ctx.fillText('lullock', 60, 44);
  };
}
