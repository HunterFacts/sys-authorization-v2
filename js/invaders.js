/* ==========================================================================
   PERMSEC INVADERS — Cyberpunk Pixel Space Invaders Arcade Engine
   Destructible pixel bunkers, 3 animated enemy types, accelerating march,
   UFO bonus, Triple-Laser power-ups, Boss waves & procedural 8-bit Web Audio!
   ========================================================================== */

(function () {
  'use strict';

  const W = 800;
  const H = 600;
  const STORAGE_KEY = 'permsec_invaders_hi_v1';

  // Crisp 2-frame pixel sprites (11x8 / 12x8)
  const SPRITES = {
    drone: [
      [
        '....111....',
        '..1111111..',
        '.110111011.',
        '11111111111',
        '11011111011',
        '..1000001..',
        '.10.111.01.',
        '10.......01'
      ],
      [
        '....111....',
        '..1111111..',
        '.110111011.',
        '11111111111',
        '11011111011',
        '.10.000.01.',
        '10..111..01',
        '..10...01..'
      ]
    ],
    skullBot: [
      [
        '..1111111..',
        '.111111111.',
        '11001110011',
        '11001110011',
        '11111011111',
        '.111111111.',
        '..1010101..',
        '.1..1.1..1.'
      ],
      [
        '..1111111..',
        '.111111111.',
        '11001110011',
        '11001110011',
        '11111011111',
        '.111111111.',
        '.1.10101.1.',
        '1.........1'
      ]
    ],
    spider: [
      [
        '..1.....1..',
        '...1...1...',
        '..1111111..',
        '.110111011.',
        '11111111111',
        '1.1111111.1',
        '1.1.....1.1',
        '...11.11...'
      ],
      [
        '..1.....1..',
        '1..1...1..1',
        '1.1111111.1',
        '11101110111',
        '11111111111',
        '.111111111.',
        '..1.....1..',
        '.1.......1.'
      ]
    ],
    ufo: [
      '....11111111....',
      '..111111111111..',
      '.11011011011011.',
      '1111111111111111',
      '..111..11..111..'
    ],
    player: [
      '.....1.....',
      '....111....',
      '....111....',
      '.111111111.',
      '11111111111',
      '11111111111'
    ]
  };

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
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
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
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(freq, audioCtx.currentTime);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(audioCtx.destination);
    src.start();
  }

  // Game State
  let running = false;
  let score = 0;
  let hiScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  let wave = 1;
  let lives = 3;
  let shakeFrames = 0;
  let animFrame = 0;
  let marchDir = 1;
  let marchTimer = 0;
  let ufoTimer = 9;
  let powerMode = null; // null | 'triple' | 'rapid'
  let powerTimer = 0;

  let player = { x: W / 2, y: H - 46, w: 44, h: 24, cooldown: 0, invuln: 0 };
  let enemies = [];
  let boss = null;
  let bunkers = [];
  let bullets = [];
  let enemyBullets = [];
  let particles = [];
  let powerups = [];
  let ufo = null;
  let stars = [];

  for (let i = 0; i < 75; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      s: Math.random() < 0.3 ? 2 : 1,
      sp: 10 + Math.random() * 26,
      col: Math.random() < 0.2 ? '#00f0ff' : (Math.random() < 0.2 ? '#ff005c' : 'rgba(255,255,255,0.45)')
    });
  }

  // Input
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
    const positions = [130, 300, 470, 640];
    positions.forEach((cx) => {
      const startX = cx - (shape[0].length * block) / 2;
      const startY = H - 122;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] === '1') {
            bunkers.push({ x: startX + c * block, y: startY + r * block, s: block, hp: 2 });
          }
        }
      }
    });
  }

  function spawnWave(waveNum) {
    enemies = [];
    boss = null;
    bullets = [];
    enemyBullets = [];
    powerups = [];
    marchDir = 1;
    marchTimer = 0;

    // Every 3rd wave -> Giant myOS Core Boss + Escort Drones!
    if (waveNum % 3 === 0) {
      boss = {
        x: W / 2 - 75,
        y: 78,
        w: 150,
        h: 72,
        hp: 24 + waveNum * 6,
        maxHp: 24 + waveNum * 6,
        vx: 145 + waveNum * 12,
        fireCd: 1.0,
        flash: 0
      };
      for (let c = 0; c < 6; c++) {
        enemies.push({
          x: 150 + c * 92,
          y: 185,
          w: 33,
          h: 24,
          type: 'drone',
          pts: 30,
          color: '#00f0ff'
        });
      }
      return;
    }

    const rows = 5;
    const cols = 10;
    const gapX = 58;
    const gapY = 44;
    const startX = 112;
    const startY = 74 + Math.min(48, (waveNum - 1) * 10);

    for (let r = 0; r < rows; r++) {
      let type = 'spider';
      let color = '#d4ff00';
      let pts = 10;
      if (r === 0) { type = 'drone'; color = '#ff005c'; pts = 30; }
      else if (r <= 2) { type = 'skullBot'; color = '#00f0ff'; pts = 20; }

      for (let c = 0; c < cols; c++) {
        enemies.push({
          x: startX + c * gapX,
          y: startY + r * gapY,
          w: 33,
          h: 24,
          type,
          pts,
          color
        });
      }
    }
  }

  function spawnExplosion(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 190;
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
      powerEl.textContent = `${powerMode === 'triple' ? '✦ TRIPLE' : '⚡ RAPID'} ${powerTimer.toFixed(1)}с`;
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
    overlayTitle.textContent = 'SYSTEM OVERRUN!';
    overlayDesc.textContent = `Волна ${wave} • Счёт: ${score} • Рекорд: ${hiScore}. Попробуешь ещё раз?`;
    btnPlay.textContent = '⚡ ИГРАТЬ ЗАНОВО';
    overlay.classList.remove('hidden');
  }

  function firePlayerShot() {
    const cd = powerMode === 'rapid' ? 0.11 : 0.24;
    player.cooldown = cd;
    playTone(880, 260, 0.08, 'square', 0.11);

    if (powerMode === 'triple') {
      bullets.push({ x: player.x, y: player.y - 16, vx: 0, vy: -560, col: '#d4ff00' });
      bullets.push({ x: player.x - 10, y: player.y - 12, vx: -110, vy: -540, col: '#00f0ff' });
      bullets.push({ x: player.x + 10, y: player.y - 12, vx: 110, vy: -540, col: '#ff005c' });
    } else {
      bullets.push({ x: player.x, y: player.y - 16, vx: 0, vy: -560, col: '#00f0ff' });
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
    stars.forEach((st) => {
      st.y += st.sp * dt;
      if (st.y > H) { st.y = 0; st.x = Math.random() * W; }
    });

    if (!running) return;

    if (shakeFrames > 0) shakeFrames--;
    if (player.invuln > 0) player.invuln -= dt;
    if (player.cooldown > 0) player.cooldown -= dt;
    if (powerTimer > 0) {
      powerTimer -= dt;
      if (powerTimer <= 0) powerMode = null;
    }

    // Player movement
    const speed = 380;
    if (keys.left) player.x -= speed * dt;
    if (keys.right) player.x += speed * dt;
    if (pointerActive) {
      const diff = pointerTargetX - player.x;
      player.x += Math.sign(diff) * Math.min(Math.abs(diff), speed * 1.45 * dt);
    }
    player.x = Math.max(28, Math.min(W - 28, player.x));

    if ((keys.fire || pointerActive) && player.cooldown <= 0) {
      firePlayerShot();
    }

    // UFO bonus spawner
    ufoTimer -= dt;
    if (!ufo && ufoTimer <= 0) {
      const fromLeft = Math.random() > 0.5;
      ufo = { x: fromLeft ? -56 : W + 10, y: 36, w: 48, h: 16, vx: fromLeft ? 145 : -145 };
      ufoTimer = 15 + Math.random() * 10;
      playTone(620, 920, 0.18, 'sine', 0.08);
    }
    if (ufo) {
      ufo.x += ufo.vx * dt;
      if (ufo.x < -70 || ufo.x > W + 70) ufo = null;
    }

    // March enemy formation (speeds up dynamically like classic Space Invaders!)
    if (enemies.length > 0) {
      const ratio = enemies.length / 50;
      const stepDelay = Math.max(0.085, (0.58 * ratio + 0.07) / (1 + (wave - 1) * 0.14));
      marchTimer += dt;
      if (marchTimer >= stepDelay) {
        marchTimer = 0;
        animFrame = 1 - animFrame;
        playTone(MARCH_NOTES[marchNoteIdx % 4], MARCH_NOTES[marchNoteIdx % 4] * 0.92, 0.07, 'triangle', 0.13);
        marchNoteIdx++;

        let hitWall = false;
        const stepX = 14 * marchDir;
        for (const e of enemies) {
          if (e.x + stepX < 24 || e.x + e.w + stepX > W - 24) {
            hitWall = true;
            break;
          }
        }
        if (hitWall) {
          marchDir *= -1;
          for (const e of enemies) {
            e.y += 22;
            if (e.y + e.h >= player.y - 12) {
              endGame();
              return;
            }
          }
        } else {
          for (const e of enemies) e.x += stepX;
        }
      }

      // Enemy fire
      const fireProb = (0.75 + wave * 0.25) * dt;
      if (Math.random() < fireProb) {
        const shooter = enemies[Math.floor(Math.random() * enemies.length)];
        enemyBullets.push({
          x: shooter.x + shooter.w / 2,
          y: shooter.y + shooter.h,
          vx: 0,
          vy: 235 + wave * 20,
          col: '#ff005c'
        });
      }
    }

    // Boss wave AI
    if (boss) {
      if (boss.flash > 0) boss.flash--;
      boss.x += boss.vx * dt;
      if (boss.x < 34 || boss.x + boss.w > W - 34) boss.vx *= -1;
      boss.fireCd -= dt;
      if (boss.fireCd <= 0) {
        boss.fireCd = Math.max(0.45, 1.05 - wave * 0.05);
        const cx = boss.x + boss.w / 2;
        [-115, 0, 115].forEach((vx) => {
          enemyBullets.push({ x: cx, y: boss.y + boss.h, vx, vy: 285, col: '#d4ff00' });
        });
        playTone(300, 120, 0.12, 'sawtooth', 0.1);
      }
    }

    // Player bullets collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -12 || b.x < -10 || b.x > W + 10) {
        bullets.splice(i, 1);
        continue;
      }

      // Bunker hit
      let hit = false;
      for (let k = bunkers.length - 1; k >= 0; k--) {
        const bk = bunkers[k];
        if (b.x >= bk.x && b.x <= bk.x + bk.s && b.y >= bk.y && b.y <= bk.y + bk.s) {
          bk.hp--;
          if (bk.hp <= 0) bunkers.splice(k, 1);
          bullets.splice(i, 1);
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // UFO hit
      if (ufo && b.x >= ufo.x && b.x <= ufo.x + ufo.w && b.y >= ufo.y && b.y <= ufo.y + ufo.h) {
        score += 200;
        spawnExplosion(ufo.x + ufo.w / 2, ufo.y + 8, '#d4ff00', 22);
        powerups.push({ x: ufo.x + ufo.w / 2, y: ufo.y + 10, kind: Math.random() > 0.5 ? 'triple' : 'rapid' });
        ufo = null;
        bullets.splice(i, 1);
        playTone(520, 1240, 0.22, 'square', 0.16);
        updateHud();
        continue;
      }

      // Boss hit
      if (boss && b.x >= boss.x && b.x <= boss.x + boss.w && b.y >= boss.y && b.y <= boss.y + boss.h) {
        boss.hp--;
        boss.flash = 4;
        spawnExplosion(b.x, b.y, '#00f0ff', 6);
        bullets.splice(i, 1);
        playTone(220, 140, 0.05, 'square', 0.08);
        if (boss.hp <= 0) {
          score += 500;
          shakeFrames = 18;
          spawnExplosion(boss.x + boss.w / 2, boss.y + boss.h / 2, '#d4ff00', 40);
          playNoise(0.4, 0.28, 520);
          boss = null;
          updateHud();
        }
        continue;
      }

      // Enemy hit
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (b.x >= e.x && b.x <= e.x + e.w && b.y >= e.y && b.y <= e.y + e.h) {
          score += e.pts;
          spawnExplosion(e.x + e.w / 2, e.y + e.h / 2, e.color, 12);
          if (Math.random() < 0.08) {
            powerups.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, kind: Math.random() > 0.5 ? 'triple' : 'rapid' });
          }
          enemies.splice(j, 1);
          bullets.splice(i, 1);
          playNoise(0.09, 0.14, 1300);
          updateHud();
          break;
        }
      }
    }

    // Enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (eb.y > H + 12) {
        enemyBullets.splice(i, 1);
        continue;
      }

      // Bunker hit
      let hitB = false;
      for (let k = bunkers.length - 1; k >= 0; k--) {
        const bk = bunkers[k];
        if (eb.x >= bk.x - 2 && eb.x <= bk.x + bk.s + 2 && eb.y >= bk.y && eb.y <= bk.y + bk.s) {
          bunkers.splice(k, 1);
          enemyBullets.splice(i, 1);
          hitB = true;
          break;
        }
      }
      if (hitB) continue;

      // Player hit
      if (Math.abs(eb.x - player.x) < 20 && Math.abs(eb.y - player.y) < 14) {
        enemyBullets.splice(i, 1);
        hitPlayer();
      }
    }

    // Falling power-ups
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += 140 * dt;
      if (p.y > H + 20) { powerups.splice(i, 1); continue; }
      if (Math.abs(p.x - player.x) < 28 && Math.abs(p.y - player.y) < 22) {
        powerMode = p.kind;
        powerTimer = 7.5;
        score += 50;
        playTone(440, 1320, 0.2, 'triangle', 0.18);
        powerups.splice(i, 1);
        updateHud();
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Wave cleared!
    if (enemies.length === 0 && !boss) {
      wave++;
      score += 150;
      if (wave % 2 === 1) buildBunkers();
      spawnWave(wave);
      playTone(392, 987, 0.28, 'square', 0.16);
      updateHud();
    } else if (powerMode) {
      updateHud();
    }
  }

  function drawSprite(grid, x, y, px, color) {
    ctx.fillStyle = color;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === '1') {
          ctx.fillRect(Math.floor(x + c * px), Math.floor(y + r * px), px, px);
        }
      }
    }
  }

  function render() {
    ctx.save();
    if (shakeFrames > 0) {
      ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8);
    }

    ctx.fillStyle = '#050509';
    ctx.fillRect(0, 0, W, H);

    // Subtle cyber grid + stars
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    stars.forEach((st) => {
      ctx.fillStyle = st.col;
      ctx.fillRect(st.x, st.y, st.s, st.s);
    });

    // Bunkers
    bunkers.forEach((bk) => {
      ctx.fillStyle = bk.hp > 1 ? '#00f0ff' : 'rgba(0, 240, 255, 0.45)';
      ctx.fillRect(bk.x, bk.y, bk.s - 1, bk.s - 1);
    });

    // Enemies
    enemies.forEach((e) => {
      const sp = SPRITES[e.type][animFrame];
      ctx.globalAlpha = 0.35;
      drawSprite(sp, e.x - 2, e.y, 3, '#ff005c');
      drawSprite(sp, e.x + 2, e.y, 3, '#00f0ff');
      ctx.globalAlpha = 1;
      drawSprite(sp, e.x, e.y, 3, e.color);
    });

    // UFO
    if (ufo) {
      drawSprite(SPRITES.ufo, ufo.x, ufo.y, 3, '#d4ff00');
    }

    // Boss
    if (boss) {
      ctx.fillStyle = boss.flash > 0 ? '#ffffff' : '#ff005c';
      ctx.fillRect(boss.x, boss.y, boss.w, boss.h);
      ctx.fillStyle = '#050509';
      ctx.fillRect(boss.x + 12, boss.y + 12, boss.w - 24, boss.h - 24);
      ctx.fillStyle = '#d4ff00';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('myOS CORE BOSS', boss.x + boss.w / 2, boss.y + 42);
      // HP Bar
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(boss.x, boss.y - 14, boss.w, 8);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(boss.x, boss.y - 14, boss.w * (boss.hp / boss.maxHp), 8);
    }

    // Player
    if (player.invuln <= 0 || Math.floor(player.invuln * 18) % 2 === 0) {
      const px = player.x - 22;
      const py = player.y - 12;
      drawSprite(SPRITES.player, px - 2, py, 4, '#ff005c');
      drawSprite(SPRITES.player, px + 2, py, 4, '#00f0ff');
      drawSprite(SPRITES.player, px, py, 4, '#ffffff');
    }

    // Bullets
    bullets.forEach((b) => {
      ctx.fillStyle = b.col;
      ctx.fillRect(b.x - 2, b.y - 10, 4, 14);
    });
    enemyBullets.forEach((eb) => {
      ctx.fillStyle = eb.col;
      ctx.fillRect(eb.x - 3, eb.y - 6, 6, 12);
    });

    // Power-ups
    powerups.forEach((p) => {
      ctx.fillStyle = p.kind === 'triple' ? '#d4ff00' : '#00f0ff';
      ctx.fillRect(p.x - 14, p.y - 10, 28, 20);
      ctx.fillStyle = '#050509';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.kind === 'triple' ? '3X' : '⚡', p.x, p.y + 4);
    });

    // Particles
    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Controls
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
