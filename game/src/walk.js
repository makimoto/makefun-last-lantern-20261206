// Pip's walking: a single leg at a time, retargetable mid-stride, with a
// gentle ease and a fade shortcut on very long crossings so the player is
// never left watching. Arrival fires the queued action the moment Pip
// stops — including synchronously when he is already standing there.

import { WALK_SPEED, MAX_WALK_MS } from './config.js';

export function createWalker(startPose) {
  const pose = { x: 0, y: 0, face: 1, phase: 0, opacity: 1 };
  let leg = null;

  function place([x, y, face]) {
    pose.x = x;
    pose.y = y;
    pose.face = face;
    pose.phase = 0;
    pose.opacity = 1;
    leg = null;
  }

  function go([x, y, face], onArrive) {
    const dx = x - pose.x;
    const dy = y - pose.y;
    const distance = Math.hypot(dx, dy * 1.7);
    if (distance < 5) {
      place([x, y, face]);
      onArrive?.();
      return;
    }
    pose.face = Math.abs(dx) > 8 ? Math.sign(dx) : face;
    pose.opacity = 1;
    leg = {
      fromX: pose.x, fromY: pose.y, dx, dy, x, y, face, onArrive,
      age: 0,
      duration: Math.min(MAX_WALK_MS, Math.max(120, distance / WALK_SPEED)),
      shortcut: distance > 650,
    };
  }

  function tick(deltaMs) {
    if (!leg) return;
    leg.age += deltaMs;
    const progress = leg.age / leg.duration;
    if (progress >= 1) {
      const arrived = leg;
      place([arrived.x, arrived.y, arrived.face]);
      arrived.onArrive?.();
      return;
    }
    const eased = progress * (0.85 + 0.15 * (3 - 2 * progress) * progress);
    pose.x = leg.fromX + leg.dx * eased;
    pose.y = leg.fromY + leg.dy * eased;
    pose.phase = leg.age / 42;
    pose.opacity = leg.shortcut
      ? 0.2 + 0.8 * Math.min(1, Math.abs(progress - 0.5) * 6)
      : 1;
  }

  place(startPose);
  return {
    pose,
    get leg() { return leg; },
    go,
    tick,
    place,
  };
}
