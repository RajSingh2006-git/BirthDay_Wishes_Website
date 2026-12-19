/**
 * Gentle Soft Felt-Piano Music Engine
 * -----------------------------------
 * Checks first if a local audio file exists at `/music/birthday-piano.mp3`.
 * If not, seamlessly plays a warm, romantic, slow instrumental piano piece
 * synthesized in real time with Web Audio API (no autoplay, starts only on click).
 */

const NOTE_FREQS: Record<string, number> = {
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

interface PianoEvent {
  notes: string[];
  delay: number; // beats from start of phrase
  duration: number; // seconds
  velocity: number;
}

// A tender, nostalgic 8-bar F-major romantic piano progression
const PHRASE: PianoEvent[] = [
  // Bar 1: Fmaj9
  { notes: ['F3', 'C4', 'A4'], delay: 0, duration: 3.4, velocity: 0.24 },
  { notes: ['G4'], delay: 0.85, duration: 2.0, velocity: 0.16 },
  { notes: ['A4'], delay: 1.7, duration: 2.2, velocity: 0.19 },
  { notes: ['C5'], delay: 2.55, duration: 2.4, velocity: 0.22 },
  // Bar 2: Dm9
  { notes: ['D4', 'A4'], delay: 4.0, duration: 3.4, velocity: 0.2 },
  { notes: ['F4'], delay: 4.85, duration: 2.2, velocity: 0.15 },
  { notes: ['E5'], delay: 5.7, duration: 2.4, velocity: 0.2 },
  { notes: ['D5'], delay: 6.55, duration: 2.4, velocity: 0.18 },
  // Bar 3: Bbmaj7
  { notes: ['Bb3', 'F4', 'D5'], delay: 8.0, duration: 3.5, velocity: 0.22 },
  { notes: ['C5'], delay: 8.85, duration: 2.2, velocity: 0.16 },
  { notes: ['A4'], delay: 9.7, duration: 2.2, velocity: 0.17 },
  { notes: ['F4'], delay: 10.55, duration: 2.2, velocity: 0.14 },
  // Bar 4: C6sus -> C
  { notes: ['C4', 'G4', 'A4'], delay: 12.0, duration: 3.4, velocity: 0.2 },
  { notes: ['G4'], delay: 12.9, duration: 2.0, velocity: 0.16 },
  { notes: ['E4'], delay: 13.8, duration: 2.4, velocity: 0.15 },
  { notes: ['G4'], delay: 14.7, duration: 2.0, velocity: 0.17 },
  // Bar 5: Am7
  { notes: ['A3', 'E4', 'C5'], delay: 16.0, duration: 3.4, velocity: 0.21 },
  { notes: ['D5'], delay: 16.9, duration: 2.1, velocity: 0.18 },
  { notes: ['C5'], delay: 17.8, duration: 2.2, velocity: 0.17 },
  { notes: ['A4'], delay: 18.65, duration: 2.2, velocity: 0.15 },
  // Bar 6: Bbmaj9
  { notes: ['Bb3', 'F4', 'D4'], delay: 20.0, duration: 3.4, velocity: 0.2 },
  { notes: ['C5'], delay: 20.9, duration: 2.2, velocity: 0.18 },
  { notes: ['D5'], delay: 21.8, duration: 2.2, velocity: 0.17 },
  { notes: ['F5'], delay: 22.65, duration: 2.6, velocity: 0.19 },
  // Bar 7: Gm9
  { notes: ['G3', 'D4', 'Bb4'], delay: 24.0, duration: 3.5, velocity: 0.2 },
  { notes: ['A4'], delay: 24.9, duration: 2.2, velocity: 0.16 },
  { notes: ['C5'], delay: 25.8, duration: 2.3, velocity: 0.19 },
  { notes: ['A4'], delay: 26.65, duration: 2.2, velocity: 0.16 },
  // Bar 8: C9 -> F resolve
  { notes: ['C4', 'G4', 'E5'], delay: 28.0, duration: 2.8, velocity: 0.19 },
  { notes: ['D5'], delay: 29.1, duration: 2.0, velocity: 0.16 },
  { notes: ['C5'], delay: 30.2, duration: 3.0, velocity: 0.18 },
];

const BEAT_SECONDS = 0.78;
const PHRASE_DURATION_MS = 32 * BEAT_SECONDS * 1000;

export class GentlePianoPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private timer: number | null = null;
  private isPlaying = false;
  private htmlAudio: HTMLAudioElement | null = null;
  private mode: 'unknown' | 'file' | 'synth' = 'unknown';

  constructor(private audioUrl: string) {}

  private async checkAudioFile(): Promise<boolean> {
    if (this.mode === 'file') return true;
    if (this.mode === 'synth') return false;
    try {
      const response = await fetch(this.audioUrl, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.startsWith('audio/')) {
        this.mode = 'file';
        return true;
      }
    } catch {
      // Fallback to warm synthesized piano
    }
    this.mode = 'synth';
    return false;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      // Soft warm low-pass filter to emulate felt piano hammers
      const feltFilter = this.ctx.createBiquadFilter();
      feltFilter.type = 'lowpass';
      feltFilter.frequency.value = 1850;
      feltFilter.Q.value = 0.7;

      // Gentle room impulse response reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(this.ctx, 2.8, 2.6);
      const reverbMix = this.ctx.createGain();
      reverbMix.gain.value = 0.34;

      this.masterGain.connect(feltFilter);
      feltFilter.connect(this.ctx.destination);
      feltFilter.connect(this.reverbNode);
      this.reverbNode.connect(reverbMix);
      reverbMix.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private createRoomImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  private triggerPianoNote(freq: number, startTime: number, duration: number, velocity: number): void {
    const ctx = this.ctx;
    const out = this.masterGain;
    if (!ctx || !out) return;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(velocity, startTime + 0.032);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    // Fundamental warm sine
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Soft 2nd harmonic triangle for woody piano resonance
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const h2Gain = ctx.createGain();
    h2Gain.gain.value = 0.14;

    // Gentle detuned shimmer string
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 1.0018, startTime);
    const h3Gain = ctx.createGain();
    h3Gain.gain.value = 0.25;

    osc1.connect(noteGain);
    osc2.connect(h2Gain);
    h2Gain.connect(noteGain);
    osc3.connect(h3Gain);
    h3Gain.connect(noteGain);
    noteGain.connect(out);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);

    const stopAt = startTime + duration + 0.08;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  private schedulePhrase(): void {
    if (!this.isPlaying || !this.ctx) return;
    const base = this.ctx.currentTime + 0.08;
    for (const event of PHRASE) {
      const t = base + event.delay * BEAT_SECONDS;
      event.notes.forEach((n, idx) => {
        const freq = NOTE_FREQS[n];
        if (freq) {
          this.triggerPianoNote(freq, t + idx * 0.055, event.duration, event.velocity);
        }
      });
    }
    this.timer = window.setTimeout(() => this.schedulePhrase(), PHRASE_DURATION_MS);
  }

  async play(): Promise<void> {
    if (this.isPlaying) return;
    const hasFile = await this.checkAudioFile();
    if (hasFile) {
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio(this.audioUrl);
        this.htmlAudio.loop = true;
        this.htmlAudio.volume = 0.35;
      }
      await this.htmlAudio.play();
      this.isPlaying = true;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.45, now + 0.9);
    this.schedulePhrase();
  }

  pause(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
  }

  dispose(): void {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.htmlAudio = null;
  }
}
