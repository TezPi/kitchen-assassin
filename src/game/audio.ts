import type { SoundEvent } from './types';

class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastChopAt = 0;
  private lastFoamAt = 0;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(value: boolean): void {
    this.muted = value;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext;
      if (AudioCtor) {
        this.ctx = new AudioCtor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, filterFreq: number, gainPeak = 0.08): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  playUiClick(): void {
    this.playTone(540, 740, 0.06, 'sine', 0.09);
  }

  play(event: SoundEvent): void {
    if (this.muted) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    switch (event) {
      case 'pickup':
        this.playTone(380, 620, 0.08, 'triangle', 0.13);
        break;
      case 'drop':
        this.playTone(280, 170, 0.075, 'triangle', 0.12);
        break;
      case 'chop':
        if (nowMs - this.lastChopAt < 160) return;
        this.lastChopAt = nowMs;
        this.playNoise(0.045, 1900, 0.09);
        this.playTone(220, 110, 0.045, 'square', 0.06);
        break;
      case 'cookReady':
        this.playTone(660, 880, 0.11, 'sine', 0.14, 0);
        this.playTone(880, 1175, 0.14, 'sine', 0.14, 0.09);
        break;
      case 'fireStart':
        this.playTone(520, 390, 0.14, 'sawtooth', 0.11, 0);
        this.playTone(520, 390, 0.14, 'sawtooth', 0.11, 0.16);
        break;
      case 'foamSpray':
        if (nowMs - this.lastFoamAt < 140) return;
        this.lastFoamAt = nowMs;
        this.playNoise(0.11, 1200, 0.08);
        break;
      case 'fireExtinguished':
        this.playTone(440, 660, 0.1, 'triangle', 0.13, 0);
        this.playTone(660, 990, 0.16, 'triangle', 0.13, 0.08);
        break;
      case 'washComplete':
        this.playNoise(0.09, 2600, 0.06);
        this.playTone(590, 920, 0.12, 'sine', 0.12, 0.04);
        break;
      case 'dash':
        this.playNoise(0.09, 950, 0.09);
        this.playTone(260, 420, 0.09, 'sine', 0.08);
        break;
      case 'serveSuccess':
        this.playTone(523.25, 523.25, 0.09, 'triangle', 0.15, 0);
        this.playTone(659.25, 659.25, 0.09, 'triangle', 0.15, 0.08);
        this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.16, 0.16);
        break;
      case 'serveFail':
        this.playTone(260, 180, 0.14, 'sawtooth', 0.11, 0);
        this.playTone(190, 130, 0.18, 'sawtooth', 0.11, 0.12);
        break;
      case 'orderExpire':
        this.playTone(340, 210, 0.18, 'sawtooth', 0.09);
        break;
      case 'countdownTick':
        this.playTone(880, 820, 0.05, 'sine', 0.08);
        break;
      case 'shiftEnd':
        this.playTone(523.25, 523.25, 0.14, 'triangle', 0.16, 0);
        this.playTone(659.25, 659.25, 0.14, 'triangle', 0.16, 0.13);
        this.playTone(783.99, 783.99, 0.14, 'triangle', 0.16, 0.26);
        this.playTone(1046.5, 1046.5, 0.34, 'triangle', 0.18, 0.39);
        break;
    }
  }
}

export const arcadeAudio = new ArcadeAudioEngine();
