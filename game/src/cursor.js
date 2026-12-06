// The hover tag that follows the pointer over a hotspot: a verb icon and
// a "Verb — Name" label that tells the player what a click will do before
// they commit to it. When an inventory item is selected, a "Use" tag
// names the item instead ("Use Matches — Oil Lamp") and shows the item's
// own icon. Placement prefers the lower-right of the pointer, but flips
// left or above near the stage edges — and always flips away from the
// right-hand column, so the tag never swallows the "To the Jetty" exit
// caption or Pip's boots.

import { STAGE_WIDTH, STAGE_HEIGHT } from './config.js';
import { drawItemIcon } from './inventory.js';

export function drawVerbGlyph(canvas, verb) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 32);
  ctx.strokeStyle = '#f5ca82';
  ctx.fillStyle = '#f5ca82';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  if (verb === 'Look') {
    ctx.moveTo(4, 16);
    ctx.quadraticCurveTo(16, 3, 28, 16);
    ctx.quadraticCurveTo(16, 29, 4, 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, 16, 3.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === 'Talk') {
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
  } else if (verb === 'Take') {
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
  } else if (verb === 'Go') {
    ctx.arc(16, 16, 12.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 16);
    ctx.lineTo(21, 16);
    ctx.moveTo(16.5, 10.5);
    ctx.lineTo(22, 16);
    ctx.lineTo(16.5, 21.5);
    ctx.stroke();
  } else {
    // 'Use': an open hand reaching in from the lower left.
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
  }
}

export function createCursor(tagElement, stage) {
  const iconCanvas = tagElement.querySelector('canvas');
  const label = tagElement.querySelector('span');
  let shownGlyph = null;
  let shownText = null;
  let shownHover = null;
  let shownStageWidth = 0;

  function placeTag(hover) {
    const stageWidth = stage.clientWidth;
    const stageHeight = stage.clientHeight;
    const gap = stageWidth * 0.013;
    const x = stageWidth * (hover.x / STAGE_WIDTH);
    const y = stageHeight * (hover.y / STAGE_HEIGHT);
    const boxWidth = tagElement.offsetWidth;
    const boxHeight = tagElement.offsetHeight;
    // Prefer left when the pointer is in the right-hand column: the exit
    // caption and Nona both live there, and the tag must not cover them.
    const preferLeft = hover.x > STAGE_WIDTH * 0.62;
    let left = preferLeft ? x - gap - boxWidth : x + gap;
    if (left + boxWidth > stageWidth - gap) left = x - gap - boxWidth;
    if (left < gap) left = Math.min(x + gap, stageWidth - gap - boxWidth);
    let top = y + gap;
    if (top + boxHeight > stageHeight - gap) top = y - gap - boxHeight;
    tagElement.style.left = `${Math.max(gap, left)}px`;
    tagElement.style.top = `${Math.max(gap, top)}px`;
  }

  return {
    draw(hover, action) {
      tagElement.toggleAttribute('hidden', !action);
      if (!action) {
        shownHover = null;
        return;
      }
      const glyphKey = action.item ? `item:${action.item}` : `verb:${action.verb}`;
      if (shownGlyph !== glyphKey) {
        if (action.item) drawItemIcon(iconCanvas, action.item);
        else drawVerbGlyph(iconCanvas, action.verb);
        shownGlyph = glyphKey;
      }
      const text = action.item
        ? `${action.verb} ${action.itemName} — ${action.name}`
        : `${action.verb} — ${action.name}`;
      if (label.textContent !== text) label.textContent = text;
      const stageWidth = stage.clientWidth;
      if (hover === shownHover && text === shownText && stageWidth === shownStageWidth) return;
      shownHover = hover;
      shownText = text;
      shownStageWidth = stageWidth;
      placeTag(hover);
    },
  };
}
