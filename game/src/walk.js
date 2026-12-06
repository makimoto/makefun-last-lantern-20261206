(() => {
  'use strict';

  const { walkSpeed, maxWalkTime } = window.Lantern;

  function createWalker(start) {
    const pose = { x: 0, y: 0, face: 1, phase: 0, opacity: 1 };
    let leg = null;
    place(start);

    function place([x, y, face]) {
      Object.assign(pose, { x, y, face, phase: 0, opacity: 1 });
      leg = null;
    }

    function go([x, y, face], arrive) {
      const dx = x - pose.x;
      const dy = y - pose.y;
      const distance = Math.hypot(dx, dy * 1.7);
      if (distance < 5) {
        place([x, y, face]);
        arrive?.();
        return;
      }

      pose.face = Math.abs(dx) > 8 ? Math.sign(dx) : face;
      pose.opacity = 1;
      leg = {
        startX: pose.x, startY: pose.y, dx, dy, x, y, face, arrive,
        age: 0, duration: Math.min(maxWalkTime, Math.max(120, distance / walkSpeed)),
        shortcut: distance > 650,
      };
    }

    function tick(delta) {
      if (!leg) return;
      leg.age += delta;
      const progress = leg.age / leg.duration;
      if (progress >= 1) {
        const { x, y, face, arrive } = leg;
        place([x, y, face]);
        arrive?.();
        return;
      }
      const distance = progress * (0.85 + 0.15 * (3 - 2 * progress) * progress);
      pose.x = leg.startX + leg.dx * distance;
      pose.y = leg.startY + leg.dy * distance;
      pose.phase = leg.age / 42;
      pose.opacity = leg.shortcut ? 0.2 + 0.8 * Math.min(1, Math.abs(progress - 0.5) * 6) : 1;
    }

    return {
      pose,
      get leg() { return leg; },
      go,
      tick,
      place,
    };
  }

  window.Lantern.createWalker = createWalker;
})();
