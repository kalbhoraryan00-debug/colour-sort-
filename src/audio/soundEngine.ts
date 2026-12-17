class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.musicEnabled && this.musicTimer === null) {
        this.startMusicLoop();
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      if (this.ctx && this.ctx.state === 'running') {
        this.startMusicLoop();
      }
    } else {
      this.stopMusicLoop();
    }
  }

  private getContext(): AudioContext | null {
    if (!this.soundEnabled || !this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.16,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public pick(): void {
    this.playTone(420, 680, 0.09, 'sine', 0.16);
    this.playTone(840, 1020, 0.06, 'triangle', 0.07, 0.015);
  }

  public drop(): void {
    this.playTone(360, 210, 0.11, 'sine', 0.18);
    this.playTone(520, 440, 0.07, 'triangle', 0.08, 0.02);
  }

  public pour(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    // Soft bubbling liquid shimmer
    this.playTone(310, 560, 0.19, 'sine', 0.11, 0);
    this.playTone(440, 740, 0.15, 'sine', 0.08, 0.07);
    this.playTone(580, 880, 0.12, 'triangle', 0.06, 0.14);
  }

  public invalid(): void {
    this.playTone(190, 145, 0.09, 'triangle', 0.14, 0);
    this.playTone(165, 125, 0.11, 'triangle', 0.13, 0.09);
  }

  public tubeComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.18, 'triangle', 0.13, idx * 0.065);
    });
  }

  public levelWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === notes.length - 1 ? 0.42 : 0.18, 'triangle', 0.16, idx * 0.085);
    });
    this.playTone(261.63, 261.63, 0.45, 'sine', 0.12, 0.17);
  }

  public coin(): void {
    this.playTone(987.77, 987.77, 0.08, 'sine', 0.14, 0);
    this.playTone(1318.51, 1318.51, 0.22, 'sine', 0.15, 0.07);
  }

  public buttonTap(): void {
    this.playTone(580, 420, 0.045, 'sine', 0.09);
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    // Soft ambient pentatonic marimba loop (C major pentatonic)
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];

    const tick = () => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = scale[this.musicStep % scale.length];
      this.musicStep++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    };

    tick();
    this.musicTimer = window.setInterval(tick, 680);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
