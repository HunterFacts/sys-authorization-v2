/* ==========================================================================
   PERMSEC PRE-SKULL GLITCH MELTDOWN ENGINE
   High-impact friend-prank sequence right after clicking the bait button:
   Phase 1: GPU VRAM blocks + Fake myOS Kernel Panic Popups over tearing card
   Phase 2: Full-screen SMPTE tear bars + TV static snow + Hex dump + Strobe
   Phase 3: Classic CRT Monitor Power-Off Collapse -> Pitch-Black Silence!
   ========================================================================== */

(function (global) {
  'use strict';

  const CRASH_POPUPS = [
    {
      title: 'myOS_KERNEL_PANIC // 0x000000EF',
      body: 'CRITICAL_PROCESS_DIED: memory access violation',
      accent: '#ff005c'
    },
    {
      title: '⚠ КРИТИЧЕСКАЯ ОШИБКА СИСТЕМЫ',
      body: 'Несанкционированный перехват сессии верификации',
      accent: '#ff1e42'
    },
    {
      title: 'GPU_BUFFER_CORRUPT @ 0x7FF4A20C',
      body: 'Display driver failed to recover — signal lost',
      accent: '#00f0ff'
    },
    {
      title: 'REMOTE_INJECTION // myOS 2.0',
      body: 'ВНЕШНИЙ КОНТРОЛЬ АКТИВИРОВАН [OVERRIDE]',
      accent: '#d4ff00'
    },
    {
      title: 'FATAL_ERR // SECURITY_CORE',
      body: 'Блокировка процесса... ОТКАЗАНО В ДОСТУПЕ',
      accent: '#ff005c'
    }
  ];

  const SMPTE_COLORS = ['#e6e6e6', '#d4ff00', '#00f0ff', '#00ff66', '#ff005c', '#ff1e42', '#1d4ed8'];

  const HEX_LINES = [
    '0x000000EF  CRITICAL_PROCESS_DIED  myOS_core.sys',
    '0x7FF4A20C  ERR_ACCESS_BREACH      [ROOT_ESCALATION]',
    '0xBADC0DE0  DUMPING_MEMORY_PAGES   0xFFFF8800 -> OK',
    '0x9E2A5EC1  OVERWRITE_BOOT_SECTOR  >>> PERMSEC_INIT',
    '0x0000007B  INACCESSIBLE_DEVICE    FORCE_BYPASS=1',
    '0xDEAD00FF  SIGNAL_HIJACK_ACTIVE   100% LOCKED',
    '0x44A10C99  FIREWALL_TERMINATED    myOS_SEC_OFFLINE',
    '0x88F0112A  AUDIO_VIDEO_LOCKED     [REMOTE_CONTROL]'
  ];

  class PermSecGlitchMeltdown {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      this.isActive = false;
      this.startTimeMs = 0;
      this.popups = [];
      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this.width = Math.max(1, window.innerWidth || 1280);
      this.height = Math.max(1, window.innerHeight || 720);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    start(nowMs) {
      this.resize();
      this.isActive = true;
      this.startTimeMs = nowMs;

      // Pre-place erratic crash dialog coordinates across viewport
      this.popups = CRASH_POPUPS.map((p, idx) => ({
        ...p,
        appearAt: 0.08 + idx * 0.11,
        x: this.width * (0.08 + ((idx * 0.21 + Math.random() * 0.12) % 0.58)),
        y: this.height * (0.1 + ((idx * 0.19 + Math.random() * 0.1) % 0.56)),
        w: Math.min(this.width * 0.82, 340 + Math.floor(Math.random() * 90)),
        h: 92
      }));
    }

    stop() {
      this.isActive = false;
      this.ctx.clearRect(0, 0, this.width, this.height);
    }

    /**
     * Renders current meltdown frame.
     * Total visual duration: 1.88 seconds (0.00s -> 1.88s)
     */
    render(nowMs) {
      if (!this.isActive) return;

      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const t = Math.max(0, (nowMs - this.startTimeMs) * 0.001);

      ctx.clearRect(0, 0, W, H);

      // PHASE M4 (1.66s -> 1.88s): Total eerie pitch-black silence right before the skull pops out!
      if (t >= 1.66) {
        ctx.fillStyle = '#020204';
        ctx.fillRect(0, 0, W, H);
        return;
      }

      // PHASE M3 (1.38s -> 1.66s): Classic CRT Monitor Snap-Off Collapse!
      if (t >= 1.38) {
        const p = (t - 1.38) / 0.28; // 0 -> 1
        ctx.fillStyle = '#020204';
        ctx.fillRect(0, 0, W, H);

        if (p < 0.55) {
          // Vertical collapse into razor-bright horizontal beam
          const sub = p / 0.55;
          const beamH = Math.max(3, H * Math.pow(1 - sub, 3));
          const beamY = (H - beamH) / 2;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, beamY, W, beamH);
          ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
          ctx.fillRect(0, beamY - 4, W, 3);
          ctx.fillStyle = 'rgba(255, 0, 92, 0.55)';
          ctx.fillRect(0, beamY + beamH + 1, W, 3);
        } else {
          // Horizontal collapse into blazing center phosphor dot -> fade out
          const sub = (p - 0.55) / 0.45;
          const dotW = Math.max(4, W * Math.pow(1 - sub, 2.4));
          const dotH = Math.max(3, 10 * (1 - sub));
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - sub * 0.9);
          ctx.shadowBlur = 24;
          ctx.shadowColor = '#00f0ff';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect((W - dotW) / 2, (H - dotH) / 2, dotW, dotH);
          ctx.restore();
        }
        return;
      }

      // PHASE M1 (0.00s -> 0.56s): Tearing artifacts + GPU blocks + Fake Kernel Panic popups OVER the bait card!
      if (t < 0.56) {
        const intensity = 0.4 + (t / 0.56) * 0.9;

        // Flickering dark/inverted flash bands
        if (Math.random() < 0.32) {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(5, 5, 7, 0.45)' : 'rgba(255, 0, 92, 0.14)';
          ctx.fillRect(0, 0, W, H);
        }

        this._drawGpuArtifactBlocks(ctx, W, H, Math.floor(18 + intensity * 40));
        this._drawHorizontalTearStrips(ctx, W, H, Math.floor(8 + intensity * 14));
        this._drawCrashPopups(ctx, t);
        return;
      }

      // PHASE M2 (0.56s -> 1.38s): FULL-SCREEN VIDEO SIGNAL MELTDOWN!
      // Rapidly alternates between corrupted SMPTE bars, coarse TV static, BSOD/hex dump & red panic flashes
      const modeBucket = Math.floor(t * 14) % 4;

      if (modeBucket === 0) {
        // Corrupted SMPTE broadcast color bars violently torn sideways
        this._drawTornSmpteBars(ctx, W, H);
        this._drawGpuArtifactBlocks(ctx, W, H, 38);
      } else if (modeBucket === 1) {
        // Coarse B&W high-contrast TV static + red warning slash
        this._drawCoarseTvStatic(ctx, W, H);
        this._drawPanicBanner(ctx, W, H, '⚠ ПОТЕРЯ СИГНАЛА // myOS 2.0');
      } else if (modeBucket === 2) {
        // Corrupted BSOD / Dark Kernel Hex Dump wall
        this._drawHexDumpCrash(ctx, W, H, t);
        this._drawHorizontalTearStrips(ctx, W, H, 16);
      } else {
        // Strobe negative flash + giant corrupted VRAM blocks + popups
        ctx.fillStyle = Math.random() > 0.4 ? '#050507' : '#f4f4f6';
        ctx.fillRect(0, 0, W, H);
        this._drawGpuArtifactBlocks(ctx, W, H, 65);
        this._drawCrashPopups(ctx, t);
        this._drawPanicBanner(ctx, W, H, '[!!] ВТОРЖЕНИЕ В СИСТЕМУ');
      }
    }

    _drawGpuArtifactBlocks(ctx, W, H, count) {
      const palette = ['#00f0ff', '#ff005c', '#d4ff00', '#050507', '#ffffff', '#1d4ed8', '#ff1e42'];
      for (let i = 0; i < count; i++) {
        const bw = 12 + Math.random() * 140;
        const bh = 6 + Math.random() * 48;
        const bx = Math.random() * W - bw * 0.2;
        const by = Math.random() * H - bh * 0.2;
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = 0.35 + Math.random() * 0.65;
        ctx.fillRect(bx, by, bw, bh);

        // Micro inner checkerboard VRAM noise inside larger blocks
        if (bw > 55 && Math.random() < 0.45) {
          ctx.fillStyle = '#050507';
          ctx.fillRect(bx + 4, by + 4, bw * 0.5, bh * 0.45);
        }
      }
      ctx.globalAlpha = 1;
    }

    _drawHorizontalTearStrips(ctx, W, H, count) {
      for (let i = 0; i < count; i++) {
        const y = Math.random() * H;
        const h = 2 + Math.random() * 18;
        const r = Math.random();
        if (r < 0.35) ctx.fillStyle = 'rgba(0, 240, 255, 0.72)';
        else if (r < 0.7) ctx.fillStyle = 'rgba(255, 0, 92, 0.72)';
        else if (r < 0.88) ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        else ctx.fillStyle = 'rgba(5, 5, 7, 0.92)';
        ctx.fillRect(0, y, W, h);
      }
    }

    _drawCrashPopups(ctx, t) {
      ctx.save();
      this.popups.forEach((p) => {
        if (t < p.appearAt) return;
        const jx = (Math.random() - 0.5) * 14;
        const jy = (Math.random() - 0.5) * 10;
        const x = p.x + jx;
        const y = p.y + jy;

        // Chromatic shadow
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(x - 4, y - 2, p.w, p.h);
        ctx.fillStyle = p.accent;
        ctx.fillRect(x + 4, y + 3, p.w, p.h);

        // Crisp dark error box
        ctx.fillStyle = '#08080e';
        ctx.fillRect(x, y, p.w, p.h);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, p.w, p.h);

        // Header bar
        ctx.fillStyle = p.accent;
        ctx.fillRect(x, y, p.w, 26);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.title, x + 10, y + 13);

        ctx.fillStyle = '#e4e4e7';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(p.body, x + 10, y + 54);

        ctx.fillStyle = '#d4ff00';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText('[ERR_CODE: 0x00F4]   [ABORT: FAILED]', x + 10, y + 76);
      });
      ctx.restore();
    }

    _drawTornSmpteBars(ctx, W, H) {
      const barW = W / SMPTE_COLORS.length;
      const stripH = 18;
      for (let y = 0; y < H; y += stripH) {
        const shift = (Math.random() - 0.5) * 140;
        for (let i = 0; i < SMPTE_COLORS.length; i++) {
          ctx.fillStyle = SMPTE_COLORS[(i + (Math.random() < 0.15 ? 2 : 0)) % SMPTE_COLORS.length];
          ctx.fillRect(i * barW + shift, y, barW + 2, stripH);
        }
        if (Math.random() < 0.35) {
          ctx.fillStyle = '#050507';
          ctx.fillRect(0, y, W, 5);
        }
      }
    }

    _drawCoarseTvStatic(ctx, W, H) {
      ctx.fillStyle = '#0a0a0d';
      ctx.fillRect(0, 0, W, H);
      const cell = 14;
      for (let y = 0; y < H; y += cell) {
        for (let x = 0; x < W; x += cell * 2) {
          const v = Math.random();
          if (v > 0.62) {
            ctx.fillStyle = v > 0.92 ? '#ffffff' : (v > 0.8 ? '#a1a1aa' : '#3f3f46');
            ctx.fillRect(x + (Math.random() * 6), y, cell * (1 + Math.random()), cell * 0.85);
          }
        }
      }
    }

    _drawHexDumpCrash(ctx, W, H, t) {
      // Classic electric blue / pitch-black crash hybrid
      ctx.fillStyle = Math.random() > 0.45 ? '#061539' : '#050507';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      const lineH = 24;
      const rows = Math.ceil(H / lineH);
      const scroll = Math.floor(t * 28);

      for (let r = 0; r < rows; r++) {
        const text = HEX_LINES[(r + scroll) % HEX_LINES.length];
        const xOff = Math.random() < 0.18 ? (Math.random() - 0.5) * 80 : 24;
        ctx.fillStyle = r % 5 === 0 ? '#ff005c' : (r % 3 === 0 ? '#00f0ff' : '#e4e4e7');
        ctx.fillText(text, xOff, r * lineH);
        if (W > 900) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillText(text, W * 0.52 + xOff, r * lineH);
        }
      }
      ctx.restore();
    }

    _drawPanicBanner(ctx, W, H, label) {
      ctx.save();
      const bh = 74;
      const by = H * (0.36 + (Math.random() - 0.5) * 0.14);
      ctx.fillStyle = '#ff005c';
      ctx.fillRect(0, by, W, bh);
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, by + 6, W, bh - 12);

      ctx.font = `800 ${Math.floor(Math.min(W * 0.055, 42))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#00f0ff';
      ctx.fillText(label, W / 2 - 4, by + bh / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, W / 2, by + bh / 2);
      ctx.restore();
    }
  }

  global.PermSecGlitchMeltdown = PermSecGlitchMeltdown;
})(window);
