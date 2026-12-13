/* ==========================================================================
   PERMSEC DEFUSE MINI-GAME — "ОБЕЗВРЕДЬ PERMSEC ЗА 30 СЕКУНД"
   Fast-paced cyber-punk reflex game layered right over the laughing skull!
   Neutralize 12 PermSec Hijack Nodes before time expires, dodge skull traps
   (-2.5s), grab +3s bonus nodes, and smash myOS interference popups!
   ========================================================================== */

(function (global) {
  'use strict';

  const TARGET_GOAL = 12;
  const START_TIME_SEC = 30.0;

  const NODE_CODES = ['0xA4', '0x7F', '0xE2', '0x1C', '0x9B', '0xF0', '0x3D', '0xC8', '0x55', '0xD1'];

  const TRAP_LABELS = [
    { head: '💀 ЛОВУШКА', sub: 'НЕ ЖМИ!' },
    { head: '⚠ PERMSEC.EXE', sub: 'ОБМАНКА!' },
    { head: '💀 ХА-ХА!', sub: 'МИМО!' }
  ];

  const TRAP_TAUNTS = [
    'ХА-ХА! ПОПАЛСЯ! -2.5с',
    'ЛОВУШКА PERMSEC! -2.5с',
    'ЧЕРЕП СМЕЁТСЯ НАД ТОБОЙ! -2.5с',
    'НЕ ТУДА ЖМЁШЬ! -2.5с'
  ];

  const BLOCKER_TITLES = [
    '⚠ ПОМЕХИ myOS // ОШИБКА 0x09',
    '💀 PERMSEC БЛОКИРУЕТ ЭКРАН!',
    '⚠ КРИТИЧЕСКОЕ ОКНО myOS 2.0'
  ];

  class PermSecDefuseGame {
    constructor(opts) {
      this.layer = opts.layer;
      this.arena = opts.arena;
      this.timerEl = opts.timerEl;
      this.progressEl = opts.progressEl;
      this.progressFillEl = opts.progressFillEl;
      this.scoreEl = opts.scoreEl;
      this.comboEl = opts.comboEl;
      this.tauntEl = opts.tauntEl;

      this.resultModal = opts.resultModal;
      this.resultBadge = opts.resultBadge;
      this.resultTitle = opts.resultTitle;
      this.resultDesc = opts.resultDesc;
      this.resultStats = opts.resultStats;
      this.resultPrankBox = opts.resultPrankBox;
      this.resultPrankText = opts.resultPrankText;

      this.audio = opts.audio;
      this.skull = opts.skull;
      this.bg = opts.bg;
      this.onShake = opts.onShake;
      this.onLog = opts.onLog;
      this.onEnd = opts.onEnd;
      this.onResult = opts.onResult;

      this.prankData = opts.prankData || null;
      this.targetGoal = opts.targetGoal || TARGET_GOAL;
      this.startTimeSec = opts.startTimeSec || START_TIME_SEC;
      this.spawnIntervalMs = opts.spawnIntervalMs || 620;
      this.lifetimeMult = opts.lifetimeMult || 1.0;

      this.isRunning = false;
      this.timeLeft = this.startTimeSec;
      this.defused = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.hits = 0;
      this.mistakes = 0;
      this.lastTickSec = 30;
      this.wave4Triggered = false;
      this.wave8Triggered = false;

      this.tickInterval = null;
      this.spawnInterval = null;
      this.tauntTimer = null;
      this.activeNodes = new Set();
      this.activeBlockers = new Set();
    }

    setPrankData(data) {
      this.prankData = data;
    }

    configure(cfg = {}) {
      if (cfg.targetGoal) this.targetGoal = cfg.targetGoal;
      if (cfg.startTimeSec) this.startTimeSec = cfg.startTimeSec;
      if (cfg.spawnIntervalMs) this.spawnIntervalMs = cfg.spawnIntervalMs;
      if (cfg.lifetimeMult) this.lifetimeMult = cfg.lifetimeMult;
    }

    start(cfg) {
      if (cfg) this.configure(cfg);
      this.stop(true);
      this.isRunning = true;
      this.timeLeft = this.startTimeSec;
      this.defused = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.hits = 0;
      this.mistakes = 0;
      this.lastTickSec = Math.ceil(this.startTimeSec);
      this.wave4Triggered = false;
      this.wave8Triggered = false;

      this.resultModal.classList.add('hidden');
      this.layer.classList.remove('hidden');
      this.arena.innerHTML = '';
      this._updateHud();

      const targetName = this.prankData && this.prankData.name ? `${this.prankData.name}, ` : '';
      this._showTaunt(`${targetName}ОБЕЗВРЕДЬ ${this.targetGoal} ГОЛУБЫХ УЗЛОВ! ИЗБЕГАЙ КРАСНЫХ ЛОВУШЕК!`, 'info');
      if (this.onLog) {
        this.onLog({ cls: 'log-crit', text: `[!!] ПРОТОКОЛ УДАЛЕНИЯ myOS: ${this.startTimeSec} СЕК!` });
      }

      this.audio.playGlitchHit(false);
      this.skull.triggerGlitch(0.95, 'laugh');

      // Spawn initial pair of target nodes immediately so action starts at second 0!
      this._spawnNode('target');
      setTimeout(() => {
        if (this.isRunning) this._spawnNode('target');
      }, 280);

      let lastMs = performance.now();
      this.tickInterval = setInterval(() => {
        if (!this.isRunning) return;
        const now = performance.now();
        const dt = (now - lastMs) / 1000;
        lastMs = now;

        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this._updateHud();

        const wholeSec = Math.ceil(this.timeLeft);
        if (wholeSec !== this.lastTickSec && wholeSec > 0 && wholeSec <= 10) {
          this.lastTickSec = wholeSec;
          this.audio.playCountdownTick(wholeSec <= 5);
          if (wholeSec <= 5) {
            this.skull.triggerGlitch(0.75, 'laugh');
          }
        }

        if (this.timeLeft <= 0) {
          this._finish(false);
        }
      }, 50);

      // Adaptive dynamic spawner
      this.spawnInterval = setInterval(() => {
        if (!this.isRunning) return;

        // Guarantee at least 1-2 target nodes on screen at all times
        const targetCount = this._countNodesByType('target');
        const trapCount = this._countNodesByType('trap');

        if (targetCount < 2) {
          this._spawnNode('target');
        } else if (targetCount < 3 && Math.random() < 0.45) {
          this._spawnNode('target');
        }

        // Spawn skull decoy traps to keep tension high
        const maxTraps = this.defused >= 6 ? 3 : 2;
        if (trapCount < maxTraps && Math.random() < (0.48 + this.defused * 0.03)) {
          this._spawnNode('trap');
        }

        // Occasional golden +3s bonus node when timer drops below 23s
        if (this.timeLeft < 23 && this._countNodesByType('bonus') === 0 && Math.random() < 0.16) {
          this._spawnNode('bonus');
        }
      }, this.spawnIntervalMs);
    }

    stop(silent = false) {
      this.isRunning = false;
      if (this.tickInterval) {
        clearInterval(this.tickInterval);
        this.tickInterval = null;
      }
      if (this.spawnInterval) {
        clearInterval(this.spawnInterval);
        this.spawnInterval = null;
      }
      if (this.tauntTimer) {
        clearTimeout(this.tauntTimer);
        this.tauntTimer = null;
      }

      this.activeNodes.forEach((n) => {
        if (n.timer) clearTimeout(n.timer);
      });
      this.activeNodes.clear();
      this.activeBlockers.clear();
      this.arena.innerHTML = '';

      if (!silent) {
        this.layer.classList.add('hidden');
        this.resultModal.classList.add('hidden');
        if (typeof this.onEnd === 'function') this.onEnd();
      }
    }

    _countNodesByType(type) {
      let count = 0;
      this.activeNodes.forEach((n) => {
        if (n.type === type) count++;
      });
      return count;
    }

    _spawnNode(type) {
      if (!this.isRunning) return;

      const W = Math.max(320, window.innerWidth || 1280);
      const H = Math.max(480, window.innerHeight || 720);
      const nodeW = type === 'bonus' ? 142 : 162;
      const nodeH = 66;

      // Safe playfield margins keeping away from top HUD & bottom control bar
      const minX = 24;
      const maxX = Math.max(minX + 20, W - nodeW - 24);
      const minY = 128;
      const maxY = Math.max(minY + 20, H - nodeH - 122);

      // Try up to 8 positions to avoid stacking directly on top of another active node
      let x = minX + Math.random() * (maxX - minX);
      let y = minY + Math.random() * (maxY - minY);
      for (let attempt = 0; attempt < 8; attempt++) {
        const cx = minX + Math.random() * (maxX - minX);
        const cy = minY + Math.random() * (maxY - minY);
        let overlaps = false;
        this.activeNodes.forEach((other) => {
          if (Math.abs(other.x - cx) < nodeW * 0.9 && Math.abs(other.y - cy) < nodeH * 1.05) {
            overlaps = true;
          }
        });
        if (!overlaps) {
          x = cx;
          y = cy;
          break;
        }
      }

      const baseLife = type === 'bonus'
        ? 2100
        : (type === 'trap' ? 2800 : Math.max(1750, 3250 - this.defused * 78));
      const lifetimeMs = Math.max(1250, Math.round(baseLife * this.lifetimeMult));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `game-node node-${type}`;
      btn.style.left = `${Math.floor(x)}px`;
      btn.style.top = `${Math.floor(y)}px`;
      btn.style.setProperty('--life', `${lifetimeMs}ms`);

      if (type === 'target') {
        const code = NODE_CODES[Math.floor(Math.random() * NODE_CODES.length)];
        btn.innerHTML =
          `<span class="node-head">⚡ УЗЕЛ ${code}</span>` +
          `<span class="node-sub">ОБЕЗВРЕДИТЬ</span>` +
          `<span class="node-life"></span>`;
      } else if (type === 'trap') {
        const t = TRAP_LABELS[Math.floor(Math.random() * TRAP_LABELS.length)];
        btn.innerHTML =
          `<span class="node-head">${t.head}</span>` +
          `<span class="node-sub">${t.sub}</span>` +
          `<span class="node-life"></span>`;
      } else {
        btn.innerHTML =
          `<span class="node-head">★ +3.0 СЕК</span>` +
          `<span class="node-sub">БОНУС ЯДРА</span>` +
          `<span class="node-life"></span>`;
      }

      const entry = { el: btn, type, x, y, timer: null };
      this.activeNodes.add(entry);

      const removeEntry = (expired) => {
        if (!this.activeNodes.has(entry)) return;
        this.activeNodes.delete(entry);
        if (entry.timer) clearTimeout(entry.timer);
        if (btn.parentNode) btn.parentNode.removeChild(btn);

        if (expired && type === 'target' && this.isRunning) {
          this.combo = 0;
          this._updateHud();
        }
      };

      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (!this.isRunning) return;
        this._handleNodeClick(entry, x + nodeW / 2, y);
        removeEntry(false);
      });

      this.arena.appendChild(btn);
      entry.timer = setTimeout(() => removeEntry(true), lifetimeMs);
    }

    _handleNodeClick(entry, fxX, fxY) {
      if (entry.type === 'target') {
        this.defused++;
        this.hits++;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const pts = 100 + this.combo * 25;
        this.score += pts;

        this.audio.playDefuseHit(this.combo);
        this.skull.triggerGlitch(0.9, 'scream');
        this.bg.pulse(0.75);
        this._spawnFloatingPop(fxX, fxY, `+${pts}`, 'pop-ok');

        if (this.onLog) {
          this.onLog({ cls: 'log-ok', text: `[OK] Узел обезврежен (${this.defused}/${this.targetGoal})` });
        }

        // Boss interference waves at 1/3 and 2/3 progress!
        const wave1At = Math.max(3, Math.floor(this.targetGoal / 3));
        const wave2At = Math.max(6, Math.floor((this.targetGoal * 2) / 3));
        if (this.defused === wave1At && !this.wave4Triggered) {
          this.wave4Triggered = true;
          this._triggerBossInterference(2);
        } else if (this.defused === wave2At && !this.wave8Triggered) {
          this.wave8Triggered = true;
          this._triggerBossInterference(3);
        }

        this._updateHud();
        if (this.defused >= this.targetGoal) {
          this._finish(true);
        } else {
          // Spawn a fresh target briskly to keep snappy arcade flow
          setTimeout(() => {
            if (this.isRunning && this._countNodesByType('target') < 2) {
              this._spawnNode('target');
            }
          }, 160);
        }
      } else if (entry.type === 'trap') {
        this.mistakes++;
        this.combo = 0;
        this.timeLeft = Math.max(0, this.timeLeft - 2.5);

        this.audio.playTrapLaugh();
        this.skull.triggerGlitch(1.25, 'laugh');
        this.bg.pulse(1.2);
        if (this.onShake) this.onShake(true);

        const taunt = TRAP_TAUNTS[Math.floor(Math.random() * TRAP_TAUNTS.length)];
        this._showTaunt(taunt, 'danger');
        this._spawnFloatingPop(fxX, fxY, '-2.5с!', 'pop-bad');

        if (this.onLog) {
          this.onLog({ cls: 'log-crit', text: '[!!] ЛОВУШКА PERMSEC! ШТРАФ -2.5с' });
        }
        this._updateHud();
      } else if (entry.type === 'bonus') {
        this.hits++;
        this.timeLeft = Math.min(35, this.timeLeft + 3.0);
        this.score += 250;

        this.audio.playBonusHit();
        this._showTaunt('⚡ ПЕРЕХВАТ ЯДРА! +3.0 СЕКУНДЫ!', 'bonus');
        this._spawnFloatingPop(fxX, fxY, '+3.0с!', 'pop-bonus');
        this._updateHud();
      }
    }

    _triggerBossInterference(count) {
      this.audio.playGlitchHit(true);
      this.skull.triggerGlitch(1.3, 'laugh');
      if (this.onShake) this.onShake(true);
      this._showTaunt('⚠ ЧЕРЕП ЗЛИТСЯ! ЗАКРОЙ ОКНА ПОМЕХ myOS!', 'danger');

      const W = Math.max(320, window.innerWidth || 1280);
      const H = Math.max(480, window.innerHeight || 720);

      for (let i = 0; i < count; i++) {
        const bw = Math.min(W - 40, 290);
        const bh = 128;
        const bx = Math.max(20, Math.min(W - bw - 20, W * (0.24 + i * 0.22) + (Math.random() - 0.5) * 90));
        const by = Math.max(130, Math.min(H - bh - 120, H * (0.3 + (i % 2) * 0.2) + (Math.random() - 0.5) * 70));

        const win = document.createElement('div');
        win.className = 'game-blocker';
        win.style.left = `${Math.floor(bx)}px`;
        win.style.top = `${Math.floor(by)}px`;
        const title = BLOCKER_TITLES[i % BLOCKER_TITLES.length];
        win.innerHTML =
          `<div class="blocker-bar"><span>${title}</span><button type="button" class="blocker-x">✕</button></div>` +
          `<div class="blocker-body">` +
          `<p>Доступ к узлу перекрыт. Закройте окно для продолжения!</p>` +
          `<button type="button" class="blocker-close-btn">✕ ЗАКРЫТЬ (+50)</button>` +
          `</div>`;

        const closeWin = (e) => {
          e.stopPropagation();
          if (!this.activeBlockers.has(win)) return;
          this.activeBlockers.delete(win);
          if (win.parentNode) win.parentNode.removeChild(win);
          this.audio.playPopupClose();
          this.score += 50;
          this._spawnFloatingPop(bx + bw / 2, by + 20, '+50', 'pop-ok');
          this._updateHud();
        };

        win.querySelector('.blocker-x').addEventListener('pointerdown', closeWin);
        win.querySelector('.blocker-close-btn').addEventListener('pointerdown', closeWin);
        this.activeBlockers.add(win);
        this.arena.appendChild(win);
      }
    }

    _spawnFloatingPop(x, y, text, cls) {
      const el = document.createElement('div');
      el.className = `game-float-pop ${cls}`;
      el.textContent = text;
      el.style.left = `${Math.floor(x)}px`;
      el.style.top = `${Math.floor(y)}px`;
      this.arena.appendChild(el);
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 680);
    }

    _showTaunt(text, kind) {
      if (!this.tauntEl) return;
      if (this.tauntTimer) clearTimeout(this.tauntTimer);
      this.tauntEl.textContent = text;
      this.tauntEl.className = `game-taunt show taunt-${kind || 'info'}`;
      this.tauntTimer = setTimeout(() => {
        this.tauntEl.classList.remove('show');
      }, 2100);
    }

    _updateHud() {
      const t = this.timeLeft.toFixed(1);
      this.timerEl.textContent = `${t}с`;
      this.timerEl.classList.toggle('timer-urgent', this.timeLeft <= 8.0);

      const pct = Math.min(100, Math.round((this.defused / this.targetGoal) * 100));
      this.progressEl.textContent = `${this.defused} / ${this.targetGoal}`;
      this.progressFillEl.style.width = `${pct}%`;

      this.scoreEl.textContent = String(this.score);
      this.comboEl.textContent = `x${Math.max(1, this.combo)}`;
    }

    _finish(won) {
      this.isRunning = false;
      if (this.tickInterval) clearInterval(this.tickInterval);
      if (this.spawnInterval) clearInterval(this.spawnInterval);
      this.tickInterval = null;
      this.spawnInterval = null;

      this.activeNodes.forEach((n) => {
        if (n.timer) clearTimeout(n.timer);
      });
      this.activeNodes.clear();
      this.activeBlockers.clear();
      this.arena.innerHTML = '';

      const totalClicks = this.hits + this.mistakes;
      const accuracy = totalClicks > 0 ? Math.round((this.hits / totalClicks) * 100) : 100;
      const timeBonus = won ? Math.round(this.timeLeft * 40) : 0;
      const finalScore = this.score + timeBonus;

      this.resultModal.classList.remove('hidden', 'result-win', 'result-lose');
      this.resultModal.classList.add(won ? 'result-win' : 'result-lose');

      if (won) {
        this.audio.playVictoryFanfare();
        this.skull.triggerGlitch(1.2, 'glitch');
        this.resultBadge.textContent = '✓ СИСТЕМА СПАСЕНА // myOS 2.0';
        this.resultTitle.textContent = 'PERMSEC ОБЕЗВРЕЖЕН!';
        this.resultDesc.textContent =
          `Ты успел отключить все ${this.targetGoal} узлов за ${(this.startTimeSec - this.timeLeft).toFixed(1)} сек и остановил перехват!`;
        if (this.onLog) {
          this.onLog({ cls: 'log-ok', text: `[OK] УГРОЗА ОБЕЗВРЕЖЕНА! СЧЁТ: ${finalScore}` });
        }
      } else {
        this.audio.playSkullChatter('laugh');
        this.skull.triggerGlitch(1.35, 'laugh');
        if (this.onShake) this.onShake(true);
        this.resultBadge.textContent = '✕ ВРЕМЯ ВЫШЛО // OVERRIDE COMPLETE';
        this.resultTitle.textContent = 'СИСТЕМА ЗАХВАЧЕНА!';
        this.resultDesc.textContent =
          `Череп оказался быстрее! Обезврежено ${this.defused} из ${this.targetGoal} узлов. Попробуешь реванш?`;
        if (this.onLog) {
          this.onLog({ cls: 'log-crit', text: `[!!] ВРЕМЯ ВЫШЛО! PERMSEC ПОБЕДИЛ (${this.defused}/${this.targetGoal})` });
        }
      }

      if (typeof this.onResult === 'function') {
        this.onResult({
          won,
          score: finalScore,
          timeLeft: this.timeLeft,
          elapsed: this.startTimeSec - this.timeLeft,
          defused: this.defused,
          goal: this.targetGoal,
          accuracy,
          maxCombo: Math.max(1, this.maxCombo)
        });
      }

      this.resultStats.innerHTML =
        `<div class="stat-box"><span>СЧЁТ</span><strong>${finalScore}</strong></div>` +
        `<div class="stat-box"><span>ОСТАЛОСЬ</span><strong>${this.timeLeft.toFixed(1)}с</strong></div>` +
        `<div class="stat-box"><span>МАКС. КОМБО</span><strong>x${Math.max(1, this.maxCombo)}</strong></div>` +
        `<div class="stat-box"><span>ТОЧНОСТЬ</span><strong>${accuracy}%</strong></div>`;

      // Reveal friend's personal prank message cleanly in the endgame card!
      if (this.prankData && (this.prankData.name || this.prankData.msg)) {
        const who = this.prankData.name ? `Для ${this.prankData.name}: ` : '';
        const text = this.prankData.msg || 'Тебя только что разыграли через PermSec!';
        this.resultPrankText.textContent = `${who}${text}`;
        this.resultPrankBox.classList.remove('hidden');
      } else {
        this.resultPrankBox.classList.add('hidden');
      }
    }
  }

  global.PermSecDefuseGame = PermSecDefuseGame;
})(window);
