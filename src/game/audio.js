export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopMusic();
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _tone(freq, duration = 0.12, type = 'triangle', gainVal = 0.08, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  play(eventName) {
    if (this.muted) return;
    switch (eventName) {
      case 'pickup':
        this._tone(523.25, 0.08, 'triangle', 0.08);
        this._tone(659.25, 0.09, 'triangle', 0.08, 0.06);
        break;
      case 'dash':
        this._tone(320, 0.07, 'sine', 0.06);
        this._tone(480, 0.08, 'sine', 0.06, 0.04);
        break;
      case 'coffee':
        this._tone(440, 0.08, 'sine', 0.07);
        this._tone(554.37, 0.08, 'sine', 0.07, 0.07);
        this._tone(659.25, 0.12, 'sine', 0.08, 0.14);
        break;
      case 'work_started':
        this._tone(392, 0.07, 'square', 0.04);
        break;
      case 'step_completed':
        this._tone(587.33, 0.09, 'triangle', 0.08);
        this._tone(783.99, 0.12, 'triangle', 0.08, 0.08);
        break;
      case 'ticket_completed':
      case 'boss_phase_clear':
      case 'dona_graca_relief':
        this._tone(523.25, 0.1, 'triangle', 0.09);
        this._tone(659.25, 0.1, 'triangle', 0.09, 0.08);
        this._tone(783.99, 0.12, 'triangle', 0.09, 0.16);
        this._tone(1046.5, 0.18, 'triangle', 0.1, 0.24);
        break;
      case 'apple_alarm':
        this._tone(622.25, 0.14, 'sawtooth', 0.06);
        this._tone(466.16, 0.16, 'sawtooth', 0.06, 0.14);
        break;
      case 'dona_graca_ring':
      case 'ticket_spawned':
        this._tone(740, 0.07, 'sine', 0.06);
        this._tone(880, 0.07, 'sine', 0.06, 0.09);
        break;
      case 'error_buzz':
      case 'ticket_expired':
        this._tone(185, 0.16, 'sawtooth', 0.06);
        this._tone(146.83, 0.18, 'sawtooth', 0.06, 0.12);
        break;
      case 'level_complete':
      case 'victory': {
        // Festive Jingle Bells victory motif!
        const notes = [659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 783.99, 523.25, 587.33, 659.25];
        const times = [0, 0.14, 0.28, 0.52, 0.66, 0.8, 1.04, 1.18, 1.32, 1.46, 1.62];
        notes.forEach((n, i) => this._tone(n, 0.13, 'triangle', 0.09, times[i]));
        break;
      }
      default:
        break;
    }
  }

  startFestiveLoop() {
    if (this.muted || this.musicTimer) return;
    // Gentle soft holiday chime loop
    const melody = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0, 0, 0];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const note = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      if (note > 0) {
        this._tone(note, 0.18, 'sine', 0.022);
      }
    }, 360);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
