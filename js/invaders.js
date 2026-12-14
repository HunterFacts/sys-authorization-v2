/* ==========================================================================
   PERMSEC INVADERS v2 — Custom Mini-Skulls, Custom Ships & Giant Boss Skull!
   Enemies: Cyber-Bunny Skulls, Santa-Hat Skulls, Oni-Horn Skulls & PermSec Skulls
   Player Skins: Skull Fighter | Bunny Blaster | Santa Sleigh | Cyber Turret
   Themes: Hype Mix | Bunny Invasion | New Year Raid (Snow!) | Hellfire Oni
   Power-ups: 3X Triple Laser | ⚡ Rapid | 🛡️ Shield Restore | 💣 EMP Nova
   ========================================================================== */

(function () {
  'use strict';

  const W = 800;
  const H = 600;
  const STORAGE_KEY = 'permsec_invaders_hi_v2';

  // Custom 2-frame chattering mini-skull sprites!
  // Color codes: 'W'=bone/main, 'E'=eye accent, 'H'=hat/ear/horn accent, 'P'=pink/trim/secondary, '0'=dark cutout
  const SKULL_SPRITES = {
    classic: [
      [
        '..WWWWWWW..',
        '.WWWWWWWWW.',
        'WWEEWWWEEWW',
        'WWEEWWWEEWW',
        'WWWW0W0WWWW',
        '.WWWWWWWWW.',
        '..W0W0W0W..',
        '..WWWWWWW..'
      ],
      [
        '..WWWWWWW..',
        '.WWWWWWWWW.',
        'WWEEWWWEEWW',
        'WWEEWWWEEWW',
        'WWWW0W0WWWW',
        '.WWWWWWWWW.',
        '..W0W0W0W..',
        '..W.W.W.W..'
      ]
    ],
    bunny: [
      [
        '.HH.....HH.',
        '.HP.....PH.',
        '.HPH...HPH.',
        '..WWWWWWW..',
        '.WWEEWEEWW.',
        '.WWWW0WWWW.',
        '..WWWWWWW..',
        '..W0W0W0W..'
      ],
      [
        '..HH...HH..',
        '.HPH...HPH.',
        '..HP...PH..',
        '..WWWWWWW..',
        '.WWEEWEEWW.',
        '.WWWW0WWWW.',
        '..W0W0W0W..',
        '..WWWWWWW..'
      ]
    ],
    santa: [
      [
        '....HHH....',
        '..HHHHHHP..',
        '.PPPPPPPPP.',
        '.WWWWWWWWW.',
        'WWEEWWWEEWW',
        'WWWW0W0WWWW',
        '.WWWWWWWWW.',
        '..W0W0W0W..'
      ],
      [
        '.....HHH...',
        '..HHHHHHPP.',
        '.PPPPPPPPP.',
        '.WWWWWWWWW.',
        'WWEEWWWEEWW',
        'WWWW0W0WWWW',
        '.W0W0W0W0W.',
        '..WWWWWWW..'
      ]
    ],
    oni: [
      [
        'H.........H',
        'HH.......HH',
        '.HPWWWWWPH.',
        '.WWEEWEEWW.',
        '.WWWW0WWWW.',
        '.WWWWWWWWW.',
        '..W0W0W0W..',
        '..WWWWWWW..'
      ],
      [
        '.H.......H.',
        'HH.......HH',
        '.HPWWWWWPH.',
        '.WWEEWEEWW.',
        '.WWWW0WWWW.',
        '.W0W0W0W0W.',
        '..WWWWWWW..',
        '..W.W.W.W..'
      ]
    ]
  };

  // 4 Custom Player Ship Sprites (11x7)
  const PLAYER_SHIPS = {
    skull: [
      '....WWW....',
      '..WWWWWWW..',
      '.WWEEWEEWW.',
      'WWWWWWWWWWW',
      'PPWW0W0WWPP',
      'P.WWWWWWW.P',
      '..W0W0W0W..'
    ],
    bunny: [
      '..HH...HH..',
      '..HP...PH..',
      '..HHWWWHH..',
      '.WWWWWWWWW.',
      'PPWWEEWEEPP',
      'WWWWWWWWWWW',
      '.PP.....PP.'
    ],
    santa: [
      '.....H.....',
      '...HHHHH...',
      '..PPPPPPP..',
      '.HHHHHHHHH.',
      'HHPPPPPPPHH',
      'HHHHHHHHHHH',
      '.PP.PPP.PP.'
    ],
    turret: [
      '.....E.....',
      '....WWW....',
      '...WWWWW...',
      '.PPWWWWWPP.',
      'PWWWWWWWWWP',
      'WWWWWWWWWWW',
      'PP.......PP'
    ]
  };

  // UFO Crowned Cyber-Visor Mega-Skull (15x7)
  const UFO_SPRITE = [
    '..H..H...H..H..',
    '..HHHHHHHHHHH..',
    '...WWWWWWWWW...',
    '.WWEEEEEEEEEWW.',
    '.WWWWWW0WWWWWW.',
    '..WWWWWWWWWWW..',
    '...W0W0W0W0W...'
  ];

  // Giant Sculpted Boss Skull (23x16) with articulated jaw drawn separately!
  const BOSS_CRANIUM = [
    '......WWWWWWWWWWW......',
    '....WWWWWWWWWWWWWWW....',
    '...WWWWWWWWWWWWWWWWW...',
    '..WWWWWWWWWWWWWWWWWWW..',
    '..WWWWWWWWWWWWWWWWWWW..',
    '.WWWWWW000WWW000WWWWWW.',
    '.WWWW00EEE0W0EEE00WWWW.',
    '.WWWW00EEE0W0EEE00WWWW.',
    '.WWWWWW000WWW000WWWWWW.',
    '..WWWWWWWW000WWWWWWWW..',
    '...WWWWWW00W00WWWWWW...',
    '....WWWWWWWWWWWWWWW....',
    '.....W0W0W0W0W0W0W.....',
    '.....W0W0W0W0W0W0W.....'
  ];

  const BOSS_JAW = [
    '.....W0W0W0W0W0W0W.....',
    '.....WWWWWWWWWWWWW.....',
    '......WWWWWWWWWWW......',
    '........WWWWWWW........'
  ];

  // DOM
  const canvas = document.getElementById('invaders-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('inv-score');
  const hiEl = document.getElementById('inv-hi');
  const waveEl = document.getElementById('inv-wave');
  const livesEl = document.getElementById('inv-lives');
  const powerEl = document.getElementById('inv-power');
  const overlay = document.getElementById('inv-overlay');
  const overlayTitle = document.getElementById('inv-overlay-title');
  const overlayDesc = document.getElementById('inv-overlay-desc');
  const btnPlay = document.getElementById('inv-btn-play');
  const btnMute = document.getElementById('inv-btn-mute');

  // Procedural 8-bit Web Audio SFX
  let audioCtx = null;
  let isMuted = false;
  const MARCH_NOTES = [92.5, 82.41, 73.42, 65.41];
  let marchNoteIdx = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }

  function playTone(freq0, freq1, dur, type = 'square', vol = 0.14) {
    if (isMuted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq0, now);
    if (freq1 !== freq0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq1), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + dur + 0.01);
  }

  function playNoise(dur = 0.16, vol = 0.18, freq = 900) {
    if (isMuted || !audioCtx) return;
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const flt = audioCtx.createBiquadFilter();
    flt.type = 'bandpass'; flt.frequency.setValueAtTime(freq, audioCtx.currentTime);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    src.connect(flt); flt.connect(g); g.connect(audioCtx.destination);
    src.start();
  }

  // Customization State
  let selectedShip = 'skull';   // 'skull' | 'bunny' | 'santa' | 'turret'
  let selectedTheme = 'mix';    // 'mix' | 'bunny' | 'newyear' | 'oni'

  // Runtime Game State
  let running = false;
  let score = 0;
  let hiScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  let wave = 1;
  let lives = 3;
  let shakeFrames = 0;
  let empFlashFrames = 0;
  let animFrame = 0;
  let marchDir = 1;
  let marchTimer = 0;
  let ufoTimer = 9;
  let powerMode = null; // null | 'triple' | 'rapid'
  let powerTimer = 0;

  let player = { x: W / 2, y: H - 46, w: 44, h: 28, cooldown: 0, invuln: 0 };
  let enemies = [];
  let boss = null;
  let bunkers = [];
  let bullets = [];
  let enemyBullets = [];
  let particles = [];
  let powerups = [];
  let ufo = null;
  let bgDots = [];

  for (let i = 0; i < 80; i++) {
    bgDots.push({
      x: Math.random() * W,
      y: Math.random() * H,
      s: Math.random() < 0.35 ? 3 : 2,
      sp: 14 + Math.random() * 32
    });
  }

  const keys = { left: false, right: false, fire: false };
  let pointerActive = false;
  let pointerTargetX = W / 2;

  function buildBunkers() {
    bunkers = [];
    const block = 6;
    const shape = [
      '..11111111..',
      '.1111111111.',
      '111111111111',
      '111111111111',
      '111111111111',
      '1111....1111',
      '111......111'
    ];
    [130, 300, 470, 640].forEach((cx, bi) => {
      const startX = cx - (shape[0].length * block) / 2;
      const startY = H - 122;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] === '1') {
            bunkers.push({ x: startX + c * block, y: startY + r * block, s: block, hp: 2, bi });
          }
        }
      }
    });
  }

  function getEnemyPalette(kind) {
    if (kind === 'bunny') return { W: '#fff2fb', E: '#ff0077', H: '#fff2fb', P: '#ff4fd8', '0': '#050509' };
    if (kind === 'santa') return { W: '#eefbff', E: '#ffd700', H: '#ff1e42', P: '#ffffff', '0': '#050509' };
    if (kind === 'oni')   return { W: '#f4eee6', E: '#ff1e42', H: '#ff3300', P: '#ffd700', '0': '#050509' };
    return { W: '#d4ff00', E: '#ff005c', H: '#00f0ff', P: '#00f0ff', '0': '#050509' };
  }

  function getShipPalette(ship) {
    if (ship === 'bunny')  return { W: '#fff2fb', E: '#00f0ff', H: '#fff2fb', P: '#ff4fd8', '0': '#050509' };
    if (ship === 'santa')  return { W: '#ffffff', E: '#ffd700', H: '#ff1e42', P: '#ffffff', '0': '#050509' };
    if (ship === 'turret') return { W: '#f4f4f6', E: '#d4ff00', H: '#00f0ff', P: '#ff005c', '0': '#050509' };
    return { W: '#00f0ff', E: '#d4ff00', H: '#00f0ff', P: '#ff005c', '0': '#050509' };
  }

  function pickRowKind(r) {
    if (selectedTheme === 'bunny') return 'bunny';
    if (selectedTheme === 'newyear') return 'santa';
    if (selectedTheme === 'oni') return 'oni';
    if (r === 0) return 'bunny';
    if (r === 1) return 'santa';
    if (r === 2) return 'oni';
    return 'classic';
  }

  function spawnWave(waveNum) {
    enemies = [];
    boss = null;
    bullets = [];
    enemyBullets = [];
    powerups = [];
    marchDir = 1;
    marchTimer = 0;

    // Every 3rd wave -> GIANT ARTICULATED PERMSEC BOSS SKULL!
    if (waveNum % 3 === 0) {
      const bossStyles = ['bunny', 'santa', 'oni', 'gold'];
      const bStyle = selectedTheme === 'bunny' ? 'bunny'
        : (selectedTheme === 'newyear' ? 'santa'
          : (selectedTheme === 'oni' ? 'oni' : bossStyles[(Math.floor(waveNum / 3) - 1) % bossStyles.length]));

      boss = {
        x: W / 2 - 69,
        y: 66,
        w: 138,
        h: 112,
        hp: 26 + waveNum * 7,
        maxHp: 26 + waveNum * 7,
        vx: 135 + waveNum * 10,
        fireCd: 1.0,
        jawOpen: 0,
        flash: 0,
        style: bStyle
      };

      const escortKind = bStyle === 'gold' ? 'classic' : bStyle;
      for (let c = 0; c < 6; c++) {
        enemies.push({
          x: 130 + c * 98,
          y: 205,
          w: 33,
          h: 24,
          kind: escortKind,
          pts: 30
        });
      }
      return;
    }

    const rows = 5;
    const cols = 10;
    const gapX = 58;
    const gapY = 44;
    const startX = 112;
    const startY = 72 + Math.min(44, (waveNum - 1) * 9);

    for (let r = 0; r < rows; r++) {
      const kind = pickRowKind(r);
      const pts = r === 0 ? 30 : (r <= 2 ? 20 : 10);
      for (let c = 0; c < cols; c++) {
        enemies.push({
          x: startX + c * gapX,
          y: startY + r * gapY,
          w: 33,
          h: 24,
          kind,
          pts
        });
      }
    }
  }

  function spawnExplosion(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 195;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.25,
        color,
        s: 2 + Math.floor(Math.random() * 4)
      });
    }
  }

  function spawnRandomPowerup(x, y) {
    const roll = Math.random();
    let kind = 'triple';
    if (roll < 0.36) kind = 'triple';
    else if (roll < 0.68) kind = 'rapid';
    else if (roll < 0.85) kind = 'shield';
    else kind = 'emp';
    powerups.push({ x, y, kind });
  }

  function triggerEmpNova() {
    empFlashFrames = 14;
    shakeFrames = 16;
    playNoise(0.35, 0.28, 650);
    playTone(880, 90, 0.32, 'sawtooth', 0.2);

    // Wipe up to 10 enemies with neon explosions!
    const killCount = Math.min(10, enemies.length);
    for (let i = 0; i < killCount; i++) {
      const idx = Math.floor(Math.random() * enemies.length);
      const e = enemies[idx];
      score += e.pts;
      spawnExplosion(e.x + e.w / 2, e.y + e.h / 2, '#00f0ff', 14);
      enemies.splice(idx, 1);
    }
    if (boss) {
      boss.hp = Math.max(1, boss.hp - 8);
      boss.flash = 8;
    }
    enemyBullets = [];
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    if (score > hiScore) {
      hiScore = score;
      try { localStorage.setItem(STORAGE_KEY, String(hiScore)); } catch (_) {}
    }
    hiEl.textContent = String(hiScore);
    waveEl.textContent = String(wave);
    livesEl.textContent = '♥'.repeat(Math.max(0, lives)) || '0';
    if (powerMode) {
      powerEl.textContent = `${powerMode === 'triple' ? '✦ 3X LASER' : '⚡ RAPID'} ${powerTimer.toFixed(1)}с`;
      powerEl.style.color = '#d4ff00';
    } else {
      powerEl.textContent = 'STANDARD';
      powerEl.style.color = '#00f0ff';
    }
  }

  function startGame() {
    ensureAudio();
    score = 0;
    wave = 1;
    lives = 3;
    powerMode = null;
    powerTimer = 0;
    ufo = null;
    ufoTimer = 8;
    player.x = W / 2;
    player.invuln = 0;
    buildBunkers();
    spawnWave(1);
    updateHud();
    overlay.classList.add('hidden');
    running = true;
    playTone(330, 660, 0.16, 'square', 0.15);
  }

  function endGame() {
    running = false;
    playNoise(0.35, 0.25, 420);
    playTone(220, 55, 0.45, 'sawtooth', 0.18);
    overlayTitle.textContent = 'ЧЕРЕПА ЗАХВАТИЛИ ЭКРАН!';
    overlayDesc.textContent = `Волна ${wave} • Счёт: ${score} • Рекорд: ${hiScore}. Выбери кастомку и бери реванш!`;
    btnPlay.textContent = '⚡ ИГРАТЬ ЗАНОВО';
    overlay.classList.remove('hidden');
  }

  function firePlayerShot() {
    player.cooldown = powerMode === 'rapid' ? 0.11 : 0.23;
    playTone(880, 260, 0.08, 'square', 0.11);

    const beamCol = selectedShip === 'bunny' ? '#ff4fd8' : (selectedShip === 'santa' ? '#ff1e42' : '#00f0ff');
    if (powerMode === 'triple') {
      bullets.push({ x: player.x, y: player.y - 16, vx: 0, vy: -580, col: '#d4ff00' });
      bullets.push({ x: player.x - 10, y: player.y - 12, vx: -115, vy: -550, col: beamCol });
      bullets.push({ x: player.x + 10, y: player.y - 12, vx: 115, vy: -550, col: '#ff005c' });
    } else {
      bullets.push({ x: player.x, y: player.y - 16, vx: 0, vy: -580, col: beamCol });
    }
  }

  function hitPlayer() {
    if (player.invuln > 0) return;
    lives--;
    player.invuln = 1.6;
    powerMode = null;
    shakeFrames = 14;
    spawnExplosion(player.x, player.y, '#ff005c', 26);
    playNoise(0.28, 0.24, 320);
    updateHud();
    if (lives <= 0) endGame();
  }

  function update(dt) {
    bgDots.forEach((st) => {
      st.y += st.sp * (selectedTheme === 'newyear' ? 1.5 : 1) * dt;
      if (selectedTheme === 'newyear') st.x += Math.sin(st.y * 0.04) * 18 * dt;
      if (st.y > H) { st.y = 0; st.x = Math.random() * W; }
      if (st.x < 0) st.x = W;
      if (st.x > W) st.x = 0;
    });

    if (!running) return;
    if (shakeFrames > 0) shakeFrames--;
    if (empFlashFrames > 0) empFlashFrames--;
    if (player.invuln > 0) player.invuln -= dt;
    if (player.cooldown > 0) player.cooldown -= dt;
    if (powerTimer > 0) {
      powerTimer -= dt;
      if (powerTimer <= 0) powerMode = null;
    }

    const speed = 390;
    if (keys.left) player.x -= speed * dt;
    if (keys.right) player.x += speed * dt;
    if (pointerActive) {
      const diff = pointerTargetX - player.x;
      player.x += Math.sign(diff) * Math.min(Math.abs(diff), speed * 1.5 * dt);
    }
    player.x = Math.max(28, Math.min(W - 28, player.x));

    if ((keys.fire || pointerActive) && player.cooldown <= 0) firePlayerShot();

    // UFO Crowned Visor Mega-Skull
    ufoTimer -= dt;
    if (!ufo && ufoTimer <= 0) {
      const fromLeft = Math.random() > 0.5;
      ufo = { x: fromLeft ? -60 : W + 10, y: 30, w: 45, h: 21, vx: fromLeft ? 148 : -148 };
      ufoTimer = 14 + Math.random() * 9;
      playTone(640, 960, 0.18, 'sine', 0.08);
    }
    if (ufo) {
      ufo.x += ufo.vx * dt;
      if (ufo.x < -75 || ufo.x > W + 75) ufo = null;
    }

    // March mini-skull formation
    if (enemies.length > 0) {
      const ratio = enemies.length / 50;
      const stepDelay = Math.max(0.085, (0.56 * ratio + 0.07) / (1 + (wave - 1) * 0.14));
      marchTimer += dt;
      if (marchTimer >= stepDelay) {
        marchTimer = 0;
        animFrame = 1 - animFrame;
        playTone(MARCH_NOTES[marchNoteIdx % 4], MARCH_NOTES[marchNoteIdx % 4] * 0.92, 0.07, 'triangle', 0.13);
        marchNoteIdx++;

        let hitWall = false;
        const stepX = 14 * marchDir;
        for (const e of enemies) {
          if (e.x + stepX < 24 || e.x + e.w + stepX > W - 24) { hitWall = true; break; }
        }
        if (hitWall) {
          marchDir *= -1;
          for (const e of enemies) {
            e.y += 22;
            if (e.y + e.h >= player.y - 12) { endGame(); return; }
          }
        } else {
          for (const e of enemies) e.x += stepX;
        }
      }

      if (Math.random() < (0.78 + wave * 0.24) * dt) {
        const shooter = enemies[Math.floor(Math.random() * enemies.length)];
        enemyBullets.push({
          x: shooter.x + shooter.w / 2,
          y: shooter.y + shooter.h,
          vx: 0,
          vy: 235 + wave * 18,
          col: shooter.kind === 'bunny' ? '#ff4fd8' : '#ff005c'
        });
      }
    }

    // Giant Articulated Boss Skull (opens jaw & fires spread lasers out of its mouth!)
    if (boss) {
      if (boss.flash > 0) boss.flash--;
      boss.jawOpen = Math.max(0, boss.jawOpen - dt * 2.4);
      boss.x += boss.vx * dt;
      if (boss.x < 32 || boss.x + boss.w > W - 32) boss.vx *= -1;
      boss.fireCd -= dt;
      if (boss.fireCd <= 0) {
        boss.fireCd = Math.max(0.55, 1.15 - wave * 0.04);
        boss.jawOpen = 1.0; // Snap boss jaw WIDE OPEN!
        const mouthX = boss.x + boss.w / 2;
        const mouthY = boss.y + 84;
        [-130, -55, 0, 55, 130].forEach((vx) => {
          enemyBullets.push({ x: mouthX, y: mouthY, vx, vy: 280, col: '#d4ff00' });
        });
        playTone(320, 95, 0.16, 'sawtooth', 0.14);
      }
    }

    // Player bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -12 || b.x < -10 || b.x > W + 10) { bullets.splice(i, 1); continue; }

      let hit = false;
      for (let k = bunkers.length - 1; k >= 0; k--) {
        const bk = bunkers[k];
        if (b.x >= bk.x && b.x <= bk.x + bk.s && b.y >= bk.y && b.y <= bk.y + bk.s) {
          bk.hp--; if (bk.hp <= 0) bunkers.splice(k, 1);
          bullets.splice(i, 1); hit = true; break;
        }
      }
      if (hit) continue;

      if (ufo && b.x >= ufo.x && b.x <= ufo.x + ufo.w && b.y >= ufo.y && b.y <= ufo.y + ufo.h) {
        score += 250;
        spawnExplosion(ufo.x + ufo.w / 2, ufo.y + 10, '#ffd700', 24);
        spawnRandomPowerup(ufo.x + ufo.w / 2, ufo.y + 12);
        ufo = null; bullets.splice(i, 1);
        playTone(520, 1280, 0.22, 'square', 0.16);
        updateHud(); continue;
      }

      if (boss && b.x >= boss.x && b.x <= boss.x + boss.w && b.y >= boss.y && b.y <= boss.y + boss.h) {
        boss.hp--; boss.flash = 4;
        spawnExplosion(b.x, b.y, '#00f0ff', 6);
        bullets.splice(i, 1);
        playTone(230, 140, 0.05, 'square', 0.08);
        if (boss.hp <= 0) {
          score += 600; shakeFrames = 20;
          spawnExplosion(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffd700', 48);
          playNoise(0.45, 0.3, 480);
          spawnRandomPowerup(boss.x + boss.w / 2, boss.y + 60);
          boss = null; updateHud();
        }
        continue;
      }

      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (b.x >= e.x && b.x <= e.x + e.w && b.y >= e.y && b.y <= e.y + e.h) {
          score += e.pts;
          const pal = getEnemyPalette(e.kind);
          spawnExplosion(e.x + e.w / 2, e.y + e.h / 2, pal.P || pal.W, 13);
          if (Math.random() < 0.095) spawnRandomPowerup(e.x + e.w / 2, e.y + e.h / 2);
          enemies.splice(j, 1); bullets.splice(i, 1);
          playNoise(0.09, 0.14, 1300);
          updateHud(); break;
        }
      }
    }

    // Enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.x += eb.vx * dt; eb.y += eb.vy * dt;
      if (eb.y > H + 12) { enemyBullets.splice(i, 1); continue; }

      let hitB = false;
      for (let k = bunkers.length - 1; k >= 0; k--) {
        const bk = bunkers[k];
        if (eb.x >= bk.x - 2 && eb.x <= bk.x + bk.s + 2 && eb.y >= bk.y && eb.y <= bk.y + bk.s) {
          bunkers.splice(k, 1); enemyBullets.splice(i, 1); hitB = true; break;
        }
      }
      if (hitB) continue;

      if (Math.abs(eb.x - player.x) < 20 && Math.abs(eb.y - player.y) < 15) {
        enemyBullets.splice(i, 1);
        hitPlayer();
      }
    }

    // Falling Power-ups
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += 142 * dt;
      if (p.y > H + 20) { powerups.splice(i, 1); continue; }
      if (Math.abs(p.x - player.x) < 28 && Math.abs(p.y - player.y) < 22) {
        score += 75;
        if (p.kind === 'shield') {
          buildBunkers();
          playTone(330, 880, 0.22, 'triangle', 0.18);
        } else if (p.kind === 'emp') {
          triggerEmpNova();
        } else {
          powerMode = p.kind;
          powerTimer = 7.5;
          playTone(440, 1320, 0.2, 'triangle', 0.18);
        }
        powerups.splice(i, 1);
        updateHud();
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    if (enemies.length === 0 && !boss) {
      wave++; score += 180;
      if (wave % 2 === 1) buildBunkers();
      spawnWave(wave);
      playTone(392, 987, 0.28, 'square', 0.16);
      updateHud();
    } else if (powerMode) {
      updateHud();
    }
  }

  function drawColorSprite(grid, x, y, px, palette) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r].charAt(c);
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x + c * px), Math.floor(y + r * px), px, px);
      }
    }
  }

  function drawBossSkull(b) {
    const px = 6;
    const jawDrop = Math.round(b.jawOpen * 16);
    const pal = b.flash > 0
      ? { W: '#ffffff', E: '#ffffff', '0': '#ff005c' }
      : (b.style === 'bunny'
        ? { W: '#fff2fb', E: '#ff0077', '0': '#050509' }
        : (b.style === 'santa'
          ? { W: '#eefbff', E: '#ffd700', '0': '#050509' }
          : (b.style === 'oni'
            ? { W: '#240b10', E: '#ff4400', '0': '#ffaa00' }
            : { W: '#ffd700', E: '#ff005c', '0': '#050509' })));

    // Boss Accessory on top (Bunny Ears / Santa Hat / Oni Horns / Gold Crown)!
    if (b.style === 'bunny') {
      ctx.fillStyle = '#ff4fd8';
      ctx.fillRect(b.x + 24, b.y - 34, 18, 38);
      ctx.fillRect(b.x + 96, b.y - 34, 18, 38);
      ctx.fillStyle = '#fff2fb';
      ctx.fillRect(b.x + 28, b.y - 28, 10, 28);
      ctx.fillRect(b.x + 100, b.y - 28, 10, 28);
    } else if (b.style === 'santa') {
      ctx.fillStyle = '#ff1e42';
      ctx.fillRect(b.x + 30, b.y - 28, 78, 22);
      ctx.fillRect(b.x + 48, b.y - 40, 54, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x + 22, b.y - 8, 94, 12);
      ctx.fillRect(b.x + 102, b.y - 34, 14, 14);
    } else if (b.style === 'oni') {
      ctx.fillStyle = '#ff3300';
      ctx.fillRect(b.x + 10, b.y - 24, 16, 30);
      ctx.fillRect(b.x + 112, b.y - 24, 16, 30);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(b.x + 14, b.y - 18, 8, 18);
      ctx.fillRect(b.x + 116, b.y - 18, 8, 18);
    } else {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(b.x + 34, b.y - 18, 70, 18);
      ctx.fillRect(b.x + 34, b.y - 28, 14, 12);
      ctx.fillRect(b.x + 62, b.y - 30, 14, 14);
      ctx.fillRect(b.x + 90, b.y - 28, 14, 12);
    }

    // Mouth glow when open!
    if (jawDrop > 2) {
      ctx.fillStyle = '#ff005c';
      ctx.fillRect(b.x + 30, b.y + 78, 78, jawDrop + 12);
      ctx.fillStyle = '#d4ff00';
      ctx.fillRect(b.x + 44, b.y + 82, 50, jawDrop + 4);
    }

    drawColorSprite(BOSS_CRANIUM, b.x, b.y, px, pal);
    drawColorSprite(BOSS_JAW, b.x, b.y + BOSS_CRANIUM.length * px + jawDrop, px, pal);

    // HP Bar
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(b.x, b.y - 48, b.w, 8);
    ctx.fillStyle = '#ff005c';
    ctx.fillRect(b.x, b.y - 48, b.w * (b.hp / b.maxHp), 8);
  }

  function render() {
    ctx.save();
    if (shakeFrames > 0) ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8);

    ctx.fillStyle = empFlashFrames > 0 && empFlashFrames % 2 === 0 ? '#0d2638' : '#050509';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = selectedTheme === 'oni' ? 'rgba(255, 68, 0, 0.08)' : 'rgba(0, 240, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Background stars / snow / embers
    bgDots.forEach((st) => {
      ctx.fillStyle = selectedTheme === 'newyear'
        ? 'rgba(225, 250, 255, 0.72)'
        : (selectedTheme === 'oni' ? 'rgba(255, 110, 30, 0.55)' : 'rgba(255, 255, 255, 0.4)');
      ctx.fillRect(st.x, st.y, st.s, st.s);
    });

    // Bunkers
    bunkers.forEach((bk) => {
      let col = '#00f0ff';
      if (selectedTheme === 'newyear') col = bk.bi % 2 === 0 ? '#00ff88' : '#ff1e42';
      else if (selectedTheme === 'bunny') col = '#ff4fd8';
      else if (selectedTheme === 'oni') col = '#ff8800';
      ctx.fillStyle = bk.hp > 1 ? col : 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(bk.x, bk.y, bk.s - 1, bk.s - 1);
    });

    // Custom Mini-Skull Enemies!
    enemies.forEach((e) => {
      const sp = SKULL_SPRITES[e.kind][animFrame];
      const pal = getEnemyPalette(e.kind);
      drawColorSprite(sp, e.x, e.y, 3, pal);
    });

    // Crowned Visor UFO Mega-Skull
    if (ufo) {
      drawColorSprite(UFO_SPRITE, ufo.x, ufo.y, 3, {
        H: '#ffd700', W: '#f4f4f6', E: '#00f0ff', '0': '#050509'
      });
    }

    // Giant Boss Skull!
    if (boss) drawBossSkull(boss);

    // Custom Player Ship!
    if (player.invuln <= 0 || Math.floor(player.invuln * 18) % 2 === 0) {
      const sp = PLAYER_SHIPS[selectedShip] || PLAYER_SHIPS.skull;
      const pal = getShipPalette(selectedShip);
      drawColorSprite(sp, player.x - 22, player.y - 14, 4, pal);
    }

    // Bullets
    bullets.forEach((b) => { ctx.fillStyle = b.col; ctx.fillRect(b.x - 2, b.y - 10, 4, 15); });
    enemyBullets.forEach((eb) => { ctx.fillStyle = eb.col; ctx.fillRect(eb.x - 3, eb.y - 6, 6, 12); });

    // Power-ups
    powerups.forEach((p) => {
      const bgCol = p.kind === 'triple' ? '#d4ff00' : (p.kind === 'rapid' ? '#00f0ff' : (p.kind === 'shield' ? '#10b981' : '#ff005c'));
      const txt = p.kind === 'triple' ? '3X' : (p.kind === 'rapid' ? '⚡' : (p.kind === 'shield' ? '🛡' : 'EMP'));
      ctx.fillStyle = bgCol;
      ctx.fillRect(p.x - 16, p.y - 10, 32, 20);
      ctx.fillStyle = p.kind === 'emp' ? '#ffffff' : '#050509';
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(txt, p.x, p.y + 4);
    });

    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Controls + Customization Pickers
  document.querySelectorAll('[data-ship]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ship]').forEach((b) => b.classList.remove('pick-active'));
      btn.classList.add('pick-active');
      selectedShip = btn.dataset.ship;
    });
  });

  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-theme]').forEach((b) => b.classList.remove('pick-active'));
      btn.classList.add('pick-active');
      selectedTheme = btn.dataset.theme;
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') keys.left = true;
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') keys.right = true;
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); keys.fire = true; }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') keys.left = false;
    if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') keys.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp') keys.fire = false;
  });

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointerTargetX = ((e.clientX - rect.left) / rect.width) * W;
  }
  canvas.addEventListener('pointerdown', (e) => { pointerActive = true; setPointer(e); });
  canvas.addEventListener('pointermove', (e) => { if (pointerActive) setPointer(e); });
  window.addEventListener('pointerup', () => { pointerActive = false; });

  btnPlay.addEventListener('click', startGame);
  btnMute.addEventListener('click', () => {
    isMuted = !isMuted;
    btnMute.textContent = isMuted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
  });

  hiEl.textContent = String(hiScore);

  let lastMs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
