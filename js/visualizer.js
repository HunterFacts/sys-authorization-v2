/* ==========================================================================
   PERMSEC MUSIC VISUALIZER & LIVE AUDIO AVATAR ENGINE v2
   Sources:
   - Direct Speaker Loopback (Windows Stereo Mix / VB-Cable / VoiceMeeter)
   - System/Tab Audio via getDisplayMedia (with Chromium muted-audio pump fix!)
   - Live Microphone / Device Picker | MP3/WAV Drag & Drop | Built-in Beat Demo
   + Live Audio Avatar mode with Voice Gate, Emotions (0-6) & OBS Chroma Key
   ========================================================================== */

(function () {
  'use strict';

  const SKULL_STYLES = [
    { id: 'mix',   label: '💀 СТИЛЬ: HYPE MIX' },
    { id: 'punk',  label: '💀 СТИЛЬ: PUNK ZINE' },
    { id: 'neon',  label: '💀 СТИЛЬ: NEON CYBER' },
    { id: 'ascii', label: '💀 СТИЛЬ: ASCII VIDEO' },
    { id: 'acid',  label: '💀 СТИЛЬ: ACID POSTER' },
    { id: 'holo',  label: '💀 СТИЛЬ: HOLO SCAN' }
  ];

  const CHROMA_MODES = [
    { id: 'cyber', label: 'ФОН: КИБЕР',        color: null },
    { id: 'green', label: 'ФОН: ЗЕЛЁНЫЙ (OBS)', color: '#00ff00' },
    { id: 'blue',  label: 'ФОН: СИНИЙ (OBS)',   color: '#0000ff' },
    { id: 'black', label: 'ФОН: ЧЁРНЫЙ',        color: '#000000' }
  ];

  // Matches built-in Windows Stereo Mix / virtual loopback speaker devices
  const LOOPBACK_REGEX = /stereo\s*mix|стерео\s*микшер|what\s*u\s*hear|wave\s*out|loopback|cable\s*output|voicemeeter|vb-audio|monitor\s*of|speaker|динамик/i;

  // DOM References
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  const skullCanvas = document.getElementById('skull-canvas');
  const barsCanvas = document.getElementById('viz-bars-canvas');
  const barsCtx = barsCanvas.getContext('2d');
  const fxScanlines = document.getElementById('viz-scanlines');
  const fxVignette = document.getElementById('viz-vignette');

  const dropOverlay = document.getElementById('drop-overlay');
  const deck = document.getElementById('viz-deck');
  const topBar = document.getElementById('viz-topbar');
  const avatarStrip = document.getElementById('avatar-strip');
  const unhideBtn = document.getElementById('btn-unhide');

  const fileInput = document.getElementById('audio-file-input');
  const deviceSelect = document.getElementById('audio-device-select');
  const deviceTip = document.getElementById('device-tip');
  const btnSpeaker = document.getElementById('btn-speaker');
  const btnUpload = document.getElementById('btn-upload');
  const btnPcAudio = document.getElementById('btn-pc-audio');
  const btnDemo = document.getElementById('btn-demo');
  const btnMic = document.getElementById('btn-mic');
  const btnAvatar = document.getElementById('btn-avatar');
  const btnChroma = document.getElementById('btn-chroma');
  const btnPlay = document.getElementById('btn-play');
  const btnStyle = document.getElementById('btn-style');
  const btnStyleLabel = document.getElementById('btn-style-label');
  const btnBeatMix = document.getElementById('btn-beat-mix');
  const btnHide = document.getElementById('btn-hide');
  const btnFull = document.getElementById('btn-full');

  const trackTitleEl = document.getElementById('track-title');
  const trackStatusEl = document.getElementById('track-status');
  const timeCurEl = document.getElementById('time-cur');
  const timeDurEl = document.getElementById('time-dur');
  const seekRange = document.getElementById('seek-range');
  const volRange = document.getElementById('vol-range');
  const sensRange = document.getElementById('sens-range');
  const gateRange = document.getElementById('gate-range');
  const bpmMeter = document.getElementById('bpm-meter');
  const voiceLed = document.getElementById('voice-led');

  // Visual Engines
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  // Audio Graph State
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let masterGain = null; // Audible bus for local files & demo beat
  let silentSink = null; // 0-gain sink for live inputs (forces Chromium to pump FFT with ZERO echo!)
  let streamPumpEl = null; // Hidden muted <audio> element (fixes Chromium getDisplayMedia 0% FFT bug!)

  let mediaEl = null;
  let mediaSrcNode = null;
  let objectUrl = null;
  let liveStream = null;
  let liveSrcNode = null;

  // Source mode: 'idle' | 'file' | 'demo' | 'mic' | 'speaker' | 'system'
  let sourceMode = 'idle';
  let demoTimer = null;
  let demoStep = 0;
  let noiseBuf = null;

  // Beat / Avatar state
  let styleIndex = 0;
  let chromaIndex = 0;
  let avatarMode = false;
  let autoBeatMix = true;
  let sensitivity = 1.35;
  let voiceGate = 0.14;
  let rollingBass = 0.25;
  let lastBeatMs = 0;
  let beatDropCount = 0;
  let smoothJaw = 0;
  let peakCaps = new Float32Array(64);
  const startMs = performance.now();

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.68;
      freqData = new Uint8Array(analyser.frequencyBinCount);

      // Audible output bus (for MP3 files & Demo Beat)
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(parseFloat(volRange.value), audioCtx.currentTime);
      masterGain.connect(analyser);
      masterGain.connect(audioCtx.destination);

      // Zero-gain silent sink (keeps analyser clock actively pulled in Chromium for Mic & PC Audio with ZERO echo!)
      silentSink = audioCtx.createGain();
      silentSink.gain.setValueAtTime(0, audioCtx.currentTime);
      analyser.connect(silentSink);
      silentSink.connect(audioCtx.destination);

      // Hidden muted <audio> pump (critical fix for Chromium MediaStream / System Audio 0% bug!)
      streamPumpEl = document.createElement('audio');
      streamPumpEl.muted = true;
      streamPumpEl.autoplay = true;
      streamPumpEl.playsInline = true;

      const len = Math.floor(audioCtx.sampleRate * 1.2);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function stopCurrentSource() {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
    if (mediaEl) {
      mediaEl.pause();
    }
    if (liveStream) {
      liveStream.getTracks().forEach((t) => t.stop());
      liveStream = null;
    }
    if (liveSrcNode) {
      try { liveSrcNode.disconnect(); } catch (_) {}
      liveSrcNode = null;
    }
    if (streamPumpEl) {
      try {
        streamPumpEl.pause();
        streamPumpEl.srcObject = null;
      } catch (_) {}
    }

    btnDemo.classList.remove('viz-btn-on');
    btnMic.classList.remove('viz-btn-on');
    btnSpeaker.classList.remove('viz-btn-on');
    btnPcAudio.classList.remove('viz-btn-on');
  }

  function attachLiveAudioStream(stream, audioTracks) {
    const audioOnly = new MediaStream(audioTracks);
    liveStream = stream;
    liveSrcNode = audioCtx.createMediaStreamSource(audioOnly);
    liveSrcNode.connect(analyser);

    // Pump audio frames in Chromium via muted <audio> element so FFT never reads 0%!
    if (streamPumpEl) {
      streamPumpEl.srcObject = audioOnly;
      streamPumpEl.muted = true;
      streamPumpEl.play().catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     ENUMERATE AUDIO INPUT DEVICES (FINDS WINDOWS STEREO MIX / VB-CABLE!)
     ------------------------------------------------------------------------ */
  async function refreshAudioDevices(selectedId = '') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
    const devices = await navigator.mediaDevices.enumerateDevices();
    const inputs = devices.filter((d) => d.kind === 'audioinput');

    deviceSelect.innerHTML = '';
    if (inputs.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Аудиоустройства не найдены';
      deviceSelect.appendChild(opt);
      return [];
    }

    inputs.forEach((dev, idx) => {
      const opt = document.createElement('option');
      opt.value = dev.deviceId;
      const isLoop = LOOPBACK_REGEX.test(dev.label || '');
      const baseLabel = dev.label || `Аудио-вход #${idx + 1}`;
      opt.textContent = isLoop ? `🔊 [ДИНАМИКИ] ${baseLabel}` : `🎤 ${baseLabel}`;
      if (selectedId && dev.deviceId === selectedId) opt.selected = true;
      deviceSelect.appendChild(opt);
    });

    return inputs;
  }

  async function startInputDevice(deviceId, labelHint, modeName) {
    ensureAudioContext();
    stopCurrentSource();

    const audioConstraints = {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false
    };
    if (deviceId) {
      audioConstraints.deviceId = { exact: deviceId };
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
    const tracks = stream.getAudioTracks();
    attachLiveAudioStream(stream, tracks);

    const activeLabel = (tracks[0] && tracks[0].label) || labelHint || 'Аудио-вход';
    const activeId = (tracks[0] && tracks[0].getSettings && tracks[0].getSettings().deviceId) || deviceId || '';
    await refreshAudioDevices(activeId);

    sourceMode = modeName;
    seekRange.disabled = true;
    seekRange.value = 0;

    if (modeName === 'speaker') {
      btnSpeaker.classList.add('viz-btn-on');
      trackTitleEl.textContent = `🔊 ДИНАМИК: ${activeLabel}`;
      trackStatusEl.textContent = 'SPEAKER LIVE';
      timeCurEl.textContent = 'OUT';
      timeDurEl.textContent = 'LIVE';
      deviceTip.textContent = '✓ Захват звука напрямую с устройства (без экрана)!';
    } else {
      btnMic.classList.add('viz-btn-on');
      trackTitleEl.textContent = avatarMode
        ? `🎭 ЖИВОЙ АВАТАР // ${activeLabel} (КЛАВИШИ 0-6)`
        : `🎤 ВХОД: ${activeLabel}`;
      trackStatusEl.textContent = 'MIC LIVE';
      timeCurEl.textContent = 'MIC';
      timeDurEl.textContent = 'LIVE';
    }
    skull.triggerGlitch(0.85, 'talk');
  }

  /* ------------------------------------------------------------------------
     SOURCE A: DIRECT SPEAKER LOOPBACK (STEREO MIX / VB-CABLE — NO SCREEN!)
     Automatically finds Windows "Стерео микшер" / "Stereo Mix" / "VB-Cable".
     If disabled in Windows, explains clearly & offers instant tab/PC capture!
     ------------------------------------------------------------------------ */
  async function toggleSpeakerCapture() {
    if (sourceMode === 'speaker') {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ЗАХВАТ ДИНАМИКА ОСТАНОВЛЕН';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }

    ensureAudioContext();
    stopCurrentSource();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      trackStatusEl.textContent = 'API ЗАХВАТА НЕ ПОДДЕРЖИВАЕТСЯ';
      return;
    }

    try {
      // Request audio permission briefly so browser reveals full device labels
      let inputs = await refreshAudioDevices();
      const labelsHidden = inputs.every((d) => !d.label);
      if (labelsHidden) {
        const probe = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        probe.getTracks().forEach((t) => t.stop());
        inputs = await refreshAudioDevices();
      }

      // Look for Windows Stereo Mix / Virtual Loopback speaker device
      const loopback = inputs.find((d) => LOOPBACK_REGEX.test(d.label || ''));
      if (loopback) {
        await startInputDevice(loopback.deviceId, loopback.label, 'speaker');
        return;
      }

      // No Stereo Mix enabled in Windows -> show crisp guide & fall back to fixed System Audio capture!
      deviceTip.textContent = 'В Windows «Стерео микшер» отключён (Звук → Запись → Включить). Запускаю системный захват...';
      trackTitleEl.textContent = '⚠ СТЕРЕО МИКШЕР НЕ НАЙДЕН — ВЫБЕРИ «ВЕСЬ ЭКРАН» + ГАЛОЧКУ «ЗВУК» (БЕЗ ВИДЕО)';
      await togglePcAudio();
    } catch (_) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackStatusEl.textContent = 'ДОСТУП К АУДИО ОТКЛОНЁН';
    }
  }

  /* ------------------------------------------------------------------------
     SOURCE B: SYSTEM / TAB AUDIO CAPTURE (WITH CHROMIUM 0% FFT PUMP FIX!)
     ------------------------------------------------------------------------ */
  async function togglePcAudio() {
    if (sourceMode === 'system') {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ЗАХВАТ СИСТЕМНОГО ЗВУКА ОСТАНОВЛЕН';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }

    ensureAudioContext();
    stopCurrentSource();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      trackStatusEl.textContent = 'НЕ ПОДДЕРЖИВАЕТСЯ В ЭТОМ БРАУЗЕРЕ';
      return;
    }

    trackStatusEl.textContent = 'ВЫБЕРИ ВКЛАДКУ ИЛИ ЭКРАН + ГАЛОЧКУ «ЗВУК»...';

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: 1, height: 1, frameRate: 1 },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        },
        systemAudio: 'include',
        selfBrowserSurface: 'exclude'
      });

      const audioTracks = stream.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) {
        stream.getTracks().forEach((t) => t.stop());
        sourceMode = 'idle';
        trackTitleEl.textContent = '⚠ НЕТ ЗВУКА — ОТМЕТЬ ГАЛОЧКУ «ПОДЕЛИТЬСЯ ЗВУКОМ» В ОКНЕ БРАУЗЕРА!';
        trackStatusEl.textContent = 'НЕТ АУДИОПОТОКА';
        return;
      }

      // Attach WITH Chromium muted-<audio> pump + silentSink so FFT reads 100% live signal!
      attachLiveAudioStream(stream, audioTracks);

      const trackLabel = audioTracks[0].label || 'System Audio';
      audioTracks[0].addEventListener('ended', () => {
        if (sourceMode === 'system') {
          stopCurrentSource();
          sourceMode = 'idle';
          trackTitleEl.textContent = 'ЗАХВАТ СИСТЕМНОГО ЗВУКА ОСТАНОВЛЕН';
          trackStatusEl.textContent = 'ОЖИДАНИЕ';
        }
      });

      sourceMode = 'system';
      btnPcAudio.classList.add('viz-btn-on');
      btnPlay.textContent = '▶ PLAY';
      trackTitleEl.textContent = `🔊 СИСТЕМНЫЙ ЗВУК: ${trackLabel}`;
      trackStatusEl.textContent = 'SYSTEM AUDIO LIVE';
      seekRange.disabled = true;
      seekRange.value = 0;
      timeCurEl.textContent = 'SYS';
      timeDurEl.textContent = 'LIVE';
      skull.triggerGlitch(0.95, 'scream');
    } catch (_) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackStatusEl.textContent = 'ЗАХВАТ ОТМЕНЁН';
    }
  }

  /* ------------------------------------------------------------------------
     SOURCE C: USER AUDIO FILE (MP3 / WAV / OGG / FLAC + DRAG & DROP)
     ------------------------------------------------------------------------ */
  function loadAudioFile(file) {
    if (!file) return;
    ensureAudioContext();
    stopCurrentSource();

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);

    if (!mediaEl) {
      mediaEl = new Audio();
      mediaEl.crossOrigin = 'anonymous';
      mediaSrcNode = audioCtx.createMediaElementSource(mediaEl);
      mediaSrcNode.connect(masterGain);

      mediaEl.addEventListener('ended', () => {
        btnPlay.textContent = '▶ PLAY';
        trackStatusEl.textContent = 'ЗАВЕРШЕНО';
      });
    }

    mediaEl.src = objectUrl;
    mediaEl.play().then(() => {
      sourceMode = 'file';
      trackTitleEl.textContent = file.name.replace(/\.[^.]+$/, '');
      trackStatusEl.textContent = 'ИГРАЕТ ТРЕК';
      btnPlay.textContent = '⏸ PAUSE';
      seekRange.disabled = false;
      skull.triggerGlitch(1.0, 'scream');
    }).catch(() => {
      trackStatusEl.textContent = 'НАЖМИ ▶ PLAY';
      sourceMode = 'file';
    });
  }

  /* ------------------------------------------------------------------------
     SOURCE D: BUILT-IN PROCEDURAL CYBERPUNK BEAT DEMO (126 BPM)
     ------------------------------------------------------------------------ */
  const DEMO_BASS = [
    36.71, 0, 36.71, 36.71, 0, 36.71, 43.65, 0,
    38.89, 0, 38.89, 0, 36.71, 32.70, 0, 43.65
  ];
  const DEMO_ARP = [
    293.66, 0, 349.23, 440.0, 0, 587.33, 440.0, 349.23,
    311.13, 0, 349.23, 466.16, 587.33, 0, 523.25, 440.0
  ];

  function startDemoBeat() {
    ensureAudioContext();
    if (sourceMode === 'demo') {
      stopCurrentSource();
      sourceMode = 'idle';
      btnPlay.textContent = '▶ PLAY';
      trackStatusEl.textContent = 'ПАУЗА';
      return;
    }

    stopCurrentSource();
    sourceMode = 'demo';
    demoStep = 0;
    btnDemo.classList.add('viz-btn-on');
    btnPlay.textContent = '⏸ PAUSE';
    trackTitleEl.textContent = 'PERMSEC // CYBERPUNK DEMO BEAT (126 BPM)';
    trackStatusEl.textContent = 'LIVE SYNTH';
    seekRange.disabled = true;
    seekRange.value = 0;
    timeCurEl.textContent = 'LIVE';
    timeDurEl.textContent = '∞';

    const stepMs = 119;
    demoTimer = setInterval(() => {
      if (!audioCtx || audioCtx.state !== 'running') return;
      const now = audioCtx.currentTime;
      const s = demoStep % 16;
      demoStep++;

      if (s % 4 === 0 || (s === 14 && (demoStep >> 4) % 2 === 1)) {
        const kick = audioCtx.createOscillator();
        const kg = audioCtx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(145, now);
        kick.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        kg.gain.setValueAtTime(0.85, now);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        kick.connect(kg);
        kg.connect(masterGain);
        kick.start(now);
        kick.stop(now + 0.24);
      }

      if (s === 4 || s === 12) {
        const sn = audioCtx.createBufferSource();
        sn.buffer = noiseBuf;
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1950, now);
        const sg = audioCtx.createGain();
        sg.gain.setValueAtTime(0.36, now);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        sn.connect(bp);
        bp.connect(sg);
        sg.connect(masterGain);
        sn.start(now, Math.random() * 0.4, 0.14);
      }

      if (s % 2 === 1) {
        const hat = audioCtx.createBufferSource();
        hat.buffer = noiseBuf;
        const hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(7500, now);
        const hg = audioCtx.createGain();
        hg.gain.setValueAtTime(s % 4 === 3 ? 0.14 : 0.08, now);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        hat.connect(hp);
        hp.connect(hg);
        hg.connect(masterGain);
        hat.start(now, Math.random() * 0.4, 0.05);
      }

      const bassF = DEMO_BASS[s];
      if (bassF) {
        const osc = audioCtx.createOscillator();
        const flt = audioCtx.createBiquadFilter();
        const bgain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bassF * 2, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(620, now);
        flt.frequency.exponentialRampToValueAtTime(140, now + 0.14);
        flt.Q.setValueAtTime(4.5, now);
        bgain.gain.setValueAtTime(0.28, now);
        bgain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(flt);
        flt.connect(bgain);
        bgain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.17);
      }

      const arpF = DEMO_ARP[s];
      if (arpF && (demoStep >> 4) % 4 !== 0) {
        const lead = audioCtx.createOscillator();
        const lg = audioCtx.createGain();
        lead.type = 'square';
        lead.frequency.setValueAtTime(arpF, now);
        lg.gain.setValueAtTime(0.11, now);
        lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        lead.connect(lg);
        lg.connect(masterGain);
        lead.start(now);
        lead.stop(now + 0.12);
      }
    }, stepMs);
  }

  /* ------------------------------------------------------------------------
     SOURCE E: LIVE MICROPHONE
     ------------------------------------------------------------------------ */
  async function toggleMic(forceEnable = false) {
    if (sourceMode === 'mic' && !forceEnable) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'НАЖМИ 🔊 ДИНАМИК, 🖥 ЗВУК ВКЛАДКИ/ПК ИЛИ 🎤 МИКРОФОН';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }
    if (sourceMode === 'mic' && forceEnable) return;

    try {
      await startInputDevice(deviceSelect.value || '', 'Микрофон', 'mic');
    } catch (_) {
      trackStatusEl.textContent = 'ДОСТУП К МИКРОФОНУ ЗАПРЕЩЁН';
    }
  }

  /* ------------------------------------------------------------------------
     LIVE AUDIO AVATAR MODE (VOICE GATE + EMOTIONS + OBS CHROMA KEY!)
     ------------------------------------------------------------------------ */
  function toggleAvatarMode() {
    avatarMode = !avatarMode;
    btnAvatar.classList.toggle('viz-btn-on', avatarMode);
    avatarStrip.classList.toggle('hidden', !avatarMode);

    if (avatarMode) {
      if (sourceMode === 'idle') {
        toggleMic(true);
      } else if (sourceMode === 'mic') {
        trackTitleEl.textContent = '🎭 ЖИВОЙ АВАТАР // МИКРОФОН АКТИВЕН (КЛАВИШИ 0-6 = ЭМОЦИИ)';
      }
      applyChromaMode();
    } else {
      chromaIndex = 0;
      applyChromaMode();
      setAvatarEmotion(null);
    }
  }

  function applyChromaMode() {
    const mode = CHROMA_MODES[chromaIndex];
    btnChroma.textContent = mode.label;
    const isSolidKey = Boolean(mode.color);

    fxScanlines.classList.toggle('hidden', isSolidKey);
    fxVignette.classList.toggle('hidden', isSolidKey);
    skull.setHideAuraFrame(isSolidKey);
  }

  function setAvatarEmotion(eyeId) {
    skull.setLockedEyeMode(eyeId);
    document.querySelectorAll('.emo-btn').forEach((b) => {
      const target = b.dataset.emo || '';
      b.classList.toggle('emo-active', target === (eyeId || ''));
    });
  }

  /* ------------------------------------------------------------------------
     FFT ANALYSIS, BEAT / VOICE DETECTOR & SPECTRUM RENDERER
     ------------------------------------------------------------------------ */
  function resizeAll() {
    bg.resize();
    skull.resize();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = barsCanvas.getBoundingClientRect();
    barsCanvas.width = Math.max(200, Math.floor(rect.width * dpr));
    barsCanvas.height = Math.max(48, Math.floor(rect.height * dpr));
    barsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderSpectrumBars(W, H, freq) {
    barsCtx.clearRect(0, 0, W, H);
    const barCount = 64;
    const gap = 3;
    const barW = Math.max(2, (W - gap * (barCount - 1)) / barCount);
    const meta = skull.getStyleMeta();

    for (let i = 0; i < barCount; i++) {
      const binIdx = Math.floor(i * 1.9);
      const raw = freq ? (freq[binIdx] / 255) : 0;
      const val = Math.min(1, raw * sensitivity);
      const bh = Math.max(3, Math.floor(val * (H - 8)));
      const x = i * (barW + gap);
      const y = H - bh;

      if (val > peakCaps[i]) peakCaps[i] = val;
      else peakCaps[i] = Math.max(0, peakCaps[i] - 0.018);

      barsCtx.fillStyle = val > 0.72 ? meta.accent : (val > 0.42 ? meta.secondary : '#d4ff00');
      barsCtx.fillRect(x, y, barW, bh);

      const capY = H - Math.max(4, Math.floor(peakCaps[i] * (H - 8))) - 3;
      barsCtx.fillStyle = '#ffffff';
      barsCtx.fillRect(x, capY, barW, 2);
    }
  }

  function renderLoop(nowMs) {
    const t = (nowMs - startMs) * 0.001;
    let bass = 0;
    let mid = 0;
    let totalEnergy = 0;
    let targetJaw = 0;

    if (analyser && freqData && sourceMode !== 'idle') {
      analyser.getByteFrequencyData(freqData);

      for (let i = 0; i < 7; i++) bass += freqData[i];
      bass = Math.min(1, (bass / (7 * 255)) * sensitivity);

      for (let i = 6; i < 44; i++) mid += freqData[i];
      mid = Math.min(1, (mid / (38 * 255)) * sensitivity * 1.25);

      if (avatarMode) {
        const voiceLevel = Math.max(mid, bass * 0.75);
        const speaking = voiceLevel > voiceGate;
        const shouting = voiceLevel > Math.min(0.92, voiceGate + 0.46);

        if (voiceLed) {
          voiceLed.textContent = shouting ? '🔴 КРИК / OVERLOAD' : (speaking ? '🟢 ГОВОРИТ' : '⚪ ТИШИНА');
          voiceLed.className = `voice-led ${shouting ? 'led-shout' : (speaking ? 'led-talk' : '')}`;
        }

        if (speaking) {
          const normalized = Math.min(1, (voiceLevel - voiceGate) / Math.max(0.18, 0.72 - voiceGate));
          targetJaw = Math.min(1, 0.22 + normalized * 0.92);
          totalEnergy = normalized * 0.85;

          if (shouting && (nowMs - lastBeatMs > 280)) {
            lastBeatMs = nowMs;
            skull.triggerGlitch(1.1, 'scream');
            bg.pulse(1.0);
          }
        } else {
          targetJaw = 0;
          totalEnergy = 0.04;
        }
        bpmMeter.textContent = `VOICE ${Math.round(voiceLevel * 100)}% • GATE ${Math.round(voiceGate * 100)}%`;
      } else {
        targetJaw = mid;
        totalEnergy = Math.min(1.2, bass * 0.65 + mid * 0.55);

        rollingBass = rollingBass * 0.92 + bass * 0.08;
        const isKickDrop = bass > Math.max(0.45, rollingBass * 1.3) && (nowMs - lastBeatMs > 230);

        if (isKickDrop) {
          lastBeatMs = nowMs;
          beatDropCount++;
          skull.triggerGlitch(Math.min(1.3, 0.55 + bass * 0.75), bass > 0.82 ? 'scream' : 'laugh');
          bg.pulse(Math.min(1.2, 0.6 + bass * 0.65));

          if (autoBeatMix && SKULL_STYLES[styleIndex].id === 'mix' && beatDropCount % 6 === 0) {
            skull.pickNextMixStyle();
          }
        }
        bpmMeter.textContent = `BASS ${Math.round(bass * 100)}% • MID ${Math.round(mid * 100)}%`;
      }
    } else {
      targetJaw = avatarMode ? 0 : (0.04 + Math.abs(Math.sin(t * 2)) * 0.04);
      totalEnergy = 0.06;
      bpmMeter.textContent = avatarMode ? 'AVATAR // READY' : 'IDLE // READY';
      if (voiceLed) {
        voiceLed.textContent = '⚪ НЕТ СИГНАЛА';
        voiceLed.className = 'voice-led';
      }
    }

    const jawRate = targetJaw > smoothJaw ? 0.62 : 0.34;
    smoothJaw += (targetJaw - smoothJaw) * jawRate;
    if (smoothJaw < 0.02) smoothJaw = 0;

    const chroma = CHROMA_MODES[chromaIndex];
    if (chroma && chroma.color) {
      bgCtx.fillStyle = chroma.color;
      bgCtx.fillRect(0, 0, bg.width, bg.height);
    } else {
      bg.render(t, totalEnergy);
    }

    skull.render(t, Math.min(1, smoothJaw), totalEnergy);

    const rect = barsCanvas.getBoundingClientRect();
    renderSpectrumBars(rect.width, rect.height, sourceMode !== 'idle' ? freqData : null);

    if (sourceMode === 'file' && mediaEl && isFinite(mediaEl.duration) && mediaEl.duration > 0) {
      timeCurEl.textContent = formatTime(mediaEl.currentTime);
      timeDurEl.textContent = formatTime(mediaEl.duration);
      seekRange.value = String((mediaEl.currentTime / mediaEl.duration) * 100);
    }

    requestAnimationFrame(renderLoop);
  }

  /* ------------------------------------------------------------------------
     CONTROLS, DEVICE PICKER, AVATAR HOTKEYS & DRAG-AND-DROP
     ------------------------------------------------------------------------ */
  btnSpeaker.addEventListener('click', toggleSpeakerCapture);
  btnPcAudio.addEventListener('click', togglePcAudio);

  deviceSelect.addEventListener('change', async () => {
    const devId = deviceSelect.value;
    if (!devId) return;
    const label = deviceSelect.options[deviceSelect.selectedIndex].textContent || '';
    const isSpeaker = LOOPBACK_REGEX.test(label);
    try {
      await startInputDevice(devId, label, isSpeaker ? 'speaker' : 'mic');
    } catch (_) {
      trackStatusEl.textContent = 'НЕ УДАЛОСЬ ПОДКЛЮЧИТЬ УСТРОЙСТВО';
    }
  });

  btnUpload.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) loadAudioFile(e.target.files[0]);
  });

  btnDemo.addEventListener('click', startDemoBeat);
  btnMic.addEventListener('click', () => toggleMic(false));
  btnAvatar.addEventListener('click', toggleAvatarMode);

  btnChroma.addEventListener('click', () => {
    chromaIndex = (chromaIndex + 1) % CHROMA_MODES.length;
    applyChromaMode();
  });

  document.querySelectorAll('.emo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setAvatarEmotion(btn.dataset.emo || null);
    });
  });

  btnPlay.addEventListener('click', () => {
    if (sourceMode === 'file' && mediaEl) {
      ensureAudioContext();
      if (mediaEl.paused) {
        mediaEl.play();
        btnPlay.textContent = '⏸ PAUSE';
        trackStatusEl.textContent = 'ИГРАЕТ ТРЕК';
      } else {
        mediaEl.pause();
        btnPlay.textContent = '▶ PLAY';
        trackStatusEl.textContent = 'ПАУЗА';
      }
    } else {
      startDemoBeat();
    }
  });

  seekRange.addEventListener('input', () => {
    if (sourceMode === 'file' && mediaEl && isFinite(mediaEl.duration)) {
      mediaEl.currentTime = (parseFloat(seekRange.value) / 100) * mediaEl.duration;
    }
  });

  volRange.addEventListener('input', () => {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(parseFloat(volRange.value), audioCtx.currentTime, 0.02);
    }
  });

  sensRange.addEventListener('input', () => {
    sensitivity = parseFloat(sensRange.value);
  });

  gateRange.addEventListener('input', () => {
    voiceGate = parseFloat(gateRange.value);
  });

  btnStyle.addEventListener('click', () => {
    styleIndex = (styleIndex + 1) % SKULL_STYLES.length;
    const st = SKULL_STYLES[styleIndex];
    btnStyleLabel.textContent = st.label;
    skull.setStyleMode(st.id);
    bg.setActiveStyle(skull.getActiveStyle());
  });

  btnBeatMix.addEventListener('click', () => {
    autoBeatMix = !autoBeatMix;
    btnBeatMix.textContent = autoBeatMix ? '⚡ БИТ-СМЕНА: ВКЛ' : '⚡ БИТ-СМЕНА: ВЫКЛ';
    btnBeatMix.classList.toggle('ctrl-btn-active', autoBeatMix);
  });

  function toggleHideHud() {
    const hidden = deck.classList.toggle('deck-hidden');
    topBar.classList.toggle('deck-hidden', hidden);
    unhideBtn.classList.toggle('hidden', !hidden);
  }

  btnHide.addEventListener('click', toggleHideHud);
  unhideBtn.addEventListener('click', toggleHideHud);

  btnFull.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    window.addEventListener(ev, (e) => {
      e.preventDefault();
      dropOverlay.classList.remove('hidden');
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    window.addEventListener(ev, (e) => {
      e.preventDefault();
      if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadAudioFile(e.dataTransfer.files[0]);
      }
      if (ev === 'drop' || e.relatedTarget === null) {
        dropOverlay.classList.add('hidden');
      }
    });
  });

  const EMO_KEY_MAP = {
    '0': null,
    '1': 'x',
    '2': 'laugh',
    '3': 'angry',
    '4': 'heart',
    '5': 'dollar',
    '6': 'alert'
  };

  window.addEventListener('keydown', (e) => {
    if (avatarMode && Object.prototype.hasOwnProperty.call(EMO_KEY_MAP, e.key)) {
      setAvatarEmotion(EMO_KEY_MAP[e.key]);
      return;
    }

    if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') toggleHideHud();
    else if (e.code === 'Space') { e.preventDefault(); btnPlay.click(); }
    else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') btnStyle.click();
    else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') btnFull.click();
  });

  window.addEventListener('resize', resizeAll);
  resizeAll();
  refreshAudioDevices().catch(() => {});
  requestAnimationFrame(renderLoop);
})();
