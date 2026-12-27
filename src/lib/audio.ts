/**
 * Continuous haunting Doom-inspired procedural soundtrack engine (Web Audio API).
 * Synthesizes a dark D-minor sovereign score:
 * - Deep brass/sub-bass drone (D1 / A1)
 * - Eerie brooding gothic organ/pad fifths (D2 / F2 / A2 / C#3 minor-major tension)
 * - Distant cavernous heartbeat pulse
 * - Lightning crack, energy charge sweep, and subtle UI ticks
 * Automatically unlocks & begins playing cleanly on the visitor's first gesture.
 */

class DoomAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private soundtrackStarted = false;
  private heartbeatTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.44;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
        /* browser awaits gesture */
      });
    }
    return this.ctx;
  }

  public unlockAndStartSoundtrack() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (!this.soundtrackStarted) {
      this.startHauntingScore(ctx);
      this.soundtrackStarted = true;
    }
  }

  private startHauntingScore(ctx: AudioContext) {
    if (!this.masterGain) return;

    const scoreGain = ctx.createGain();
    scoreGain.gain.value = 0.001;
    scoreGain.connect(this.masterGain);
    scoreGain.gain.linearRampToValueAtTime(0.38, ctx.currentTime + 2.8);

    // Master low-pass cathedral darkness filter with slow ominous breathing
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.value = 280;
    masterFilter.Q.value = 2.6;
    masterFilter.connect(scoreGain);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.06;
    lfoGain.gain.value = 135;
    lfo.connect(lfoGain);
    lfoGain.connect(masterFilter.frequency);
    lfo.start();

    // Haunting D-minor / dark sovereign drone tones (Hz)
    const layers: Array<{ freq: number; type: OscillatorType; gain: number; detune?: number }> = [
      { freq: 36.71, type: "sawtooth", gain: 0.34 }, // D1 sub brass
      { freq: 55.0, type: "sawtooth", gain: 0.2 },   // A1 fifth
      { freq: 73.42, type: "triangle", gain: 0.22, detune: -4 }, // D2 organ
      { freq: 73.42, type: "sawtooth", gain: 0.11, detune: 5 },  // D2 detuned chorus
      { freq: 87.31, type: "triangle", gain: 0.13, detune: 2 },  // F2 dark minor 3rd
      { freq: 110.0, type: "sine", gain: 0.14 },     // A2 hollow fifth
      { freq: 138.59, type: "sine", gain: 0.055, detune: -3 },   // C#3 eerie tension shimmer
    ];

    for (const l of layers) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = l.type;
      osc.frequency.value = l.freq;
      if (l.detune) osc.detune.value = l.detune;
      g.gain.value = l.gain;
      osc.connect(g);
      g.connect(masterFilter);
      osc.start();
    }

    // Subtle cavernous war-drum heartbeat pulse every ~3.4 seconds
    const pulse = () => {
      if (!this.ctx || !this.masterGain || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const drum = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      drum.type = "sine";
      drum.frequency.setValueAtTime(64, now);
      drum.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      dg.gain.setValueAtTime(0.001, now);
      dg.gain.linearRampToValueAtTime(0.42, now + 0.03);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      drum.connect(dg);
      dg.connect(this.masterGain);
      drum.start(now);
      drum.stop(now + 0.9);
    };

    pulse();
    this.heartbeatTimer = window.setInterval(pulse, 3400);
  }

  public dispose() {
    if (this.heartbeatTimer) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  public playRumble(duration = 2.2) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + duration);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.38, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playChargeSweep(duration = 2.0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playLightningTear() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.65);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.85, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.9);
    subGain.gain.setValueAtTime(0.8, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.0);
  }

  public playHoverTick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.05);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playActivationPulse() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(370, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.45);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}

export const doomAudio = new DoomAudioEngine();
