(() => {
  'use strict';

  const {
    width, height, scenes, items, createCursor, drawItemIcon, drawPip, drawNona,
  } = window.Lantern;

  async function loadArt() {
    const names = ['lamp-room', 'jetty', 'pip', 'nona'];
    const entries = await Promise.all(names.map(async (name) => {
      const image = new Image();
      image.src = `./art/${name}.webp`;
      await image.decode();
      return [name, image];
    }));
    return Object.fromEntries(entries);
  }

  function radial(ctx, x, y, radius, colors) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    colors.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    return gradient;
  }

  function weather(seed) {
    let value = seed >>> 0;
    function random() {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    }
    return {
      rain: Array.from({ length: 48 }, () => ({
        x: random() * width, y: random() * height, length: 6 + random() * 19,
        speed: 0.26 + random() * 0.38,
      })),
      embers: Array.from({ length: 13 }, () => ({
        x: 61 + random() * 88, rise: random(), light: 0.5 + random() * 1.4,
      })),
    };
  }

  function drawRain(ctx, time, rain) {
    ctx.strokeStyle = '#add5d72e';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const drop of rain) {
      const distance = time * drop.speed;
      const x = ((drop.x - distance * 0.47) % width + width) % width;
      const y = (drop.y + distance) % height;
      ctx.moveTo(x, y);
      ctx.lineTo(x - drop.length * 0.48, y + drop.length);
    }
    ctx.stroke();
  }

  function drawHearth(ctx, time, embers) {
    const flicker = 0.54 + Math.sin(time / 240) * 0.08 + Math.sin(time / 83) * 0.04;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = flicker;
    ctx.fillStyle = radial(ctx, 107, 397, 97, [
      [0, '#ff8c36a6'], [0.44, '#cc58194a'], [1, '#ab4a0900'],
    ]);
    ctx.fillRect(8, 300, 200, 196);
    ctx.fillStyle = '#ffd490';
    for (const ember of embers) {
      const age = (ember.rise + time / 2300) % 1;
      ctx.globalAlpha = Math.sin(age * Math.PI) * 0.68;
      ctx.fillRect(ember.x + Math.sin(age * 5) * 7, 407 - age * 58, ember.light, ember.light);
    }
    ctx.restore();
  }

  function drawFerry(ctx, time, litAt) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(795, 359);
    ctx.lineTo(797, 197);
    ctx.bezierCurveTo(800, 125, 859, 79, 927, 72);
    ctx.bezierCurveTo(997, 77, 1048, 107, 1064, 174);
    ctx.lineTo(1064, 361);
    ctx.closePath();
    ctx.clip();

    if (litAt === null) {
      const shimmer = 0.82 + Math.sin(time / 460) * 0.17;
      ctx.globalAlpha = shimmer;
      ctx.fillStyle = '#ffcf7c';
      ctx.shadowBlur = 7;
      ctx.shadowColor = '#ffbc58';
      ctx.fillRect(941, 289, 2.4, 2.5);
      ctx.fillRect(946, 290, 2, 2);
      ctx.fillRect(953, 288, 2.5, 2.5);
      ctx.restore();
      return;
    }

    const elapsed = time - litAt;
    const x = 898 + Math.min(99, elapsed / 18);
    const y = 307 + Math.sin(elapsed / 270) * 2;
    ctx.save();
    ctx.translate(x, y);

    ctx.strokeStyle = '#d0ddd688';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-72, 9);
    ctx.quadraticCurveTo(-6, 20, 58, 7);
    ctx.moveTo(-86, 16);
    ctx.quadraticCurveTo(-33, 23, 7, 16);
    ctx.stroke();

    ctx.fillStyle = '#10242b';
    ctx.strokeStyle = '#79938d';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-57, -5);
    ctx.lineTo(59, -5);
    ctx.lineTo(45, 9);
    ctx.lineTo(-50, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d0b385';
    ctx.fillRect(-39, -22, 66, 16);
    ctx.fillRect(-18, -32, 37, 10);
    ctx.fillStyle = '#253d3e';
    ctx.fillRect(-42, -24, 72, 3);
    ctx.fillRect(-21, -34, 42, 3);
    ctx.fillRect(-26, -30, 5, 10);
    ctx.fillRect(1, -45, 2, 13);

    ctx.shadowColor = '#ffd480';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#fff1b5';
    for (let i = 0; i < 7; i += 1) ctx.fillRect(-34 + i * 8, -17, 4.3, 5.5);
    ctx.fillRect(-13, -29, 12, 4);
    ctx.fillRect(5, -29, 11, 4);
    ctx.fillRect(1, -46, 3, 3);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 61, y - 49, 122, 62);
    ctx.clip();
    ctx.strokeStyle = '#193638';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(857, 257);
    ctx.lineTo(857, 360);
    ctx.moveTo(920, 249);
    ctx.lineTo(920, 359);
    ctx.moveTo(984, 238);
    ctx.lineTo(990, 361);
    ctx.moveTo(798, 277);
    ctx.lineTo(1066, 259);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawLamp(ctx, game) {
    const { time, litAt, puzzles } = game;
    const x = 604;
    const y = 236;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    if (litAt === null) {
      if (puzzles.trimmed) {
        ctx.fillStyle = radial(ctx, x, y, 19, [[0, '#f0c58b7a'], [1, '#c78f4100']]);
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }
      if (puzzles.filled) {
        ctx.strokeStyle = '#d2a56f72';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(x, 346, 106, 10, 0, 0.1, Math.PI - 0.1);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const age = time - litAt;
    const ignition = Math.min(1, 0.14 + age / 425);
    ctx.globalAlpha = ignition * (0.98 + Math.sin(age / 160) * 0.017);
    ctx.fillStyle = radial(ctx, x, y, 560, [
      [0, '#ffe3a3da'], [0.21, '#f1a43b79'], [0.56, '#cd751e36'], [1, '#9c591c00'],
    ]);
    ctx.fillRect(0, 0, width, height);

    const beam = ctx.createLinearGradient(x, 0, width, 0);
    beam.addColorStop(0, '#ffe2a886');
    beam.addColorStop(0.44, '#edb95b54');
    beam.addColorStop(1, '#f4be6717');
    ctx.save();
    ctx.filter = 'blur(12px)';
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(622, 211);
    ctx.lineTo(1210, 132);
    ctx.lineTo(1210, 309);
    ctx.lineTo(622, 267);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = radial(ctx, x, y, 128, [
      [0, '#fffbe3'], [0.18, '#fff7cbf6'], [0.4, '#ffcc65ce'],
      [0.75, '#eb9c3993'], [1, '#e8962800'],
    ]);
    ctx.fillRect(x - 128, y - 128, 256, 256);
    ctx.fillStyle = radial(ctx, x, y, 60, [
      [0, '#fffefa'], [0.22, '#fff6c9e8'], [1, '#ffbd5700'],
    ]);
    ctx.fillRect(x - 60, y - 60, 120, 120);

    ctx.translate(609, 543);
    ctx.scale(1, 0.18);
    ctx.fillStyle = radial(ctx, 0, 0, 333, [
      [0, '#f7ae4870'], [0.34, '#e2a64a52'], [1, '#b1762000'],
    ]);
    ctx.fillRect(-334, -334, 668, 668);
    ctx.restore();
  }

  function drawDestination(ctx, leg, time) {
    if (!leg) return;
    const pulse = 0.7 + Math.sin(time / 115) * 0.2;
    ctx.save();
    ctx.translate(leg.x, leg.y + 2);
    ctx.strokeStyle = '#ffe2a6';
    ctx.fillStyle = '#ffe2a6';
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(-4, -8);
    ctx.lineTo(0, -12);
    ctx.lineTo(4, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function hotspotButton(id, hotspot) {
    const button = document.createElement('button');
    button.className = 'hotspot';
    button.type = 'button';
    button.dataset.hotspot = id;
    const [x, y, w, h] = hotspot.rect;
    const [mx, my] = hotspot.mark;
    const dimensions = {
      left: x / width, top: y / height, width: w / width, height: h / height,
      'mark-x': (mx - x) / w, 'mark-y': (my - y) / h,
    };
    Object.entries(dimensions).forEach(([key, value]) => button.style.setProperty(`--${key}`, `${value * 100}%`));

    const marker = document.createElement('span');
    marker.className = 'marker';
    marker.setAttribute('aria-hidden', 'true');
    if (hotspot.exit) button.dataset.exit = id === 'room' ? 'left' : 'right';

    let caption;
    if (hotspot.caption) {
      caption = document.createElement('span');
      caption.className = `caption ${hotspot.caption}`;
      marker.append(caption);
    }
    button.append(marker);

    return { button, caption };
  }

  function itemButton(id) {
    const button = document.createElement('button');
    button.className = 'item';
    button.type = 'button';
    button.dataset.item = id;
    if (items[id].detail) button.title = items[id].detail;
    const icon = document.createElement('canvas');
    icon.width = 40;
    icon.height = 40;
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = items[id].name;
    button.append(icon, label);
    drawItemIcon(icon, id);
    return button;
  }

  function createRenderer(art, seed) {
    const find = (id) => document.getElementById(id);
    const ctx = find('view').getContext('2d', { alpha: false });
    const stage = find('scene');
    const targets = find('hotspots');
    const place = find('place');
    const speaker = find('speaker');
    const line = find('line');
    const held = find('items');
    const hint = find('hint');
    const light = find('light');
    const ending = find('ending');
    const pickup = find('pickup');
    const cursor = createCursor(find('pointer'), stage);
    const sky = weather(seed);
    const buttons = new Map();
    let visibleScene;
    let hotspotButtons = [];
    let shownItems;
    let shownSelection;
    let shownDialogue;
    let shownPickup;

    function drawStage(game) {
      const { time, scene, walker, story, litAt, changedAt } = game;
      ctx.drawImage(art[scenes[scene].art], 0, 0, width, height);
      if (scene === 'room') {
        drawHearth(ctx, time, sky.embers);
        drawFerry(ctx, time, litAt);
        drawLamp(ctx, game);
        drawNona(ctx, art.nona, time, story.awake, story.lit);
      } else {
        drawRain(ctx, time, sky.rain);
      }
      drawDestination(ctx, walker.leg, time);
      drawPip(ctx, art.pip, walker, scene, story.lit);

      const transition = time - changedAt;
      if (transition < 230) {
        ctx.fillStyle = `rgba(6, 19, 22, ${0.55 * (1 - transition / 230)})`;
        ctx.fillRect(0, 0, width, height);
      }
    }

    function drawInterface(game) {
      const { scene, inventory, story, puzzles, banner, hover } = game;
      if (scene !== visibleScene) {
        place.textContent = scenes[scene].title;
        hotspotButtons = Object.entries(scenes[scene].hotspots).map(([id, hotspot]) => ({
          id, hotspot, ...hotspotButton(id, hotspot),
        }));
        targets.replaceChildren(...hotspotButtons.map(({ button }) => button));
        visibleScene = scene;
      }

      targets.hidden = story.lit;
      for (const { id, hotspot, button, caption } of hotspotButtons) {
        const { verb, name } = puzzles.describe(id, hotspot);
        const label = `${verb} — ${name}`;
        if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
        if (caption && caption.textContent !== name) caption.textContent = name;
        button.toggleAttribute('data-active', hover?.id === id);
      }

      if (shownDialogue !== story.dialogue) {
        speaker.textContent = story.dialogue.speaker;
        line.textContent = story.dialogue.line;
        shownDialogue = story.dialogue;
      }

      const signature = inventory.held.join(',');
      if (shownItems !== signature) {
        const next = inventory.held.map((item) => {
          if (!buttons.has(item)) buttons.set(item, itemButton(item));
          return buttons.get(item);
        });
        held.replaceChildren(...next);
      }

      if (shownItems !== signature || shownSelection !== inventory.selected) {
        for (const [item, button] of buttons) {
          button.setAttribute('aria-pressed', inventory.selected === item);
        }
        shownItems = signature;
        shownSelection = inventory.selected;
      }

      if (shownPickup !== banner) {
        pickup.hidden = !banner;
        if (banner) {
          pickup.querySelector('span').textContent = `${items[banner.item].name} acquired`;
          drawItemIcon(pickup.querySelector('canvas'), banner.item);
        }
        shownPickup = banner;
      }

      const canLight = scene === 'room' && story.matchesReady;
      ending.toggleAttribute('hidden', !story.lit);
      light.toggleAttribute('hidden', !canLight);
      hint.toggleAttribute('hidden', story.lit || canLight);
      const instruction = inventory.selected ? 'Click a hotspot to use the item · Esc to cancel' :
        'Select an item to use it';
      if (hint.textContent !== instruction) hint.textContent = instruction;
      const hovered = hover && scenes[scene].hotspots[hover.id];
      cursor.draw(hover, !story.lit && hovered ? puzzles.describe(hover.id, hovered) : null);
    }

    return {
      draw(game) {
        drawStage(game);
        drawInterface(game);
      },
    };
  }

  Object.assign(window.Lantern, { loadArt, createRenderer });
})();
