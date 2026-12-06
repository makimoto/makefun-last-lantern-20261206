(() => {
  'use strict';

  const { maxWalkTime } = window.Lantern;

  const canonicalRun = [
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
    { wait: maxWalkTime + 240 },
    { select: 'scissors' },
    { click: 'lamp' },
    { select: 'oil' },
    { click: 'lamp' },
    { hover: 'nona' },
    { click: 'nona' },
    { frame: 'memory' },
    { click: 'nona', wait: 1460 },
    { frame: 'lit' },
  ];

  function replayShot(game, name) {
    if (!canonicalRun.some((step) => step.frame === name)) return false;
    for (const step of canonicalRun) {
      if (step.frame === name) return true;
      if (step.hover) game.pointAt(step.hover);
      if (step.select) game.select(step.select);
      if (step.click) game.activate(step.click);
      const delay = step.wait ?? (step.click ? maxWalkTime + 260 : 0);
      for (let elapsed = 0; elapsed < delay; elapsed += 16) {
        game.tick(Math.min(16, delay - elapsed));
      }
    }
    return false;
  }

  window.Lantern.replayShot = replayShot;
})();
