(() => {
  'use strict';

  const items = {
    key: { name: 'Brass Key', detail: "The key from Nona's apron" },
    can: { name: 'Empty Oil Can' },
    oil: { name: 'Full Oil Can' },
    scissors: { name: 'Wick Scissors' },
    tea: { name: 'Hot Tea' },
  };

  function createInventory() {
    const held = ['key', 'can'];
    let selected = null;

    function clear(item = selected) {
      if (selected === item) selected = null;
    }

    return {
      get held() { return held; },
      get selected() { return selected; },
      has(item) { return held.includes(item); },
      select(item) {
        if (held.includes(item)) selected = selected === item ? null : item;
      },
      clear,
      add(item) { held.push(item); },
      replace(item, replacement) {
        const index = held.indexOf(item);
        if (index < 0) return;
        clear(item);
        if (replacement) held.splice(index, 1, replacement);
        else held.splice(index, 1);
      },
    };
  }

  function drawItemIcon(canvas, item) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / 40, canvas.height / 40);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.4;

    if (item === 'key') {
      ctx.strokeStyle = '#f5c575';
      ctx.fillStyle = '#ac7845';
      ctx.beginPath();
      ctx.ellipse(12, 12, 7, 6, -0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(12, 12, 2.4, 2.2, -0.8, 0, Math.PI * 2);
      ctx.fillStyle = '#1d2c2a';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(17, 17);
      ctx.lineTo(33, 33);
      ctx.lineTo(36, 30);
      ctx.moveTo(27, 27);
      ctx.lineTo(31, 23);
      ctx.stroke();
    } else if (item === 'can' || item === 'oil') {
      ctx.strokeStyle = item === 'oil' ? '#ffdb8b' : '#a9cacc';
      ctx.fillStyle = item === 'oil' ? '#a15f2a' : '#435e5a';
      ctx.beginPath();
      ctx.moveTo(6, 32);
      ctx.lineTo(7, 19);
      ctx.quadraticCurveTo(9, 15, 15, 15);
      ctx.lineTo(23, 15);
      ctx.lineTo(24, 21);
      ctx.lineTo(34, 9);
      ctx.lineTo(37, 10);
      ctx.lineTo(28, 24);
      ctx.lineTo(28, 33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, 20);
      ctx.bezierCurveTo(-1, 12, 8, 7, 16, 15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, 25);
      ctx.lineTo(21, 25);
      ctx.stroke();
    } else if (item === 'scissors') {
      ctx.strokeStyle = '#efe0b3';
      ctx.beginPath();
      ctx.moveTo(12, 25);
      ctx.lineTo(27, 4);
      ctx.lineTo(22, 18);
      ctx.moveTo(25, 25);
      ctx.lineTo(15, 9);
      ctx.lineTo(18, 21);
      ctx.stroke();
      ctx.strokeStyle = '#e3ac61';
      ctx.beginPath();
      ctx.ellipse(10, 30, 5, 6, 0.7, 0, Math.PI * 2);
      ctx.moveTo(33, 31);
      ctx.ellipse(28, 30, 5, 6, -0.7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item === 'tea') {
      ctx.strokeStyle = '#f1ccaa';
      ctx.fillStyle = '#834e3e';
      ctx.beginPath();
      ctx.moveTo(8, 21);
      ctx.lineTo(29, 21);
      ctx.bezierCurveTo(28, 31, 25, 34, 19, 34);
      ctx.bezierCurveTo(13, 34, 10, 32, 8, 21);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(29, 24);
      ctx.bezierCurveTo(37, 20, 37, 32, 26, 30);
      ctx.moveTo(7, 35);
      ctx.lineTo(31, 35);
      ctx.moveTo(17, 16);
      ctx.bezierCurveTo(10, 12, 22, 9, 16, 4);
      ctx.moveTo(23, 15);
      ctx.bezierCurveTo(19, 12, 28, 9, 23, 5);
      ctx.stroke();
    }

    ctx.restore();
  }

  Object.assign(window.Lantern, { items, createInventory, drawItemIcon });
})();
