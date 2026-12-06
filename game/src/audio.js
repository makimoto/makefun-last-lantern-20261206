// Sound without assets: every interaction verb answers with its own
// little pitch figure, synthesised through WebAudio at the moment of
// the click. The context is created lazily on the player's first
// gesture, as browsers require, and stays silent until then.

const FIGURES = {
  look: [330],
  take: [490, 660],
  use: [390, 520],
  talk: [260, 330],
  exit: [215],
  light: [320, 450, 640],
};

export function createAudio() {
  let ctx = null;

  function unlock() {
    if (!window.AudioContext) return;
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function play(name) {
    const notes = FIGURES[name];
    if (!ctx || ctx.state !== 'running' || !notes) return;
    notes.forEach((pitch, step) => {
      const starts = ctx.currentTime + step * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = name === 'look' ? 'sine' : 'triangle';
      osc.frequency.value = pitch;
      gain.gain.setValueAtTime(0.0001, starts);
      gain.gain.exponentialRampToValueAtTime(0.035, starts + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, starts + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(starts);
      osc.stop(starts + 0.115);
    });
  }

  return { unlock, play };
}
