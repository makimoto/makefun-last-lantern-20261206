// Entry point and game orchestration: owns the mutable game state
// (story, inventory, puzzles, walker, scene, clock), routes pointer and
// keyboard input into it, and runs the render loop. When a ?shot= frame
// is requested it instead replays the canonical run (shots.js) and flags
// readiness for the screenshot harness, without wiring live input.

import { STAGE_WIDTH, STAGE_HEIGHT, PICKUP_BANNER_MS } from './config.js';
import { SCENES } from './scenes.js';
import { createStory } from './story.js';
import { createInventory } from './inventory.js';
import { createPuzzles } from './puzzles.js';
import { createWalker } from './walk.js';
import { createAudio } from './audio.js';
import { loadArt, createRenderer } from './render.js';
import { replayShot } from './shots.js';

const width = STAGE_WIDTH;
const height = STAGE_HEIGHT;

export function createGame(playSound) {
  let story;
  let inventory;
  let puzzles;
  let walker;
  let scene;
  let time;
  let changedAt;
  let litAt;
  let hover;
  let banner;

  function restart() {
    story = createStory();
    inventory = createInventory();
    puzzles = createPuzzles(story, inventory);
    scene = 'room';
    walker = createWalker(SCENES.room.start);
    time = 0;
    changedAt = -Infinity;
    litAt = null;
    hover = null;
    banner = null;
  }

  function travelTo(nextScene) {
    scene = nextScene;
    walker.place(SCENES[scene].entrance);
    changedAt = time;
    hover = null;
    banner = null;
    playSound('exit');
  }

  function activate(id, instant = false) {
    if (story.lit) return;
    const hotspot = SCENES[scene].hotspots[id];
    if (!hotspot) return;
    if (instant && hotspot.exit) {
      travelTo(hotspot.exit);
      return;
    }
    const itemInHand = inventory.selected;
    walker.go(hotspot.walk, () => {
      if (hotspot.exit) {
        travelTo(hotspot.exit);
        return;
      }
      const outcome = puzzles.interact(id, itemInHand);
      if (outcome.item) banner = { item: outcome.item, until: time + PICKUP_BANNER_MS };
      if (story.lit) {
        litAt = time;
        hover = null;
        banner = null;
      }
      playSound(outcome.sound);
    });
  }

  function walkToPoint(x, y) {
    if (story.lit || y < 444) return;
    const targetX = Math.max(30, Math.min(width - 30, x));
    const targetY = Math.max(494, Math.min(height - 24, y));
    const face = Math.sign(targetX - walker.pose.x) || walker.pose.face;
    walker.go([targetX, targetY, face]);
  }

  function pointAt(id, point) {
    const hotspot = id && SCENES[scene].hotspots[id];
    if (story.lit || !hotspot) {
      hover = null;
      return;
    }
    const [x, y] = point ?? hotspot.mark;
    hover = { id, x, y };
  }

  function tick(milliseconds) {
    time += milliseconds;
    walker.tick(milliseconds);
    if (banner && time >= banner.until) banner = null;
  }

  restart();
  return {
    get story() { return story; },
    get inventory() { return inventory; },
    get puzzles() { return puzzles; },
    get walker() { return walker; },
    get scene() { return scene; },
    get time() { return time; },
    get changedAt() { return changedAt; },
    get litAt() { return litAt; },
    get hover() { return hover; },
    get banner() { return banner; },
    restart,
    activate,
    move: walkToPoint,
    pointAt,
    tick,
    select(item) { if (!story.lit) inventory.select(item); },
    cancelSelection() { inventory.clear(); },
  };
}

function wireInput(game, audio) {
  const stage = document.getElementById('scene');
  const targets = document.getElementById('hotspots');
  const itemStrip = document.getElementById('items');
  const endingCard = document.getElementById('ending');
  let sceneOfPreviousClick = null;

  const toStagePoint = (event) => {
    const bounds = stage.getBoundingClientRect();
    return [
      (event.clientX - bounds.left) / bounds.width * width,
      (event.clientY - bounds.top) / bounds.height * height,
    ];
  };

  stage.addEventListener('pointermove', (event) => {
    const target = event.target.closest('[data-hotspot]');
    game.pointAt(target?.dataset.hotspot, toStagePoint(event));
  });
  stage.addEventListener('pointerleave', () => game.pointAt(null));
  targets.addEventListener('focusin', (event) => {
    if (event.target.matches(':focus-visible')) game.pointAt(event.target.dataset.hotspot);
  });
  targets.addEventListener('focusout', () => game.pointAt(null));

  stage.addEventListener('click', (event) => {
    audio.unlock();
    if (game.story.lit) return; // the finale belongs to the ending card alone
    if (event.detail > 1 && sceneOfPreviousClick !== game.scene) return;
    sceneOfPreviousClick = game.scene;
    const id = event.target.closest('[data-hotspot]')?.dataset.hotspot;
    if (id) {
      game.pointAt(id, event.detail ? toStagePoint(event) : undefined);
      game.activate(id, event.detail > 1);
    } else {
      game.move(...toStagePoint(event));
    }
  });

  // Restarting is the ending card's job only, and never within the first
  // moments of the finale: a stray second click of the lighting double-
  // click must not be able to wipe the ending it just produced.
  endingCard.addEventListener('click', () => {
    if (game.litAt === null) return;
    if (performance.now() - endingShownAt < 900) return;
    game.restart();
  });

  itemStrip.addEventListener('click', (event) => {
    const item = event.target.closest('[data-item]')?.dataset.item;
    if (item) {
      audio.unlock();
      game.select(item);
    }
  });

  // The HUD shortcut does what its label says: it takes Pip to the lamp
  // with the matches in hand, exactly as selecting them manually would.
  document.getElementById('light').addEventListener('click', () => {
    audio.unlock();
    if (game.inventory.has('matches')) {
      if (game.inventory.selected !== 'matches') game.select('matches');
      game.activate('lamp');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') game.cancelSelection();
  });
}

let endingShownAt = 0;

function runLiveLoop(game, renderer) {
  let lastFrame = performance.now();
  const frame = (now) => {
    game.tick(Math.max(0, now - lastFrame));
    lastFrame = now;
    if (game.story.lit && endingShownAt === 0) endingShownAt = now;
    if (!game.story.lit) endingShownAt = 0;
    renderer.draw(game);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

async function start() {
  const params = new URLSearchParams(location.search);
  const requestedSeed = Number.parseInt(params.get('seed'), 10);
  const seed = Number.isFinite(requestedSeed) ? requestedSeed : 1;
  const audio = createAudio();
  const game = createGame(audio.play);
  const renderer = createRenderer(await loadArt(), seed);
  const isShotReplay = replayShot(game, params.get('shot'));

  renderer.draw(game);
  if (isShotReplay) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.__shotReady = true;
    }));
  } else {
    wireInput(game, audio);
    runLiveLoop(game, renderer);
  }
}

start().catch((error) => {
  document.getElementById('speaker').textContent = 'Pip';
  document.getElementById('line').textContent = 'The lighthouse artwork could not be loaded.';
  console.error(error);
});
