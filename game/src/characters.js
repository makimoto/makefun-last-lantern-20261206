// Painting Pip and Nona over the scene plates: soft ground shadows, a
// readable walking bob and lean for Pip (his yellow hooded triangle must
// read as *moving* even in a single frozen frame), and a slow breathing
// shift for Nona once she has been spoken to.

function groundShadow(ctx, x, y, width, strength = 0.52) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.25);
  const feather = ctx.createRadialGradient(0, 0, 2, 0, 0, width);
  feather.addColorStop(0, `rgba(4, 14, 18, ${strength})`);
  feather.addColorStop(1, 'rgba(4, 14, 18, 0)');
  ctx.fillStyle = feather;
  ctx.fillRect(-width, -width, width * 2, width * 2);
  ctx.restore();
}

export function drawPip(ctx, image, walker, scene, lit) {
  const { x, y, face, phase, opacity } = walker.pose;
  const moving = Boolean(walker.leg);
  const bob = moving ? -Math.abs(Math.sin(phase)) * 6 : 0;
  const lean = moving ? Math.sin(phase) * 0.075 : 0;
  const height = (scene === 'room' ? 176 : 184) * (0.93 + (y - 495) / 650);
  const width = (image.width / image.height) * height;

  ctx.save();
  ctx.globalAlpha = opacity;
  groundShadow(ctx, x, y - 1, width * 0.79);
  if (lit) {
    ctx.shadowColor = '#ffb95e90';
    ctx.shadowBlur = 11;
    ctx.shadowOffsetX = -3;
  }
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);
  ctx.rotate(lean);
  ctx.drawImage(image, -width / 2, -height, width, height);
  ctx.restore();
}

export function drawNona(ctx, image, time, awake, lit) {
  const width = 165 * (image.width / image.height);
  const breath = awake ? Math.sin(time / 1050) * 0.6 : 0;
  groundShadow(ctx, 823, 473, width * 0.68);
  ctx.save();
  if (lit) {
    ctx.shadowColor = '#e6aa5590';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetX = -4;
  }
  ctx.drawImage(image, 836 - width / 2, 476 - 165 + breath, width, 165 - breath);
  ctx.restore();
}
