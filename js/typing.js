/* ==========================================================================
   PERMSEC TYPING HACK — Speed Touch-Typing Trainer (RU / EN / CODE)
   Live WPM, CPM, Accuracy %, Combo Streak & Reactive 5-Style PermSec Skull
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'permsec_typing_best_wpm_v1';

  const WORDS = {
    ru: [
      'система', 'доступ', 'протокол', 'сервер', 'терминал', 'шифрование', 'перехват',
      'клавиатура', 'пароль', 'матрица', 'сигнал', 'алгоритм', 'пакет', 'контроль',
      'экран', 'запуск', 'защита', 'взлом', 'ядро', 'архив', 'поток', 'команда',
      'скорость', 'программа', 'канал', 'монитор', 'прокси', 'трафик', 'импульс',
      'интерфейс', 'память', 'буфер', 'модуль', 'сессия', 'связь', 'сканер',
      'узел', 'код', 'ключ', 'сеть', 'файл', 'режим', 'глитч', 'вирус', 'данные'
    ],
    en: [
      'bypass', 'kernel', 'firewall', 'override', 'protocol', 'cipher', 'matrix',
      'payload', 'terminal', 'socket', 'decrypt', 'network', 'exploit', 'access',
      'signal', 'inject', 'daemon', 'packet', 'vector', 'glitch', 'system', 'module',
      'crypto', 'buffer', 'server', 'uplink', 'shadow', 'binary', 'screen', 'stealth',
      'target', 'root', 'shell', 'proxy', 'token', 'stream', 'pulse', 'breach', 'node'
    ],
    code: [
      'chmod 777', 'ssh root', 'git push', 'return 0;', 'const key', 'await net',
      'if (ok)', 'while (1)', '0xFF04A', 'ping myos', 'npm run', 'curl -s',
      'port:8080', 'let x = 0', 'true', 'null', 'break;', 'export {}',
      'sync()', 'hash(id)', 'fetch()', 'json()', 'err != 0', 'sudo su'
    ]
  };

  // DOM
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const wordDisplay = document.getElementById('th-word');
  const queueEl = document.getElementById('th-queue');
  const hiddenInput = document.getElementById('th-input');
  const timerEl = document.getElementById('th-timer');
  const wpmEl = document.getElementById('th-wpm');
  const accEl = document.getElementById('th-acc');
  const comboEl = document.getElementById('th-combo');
  const bestEl = document.getElementById('th-best');
  const statusEl = document.getElementById('th-status');
  const resultBox = document.getElementById('th-result');
  const resultSummary = document.getElementById('th-result-summary');
  const btnRestart = document.getElementById('th-btn-restart');
  const btnMute = document.getElementById('th-btn-mute');

  const audio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let lang = 'ru';
  let durationSec = 60;
  let started = false;
  let finished = false;
  let timeLeft = durationSec;
  let timerId = null;

  let queue = [];
  let currentWord = '';
  let typed = '';
  let correctChars = 0;
  let totalChars = 0;
  let wordsCleared = 0;
  let combo = 0;
  let maxCombo = 0;
  let bestWpm = Number(localStorage.getItem(STORAGE_KEY) || 0);
  let startClockMs = 0;
  let energyBoost = 0;
  let jawBoost = 0;

  function pickWord() {
    const list = WORDS[lang];
    let w = list[Math.floor(Math.random() * list.length)];
    if (w === currentWord) w = list[(list.indexOf(w) + 1) % list.length];
    return w;
  }

  function refillQueue() {
    while (queue.length < 6) queue.push(pickWord());
  }

  function renderWord() {
    let html = '';
    for (let i = 0; i < currentWord.length; i++) {
      const ch = currentWord[i] === ' ' ? '&nbsp;' : currentWord[i];
      if (i < typed.length) {
        html += `<span class="ch-ok">${ch}</span>`;
      } else if (i === typed.length) {
        html += `<span class="ch-cur">${ch}</span>`;
      } else {
        html += `<span class="ch-rem">${ch}</span>`;
      }
    }
    wordDisplay.innerHTML = html;
    queueEl.innerHTML = queue.slice(0, 4).map((w) => `<span class="q-word">${w}</span>`).join('');
  }

  function updateStats() {
    const elapsedMin = started ? Math.max(0.03, (performance.now() - startClockMs) / 60000) : 1;
    const wpm = started ? Math.round((correctChars / 5) / elapsedMin) : 0;
    const acc = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    timerEl.textContent = `${Math.ceil(timeLeft)}с`;
    wpmEl.textContent = String(wpm);
    accEl.textContent = `${acc}%`;
    comboEl.textContent = `x${combo}`;
    bestEl.textContent = `${bestWpm} WPM`;
    return { wpm, acc };
  }

  function resetSession() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    started = false;
    finished = false;
    timeLeft = durationSec;
    queue = [];
    typed = '';
    correctChars = 0;
    totalChars = 0;
    wordsCleared = 0;
    combo = 0;
    maxCombo = 0;
    currentWord = pickWord();
    refillQueue();
    resultBox.classList.add('hidden');
    statusEl.textContent = 'НАЧНИ ПЕЧАТАТЬ ДЛЯ СТАРТА ВЗЛОМА';
    hiddenInput.value = '';
    renderWord();
    updateStats();
    hiddenInput.focus();
  }

  function beginTimer() {
    audio.init();
    started = true;
    startClockMs = performance.now();
    statusEl.textContent = 'ИДЁТ ВЗЛОМ ФАЕРВОЛА myOS 2.0...';
    let last = performance.now();

    timerId = setInterval(() => {
      const now = performance.now();
      timeLeft = Math.max(0, timeLeft - (now - last) / 1000);
      last = now;
      updateStats();
      if (timeLeft <= 0) finishSession();
    }, 100);
  }

  function finishSession() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    finished = true;
    const { wpm, acc } = updateStats();
    const cpm = Math.round(correctChars / (durationSec / 60));
    let isRecord = false;
    if (wpm > bestWpm) {
      bestWpm = wpm;
      isRecord = true;
      try { localStorage.setItem(STORAGE_KEY, String(bestWpm)); } catch (_) {}
      bestEl.textContent = `${bestWpm} WPM`;
    }
    audio.playVictoryFanfare();
    skull.triggerGlitch(1.2, 'laugh');
    statusEl.textContent = isRecord ? '★ НОВЫЙ РЕКОРД СКОРОСТИ!' : 'СЕССИЯ ЗАВЕРШЕНА';
    resultSummary.innerHTML =
      `Скорость: <strong>${wpm} WPM</strong> (${cpm} зн/мин) • Точность: <strong>${acc}%</strong> • Слов взломано: <strong>${wordsCleared}</strong> • Макс. комбо: <strong>x${maxCombo}</strong>` +
      (isRecord ? '<br><span style="color:#d4ff00">★ ПОБИТ ЛИЧНЫЙ РЕКОРД!</span>' : '');
    resultBox.classList.remove('hidden');
  }

  function handleChar(ch) {
    if (finished) return;
    if (!started) beginTimer();

    totalChars++;
    const expected = currentWord[typed.length];
    if (ch.toLowerCase() === expected.toLowerCase()) {
      typed += expected;
      correctChars++;
      energyBoost = Math.min(1, energyBoost + 0.14);
      jawBoost = Math.min(1, jawBoost + 0.3);
      audio.playTerminalTick();

      if (typed.length === currentWord.length) {
        wordsCleared++;
        combo++;
        maxCombo = Math.max(maxCombo, combo);
        audio.playDefuseHit(combo);
        skull.triggerGlitch(0.65, combo % 5 === 0 ? 'scream' : 'talk');
        bg.pulse(0.7);
        currentWord = queue.shift();
        refillQueue();
        typed = '';
      }
      renderWord();
    } else {
      combo = 0;
      wordDisplay.classList.remove('word-err');
      void wordDisplay.offsetWidth;
      wordDisplay.classList.add('word-err');
      audio.playPopupClose();
    }
    updateStats();
  }

  // Capture both physical keyboard and mobile virtual keyboard via hidden input
  hiddenInput.addEventListener('input', () => {
    const val = hiddenInput.value;
    hiddenInput.value = '';
    for (const ch of val) handleChar(ch);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('button') && !e.target.closest('a')) hiddenInput.focus();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); resetSession(); return; }
    if (document.activeElement !== hiddenInput && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      hiddenInput.focus();
    }
  });

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lang]').forEach((b) => b.classList.remove('ctrl-btn-active'));
      btn.classList.add('ctrl-btn-active');
      lang = btn.dataset.lang;
      resetSession();
    });
  });

  document.querySelectorAll('[data-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-dur]').forEach((b) => b.classList.remove('ctrl-btn-active'));
      btn.classList.add('ctrl-btn-active');
      durationSec = Number(btn.dataset.dur);
      resetSession();
    });
  });

  btnRestart.addEventListener('click', resetSession);
  btnMute.addEventListener('click', () => {
    audio.init();
    const m = audio.toggleMute();
    btnMute.textContent = m ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
  });

  window.addEventListener('resize', () => { bg.resize(); skull.resize(); });

  const t0 = performance.now();
  function loop(now) {
    const t = (now - t0) * 0.001;
    energyBoost *= 0.92;
    jawBoost *= 0.85;
    bg.render(t, energyBoost);
    skull.render(t, Math.min(1, jawBoost), energyBoost);
    requestAnimationFrame(loop);
  }

  resetSession();
  requestAnimationFrame(loop);
})();
