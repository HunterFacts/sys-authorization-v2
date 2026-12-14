/* ==========================================================================
   PERMSEC AI — Interactive Talking Skull Interrogation & Cyber-Chat Engine
   Typewriter streaming replies, real Web Audio vocal synth synced to jaw,
   dynamic eye emotions, cyber-riddles, Truth-or-Hack & local device scanner!
   ========================================================================== */

(function () {
  'use strict';

  const RIDDLES = [
    { q: 'У меня есть ключи, но я не открываю замки. Есть пробел, но нет космоса. Что я?', a: ['клавиатура', 'клава', 'keyboard'] },
    { q: 'Я бегаю по проводам со скоростью света, но вешу 0 грамм. Без меня интернет мёртв. Что я?', a: ['сигнал', 'трафик', 'данные', 'ток', 'свет', 'пакет', 'биты'] },
    { q: 'Сколько битов в одном байте? Отвечай быстро, юзер!', a: ['8', 'восемь'] },
    { q: 'Какой порт по умолчанию использует HTTPS? (подсказка: три цифры)', a: ['443'] },
    { q: 'Меня нельзя потрогать, я живу в памяти, но если меня забыть — не попадёшь в аккаунт. Что я?', a: ['пароль', 'password', 'пин'] }
  ];

  const TRUTHS = [
    'ПРАВДА: Ты когда-нибудь ставил один и тот же пароль на 5 разных сайтов? Признавайся!',
    'ПРАВДА: Сколько вкладок у тебя сейчас открыто в браузере? Не ври — я же вижу!',
    'ПРАВДА: Заклеивал ли ты когда-нибудь веб-камеру скотчем?',
    'ПРАВДА: Перезагружал ли ты компьютер с надеждой, что баг исчезнет сам собой?',
    'ПРАВДА: Нажимал ли ты «Я прочитал лицензионное соглашение», не читая ни строчки?'
  ];

  const JOKES = [
    'Заходит хакер в бар, заказывает 0x10 кружек... бармен наливает 16. ХА-ХА!',
    'Почему программист не любит природу? Слишком много багов и нет кнопки Ctrl+Z!',
    'Пароль «123456» — это не защита, это открытое приглашение для PermSec!',
    'Настоящий хакер не спит. Он просто уходит в спящий режим до следующего коммита.'
  ];

  const FORTUNES = [
    'ПРОГНОЗ myOS: Сегодня тебя ждёт неожиданная удача... и минимум 1 баг в коде.',
    'ПРОГНОЗ: Кто-то из друзей сегодня точно попадётся на твой пранк PermSec!',
    'ПРОГНОЗ: Уровень хайпа на ближайшие 24 часа — 99.8%. Действуй!',
    'ПРОГНОЗ: Скоро прилетит классная идея. Запиши её, пока не выгрузилась из RAM!'
  ];

  // DOM
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const feed = document.getElementById('chat-feed');
  const input = document.getElementById('chat-input');
  const btnSend = document.getElementById('chat-send');
  const btnMute = document.getElementById('chat-mute');
  const btnStyle = document.getElementById('chat-style');
  const moodTag = document.getElementById('chat-mood');

  const audio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let userName = '';
  let activeRiddle = null;
  let waitingTruthAnswer = false;
  let isTypingReply = false;

  function addMessage(sender, text, isUser = false) {
    const row = document.createElement('div');
    row.className = `msg ${isUser ? 'msg-user' : 'msg-ai'}`;
    const head = document.createElement('div');
    head.className = 'msg-head';
    head.textContent = isUser ? (userName || 'USER') : 'PERMSEC_AI';
    const body = document.createElement('div');
    body.className = 'msg-body';
    row.appendChild(head);
    row.appendChild(body);
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;

    if (isUser) {
      body.textContent = text;
      return;
    }

    // Stream AI reply letter-by-letter while skull talks!
    isTypingReply = true;
    let idx = 0;
    const timer = setInterval(() => {
      idx += 2;
      body.textContent = text.slice(0, idx);
      feed.scrollTop = feed.scrollHeight;
      if (idx >= text.length) {
        clearInterval(timer);
        body.textContent = text;
        isTypingReply = false;
      }
    }, 18);
  }

  function skullSpeak(text, voiceStyle = 'talk', eye = 'x', mood = 'ONLINE') {
    audio.init();
    if (voiceStyle === 'laugh') audio.playSkullChatter('laugh');
    else if (voiceStyle === 'scream') audio.playSkullChatter('scream');
    else audio.playSkullChatter('talk');

    skull.setLockedEyeMode(eye);
    setTimeout(() => skull.setLockedEyeMode(null), 2600);
    skull.triggerGlitch(voiceStyle === 'scream' ? 1.15 : 0.72, voiceStyle);
    bg.pulse(voiceStyle === 'scream' ? 1.0 : 0.65);
    moodTag.textContent = `MOOD // ${mood}`;
    addMessage('PERMSEC_AI', text, false);
  }

  function getDeviceDossier() {
    const ua = navigator.userAgent || '';
    const os = /Windows/i.test(ua) ? 'Windows' : (/Mac/i.test(ua) ? 'macOS' : (/Android/i.test(ua) ? 'Android' : (/Linux/i.test(ua) ? 'Linux' : 'Unknown OS')));
    const br = /Edg\//i.test(ua) ? 'Edge' : (/Chrome/i.test(ua) ? 'Chrome' : (/Firefox/i.test(ua) ? 'Firefox' : 'Browser'));
    const cores = navigator.hardwareConcurrency || '?';
    const res = `${window.screen.width}x${window.screen.height}`;
    const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    return `СКАН ЗАВЕРШЁН: ОС — ${os} (${br}), экран ${res}, потоков CPU: ${cores}, локальное время ${now}. ${userName ? `Привет, ${userName} — ` : ''}не волнуйся, это только локальный браузер, твои секреты в безопасности... пока что! ХА-ХА!`;
  }

  function processUserText(raw) {
    const text = raw.trim();
    if (!text) return;
    addMessage('USER', text, true);

    const low = text.toLowerCase();

    // 1. Active Riddle Answer Check
    if (activeRiddle) {
      if (low === 'сдаюсь' || low === 'не знаю' || low === 'ответ') {
        const ans = activeRiddle.a[0];
        activeRiddle = null;
        skullSpeak(`ХА-ХА! Сдался! Правильный ответ: «${ans}». Попробуешь ещё одну загадку?`, 'laugh', 'laugh', 'MOCKING');
        return;
      }
      const ok = activeRiddle.a.some((ans) => low.includes(ans));
      if (ok) {
        activeRiddle = null;
        audio.playVictoryFanfare();
        skullSpeak('КРАСАВА! Точно в цель! Мозг работает быстрее процессора myOS. Уважаю!', 'talk', 'heart', 'IMPRESSED');
      } else {
        skullSpeak('Мимо! Попробуй ещё раз — или напиши «сдаюсь», если фаервол оказался крепче!', 'laugh', 'angry', 'TAUNTING');
      }
      return;
    }

    // 2. Reaction to Truth-or-Hack answer
    if (waitingTruthAnswer) {
      waitingTruthAnswer = false;
      skullSpeak('Ага, так и записал в лог myOS! ХА-ХА! Смелый ответ — держи +100 к хакерской карме.', 'laugh', 'laugh', 'AMUSED');
      return;
    }

    // 3. Name capture ("меня зовут Саня")
    const nameMatch = text.match(/(?:меня зовут|я —|мое имя|моё имя)\s+([а-яёa-z0-9_-]{2,20})/i);
    if (nameMatch) {
      userName = nameMatch[1];
      skullSpeak(`Приятно познакомиться, ${userName}! Записал твоё имя в корневой каталог PermSec. О чём поболтаем?`, 'talk', 'ring', 'GREETING');
      return;
    }

    // 4. Commands & Intents
    if (low === '/clear' || low === 'очисти') {
      feed.innerHTML = '';
      skullSpeak('Лог чата затёрт. Следов не осталось!', 'talk', 'x', 'STEALTH');
    } else if (low === '/style' || low.includes('стиль') || low.includes('смени вид')) {
      skull.pickNextMixStyle();
      const meta = skull.getStyleMeta();
      skullSpeak(`Переключился в режим ${meta.label}! Как тебе такой кибер-лук?`, 'talk', 'dollar', meta.label);
    } else if (low === '/laugh' || low.includes('смейся') || low.includes('рассмейся') || low.includes('хаха')) {
      skullSpeak('ХА-ХА-ХА-ХА!! Системы myOS дрожат от этого звука!', 'laugh', 'laugh', 'MANIACAL');
    } else if (low === '/riddle' || low.includes('загадк')) {
      activeRiddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
      skullSpeak(`КИБЕР-ЗАГАДКА: ${activeRiddle.q} (или напиши «сдаюсь»)`, 'talk', 'alert', 'RIDDLE');
    } else if (low === '/truth' || low.includes('правда')) {
      waitingTruthAnswer = true;
      const q = TRUTHS[Math.floor(Math.random() * TRUTHS.length)];
      skullSpeak(q, 'talk', 'ring', 'INTERROGATION');
    } else if (low === '/scan' || low.includes('скан') || low.includes('кто я') || low.includes('проверь')) {
      skullSpeak(getDeviceDossier(), 'talk', 'x', 'SCANNING');
    } else if (low.includes('шутк') || low.includes('анекдот') || low.includes('прикол')) {
      const j = JOKES[Math.floor(Math.random() * JOKES.length)];
      skullSpeak(j, 'laugh', 'laugh', 'COMEDIAN');
    } else if (low.includes('будущ') || low.includes('предскаж') || low.includes('гороскоп')) {
      const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
      skullSpeak(f, 'talk', 'ring', 'ORACLE');
    } else if (low.includes('привет') || low.includes('здаров') || low.includes('йоу') || low.includes('hello') || low.includes('hi')) {
      skullSpeak(`Йоу${userName ? ', ' + userName : ''}! Канал PermSec открыт. Спрашивай что угодно, проси «скан», «загадку» или «правду»!`, 'talk', 'x', 'CONNECTED');
    } else if (low.includes('кто ты') || low.includes('что ты') || low.includes('permsec')) {
      skullSpeak('Я — цифровой аватар PermSec, живу прямо в твоём браузере на чистом JS и Web Audio. Никаких серверов — только глитч и стиль!', 'talk', 'x', 'IDENTITY');
    } else if (low.includes('крут') || low.includes('топ') || low.includes('класс') || low.includes('люблю') || low.includes('красав')) {
      skullSpeak('Ого, спасибо! Датчики хайпа зашкаливают! Ты тоже абсолютный топ!', 'talk', 'heart', 'HYPED');
    } else if (low.includes('деньг') || low.includes('сотка') || low.includes('крипт') || low.includes('богат') || low.includes('биток')) {
      skullSpeak('Деньги — это просто нули и единицы в чужой базе. Зарабатывай честно, но защищай пароли!', 'talk', 'dollar', 'CRYPTO');
    } else if (low.includes('дурак') || low.includes('туп') || low.includes('отвал') || low.includes('заткнись') || low.includes('лох')) {
      skullSpeak('ОПА! Нарушение протокола вежливости! Включаю OVERLOAD-глитч... Ладно, шучу, я не обидчивый!', 'scream', 'angry', 'TRIGGERED');
    } else if (low.includes('врем') || low.includes('час')) {
      const now = new Date().toLocaleTimeString('ru-RU');
      skullSpeak(`На моих системных часах ровно ${now}. Идеальное время для новых проектов!`, 'talk', 'ring', 'CLOCK');
    } else if (low === '/help' || low.includes('помощ') || low.includes('команд')) {
      skullSpeak('Команды: «скан», «загадка», «правда», «шутка», «будущее», «смени стиль», «рассмейся», «меня зовут [Имя]», /clear.', 'talk', 'x', 'HELP');
    } else {
      const fallbacks = [
        `Интересная мысль про «${text.slice(0, 28)}»... Я прогнал её через нейро-фильтр myOS и одобряю!`,
        'Хм, звучит как отличный план. Хочешь кибер-загадку, скан устройства или шутку?',
        'Записал в зашифрованный буфер! Попробуй нажать одну из быстрых команд ниже — будет веселее!',
        'Сигнал принят! Кстати, если скажешь «меня зовут ...», я запомню твоё имя.'
      ];
      skullSpeak(fallbacks[Math.floor(Math.random() * fallbacks.length)], 'talk', 'x', 'LISTENING');
    }
  }

  function submit() {
    if (isTypingReply) return;
    const v = input.value;
    input.value = '';
    processUserText(v);
  }

  btnSend.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit();
  });

  document.querySelectorAll('.quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (isTypingReply) return;
      processUserText(chip.dataset.prompt);
    });
  });

  btnMute.addEventListener('click', () => {
    audio.init();
    const m = audio.toggleMute();
    btnMute.textContent = m ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
  });

  btnStyle.addEventListener('click', () => {
    skull.pickNextMixStyle();
    btnStyle.textContent = `💀 ${skull.getStyleMeta().label}`;
  });

  window.addEventListener('resize', () => { bg.resize(); skull.resize(); });

  const t0 = performance.now();
  function loop(now) {
    const t = (now - t0) * 0.001;
    const jaw = audio.getJawLevel();
    const en = audio.getEnergy();
    bg.render(t, en);
    skull.render(t, jaw, en);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
  addMessage('PERMSEC_AI', 'Соединение установлено. Я — PermSec AI. Напиши мне что-нибудь или выбери быструю команду ниже (при первом ответе включится мой голос!).', false);
})();
