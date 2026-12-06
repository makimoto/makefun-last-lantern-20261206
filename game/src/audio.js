// Tiny WebAudio blips, synthesised on the spot — no audio assets. Each
// interaction verb gets its own little pitch figure so a click answers
// with sound as well as motion. The context is only created after the
// player's first gesture (unlock), as browsers require.

const BLIPS = {
  look: [330],
  take: [490, 660],
  use: [390, 520],
  talk: [260, 330],
  exit: [215],
  light: [320, 450, 640],
};

export function createAudio() {
  let context = null;

  function unlock() {
    if (!window.AudioContext) return;
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function play(soundName) {
    const figure = BLIPS[soundName];
    if (!context || context.state !== 'running' || !figure) return;
    figure.forEach((frequency, index) => {
      const at = context.currentTime + index * 0.045;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = soundName === 'look' ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, at);
      envelope.gain.exponentialRampToValueAtTime(0.035, at + 0.014);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.115);
    });
  }

  return { unlock, play };
}
