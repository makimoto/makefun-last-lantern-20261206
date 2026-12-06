(() => {
  'use strict';

  const tones = {
    look: [330],
    take: [490, 660],
    use: [390, 520],
    talk: [260, 330],
    exit: [215],
    light: [320, 450, 640],
  };

  function createAudio() {
    let context;

    return {
      unlock() {
        if (!window.AudioContext) return;
        context ??= new AudioContext();
        if (context.state === 'suspended') context.resume().catch(() => {});
      },
      play(sound) {
        if (context?.state !== 'running' || !tones[sound]) return;
        tones[sound].forEach((frequency, index) => {
          const at = context.currentTime + index * 0.045;
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          oscillator.type = sound === 'look' ? 'sine' : 'triangle';
          oscillator.frequency.value = frequency;
          envelope.gain.setValueAtTime(0.0001, at);
          envelope.gain.exponentialRampToValueAtTime(0.035, at + 0.014);
          envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
          oscillator.connect(envelope);
          envelope.connect(context.destination);
          oscillator.start(at);
          oscillator.stop(at + 0.115);
        });
      },
    };
  }

  window.Lantern.createAudio = createAudio;
})();
