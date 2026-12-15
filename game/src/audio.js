// Tiny synthesised sound: a warm chime for a find, a soft thud for a mistake, a sparkle for a hint
// and an arpeggio for a finished room. No files, no samples, no network — just oscillators and
// gain envelopes made with the WebAudio API the browser already has.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      try {
        context = new Ctor();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }
    return context;
  }

  /** One shaped note: frequency really is allowed to glide to `slideTo`. */
  function note(freq, startOffset, duration, options = {}) {
    const audio = ensure();
    if (!audio) return;
    const { type = 'sine', volume = 0.16, slideTo = null } = options;
    const start = audio.currentTime + startOffset;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function find() {
    note(880, 0, 0.22, { type: 'sine', volume: 0.15 });
    note(1318.5, 0.075, 0.3, { type: 'sine', volume: 0.12 });
    note(1760, 0.15, 0.34, { type: 'triangle', volume: 0.06 });
  }

  function wrong() {
    note(150, 0, 0.2, { type: 'sawtooth', volume: 0.11, slideTo: 82 });
    note(96, 0.03, 0.24, { type: 'sine', volume: 0.1, slideTo: 60 });
  }

  function hint() {
    note(1046.5, 0, 0.16, { type: 'triangle', volume: 0.08 });
    note(1318.5, 0.07, 0.18, { type: 'triangle', volume: 0.07 });
    note(1568, 0.14, 0.24, { type: 'sine', volume: 0.06 });
  }

  function win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      note(freq, index * 0.11, 0.42, { type: 'triangle', volume: 0.1 });
      note(freq * 2, index * 0.11 + 0.02, 0.3, { type: 'sine', volume: 0.035 });
    });
    note(1318.5, 0.48, 0.7, { type: 'sine', volume: 0.07 });
  }

  function click() {
    note(620, 0, 0.06, { type: 'triangle', volume: 0.05 });
  }

  return {
    find,
    wrong,
    hint,
    win,
    click,
    toggle() {
      muted = !muted;
      return muted;
    },
    setMuted(value) {
      muted = Boolean(value);
    },
    isMuted() {
      return muted;
    },
  };
}
