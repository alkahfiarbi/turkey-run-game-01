// Gobble Dash — SoundBank: every sound is synthesized live with WebAudio.
// No audio files, no network: a gobble is a few fast pitch drops, a pickup a
// bright two-note chime, a caught sting a falling minor phrase.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  // The browser only lets audio start after a user gesture, so the context is
  // created lazily on the first input, never at load.
  ensureContext() {
    if (this.context) return this.context;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.context = new AudioContextClass();
    } catch {
      this.context = null;
    }
    return this.context;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency, endFrequency, duration, type = 'sine', volume = 0.18, when = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const startAt = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startAt);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), startAt + duration);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  }

  // The turkey's gobble: three quick descending blips.
  gobble() {
    this.tone({ frequency: 520, endFrequency: 300, duration: 0.09, type: 'square', volume: 0.1 });
    this.tone({ frequency: 460, endFrequency: 260, duration: 0.09, type: 'square', volume: 0.1, when: 0.1 });
    this.tone({ frequency: 560, endFrequency: 320, duration: 0.12, type: 'square', volume: 0.12, when: 0.2 });
  }

  jump() {
    this.tone({ frequency: 320, endFrequency: 640, duration: 0.14, type: 'triangle', volume: 0.12 });
  }

  pickup() {
    this.tone({ frequency: 880, duration: 0.09, type: 'sine', volume: 0.16 });
    this.tone({ frequency: 1318, duration: 0.14, type: 'sine', volume: 0.16, when: 0.08 });
  }

  feather() {
    this.tone({ frequency: 659, duration: 0.1, type: 'sine', volume: 0.16 });
    this.tone({ frequency: 988, duration: 0.1, type: 'sine', volume: 0.16, when: 0.09 });
    this.tone({ frequency: 1318, duration: 0.18, type: 'sine', volume: 0.16, when: 0.18 });
  }

  // A squawk plus a low thud when the turkey is hit.
  squawk() {
    this.tone({ frequency: 900, endFrequency: 240, duration: 0.22, type: 'sawtooth', volume: 0.2 });
    this.tone({ frequency: 120, endFrequency: 60, duration: 0.2, type: 'sine', volume: 0.24, when: 0.02 });
  }

  spotted() {
    this.tone({ frequency: 220, endFrequency: 220, duration: 0.08, type: 'square', volume: 0.1 });
    this.tone({ frequency: 220, endFrequency: 220, duration: 0.08, type: 'square', volume: 0.1, when: 0.12 });
  }

  caughtSting() {
    this.tone({ frequency: 392, duration: 0.28, type: 'triangle', volume: 0.2 });
    this.tone({ frequency: 311, duration: 0.28, type: 'triangle', volume: 0.2, when: 0.26 });
    this.tone({ frequency: 233, duration: 0.55, type: 'triangle', volume: 0.2, when: 0.52 });
  }

  escapeFanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.22, type: 'triangle', volume: 0.18, when: i * 0.13 });
    });
    this.tone({ frequency: 1318, duration: 0.5, type: 'triangle', volume: 0.18, when: 0.55 });
  }

  click() {
    this.tone({ frequency: 700, duration: 0.05, type: 'square', volume: 0.08 });
  }
}
