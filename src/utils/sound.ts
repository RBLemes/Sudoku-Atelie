class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlace() {
    this.playTone(520, 0.085, 'triangle', 0.09);
  }

  playNote() {
    this.playTone(760, 0.045, 'sine', 0.045);
  }

  playErase() {
    this.playTone(310, 0.06, 'sine', 0.05);
  }

  playError() {
    this.playTone(190, 0.14, 'sawtooth', 0.055);
    this.playTone(155, 0.16, 'sawtooth', 0.045, 0.07);
  }

  playUnitComplete() {
    this.playTone(587.33, 0.12, 'triangle', 0.07, 0);
    this.playTone(783.99, 0.16, 'triangle', 0.075, 0.06);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.085, idx * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
