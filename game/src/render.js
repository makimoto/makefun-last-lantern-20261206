// Painting and interface reconciliation. Each frame this module draws
// the current scene plate, lays its animated weather, hearth, sea and
// lamp overlays on top, poses Pip and Nona, and then brings the DOM
// layer — dialogue band, inventory strip, banners, hover tag, hotspot
// buttons — into line with whatever the game state now says.

import { STAGE_WIDTH as VIEW_W, STAGE_HEIGHT as VIEW_H } from './config.js';
import { SCENES } from './scenes.js';
import { ITEMS, drawItemIcon } from './inventory.js';
import { createCursor } from './cursor.js';
import { drawPip, drawNona } from './characters.js';

export async function loadArt() {
  const plates = {};
  for (const key of ['lamp-room', 'jetty', 'pip', 'nona']) {
    const pic = new Image();
    pic.src = './art/' + key + '.webp';
    await pic.decode();
    plates[key] = pic;
  }
  return plates;
}

function glow(ctx, cx, cy, radius, stops) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

// A tiny linear-congruential generator keeps the weather identical on
// every load: the seed fixes where each raindrop and ember begins.
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildWeather(seed) {
  const next = seededRandom(seed);
  const rain = [];
  for (let i = 0; i < 48; i += 1) {
    rain.push({
      across: next() * VIEW_W,
      down: next() * VIEW_H,
      len: 6 + next() * 19,
      rate: 0.26 + next() * 0.38,
    });
  }
  const embers = [];
  for (let i = 0; i < 13; i += 1) {
    embers.push({ across: 61 + next() * 88, phase: next(), size: 0.5 + next() * 1.4 });
  }
  return { rain, embers };
}

function drawRain(ctx, now, rain) {
  ctx.strokeStyle = '#add5d72e';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (const drop of rain) {
    const travelled = now * drop.rate;
    const x = (((drop.across - travelled * 0.47) % VIEW_W) + VIEW_W) % VIEW_W;
    const y = (drop.down + travelled) % VIEW_H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - drop.len * 0.48, y + drop.len);
  }
  ctx.stroke();
}

function drawHearth(ctx, now, embers) {
  const pulse = 0.54 + Math.sin(now / 240) * 0.08 + Math.sin(now / 83) * 0.04;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = pulse;
  ctx.fillStyle = glow(ctx, 107, 397, 97, [[0, '#ff8c36a6'], [0.44, '#cc58194a'], [1, '#ab4a0900']]);
  ctx.fillRect(8, 300, 200, 196);
  ctx.fillStyle = '#ffd490';
  for (const ember of embers) {
    const life = (ember.phase + now / 2300) % 1;
    ctx.globalAlpha = Math.sin(life * Math.PI) * 0.68;
    ctx.fillRect(ember.across + Math.sin(life * 5) * 7, 407 - life * 58, ember.size, ember.size);
  }
  ctx.restore();
}

// The arched sea window. Unlit, the ferry exists only as three far-off
// lights twinkling on the water. Lit, the ferry itself crosses — but it
// is painted as part of the window's weather: haloed cabin, broken
// reflection, a band of sea mist, and the mullions stroked back over
// the whole pane last, so it never reads as a sticker on the glass.
const PANE_OUTLINE = [
  ['M', 795, 359], ['L', 797, 197],
  ['C', 800, 125, 859, 79, 927, 72],
  ['C', 997, 77, 1048, 107, 1064, 174],
  ['L', 1064, 361], ['Z'],
];

function tracePane(ctx) {
  ctx.beginPath();
  for (const step of PANE_OUTLINE) {
    if (step[0] === 'M') ctx.moveTo(step[1], step[2]);
    else if (step[0] === 'L') ctx.lineTo(step[1], step[2]);
    else if (step[0] === 'C') ctx.bezierCurveTo(step[1], step[2], step[3], step[4], step[5], step[6]);
    else ctx.closePath();
  }
}

function drawFerry(ctx, now, litAt) {
  const age = now - litAt;
  ctx.translate(898 + Math.min(99, age / 18), 307 + Math.sin(age / 270) * 2);
  ctx.scale(0.82, 0.82);
  ctx.globalAlpha = 0.94;

  ctx.fillStyle = glow(ctx, -6, -18, 52, [[0, '#ffca7a55'], [1, '#ffca7a00']]);
  ctx.fillRect(-58, -70, 116, 104);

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

  ctx.beginPath();
  ctx.moveTo(-57, -5);
  ctx.lineTo(59, -5);
  ctx.lineTo(45, 9);
  ctx.lineTo(-50, 9);
  ctx.closePath();
  ctx.fillStyle = '#1d323c';
  ctx.fill();
  ctx.strokeStyle = '#8aa39b';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = '#c9ab7d';
  for (const [rx, ry, rw, rh] of [[-39, -22, 66, 16], [-18, -32, 37, 10]]) ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = '#2c4445';
  for (const [rx, ry, rw, rh] of [[-42, -24, 72, 3], [-21, -34, 42, 3], [-26, -30, 5, 10], [1, -45, 2, 13]]) {
    ctx.fillRect(rx, ry, rw, rh);
  }

  ctx.shadowColor = '#ffd480';
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fff3c0';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(-34 + i * 8, -17, 4.3, 5.5);
  for (const [rx, ry, rw, rh] of [[-13, -29, 12, 4], [5, -29, 11, 4], [1, -46, 3, 3]]) ctx.fillRect(rx, ry, rw, rh);
}

function drawWindowSea(ctx, now, litAt) {
  ctx.save();
  tracePane(ctx);
  ctx.clip();

  if (litAt === null) {
    ctx.globalAlpha = 0.82 + Math.sin(now / 460) * 0.17;
    ctx.fillStyle = '#ffcf7c';
    ctx.shadowBlur = 7;
    ctx.shadowColor = '#ffbc58';
    for (const [lx, ly, s] of [[941, 289, 2.4], [946, 290, 2], [953, 288, 2.5]]) ctx.fillRect(lx, ly, s, s);
    ctx.restore();
    return;
  }

  ctx.save();
  drawFerry(ctx, now, litAt);
  ctx.restore();

  ctx.fillStyle = '#9db8bd14';
  ctx.fillRect(795, 250, 270, 46);
  ctx.strokeStyle = '#16303ae6';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of [[857, 257, 857, 360], [920, 249, 920, 359], [984, 238, 990, 361], [798, 277, 1066, 259]]) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  ctx.restore();
}

// The great lamp. Before it is lit there is no glow to show, so its
// readiness is told by physical traces alone: a trimmed wick stands
// short and dark with a pale cut face, and a filled tank leaves a
// faint oily sheen low in the glass. Once lit, bloom, beam and the
// pool of light on the floorboards do the talking instead.
function drawLamp(ctx, game) {
  const { time: now, litAt, puzzles } = game;
  const LAMP_X = 604;
  const LAMP_Y = 236;

  if (litAt === null) {
    ctx.save();
    if (puzzles.trimmed) {
      ctx.fillStyle = '#2c2015';
      ctx.fillRect(LAMP_X - 2, LAMP_Y - 12, 4, 15);
      ctx.fillStyle = '#e8d9b8';
      ctx.fillRect(LAMP_X - 2, LAMP_Y - 13, 4, 2.5);
    }
    if (puzzles.filled) {
      ctx.strokeStyle = '#d2a56f72';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(LAMP_X, 346, 106, 10, 0, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const age = now - litAt;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(1, 0.14 + age / 425) * (0.98 + Math.sin(age / 160) * 0.017);

  const washes = [
    [560, [[0, '#ffe3a3da'], [0.21, '#f1a43b79'], [0.56, '#cd751e36'], [1, '#9c591c00']], 0, 0, VIEW_W, VIEW_H],
    [128, [[0, '#fffbe3'], [0.18, '#fff7cbf6'], [0.4, '#ffcc65ce'], [0.75, '#eb9c3993'], [1, '#e8962800']], LAMP_X - 128, LAMP_Y - 128, 256, 256],
    [60, [[0, '#fffefa'], [0.22, '#fff6c9e8'], [1, '#ffbd5700']], LAMP_X - 60, LAMP_Y - 60, 120, 120],
  ];
  for (const [radius, stops, rx, ry, rw, rh] of washes) {
    ctx.fillStyle = glow(ctx, LAMP_X, LAMP_Y, radius, stops);
    ctx.fillRect(rx, ry, rw, rh);
  }

  const beamGradient = ctx.createLinearGradient(LAMP_X, 0, VIEW_W, 0);
  beamGradient.addColorStop(0, '#ffe2a886');
  beamGradient.addColorStop(0.44, '#edb95b54');
  beamGradient.addColorStop(1, '#f4be6717');
  ctx.save();
  ctx.filter = 'blur(12px)';
  ctx.fillStyle = beamGradient;
  ctx.beginPath();
  ctx.moveTo(622, 211);
  ctx.lineTo(1210, 132);
  ctx.lineTo(1210, 309);
  ctx.lineTo(622, 267);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.translate(609, 543);
  ctx.scale(1, 0.18);
  ctx.fillStyle = glow(ctx, 0, 0, 333, [[0, '#f7ae4870'], [0.34, '#e2a64a52'], [1, '#b1762000']]);
  ctx.fillRect(-334, -334, 668, 668);
  ctx.restore();
}

function drawDestinationMarker(ctx, leg, now) {
  if (!leg) return;
  ctx.save();
  ctx.translate(leg.x, leg.y + 2);
  ctx.globalAlpha = 0.7 + Math.sin(now / 115) * 0.2;
  ctx.strokeStyle = '#ffe2a6';
  ctx.fillStyle = '#ffe2a6';
  ctx.lineWidth = 1.8;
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

function percent(value) {
  return (value * 100).toFixed(3) + '%';
}

function makeHotspotButton(id, spot) {
  const el = document.createElement('button');
  el.className = 'hotspot';
  el.type = 'button';
  el.dataset.hotspot = id;
  const [rx, ry, rw, rh] = spot.rect;
  const vars = [
    ['left', rx / VIEW_W], ['top', ry / VIEW_H],
    ['width', rw / VIEW_W], ['height', rh / VIEW_H],
    ['mark-x', (spot.mark[0] - rx) / rw], ['mark-y', (spot.mark[1] - ry) / rh],
  ];
  for (const [name, value] of vars) el.style.setProperty('--' + name, percent(value));
  if (spot.exit) el.dataset.exit = id === 'room' ? 'left' : 'right';

  const markerEl = document.createElement('span');
  markerEl.className = 'marker';
  markerEl.setAttribute('aria-hidden', 'true');
  let captionEl = null;
  if (spot.caption) {
    captionEl = document.createElement('span');
    captionEl.className = 'caption ' + spot.caption;
    markerEl.append(captionEl);
  }
  el.append(markerEl);
  return { button: el, caption: captionEl };
}

function makeItemButton(id) {
  const el = document.createElement('button');
  el.className = 'item';
  el.type = 'button';
  el.dataset.item = id;
  if (ITEMS[id].detail) el.title = ITEMS[id].detail;
  const icon = document.createElement('canvas');
  icon.width = 40;
  icon.height = 40;
  icon.setAttribute('aria-hidden', 'true');
  const name = document.createElement('span');
  name.textContent = ITEMS[id].name;
  el.append(icon, name);
  drawItemIcon(icon, id);
  return el;
}

export function createRenderer(art, seed) {
  const el = {};
  for (const id of ['view', 'scene', 'hotspots', 'place', 'speaker', 'line', 'items', 'hint', 'light', 'ending', 'pickup', 'pointer']) {
    el[id] = document.getElementById(id);
  }
  const ctx = el.view.getContext('2d', { alpha: false });
  const cursor = createCursor(el.pointer, el.scene);
  const weather = buildWeather(seed);
  const itemButtonCache = new Map();
  const cache = { scene: null, buttons: [], items: null, selected: undefined, dialogue: null, banner: undefined };

  function paintScene(game) {
    const sceneDef = SCENES[game.scene];
    ctx.drawImage(art[sceneDef.art], 0, 0, VIEW_W, VIEW_H);
    if (game.scene === 'room') {
      drawHearth(ctx, game.time, weather.embers);
      drawWindowSea(ctx, game.time, game.litAt);
      drawLamp(ctx, game);
      drawNona(ctx, art.nona, game.time, game.story.awake, game.story.lit);
    } else {
      drawRain(ctx, game.time, weather.rain);
    }
    drawDestinationMarker(ctx, game.walker.leg, game.time);
    drawPip(ctx, art.pip, game.walker, game.scene, game.story.lit);

    const sinceChange = game.time - game.changedAt;
    if (sinceChange < 230) {
      ctx.fillStyle = 'rgba(6, 19, 22, ' + (0.55 * (1 - sinceChange / 230)).toFixed(3) + ')';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  function syncHotspots(game) {
    if (game.scene !== cache.scene) {
      el.place.textContent = SCENES[game.scene].title;
      cache.buttons = Object.entries(SCENES[game.scene].hotspots).map(([id, spot]) => ({
        id, spot, ...makeHotspotButton(id, spot),
      }));
      el.hotspots.replaceChildren(...cache.buttons.map((entry) => entry.button));
      cache.scene = game.scene;
    }
    el.hotspots.hidden = game.story.lit;
    for (const entry of cache.buttons) {
      const look = game.puzzles.describe(entry.id, entry.spot);
      const label = look.verb + ' — ' + look.name;
      if (entry.button.getAttribute('aria-label') !== label) entry.button.setAttribute('aria-label', label);
      if (entry.caption && entry.caption.textContent !== look.name) entry.caption.textContent = look.name;
      entry.button.toggleAttribute('data-active', game.hover?.id === entry.id);
    }
  }

  function syncBands(game) {
    const { story, inventory, banner } = game;
    if (cache.dialogue !== story.dialogue) {
      el.speaker.textContent = story.dialogue.speaker;
      el.line.textContent = story.dialogue.line;
      cache.dialogue = story.dialogue;
    }
    const heldKey = inventory.held.join(',');
    if (cache.items !== heldKey) {
      const nodes = inventory.held.map((item) => {
        if (!itemButtonCache.has(item)) itemButtonCache.set(item, makeItemButton(item));
        return itemButtonCache.get(item);
      });
      el.items.replaceChildren(...nodes);
      cache.items = heldKey;
    }
    if (cache.selected !== inventory.selected) {
      for (const [item, button] of itemButtonCache) {
        button.setAttribute('aria-pressed', String(inventory.selected === item));
      }
      cache.selected = inventory.selected;
    }
    if (cache.banner !== banner) {
      el.pickup.hidden = !banner;
      if (banner) {
        el.pickup.querySelector('span').textContent = ITEMS[banner.item].name + ' acquired';
        drawItemIcon(el.pickup.querySelector('canvas'), banner.item);
      }
      cache.banner = banner;
    }
    const ready = game.scene === 'room' && story.matchesReady;
    el.ending.toggleAttribute('hidden', !story.lit);
    el.light.toggleAttribute('hidden', !ready);
    el.hint.toggleAttribute('hidden', story.lit || ready);
    const advice = inventory.selected
      ? 'Click a hotspot to use the item · Esc to cancel'
      : 'Select an item to use it';
    if (el.hint.textContent !== advice) el.hint.textContent = advice;
  }

  function syncCursor(game) {
    let action = null;
    const spot = game.hover && SCENES[game.scene].hotspots[game.hover.id];
    if (!game.story.lit && spot) {
      action = game.puzzles.describe(game.hover.id, spot);
      if (game.inventory.selected && action.verb === 'Use') {
        action = { ...action, item: game.inventory.selected, itemName: ITEMS[game.inventory.selected].name };
      }
    }
    cursor.draw(game.hover, action);
  }

  return {
    draw(game) {
      paintScene(game);
      syncHotspots(game);
      syncBands(game);
      syncCursor(game);
    },
  };
}
