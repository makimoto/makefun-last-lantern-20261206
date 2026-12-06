// Game orchestration. This module owns the one mutable state object —
// story, inventory, puzzle flags, walker, scene and clock — routes
// pointer and keyboard input into it, and drives the render loop.
// With a ?shot= parameter it instead replays the canonical run from
// shots.js and raises the readiness flag the screenshot harness waits
// for; live input is never wired in that mode.

import { STAGE_WIDTH as VIEW_W, STAGE_HEIGHT as VIEW_H, PICKUP_BANNER_MS } from './config.js';
import { SCENES } from './scenes.js';
import { createStory } from './story.js';
import { createInventory } from './inventory.js';
import { createPuzzles } from './puzzles.js';
import { createWalker } from './walk.js';
import { createAudio } from './audio.js';
import { loadArt, createRenderer } from './render.js';
import { replayShot } from './shots.js';

export function createGame(playSound) {
  const S = {};

  function resetWorld() {
    S.story = createStory();
    S.inventory = createInventory();
    S.puzzles = createPuzzles(S.story, S.inventory);
    S.scene = 'room';
    S.walker = createWalker(SCENES.room.start);
    S.time = 0;
    S.changedAt = -Infinity;
    S.litAt = null;
    S.hover = null;
    S.banner = null;
  }

  function changeScene(next) {
    S.scene = next;
    S.walker.place(SCENES[next].entrance);
    S.changedAt = S.time;
    S.hover = null;
    S.banner = null;
    playSound('exit');
  }

  function arriveAt(hotspot, heldItem) {
    if (hotspot.exit) {
      changeScene(hotspot.exit);
      return;
    }
    const outcome = S.puzzles.interact(hotspot.id, heldItem);
    if (outcome.item) S.banner = { item: outcome.item, until: S.time + PICKUP_BANNER_MS };
    if (S.story.lit) {
      S.litAt = S.time;
      S.hover = null;
      S.banner = null;
    }
    playSound(outcome.sound);
  }

  const game = {
    get story() { return S.story; },
    get inventory() { return S.inventory; },
    get puzzles() { return S.puzzles; },
    get walker() { return S.walker; },
    get scene() { return S.scene; },
    get time() { return S.time; },
    get changedAt() { return S.changedAt; },
    get litAt() { return S.litAt; },
    get hover() { return S.hover; },
    get banner() { return S.banner; },

    restart: resetWorld,

    activate(id, instant = false) {
      if (S.story.lit) return;
      const spot = SCENES[S.scene].hotspots[id];
      if (!spot) return;
      if (instant && spot.exit) {
        changeScene(spot.exit);
        return;
      }
      const heldItem = S.inventory.selected;
      S.walker.go(spot.walk, () => arriveAt({ ...spot, id }, heldItem));
    },

    move(x, y) {
      if (S.story.lit || y < 444) return;
      const tx = Math.max(30, Math.min(VIEW_W - 30, x));
      const ty = Math.max(494, Math.min(VIEW_H - 24, y));
      const facing = Math.sign(tx - S.walker.pose.x) || S.walker.pose.face;
      S.walker.go([tx, ty, facing]);
    },

    pointAt(id, point) {
      const spot = id && SCENES[S.scene].hotspots[id];
      if (S.story.lit || !spot) {
        S.hover = null;
        return;
      }
      const [hx, hy] = point ?? spot.mark;
      S.hover = { id, x: hx, y: hy };
    },

    tick(ms) {
      S.time += ms;
      S.walker.tick(ms);
      if (S.banner && S.time >= S.banner.until) S.banner = null;
    },

    select(item) {
      if (!S.story.lit) S.inventory.select(item);
    },

    cancelSelection() {
      S.inventory.clear();
    },
  };

  resetWorld();
  return game;
}

let endingShownAt = 0;

function wireInput(game, audio) {
  const stageEl = document.getElementById('scene');
  const layerEl = document.getElementById('hotspots');
  const stripEl = document.getElementById('items');
  const endingEl = document.getElementById('ending');
  let lastClickScene = null;

  function stagePoint(event) {
    const box = stageEl.getBoundingClientRect();
    return [
      (event.clientX - box.left) / box.width * VIEW_W,
      (event.clientY - box.top) / box.height * VIEW_H,
    ];
  }

  stageEl.addEventListener('pointermove', (event) => {
    const hit = event.target.closest('[data-hotspot]');
    game.pointAt(hit?.dataset.hotspot, stagePoint(event));
  });
  stageEl.addEventListener('pointerleave', () => game.pointAt(null));
  layerEl.addEventListener('focusin', (event) => {
    if (event.target.matches(':focus-visible')) game.pointAt(event.target.dataset.hotspot);
  });
  layerEl.addEventListener('focusout', () => game.pointAt(null));

  stageEl.addEventListener('click', (event) => {
    audio.unlock();
    // Once the lamp is lit the stage belongs to the ending card; and a
    // double-click carried over from the previous scene must not land.
    if (game.story.lit) return;
    if (event.detail > 1 && lastClickScene !== game.scene) return;
    lastClickScene = game.scene;
    const hit = event.target.closest('[data-hotspot]');
    if (hit) {
      game.pointAt(hit.dataset.hotspot, event.detail ? stagePoint(event) : undefined);
      game.activate(hit.dataset.hotspot, event.detail > 1);
    } else {
      game.move(...stagePoint(event));
    }
  });

  // Only the ending card restarts the game, and only once it has been
  // on screen a moment — the second click of the double-click that lit
  // the lamp must never be able to wipe the ending it just produced.
  endingEl.addEventListener('click', () => {
    if (game.litAt === null) return;
    if (performance.now() - endingShownAt < 900) return;
    game.restart();
  });

  stripEl.addEventListener('click', (event) => {
    const hit = event.target.closest('[data-item]');
    if (hit) {
      audio.unlock();
      game.select(hit.dataset.item);
    }
  });

  // The HUD shortcut honours its own label: Pip walks to the lamp with
  // the matches in hand, exactly as if they had been selected by hand.
  document.getElementById('light').addEventListener('click', () => {
    audio.unlock();
    if (!game.inventory.has('matches')) return;
    if (game.inventory.selected !== 'matches') game.select('matches');
    game.activate('lamp');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') game.cancelSelection();
  });
}

function runFrames(game, renderer) {
  let previous = performance.now();
  function frame(now) {
    game.tick(Math.max(0, now - previous));
    previous = now;
    endingShownAt = game.story.lit ? (endingShownAt || now) : 0;
    renderer.draw(game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function boot() {
  const query = new URLSearchParams(location.search);
  const seedParam = Number.parseInt(query.get('seed'), 10);
  const audio = createAudio();
  const game = createGame(audio.play);
  const renderer = createRenderer(await loadArt(), Number.isFinite(seedParam) ? seedParam : 1);

  const isShotReplay = replayShot(game, query.get('shot'));
  renderer.draw(game);
  if (isShotReplay) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.__shotReady = true;
    }));
  } else {
    wireInput(game, audio);
    runFrames(game, renderer);
  }
}

boot().catch((error) => {
  document.getElementById('speaker').textContent = 'Pip';
  document.getElementById('line').textContent = 'The lighthouse artwork could not be loaded.';
  console.error(error);
});
