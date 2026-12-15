export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (context === null) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      try {
        context = new AudioContextClass();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, delay, duration, type, volume, endFrequency) {
    const ctx = ensure();
    if (ctx === null) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  return {
    resume() {
      ensure();
    },
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) ensure();
      return enabled;
    },
    click() {
      tone(520, 0, 0.07, 'triangle', 0.05, 620);
    },
    find() {
      tone(660, 0, 0.18, 'sine', 0.13);
      tone(880, 0.07, 0.2, 'sine', 0.11);
      tone(1320, 0.14, 0.28, 'sine', 0.08);
    },
    wrong() {
      tone(160, 0, 0.22, 'sawtooth', 0.1, 78);
      tone(96, 0.02, 0.26, 'triangle', 0.09, 62);
    },
    hint() {
      tone(1046, 0, 0.12, 'sine', 0.07);
      tone(1318, 0.08, 0.14, 'sine', 0.06);
      tone(1568, 0.16, 0.2, 'sine', 0.05);
    },
    win() {
      const notes = [523, 659, 784, 1046, 1318];
      for (let i = 0; i < notes.length; i += 1) tone(notes[i], i * 0.11, 0.32, 'triangle', 0.1);
      tone(2093, 0.55, 0.5, 'sine', 0.06);
    },
  };
}
