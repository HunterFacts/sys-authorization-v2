/* ==========================================================================
   PERMSEC MUSIC VISUALIZER & LIVE AUDIO AVATAR ENGINE v3 (SPEAKER-FIRST)
   Sources:
   - Real Speaker List (audiooutput + setSinkId routing) — ZERO Microphones!
   - Direct Speaker Loopback (Windows Stereo Mix / VB-Cable / VoiceMeeter / Sonar)
   - System / Tab Speaker Audio via getDisplayMedia (with Chromium FFT pump fix!)
   - MP3/WAV Drag & Drop | Built-in Cyberpunk Beat Demo
   + Live Audio Avatar mode with Threshold Gate, Emotions (0-6) & OBS Chroma Key
   ========================================================================== */

(function () {
  'use strict';

  const SKULL_STYLES = window.PermSecSkullRenderer.getStyleMenu();

  const CHROMA_MODES = [
    { id: 'cyber', label: 'ФОН: КИБЕР',        color: null },
    { id: 'green', label: 'ФОН: ЗЕЛЁНЫЙ (OBS)', color: '#00ff00' },
    { id: 'blue',  label: 'ФОН: СИНИЙ (OBS)',   color: '#0000ff' },
    { id: 'black', label: 'ФОН: ЧЁРНЫЙ',        color: '#000000' }
  ];

  // Strictly matches ONLY speaker loopback / mixer devices (NEVER normal microphones!)
  const LOOPBACK_REGEX = /stereo\s*mix|стерео\s*микшер|what\s*u\s*hear|wave\s*out|loopback|cable\s*output|voicemeeter|vb-audio|monitor\s*of|sonar\s*[-–—]?\s*(media|game|gaming|aux|chat)|wave\s*link\s*(stream|system|music|sfx)|virtual\s*audio\s*cable|blackhole|soundflower/i;
  const MIC_EXCLUDE_REGEX = /\bmic(rophone)?\b|микрофон|speakerphone|hands-free|headset\s*mic|webcam/i;

  function isLoopbackInput(dev) {
    if (!dev || dev.kind !== 'audioinput') return false;
    const label = (dev.label || '').trim();
    if (!label) return false;
    if (
      MIC_EXCLUDE_REGEX.test(label) &&
      !/stereo\s*mix|стерео\s*микшер|loopback|cable\s*output|voicemeeter|monitor\s*of/i.test(label)
    ) {
      return false;
    }
    return LOOPBACK_REGEX.test(label);
  }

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
  const speakerSelect = document.getElementById('speaker-device-select');
  const btnRefreshSpeakers = document.getElementById('btn-refresh-speakers');
  const deviceTip = document.getElementById('device-tip');
  const btnSpeaker = document.getElementById('btn-speaker');
  const btnUpload = document.getElementById('btn-upload');
  const btnPcAudio = document.getElementById('btn-pc-audio');
  const btnDemo = document.getElementById('btn-demo');
  const btnAvatar = document.getElementById('btn-avatar');
  const btnChroma = document.getElementById('btn-chroma');
  const btnPlay = document.getElementById('btn-play');
  const btnStyle = document.getElementById('btn-style');
  const btnStyleLabel = document.getElementById('btn-style-label');
  const btnFocus = document.getElementById('btn-focus');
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
  let vocalInputNode = null; // Parallel surgical vocal-isolation bus (340Hz-3600Hz, strips kicks & hats!)
  let vocalAnalyser = null;
  let vocalFreqData = null;
  let vocalTimeData = null;
  let masterGain = null; // Audible bus for local files & demo beat
  let silentSink = null; // 0-gain sink for live speaker capture (forces Chromium to pump FFT with ZERO echo!)
  let streamPumpEl = null; // Hidden DOM-attached muted <audio> element (fixes Chromium getDisplayMedia 0% FFT bug!)

  let mediaEl = null;
  let mediaSrcNode = null;
  let objectUrl = null;
  let liveStream = null;
  let liveSrcNode = null;

  // Speaker Selection State
  let cachedLoopbacks = [];
  let cachedOutputs = [];
  let selectedOutputSinkId = '';
  let selectedSpeakerLabel = 'Системный динамик';

  // Source mode: 'idle' | 'file' | 'demo' | 'speaker' | 'system'
  let sourceMode = 'idle';
  let demoTimer = null;
  let demoStep = 0;
  let noiseBuf = null;

  // Beat / Vocal / Avatar state
  let styleIndex = 0;
  let chromaIndex = 0;
  let avatarMode = false;
  let vocalFocusMode = true; // Default: vocal-first skull tracking!
  let autoBeatMix = true;
  let sensitivity = 1.35;
  let voiceGate = 0.14;
  let rollingBass = 0.25;
  let rollingVocalFloor = 0.08;
  let rollingVocalPeak = 0.32;
  let lastBeatMs = 0;
  let beatDropCount = 0;
  let smoothJaw = 0;
  let peakCaps = new Float32Array(64);
  let liveStartedAtMs = 0;
  let lastSignalAtMs = 0;
  let signalStatusShown = '';
  const startMs = performance.now();

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();

      // 1) Full-spectrum analyser for 64-bar visual spectrum & bass detection
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.64;
      freqData = new Uint8Array(analyser.frequencyBinCount);

      // 2) Parallel Surgical Vocal-Isolation DSP Chain (Analysis-only, never alters audible sound!)
      //    24 dB/oct HPF (320 + 360 Hz) strips 808s/sub-bass/kicks ->
      //    LPF (3600 Hz) strips hi-hats/cymbals ->
      //    Peaking (+7.5 dB @ 1350 Hz) locks onto human vocal formants!
      vocalInputNode = audioCtx.createGain();
      vocalInputNode.gain.setValueAtTime(1.0, audioCtx.currentTime);

      const hp1 = audioCtx.createBiquadFilter();
      hp1.type = 'highpass';
      hp1.frequency.setValueAtTime(320, audioCtx.currentTime);
      hp1.Q.setValueAtTime(0.75, audioCtx.currentTime);

      const hp2 = audioCtx.createBiquadFilter();
      hp2.type = 'highpass';
      hp2.frequency.setValueAtTime(360, audioCtx.currentTime);
      hp2.Q.setValueAtTime(0.75, audioCtx.currentTime);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3600, audioCtx.currentTime);
      lp.Q.setValueAtTime(0.8, audioCtx.currentTime);

      const presence = audioCtx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.setValueAtTime(1350, audioCtx.currentTime);
      presence.Q.setValueAtTime(1.0, audioCtx.currentTime);
      presence.gain.setValueAtTime(7.5, audioCtx.currentTime);

      vocalAnalyser = audioCtx.createAnalyser();
      vocalAnalyser.fftSize = 1024;
      vocalAnalyser.smoothingTimeConstant = 0.42; // Crisp & snappy for singing/rap syllables!
      vocalFreqData = new Uint8Array(vocalAnalyser.frequencyBinCount);
      vocalTimeData = new Uint8Array(vocalAnalyser.fftSize);

      vocalInputNode.connect(hp1);
      hp1.connect(hp2);
      hp2.connect(lp);
      lp.connect(presence);
      presence.connect(vocalAnalyser);

      // Audible output bus (for MP3 files & Demo Beat)
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(parseFloat(volRange.value), audioCtx.currentTime);
      masterGain.connect(analyser);
      masterGain.connect(vocalInputNode);
      masterGain.connect(audioCtx.destination);

      // Zero-gain silent sink (keeps both analysers actively pumped in Chromium with ZERO echo!)
      silentSink = audioCtx.createGain();
      silentSink.gain.setValueAtTime(0, audioCtx.currentTime);
      analyser.connect(silentSink);
      vocalAnalyser.connect(silentSink);
      silentSink.connect(audioCtx.destination);

      // Hidden DOM-attached muted <audio> pump (critical fix for Chromium MediaStream / System Audio 0% bug!)
      streamPumpEl = document.createElement('audio');
      streamPumpEl.muted = true;
      streamPumpEl.volume = 0;
      streamPumpEl.autoplay = true;
      streamPumpEl.playsInline = true;
      streamPumpEl.style.display = 'none';
      document.body.appendChild(streamPumpEl);

      if (selectedOutputSinkId && typeof audioCtx.setSinkId === 'function') {
        audioCtx.setSinkId(selectedOutputSinkId).catch(() => {});
      }

      const len = Math.floor(audioCtx.sampleRate * 1.2);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  async function applyOutputSpeaker(deviceId) {
    selectedOutputSinkId = (!deviceId || deviceId === 'default') ? '' : deviceId;
    if (audioCtx && typeof audioCtx.setSinkId === 'function') {
      try {
        await audioCtx.setSinkId(selectedOutputSinkId);
      } catch (_) {}
    }
    if (mediaEl && typeof mediaEl.setSinkId === 'function') {
      try {
        await mediaEl.setSinkId(selectedOutputSinkId);
      } catch (_) {}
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
    btnSpeaker.classList.remove('viz-btn-on');
    btnPcAudio.classList.remove('viz-btn-on');
  }

  async function attachLiveAudioStream(stream, audioTracks) {
    if (audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }
    const audioOnly = new MediaStream(audioTracks);
    liveStream = stream;
    liveSrcNode = audioCtx.createMediaStreamSource(audioOnly);
    liveSrcNode.connect(analyser);
    if (vocalInputNode) liveSrcNode.connect(vocalInputNode);

    // Pump audio frames in Chromium via hidden DOM-attached muted <audio> element so FFT never reads 0%!
    if (streamPumpEl) {
      if (!streamPumpEl.isConnected) {
        streamPumpEl.style.display = 'none';
        document.body.appendChild(streamPumpEl);
      }
      streamPumpEl.srcObject = audioOnly;
      streamPumpEl.muted = true;
      streamPumpEl.volume = 0;
      await streamPumpEl.play().catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     ENUMERATE ONLY SPEAKERS (audiooutput) + SPEAKER LOOPBACK (ZERO MICS!)
     ------------------------------------------------------------------------ */
  function findLoopbackForSpeaker(outputDev, loopbacks) {
    if (!outputDev || !loopbacks || !loopbacks.length) return null;
    // 1. Exact same sound card groupId (e.g. Realtek Speakers <-> Realtek Stereo Mix)
    if (outputDev.groupId) {
      const byGroup = loopbacks.find((l) => l.groupId && l.groupId === outputDev.groupId);
      if (byGroup) return byGroup;
    }
    // 2. Strictly same audio driver/brand in BOTH speaker label and loopback label
    //    (NEVER pair FxSound/Realtek/Headphones with an unrelated silent VB-Cable!)
    const outLabel = (outputDev.label || '').toLowerCase();
    const keywords = ['realtek', 'vb-audio', 'cable', 'voicemeeter', 'fxsound', 'sonar', 'wave link', 'sound blaster'];
    for (const kw of keywords) {
      if (outLabel.includes(kw)) {
        const byKw = loopbacks.find((l) => (l.label || '').toLowerCase().includes(kw));
        if (byKw) return byKw;
      }
    }
    return null;
  }

  async function refreshSpeakerDevices(preferredValue = '') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return { outputs: [], loopbacks: [], hasNamedOutputs: false };
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    cachedLoopbacks = devices.filter(isLoopbackInput);

    // Collect real speakers/headphones (kind === 'audiooutput') — NEVER microphones!
    const rawOutputs = devices
      .filter((d) => d.kind === 'audiooutput' && d.deviceId !== 'communications')
      .sort((a, b) => (a.deviceId === 'default' ? -1 : b.deviceId === 'default' ? 1 : 0));
    const seenByName = new Map();
    const outputs = [];
    rawOutputs.forEach((dev) => {
      const rawLabel = (dev.label || '').trim();
      if (rawLabel) {
        const normalized = rawLabel.replace(/^(default|по умолчанию)\s*[-–—:]\s*/i, '').trim().toLowerCase();
        if (seenByName.has(normalized)) {
          const existing = seenByName.get(normalized);
          if (!existing.groupId && dev.groupId) existing.groupId = dev.groupId;
          return;
        }
        const entry = {
          deviceId: dev.deviceId,
          groupId: dev.groupId,
          label: rawLabel
        };
        seenByName.set(normalized, entry);
        outputs.push(entry);
      } else {
        outputs.push({
          deviceId: dev.deviceId,
          groupId: dev.groupId,
          label: ''
        });
      }
    });
    cachedOutputs = outputs;

    const hasNamedOutputs = outputs.some((d) => Boolean((d.label || '').trim()));
    const prevValue = preferredValue || speakerSelect.value || '';
    speakerSelect.innerHTML = '';

    // 1. Real System Speakers & Headphones FIRST (so user's real default speaker is selected!)
    if (hasNamedOutputs) {
      const grpOut = document.createElement('optgroup');
      grpOut.label = '🔊 ДИНАМИКИ И НАУШНИКИ СИСТЕМЫ';
      outputs.forEach((dev, idx) => {
        const opt = document.createElement('option');
        const id = dev.deviceId || 'default';
        const baseLabel = (dev.label || '').trim() || `Динамик #${idx + 1}`;
        const pairedLoop = findLoopbackForSpeaker(dev, cachedLoopbacks);
        opt.value = `output:${id}`;
        opt.dataset.cleanLabel = baseLabel;
        if (pairedLoop) opt.dataset.loopbackId = pairedLoop.deviceId;
        opt.textContent = pairedLoop ? `🔊 ${baseLabel} [⚡ прямой захват]` : `🔊 ${baseLabel}`;
        grpOut.appendChild(opt);
      });
      speakerSelect.appendChild(grpOut);
    } else {
      const opt = document.createElement('option');
      opt.value = 'output:default';
      opt.dataset.cleanLabel = 'Системный динамик (по умолчанию)';
      opt.textContent = '🔊 Системный динамик (нажми «↻ ДИНАМИКИ» чтобы показать весь список)';
      speakerSelect.appendChild(opt);
    }

    // 2. Virtual / Direct Loopback Devices BELOW (only if user explicitly routes audio through Stereo Mix / VB-Cable)
    if (cachedLoopbacks.length > 0) {
      const grpLoop = document.createElement('optgroup');
      grpLoop.label = '⚡ LOOPBACK / ВИРТУАЛЬНЫЕ КАБЕЛИ (ЕСЛИ ЗВУК ИДЁТ ЧЕРЕЗ НИХ)';
      cachedLoopbacks.forEach((dev) => {
        const opt = document.createElement('option');
        opt.value = `loopback:${dev.deviceId}`;
        opt.dataset.cleanLabel = dev.label;
        opt.textContent = `⚡ ${dev.label}`;
        grpLoop.appendChild(opt);
      });
      speakerSelect.appendChild(grpLoop);
    }

    // Restore selection if still present
    if (prevValue) {
      const exists = Array.from(speakerSelect.options).some((o) => o.value === prevValue);
      if (exists) speakerSelect.value = prevValue;
    }

    const activeOpt = speakerSelect.options[speakerSelect.selectedIndex];
    if (activeOpt) {
      selectedSpeakerLabel = activeOpt.dataset.cleanLabel || activeOpt.textContent || 'Системный динамик';
    }

    if (sourceMode === 'idle') {
      if (hasNamedOutputs) {
        deviceTip.textContent = `✓ Найдено динамиков: ${outputs.length}. Нажми «🔊 СЛУШАТЬ ДИНАМИК» → разреши «Аудиосистема»`;
      } else {
        deviceTip.textContent = 'Только динамики и звук ПК — микрофон не используется';
      }
    }

    return { outputs, loopbacks: cachedLoopbacks, hasNamedOutputs };
  }

  async function unlockAndRefreshSpeakers() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      deviceTip.textContent = 'Браузер не поддерживает список динамиков';
      return;
    }

    let res = await refreshSpeakerDevices(speakerSelect.value);
    if (res.hasNamedOutputs) {
      deviceTip.textContent = `✓ Список динамиков обновлён (${res.outputs.length} шт.) — микрофоны скрыты!`;
      return;
    }

    // Standard Audio Output Picker API (Firefox)
    if (typeof navigator.mediaDevices.selectAudioOutput === 'function') {
      try {
        const picked = await navigator.mediaDevices.selectAudioOutput();
        res = await refreshSpeakerDevices(picked ? `output:${picked.deviceId}` : '');
        if (picked && picked.deviceId) await applyOutputSpeaker(picked.deviceId);
        deviceTip.textContent = `✓ Выбран динамик: ${(picked && picked.label) || 'Системный'}`;
        return;
      } catch (_) {
        deviceTip.textContent = 'Выбор динамика отменён';
        return;
      }
    }

    // Chromium requires one-time audio enumeration consent to expose audiooutput labels;
    // the probe track is stopped immediately in finally — microphone is NEVER recorded or connected!
    deviceTip.textContent = 'Открываю список динамиков браузера (микрофон сразу закрывается и НЕ используется)...';
    let probe = null;
    try {
      probe = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch (_) {
      deviceTip.textContent = 'Названия скрыты браузером — всё равно жми «🔊 СЛУШАТЬ ДИНАМИК» для захвата звука ПК!';
      return;
    } finally {
      if (probe) probe.getTracks().forEach((t) => t.stop());
    }

    res = await refreshSpeakerDevices(speakerSelect.value);
    if (res.hasNamedOutputs || res.loopbacks.length > 0) {
      deviceTip.textContent = `✓ Загружено динамиков: ${res.outputs.length} (микрофоны скрыты)!`;
    } else {
      deviceTip.textContent = 'Доп. динамики не найдены — жми «🔊 СЛУШАТЬ ДИНАМИК»';
    }
  }

  /* ------------------------------------------------------------------------
     SOURCE A: DIRECT SPEAKER LOOPBACK (STEREO MIX / VB-CABLE — NO SCREEN!)
     ------------------------------------------------------------------------ */
  async function startLoopbackSpeaker(deviceId, labelHint) {
    ensureAudioContext();
    stopCurrentSource();

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: { exact: deviceId },
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      },
      video: false
    });

    const tracks = stream.getAudioTracks();
    await attachLiveAudioStream(stream, tracks);

    const activeLabel = (tracks[0] && tracks[0].label) || labelHint || 'Динамики (Loopback)';
    tracks[0].addEventListener('ended', () => {
      if (sourceMode === 'speaker') {
        stopCurrentSource();
        sourceMode = 'idle';
        trackTitleEl.textContent = 'ЗАХВАТ ДИНАМИКА ОСТАНОВЛЕН';
        trackStatusEl.textContent = 'ОЖИДАНИЕ';
      }
    });

    sourceMode = 'speaker';
    liveStartedAtMs = performance.now();
    lastSignalAtMs = 0;
    signalStatusShown = '';
    seekRange.disabled = true;
    seekRange.value = 0;
    btnSpeaker.classList.add('viz-btn-on');
    btnPlay.textContent = '▶ PLAY';
    trackTitleEl.textContent = avatarMode
      ? `🎭 АВАТАР // 🔊 ДИНАМИК: ${activeLabel} (КЛАВИШИ 0-6)`
      : `🔊 ДИНАМИК: ${activeLabel}`;
    trackStatusEl.textContent = 'SPEAKER LIVE';
    timeCurEl.textContent = 'OUT';
    timeDurEl.textContent = 'LIVE';
    deviceTip.textContent = `Слушаем loopback (${activeLabel}) — включи музыку!`;
    skull.triggerGlitch(0.9, 'scream');
  }

  /* ------------------------------------------------------------------------
     SOURCE B: SYSTEM / TAB SPEAKER CAPTURE (NO MIC! CHROMIUM FFT PUMP FIX!)
     ------------------------------------------------------------------------ */
  async function startSystemSpeakerCapture(speakerLabel, surfacePref = 'monitor', activeBtn = btnSpeaker) {
    ensureAudioContext();
    stopCurrentSource();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      trackStatusEl.textContent = 'НЕ ПОДДЕРЖИВАЕТСЯ В ЭТОМ БРАУЗЕРЕ';
      return;
    }

    const labelText = speakerLabel || selectedSpeakerLabel || 'Динамики ПК';
    trackTitleEl.textContent = surfacePref === 'browser'
      ? '🖥 ВЫБЕРИ ВКЛАДКУ С МУЗЫКОЙ И ВКЛЮЧИ «ПОДЕЛИТЬСЯ ЗВУКОМ»'
      : `🔊 ВЫБЕРИ «ВЕСЬ ЭКРАН» И ВКЛЮЧИ «АУДИОСИСТЕМА» (${labelText})`;
    trackStatusEl.textContent = 'РАЗРЕШИ ДОСТУП К ЗВУКУ...';

    let stream = null;
    try {
      const primaryOpts = {
        video: {
          displaySurface: surfacePref,
          frameRate: { ideal: 5 }
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          suppressLocalAudioPlayback: false
        },
        systemAudio: 'include',
        monitorTypeSurfaces: 'include',
        selfBrowserSurface: 'exclude'
      };

      try {
        stream = await navigator.mediaDevices.getDisplayMedia(primaryOpts);
      } catch (err) {
        if (err && (err.name === 'TypeError' || err.name === 'OverconstrainedError')) {
          stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
            systemAudio: 'include'
          });
        } else {
          throw err;
        }
      }

      const audioTracks = stream.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) {
        stream.getTracks().forEach((t) => t.stop());
        sourceMode = 'idle';
        trackTitleEl.textContent = '⚠ НЕТ ЗВУКА — ВКЛЮЧИ ПЕРЕКЛЮЧАТЕЛЬ «АУДИОСИСТЕМА» / «ЗВУК» В ОКНЕ БРАУЗЕРА!';
        trackStatusEl.textContent = 'НЕТ АУДИОПОТОКА';
        deviceTip.textContent = '⚠ Ты не включил галочку «Поделиться системным аудио / Звук» — попробуй ещё раз!';
        return;
      }

      // IMPORTANT: Do NOT stop video track — in Chrome/Yandex stopping video kills system audio!
      // Attach audio tracks WITH DOM-attached muted <audio> pump + silentSink so FFT reads 100% live signal!
      await attachLiveAudioStream(stream, audioTracks);

      const onStreamEnded = () => {
        if (sourceMode === 'system') {
          stopCurrentSource();
          sourceMode = 'idle';
          trackTitleEl.textContent = 'ЗАХВАТ ДИНАМИКОВ ОСТАНОВЛЕН';
          trackStatusEl.textContent = 'ОЖИДАНИЕ';
        }
      };
      audioTracks[0].addEventListener('ended', onStreamEnded);
      const videoTracks = stream.getVideoTracks();
      if (videoTracks && videoTracks[0]) {
        videoTracks[0].addEventListener('ended', onStreamEnded);
      }

      const trackLabel = audioTracks[0].label || labelText;
      sourceMode = 'system';
      liveStartedAtMs = performance.now();
      lastSignalAtMs = 0;
      signalStatusShown = '';
      activeBtn.classList.add('viz-btn-on');
      btnPlay.textContent = '▶ PLAY';
      trackTitleEl.textContent = avatarMode
        ? `🎭 АВАТАР // 🔊 ДИНАМИК: ${labelText} (КЛАВИШИ 0-6)`
        : `🔊 ДИНАМИК LIVE: ${labelText} (${trackLabel})`;
      trackStatusEl.textContent = 'SPEAKER LIVE';
      seekRange.disabled = true;
      seekRange.value = 0;
      timeCurEl.textContent = 'OUT';
      timeDurEl.textContent = 'LIVE';
      deviceTip.textContent = '✓ Захват запущен — включи музыку на динамиках или в выбранной вкладке!';
      skull.triggerGlitch(0.95, 'scream');

      // Silently refresh speaker names if browser unlocked them
      refreshSpeakerDevices(speakerSelect.value).catch(() => {});
    } catch (_) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ВЫБЕРИ ДИНАМИК И НАЖМИ 🔊 СЛУШАТЬ ДИНАМИК';
      trackStatusEl.textContent = 'ЗАХВАТ ОТМЕНЁН';
    }
  }

  /* ------------------------------------------------------------------------
     PRIMARY ACTION: LISTEN TO SELECTED SPEAKER (NEVER ASKS FOR MIC!)
     ------------------------------------------------------------------------ */
  async function toggleSpeakerCapture() {
    if (sourceMode === 'speaker' || (sourceMode === 'system' && btnSpeaker.classList.contains('viz-btn-on'))) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ЗАХВАТ ДИНАМИКА ОСТАНОВЛЕН';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }

    ensureAudioContext();

    const opt = speakerSelect.options[speakerSelect.selectedIndex];
    const val = (opt && opt.value) || '';
    const label = (opt && (opt.dataset.cleanLabel || opt.textContent)) || selectedSpeakerLabel || 'Динамики ПК';

    try {
      // 1. User explicitly chose a direct loopback device (Stereo Mix / VB-Cable / VoiceMeeter)
      if (val.startsWith('loopback:')) {
        await startLoopbackSpeaker(val.slice('loopback:'.length), label);
        return;
      }

      // 2. User selected a system speaker (audiooutput)
      if (val.startsWith('output:')) {
        const outId = val.slice('output:'.length);
        // Do NOT await setSinkId before getDisplayMedia — preserve synchronous user gesture!
        applyOutputSpeaker(outId).catch(() => {});

        // ONLY use direct loopback if it strictly matches THIS exact speaker (same card/driver)!
        if (opt && opt.dataset.loopbackId) {
          await startLoopbackSpeaker(opt.dataset.loopbackId, label);
          return;
        }
      }

      // 3. Standard Windows speakers/headphones (e.g. FxSound, Realtek, USB/BT) ->
      //    Immediately prompt browser for System Speaker Audio (ZERO mic, synchronous user gesture!)
      await startSystemSpeakerCapture(label, 'monitor', btnSpeaker);
    } catch (_) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackStatusEl.textContent = 'НЕ УДАЛОСЬ ПОДКЛЮЧИТЬ ДИНАМИК';
    }
  }

  async function toggleTabAudio() {
    if (sourceMode === 'system' && btnPcAudio.classList.contains('viz-btn-on')) {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ЗАХВАТ ВКЛАДКИ ОСТАНОВЛЕН';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }
    await startSystemSpeakerCapture('Звук вкладки / ПК', 'browser', btnPcAudio);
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
      if (selectedOutputSinkId && typeof mediaEl.setSinkId === 'function') {
        mediaEl.setSinkId(selectedOutputSinkId).catch(() => {});
      }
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
     LIVE AUDIO AVATAR MODE (SPEAKER AUDIO GATE + EMOTIONS + OBS CHROMA KEY!)
     ------------------------------------------------------------------------ */
  function toggleAvatarMode() {
    avatarMode = !avatarMode;
    btnAvatar.classList.toggle('viz-btn-on', avatarMode);
    avatarStrip.classList.toggle('hidden', !avatarMode);

    if (avatarMode) {
      if (sourceMode === 'idle') {
        toggleSpeakerCapture();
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
      const binIdx = Math.floor(i * 3.4);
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

    if (analyser && freqData && vocalAnalyser && vocalFreqData && sourceMode !== 'idle') {
      analyser.getByteFrequencyData(freqData);
      vocalAnalyser.getByteFrequencyData(vocalFreqData);
      vocalAnalyser.getByteTimeDomainData(vocalTimeData);

      let maxBin = 0;
      for (let i = 0; i < 96; i++) {
        if (freqData[i] > maxBin) maxBin = freqData[i];
      }

      if (sourceMode === 'speaker' || sourceMode === 'system') {
        if (maxBin > 3) {
          lastSignalAtMs = nowMs;
          if (signalStatusShown !== 'live') {
            signalStatusShown = 'live';
            deviceTip.textContent = '✓ СИГНАЛ ПОЙМАН! Слушаем динамики с вокальным DSP ⚡';
          }
        } else if (lastSignalAtMs === 0 && (nowMs - liveStartedAtMs > 2800) && signalStatusShown !== 'silent') {
          signalStatusShown = 'silent';
          deviceTip.textContent = sourceMode === 'speaker'
            ? '⚠ В выбранном loopback сейчас тишина (0%) — выбери свой основной динамик и жми «🔊 СЛУШАТЬ ДИНАМИК»!'
            : '⚠ Сигнал 0% — включи музыку или нажми «🖥 ВКЛАДКА / ЭКРАН» и выбери вкладку с музыкой + тумблер «Звук»!';
        }
      }

      // 1) Sub-bass / Kick energy (bins 1..6 ≈ 45..280 Hz at fftSize 1024)
      for (let i = 1; i <= 6; i++) bass += freqData[i];
      bass = Math.min(1, (bass / (6 * 255)) * sensitivity);

      // 2) Surgical Isolated Vocal Energy (340Hz-3600Hz HPF/LPF/Presence-filtered branch!)
      let vocalSpec = 0;
      for (let i = 8; i <= 68; i++) vocalSpec += vocalFreqData[i];
      vocalSpec = vocalSpec / (61 * 255);

      let rmsSum = 0;
      for (let i = 0; i < vocalTimeData.length; i++) {
        const centered = (vocalTimeData[i] - 128) / 128;
        rmsSum += centered * centered;
      }
      const vocalRms = Math.sqrt(rmsSum / vocalTimeData.length);
      const rawVocal = Math.min(1, (vocalSpec * 0.62 + vocalRms * 1.75) * sensitivity);

      // Adaptive background instrumental floor + auto-gain so vocals POP cleanly over heavy bass!
      rollingVocalFloor = rollingVocalFloor * 0.965 + Math.min(rawVocal, rollingVocalFloor + 0.04) * 0.035;
      rollingVocalPeak = Math.max(0.22, rollingVocalPeak * 0.992, rawVocal);
      const vocalAboveFloor = Math.max(0, rawVocal - rollingVocalFloor * 0.68);
      // Kick-ducking suppression so pure kick hits without singing don't open the jaw falsely
      const kickDuck = vocalFocusMode && !avatarMode ? Math.max(0, bass - 0.62) * 0.22 : 0;
      const vocalClean = Math.min(1, Math.max(0, (vocalAboveFloor / Math.max(0.16, rollingVocalPeak - rollingVocalFloor * 0.5)) - kickDuck));
      mid = vocalClean;

      if (avatarMode) {
        const voiceLevel = rawVocal;
        const speaking = voiceLevel > voiceGate;
        const shouting = voiceLevel > Math.min(0.92, voiceGate + 0.42);

        if (voiceLed) {
          voiceLed.textContent = shouting ? '🔴 ПИК / КРИК' : (speaking ? '🟢 ЗВУК / ВОКАЛ' : '⚪ ТИШИНА');
          voiceLed.className = `voice-led ${shouting ? 'led-shout' : (speaking ? 'led-talk' : '')}`;
        }

        if (speaking) {
          const normalized = Math.min(1, (voiceLevel - voiceGate) / Math.max(0.16, 0.68 - voiceGate));
          targetJaw = Math.min(1, 0.2 + normalized * 0.95);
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
        bpmMeter.textContent = `VOCAL ${Math.round(voiceLevel * 100)}% • GATE ${Math.round(voiceGate * 100)}%`;
      } else if (vocalFocusMode) {
        // VOCAL-FIRST MUSIC MODE: Skull tightly sings vocal syllables instead of thumping to bass!
        targetJaw = vocalClean > 0.09 ? Math.pow(vocalClean, 0.85) : 0;
        totalEnergy = Math.min(1.2, vocalClean * 0.82 + bass * 0.22);

        const isVocalClimax = vocalClean > 0.72 && (nowMs - lastBeatMs > 320);
        rollingBass = rollingBass * 0.93 + bass * 0.07;
        const isBigDrop = bass > Math.max(0.7, rollingBass * 1.48) && (nowMs - lastBeatMs > 480);

        if (isVocalClimax || isBigDrop) {
          lastBeatMs = nowMs;
          beatDropCount++;
          skull.triggerGlitch(
            isVocalClimax ? Math.min(1.25, 0.55 + vocalClean * 0.65) : 0.72,
            isVocalClimax ? 'talk' : 'laugh'
          );
          bg.pulse(Math.min(1.1, 0.45 + vocalClean * 0.6));

          if (autoBeatMix && SKULL_STYLES[styleIndex].id === 'mix' && beatDropCount % 7 === 0) {
            skull.pickNextMixStyle();
          }
        }
        bpmMeter.textContent = `VOCAL ${Math.round(vocalClean * 100)}% • BASS ${Math.round(bass * 100)}%`;
      } else {
        // BASS / BEAT PRIORITY MODE
        targetJaw = Math.min(1, vocalClean * 0.55 + bass * 0.55);
        totalEnergy = Math.min(1.2, bass * 0.7 + vocalClean * 0.45);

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
        bpmMeter.textContent = `BASS ${Math.round(bass * 100)}% • VOCAL ${Math.round(vocalClean * 100)}%`;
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
     CONTROLS, SPEAKER PICKER, AVATAR HOTKEYS & DRAG-AND-DROP
     ------------------------------------------------------------------------ */
  btnSpeaker.addEventListener('click', toggleSpeakerCapture);
  btnPcAudio.addEventListener('click', toggleTabAudio);
  btnRefreshSpeakers.addEventListener('click', unlockAndRefreshSpeakers);

  speakerSelect.addEventListener('change', async () => {
    const opt = speakerSelect.options[speakerSelect.selectedIndex];
    if (!opt || !opt.value) return;
    const val = opt.value;
    const label = (opt.dataset.cleanLabel || opt.textContent || 'Динамик').trim();
    selectedSpeakerLabel = label;

    if (val.startsWith('loopback:')) {
      const loopId = val.slice('loopback:'.length);
      try {
        await startLoopbackSpeaker(loopId, label);
      } catch (_) {
        trackStatusEl.textContent = 'НЕ УДАЛОСЬ ПОДКЛЮЧИТЬ ДИНАМИК';
      }
      return;
    }

    if (val.startsWith('output:')) {
      const outId = val.slice('output:'.length);
      // Do NOT await setSinkId before getDisplayMedia — keep synchronous user gesture!
      applyOutputSpeaker(outId).catch(() => {});

      // If playing local MP3 or Demo Beat, immediately route playback to this speaker!
      if (sourceMode === 'file' || sourceMode === 'demo') {
        deviceTip.textContent = `✓ Вывод звука переключён на динамик: ${label}`;
        return;
      }

      // If this speaker strictly matches a direct loopback device (same card/driver), capture immediately!
      if (opt.dataset.loopbackId) {
        try {
          await startLoopbackSpeaker(opt.dataset.loopbackId, label);
          return;
        } catch (_) {}
      }

      // Standard Windows speaker/headphones -> open System Speaker Audio capture (zero mic!)
      deviceTip.textContent = `Выбран динамик: ${label}. В окне браузера включи «Аудиосистема» для захвата звука ПК`;
      if (sourceMode === 'idle' || sourceMode === 'speaker') {
        await startSystemSpeakerCapture(label, 'monitor', btnSpeaker);
      } else if (sourceMode === 'system') {
        trackTitleEl.textContent = avatarMode
          ? `🎭 АВАТАР // 🔊 ДИНАМИК: ${label} (КЛАВИШИ 0-6)`
          : `🔊 ДИНАМИК LIVE: ${label}`;
      }
    }
  });

  if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === 'function') {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      refreshSpeakerDevices(speakerSelect.value).catch(() => {});
    });
  }

  btnUpload.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) loadAudioFile(e.target.files[0]);
  });

  btnDemo.addEventListener('click', startDemoBeat);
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

  if (btnFocus) {
    btnFocus.addEventListener('click', () => {
      vocalFocusMode = !vocalFocusMode;
      btnFocus.textContent = vocalFocusMode ? '🎤 ФОКУС: ВОКАЛ' : '🔊 ФОКУС: БАС/БИТ';
      btnFocus.classList.toggle('ctrl-btn-active', vocalFocusMode);
    });
  }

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
    '6': 'alert',
    '7': 'fire',
    '8': 'star',
    '9': 'spiral'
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
  refreshSpeakerDevices().catch(() => {});
  requestAnimationFrame(renderLoop);
})();
