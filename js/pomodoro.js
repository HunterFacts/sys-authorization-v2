/* ==========================================================================
   PERMSEC POMODORO — "ДЕДЛАЙН ИЛИ ВЗЛОМ"
   Calm Holographic Focus Timer + Anti-Procrastination Tab-Switch Alarm!
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'permsec_pomodoro_sessions_v1';

  // DOM
  const stage = document.getElementById('permsec-stage');
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const phaseTag = document.getElementById('pm-phase');
  const clockEl = document.getElementById('pm-clock');
  const progFill = document.getElementById('pm-prog-fill');
  const taskInput = document.getElementById('pm-task');
  const sessionsEl = document.getElementById('pm-sessions');
  const btnStart = document.getElementById('pm-start');
  const btnReset = document.getElementById('pm-reset');
  const btnSwitch = document.getElementById('pm-switch');
  const btnGuard = document.getElementById('pm-guard');
  const btnTestAlarm = document.getElementById('pm-test-alarm');

  const alarmModal = document.getElementById('pm-alarm');
  const alarmTitle = document.getElementById('pm-alarm-title');
  const alarmText = document.getElementById('pm-alarm-text');
  const btnAck = document.getElementById('pm-ack');

  const audio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let workMin = 25;
  let breakMin = 5;
  let isWorkPhase = true;
  let totalSec = workMin * 60;
  let remainSec = totalSec;
  let running = false;
  let guardOn = true;
  let alarmActive = false;
  let awayStartMs = 0;
  let timerId = null;
  let alarmLoopId = null;
  let sessionsDone = Number(localStorage.getItem(STORAGE_KEY) || 0);

  // Calm holographic watch state while focusing
  skull.setStyleMode('holo');
  bg.setActiveStyle('holo');

  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateUI() {
    const str = formatMMSS(remainSec);
    clockEl.textContent = str;
    sessionsEl.textContent = String(sessionsDone);
    const pct = totalSec > 0 ? ((totalSec - remainSec) / totalSec) * 100 : 0;
    progFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;

    phaseTag.textContent = isWorkPhase
      ? (running ? '● РЕЖИМ ФОКУСА (ЧЕРЕП НАБЛЮДАЕТ)' : '○ ФОКУС НА ПАУЗЕ')
      : (running ? '☕ ПЕРЕРЫВ — МОЖНО ОТДОХНУТЬ' : '○ ПЕРЕРЫВ НА ПАУЗЕ');
    phaseTag.style.color = isWorkPhase ? '#00f0ff' : '#d4ff00';

    btnStart.textContent = running ? '⏸ ПАУЗА' : '▶ СТАРТ';
    document.title = running
      ? `[${str}] ${isWorkPhase ? 'ФОКУС' : 'ПЕРЕРЫВ'} // PERMSEC`
      : 'PERMSEC // Помодоро — Дедлайн или Взлом';
  }

  function setPhase(work) {
    isWorkPhase = work;
    totalSec = (isWorkPhase ? workMin : breakMin) * 60;
    remainSec = totalSec;
    skull.setStyleMode(isWorkPhase ? 'holo' : 'neon');
    bg.setActiveStyle(skull.getActiveStyle());
    updateUI();
  }

  function toggleTimer() {
    audio.init();
    if (running) {
      running = false;
      if (timerId) { clearInterval(timerId); timerId = null; }
      updateUI();
      return;
    }

    running = true;
    audio.playDefuseHit(2);
    let last = performance.now();
    timerId = setInterval(() => {
      if (!running) return;
      const now = performance.now();
      remainSec = Math.max(0, remainSec - (now - last) / 1000);
      last = now;
      updateUI();

      if (remainSec <= 0) {
        running = false;
        clearInterval(timerId);
        timerId = null;
        handlePhaseComplete();
      }
    }, 250);
    updateUI();
  }

  function handlePhaseComplete() {
    if (isWorkPhase) {
      sessionsDone++;
      try { localStorage.setItem(STORAGE_KEY, String(sessionsDone)); } catch (_) {}
      audio.playVictoryFanfare();
      skull.setLockedEyeMode('heart');
      setTimeout(() => skull.setLockedEyeMode(null), 3500);
      setPhase(false);
      triggerAlarm(
        '✓ СЕССИЯ ФОКУСА ЗАВЕРШЕНА!',
        `Отличная работа${taskInput.value.trim() ? ` над «${taskInput.value.trim()}»` : ''}! Переключаюсь на перерыв ${breakMin} мин.`,
        false
      );
    } else {
      setPhase(true);
      triggerAlarm(
        '⚠ ПЕРЕРЫВ ОКОНЧЕН — ВРЕМЯ РАБОТАТЬ!',
        'Перерыв закончился! Череп PermSec требует вернуться к задаче!',
        true
      );
    }
  }

  function triggerAlarm(title, message, aggressive = true) {
    alarmActive = true;
    alarmTitle.textContent = title;
    alarmText.textContent = message;
    alarmModal.classList.remove('hidden');
    alarmModal.classList.toggle('alarm-soft', !aggressive);

    if (aggressive) {
      audio.init();
      skull.setStyleMode('acid');
      bg.setActiveStyle('acid');
      skull.setLockedEyeMode('angry');
      skull.triggerGlitch(1.3, 'scream');
      audio.playSkullChatter('laugh');
      stage.classList.add('shake-hard');
      setTimeout(() => stage.classList.remove('shake-hard'), 280);

      if (alarmLoopId) clearInterval(alarmLoopId);
      alarmLoopId = setInterval(() => {
        if (!alarmActive) return;
        audio.playGlitchHit(true);
        skull.triggerGlitch(1.2, 'laugh');
        bg.pulse(1.1);
      }, 2400);
    }
  }

  function dismissAlarm() {
    alarmActive = false;
    alarmModal.classList.add('hidden');
    if (alarmLoopId) { clearInterval(alarmLoopId); alarmLoopId = null; }
    skull.setLockedEyeMode(null);
    skull.setStyleMode(isWorkPhase ? 'holo' : 'neon');
    bg.setActiveStyle(skull.getActiveStyle());
  }

  // Anti-procrastination guard: catches switching tabs during active focus session!
  document.addEventListener('visibilitychange', () => {
    if (!running || !isWorkPhase || !guardOn) return;
    if (document.hidden) {
      awayStartMs = Date.now();
    } else if (awayStartMs > 0) {
      const awaySec = Math.round((Date.now() - awayStartMs) / 1000);
      awayStartMs = 0;
      if (awaySec >= 2 && !alarmActive) {
        triggerAlarm(
          '⚠ КУДА ПОШЁЛ?! ВЕРНИСЬ К ДЕЛУ!',
          `Ты отвлёкся с вкладки на ${awaySec} сек во время фокуса${taskInput.value.trim() ? ` («${taskInput.value.trim()}»)` : ''}! Череп всё видит!`,
          true
        );
      }
    }
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('ctrl-btn-active'));
      btn.classList.add('ctrl-btn-active');
      const [w, b] = btn.dataset.preset.split('/').map(Number);
      workMin = w;
      breakMin = b;
      running = false;
      if (timerId) { clearInterval(timerId); timerId = null; }
      setPhase(true);
    });
  });

  btnStart.addEventListener('click', toggleTimer);
  btnReset.addEventListener('click', () => {
    running = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    remainSec = totalSec;
    updateUI();
  });
  btnSwitch.addEventListener('click', () => {
    running = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    setPhase(!isWorkPhase);
  });
  btnGuard.addEventListener('click', () => {
    guardOn = !guardOn;
    btnGuard.textContent = guardOn ? '👁 АНТИ-ОТВЛЕЧЕНИЕ: ВКЛ' : '👁 АНТИ-ОТВЛЕЧЕНИЕ: ВЫКЛ';
    btnGuard.classList.toggle('ctrl-btn-active', guardOn);
  });
  btnTestAlarm.addEventListener('click', () => {
    triggerAlarm(
      '⚠ ДЕДЛАЙН ГОРИТ! ВЕРНИСЬ К РАБОТЕ!',
      'Вот так череп PermSec будет будить тебя, если уйдёшь со вкладки или проспишь перерыв!',
      true
    );
  });
  btnAck.addEventListener('click', dismissAlarm);

  window.addEventListener('resize', () => { bg.resize(); skull.resize(); });

  updateUI();

  const t0 = performance.now();
  function loop(now) {
    const t = (now - t0) * 0.001;
    const energy = alarmActive ? Math.max(0.8, audio.getEnergy()) : (running ? 0.14 : 0.06);
    const jaw = alarmActive ? audio.getJawLevel() : 0;
    bg.render(t, energy);
    skull.render(t, jaw, energy);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
