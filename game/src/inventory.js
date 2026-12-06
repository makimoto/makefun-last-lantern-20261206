// The inventory: what Pip carries, what is currently selected, and the
// little canvas icons drawn for each item in the HUD strip, in pickup
// banners and in the hover tag. Pip starts with the Brass Key and the
// Empty Oil Can; the can and the key are *replaced* as the story moves
// (the can comes back empty after the lamp is filled, the key is spent
// in the drawer), and the Matches only exist once Nona hands them over.

export const ITEMS = {
  key: { name: 'Brass Key', detail: "The key from Nona's apron" },
  can: { name: 'Empty Oil Can' },
  oil: { name: 'Full Oil Can' },
  scissors: { name: 'Wick Scissors' },
  tea: { name: 'Hot Tea' },
  matches: { name: 'Matches', detail: "Nona's matches" },
};

export function createInventory() {
  const held = ['key', 'can'];
  let selected = null;

  function deselect(item = selected) {
    if (selected === item) selected = null;
  }

  return {
    get held() { return held; },
    get selected() { return selected; },
    has(item) { return held.includes(item); },
    select(item) {
      if (held.includes(item)) selected = selected === item ? null : item;
    },
    clear: deselect,
    add(item) {
      if (!held.includes(item)) held.push(item);
    },
    replace(item, replacement) {
      const index = held.indexOf(item);
      if (index < 0) return;
      deselect(item);
      if (replacement) held.splice(index, 1, replacement);
      else held.splice(index, 1);
    },
  };
}

// Icons are drawn in a 40x40 box and scaled by the canvas size, so the
// same painter serves the 40px HUD icons and the smaller hover tag.
export function drawItemIcon(canvas, item) {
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
  } else if (item === 'matches') {
    // A small matchbox with two matches crossed over it, one already lit.
    ctx.strokeStyle = '#e8b06a';
    ctx.fillStyle = '#7a4a2b';
    ctx.beginPath();
    ctx.rect(5, 24, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f5ca82';
    ctx.beginPath();
    ctx.moveTo(9, 29);
    ctx.lineTo(31, 29);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, 24);
    ctx.lineTo(24, 9);
    ctx.moveTo(24, 24);
    ctx.lineTo(29, 12);
    ctx.stroke();
    ctx.fillStyle = '#8a4b2a';
    ctx.beginPath();
    ctx.ellipse(25, 8, 2.6, 3.6, 0.5, 0, Math.PI * 2);
    ctx.ellipse(30, 11, 2.4, 3.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.ellipse(25, 5.4, 1.7, 2.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
