// All painting and HUD wiring: the scene plates with their weather,
// hearth, ferry and lamp overlays, Pip and Nona on top, and below the
// canvas the dialogue band, inventory strip, pickup banner, hover tag
// and hotspot buttons, reconciled against game state every frame.

import { STAGE_WIDTH, STAGE_HEIGHT } from './config.js';
import { SCENES } from './scenes.js';
import { ITEMS, drawItemIcon } from './inventory.js';
import { createCursor } from './cursor.js';
import { drawPip, drawNona } from './characters.js';

const width = STAGE_WIDTH;
const height = STAGE_HEIGHT;

export async function loadArt() {
  const names = ['lamp-room', 'jetty', 'pip', 'nona'];
  const entries = await Promise.all(names.map(async (name) => {
    const image = new Image();
    image.src = `./art/${name}.webp`;
    await image.decode();
    return [name, image];
  }));
  return Object.fromEntries(entries);
}

function radial(ctx, x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  stops.forEach(([stop, color]) => gradient.addColorStop(stop, color));
  return gradient;
}

// Deterministic weather from the run's seed: rain streaks for the jetty,
// hearth embers for the lamp room.
function makeWeather(seed) {
  let value = seed >>> 0;
  const random = () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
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

function paintRain(ctx, time, rain) {
  ctx.strokeStyle = '#add5d72e';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (const drop of rain) {
    const drift = time * drop.speed;
    const x = ((drop.x - drift * 0.47) % width + width) % width;
    const y = (drop.y + drift) % height;
    ctx.moveTo(x, y);
    ctx.lineTo(x - drop.length * 0.48, y + drop.length);
  }
  ctx.stroke();
}

function paintHearth(ctx, time, embers) {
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

// The sea window: before lighting, only the ferry's distant lights; after
// lighting, the ferry itself passes. The ferry is painted *into* the
// window's weather — softened with sea mist, a halo around its lit cabin
// and a broken reflection — and the window's own mullions are stroked
// back over the whole pane afterwards, so nothing looks pasted on top.
function paintWindowSea(ctx, time, litAt) {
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
  const ferryX = 898 + Math.min(99, elapsed / 18);
  const ferryY = 307 + Math.sin(elapsed / 270) * 2;

  ctx.save();
  ctx.translate(ferryX, ferryY);
  ctx.scale(0.82, 0.82);
  ctx.globalAlpha = 0.94;

  // Cabin-light halo first, so the lit windows sit inside their own glow.
  ctx.fillStyle = radial(ctx, -6, -18, 52, [
    [0, '#ffca7a55'], [1, '#ffca7a00'],
  ]);
  ctx.fillRect(-58, -70, 116, 104);

  // Wake and a smeared reflection under the hull.
  ctx.strokeStyle = '#cfdde6aa';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-72, 9);
  ctx.quadraticCurveTo(-6, 20, 58, 7);
  ctx.moveTo(-86, 16);
  ctx.quadraticCurveTo(-33, 23, 7, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffdf9e2e';
  ctx.fillRect(-30, 13, 52, 3);

  ctx.fillStyle = '#1d323c';
  ctx.strokeStyle = '#8aa39b';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-57, -5);
  ctx.lineTo(59, -5);
  ctx.lineTo(45, 9);
  ctx.lineTo(-50, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9ab7d';
  ctx.fillRect(-39, -22, 66, 16);
  ctx.fillRect(-18, -32, 37, 10);
  ctx.fillStyle = '#2c4445';
  ctx.fillRect(-42, -24, 72, 3);
  ctx.fillRect(-21, -34, 42, 3);
  ctx.fillRect(-26, -30, 5, 10);
  ctx.fillRect(1, -45, 2, 13);

  ctx.shadowColor = '#ffd480';
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fff3c0';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(-34 + i * 8, -17, 4.3, 5.5);
  ctx.fillRect(-13, -29, 12, 4);
  ctx.fillRect(5, -29, 11, 4);
  ctx.fillRect(1, -46, 3, 3);
  ctx.restore();

  // Sea mist drifting across the pane, then the mullions over everything.
  ctx.fillStyle = '#9db8bd14';
  ctx.fillRect(795, 250, 270, 46);
  ctx.strokeStyle = '#16303ae6';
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
}

// The lamp itself. Unlit, its state is told physically, never with light:
// a trimmed wick shows as a short dark wick with a pale cut tip, and a
// filled tank as a faint oil sheen low in the glass. Lit, the Fresnel
// bloom, the beam and the pool of light on the floorboards take over.
function paintLamp(ctx, game) {
  const { time, litAt, puzzles } = game;
  const x = 604;
  const y = 236;

  if (litAt === null) {
    ctx.save();
    if (puzzles.trimmed) {
      ctx.fillStyle = '#2c2015';
      ctx.fillRect(x - 2, y - 12, 4, 15);
      ctx.fillStyle = '#e8d9b8';
      ctx.fillRect(x - 2, y - 13, 4, 2.5);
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

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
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

function paintDestination(ctx, leg, time) {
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

function buildHotspotButton(id, hotspot) {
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
  Object.entries(dimensions).forEach(([key, value]) => {
    button.style.setProperty(`--${key}`, `${value * 100}%`);
  });

  const marker = document.createElement('span');
  marker.className = 'marker';
  marker.setAttribute('aria-hidden', 'true');
  if (hotspot.exit) button.dataset.exit = id === 'room' ? 'left' : 'right';

  let caption = null;
  if (hotspot.caption) {
    caption = document.createElement('span');
    caption.className = `caption ${hotspot.caption}`;
    marker.append(caption);
  }
  button.append(marker);
  return { button, caption };
}

function buildItemButton(id) {
  const button = document.createElement('button');
  button.className = 'item';
  button.type = 'button';
  button.dataset.item = id;
  if (ITEMS[id].detail) button.title = ITEMS[id].detail;
  const icon = document.createElement('canvas');
  icon.width = 40;
  icon.height = 40;
  icon.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.textContent = ITEMS[id].name;
  button.append(icon, label);
  drawItemIcon(icon, id);
  return button;
}

export function createRenderer(art, seed) {
  const byId = (id) => document.getElementById(id);
  const ctx = byId('view').getContext('2d', { alpha: false });
  const stage = byId('scene');
  const targets = byId('hotspots');
  const place = byId('place');
  const speaker = byId('speaker');
  const line = byId('line');
  const heldStrip = byId('items');
  const hint = byId('hint');
  const lightButton = byId('light');
  const endingCard = byId('ending');
  const pickup = byId('pickup');
  const cursor = createCursor(byId('pointer'), stage);
  const weather = makeWeather(seed);
  const itemButtons = new Map();
  let visibleScene = null;
  let hotspotButtons = [];
  let shownItemSignature = null;
  let shownSelection = null;
  let shownDialogue = null;
  let shownBanner = null;

  function paintStage(game) {
    const { time, scene, walker, story, litAt, changedAt } = game;
    ctx.drawImage(art[SCENES[scene].art], 0, 0, width, height);
    if (scene === 'room') {
      paintHearth(ctx, time, weather.embers);
      paintWindowSea(ctx, time, litAt);
      paintLamp(ctx, game);
      drawNona(ctx, art.nona, time, story.awake, story.lit);
    } else {
      paintRain(ctx, time, weather.rain);
    }
    paintDestination(ctx, walker.leg, time);
    drawPip(ctx, art.pip, walker, scene, story.lit);

    const fade = time - changedAt;
    if (fade < 230) {
      ctx.fillStyle = `rgba(6, 19, 22, ${0.55 * (1 - fade / 230)})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function reconcileInterface(game) {
    const { scene, inventory, story, puzzles, banner, hover } = game;
    if (scene !== visibleScene) {
      place.textContent = SCENES[scene].title;
      hotspotButtons = Object.entries(SCENES[scene].hotspots).map(([id, hotspot]) => ({
        id, hotspot, ...buildHotspotButton(id, hotspot),
      }));
      targets.replaceChildren(...hotspotButtons.map(({ button }) => button));
      visibleScene = scene;
    }

    targets.hidden = story.lit;
    for (const entry of hotspotButtons) {
      const presentation = puzzles.describe(entry.id, entry.hotspot);
      const ariaLabel = `${presentation.verb} — ${presentation.name}`;
      if (entry.button.getAttribute('aria-label') !== ariaLabel) {
        entry.button.setAttribute('aria-label', ariaLabel);
      }
      if (entry.caption && entry.caption.textContent !== presentation.name) {
        entry.caption.textContent = presentation.name;
      }
      entry.button.toggleAttribute('data-active', hover?.id === entry.id);
    }

    if (shownDialogue !== story.dialogue) {
      speaker.textContent = story.dialogue.speaker;
      line.textContent = story.dialogue.line;
      shownDialogue = story.dialogue;
    }

    const signature = inventory.held.join(',');
    if (shownItemSignature !== signature) {
      const next = inventory.held.map((item) => {
        if (!itemButtons.has(item)) itemButtons.set(item, buildItemButton(item));
        return itemButtons.get(item);
      });
      heldStrip.replaceChildren(...next);
      shownItemSignature = signature;
    }
    if (shownSelection !== inventory.selected) {
      for (const [item, button] of itemButtons) {
        button.setAttribute('aria-pressed', String(inventory.selected === item));
      }
      shownSelection = inventory.selected;
    }

    if (shownBanner !== banner) {
      pickup.hidden = !banner;
      if (banner) {
        pickup.querySelector('span').textContent = `${ITEMS[banner.item].name} acquired`;
        drawItemIcon(pickup.querySelector('canvas'), banner.item);
      }
      shownBanner = banner;
    }

    const canLight = scene === 'room' && story.matchesReady;
    endingCard.toggleAttribute('hidden', !story.lit);
    lightButton.toggleAttribute('hidden', !canLight);
    hint.toggleAttribute('hidden', story.lit || canLight);
    const instruction = inventory.selected
      ? 'Click a hotspot to use the item · Esc to cancel'
      : 'Select an item to use it';
    if (hint.textContent !== instruction) hint.textContent = instruction;

    const hovered = hover && SCENES[scene].hotspots[hover.id];
    let action = null;
    if (!story.lit && hovered) {
      action = puzzles.describe(hover.id, hovered);
      if (inventory.selected && action.verb === 'Use') {
        action = {
          ...action,
          item: inventory.selected,
          itemName: ITEMS[inventory.selected].name,
        };
      }
    }
    cursor.draw(hover, action);
  }

  return {
    draw(game) {
      paintStage(game);
      reconcileInterface(game);
    },
  };
}
