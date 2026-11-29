// Lullock: the bedtime puzzle that dims you to sleep.
// Tunables that shape the whole session's gentle pace and palette.

export const CONFIG = {
  // Canvas
  width: 1200,
  height: 800,

  // Session arc (seconds): bright start, dimming, then the breathing cue.
  puzzleDuration: 150,        // seconds of rotating puzzle before the breathing cue
  breatheCycles: 3,           // 4 s in, 4 s out each cycle
  breatheSeconds: 8,          // per cycle
  fadeSeconds: 4,             // gentle fade from puzzle to breathing scene

  // Puzzle: one ring of 8 wedge shards that must be rotated into place.
  wedges: 8,
  // How much each shard is offset at start, in radians, from its solved angle.
  maxOffset: Math.PI * 1.25,
  // Rotation per mouse drag pixel / per arrow-key press.
  dragRadiansPerPixel: 0.006,
  keyRadians: Math.PI / 32,
  // The whole ring also drifts very slowly on its own: gentle pace, never fast.
  idleDrift: 0.02,            // radians per second of a loose shard's slow drift
  // A shard that is within this angle of home eases itself in (settle).
  settleRadians: 0.06,
  settleSpeed: 0.35,          // radians per second easing into place

  // Palette: soft, low-contrast, always readable. Floor of ~RGB 12 when dark.
  light: {
    bg: [216, 209, 199],
    ring: [92, 84, 96],
    shard: [148, 138, 128],
    shardEdge: [70, 64, 74],
    home: [178, 168, 156],
    text: [74, 68, 78],
  },
  dark: {
    bg: [18, 17, 24],         // never full black
    ring: [74, 70, 86],
    shard: [96, 90, 104],
    shardEdge: [128, 122, 138],
    home: [58, 54, 70],
    text: [176, 170, 182],
  },

  // Ambient sound: two soft oscillators whose gain fades with the session.
  audioBaseGain: 0.05,
};
