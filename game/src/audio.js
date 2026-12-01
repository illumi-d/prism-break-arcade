// Prism Break — every sound is synthesised with WebAudio. No audio files
// and no network: short oscillator blips with a gain envelope, pitched so
// each game event has its own voice.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Browsers unlock audio only after a gesture; call from the first input.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.3;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.3;
    return this.muted;
  }

  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  paddle() { this.blip(300, 0.06, 'triangle', 0.16, 420); }
  wall() { this.blip(220, 0.05, 'triangle', 0.1, 260); }
  brick(pitch) { this.blip(520 + (pitch || 0) * 40, 0.08, 'square', 0.09, 700); }
  crack() { this.blip(180, 0.09, 'sawtooth', 0.12, 90); }
  power() {
    this.blip(660, 0.1, 'sine', 0.14, 990);
    setTimeout(() => this.blip(990, 0.12, 'sine', 0.12, 1320), 70);
  }
  laser() { this.blip(980, 0.09, 'square', 0.07, 240); }
  lose() {
    this.blip(220, 0.25, 'sawtooth', 0.18, 70);
    setTimeout(() => this.blip(160, 0.3, 'sawtooth', 0.14, 55), 120);
  }
  level() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.blip(f, 0.22, 'triangle', 0.15), i * 110));
  }
  victory() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.blip(f, 0.32, 'triangle', 0.15), i * 130));
  }
  gameOver() {
    [392, 330, 262, 175].forEach((f, i) => setTimeout(() => this.blip(f, 0.38, 'triangle', 0.14), i * 170));
  }
}
