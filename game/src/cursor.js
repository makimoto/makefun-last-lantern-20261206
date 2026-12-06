(() => {
  'use strict';

  const { width, height } = window.Lantern;

  function drawVerb(canvas, verb) {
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
    } else {
      ctx.arc(12, 11, 5.6, 0, Math.PI * 2);
      ctx.moveTo(16, 15);
      ctx.lineTo(26, 25);
      ctx.lineTo(29, 22);
      ctx.moveTo(22, 21);
      ctx.lineTo(25, 18);
      ctx.stroke();
    }
  }

  function createCursor(element, stage) {
    const icon = element.querySelector('canvas');
    const label = element.querySelector('span');
    let lastVerb;
    let lastHover;
    let lastWidth;

    return {
      draw(hover, action) {
        element.toggleAttribute('hidden', !action);
        if (!action) {
          lastHover = null;
          return;
        }
        if (lastVerb !== action.verb) {
          drawVerb(icon, action.verb);
          lastVerb = action.verb;
        }
        const text = `${action.verb} — ${action.name}`;
        const stageWidth = stage.clientWidth;
        if (hover === lastHover && text === label.textContent && stageWidth === lastWidth) return;
        if (label.textContent !== text) label.textContent = text;
        lastHover = hover;
        lastWidth = stageWidth;
        const stageHeight = stage.clientHeight;
        const gap = stageWidth * 0.013;
        const x = stageWidth * (hover.x / width);
        const y = stageHeight * (hover.y / height);
        const boxWidth = element.offsetWidth;
        const boxHeight = element.offsetHeight;
        const left = x + gap + boxWidth > stageWidth - gap ? x - gap - boxWidth : x + gap;
        const top = y + gap + boxHeight > stageHeight - gap ? y - gap - boxHeight : y + gap;
        element.style.left = `${Math.max(gap, left)}px`;
        element.style.top = `${Math.max(gap, top)}px`;
      },
    };
  }

  Object.assign(window.Lantern, { createCursor });
})();
