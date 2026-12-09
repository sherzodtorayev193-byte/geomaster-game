// Procedural Web Audio API sound effects & pleasant background music engine (zero external audio dependencies)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlockAndStartMusic() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && !this.musicPlaying) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.unlockAndStartMusic();
    this.playTone(620, 0.06, 'triangle', 0.08, 0, 880);
  }

  public playCorrect() {
    this.unlockAndStartMusic();
    // Bright uplifting major triad arpeggio
    this.playTone(523.25, 0.14, 'triangle', 0.11, 0);      // C5
    this.playTone(659.25, 0.14, 'triangle', 0.11, 0.07);   // E5
    this.playTone(783.99, 0.18, 'triangle', 0.12, 0.14);   // G5
    this.playTone(1046.5, 0.28, 'sine', 0.11, 0.21);       // C6
  }

  public playIncorrect() {
    this.unlockAndStartMusic();
    // Gentle soft low double-tone
    this.playTone(233.08, 0.15, 'triangle', 0.1, 0, 196);
    this.playTone(185.0, 0.22, 'triangle', 0.09, 0.12, 155);
  }

  public playHint() {
    this.unlockAndStartMusic();
    this.playTone(880, 0.12, 'sine', 0.07, 0);
    this.playTone(1174.66, 0.18, 'sine', 0.07, 0.08);
  }

  public playTick() {
    if (!this.enabled) return;
    this.playTone(920, 0.035, 'sine', 0.045, 0, 680);
  }

  public playCelebration() {
    this.unlockAndStartMusic();
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.12, idx * 0.085);
    });
  }

  public startMusic() {
    if (!this.enabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicPlaying = true;
    // Gentle C-major / F-major / Am / G-major marimba explorer progression
    const pattern = [
      // C major 9
      261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 523.25, 392.0,
      // A minor 7
      220.0, 329.63, 392.0, 523.25, 392.0, 329.63, 440.0, 329.63,
      // F major 7
      174.61, 261.63, 329.63, 440.0, 329.63, 261.63, 349.23, 261.63,
      // G6
      196.0, 293.66, 392.0, 493.88, 392.0, 293.66, 329.63, 293.66,
    ];

    const stepMs = 420;
    const scheduleNext = () => {
      if (!this.musicPlaying || !this.enabled) return;
      if (this.ctx && this.ctx.state === 'running') {
        const freq = pattern[this.stepIndex % pattern.length];
        // Soft marimba pluck
        this.playTone(freq, 0.36, 'sine', 0.028, 0);
        // Subtle warm bass note on bar start
        if (this.stepIndex % 8 === 0) {
          this.playTone(freq * 0.5, 1.4, 'sine', 0.022, 0);
        }
        this.stepIndex++;
      }
      this.musicTimer = window.setTimeout(scheduleNext, stepMs);
    };

    scheduleNext();
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
