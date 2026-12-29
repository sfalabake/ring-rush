const SOUND_STORAGE_KEY = "ringrush_muted_v1";

export class SoundEffects {
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuteState();
  }

  loadMuteState() {
    try {
      return window.localStorage.getItem(SOUND_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  saveMuteState() {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveMuteState();
    return this.muted;
  }

  ensureContext() {
    if (this.muted) {
      return null;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  playTone({
    frequency,
    duration = 0.09,
    type = "sine",
    volume = 0.14,
    delay = 0,
  }) {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const startTime = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  }

  playHit(score, maxNumber) {
    const progress = maxNumber > 0 ? score / maxNumber : 0;
    const frequency = 440 + progress * 340;
    this.playTone({
      frequency,
      duration: 0.08,
      type: "triangle",
      volume: 0.15,
    });
  }

  playMiss() {
    this.playTone({
      frequency: 170,
      duration: 0.14,
      type: "sawtooth",
      volume: 0.1,
    });
  }

  playTick() {
    this.playTone({
      frequency: 880,
      duration: 0.045,
      type: "sine",
      volume: 0.07,
    });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, idx) => {
      this.playTone({
        frequency,
        duration: 0.18,
        type: "triangle",
        volume: 0.16,
        delay: idx * 0.09,
      });
    });
  }

  playGameOver() {
    const notes = [330, 261.63, 196];
    notes.forEach((frequency, idx) => {
      this.playTone({
        frequency,
        duration: 0.18,
        type: "sine",
        volume: 0.13,
        delay: idx * 0.11,
      });
    });
  }
}
