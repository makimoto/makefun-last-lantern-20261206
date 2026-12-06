(() => {
  'use strict';

  function shadow(ctx, x, y, width, strength = 0.52) {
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

  function drawPip(ctx, image, walker, scene, lit) {
    const { x, y, face, phase, opacity } = walker.pose;
    const moving = Boolean(walker.leg);
    const bob = moving ? -Math.abs(Math.sin(phase)) * 6 : 0;
    const stride = moving ? Math.sin(phase) * 0.035 : 0;
    const size = (scene === 'room' ? 176 : 184) * (0.93 + (y - 495) / 650);
    const width = (image.width / image.height) * size;

    ctx.save();
    ctx.globalAlpha = opacity;
    shadow(ctx, x, y - 1, width * 0.79);
    if (lit) {
      ctx.shadowColor = '#ffb95e90';
      ctx.shadowBlur = 11;
      ctx.shadowOffsetX = -3;
    }
    ctx.translate(x, y + bob);
    ctx.scale(face, 1);
    ctx.rotate(stride);
    ctx.drawImage(image, -width / 2, -size, width, size);
    ctx.restore();
  }

  function drawNona(ctx, image, time, awake, lit) {
    const width = 165 * (image.width / image.height);
    const breath = awake ? Math.sin(time / 1050) * 0.6 : 0;
    shadow(ctx, 823, 473, width * 0.68);
    ctx.save();
    if (lit) {
      ctx.shadowColor = '#e6aa5590';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetX = -4;
    }
    ctx.drawImage(image, 836 - width / 2, 476 - 165 + breath, width, 165 - breath);
    ctx.restore();
  }

  Object.assign(window.Lantern, { drawPip, drawNona });
})();
