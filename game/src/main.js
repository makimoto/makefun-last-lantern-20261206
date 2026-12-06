(() => {
  'use strict';

  const {
    width, height, pickupTime, scenes, createStory, createInventory, createPuzzles,
    createWalker, loadArt, createRenderer, createAudio, replayShot,
  } = window.Lantern;

  function createGame(playSound) {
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
      walker = createWalker(scenes.room.start);
      time = 0;
      changedAt = -Infinity;
      litAt = null;
      hover = null;
      banner = null;
    }

    function travel(next) {
      scene = next;
      walker.place(scenes[scene].entrance);
      changedAt = time;
      hover = null;
      banner = null;
      playSound('exit');
    }

    function activate(id, instant = false) {
      if (story.lit) return;
      const hotspot = scenes[scene].hotspots[id];
      if (!hotspot) return;
      if (instant && hotspot.exit) {
        travel(hotspot.exit);
        return;
      }
      const item = inventory.selected;
      walker.go(hotspot.walk, () => {
        if (hotspot.exit) {
          travel(hotspot.exit);
          return;
        }
        const result = puzzles.interact(id, item);
        if (result.item) banner = { item: result.item, until: time + pickupTime };
        if (story.lit) {
          litAt = time;
          hover = null;
          banner = null;
        }
        playSound(result.sound);
      });
    }

    function move(x, y) {
      if (story.lit || y < 444) return;
      const targetX = Math.max(30, Math.min(width - 30, x));
      const targetY = Math.max(494, Math.min(height - 24, y));
      const face = Math.sign(targetX - walker.pose.x) || walker.pose.face;
      walker.go([targetX, targetY, face]);
    }

    function pointAt(id, point) {
      const hotspot = scenes[scene].hotspots[id];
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
      move,
      pointAt,
      tick,
      select(item) { if (!story.lit) inventory.select(item); },
      cancelSelection() { inventory.clear(); },
    };
  }

  function play(game, renderer, audio) {
    const stage = document.getElementById('scene');
    const targets = document.getElementById('hotspots');
    const items = document.getElementById('items');
    let clickScene;
    let lastFrame = performance.now();

    function point(event) {
      const bounds = stage.getBoundingClientRect();
      return [
        (event.clientX - bounds.left) / bounds.width * width,
        (event.clientY - bounds.top) / bounds.height * height,
      ];
    }

    stage.addEventListener('pointermove', (event) => {
      const target = event.target.closest('[data-hotspot]');
      game.pointAt(target?.dataset.hotspot, point(event));
    });
    stage.addEventListener('pointerleave', () => game.pointAt(null));
    targets.addEventListener('focusin', (event) => {
      if (event.target.matches(':focus-visible')) game.pointAt(event.target.dataset.hotspot);
    });
    targets.addEventListener('focusout', () => game.pointAt(null));

    stage.addEventListener('click', (event) => {
      audio.unlock();
      if (event.detail > 1 && clickScene !== game.scene) return;
      clickScene = game.scene;
      if (game.story.lit) {
        game.restart();
        return;
      }
      const id = event.target.closest('[data-hotspot]')?.dataset.hotspot;
      if (id) {
        game.pointAt(id, event.detail ? point(event) : undefined);
        game.activate(id, event.detail > 1);
      } else {
        game.move(...point(event));
      }
    });

    items.addEventListener('click', (event) => {
      const item = event.target.closest('[data-item]')?.dataset.item;
      if (item) {
        audio.unlock();
        game.select(item);
      }
    });
    document.getElementById('light').addEventListener('click', () => {
      audio.unlock();
      game.cancelSelection();
      game.activate('nona');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') game.cancelSelection();
    });

    function frame(now) {
      game.tick(Math.max(0, now - lastFrame));
      lastFrame = now;
      renderer.draw(game);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  async function start() {
    const params = new URLSearchParams(location.search);
    const requestedSeed = Number.parseInt(params.get('seed'), 10);
    const seed = Number.isFinite(requestedSeed) ? requestedSeed : 1;
    const audio = createAudio();
    const game = createGame(audio.play);
    const renderer = createRenderer(await loadArt(), seed);
    const shot = replayShot(game, params.get('shot'));

    renderer.draw(game);
    if (shot) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.__shotReady = true;
      }));
    } else {
      play(game, renderer, audio);
    }
  }

  start().catch((error) => {
    document.getElementById('speaker').textContent = 'Pip';
    document.getElementById('line').textContent = 'The lighthouse artwork could not be loaded.';
    console.error(error);
  });
})();
