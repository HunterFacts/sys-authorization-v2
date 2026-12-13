/* ==========================================================================
   PERMSEC TAKEOVER ORCHESTRATOR v3
   Stage 0: Система верификации v 3.0 (Innocent Bait)
   Stage 0.25: Brief Fake Loading -> Crimson Error Flash
   Stage 0.50: Extreme 1.88s Glitch Meltdown (Crash Popups, SMPTE, Snow, CRT Off)
   Stage 0.75: Solo Laughing PermSec Skull in Pitch-Black Darkness
   Stage 1.00: Full Multi-Style PermSec Broadcast Takeover!
   ========================================================================== */

(function () {
  'use strict';

  const HEADLINES = [
    {
      tag: 'myOS 2.0 // ВНЕШНИЙ ПЕРЕХВАТ',
      main: 'ВЫ ВЗЛОМАНЫ',
      sub: 'WE ARE PERMSEC // ПРИСОЕДИНЯЙСЯ'
    },
    {
      tag: 'ROOT_ACCESS // GRANTED',
      main: 'МЫ — PERMSEC',
      sub: 'ДОСТУП ПОЛУЧЕН // myOS 2.0 BREACHED'
    },
    {
      tag: 'CRITICAL ALERT // 0x9E2A5EC',
      main: 'YOU HAVE BEEN HACKED',
      sub: 'СИСТЕМА СКОМПРОМЕТИРОВАНА // WAKE UP'
    },
    {
      tag: 'PERMSEC_CORE // BROADCAST LIVE',
      main: 'ДОСТУП ПОЛУЧЕН',
      sub: 'JOIN US // МЫ ВИДИМ ВСЁ'
    },
    {
      tag: 'FIREWALL // DESTROYED',
      main: 'СИСТЕМА ВЗЛОМАНА',
      sub: 'СИСТЕМА ПОД КОНТРОЛЕМ PERMSEC'
    },
    {
      tag: 'myOS KERNEL // COMPROMISED',
      main: 'WE ARE PERMSEC',
      sub: 'МЫ УЖЕ ВНУТРИ // WE ARE INSIDE'
    }
  ];

  const SCRAMBLE_CHARS = '█▓▒░#@$%&*01X/\\!?';

  const MODES = [
    { id: 'auto',     label: 'РЕЖИМ: AUTO' },
    { id: 'skull',    label: 'РЕЖИМ: ЧЕРЕП' },
    { id: 'overload', label: 'РЕЖИМ: OVERLOAD' }
  ];

  const SKULL_STYLES = [
    { id: 'mix',   label: '💀 СТИЛЬ: HYPE MIX' },
    { id: 'punk',  label: '💀 СТИЛЬ: PUNK ZINE' },
    { id: 'neon',  label: '💀 СТИЛЬ: NEON CYBER' },
    { id: 'ascii', label: '💀 СТИЛЬ: ASCII VIDEO' },
    { id: 'acid',  label: '💀 СТИЛЬ: ACID POSTER' },
    { id: 'holo',  label: '💀 СТИЛЬ: HOLO SCAN' }
  ];

  // DOM References
  const baitScreen = document.getElementById('bait-screen');
  const baitTrigger = document.getElementById('bait-trigger');
  const baitBtnText = document.getElementById('bait-btn-text');
  const baitBtnArrow = document.getElementById('bait-btn-arrow');
  const baitStatusDot = document.getElementById('bait-status-dot');
  const baitStatusVal = document.getElementById('bait-status-val');
  const baitTz = document.getElementById('bait-tz');
  const baitSessionId = document.getElementById('bait-session-id');

  const glitchCanvas = document.getElementById('glitch-canvas');
  const hijackFlash = document.getElementById('hijack-flash');

  const stage = document.getElementById('permsec-stage');
  const hudLayer = document.getElementById('hud-layer');
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const spectrumCanvas = document.getElementById('spectrum-canvas');
  const spectrumCtx = spectrumCanvas.getContext('2d');

  const terminalOutput = document.getElementById('terminal-output');
  const teleStatus = document.getElementById('tele-status');
  const teleIp = document.getElementById('tele-ip');
  const teleOs = document.getElementById('tele-os');
  const teleScreen = document.getElementById('tele-screen');
  const signalHz = document.getElementById('signal-hz');

  const subTagEl = document.getElementById('sub-tag');
  const mainHeadlineEl = document.getElementById('main-headline');
  const subHeadlineEl = document.getElementById('sub-headline');

  const progBars = [
    { bar: document.getElementById('prog-bar-1'), val: document.getElementById('prog-val-1'), pct: 0, speed: 1.55 },
    { bar: document.getElementById('prog-bar-2'), val: document.getElementById('prog-val-2'), pct: 0, speed: 1.12 },
    { bar: document.getElementById('prog-bar-3'), val: document.getElementById('prog-val-3'), pct: 0, speed: 0.86 }
  ];

  const btnStyle = document.getElementById('btn-style');
  const btnStyleLabel = document.getElementById('btn-style-label');
  const btnAudio = document.getElementById('btn-audio');
  const btnAudioLabel = document.getElementById('btn-audio-label');
  const btnGlitch = document.getElementById('btn-glitch');
  const btnMode = document.getElementById('btn-mode');
  const btnModeLabel = document.getElementById('btn-mode-label');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnReplay = document.getElementById('btn-replay');

  // Core Engines
  const audio = new window.PermSecAudio();
  const meltdown = new window.PermSecGlitchMeltdown(glitchCanvas);
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);

  skull.onStyleChange = function (styleId) {
    bg.setActiveStyle(styleId);
  };

  // Runtime State
  // phase: 'bait' | 'loading' | 'meltdown' | 'introLaugh' | 'active'
  let phase = 'bait';
  let rafId = null;
  let startTime = 0;
  let modeIndex = 0;
  let styleIndex = 0;
  let headlineIndex = 0;

  let loadingTimer = null;
  let baitTearTimer = null;
  let baitHideTimer = null;
  let meltdownEndTimer = null;
  let dropPhaseTimer = null;
  let logTimer = null;
  let headlineTimer = null;
  let titleTimer = null;
  let scrambleTimer = null;
  let logStep = 0;

  const clientInfo = detectClientInfo();

  function detectClientInfo() {
    const ua = navigator.userAgent || '';
    let os = 'UNKNOWN_OS';
    if (/Windows NT 10|Windows NT 11/i.test(ua)) os = 'WIN_10/11';
    else if (/Windows/i.test(ua)) os = 'WINDOWS_NT';
    else if (/Mac OS X/i.test(ua)) os = 'MACOS_X';
    else if (/Android/i.test(ua)) os = 'ANDROID_OS';
    else if (/iPhone|iPad|iOS/i.test(ua)) os = 'IOS_MOBILE';
    else if (/Linux/i.test(ua)) os = 'LINUX_KERNEL';

    let browser = 'WEB_CLIENT';
    if (/Edg\//i.test(ua)) browser = 'EDGE';
    else if (/OPR\//i.test(ua)) browser = 'OPERA';
    else if (/Chrome\//i.test(ua)) browser = 'CHROME';
    else if (/Firefox/i.test(ua)) browser = 'FIREFOX';
    else if (/Safari/i.test(ua)) browser = 'SAFARI';

    let tz = 'UTC+0';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
    } catch (_) {}

    const screenStr = `${window.screen.width}x${window.screen.height}`;
    const maskedIp = `10.${40 + Math.floor(Math.random() * 55)}.${100 + Math.floor(Math.random() * 140)}.██`;

    return { os, browser, tz, screenStr, maskedIp };
  }

  function initBaitScreen() {
    if (baitTz) baitTz.textContent = clientInfo.tz;
    if (baitSessionId) {
      const hex = Math.floor(1000 + Math.random() * 9000);
      const tail = Math.random().toString(16).slice(2, 4).toUpperCase();
      baitSessionId.textContent = `MY-${hex}-${tail}`;
    }
    teleOs.textContent = `${clientInfo.os} / ${clientInfo.browser}`;
    teleScreen.textContent = clientInfo.screenStr;
    teleIp.textContent = clientInfo.maskedIp;
  }

  /* ------------------------------------------------------------------------
     INITIAL BREACH SCRIPT + CONTINUOUS LOG FEED
     ------------------------------------------------------------------------ */
  function getInitialBreachLogs() {
    return [
      { cls: 'log-dim',  text: '> init permsec_inject --target=local_host' },
      { cls: 'log-ok',   text: '[OK] Перехват сессии верификации v3.0...' },
      { cls: 'log-warn', text: `[!] Хост обнаружен: ${clientInfo.os} (${clientInfo.browser})` },
      { cls: 'log-dim',  text: `> Экран: ${clientInfo.screenStr} | Зона: ${clientInfo.tz}` },
      { cls: 'log-ok',   text: '[OK] Обход защиты myOS 2.0... [BYPASSED]' },
      { cls: 'log-warn', text: '[!] Внедрение permsec_skull_payload.bin' },
      { cls: 'log-ok',   text: '[OK] Ключи шифрования извлечены -> 0x7FF4A2' },
      { cls: 'log-warn', text: '[!] Перехват аудио/видеопотока [ACTIVE]' },
      { cls: 'log-crit', text: '[!!] ROOT ACCESS GRANTED // ДОСТУП ПОЛУЧЕН' },
      { cls: 'log-crit', text: '[!!] ВЫ ВЗЛОМАНЫ — WE ARE PERMSEC' }
    ];
  }

  const LOOP_LOGS = [
    { cls: 'log-ok',   text: '[OK] Синхронизация узла PermSec_CORE...' },
    { cls: 'log-warn', text: '[!] Пакет myOS_override отправлен (2048 B)' },
    { cls: 'log-dim',  text: '> chmod 777 /sys/myos/security_core' },
    { cls: 'log-crit', text: '[!!] ВНИМАНИЕ: ПОЛНЫЙ КОНТРОЛЬ ЭКРАНА' },
    { cls: 'log-ok',   text: '[OK] Маскировка трафика через 7 прокси' },
    { cls: 'log-warn', text: '[!] Инъекция сигнала PERMSEC_VOICE_SYNTH' },
    { cls: 'log-dim',  text: '> ping myos-core.local -> PWNED (1ms)' },
    { cls: 'log-ok',   text: '[OK] Дамп буфера завершён: 0x9E2A5EC' },
    { cls: 'log-warn', text: '[!] Попытка блокировки... ОТКЛОНЕНО' },
    { cls: 'log-crit', text: '[!!] ПРИСОЕДИНЯЙСЯ // JOIN PERMSEC' },
    { cls: 'log-dim',  text: '> exec broadcast_loop --style=HYPE_MIX' },
    { cls: 'log-ok',   text: '[OK] myOS telemetry: ОТКЛЮЧЕНА' }
  ];

  function appendLog(entry, playSound = true) {
    const line = document.createElement('div');
    line.className = `log-line ${entry.cls || ''}`;
    line.textContent = entry.text;
    terminalOutput.appendChild(line);

    while (terminalOutput.children.length > 14) {
      terminalOutput.removeChild(terminalOutput.firstChild);
    }

    if (playSound && phase === 'active') {
      audio.playTerminalTick();
    }
  }

  function startTerminalFeed() {
    terminalOutput.innerHTML = '';
    logStep = 0;
    const initial = getInitialBreachLogs();

    const tick = () => {
      if (phase !== 'active') return;

      if (logStep < initial.length) {
        appendLog(initial[logStep], true);
        logStep++;
        logTimer = setTimeout(tick, 165 + Math.random() * 130);
      } else {
        const next = LOOP_LOGS[Math.floor(Math.random() * LOOP_LOGS.length)];
        appendLog(next, Math.random() < 0.65);
        const mode = MODES[modeIndex].id;
        const wait = mode === 'overload'
          ? (360 + Math.random() * 480)
          : (750 + Math.random() * 1050);
        logTimer = setTimeout(tick, wait);
      }
    };

    tick();
  }

  /* ------------------------------------------------------------------------
     KINETIC HEADLINE SCRAMBLE & ROTATION
     ------------------------------------------------------------------------ */
  function setHeadlineWithScramble(item) {
    if (scrambleTimer) {
      clearInterval(scrambleTimer);
      scrambleTimer = null;
    }

    subTagEl.textContent = item.tag;
    subHeadlineEl.textContent = item.sub;

    const target = item.main;
    let frame = 0;
    const totalFrames = 10;

    mainHeadlineEl.classList.add('burst');
    setTimeout(() => mainHeadlineEl.classList.remove('burst'), 150);

    scrambleTimer = setInterval(() => {
      frame++;
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') {
          out += ' ';
        } else if (frame >= totalFrames || i < Math.floor((frame / totalFrames) * target.length)) {
          out += target[i];
        } else {
          out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      mainHeadlineEl.textContent = out;
      mainHeadlineEl.setAttribute('data-text', out);

      if (frame >= totalFrames) {
        clearInterval(scrambleTimer);
        scrambleTimer = null;
        mainHeadlineEl.textContent = target;
        mainHeadlineEl.setAttribute('data-text', target);
      }
    }, 34);
  }

  function cycleHeadline() {
    headlineIndex = (headlineIndex + 1) % HEADLINES.length;
    setHeadlineWithScramble(HEADLINES[headlineIndex]);
  }

  /* ------------------------------------------------------------------------
     LIVE AUDIO EVENT SYNC (AUDIO -> SKULL + SCREEN SHAKE + INVERT)
     ------------------------------------------------------------------------ */
  audio.onAudioEvent = function (ev) {
    if (phase !== 'active') return;

    skull.triggerGlitch(ev.intensity, ev.type);
    bg.pulse(ev.intensity);

    if (ev.type === 'scream') {
      triggerScreenShake(true);
      if (Math.random() < 0.72) cycleHeadline();
      signalHz.textContent = 'OVERLOAD [BITCRUSH]';
    } else if (ev.type === 'laugh') {
      triggerScreenShake(false);
      signalHz.textContent = 'SKULL_LAUGH [ACTIVE]';
    } else if (ev.type === 'talk') {
      signalHz.textContent = 'VOICE_FORMANT [TX]';
    } else {
      signalHz.textContent = 'GLITCH_BURST [RX]';
    }
  };

  function triggerScreenShake(withInvert) {
    stage.classList.remove('shake-hard');
    void stage.offsetWidth;
    stage.classList.add('shake-hard');

    if (withInvert) {
      stage.classList.add('invert-burst');
      setTimeout(() => stage.classList.remove('invert-burst'), 110);
    }
  }

  function fireHijackFlash() {
    hijackFlash.classList.remove('active');
    void hijackFlash.offsetWidth;
    hijackFlash.classList.add('active');
  }

  /* ------------------------------------------------------------------------
     4-STAGE PRANK SEQUENCE:
     1) Brief Fake Loading -> Crimson Error
     2) Extreme 1.88s Glitch Meltdown (GPU Artifacts, Panic Popups, CRT Off!)
     3) Pitch-Black Solo Laughing Skull Intro
     4) Massive Drop -> Full PermSec Broadcast Takeover!
     ------------------------------------------------------------------------ */
  function triggerHijack() {
    if (phase !== 'bait') return;
    phase = 'loading';

    // Synchronously unlock Web Audio & Fullscreen inside click gesture!
    audio.init();
    audio.setMuted(false);
    updateAudioButton();
    requestFullscreenSafe();

    // Stage 0.25: Innocent 260ms fake verification loading so friends drop their guard!
    baitTrigger.classList.add('btn-loading');
    baitBtnText.textContent = 'Проверка устройства...';
    baitBtnArrow.textContent = '⋯';
    baitStatusVal.textContent = 'Проверка...';

    loadingTimer = setTimeout(() => {
      if (phase !== 'loading') return;
      enterGlitchMeltdown();
    }, 260);
  }

  function enterGlitchMeltdown() {
    phase = 'meltdown';

    // Sudden crimson error snap on bait card
    baitTrigger.classList.remove('btn-loading');
    baitTrigger.classList.add('btn-error');
    baitBtnText.textContent = '⚠ ОШИБКА 0x00F4';
    baitBtnArrow.textContent = '✕';
    baitStatusDot.classList.add('bait-dot-err');
    baitStatusVal.textContent = 'СБОЙ ДОСТУПА!';
    document.title = '⚠ CRITICAL ERROR 0x00F4 // myOS';

    // Fire harsh PC-crash buffer-freeze & static audio sequence
    audio.playPreSkullMeltdown();
    fireHijackFlash();

    // Launch Full-Screen Glitch Meltdown Canvas right over the bait screen!
    glitchCanvas.classList.remove('hidden');
    meltdown.start(performance.now());
    rafId = requestAnimationFrame(renderLoop);

    // Tear bait card physically underneath the crashing popups
    baitTearTimer = setTimeout(() => {
      if (phase !== 'meltdown') return;
      baitScreen.classList.add('tearing');
      document.title = '█▓▒░ SIGNAL LOST ░▒▓█';
    }, 110);

    // Hide bait card completely as full-screen video meltdown takes over
    baitHideTimer = setTimeout(() => {
      if (phase !== 'meltdown') return;
      baitScreen.classList.add('hidden');
      baitScreen.classList.remove('tearing');
      document.body.classList.remove('mode-bait');
      document.body.classList.add('mode-permsec');
    }, 560);

    // After CRT monitor snaps off into eerie silence (1.88s) -> UNLEASH LAUGHING SKULL!
    meltdownEndTimer = setTimeout(() => {
      if (phase !== 'meltdown') return;
      enterSoloLaughIntro();
    }, 1880);
  }

  function enterSoloLaughIntro() {
    phase = 'introLaugh';
    startTime = performance.now();

    meltdown.stop();
    glitchCanvas.classList.add('hidden');

    hudLayer.classList.add('hud-hidden');
    hudLayer.classList.remove('hud-slam');
    stage.classList.remove('hidden');

    bg.resize();
    skull.resize();
    bg.setIntroVoid(true);
    skull.startIntroLaugh(0);
    document.title = 'ХА-ХА-ХА... // PERMSEC';

    const laughMs = audio.playIntroSkullLaugh((beatIdx, word, peak) => {
      if (phase !== 'introLaugh') return;
      skull.pulseIntroLaughBeat(beatIdx, word, peak);
      bg.pulse(0.75 + beatIdx * 0.06);
      triggerScreenShake(beatIdx === 2 || beatIdx === 6 || beatIdx === 8);
      document.title = beatIdx % 2 === 0 ? `${word} // PERMSEC` : '█▓▒ ХА-ХА-ХА ▒▓█';
    });

    dropPhaseTimer = setTimeout(() => {
      if (phase !== 'introLaugh') return;
      enterFullTakeover();
    }, laughMs);
  }

  function enterFullTakeover() {
    phase = 'active';
    audio.playTakeoverDrop();
    fireHijackFlash();

    skull.stopIntroLaugh();
    bg.setIntroVoid(false);

    skull.setStyleMode(SKULL_STYLES[styleIndex].id);
    bg.setActiveStyle(skull.getActiveStyle());

    hudLayer.classList.remove('hud-hidden');
    hudLayer.classList.remove('hud-slam');
    void hudLayer.offsetWidth;
    hudLayer.classList.add('hud-slam');

    progBars.forEach((p) => {
      p.pct = 0;
      p.bar.style.width = '0%';
      p.val.textContent = '0%';
    });

    headlineIndex = 0;
    setHeadlineWithScramble(HEADLINES[0]);

    audio.startBroadcast();
    startTerminalFeed();
    startHeadlineTicker();
    startTitleGlitch();

    skull.triggerGlitch(1.3, 'scream');
    bg.pulse(1.25);
    triggerScreenShake(true);
  }

  function resetToBait() {
    phase = 'bait';

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    [loadingTimer, baitTearTimer, baitHideTimer, meltdownEndTimer, dropPhaseTimer, logTimer].forEach((t) => {
      if (t) clearTimeout(t);
    });
    if (headlineTimer) clearInterval(headlineTimer);
    if (titleTimer) clearInterval(titleTimer);
    if (scrambleTimer) clearInterval(scrambleTimer);

    audio.stopBroadcast();
    meltdown.stop();
    glitchCanvas.classList.add('hidden');
    skull.stopIntroLaugh();
    bg.setIntroVoid(false);

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    // Restore pristine bait button & verification card state
    baitTrigger.classList.remove('btn-loading', 'btn-error');
    baitBtnText.textContent = 'Подтвердить и продолжить';
    baitBtnArrow.textContent = '→';
    baitStatusDot.classList.remove('bait-dot-err');
    baitStatusVal.textContent = 'Ожидание';

    stage.classList.add('hidden');
    stage.classList.remove('shake-hard', 'invert-burst');
    hudLayer.classList.remove('hud-hidden', 'hud-slam');
    hijackFlash.classList.remove('active');
    baitScreen.classList.remove('hidden', 'tearing');

    document.body.classList.remove('mode-permsec');
    document.body.classList.add('mode-bait');
    document.title = 'Система верификации v 3.0';
  }

  function startHeadlineTicker() {
    if (headlineTimer) clearInterval(headlineTimer);
    headlineTimer = setInterval(() => {
      if (phase !== 'active') return;
      cycleHeadline();
    }, 3800);
  }

  function startTitleGlitch() {
    if (titleTimer) clearInterval(titleTimer);
    const titles = [
      '⚠ ВЫ ВЗЛОМАНЫ // PERMSEC ⚠',
      '█▓▒░ WE ARE PERMSEC ░▒▓█',
      '[!] myOS 2.0 BREACHED [!]',
      '>>> ДОСТУП ПОЛУЧЕН <<<'
    ];
    let idx = 0;
    document.title = titles[0];
    titleTimer = setInterval(() => {
      if (phase !== 'active') return;
      idx = (idx + 1) % titles.length;
      document.title = titles[idx];
    }, 1100);
  }

  /* ------------------------------------------------------------------------
     MAIN ANIMATION LOOP (Meltdown -> Intro Laugh -> Full Takeover)
     ------------------------------------------------------------------------ */
  function renderLoop(nowMs) {
    if (phase === 'bait' || phase === 'loading') return;

    if (phase === 'meltdown') {
      meltdown.render(nowMs);
      rafId = requestAnimationFrame(renderLoop);
      return;
    }

    const timeSec = (nowMs - startTime) * 0.001;
    const jawLevel = audio.getJawLevel();
    const audioEnergy = audio.getEnergy();

    bg.render(timeSec, audioEnergy);
    skull.render(timeSec, jawLevel, audioEnergy);

    if (phase === 'active') {
      updateTelemetryBars(timeSec);
      renderSpectrum(jawLevel);
    }

    rafId = requestAnimationFrame(renderLoop);
  }

  function updateTelemetryBars(timeSec) {
    for (let i = 0; i < progBars.length; i++) {
      const p = progBars[i];
      if (p.pct < 100) {
        p.pct = Math.min(100, p.pct + p.speed * (0.45 + Math.random() * 0.95));
        const shown = Math.floor(p.pct);
        p.bar.style.width = `${shown}%`;
        p.val.textContent = shown >= 100 ? '100% [OK]' : `${shown}%`;
      } else if (Math.random() < 0.004 && timeSec > 8) {
        p.pct = 18;
      }
    }

    if (Math.random() < 0.04) {
      teleStatus.textContent = Math.random() > 0.5 ? 'ВЗЛОМАН // PWNED' : 'ROOT // OVERRIDE';
    }
  }

  function renderSpectrum(jawLevel) {
    const W = spectrumCanvas.width;
    const H = spectrumCanvas.height;
    spectrumCtx.fillStyle = '#020204';
    spectrumCtx.fillRect(0, 0, W, H);

    const freq = audio.getFrequencyData();
    const bars = 32;
    const step = W / bars;

    for (let i = 0; i < bars; i++) {
      let norm = 0;
      if (freq && !audio.isMuted) {
        norm = freq[i * 2] / 255;
      } else {
        const wave = Math.abs(Math.sin(performance.now() * 0.012 + i * 0.45));
        norm = Math.min(1, 0.08 + wave * (0.18 + jawLevel * 0.85));
      }

      const bh = Math.max(3, Math.floor(norm * (H - 6)));
      const x = Math.floor(i * step) + 1;
      const y = H - bh;

      if (norm > 0.72) spectrumCtx.fillStyle = '#ff005c';
      else if (norm > 0.42) spectrumCtx.fillStyle = '#d4ff00';
      else spectrumCtx.fillStyle = '#00f0ff';

      spectrumCtx.fillRect(x, y, Math.max(2, Math.floor(step - 2)), bh);
    }
  }

  /* ------------------------------------------------------------------------
     CONTROLS, STYLE SWITCHER, FULLSCREEN & INTERACTIONS
     ------------------------------------------------------------------------ */
  function updateAudioButton() {
    if (audio.isMuted) {
      btnAudioLabel.textContent = 'ЗВУК: ВЫКЛ';
      btnAudio.classList.remove('ctrl-btn-active');
      btnAudio.classList.add('ctrl-btn-muted');
    } else {
      btnAudioLabel.textContent = 'ЗВУК: ВКЛ';
      btnAudio.classList.remove('ctrl-btn-muted');
      btnAudio.classList.add('ctrl-btn-active');
    }
  }

  function requestFullscreenSafe() {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } else {
      requestFullscreenSafe();
    }
  }

  function triggerManualGlitch() {
    if (phase !== 'active') return;
    audio.playGlitchHit(true);
    skull.triggerGlitch(1.3, 'scream');
    bg.pulse(1.25);
    triggerScreenShake(true);
    cycleHeadline();
    appendLog({ cls: 'log-crit', text: '[!!] MANUAL OVERRIDE // PERMSEC_SURGE' }, false);
  }

  function cycleStyle() {
    styleIndex = (styleIndex + 1) % SKULL_STYLES.length;
    const st = SKULL_STYLES[styleIndex];
    btnStyleLabel.textContent = st.label;
    skull.setStyleMode(st.id);
    bg.setActiveStyle(skull.getActiveStyle());

    if (phase === 'active') {
      audio.playGlitchHit(false);
      triggerScreenShake(false);
      appendLog({ cls: 'log-warn', text: `[!] СТИЛЬ ЧЕРЕПА -> ${st.label.replace('💀 СТИЛЬ: ', '')}` }, false);
    }
  }

  function cycleMode() {
    modeIndex = (modeIndex + 1) % MODES.length;
    const mode = MODES[modeIndex];
    btnModeLabel.textContent = mode.label;
    audio.setMode(mode.id);
    bg.setMode(mode.id);
    skull.setMode(mode.id);

    if (phase === 'active') {
      audio.playGlitchHit(mode.id === 'overload');
      appendLog({ cls: 'log-warn', text: `[!] РЕЖИМ ПЕРЕКЛЮЧЁН -> ${mode.id.toUpperCase()}` }, false);
    }
  }

  // Event Listeners
  baitTrigger.addEventListener('click', triggerHijack);

  btnStyle.addEventListener('click', (e) => {
    e.stopPropagation();
    cycleStyle();
  });

  btnAudio.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.toggleMute();
    updateAudioButton();
  });

  btnGlitch.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerManualGlitch();
  });

  btnMode.addEventListener('click', (e) => {
    e.stopPropagation();
    cycleMode();
  });

  btnFullscreen.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });

  btnReplay.addEventListener('click', (e) => {
    e.stopPropagation();
    resetToBait();
  });

  stage.addEventListener('click', (e) => {
    if (phase !== 'active') return;
    if (e.target.closest('.control-bar') || e.target.closest('.hud-panel')) return;
    triggerManualGlitch();
  });

  window.addEventListener('keydown', (e) => {
    if (phase === 'bait' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      triggerHijack();
      return;
    }

    if (phase === 'bait') return;

    if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
      resetToBait();
      return;
    }

    if (phase !== 'active') return;

    if (e.code === 'Space') {
      e.preventDefault();
      triggerManualGlitch();
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') {
      cycleStyle();
    } else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
      audio.toggleMute();
      updateAudioButton();
    } else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
      toggleFullscreen();
    }
  });

  window.addEventListener('resize', () => {
    meltdown.resize();
    bg.resize();
    skull.resize();
  });

  // Boot Stage 0
  initBaitScreen();
})();
