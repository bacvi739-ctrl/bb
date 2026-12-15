/* ==========================================================================
   裝甲誌 · 戰車實戰音效合成引擎（Pure Web Audio API）
   提供引擎怠速與油門轟鳴（柴油 V12 / 燃氣渦輪）、履帶行進聲、
   砲塔旋轉伺服音、主砲開火、同軸機槍、裝甲跳彈與擊毀爆炸聲效
   ========================================================================== */

class TankSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.volume = 0.65;

    // Continuous engine & track nodes
    this.engineRunning = false;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineLfo = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.trackSource = null;
    this.trackFilter = null;
    this.trackGain = null;
    this.noiseBuffer = null;
    this.engineType = 'diesel';
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(2.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  startEngine(engineDesc = '') {
    if (!this.init() || this.engineRunning) return;
    const isTurbine = engineDesc.includes('渦輪') && engineDesc.includes('AGT1500');
    this.engineType = isTurbine ? 'turbine' : 'diesel';

    const now = this.ctx.currentTime;

    // Primary engine oscillator
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineLfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.001, now);

    if (this.engineType === 'turbine') {
      // M1 Abrams AGT1500 jet-like turbine whine + deep air intake rumble
      this.engineOsc1.type = 'sawtooth';
      this.engineOsc1.frequency.setValueAtTime(86, now);
      this.engineOsc2.type = 'sine';
      this.engineOsc2.frequency.setValueAtTime(340, now);
      this.engineLfo.type = 'sine';
      this.engineLfo.frequency.setValueAtTime(16, now);
      lfoGain.gain.setValueAtTime(12, now);
      this.engineFilter.frequency.setValueAtTime(520, now);
      this.engineGain.gain.linearRampToValueAtTime(0.11, now + 0.35);
    } else {
      // Heavy V12 Diesel cylinder chug
      this.engineOsc1.type = 'sawtooth';
      this.engineOsc1.frequency.setValueAtTime(42, now);
      this.engineOsc2.type = 'triangle';
      this.engineOsc2.frequency.setValueAtTime(84, now);
      this.engineLfo.type = 'sine';
      this.engineLfo.frequency.setValueAtTime(11, now);
      lfoGain.gain.setValueAtTime(18, now);
      this.engineFilter.frequency.setValueAtTime(190, now);
      this.engineGain.gain.linearRampToValueAtTime(0.15, now + 0.35);
    }

    this.engineLfo.connect(lfoGain);
    lfoGain.connect(this.engineFilter.frequency);

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start(now);
    this.engineOsc2.start(now);
    this.engineLfo.start(now);

    // Track mechanical clatter loop (filtered noise)
    this.trackSource = this.ctx.createBufferSource();
    this.trackSource.buffer = this.noiseBuffer;
    this.trackSource.loop = true;

    this.trackFilter = this.ctx.createBiquadFilter();
    this.trackFilter.type = 'bandpass';
    this.trackFilter.frequency.setValueAtTime(280, now);
    this.trackFilter.Q.setValueAtTime(1.6, now);

    this.trackGain = this.ctx.createGain();
    this.trackGain.gain.setValueAtTime(0.0, now);

    this.trackSource.connect(this.trackFilter);
    this.trackFilter.connect(this.trackGain);
    this.trackGain.connect(this.masterGain);
    this.trackSource.start(now);

    this.engineRunning = true;
  }

  updateEngine(speedRatio, isTurning) {
    if (!this.engineRunning || !this.ctx) return;
    const now = this.ctx.currentTime;
    const throttle = Math.min(1, Math.max(0, speedRatio + (isTurning ? 0.25 : 0)));

    if (this.engineType === 'turbine') {
      this.engineOsc1.frequency.setTargetAtTime(86 + throttle * 65, now, 0.08);
      this.engineOsc2.frequency.setTargetAtTime(340 + throttle * 320, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(520 + throttle * 560, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.10 + throttle * 0.11, now, 0.08);
    } else {
      this.engineOsc1.frequency.setTargetAtTime(42 + throttle * 38, now, 0.08);
      this.engineOsc2.frequency.setTargetAtTime(84 + throttle * 74, now, 0.08);
      this.engineLfo.frequency.setTargetAtTime(11 + throttle * 16, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(190 + throttle * 260, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.14 + throttle * 0.14, now, 0.08);
    }

    // Track clatter intensifies when moving
    this.trackFilter.frequency.setTargetAtTime(220 + throttle * 380, now, 0.06);
    this.trackGain.gain.setTargetAtTime(throttle * 0.14, now, 0.06);
  }

  stopEngine() {
    if (!this.engineRunning) return;
    const nodes = [this.engineOsc1, this.engineOsc2, this.engineLfo, this.trackSource];
    nodes.forEach((n) => {
      try {
        if (n) n.stop();
      } catch {
        // Already stopped
      }
      try {
        if (n) n.disconnect();
      } catch {
        // Ignore
      }
    });
    [this.engineFilter, this.engineGain, this.trackFilter, this.trackGain].forEach((n) => {
      try {
        if (n) n.disconnect();
      } catch {
        // Ignore
      }
    });
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineLfo = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.trackSource = null;
    this.trackFilter = null;
    this.trackGain = null;
    this.engineRunning = false;
  }

  playCannonFire(caliberMm = 120) {
    if (!this.init()) return;
    const now = this.ctx.currentTime;
    const punchScale = caliberMm >= 125 ? 1.15 : caliberMm <= 105 ? 0.85 : 1.0;

    // 1. Sub-bass shockwave punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135 / punchScale, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
    oscGain.gain.setValueAtTime(0.65, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);

    // 2. High-pressure propellant blast noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.55);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.64);

    // 3. Breech metallic shell clink after 220ms
    const clink = this.ctx.createOscillator();
    const clinkGain = this.ctx.createGain();
    clink.type = 'triangle';
    clink.frequency.setValueAtTime(920, now + 0.22);
    clink.frequency.exponentialRampToValueAtTime(420, now + 0.34);
    clinkGain.gain.setValueAtTime(0.0001, now);
    clinkGain.gain.setValueAtTime(0.09, now + 0.22);
    clinkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    clink.connect(clinkGain);
    clinkGain.connect(this.masterGain);
    clink.start(now + 0.22);
    clink.stop(now + 0.38);
  }

  playMachineGun() {
    if (!this.init()) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.07);
  }

  playArmorHit(penetrated = true) {
    if (!this.init()) return;
    const now = this.ctx.currentTime;

    if (!penetrated) {
      // Metallic armor ricochet ping
      const ping = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(1850, now);
      ping.frequency.exponentialRampToValueAtTime(640, now + 0.32);
      pGain.gain.setValueAtTime(0.24, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      ping.connect(pGain);
      pGain.connect(this.masterGain);
      ping.start(now);
      ping.stop(now + 0.36);
      return;
    }

    // Penetrating heavy crunch
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    oGain.gain.setValueAtTime(0.32, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.26);
  }

  playApsIntercept() {
    if (!this.init()) return;
    const now = this.ctx.currentTime;

    // Radar lock chirp + countermeasure burst
    const chirp = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    chirp.type = 'square';
    chirp.frequency.setValueAtTime(1120, now);
    chirp.frequency.setValueAtTime(1560, now + 0.04);
    cGain.gain.setValueAtTime(0.11, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    chirp.connect(cGain);
    cGain.connect(this.masterGain);
    chirp.start(now);
    chirp.stop(now + 0.11);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(700, now + 0.05);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.setValueAtTime(0.26, now + 0.05);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now + 0.05);
    noise.stop(now + 0.24);
  }

  playSmokeDeploy() {
    if (!this.init()) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.45);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.52);
  }

  playExplosion() {
    if (!this.init()) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(96, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.85);
    sGain.gain.setValueAtTime(0.65, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.92);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.95);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.05);
  }
}

export const soundEngine = new TankSoundEngine();
