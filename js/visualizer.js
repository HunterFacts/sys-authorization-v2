/* ==========================================================================
   PERMSEC MUSIC VISUALIZER ENGINE (MP3/WAV + Live Mic + Built-in Cyber Beat)
   Real-time multi-band FFT beat detection synced to 5-style PermSec Skull!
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

  // DOM References
  const stage = document.getElementById('permsec-stage');
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const barsCanvas = document.getElementById('viz-bars-canvas');
  const barsCtx = barsCanvas.getContext('2d');

  const dropOverlay = document.getElementById('drop-overlay');
  const deck = document.getElementById('viz-deck');
  const topBar = document.getElementById('viz-topbar');
  const unhideBtn = document.getElementById('btn-unhide');

  const fileInput = document.getElementById('audio-file-input');
  const btnUpload = document.getElementById('btn-upload');
  const btnDemo = document.getElementById('btn-demo');
  const btnMic = document.getElementById('btn-mic');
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
  const bpmMeter = document.getElementById('bpm-meter');

  // Visual Engines
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  // Audio Graph State
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let masterGain = null;
  let mediaEl = null;
  let mediaSrcNode = null;
  let objectUrl = null;
  let micStream = null;
  let micSrcNode = null;

  // Source mode: 'idle' | 'file' | 'demo' | 'mic'
  let sourceMode = 'idle';
  let demoTimer = null;
  let demoStep = 0;
  let noiseBuf = null;

  // Beat detection & visual smoothing
  let styleIndex = 0;
  let autoBeatMix = true;
  let sensitivity = 1.25;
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
      analyser.smoothingTimeConstant = 0.72;
      freqData = new Uint8Array(analyser.frequencyBinCount);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(parseFloat(volRange.value), audioCtx.currentTime);
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);

      // Noise buffer for procedural demo snare/hats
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
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micSrcNode) {
      try { micSrcNode.disconnect(); } catch (_) {}
      micSrcNode = null;
    }

    btnDemo.classList.remove('viz-btn-on');
    btnMic.classList.remove('viz-btn-on');
  }

  /* ------------------------------------------------------------------------
     SOURCE 1: USER AUDIO FILE (MP3 / WAV / OGG / FLAC + DRAG & DROP)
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
     SOURCE 2: BUILT-IN PROCEDURAL CYBERPUNK BEAT DEMO (126 BPM)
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

    // 16th-note step at 126 BPM (~119ms per step)
    const stepMs = 119;
    demoTimer = setInterval(() => {
      if (!audioCtx || audioCtx.state !== 'running') return;
      const now = audioCtx.currentTime;
      const s = demoStep % 16;
      demoStep++;

      // 4-on-the-floor punchy kick (steps 0, 4, 8, 12 + syncopated kick on 14 every 2nd bar)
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

      // Crunchy cyber snare on steps 4 and 12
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

      // Crisp offbeat hi-hat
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

      // Gritty synth bass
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

      // Vocal-range cyber arp lead (makes skull jaw dance!)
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
     SOURCE 3: LIVE MICROPHONE (GLITCHTUBER / REAL-TIME VOICE SKULL!)
     ------------------------------------------------------------------------ */
  async function toggleMic() {
    if (sourceMode === 'mic') {
      stopCurrentSource();
      sourceMode = 'idle';
      trackTitleEl.textContent = 'ПЕРЕТАЩИ MP3/WAV ИЛИ НАЖМИ ДЕМО-БИТ';
      trackStatusEl.textContent = 'ОЖИДАНИЕ';
      return;
    }

    ensureAudioContext();
    stopCurrentSource();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      trackStatusEl.textContent = 'МИКРОФОН НЕ ПОДДЕРЖИВАЕТСЯ';
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      micSrcNode = audioCtx.createMediaStreamSource(micStream);
      // Connect ONLY to analyser (not destination) so there is zero speaker feedback!
      micSrcNode.connect(analyser);
      sourceMode = 'mic';
      btnMic.classList.add('viz-btn-on');
      trackTitleEl.textContent = '🎤 ЖИВОЙ МИКРОФОН // ГОЛОСОВОЙ ЧЕРЕП';
      trackStatusEl.textContent = 'MIC LIVE';
      seekRange.disabled = true;
      timeCurEl.textContent = 'MIC';
      timeDurEl.textContent = 'LIVE';
    } catch (_) {
      trackStatusEl.textContent = 'ДОСТУП К МИКРОФОНУ ЗАПРЕЩЁН';
    }
  }

  /* ------------------------------------------------------------------------
     FFT ANALYSIS, BEAT DETECTOR & MIRROR SPECTRUM RENDERER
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

    if (analyser && freqData && sourceMode !== 'idle') {
      analyser.getByteFrequencyData(freqData);

      // Sub-bass / Kick (bins 0..6)
      for (let i = 0; i < 7; i++) bass += freqData[i];
      bass = Math.min(1, (bass / (7 * 255)) * sensitivity);

      // Vocals / Midrange (bins 8..46) -> drives Skull Jaw!
      for (let i = 8; i < 46; i++) mid += freqData[i];
      mid = Math.min(1, (mid / (38 * 255)) * sensitivity * 1.15);

      totalEnergy = Math.min(1.2, bass * 0.65 + mid * 0.55);

      // Smart adaptive kick/beat detector
      rollingBass = rollingBass * 0.92 + bass * 0.08;
      const isKickDrop = bass > Math.max(0.46, rollingBass * 1.32) && (nowMs - lastBeatMs > 230);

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
    } else {
      // Gentle idle breathing
      mid = 0.04 + Math.abs(Math.sin(t * 2)) * 0.04;
      totalEnergy = 0.08;
      bpmMeter.textContent = 'IDLE // READY';
    }

    // Smooth jaw response (snappy open, clean close)
    const jawRate = mid > smoothJaw ? 0.55 : 0.28;
    smoothJaw += (mid - smoothJaw) * jawRate;

    bg.render(t, totalEnergy);
    skull.render(t, Math.min(1, smoothJaw), totalEnergy);

    const rect = barsCanvas.getBoundingClientRect();
    renderSpectrumBars(rect.width, rect.height, sourceMode !== 'idle' ? freqData : null);

    // Update file timeline bar
    if (sourceMode === 'file' && mediaEl && isFinite(mediaEl.duration) && mediaEl.duration > 0) {
      timeCurEl.textContent = formatTime(mediaEl.currentTime);
      timeDurEl.textContent = formatTime(mediaEl.duration);
      seekRange.value = String((mediaEl.currentTime / mediaEl.duration) * 100);
    }

    requestAnimationFrame(renderLoop);
  }

  /* ------------------------------------------------------------------------
     CONTROLS & DRAG-AND-DROP EVENTS
     ------------------------------------------------------------------------ */
  btnUpload.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) loadAudioFile(e.target.files[0]);
  });

  btnDemo.addEventListener('click', startDemoBeat);
  btnMic.addEventListener('click', toggleMic);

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

  // Drag & Drop MP3/WAV anywhere on the window!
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

  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') toggleHideHud();
    else if (e.code === 'Space') { e.preventDefault(); btnPlay.click(); }
    else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') btnStyle.click();
    else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') btnFull.click();
  });

  window.addEventListener('resize', resizeAll);
  resizeAll();
  requestAnimationFrame(renderLoop);
})();
