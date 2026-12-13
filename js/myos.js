/* ==========================================================================
   myOS 2.0 INTERACTIVE WEB DESKTOP + PERMSEC INFECTION QUEST
   Draggable OS windows (Secret Folder, Notepad, Live Chat, Terminal) ->
   Launching the infected .exe corrupts the entire OS into PermSec Meltdown,
   Solo Laughing Skull & Full 5-Style Broadcast Takeover!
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

  // Desktop DOM
  const desktopEl = document.getElementById('myos-desktop');
  const clockEl = document.getElementById('os-clock');
  const chatBadge = document.getElementById('chat-badge');
  const chatMessages = document.getElementById('chat-messages');
  const chatTyping = document.getElementById('chat-typing');
  const notesBody = document.getElementById('notes-body');
  const osTermOut = document.getElementById('os-term-out');
  const osTermInput = document.getElementById('os-term-input');

  const installerModal = document.getElementById('os-installer');
  const installerTitle = document.getElementById('installer-title');
  const installerMsg = document.getElementById('installer-msg');
  const installerFill = document.getElementById('installer-fill');
  const installerPct = document.getElementById('installer-pct');

  // Takeover DOM
  const glitchCanvas = document.getElementById('glitch-canvas');
  const hijackFlash = document.getElementById('hijack-flash');
  const stage = document.getElementById('permsec-stage');
  const hudLayer = document.getElementById('hud-layer');
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const mainHeadlineEl = document.getElementById('main-headline');
  const subHeadlineEl = document.getElementById('sub-headline');
  const btnStyle = document.getElementById('btn-style');
  const btnStyleLabel = document.getElementById('btn-style-label');
  const btnAudio = document.getElementById('btn-audio');
  const btnAudioLabel = document.getElementById('btn-audio-label');
  const btnGlitch = document.getElementById('btn-glitch');
  const btnReboot = document.getElementById('btn-reboot');

  // PermSec Engines
  const audio = new window.PermSecAudio();
  const meltdown = new window.PermSecGlitchMeltdown(glitchCanvas);
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  // State
  let zTop = 30;
  let phase = 'desktop'; // 'desktop' | 'infecting' | 'meltdown' | 'introLaugh' | 'active'
  let chatScriptTriggered = false;
  let styleIndex = 0;
  let rafId = null;
  let startTime = 0;
  let timers = [];

  function trackTimer(id) {
    timers.push(id);
    return id;
  }

  function clearAllTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  /* ------------------------------------------------------------------------
     OS CLOCK & DRAGGABLE WINDOW MANAGER
     ------------------------------------------------------------------------ */
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    clockEl.textContent = `${hh}:${mm}  ${dd}.${mo}.${now.getFullYear()}`;
  }
  updateClock();
  setInterval(updateClock, 15000);

  function openWindow(winId) {
    if (phase !== 'desktop') return;
    const win = document.getElementById(winId);
    if (!win) return;
    win.classList.remove('hidden');
    bringToFront(win);

    if (winId === 'win-chat' && !chatScriptTriggered) {
      chatScriptTriggered = true;
      chatBadge.classList.add('hidden');
      runCreepyChatEvent();
    }
    if (winId === 'win-terminal' && osTermInput) {
      setTimeout(() => osTermInput.focus(), 60);
    }
  }

  function bringToFront(win) {
    zTop++;
    win.style.zIndex = String(zTop);
  }

  // Wire draggable titlebars & close buttons
  document.querySelectorAll('.os-window').forEach((win) => {
    win.addEventListener('pointerdown', () => bringToFront(win));
    const closeBtn = win.querySelector('.win-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        win.classList.add('hidden');
      });
    }

    const bar = win.querySelector('.win-titlebar');
    if (!bar) return;
    let dragging = false;
    let offX = 0;
    let offY = 0;

    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = win.getBoundingClientRect();
      offX = e.clientX - rect.left;
      offY = e.clientY - rect.top;
      bar.setPointerCapture(e.pointerId);
    });

    bar.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = Math.max(20, window.innerWidth - 120);
      const maxY = Math.max(20, window.innerHeight - 90);
      const nx = Math.max(-40, Math.min(maxX, e.clientX - offX));
      const ny = Math.max(8, Math.min(maxY, e.clientY - offY));
      win.style.left = `${nx}px`;
      win.style.top = `${ny}px`;
      win.style.transform = 'none';
    });

    bar.addEventListener('pointerup', () => { dragging = false; });
    bar.addEventListener('pointercancel', () => { dragging = false; });
  });

  // Desktop Icons
  document.querySelectorAll('.desktop-icon').forEach((icon) => {
    icon.addEventListener('click', () => {
      const target = icon.dataset.open;
      if (target === 'INFECT') {
        startInfection('ОБНОВЛЕНИЕ_myOS.exe');
      } else if (target) {
        openWindow(target);
      }
    });
  });

  // Start menu quick buttons
  document.getElementById('os-start-btn').addEventListener('click', () => {
    openWindow('win-folder');
  });

  /* ------------------------------------------------------------------------
     SECRET FOLDER FILES
     ------------------------------------------------------------------------ */
  document.getElementById('file-passwords').addEventListener('click', () => {
    notesBody.textContent =
      '=== пароли_резерв.txt ===\n\n' +
      'myOS Admin: admin / 123456 (СРОЧНО СМЕНИТЬ!)\n' +
      'Wi-Fi дома: super_secret_2026\n' +
      'Зашифрованный архив: ключ находится внутри КЛЮЧ_ДОСТУПА.exe\n\n' +
      '[ПРЕДУПРЕЖДЕНИЕ]: система обнаружила изменение файла КЛЮЧ_ДОСТУПА.exe в 03:14.';
    openWindow('win-notes');
  });

  document.getElementById('file-archive').addEventListener('click', () => {
    appendOsTerm('[!] секрет_архив.zip заблокирован. Требуется запуск КЛЮЧ_ДОСТУПА.exe');
    openWindow('win-terminal');
  });

  document.getElementById('file-infected').addEventListener('click', () => {
    startInfection('КЛЮЧ_ДОСТУПА.exe');
  });

  /* ------------------------------------------------------------------------
     CREEPY LIVE MESSENGER
     ------------------------------------------------------------------------ */
  function appendChatMsg(author, text, isMe) {
    const div = document.createElement('div');
    div.className = `chat-bubble ${isMe ? 'chat-me' : 'chat-them'}`;
    div.innerHTML = `<span class="chat-author">${author}</span><p>${text}</p>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function runCreepyChatEvent() {
    trackTimer(setTimeout(() => {
      if (phase !== 'desktop') return;
      chatTyping.classList.remove('hidden');
      trackTimer(setTimeout(() => {
        if (phase !== 'desktop') return;
        chatTyping.classList.add('hidden');
        appendChatMsg('Неизвестный', 'Кстати, не закрывай это окно. Я вижу, что ты уже открыл myOS 2.0 👁', false);
      }, 1700));
    }, 1100));
  }

  document.querySelectorAll('.chat-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (phase !== 'desktop') return;
      const text = btn.textContent;
      appendChatMsg('Вы', text, true);
      btn.disabled = true;

      chatTyping.classList.remove('hidden');
      trackTimer(setTimeout(() => {
        if (phase !== 'desktop') return;
        chatTyping.classList.add('hidden');
        if (btn.dataset.reply === 'who') {
          appendChatMsg('Неизвестный', 'Мы — PERMSEC. Просто запусти КЛЮЧ_ДОСТУПА.exe в папке «НЕ_ОТКРЫВАТЬ» 😈', false);
        } else {
          appendChatMsg('Неизвестный', 'Поздно отказываться... Запускаю удалённо через 2 секунды.', false);
          trackTimer(setTimeout(() => {
            if (phase === 'desktop') startInfection('REMOTE_PERMSEC.exe');
          }, 1800));
        }
      }, 950));
    });
  });

  /* ------------------------------------------------------------------------
     INTERACTIVE myOS TERMINAL
     ------------------------------------------------------------------------ */
  function appendOsTerm(text, cls = '') {
    const line = document.createElement('div');
    line.className = `ost-line ${cls}`;
    line.textContent = text;
    osTermOut.appendChild(line);
    osTermOut.scrollTop = osTermOut.scrollHeight;
  }

  osTermInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || phase !== 'desktop') return;
    const raw = osTermInput.value.trim();
    osTermInput.value = '';
    if (!raw) return;

    appendOsTerm(`user@myOS:~$ ${raw}`, 'ost-cmd');
    const cmd = raw.toLowerCase();

    if (cmd === 'help') {
      appendOsTerm('Команды: help, ls, whoami, scan, run, clear');
    } else if (cmd === 'ls') {
      appendOsTerm('НЕ_ОТКРЫВАТЬ/  Заметки.txt  КЛЮЧ_ДОСТУПА.exe  ОБНОВЛЕНИЕ_myOS.exe');
    } else if (cmd === 'whoami') {
      appendOsTerm('guest_user (уровень доступа: ОГРАНИЧЕН // обнаружена чужая сессия root!)');
    } else if (cmd === 'scan') {
      appendOsTerm('[!] ВНИМАНИЕ: Обнаружен модуль PermSec в КЛЮЧ_ДОСТУПА.exe!', 'ost-err');
      appendOsTerm('Введите "run" для принудительного запуска или откройте папку.');
    } else if (cmd === 'clear') {
      osTermOut.innerHTML = '';
    } else if (cmd.startsWith('run') || cmd.includes('.exe') || cmd === 'hack') {
      appendOsTerm('[!!] ВЫПОЛНЕНИЕ КЛЮЧ_ДОСТУПА.exe...', 'ost-err');
      startInfection('КЛЮЧ_ДОСТУПА.exe');
    } else {
      appendOsTerm(`Неизвестная команда: ${raw}. Введите "help".`);
    }
  });

  /* ------------------------------------------------------------------------
     INFECTION TRIGGER -> CORRUPT OS -> MELTDOWN -> SOLO LAUGH -> TAKEOVER!
     ------------------------------------------------------------------------ */
  function startInfection(filename) {
    if (phase !== 'desktop') return;
    phase = 'infecting';

    audio.init();
    audio.setMuted(false);
    updateAudioBtn();

    installerTitle.textContent = `Запуск: ${filename}`;
    installerMsg.textContent = 'Проверка цифровой подписи myOS 2.0...';
    installerFill.style.width = '12%';
    installerFill.classList.remove('fill-danger');
    installerPct.textContent = '12%';
    installerModal.classList.remove('hidden');

    const steps = [
      { ms: 260, pct: 46, msg: 'Распаковка системных модулей...' },
      { ms: 540, pct: 84, msg: 'Запрос прав администратора ядра...' },
      { ms: 820, pct: 97, msg: '⛔ ОШИБКА ПОДПИСИ // НЕИЗВЕСТНЫЙ ПРОЦЕСС PERMSEC!' }
    ];

    steps.forEach((st, idx) => {
      trackTimer(setTimeout(() => {
        if (phase !== 'infecting') return;
        installerFill.style.width = `${st.pct}%`;
        installerPct.textContent = `${st.pct}%`;
        installerMsg.textContent = st.msg;
        if (idx === steps.length - 1) {
          installerFill.classList.add('fill-danger');
          desktopEl.classList.add('desktop-corrupt');
          document.querySelectorAll('.icon-label').forEach((el) => { el.textContent = 'PERMSEC.EXE'; });
          audio.playGlitchHit(false);
        }
      }, st.ms));
    });

    // Launch Full-Screen Pre-Skull Meltdown!
    trackTimer(setTimeout(() => {
      if (phase !== 'infecting') return;
      enterMeltdown();
    }, 1220));
  }

  function fireFlash() {
    hijackFlash.classList.remove('active');
    void hijackFlash.offsetWidth;
    hijackFlash.classList.add('active');
  }

  function shake(inv) {
    stage.classList.remove('shake-hard');
    void stage.offsetWidth;
    stage.classList.add('shake-hard');
    if (inv) {
      stage.classList.add('invert-burst');
      setTimeout(() => stage.classList.remove('invert-burst'), 110);
    }
  }

  function enterMeltdown() {
    phase = 'meltdown';
    audio.playPreSkullMeltdown();
    fireFlash();

    glitchCanvas.classList.remove('hidden');
    meltdown.start(performance.now());
    rafId = requestAnimationFrame(renderLoop);

    trackTimer(setTimeout(() => {
      if (phase !== 'meltdown') return;
      desktopEl.classList.add('hidden');
      installerModal.classList.add('hidden');
    }, 520));

    trackTimer(setTimeout(() => {
      if (phase !== 'meltdown') return;
      enterSoloLaugh();
    }, 1880));
  }

  function enterSoloLaugh() {
    phase = 'introLaugh';
    startTime = performance.now();

    meltdown.stop();
    glitchCanvas.classList.add('hidden');

    hudLayer.classList.add('hud-hidden');
    stage.classList.remove('hidden');
    bg.resize();
    skull.resize();
    bg.setIntroVoid(true);
    skull.startIntroLaugh(0);

    const laughMs = audio.playIntroSkullLaugh((beatIdx, word, peak) => {
      if (phase !== 'introLaugh') return;
      skull.pulseIntroLaughBeat(beatIdx, word, peak);
      bg.pulse(0.75 + beatIdx * 0.06);
      shake(beatIdx === 2 || beatIdx === 6 || beatIdx === 8);
    });

    trackTimer(setTimeout(() => {
      if (phase !== 'introLaugh') return;
      enterTakeover();
    }, laughMs));
  }

  function enterTakeover() {
    phase = 'active';
    audio.playTakeoverDrop();
    fireFlash();

    skull.stopIntroLaugh();
    bg.setIntroVoid(false);
    skull.setStyleMode(SKULL_STYLES[styleIndex].id);
    bg.setActiveStyle(skull.getActiveStyle());

    hudLayer.classList.remove('hud-hidden');
    hudLayer.classList.add('hud-slam');

    mainHeadlineEl.textContent = 'myOS 2.0 ВЗЛОМАНА';
    mainHeadlineEl.setAttribute('data-text', 'myOS 2.0 ВЗЛОМАНА');
    subHeadlineEl.textContent = 'МЫ ПРЕДУПРЕЖДАЛИ — НЕ ОТКРЫВАЙ ФАЙЛ // WE ARE PERMSEC';

    audio.onAudioEvent = (ev) => {
      if (phase !== 'active') return;
      skull.triggerGlitch(ev.intensity, ev.type);
      bg.pulse(ev.intensity);
      if (ev.type === 'scream') shake(true);
    };
    audio.startBroadcast();

    skull.triggerGlitch(1.3, 'scream');
    bg.pulse(1.25);
    shake(true);
  }

  function rebootMyOs() {
    clearAllTimers();
    phase = 'desktop';
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    audio.stopBroadcast();
    meltdown.stop();
    skull.stopIntroLaugh();
    bg.setIntroVoid(false);

    glitchCanvas.classList.add('hidden');
    stage.classList.add('hidden');
    hudLayer.classList.remove('hud-hidden', 'hud-slam');
    installerModal.classList.add('hidden');

    desktopEl.classList.remove('hidden', 'desktop-corrupt');
    const origNames = ['НЕ_ОТКРЫВАТЬ', 'Заметки.txt', 'Мессенджер', 'Терминал myOS', 'ОБНОВЛЕНИЕ_myOS.exe'];
    document.querySelectorAll('.icon-label').forEach((el, idx) => {
      if (origNames[idx]) el.textContent = origNames[idx];
    });
    document.querySelectorAll('.chat-quick-btn').forEach((b) => { b.disabled = false; });
  }

  function renderLoop(nowMs) {
    if (phase === 'desktop' || phase === 'infecting') return;
    if (phase === 'meltdown') {
      meltdown.render(nowMs);
      rafId = requestAnimationFrame(renderLoop);
      return;
    }

    const t = (nowMs - startTime) * 0.001;
    const jaw = audio.getJawLevel();
    const energy = audio.getEnergy();
    bg.render(t, energy);
    skull.render(t, jaw, energy);
    rafId = requestAnimationFrame(renderLoop);
  }

  function updateAudioBtn() {
    btnAudioLabel.textContent = audio.isMuted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
    btnAudio.classList.toggle('ctrl-btn-active', !audio.isMuted);
    btnAudio.classList.toggle('ctrl-btn-muted', audio.isMuted);
  }

  btnStyle.addEventListener('click', (e) => {
    e.stopPropagation();
    styleIndex = (styleIndex + 1) % SKULL_STYLES.length;
    btnStyleLabel.textContent = SKULL_STYLES[styleIndex].label;
    skull.setStyleMode(SKULL_STYLES[styleIndex].id);
    bg.setActiveStyle(skull.getActiveStyle());
  });

  btnAudio.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.toggleMute();
    updateAudioBtn();
  });

  btnGlitch.addEventListener('click', (e) => {
    e.stopPropagation();
    if (phase !== 'active') return;
    audio.playGlitchHit(true);
    skull.triggerGlitch(1.3, 'scream');
    bg.pulse(1.25);
    shake(true);
  });

  btnReboot.addEventListener('click', (e) => {
    e.stopPropagation();
    rebootMyOs();
  });

  window.addEventListener('resize', () => {
    meltdown.resize();
    bg.resize();
    skull.resize();
  });

  // Open Notes slightly offset on start to immediately invite exploration!
  openWindow('win-notes');
})();
