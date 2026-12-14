/* ==========================================================================
   PERMSEC PASSWORD CRACKER & CRYPTO GENERATOR (100% Client-Side Offline)
   Real charset entropy math, animated brute-force crack simulation,
   sarcastic PermSec Skull reactions & CSPRNG password generator!
   ========================================================================== */

(function () {
  'use strict';

  const COMMON_WEAK = new Set([
    '123456', '12345678', '123456789', '1234567890', 'qwerty', 'qwerty123',
    'password', 'admin', 'root', '111111', '000000', 'iloveyou', 'abc123',
    'йцукен', 'пароль', 'привет', '123123', 'letmein', 'welcome', 'dragon',
    'permsec', 'myos', '0000', '1234', 'asdfgh', 'zxcvbn'
  ]);

  const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

  // DOM
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const pwdInput = document.getElementById('pw-input');
  const btnCrack = document.getElementById('pw-btn-crack');
  const btnToggleEye = document.getElementById('pw-toggle-vis');
  const crackMonitor = document.getElementById('pw-monitor');
  const meterFill = document.getElementById('pw-meter-fill');
  const meterLabel = document.getElementById('pw-meter-label');
  const crackTimeEl = document.getElementById('pw-time');
  const entropyEl = document.getElementById('pw-entropy');
  const verdictEl = document.getElementById('pw-verdict');

  const genOut = document.getElementById('gen-output');
  const genLen = document.getElementById('gen-len');
  const genLenVal = document.getElementById('gen-len-val');
  const chkUpper = document.getElementById('chk-upper');
  const chkLower = document.getElementById('chk-lower');
  const chkNum = document.getElementById('chk-num');
  const chkSym = document.getElementById('chk-sym');
  const btnGen = document.getElementById('btn-gen');
  const btnCopy = document.getElementById('btn-copy');
  const btnTestGen = document.getElementById('btn-test-gen');
  const copyToast = document.getElementById('pw-copy-toast');

  const audio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let crackTimer = null;
  let energyBoost = 0;

  function analyzePassword(pw) {
    if (!pw) {
      return { score: 0, bits: 0, seconds: 0, label: 'ПУСТО', color: '#71717a', comment: 'Введи любой тестовый пароль для проверки.' };
    }

    const low = pw.toLowerCase();
    const isCommon = COMMON_WEAK.has(low) || /^(.)\1+$/.test(pw);

    let charset = 0;
    if (/[a-z]/.test(pw)) charset += 26;
    if (/[A-Z]/.test(pw)) charset += 26;
    if (/[0-9]/.test(pw)) charset += 10;
    if (/[а-яё]/i.test(pw)) charset += 33;
    if (/[^a-zA-Z0-9а-яёА-ЯЁ]/.test(pw)) charset += 32;
    charset = Math.max(10, charset);

    let bits = Math.round(pw.length * Math.log2(charset));
    if (isCommon) bits = Math.min(bits, 12);
    if (/^(19|20)\d{2}$/.test(pw)) bits = Math.min(bits, 11);

    // Assume fast GPU cracking cluster at 100 billion (1e11) hashes/sec
    const guesses = Math.pow(2, bits);
    const seconds = isCommon ? 0.001 : (guesses / 2) / 1e11;

    let score = 0;
    let label = '';
    let color = '#ff005c';
    let comment = '';

    if (isCommon || bits < 32) {
      score = 15;
      label = 'КРИТИЧЕСКИ СЛАБЫЙ';
      color = '#ff005c';
      comment = isCommon
        ? 'ХА-ХА! Этот пароль есть в первой сотне словарей! PermSec взломал бы его мгновенно!'
        : 'Слишком короткий или простой — современная видеокарта сметёт его за доли секунды!';
    } else if (bits < 52) {
      score = 42;
      label = 'СЛАБЫЙ';
      color = '#f97316';
      comment = 'Такой пароль не переживёт серьёзный перебор. Добавь длину от 12 символов и спецзнаки!';
    } else if (bits < 72) {
      score = 72;
      label = 'ХОРОШИЙ';
      color = '#00f0ff';
      comment = 'Неплохая защита! Для бытового аккаунта годится, но до идеала не хватает ещё пары символов.';
    } else {
      score = 100;
      label = 'НЕПРОБИВАЕМЫЙ';
      color = '#d4ff00';
      comment = 'СТОП! Череп PermSec сдаётся — на перебор уйдут века. Мощнейший пароль, респект!';
    }

    return { score, bits, seconds, label, color, comment, isWeak: score < 50 };
  }

  function formatDuration(sec) {
    if (sec < 0.01) return 'мгновенно (< 0.01 сек)';
    if (sec < 60) return `${sec.toFixed(2)} сек`;
    const min = sec / 60;
    if (min < 60) return `${Math.round(min)} мин`;
    const hrs = min / 60;
    if (hrs < 24) return `${Math.round(hrs)} ч`;
    const days = hrs / 24;
    if (days < 365) return `${Math.round(days)} дн`;
    const years = days / 365.25;
    if (years < 1000) return `${Math.round(years)} лет`;
    if (years < 1e6) return `${Math.round(years / 1000)} тыс. лет`;
    if (years < 1e9) return `${Math.round(years / 1e6)} млн лет`;
    return '> 1 млрд лет (вечность)';
  }

  function updateInstantMeter() {
    const info = analyzePassword(pwdInput.value);
    meterFill.style.width = `${info.score}%`;
    meterFill.style.background = info.color;
    meterLabel.textContent = info.label;
    meterLabel.style.color = info.color;
    crackTimeEl.textContent = pwdInput.value ? formatDuration(info.seconds) : '—';
    entropyEl.textContent = `${info.bits} бит`;
  }

  function runCrackSimulation() {
    const pw = pwdInput.value;
    if (!pw) {
      verdictEl.textContent = 'Сначала введи пароль в поле выше!';
      return;
    }

    audio.init();
    if (crackTimer) clearInterval(crackTimer);

    const info = analyzePassword(pw);
    updateInstantMeter();
    verdictEl.textContent = 'PERMSEC ЗАПУСТИЛ ПЕРЕБОР...';
    energyBoost = 0.85;
    skull.triggerGlitch(0.8, 'talk');

    let step = 0;
    const totalSteps = info.isWeak ? 14 : 24;
    const revealAll = info.score < 70;

    crackTimer = setInterval(() => {
      step++;
      audio.playTerminalTick();
      energyBoost = 0.7;

      const unlockedCount = revealAll
        ? Math.floor((step / totalSteps) * pw.length)
        : Math.floor((step / totalSteps) * Math.min(3, pw.length));

      let line = '';
      for (let i = 0; i < pw.length; i++) {
        if (i < unlockedCount) line += pw[i];
        else line += SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
      }

      crackMonitor.textContent = `[BRUTE_FORCE // ${(step * 4.1).toFixed(1)} GH/s] >>> ${line}`;

      if (step >= totalSteps) {
        clearInterval(crackTimer);
        crackTimer = null;

        if (revealAll) {
          crackMonitor.textContent = `[ВЗЛОМАНО] >>> ${pw}  (${formatDuration(info.seconds)})`;
          crackMonitor.style.borderColor = '#ff005c';
          audio.playSkullChatter('laugh');
          skull.setLockedEyeMode('laugh');
          skull.triggerGlitch(1.2, 'laugh');
          bg.pulse(1.1);
        } else {
          crackMonitor.textContent = `[ОТКАЗ ПЕРЕБОРА] >>> ЗАЩИТА ВЫДЕРЖАЛА (${formatDuration(info.seconds)})`;
          crackMonitor.style.borderColor = '#d4ff00';
          audio.playVictoryFanfare();
          skull.setLockedEyeMode('alert');
          skull.triggerGlitch(0.9, 'glitch');
        }
        setTimeout(() => skull.setLockedEyeMode(null), 2600);
        verdictEl.textContent = info.comment;
      }
    }, 55);
  }

  /* ------------------------------------------------------------------------
     CRYPTOGRAPHIC CSPRNG PASSWORD GENERATOR
     ------------------------------------------------------------------------ */
  function generateSecurePassword() {
    let pool = '';
    if (chkUpper.checked) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (chkLower.checked) pool += 'abcdefghijkmnopqrstuvwxyz';
    if (chkNum.checked)   pool += '23456789';
    if (chkSym.checked)   pool += '!@#$%^&*_-+=?';
    if (!pool) {
      chkLower.checked = true;
      pool = 'abcdefghijkmnopqrstuvwxyz';
    }

    const len = Number(genLen.value);
    const arr = new Uint32Array(len);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 0xffffffff);
    }

    let out = '';
    for (let i = 0; i < len; i++) {
      out += pool[arr[i] % pool.length];
    }
    genOut.textContent = out;
    return out;
  }

  pwdInput.addEventListener('input', updateInstantMeter);
  pwdInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runCrackSimulation(); });
  btnCrack.addEventListener('click', runCrackSimulation);

  btnToggleEye.addEventListener('click', () => {
    const hidden = pwdInput.type === 'password';
    pwdInput.type = hidden ? 'text' : 'password';
    btnToggleEye.textContent = hidden ? '🙈' : '👁';
  });

  genLen.addEventListener('input', () => {
    genLenVal.textContent = genLen.value;
    generateSecurePassword();
  });
  [chkUpper, chkLower, chkNum, chkSym].forEach((c) => c.addEventListener('change', generateSecurePassword));
  btnGen.addEventListener('click', () => {
    audio.init();
    audio.playTerminalTick();
    generateSecurePassword();
  });

  btnCopy.addEventListener('click', async () => {
    const val = genOut.textContent;
    try { await navigator.clipboard.writeText(val); } catch (_) {}
    copyToast.classList.add('show');
    setTimeout(() => copyToast.classList.remove('show'), 1500);
  });

  btnTestGen.addEventListener('click', () => {
    pwdInput.value = genOut.textContent;
    pwdInput.type = 'text';
    btnToggleEye.textContent = '🙈';
    runCrackSimulation();
  });

  window.addEventListener('resize', () => { bg.resize(); skull.resize(); });

  generateSecurePassword();
  updateInstantMeter();

  const t0 = performance.now();
  function loop(now) {
    const t = (now - t0) * 0.001;
    energyBoost *= 0.92;
    const jaw = audio.getJawLevel();
    bg.render(t, Math.max(energyBoost, audio.getEnergy()));
    skull.render(t, jaw, Math.max(energyBoost, audio.getEnergy()));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
