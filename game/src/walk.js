// Pip's locomotion. One leg at a time; a new destination retargets him
// mid-stride. The stride eases at both ends, very long crossings fade
// him partway so the player is never left watching an empty room, and
// the queued arrival action fires the moment he stops — synchronously,
// if he was already standing on the spot.

import { WALK_SPEED, MAX_WALK_MS } from './config.js';

export function createWalker(startPose) {
  const pose = { x: 0, y: 0, face: 1, phase: 0, opacity: 1 };
  let segment = null;

  function standAt([px, py, face]) {
    pose.x = px;
    pose.y = py;
    pose.face = face;
    pose.phase = 0;
    pose.opacity = 1;
    segment = null;
  }

  function beginLeg([tx, ty, face], onArrive) {
    const runX = tx - pose.x;
    const runY = ty - pose.y;
    const distance = Math.hypot(runX, runY * 1.7);
    if (distance < 5) {
      standAt([tx, ty, face]);
      if (onArrive) onArrive();
      return;
    }
    if (Math.abs(runX) > 8) pose.face = Math.sign(runX);
    else pose.face = face;
    pose.opacity = 1;
    segment = {
      startX: pose.x,
      startY: pose.y,
      runX,
      runY,
      endX: tx,
      endY: ty,
      endFace: face,
      onArrive,
      elapsed: 0,
      span: Math.min(MAX_WALK_MS, Math.max(120, distance / WALK_SPEED)),
      fades: distance > 650,
    };
  }

  function advance(ms) {
    if (!segment) return;
    segment.elapsed += ms;
    const t = segment.elapsed / segment.span;
    if (t >= 1) {
      const done = segment;
      standAt([done.endX, done.endY, done.endFace]);
      if (done.onArrive) done.onArrive();
      return;
    }
    const smooth = t * t * (3 - 2 * t);
    const eased = t * (0.85 + 0.15 * smooth);
    pose.x = segment.startX + segment.runX * eased;
    pose.y = segment.startY + segment.runY * eased;
    pose.phase = segment.elapsed / 42;
    pose.opacity = segment.fades ? 0.2 + 0.8 * Math.min(1, Math.abs(t - 0.5) * 6) : 1;
  }

  standAt(startPose);
  return {
    pose,
    get leg() { return segment; },
    go: beginLeg,
    tick: advance,
    place: standAt,
  };
}
