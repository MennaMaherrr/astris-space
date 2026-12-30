/**
 * Cinema-grade procedural Web Audio API soundscape (zero external files).
 * Uses a real algorithmic stereo ConvolverNode reverb, gentle filtered pink-noise
 * cosmic wind, a warm pure-sine harmonic cathedral chord, and delicate shimmering chimes.
 */
class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private activeNodes: AudioNode[] = [];
  private chimeTimer: number | null = null;
  private isPlaying = false;

  private createImpulseResponse(ctx: AudioContext, durationSec = 4.2, decay = 2.8): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, durationSec = 4): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.isPlaying) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.24, now + 2.2);
    master.connect(ctx.destination);

    // Spacious cathedral reverb bus
    const reverb = ctx.createConvolver();
    reverb.buffer = this.createImpulseResponse(ctx, 4.5, 3.0);
    const reverbWet = ctx.createGain();
    reverbWet.gain.setValueAtTime(0.68, now);
    reverb.connect(reverbWet);
    reverbWet.connect(master);

    // 1. Soft breathing cosmic wind bed (pink noise -> warm lowpass -> LFO)
    const windSource = ctx.createBufferSource();
    windSource.buffer = this.createPinkNoiseBuffer(ctx, 5);
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(220, now);
    windFilter.Q.setValueAtTime(0.8, now);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.26, now);

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(reverb);
    windGain.connect(master);
    windSource.start(now);

    // 2. Lush warm pure-sine harmonic space pad (D2, A2, E3, F#3, A3 — zero harsh buzzy harmonics)
    const padNotes = [
      { freq: 73.42, gain: 0.24, detune: -2 },
      { freq: 110.0, gain: 0.16, detune: 2.5 },
      { freq: 164.81, gain: 0.08, detune: -3 },
      { freq: 185.0, gain: 0.06, detune: 3 },
      { freq: 220.0, gain: 0.05, detune: 0 },
    ];

    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.85, now);

    // Ultra-slow breathing LFO modulating the pad gently
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.setValueAtTime(0.11, now);
    lfoDepth.gain.setValueAtTime(0.12, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(padBus.gain);
    lfo.start(now);

    padBus.connect(reverb);

    const created: AudioNode[] = [windSource, lfo];
    for (const note of padNotes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);
      osc.detune.setValueAtTime(note.detune, now);
      g.gain.setValueAtTime(note.gain, now);
      osc.connect(g);
      g.connect(padBus);
      osc.start(now);
      created.push(osc);
    }

    // 3. Occasional delicate high crystalline starlight chime inside the reverb tail
    const chimeScale = [587.33, 659.25, 739.99, 880.0, 1174.66]; // D major pentatonic
    const scheduleChime = () => {
      if (!this.isPlaying || !this.ctx || !this.reverbNode) return;
      const t = this.ctx.currentTime;
      const freq = chimeScale[Math.floor(Math.random() * chimeScale.length)];
      const chimeOsc = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(freq, t);
      chimeGain.gain.setValueAtTime(0.0001, t);
      chimeGain.gain.linearRampToValueAtTime(0.032, t + 0.18);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(this.reverbNode);
      chimeOsc.start(t);
      chimeOsc.stop(t + 2.9);
    };

    this.chimeTimer = window.setInterval(scheduleChime, 4400);

    this.masterGain = master;
    this.windFilter = windFilter;
    this.reverbNode = reverb;
    this.activeNodes = created;
    this.isPlaying = true;
  }

  public updateTelemetry(scrollProgress: number, warpSpeed: number): void {
    if (!this.isPlaying || !this.ctx || !this.windFilter) return;
    const now = this.ctx.currentTime;
    const blackHoleProximity = Math.max(0, 1 - Math.abs(scrollProgress - 0.8) * 5);
    const targetCutoff = 190 + Math.min(1, warpSpeed) * 520 + blackHoleProximity * 180;
    this.windFilter.frequency.setTargetAtTime(targetCutoff, now, 0.25);
  }

  public playMeteorPulse(): void {
    if (!this.isPlaying || !this.ctx || !this.reverbNode) return;
    // Soft airy shimmer swell instead of a harsh synth beep
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createPinkNoiseBuffer(ctx, 1.4);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.9);
    bp.Q.setValueAtTime(1.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.reverbNode);
    noise.start(now);
    noise.stop(now + 1.2);
  }

  public stop(): void {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    const nodesToStop = this.activeNodes;
    window.setTimeout(() => {
      for (const node of nodesToStop) {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Ignore already stopped audio nodes
        }
      }
    }, 480);

    this.activeNodes = [];
    this.isPlaying = false;
  }
}

export const spaceAudio = new SpaceAudioEngine();
