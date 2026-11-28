/**
 * Web Audio API Festive Chiptune & SFX Engine
 * Zero external audio files — unlocks cleanly on first mobile touch.
 */

class FestiveAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicMode = 'idle'; // 'idle' | 'safe' | 'tense'
    this.lastDecorTick = 0;

    // Cozy festive original jingle melody (MIDI note numbers, 0 = rest)
    // Inspired by cheerful music-box holiday carols in C major
    this.melody = [
      72, 0, 76, 79, 81, 0, 79, 0,
      76, 74, 72, 74, 76, 0, 0, 0,
      77, 0, 77, 81, 79, 0, 76, 0,
      74, 76, 74, 71, 72, 0, 0, 0,
      79, 0, 79, 84, 83, 81, 79, 0,
      77, 76, 74, 76, 79, 0, 0, 0,
      81, 0, 79, 76, 74, 76, 72, 0,
      74, 0, 71, 0, 72, 0, 0, 0,
    ];
    this.bass = [
      48, 0, 55, 0, 53, 0, 55, 0,
      48, 0, 52, 0, 55, 0, 48, 0,
      53, 0, 57, 0, 52, 0, 55, 0,
      50, 0, 55, 0, 48, 0, 55, 0,
      48, 0, 52, 0, 55, 0, 52, 0,
      53, 0, 50, 0, 55, 0, 43, 0,
      53, 0, 48, 0, 50, 0, 48, 0,
      50, 0, 55, 0, 48, 0, 0, 0,
    ];
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.musicMode !== 'idle') {
      this.startMusic(this.musicMode);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  midiToFreq(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  playTone(freq, duration, {
    type = 'triangle',
    gain = 0.12,
    delay = 0,
    slideTo = null,
    attack = 0.01,
  } = {}) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, { gain = 0.04, highpass = 4000, delay = 0 } = {}) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpass, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  startMusic(mode = 'safe') {
    this.musicMode = mode;
    if (this.muted || !this.ctx) return;
    this.stopMusic(false);
    const stepMs = mode === 'tense' ? 165 : 210;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.musicStep % this.melody.length;
      const m = this.melody[idx];
      const b = this.bass[idx];
      if (m) {
        this.playTone(this.midiToFreq(m), 0.19, {
          type: 'triangle',
          gain: this.musicMode === 'tense' ? 0.045 : 0.058,
        });
      }
      if (b) {
        this.playTone(this.midiToFreq(b), 0.24, {
          type: 'sine',
          gain: 0.045,
        });
      }
      // Subtle sleigh bell shaker on offbeats
      if (idx % 2 === 1) {
        this.playNoise(0.035, { gain: 0.015, highpass: 6500 });
      }
      this.musicStep++;
    }, stepMs);
  }

  setMusicTense(isTense) {
    const next = isTense ? 'tense' : 'safe';
    if (this.musicMode === next) return;
    this.musicMode = next;
    if (!this.muted && this.musicTimer) {
      this.startMusic(next);
    }
  }

  stopMusic(resetMode = true) {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (resetMode) {
      this.musicMode = 'idle';
    }
  }

  // ==================== SFX ====================

  playButtonTap() {
    this.unlock();
    this.playTone(580, 0.07, { type: 'sine', gain: 0.1, slideTo: 740 });
  }

  playDecorateTick(progressRatio = 0.5) {
    const now = performance.now();
    if (now - this.lastDecorTick < 115) return;
    this.lastDecorTick = now;
    const base = 520 + progressRatio * 420;
    this.playTone(base, 0.065, { type: 'triangle', gain: 0.075, slideTo: base * 1.15 });
    this.playNoise(0.025, { gain: 0.018, highpass: 5500 });
  }

  playSpotComplete() {
    const notes = [659.25, 783.99, 1046.5]; // E5 G5 C6 chime
    notes.forEach((f, i) => {
      this.playTone(f, 0.28, { type: 'triangle', gain: 0.13, delay: i * 0.055 });
    });
    this.playNoise(0.06, { gain: 0.025, highpass: 7200, delay: 0.08 });
  }

  playRoomClear() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.09, 0.18, 0.28, 0.42, 0.52];
    fanfare.forEach((f, i) => {
      this.playTone(f, i === 5 ? 0.45 : 0.16, {
        type: 'triangle',
        gain: 0.15,
        delay: times[i],
      });
    });
  }

  playFootstep() {
    this.playTone(135, 0.09, { type: 'sine', gain: 0.14, slideTo: 58 });
    this.playNoise(0.04, { gain: 0.02, highpass: 900 });
  }

  playDoorCreak() {
    this.playTone(310, 0.24, { type: 'sawtooth', gain: 0.045, slideTo: 485 });
    this.playTone(325, 0.22, { type: 'triangle', gain: 0.05, delay: 0.04, slideTo: 440 });
  }

  playDoorOpen() {
    this.playTone(220, 0.14, { type: 'square', gain: 0.07, slideTo: 165 });
  }

  playSafeWhistle() {
    // Cheeky 2-note innocent whistle
    this.playTone(1180, 0.14, { type: 'sine', gain: 0.06, slideTo: 1380 });
    this.playTone(1320, 0.22, { type: 'sine', gain: 0.055, delay: 0.16, slideTo: 1080 });
  }

  playClutchBonus() {
    this.playTone(880, 0.12, { type: 'triangle', gain: 0.12 });
    this.playTone(1174.66, 0.22, { type: 'triangle', gain: 0.13, delay: 0.08 });
  }

  playCaughtStrike() {
    // Cartoon busted horn + record drop
    this.playTone(440, 0.12, { type: 'sawtooth', gain: 0.13, slideTo: 290 });
    this.playTone(260, 0.34, { type: 'sawtooth', gain: 0.14, delay: 0.11, slideTo: 130 });
    this.playTone(215, 0.34, { type: 'square', gain: 0.09, delay: 0.11, slideTo: 110 });
  }

  playGameOver() {
    const notes = [392, 369.99, 349.23, 329.63];
    notes.forEach((f, i) => {
      this.playTone(f, i === 3 ? 0.55 : 0.2, {
        type: 'sawtooth',
        gain: 0.1,
        delay: i * 0.2,
        slideTo: i === 3 ? 270 : null,
      });
    });
  }

  playTimerTick(urgent = false) {
    this.playTone(urgent ? 980 : 740, 0.055, {
      type: 'triangle',
      gain: urgent ? 0.095 : 0.06,
    });
  }

  playDistraction(type) {
    if (type === 'tv') {
      // Referee whistle trill
      this.playTone(2400, 0.14, { type: 'sine', gain: 0.09, slideTo: 2550 });
      this.playTone(2550, 0.16, { type: 'sine', gain: 0.09, delay: 0.15, slideTo: 2300 });
    } else if (type === 'snacks') {
      // Sparkle oven ding!
      this.playTone(1318.5, 0.35, { type: 'sine', gain: 0.14 });
      this.playTone(1975.5, 0.28, { type: 'triangle', gain: 0.08, delay: 0.05 });
    } else {
      // Thermostat beep-beep alarm!
      this.playTone(1050, 0.09, { type: 'square', gain: 0.09 });
      this.playTone(1450, 0.12, { type: 'square', gain: 0.09, delay: 0.11 });
      this.playTone(1050, 0.09, { type: 'square', gain: 0.08, delay: 0.25 });
    }
  }
}

export const audio = new FestiveAudio();
