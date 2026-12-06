// The hover tag: a floating chip that trails the pointer across a
// hotspot, showing a verb glyph beside a "Verb — Name" label so the
// player knows what a click will do before committing to the walk.
// With an inventory item in hand the chip names the pairing instead —
// "Use Matches — Oil Lamp" — and shows the item's own icon. Placement
// favours the pointer's lower right, flips at the stage edges, and
// always flips away from the right-hand column so the chip never
// covers the jetty exit caption or Pip's boots.

import { STAGE_WIDTH, STAGE_HEIGHT } from './config.js';
import { drawItemIcon } from './inventory.js';

const GLYPH_PAINTERS = {
  Look(ctx) {
    ctx.moveTo(4, 16);
    ctx.quadraticCurveTo(16, 3, 28, 16);
    ctx.quadraticCurveTo(16, 29, 4, 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, 16, 3.3, 0, Math.PI * 2);
    ctx.fill();
  },

  Talk(ctx) {
    ctx.moveTo(7, 7);
    ctx.lineTo(25, 7);
    ctx.quadraticCurveTo(27, 7, 27, 10);
    ctx.lineTo(27, 20);
    ctx.quadraticCurveTo(27, 22, 24, 22);
    ctx.lineTo(15, 22);
    ctx.lineTo(8, 27);
    ctx.lineTo(9, 22);
    ctx.quadraticCurveTo(5, 22, 5, 20);
    ctx.lineTo(5, 10);
    ctx.quadraticCurveTo(5, 7, 7, 7);
    ctx.closePath();
    ctx.moveTo(10, 13);
    ctx.lineTo(22, 13);
    ctx.moveTo(10, 17);
    ctx.lineTo(18, 17);
    ctx.stroke();
  },

  Take(ctx) {
    ctx.moveTo(16, 4);
    ctx.lineTo(16, 20);
    ctx.moveTo(10, 14);
    ctx.lineTo(16, 20);
    ctx.lineTo(22, 14);
    ctx.moveTo(6, 21);
    ctx.lineTo(6, 27);
    ctx.lineTo(26, 27);
    ctx.lineTo(26, 21);
    ctx.stroke();
  },

  Go(ctx) {
    ctx.arc(16, 16, 12.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 16);
    ctx.lineTo(21, 16);
    ctx.moveTo(16.5, 10.5);
    ctx.lineTo(22, 16);
    ctx.lineTo(16.5, 21.5);
    ctx.stroke();
  },

  Use(ctx) {
    // An open hand reaching in from the lower left.
    ctx.moveTo(6, 26);
    ctx.quadraticCurveTo(5, 16, 9, 12);
    ctx.lineTo(12, 18);
    ctx.lineTo(14, 8);
    ctx.quadraticCurveTo(15, 5, 17, 8);
    ctx.lineTo(18, 15);
    ctx.lineTo(20, 7);
    ctx.quadraticCurveTo(21.5, 4.5, 23, 8);
    ctx.lineTo(23.5, 15);
    ctx.lineTo(25, 10);
    ctx.quadraticCurveTo(26.5, 8, 27, 12);
    ctx.quadraticCurveTo(27, 22, 20, 26);
    ctx.quadraticCurveTo(12, 29, 6, 26);
    ctx.closePath();
    ctx.stroke();
  },
};

export function drawVerbGlyph(canvas, verb) {
  const painter = GLYPH_PAINTERS[verb] || GLYPH_PAINTERS.Use;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 32);
  ctx.strokeStyle = '#f5ca82';
  ctx.fillStyle = '#f5ca82';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  painter(ctx);
}

export function createCursor(tag, stage) {
  const iconEl = tag.querySelector('canvas');
  const textEl = tag.querySelector('span');
  const last = { glyph: null, text: null, hover: null, stageWidth: 0 };

  function positionTag(hover) {
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;
    const margin = stageW * 0.013;
    const px = stageW * hover.x / STAGE_WIDTH;
    const py = stageH * hover.y / STAGE_HEIGHT;
    const chipW = tag.offsetWidth;
    const chipH = tag.offsetHeight;

    // In the right-hand column the chip goes left of the pointer: the
    // exit caption and Nona live there and must stay uncovered.
    let left = hover.x > STAGE_WIDTH * 0.62 ? px - margin - chipW : px + margin;
    if (left + chipW > stageW - margin) left = px - margin - chipW;
    if (left < margin) left = Math.min(px + margin, stageW - margin - chipW);
    let top = py + margin;
    if (top + chipH > stageH - margin) top = py - margin - chipH;
    tag.style.left = Math.max(margin, left) + 'px';
    tag.style.top = Math.max(margin, top) + 'px';
  }

  function draw(hover, action) {
    tag.toggleAttribute('hidden', !action);
    if (!action) {
      last.hover = null;
      return;
    }
    const glyphKey = action.item ? 'item:' + action.item : 'verb:' + action.verb;
    if (last.glyph !== glyphKey) {
      if (action.item) drawItemIcon(iconEl, action.item);
      else drawVerbGlyph(iconEl, action.verb);
      last.glyph = glyphKey;
    }
    const wording = action.item
      ? action.verb + ' ' + action.itemName + ' — ' + action.name
      : action.verb + ' — ' + action.name;
    if (textEl.textContent !== wording) textEl.textContent = wording;
    if (hover === last.hover && wording === last.text && stage.clientWidth === last.stageWidth) return;
    last.hover = hover;
    last.text = wording;
    last.stageWidth = stage.clientWidth;
    positionTag(hover);
  }

  return { draw };
}
