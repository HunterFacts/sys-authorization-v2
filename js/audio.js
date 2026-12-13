/* ==========================================================================
   PERMSEC AUDIO ENGINE — Crash Meltdown, Skull Laugh, Voice & Glitch Synth
   Pure Web Audio API (zero external files, works on file:// & http://)
   ========================================================================== */

(function (global) {
  'use strict';

  // Pseudo-vowel formant frequencies (Hz) for synthetic robotic skull speech/laugh
  const FORMANTS = [
    { f1: 760, f2: 1220, q: 5.8 }, // AH (laugh core)
    { f1: 680, f2: 1680, q: 6.2 }, // AE (maniacal cackle)
    { f1: 520, f2: 1920, q: 6.4 }, // EH
    { f1: 360, f2: 2280, q: 6.6 }, // EE
    { f1: 450, f2: 900,  q: 5.2 }, // OH
    { f1: 310, f2: 740,  q: 5.5 }  // OO
  ];

  // Dark cyberpunk Phrygian synth bassline frequencies (Hz)
  const BASS_PATTERN = [
    36.71, 36.71, 0, 36.71,
    38.89, 0, 36.71, 32.70,
    36.71, 36.71, 43.65, 0,
    38.89, 36.71, 0, 29.14
  ];

  function createBitcrushCurve(steps, drive) {
    const samples = 4096;
    const curve = new Float32Array(samples);
    const stepCount = Math.max(2, steps);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      const driven = Math.tanh(x * drive);
      const quantized = Math.round(driven * stepCount) / stepCount;
      curve[i] = Math.max(-1, Math.min(1, quantized));
    }
    return curve;
  }

  function createSoftClipCurve(amount) {
    const samples = 2048;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  class PermSecAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.analyser = null;
      this.freqData = null;
      this.timeData = null;

      this.noiseBuffer = null;
      this.crushCurveHeavy = createBitcrushCurve(4, 3.6);
      this.crushCurveMid = createBitcrushCurve(8, 2.4);
      this.clipCurve = createSoftClipCurve(72);

      this.isInitialized = false;
      this.isMuted = false;
      this.isRunning = false;
      this.masterVolume = 0.6;
      this.intensityMode = 'auto'; // 'auto' | 'skull' | 'overload'

      // Scheduled jaw animation envelopes synced to exact AudioContext time
      this.jawEvents = [];
      this.smoothJaw = 0;

      // Ambient hum & sequencer timers
      this.humNodes = [];
      this.pulseTimer = null;
      this.directorTimer = null;
      this.introTimers = [];
      this.pulseStep = 0;

      // Callback to notify visual renderer of audio spikes
      this.onAudioEvent = null;
    }

    init() {
      if (this.isInitialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }

      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6.5, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.13, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.62;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      const length = Math.floor(this.ctx.sampleRate * 2.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      this.isInitialized = true;
      return true;
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0.0001 : this.masterVolume, now, 0.025);
      }
    }

    toggleMute() {
      this.setMuted(!this.isMuted);
      return this.isMuted;
    }

    setMode(mode) {
      this.intensityMode = mode;
    }

    emitVisualEvent(type, intensity, duration, meta) {
      if (typeof this.onAudioEvent === 'function') {
        this.onAudioEvent({ type, intensity, duration, meta });
      }
    }

    /* ----------------------------------------------------------------------
       PHASE 1: EXTREME PRE-SKULL GLITCH MELTDOWN (FAKE PC CRASH + CRT SNAP!)
       Duration: ~1.65s of terrifying frozen-buffer buzz, static blasts,
       modem rips & CRT monitor shutdown whine -> 0.25s dead silence!
       ---------------------------------------------------------------------- */
    playPreSkullMeltdown() {
      if (!this.init()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // 1. Sharp electrical error zap right on red error flash (0.00s)
      this._scheduleMicroStatic(now, 0.09, 0.42);
      this.playDataScreech(now, 6, 0.018, 0.24);

      // 2. Classic frozen PC / BSOD audio-buffer loop stutter ("BZZZZ-KRRT-BZZZZ!")
      const buzzSlices = [
        { t: 0.08, d: 0.16, f: 68 },
        { t: 0.27, d: 0.12, f: 96 },
        { t: 0.43, d: 0.22, f: 54 },
        { t: 0.72, d: 0.15, f: 112 },
        { t: 0.92, d: 0.19, f: 62 },
        { t: 1.15, d: 0.24, f: 48 }
      ];

      buzzSlices.forEach((s) => {
        const osc = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modG = ctx.createGain();
        const crusher = ctx.createWaveShaper();
        const g = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(s.f, now + s.t);
        mod.type = 'square';
        mod.frequency.setValueAtTime(22 + Math.random() * 48, now + s.t);
        modG.gain.setValueAtTime(140, now + s.t);
        mod.connect(modG);
        modG.connect(osc.frequency);

        crusher.curve = this.crushCurveHeavy;
        g.gain.setValueAtTime(0.34, now + s.t);
        g.gain.setValueAtTime(0.32, now + s.t + s.d - 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + s.t + s.d);

        osc.connect(crusher);
        crusher.connect(g);
        g.connect(this.compressor);

        osc.start(now + s.t);
        mod.start(now + s.t);
        osc.stop(now + s.t + s.d + 0.02);
        mod.stop(now + s.t + s.d + 0.02);
      });

      // 3. Escalating harsh TV static bursts & system panic error chirps (0.30s -> 1.40s)
      const staticHits = [0.30, 0.56, 0.78, 1.02, 1.24, 1.38];
      staticHits.forEach((offset, idx) => {
        this._scheduleMicroStatic(now + offset, 0.11 + idx * 0.015, 0.34 + idx * 0.03);
        if (idx % 2 === 0) {
          this.playDataScreech(now + offset + 0.02, 8 + idx, 0.02, 0.22);
        }
      });

      // 4. Harsh error alert dual-beeps (like kernel panic popups spawning!)
      [0.36, 0.62, 0.88, 1.08].forEach((offset, idx) => {
        const beep = ctx.createOscillator();
        const bg = ctx.createGain();
        beep.type = 'square';
        beep.frequency.setValueAtTime(idx % 2 === 0 ? 1140 : 860, now + offset);
        bg.gain.setValueAtTime(0.18, now + offset);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.075);
        beep.connect(bg);
        bg.connect(this.compressor);
        beep.start(now + offset);
        beep.stop(now + offset + 0.085);
      });

      // 5. CRT Monitor Power-Off Collapse Whine (1.42s -> 1.66s) followed by DEAD SILENCE!
      const shutStart = now + 1.40;
      const shutOsc = ctx.createOscillator();
      const shutGain = ctx.createGain();
      shutOsc.type = 'sine';
      shutOsc.frequency.setValueAtTime(5200, shutStart);
      shutOsc.frequency.exponentialRampToValueAtTime(95, shutStart + 0.24);
      shutGain.gain.setValueAtTime(0.26, shutStart);
      shutGain.gain.exponentialRampToValueAtTime(0.0001, shutStart + 0.26);
      shutOsc.connect(shutGain);
      shutGain.connect(this.compressor);
      shutOsc.start(shutStart);
      shutOsc.stop(shutStart + 0.28);

      // Low power-off thump right as the white CRT dot snaps out
      const thump = ctx.createOscillator();
      const thumpG = ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(110, shutStart + 0.14);
      thump.frequency.exponentialRampToValueAtTime(28, shutStart + 0.30);
      thumpG.gain.setValueAtTime(0.45, shutStart + 0.14);
      thumpG.gain.exponentialRampToValueAtTime(0.0001, shutStart + 0.32);
      thump.connect(thumpG);
      thumpG.connect(this.compressor);
      thump.start(shutStart + 0.14);
      thump.stop(shutStart + 0.34);
    }

    /* ----------------------------------------------------------------------
       PHASE 2 (PRE-HACK): ICONIC MANIACAL SKULL LAUGH INTRO!
       "ХА! ХА! HA! ХА-ХА-ХА!!" -> Climax Riser -> Sub-Bass Drop
       Total duration: ~2.12 seconds before the full takeover explodes!
       ---------------------------------------------------------------------- */
    playIntroSkullLaugh(onBeatCallback) {
      if (!this.init()) return 2120;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      this.clearIntroTimers();

      const laughBeats = [
        { t: 0.06, d: 0.13, f0: 255, f1: 185, fm: 1, peak: 0.92, word: 'ХА!' },
        { t: 0.27, d: 0.13, f0: 235, f1: 168, fm: 0, peak: 0.96, word: 'ХА!' },
        { t: 0.48, d: 0.14, f0: 215, f1: 148, fm: 1, peak: 1.00, word: 'HA!' },
        { t: 0.72, d: 0.10, f0: 270, f1: 205, fm: 1, peak: 0.95, word: 'ХА-ХА!' },
        { t: 0.87, d: 0.10, f0: 245, f1: 180, fm: 0, peak: 0.98, word: 'HA-HA!' },
        { t: 1.02, d: 0.10, f0: 220, f1: 158, fm: 1, peak: 1.00, word: 'ХА-ХА!' },
        { t: 1.17, d: 0.10, f0: 196, f1: 138, fm: 0, peak: 1.00, word: 'LOL' },
        { t: 1.32, d: 0.10, f0: 174, f1: 120, fm: 1, peak: 0.96, word: 'PERMSEC' },
        { t: 1.48, d: 0.34, f0: 240, f1: 86,  fm: 1, peak: 1.00, word: 'ХА-ХА-ХА!!' }
      ];

      // Dark sinister tension drone underneath the solo skull laugh
      const drone = ctx.createOscillator();
      const droneFilter = ctx.createBiquadFilter();
      const droneGain = ctx.createGain();
      drone.type = 'sawtooth';
      drone.frequency.setValueAtTime(55, now);
      drone.frequency.exponentialRampToValueAtTime(92, now + 1.95);
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(160, now);
      droneFilter.frequency.exponentialRampToValueAtTime(1400, now + 1.98);
      droneFilter.Q.setValueAtTime(5.0, now);
      droneGain.gain.setValueAtTime(0.001, now);
      droneGain.gain.linearRampToValueAtTime(0.24, now + 0.2);
      droneGain.gain.linearRampToValueAtTime(0.34, now + 1.92);
      droneGain.gain.exponentialRampToValueAtTime(0.001, now + 2.08);
      drone.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(this.compressor);
      drone.start(now);
      drone.stop(now + 2.1);

      laughBeats.forEach((b, idx) => {
        const tStart = now + b.t;
        const formant = FORMANTS[b.fm];
        this._scheduleLaughSyllable(tStart, b.d, b.f0, b.f1, formant, 0.56, idx >= 7);

        this.jawEvents.push({
          start: tStart,
          end: tStart + b.d,
          peak: b.peak
        });

        const tid = setTimeout(() => {
          if (typeof onBeatCallback === 'function') {
            onBeatCallback(idx, b.word, b.peak);
          }
        }, Math.floor(b.t * 1000));
        this.introTimers.push(tid);
      });

      this.playDataScreech(now + 1.78, 12, 0.024, 0.25);
      return 2120;
    }

    /* ----------------------------------------------------------------------
       PHASE 3: FULL TAKEOVER DROP IMPACT
       ---------------------------------------------------------------------- */
    playTakeoverDrop() {
      if (!this.init()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const sub = ctx.createOscillator();
      const subClip = ctx.createWaveShaper();
      const subGain = ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(29, now + 0.56);
      subClip.curve = this.clipCurve;
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.76, now + 0.015);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      sub.connect(subClip);
      subClip.connect(subGain);
      subGain.connect(this.compressor);
      sub.start(now);
      sub.stop(now + 0.72);

      this._scheduleMicroStatic(now, 0.28, 0.42);
      this.playDataScreech(now + 0.03, 10, 0.024, 0.22);
    }

    _scheduleLaughSyllable(startTime, duration, fStart, fEnd, formant, volume, isClimax) {
      const ctx = this.ctx;
      const stopTime = startTime + duration + 0.04;

      // 1. Aspirated "H-" breathy noise attack
      const breath = ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const breathFilter = ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.frequency.setValueAtTime(formant.f2 * 1.15, startTime);
      breathFilter.Q.setValueAtTime(2.6, startTime);
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.001, startTime);
      breathGain.gain.linearRampToValueAtTime(volume * 0.58, startTime + 0.014);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.055, duration * 0.65));
      breath.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(this.compressor);
      breath.start(startTime, Math.random() * 1.2, 0.08);

      // 2. Bitcrushed robotic vocal chords
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'square';

      oscA.frequency.setValueAtTime(fStart * 1.12, startTime);
      oscA.frequency.exponentialRampToValueAtTime(fStart, startTime + 0.025);
      oscA.frequency.exponentialRampToValueAtTime(Math.max(48, fEnd), startTime + duration);

      oscB.frequency.setValueAtTime(fStart * 0.5, startTime);
      oscB.frequency.exponentialRampToValueAtTime(Math.max(32, fEnd * 0.5), startTime + duration);

      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();
      modOsc.type = isClimax ? 'square' : 'sine';
      modOsc.frequency.setValueAtTime(isClimax ? 68 : 42, startTime);
      modGain.gain.setValueAtTime(isClimax ? 210 : 90, startTime);
      modOsc.connect(modGain);
      modGain.connect(oscA.frequency);

      const preMix = ctx.createGain();
      preMix.gain.setValueAtTime(0.72, startTime);
      oscA.connect(preMix);
      oscB.connect(preMix);

      const crusher = ctx.createWaveShaper();
      crusher.curve = isClimax ? this.crushCurveHeavy : this.crushCurveMid;
      preMix.connect(crusher);

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(formant.f1, startTime);
      f1.frequency.exponentialRampToValueAtTime(formant.f1 * 0.84, startTime + duration);
      f1.Q.setValueAtTime(formant.q, startTime);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(formant.f2, startTime);
      f2.frequency.exponentialRampToValueAtTime(formant.f2 * 0.88, startTime + duration);
      f2.Q.setValueAtTime(formant.q * 1.2, startTime);

      const dryEdge = ctx.createBiquadFilter();
      dryEdge.type = 'highpass';
      dryEdge.frequency.setValueAtTime(1750, startTime);
      const dryGain = ctx.createGain();
      dryGain.gain.setValueAtTime(0.24, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + 0.012);
      env.gain.setValueAtTime(volume * 0.86, startTime + duration * 0.68);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.02);

      crusher.connect(f1);
      crusher.connect(f2);
      crusher.connect(dryEdge);
      dryEdge.connect(dryGain);

      f1.connect(env);
      f2.connect(env);
      dryGain.connect(env);
      env.connect(this.compressor);

      oscA.start(startTime);
      oscB.start(startTime);
      modOsc.start(startTime);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
      modOsc.stop(stopTime);
    }

    /* ----------------------------------------------------------------------
       LIVE BROADCAST SKULL CHATTER, LAUGHS & SCREAMS
       ---------------------------------------------------------------------- */
    playSkullChatter(style = 'talk') {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      let syllableCount = 6;
      let basePitch = 152;
      let stepDur = 0.088;
      let gapDur = 0.038;
      let volume = 0.44;

      if (style === 'laugh') {
        syllableCount = 6 + Math.floor(Math.random() * 4);
        basePitch = 205 + Math.random() * 45;
        stepDur = 0.082;
        gapDur = 0.048;
        volume = 0.52;
      } else if (style === 'scream') {
        syllableCount = 8 + Math.floor(Math.random() * 4);
        basePitch = 235 + Math.random() * 70;
        stepDur = 0.064;
        gapDur = 0.022;
        volume = 0.56;
      } else {
        syllableCount = 5 + Math.floor(Math.random() * 6);
        basePitch = 118 + Math.random() * 58;
        stepDur = 0.066 + Math.random() * 0.038;
        gapDur = 0.024 + Math.random() * 0.034;
        volume = 0.42;
      }

      let cursor = now + 0.01;
      const totalStart = cursor;

      for (let i = 0; i < syllableCount; i++) {
        const dur = stepDur * (0.76 + Math.random() * 0.52);
        const gap = gapDur * (0.65 + Math.random() * 0.8);

        let pitchStart = basePitch;
        let pitchEnd = basePitch;

        if (style === 'laugh') {
          const descent = 1 - (i / syllableCount) * 0.42;
          pitchStart = basePitch * descent * (0.94 + Math.random() * 0.14);
          pitchEnd = pitchStart * 0.68;
          const laughFormant = FORMANTS[i % 2];
          this._scheduleLaughSyllable(cursor, dur, pitchStart, pitchEnd, laughFormant, volume, i === syllableCount - 1);
        } else {
          if (style === 'scream') {
            pitchStart = basePitch * (0.85 + Math.random() * 0.55);
            pitchEnd = pitchStart * (Math.random() > 0.4 ? 1.38 : 0.55);
          } else {
            const ratios = [0.75, 0.88, 1.0, 1.12, 1.25, 1.5];
            const r = ratios[Math.floor(Math.random() * ratios.length)];
            pitchStart = basePitch * r;
            pitchEnd = pitchStart * (0.82 + Math.random() * 0.36);
          }
          const formant = FORMANTS[Math.floor(Math.random() * FORMANTS.length)];
          this._scheduleSkullSyllable(cursor, dur, pitchStart, pitchEnd, formant, volume, style === 'scream');
        }

        const peak = style === 'scream' ? 1.0 : (0.7 + Math.random() * 0.3);
        this.jawEvents.push({
          start: cursor,
          end: cursor + dur,
          peak
        });

        if (Math.random() < (style === 'scream' ? 0.55 : 0.25)) {
          this._scheduleMicroStatic(cursor + dur * 0.72, 0.035, 0.18);
        }

        cursor += dur + gap;
      }

      this.jawEvents = this.jawEvents.filter((ev) => ev.end > now - 0.1);

      const totalDuration = Math.max(0.25, cursor - totalStart);
      this.emitVisualEvent(
        style === 'scream' ? 'scream' : (style === 'laugh' ? 'laugh' : 'talk'),
        style === 'scream' ? 1.0 : (style === 'laugh' ? 0.88 : 0.64),
        totalDuration * 1000
      );
    }

    _scheduleSkullSyllable(startTime, duration, fStart, fEnd, formant, volume, harsh) {
      const ctx = this.ctx;
      const stopTime = startTime + duration + 0.025;

      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'square';

      oscA.frequency.setValueAtTime(fStart, startTime);
      oscA.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), startTime + duration);

      oscB.frequency.setValueAtTime(fStart * 0.503, startTime);
      oscB.frequency.exponentialRampToValueAtTime(Math.max(28, fEnd * 0.5), startTime + duration);

      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();
      modOsc.type = harsh ? 'square' : 'sine';
      modOsc.frequency.setValueAtTime(harsh ? (48 + Math.random() * 140) : (28 + Math.random() * 52), startTime);
      modGain.gain.setValueAtTime(harsh ? 245 : 95, startTime);
      modOsc.connect(modGain);
      modGain.connect(oscA.frequency);
      modGain.connect(oscB.frequency);

      const preMix = ctx.createGain();
      preMix.gain.setValueAtTime(0.65, startTime);
      oscA.connect(preMix);
      oscB.connect(preMix);

      const bitcrusher = ctx.createWaveShaper();
      bitcrusher.curve = harsh ? this.crushCurveHeavy : this.crushCurveMid;
      preMix.connect(bitcrusher);

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(formant.f1, startTime);
      f1.frequency.exponentialRampToValueAtTime(formant.f1 * (0.85 + Math.random() * 0.35), startTime + duration);
      f1.Q.setValueAtTime(formant.q, startTime);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(formant.f2, startTime);
      f2.frequency.exponentialRampToValueAtTime(formant.f2 * (0.8 + Math.random() * 0.4), startTime + duration);
      f2.Q.setValueAtTime(formant.q * 1.15, startTime);

      const dryHigh = ctx.createBiquadFilter();
      dryHigh.type = 'highpass';
      dryHigh.frequency.setValueAtTime(1600, startTime);
      const dryGain = ctx.createGain();
      dryGain.gain.setValueAtTime(harsh ? 0.36 : 0.2, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + 0.008);
      env.gain.setValueAtTime(volume * 0.88, startTime + duration * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.012);

      bitcrusher.connect(f1);
      bitcrusher.connect(f2);
      bitcrusher.connect(dryHigh);
      dryHigh.connect(dryGain);

      f1.connect(env);
      f2.connect(env);
      dryGain.connect(env);
      env.connect(this.compressor);

      oscA.start(startTime);
      oscB.start(startTime);
      modOsc.start(startTime);

      oscA.stop(stopTime);
      oscB.stop(stopTime);
      modOsc.stop(stopTime);
    }

    /* ----------------------------------------------------------------------
       GLITCH BURSTS, DATA SCREECHES & TERMINAL CLICKS
       ---------------------------------------------------------------------- */
    playDataScreech(startTime, steps = 8, stepTime = 0.024, gainLevel = 0.16) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const t0 = startTime || ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const hp = ctx.createBiquadFilter();

      osc.type = 'square';
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2200, t0);
      hp.Q.setValueAtTime(1.1, t0);

      const palette = [660, 880, 1180, 1480, 1760, 2120, 2640, 3160, 3520];
      for (let i = 0; i < steps; i++) {
        const freq = palette[Math.floor(Math.random() * palette.length)];
        osc.frequency.setValueAtTime(freq, t0 + i * stepTime);
      }

      const total = steps * stepTime;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(gainLevel, t0 + 0.005);
      gain.gain.setValueAtTime(gainLevel * 0.85, t0 + Math.max(0.01, total - 0.015));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + total + 0.01);

      osc.connect(hp);
      hp.connect(gain);
      gain.connect(this.compressor);

      osc.start(t0);
      osc.stop(t0 + total + 0.02);
    }

    _scheduleMicroStatic(startTime, duration, volume) {
      if (!this.ctx || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + Math.random() * 3800, startTime);
      filter.Q.setValueAtTime(1.8, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.compressor);

      src.start(startTime, Math.random() * 1.5, duration + 0.01);
    }

    playGlitchHit(intense = false) {
      if (!this.isInitialized || !this.ctx) return;
      const now = this.ctx.currentTime;

      this._scheduleMicroStatic(now, intense ? 0.16 : 0.09, intense ? 0.34 : 0.2);
      this.playDataScreech(now, intense ? 9 : 5, 0.022, intense ? 0.22 : 0.14);

      if (intense) {
        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(125, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        subGain.gain.setValueAtTime(0.32, now);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        sub.connect(subGain);
        subGain.connect(this.compressor);
        sub.start(now);
        sub.stop(now + 0.25);

        this.playSkullChatter(Math.random() > 0.45 ? 'laugh' : 'scream');
      } else {
        this.emitVisualEvent('glitch', 0.72, 190);
      }
    }

    playTerminalTick() {
      if (!this.isInitialized || !this.ctx || this.isMuted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1800 + Math.random() * 1400, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.02);
    }

    /* ----------------------------------------------------------------------
       MINI-GAME AUDIO FX (DEFUSE HITS, TRAPS, BONUS, TIMER, VICTORY)
       ---------------------------------------------------------------------- */
    playDefuseHit(combo = 1) {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const stepBoost = Math.pow(1.06, Math.min(combo - 1, 10));
      const f1 = 480 * stepBoost;
      const f2 = 720 * stepBoost;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.setValueAtTime(f2, now + 0.048);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.18);

      // Subtle high cyber confirm sparkle
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'square';
      ping.frequency.setValueAtTime(f2 * 2, now + 0.045);
      pg.gain.setValueAtTime(0.09, now + 0.045);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      ping.connect(pg);
      pg.connect(this.compressor);
      ping.start(now + 0.045);
      ping.stop(now + 0.14);
    }

    playBonusHit() {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [660, 880, 1180, 1560];
      notes.forEach((freq, i) => {
        const t = now + i * 0.042;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        osc.connect(g);
        g.connect(this.compressor);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    }

    playPopupClose() {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(g);
      g.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playTrapLaugh() {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Harsh penalty buzz
      const buzz = ctx.createOscillator();
      const bg = ctx.createGain();
      buzz.type = 'sawtooth';
      buzz.frequency.setValueAtTime(165, now);
      buzz.frequency.exponentialRampToValueAtTime(58, now + 0.24);
      bg.gain.setValueAtTime(0.32, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      buzz.connect(bg);
      bg.connect(this.compressor);
      buzz.start(now);
      buzz.stop(now + 0.28);

      // Quick mocking 3-syllable skull cackle synced to jaw!
      const beats = [
        { t: 0.04, d: 0.09, f0: 270, f1: 195 },
        { t: 0.16, d: 0.09, f0: 240, f1: 170 },
        { t: 0.28, d: 0.11, f0: 210, f1: 135 }
      ];
      beats.forEach((b, i) => {
        this._scheduleLaughSyllable(now + b.t, b.d, b.f0, b.f1, FORMANTS[i % 2], 0.48, false);
        this.jawEvents.push({ start: now + b.t, end: now + b.t + b.d, peak: 0.95 });
      });
    }

    playCountdownTick(urgent = false) {
      if (!this.isInitialized || !this.ctx || this.isMuted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(urgent ? 1320 : 880, now);
      g.gain.setValueAtTime(urgent ? 0.14 : 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(g);
      g.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    playVictoryFanfare() {
      if (!this.isInitialized || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [392, 493.88, 587.33, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.28, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
        osc.connect(g);
        g.connect(this.compressor);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }

    /* ----------------------------------------------------------------------
       BACKGROUND BROADCAST AMBIENCE & AUTONOMOUS DIRECTOR
       ---------------------------------------------------------------------- */
    startBroadcast() {
      if (!this.init()) return;
      if (this.isRunning) return;
      this.isRunning = true;

      this._startCrtHum();
      this._startSynthPulse();
      this._scheduleNextDirectorBeat(1500);
    }

    clearIntroTimers() {
      this.introTimers.forEach((id) => clearTimeout(id));
      this.introTimers = [];
    }

    stopBroadcast() {
      this.isRunning = false;
      this.clearIntroTimers();
      this.jawEvents = [];
      this.smoothJaw = 0;

      if (this.pulseTimer) {
        clearInterval(this.pulseTimer);
        this.pulseTimer = null;
      }
      if (this.directorTimer) {
        clearTimeout(this.directorTimer);
        this.directorTimer = null;
      }

      this.humNodes.forEach((node) => {
        try {
          if (typeof node.stop === 'function') node.stop();
          node.disconnect();
        } catch (_) {}
      });
      this.humNodes = [];
    }

    _startCrtHum() {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const hum = ctx.createOscillator();
      const humFilter = ctx.createBiquadFilter();
      const humGain = ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(58, now);
      humFilter.type = 'lowpass';
      humFilter.frequency.setValueAtTime(135, now);
      humGain.gain.setValueAtTime(0.045, now);

      hum.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(this.compressor);
      hum.start(now);

      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      hiss.loop = true;
      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = 'bandpass';
      hissFilter.frequency.setValueAtTime(3400, now);
      hissFilter.Q.setValueAtTime(0.8, now);
      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime(0.016, now);

      hiss.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(this.compressor);
      hiss.start(now);

      this.humNodes = [hum, humFilter, humGain, hiss, hissFilter, hissGain];
    }

    _startSynthPulse() {
      this.pulseStep = 0;
      this.pulseTimer = setInterval(() => {
        if (!this.isRunning || !this.ctx || this.ctx.state !== 'running') return;
        const freq = BASS_PATTERN[this.pulseStep % BASS_PATTERN.length];
        this.pulseStep++;
        if (!freq) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        sub.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 2, now);
        sub.frequency.setValueAtTime(freq, now);

        const cutoff = this.intensityMode === 'overload' ? 520 : 280;
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff, now);
        filter.frequency.exponentialRampToValueAtTime(95, now + 0.19);
        filter.Q.setValueAtTime(4.2, now);

        const amp = this.intensityMode === 'overload' ? 0.16 : 0.11;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.compressor);

        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.22);
        sub.stop(now + 0.22);
      }, 245);
    }

    _scheduleNextDirectorBeat(overrideDelayMs) {
      if (!this.isRunning) return;
      let delay = overrideDelayMs;
      if (typeof delay !== 'number') {
        if (this.intensityMode === 'overload') {
          delay = 1150 + Math.random() * 1350;
        } else if (this.intensityMode === 'skull') {
          delay = 1700 + Math.random() * 1750;
        } else {
          delay = 2050 + Math.random() * 2400;
        }
      }

      this.directorTimer = setTimeout(() => {
        if (!this.isRunning) return;

        const r = Math.random();
        if (this.intensityMode === 'overload') {
          if (r < 0.42) this.playSkullChatter('scream');
          else if (r < 0.8) this.playSkullChatter('laugh');
          else this.playGlitchHit(true);
        } else if (this.intensityMode === 'skull') {
          if (r < 0.48) this.playSkullChatter('laugh');
          else this.playSkullChatter('talk');
        } else {
          if (r < 0.42) this.playSkullChatter('talk');
          else if (r < 0.76) this.playSkullChatter('laugh');
          else if (r < 0.9) this.playGlitchHit(false);
          else this.playSkullChatter('scream');
        }

        this._scheduleNextDirectorBeat();
      }, delay);
    }

    /* ----------------------------------------------------------------------
       REAL-TIME AUDIO TELEMETRY
       ---------------------------------------------------------------------- */
    getJawLevel() {
      if (!this.ctx) {
        this.smoothJaw *= 0.82;
        return this.smoothJaw;
      }

      const now = this.ctx.currentTime;
      let target = 0;

      for (let i = 0; i < this.jawEvents.length; i++) {
        const ev = this.jawEvents[i];
        if (now >= ev.start && now <= ev.end) {
          const progress = (now - ev.start) / Math.max(0.01, ev.end - ev.start);
          const shape = progress < 0.18
            ? progress / 0.18
            : (progress > 0.78 ? (1 - progress) / 0.22 : 1);
          target = Math.max(target, ev.peak * shape);
        }
      }

      if (!this.isMuted && this.analyser && this.freqData && (this.isRunning || this.jawEvents.length > 0)) {
        this.analyser.getByteFrequencyData(this.freqData);
        let midSum = 0;
        for (let i = 4; i < 36; i++) {
          midSum += this.freqData[i];
        }
        const midNorm = midSum / (32 * 255);
        target = Math.max(target, midNorm * 0.52);
      }

      const rate = target > this.smoothJaw ? 0.65 : 0.34;
      this.smoothJaw += (target - this.smoothJaw) * rate;
      return Math.max(0, Math.min(1, this.smoothJaw));
    }

    getFrequencyData() {
      if (!this.analyser || !this.freqData) return null;
      this.analyser.getByteFrequencyData(this.freqData);
      return this.freqData;
    }

    getEnergy() {
      if (!this.analyser || !this.freqData || this.isMuted) {
        return this.smoothJaw * 0.72;
      }
      this.analyser.getByteFrequencyData(this.freqData);
      let sum = 0;
      for (let i = 0; i < 48; i++) sum += this.freqData[i];
      return Math.min(1, sum / (48 * 170));
    }
  }

  global.PermSecAudio = PermSecAudio;
})(window);
