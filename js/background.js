/* ==========================================================================
   PERMSEC BACKGROUND ENGINE v2 — Style-Synced Punk-Zine / ASCII / Cyber Chaos
   Adapts color palette to active skull style (PUNK, NEON, ASCII, ACID, HOLO)
   and drops into dramatic pitch-black void during the Pre-Hack Laugh Intro!
   ========================================================================== */

(function (global) {
  'use strict';

  const ASCII_GLYPHS = ['█', '▓', '▒', '░', '▄', '▀', '■', '/', '\\', 'X', '#', '0', '1', '+', ':'];

  const SUBLIMINAL_WORDS = [
    'PERMSEC',
    'ВЫ ВЗЛОМАНЫ',
    'JOIN US',
    'HACKED',
    'myOS 2.0',
    'ПРИСОЕДИНЯЙСЯ',
    'WAKE UP',
    'ДОСТУП ПОЛУЧЕН',
    'NO PRIVACY',
    'WE ARE PERMSEC',
    'ХА-ХА-ХА'
  ];

  const STYLE_PALETTES = {
    punk:      ['rgba(244,244,246,', 'rgba(0,240,255,',   'rgba(255,0,92,',  'rgba(212,255,0,'],
    neon:      ['rgba(0,240,255,',   'rgba(255,0,92,',    'rgba(180,0,255,', 'rgba(244,244,246,'],
    ascii:     ['rgba(235,255,255,', 'rgba(0,240,255,',   'rgba(212,255,0,', 'rgba(140,220,255,'],
    acid:      ['rgba(212,255,0,',   'rgba(255,0,92,',    'rgba(143,0,255,', 'rgba(255,255,255,'],
    holo:      ['rgba(0,240,255,',   'rgba(160,250,255,', 'rgba(255,0,92,',  'rgba(244,244,246,'],
    bunny:     ['rgba(255,79,216,',  'rgba(0,240,255,',   'rgba(255,245,252,','rgba(212,255,0,'],
    newyear:   ['rgba(220,250,255,', 'rgba(255,30,66,',   'rgba(0,255,136,', 'rgba(255,215,0,'],
    samurai:   ['rgba(255,30,66,',   'rgba(255,215,0,',   'rgba(244,244,246,','rgba(255,100,60,'],
    demon:     ['rgba(255,68,0,',    'rgba(255,170,0,',   'rgba(255,20,40,', 'rgba(255,235,90,'],
    glitchcat: ['rgba(192,38,211,',  'rgba(0,240,255,',   'rgba(244,63,94,', 'rgba(255,255,255,'],
    gold:      ['rgba(255,215,0,',   'rgba(255,245,180,', 'rgba(255,140,0,', 'rgba(255,255,255,'],
    visor:     ['rgba(0,240,255,',   'rgba(212,255,0,',   'rgba(255,0,92,',  'rgba(216,228,240,']
  };

  class PermSecBackground {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      this.cellSize = 22;
      this.cols = 0;
      this.rows = 0;
      this.grid = [];
      this.glitchBoost = 0;
      this.intensityMode = 'auto';
      this.activeStyle = 'punk';
      this.introVoidMode = false;

      this.flashWord = null;
      this.flashFrames = 0;
      this.flashX = 0;
      this.flashY = 0;
      this.flashColor = 'rgba(255,255,255,0.22)';

      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this.width = Math.max(1, window.innerWidth || 1280);
      this.height = Math.max(1, window.innerHeight || 720);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.cellSize = this.width < 820 ? 18 : 24;
      this.cols = Math.ceil(this.width / this.cellSize);
      this.rows = Math.ceil(this.height / this.cellSize);
      this._seedGrid();
    }

    _seedGrid() {
      const total = this.cols * this.rows;
      this.grid = new Array(total);
      for (let i = 0; i < total; i++) {
        this.grid[i] = {
          ch: ASCII_GLYPHS[Math.floor(Math.random() * ASCII_GLYPHS.length)],
          alpha: Math.random() < 0.24 ? (0.04 + Math.random() * 0.14) : 0,
          tint: 0
        };
      }
    }

    setMode(mode) {
      this.intensityMode = mode;
    }

    setActiveStyle(styleId) {
      if (STYLE_PALETTES[styleId]) {
        this.activeStyle = styleId;
      }
    }

    setIntroVoid(active) {
      this.introVoidMode = Boolean(active);
    }

    pulse(power = 0.8) {
      this.glitchBoost = Math.min(1.25, Math.max(this.glitchBoost, power));

      if (!this.introVoidMode && Math.random() < 0.58) {
        this.flashWord = SUBLIMINAL_WORDS[Math.floor(Math.random() * SUBLIMINAL_WORDS.length)];
        this.flashFrames = 6 + Math.floor(Math.random() * 7);
        this.flashX = this.width * (0.18 + Math.random() * 0.64);
        this.flashY = this.height * (0.16 + Math.random() * 0.62);
        const pal = STYLE_PALETTES[this.activeStyle] || STYLE_PALETTES.punk;
        this.flashColor = `${pal[Math.floor(Math.random() * pal.length)]}0.24)`;
      }
    }

    render(timeSec, audioEnergy) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      this.glitchBoost *= 0.88;

      // Dramatic pitch-black void during the Pre-Hack Solo Skull Laugh Intro!
      if (this.introVoidMode) {
        ctx.fillStyle = this.glitchBoost > 0.95 && Math.random() < 0.25 ? '#12030c' : '#030305';
        ctx.fillRect(0, 0, W, H);

        // Minimal eerie static crackle strips on laugh hits so the solo skull owns 100% of attention
        const strips = Math.floor(1 + this.glitchBoost * 6);
        for (let i = 0; i < strips; i++) {
          if (Math.random() > 0.35 + this.glitchBoost * 0.35) continue;
          const bw = 60 + Math.random() * (W * 0.5);
          const bh = 2 + Math.random() * 5;
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 0, 92, 0.22)' : 'rgba(0, 240, 255, 0.2)';
          ctx.fillRect(Math.random() * W - bw * 0.2, Math.random() * H, bw, bh);
        }
        return;
      }

      const pal = STYLE_PALETTES[this.activeStyle] || STYLE_PALETTES.punk;
      const energy = Math.min(1.25, audioEnergy + this.glitchBoost + (this.intensityMode === 'overload' ? 0.35 : 0));

      if (this.glitchBoost > 0.94 && Math.random() < 0.25) {
        ctx.fillStyle = this.activeStyle === 'acid' ? '#171a04' : '#12121b';
      } else {
        ctx.fillStyle = '#050507';
      }
      ctx.fillRect(0, 0, W, H);

      // 1. Style-specific cyber backdrop texture (cyber grid for NEON/HOLO, punk stripes for PUNK/ACID)
      if (this.activeStyle === 'neon' || this.activeStyle === 'holo') {
        this._drawCyberGrid(ctx, W, H, timeSec, energy, pal[0]);
      } else {
        this._drawPunkStripes(ctx, W, H, energy, pal[0]);
      }

      // 2. Mutate & draw dense ASCII mosaic tiles
      const densityBoost = this.activeStyle === 'ascii' ? 0.14 : 0;
      const mutateCount = Math.floor(this.grid.length * (0.045 + energy * 0.08 + densityBoost * 0.3));
      for (let i = 0; i < mutateCount; i++) {
        const idx = Math.floor(Math.random() * this.grid.length);
        const cell = this.grid[idx];
        cell.ch = ASCII_GLYPHS[Math.floor(Math.random() * ASCII_GLYPHS.length)];
        if (Math.random() < 0.28 + energy * 0.16 + densityBoost) {
          cell.alpha = 0.05 + Math.random() * (0.16 + energy * 0.14);
          const r = Math.random();
          cell.tint = r < 0.55 ? 0 : (r < 0.78 ? 1 : (r < 0.92 ? 2 : 3));
        } else {
          cell.alpha = 0;
        }
      }

      ctx.font = `700 ${Math.floor(this.cellSize * 0.76)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const halfCell = this.cellSize / 2;
      for (let r = 0; r < this.rows; r++) {
        const y = r * this.cellSize + halfCell;
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r * this.cols + c];
          if (cell.alpha <= 0.01) continue;
          ctx.fillStyle = `${pal[cell.tint]}${Math.min(0.45, cell.alpha)})`;
          ctx.fillText(cell.ch, c * this.cellSize + halfCell, y);
        }
      }

      // 3. Giant Subliminal Slogan Stamp
      if (this.flashFrames > 0 && this.flashWord) {
        this.flashFrames--;
        ctx.save();
        ctx.translate(this.flashX, this.flashY);
        ctx.rotate((Math.random() - 0.5) * 0.14);
        ctx.font = `800 ${Math.floor(Math.min(W * 0.13, 130))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = this.flashColor;
        ctx.fillText(this.flashWord, 0, 0);
        ctx.restore();
      }

      // 4. Horizontal VHS Glitch Blocks & Static Tears
      const barCount = Math.floor(2 + energy * 10);
      for (let i = 0; i < barCount; i++) {
        if (Math.random() > 0.35 + energy * 0.4) continue;
        const bw = 40 + Math.random() * (W * 0.55);
        const bh = 2 + Math.random() * (6 + energy * 14);
        const bx = Math.random() * W - bw * 0.25;
        const by = Math.random() * H;
        ctx.fillStyle = `${pal[i % pal.length]}0.18)`;
        ctx.fillRect(bx, by, bw, bh);
      }

      // 5. Geometric pulse frame behind skull on loud beats
      if (energy > 0.42) {
        const cx = W / 2;
        const cy = H * 0.41;
        const radius = Math.min(W, H) * (0.24 + ((timeSec * 0.9) % 0.22));
        ctx.save();
        ctx.strokeStyle = `${pal[Math.random() > 0.5 ? 1 : 2]}${Math.min(0.38, energy * 0.28)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.strokeRect(cx - radius, cy - radius * 0.85, radius * 2, radius * 1.7);
        ctx.restore();
      }
    }

    _drawPunkStripes(ctx, W, H, energy, colorPrefix) {
      ctx.save();
      ctx.strokeStyle = `${colorPrefix}${0.035 + energy * 0.035})`;
      ctx.lineWidth = 6;
      const step = 28;
      ctx.beginPath();
      for (let i = -180; i < 260; i += step) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 220, 220);
      }
      for (let i = W - 260; i < W + 180; i += step) {
        ctx.moveTo(i, H);
        ctx.lineTo(i + 220, H - 220);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawCyberGrid(ctx, W, H, timeSec, energy, colorPrefix) {
      ctx.save();
      ctx.strokeStyle = `${colorPrefix}${0.06 + energy * 0.06})`;
      ctx.lineWidth = 1;
      const spacing = 48;
      const offsetY = (timeSec * 24) % spacing;

      ctx.beginPath();
      for (let x = 0; x < W; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = offsetY; y < H; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  global.PermSecBackground = PermSecBackground;
})(window);
