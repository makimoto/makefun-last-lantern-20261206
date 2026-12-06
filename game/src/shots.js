// The canonical run behind the four submitted screenshots: one fixed,
// seeded play of the game, driven entirely through the public game
// operations a player's clicks use (pointAt / select / activate /
// tick). Nothing in this file reaches into game state directly — every
// frame is a moment a real player can arrive at, in the order a real
// player arrives at it.
//
//   cover   the opening frame, hovering the lamp
//   jetty   the can just filled, Pip setting off back across the jetty
//   memory  wick trimmed, tank filled, Nona recalling the portrait as
//           she hands over her matches (Matches in the inventory band)
//   lit     Pip at the lamp, the match struck, the ferry passing

import { MAX_WALK_MS } from './config.js';

const SCRIPT = [
  ['hover', 'lamp'],
  ['frame', 'cover'],
  ['click', 'portrait'],
  ['select', 'key'],
  ['click', 'drawer'],
  ['click', 'jetty'],
  ['click', 'barrel'],
  ['hover', 'room'],
  ['click', 'room', 145],
  ['frame', 'jetty'],
  ['wait', MAX_WALK_MS + 240],
  ['select', 'scissors'],
  ['click', 'lamp'],
  ['select', 'oil'],
  ['click', 'lamp'],
  ['hover', 'nona'],
  ['click', 'nona'],
  ['frame', 'memory'],
  ['select', 'matches'],
  ['click', 'lamp', MAX_WALK_MS + 900],
  ['frame', 'lit'],
];

function runClock(game, totalMs) {
  let remaining = totalMs;
  while (remaining > 0) {
    const step = Math.min(16, remaining);
    game.tick(step);
    remaining -= step;
  }
}

export function replayShot(game, wanted) {
  if (!SCRIPT.some(([, name]) => name === wanted)) return false;
  for (const [kind, arg, waitOverride] of SCRIPT) {
    if (kind === 'frame') {
      if (arg === wanted) return true;
      continue;
    }
    if (kind === 'hover') game.pointAt(arg);
    else if (kind === 'select') game.select(arg);
    else if (kind === 'click') game.activate(arg);
    const wait = waitOverride !== undefined
      ? waitOverride
      : kind === 'click' ? MAX_WALK_MS + 260 : kind === 'wait' ? arg : 0;
    runClock(game, wait);
  }
  return false;
}
