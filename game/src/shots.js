// The canonical run behind the four screenshots: one fixed, seeded play
// of the game, driven entirely through the same public game operations a
// player's clicks use (pointAt / select / activate / tick). There is no
// screenshot-only state anywhere in this file — every frame below is a
// moment a real player can reach, in the order a real player reaches it.
//
//   cover   the opening, hovering the lamp
//   jetty   the oil can just filled, Pip setting off back across the jetty
//   memory  wick trimmed and tank filled, Nona remembering the portrait
//           and handing over her matches (Matches visible in inventory)
//   lit     Pip at the lamp, match struck, the ferry passing the window

import { MAX_WALK_MS } from './config.js';

const CANONICAL_RUN = [
  { hover: 'lamp' },
  { frame: 'cover' },
  { click: 'portrait' },
  { select: 'key' },
  { click: 'drawer' },
  { click: 'jetty' },
  { click: 'barrel' },
  { hover: 'room' },
  { click: 'room', wait: 145 },
  { frame: 'jetty' },
  { wait: MAX_WALK_MS + 240 },
  { select: 'scissors' },
  { click: 'lamp' },
  { select: 'oil' },
  { click: 'lamp' },
  { hover: 'nona' },
  { click: 'nona' },
  { frame: 'memory' },
  { select: 'matches' },
  { click: 'lamp', wait: MAX_WALK_MS + 900 },
  { frame: 'lit' },
];

export function replayShot(game, frameName) {
  if (!CANONICAL_RUN.some((step) => step.frame === frameName)) return false;
  for (const step of CANONICAL_RUN) {
    if (step.frame === frameName) return true;
    if (step.hover) game.pointAt(step.hover);
    if (step.select) game.select(step.select);
    if (step.click) game.activate(step.click);
    const delay = step.wait ?? (step.click ? MAX_WALK_MS + 260 : 0);
    for (let elapsed = 0; elapsed < delay; elapsed += 16) {
      game.tick(Math.min(16, delay - elapsed));
    }
  }
  return false;
}
