// The two figures painted over the scene plates. Pip gets a soft
// ground shadow, a bob and a forward lean while he walks — his yellow
// hooded triangle has to read as *moving* even in one frozen frame —
// and a warm rim of lamplight once the lamp is lit. Nona sits still
// until she has been spoken to; afterwards she breathes, slowly.

function paintGroundShadow(ctx, cx, cy, radius, strength) {
  const alpha = strength === undefined ? 0.52 : strength;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.25);
  const fade = ctx.createRadialGradient(0, 0, 2, 0, 0, radius);
  fade.addColorStop(0, 'rgba(4, 14, 18, ' + alpha + ')');
  fade.addColorStop(1, 'rgba(4, 14, 18, 0)');
  ctx.fillStyle = fade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

export function drawPip(ctx, image, walker, scene, lit) {
  const pose = walker.pose;
  const walking = Boolean(walker.leg);
  const rise = walking ? -Math.abs(Math.sin(pose.phase)) * 6 : 0;
  const tilt = walking ? Math.sin(pose.phase) * 0.075 : 0;
  const figureH = (scene === 'room' ? 176 : 184) * (0.93 + (pose.y - 495) / 650);
  const figureW = figureH * image.width / image.height;

  ctx.save();
  ctx.globalAlpha = pose.opacity;
  paintGroundShadow(ctx, pose.x, pose.y - 1, figureW * 0.79);
  if (lit) {
    ctx.shadowColor = '#ffb95e90';
    ctx.shadowBlur = 11;
    ctx.shadowOffsetX = -3;
  }
  ctx.translate(pose.x, pose.y + rise);
  ctx.scale(pose.face, 1);
  ctx.rotate(tilt);
  ctx.drawImage(image, -figureW / 2, -figureH, figureW, figureH);
  ctx.restore();
}

export function drawNona(ctx, image, now, awake, lit) {
  const figureH = 165;
  const figureW = figureH * image.width / image.height;
  const breath = awake ? Math.sin(now / 1050) * 0.6 : 0;
  paintGroundShadow(ctx, 823, 473, figureW * 0.68);
  ctx.save();
  if (lit) {
    ctx.shadowColor = '#e6aa5590';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetX = -4;
  }
  ctx.drawImage(image, 836 - figureW / 2, 476 - figureH + breath, figureW, figureH - breath);
  ctx.restore();
}
