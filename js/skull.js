/* ==========================================================================
   PERMSEC SKULL RENDERER v2 — HYPE MULTI-STYLE GLITCH ENGINE
   45-column sculpted aggressive punk skull + articulated audio-synced jaw
   5 Distinct Hype Styles: PUNK ZINE | ASCII VIDEO | NEON CYBER | ACID | HOLO
   + Dedicated Pre-Hack Solo Laugh Intro cinematic sequence!
   ========================================================================== */

(function (global) {
  'use strict';

  // Left half (22 cols: 0..21) + center col (22) = 23 chars -> mirrored to 45 cols!
  // Legend: '.' empty | '#' bone | '+' halftone/shadow | 'e' eye | 'n' nose | 't' teeth | 'g' gap
  const CRANIUM_HALF = [
    '..............++++#####', // 00 - high punk crown
    '...........+++#########', // 01
    '.........++############', // 02
    '.......++##############', // 03
    '......+################', // 04
    '.....+#################', // 05
    '....+##################', // 06 - widest sculpted dome
    '....###################', // 07
    '....###################', // 08
    '....###################', // 09
    '.....##################', // 10 - sleek temple taper
    '.....##################', // 11
    '......######+++++######', // 12 - heavy angled brow ridge
    '......#####+eeeee######', // 13 - outer scowling brow cut!
    '......####eeeeeeee#####', // 14 - inner brow plunges downward
    '......####eeeeeeeeee###', // 15 - fierce predatory eye sockets (10px wide!)
    '.....#####eeeeeeeeee###', // 16
    '....######eeeeeeeeee###', // 17 - zygomatic cheekbone begins flare!
    '....######eeeeeeeeee###', // 18
    '....#######eeeeeeeee##n', // 19 - sharp cheekbone flare + nose tip
    '.....######eeeeeeee##nn', // 20 - sculpted lower eye curve + nose (clean 8x6 socket fit)
    '......#######+####+#nnn', // 21 - aggressive cheekbone underside
    '.......+########+##nnn#', // 22 - sharp inward cheek cut + wide nostrils w/ septum
    '.........++#####+##nn##', // 23 - deep hollow cheek notch + nasal base
    '...........+#####++####', // 24 - tapered maxilla
    '...........############', // 25 - upper gum line
    '...........#tgttgttgttg', // 26 - 8 sculpted punk teeth!
    '...........#tgttgttgttg', // 27
    '...........#tgttgttgttg', // 28
    '............tgttgttgttg'  // 29 - sharp tooth tips & outer fangs
  ];

  // Articulated angular V-tapered punk lower jaw (23 chars -> mirrored to 45 cols)
  const JAW_HALF = [
    '..........#gtgttgttgttg', // 00 - rising jaw hinges + lower tooth tips
    '..........##tgttgttgttg', // 01 - lower teeth + mandible sides
    '..........#############', // 02 - solid angular jawbone
    '..........+############', // 03
    '...........+###########', // 04 - sharp V-cut jawline
    '............###########', // 05
    '.............##########', // 06
    '..............+########', // 07 - sculpted chin taper
    '................+++####', // 08
    '..................++###'  // 09 - sharp rebel chin point
  ];

  // Asymmetric rebel forehead lightning crack (col, row) stamped on top of cranium
  const SKULL_CRACK = [
    [13, 3], [14, 4], [14, 5], [15, 6], [14, 7], [15, 8], [16, 9], [16, 10],
    [15, 7], [13, 8]
  ];

  // Punk pixel crown floating above skull in ACID / PUNK burst styles (19x6)
  const PIXEL_CROWN = [
    '1000000001000000001',
    '1100000011100000011',
    '1110000111110000111',
    '1111111111111111111',
    '0111101111111011110',
    '0111111111111111110'
  ];

  // Larger 8x6 Cyber-LED Eye Patterns centered inside 10x8 eye sockets
  const EYE_PATTERNS = {
    x: [
      '11000011',
      '01100110',
      '00111100',
      '00111100',
      '01100110',
      '11000011'
    ],
    laugh: [
      '00111100',
      '01100110',
      '11000011',
      '10000001',
      '00000000',
      '00000000'
    ],
    angryLeft: [
      '11100000',
      '00111000',
      '00001110',
      '00000111',
      '00111000',
      '11100000'
    ],
    angryRight: [
      '00000111',
      '00011100',
      '01110000',
      '11100000',
      '00011100',
      '00000111'
    ],
    heart: [
      '01100110',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000'
    ],
    alert: [
      '00011000',
      '00111100',
      '00111100',
      '00011000',
      '00000000',
      '00111100'
    ],
    ring: [
      '01111110',
      '11000011',
      '11011011',
      '11011011',
      '11000011',
      '01111110'
    ],
    dollar: [
      '00111100',
      '01100000',
      '00111100',
      '00000110',
      '01111100',
      '00011000'
    ]
  };

  const STYLE_LIST = ['punk', 'neon', 'ascii', 'acid', 'holo'];

  const STYLE_META = {
    punk:  { label: 'PUNK ZINE',   accent: '#ff005c', secondary: '#00f0ff' },
    neon:  { label: 'NEON CYBER',  accent: '#00f0ff', secondary: '#ff005c' },
    ascii: { label: 'ASCII VIDEO', accent: '#00f0ff', secondary: '#ffffff' },
    acid:  { label: 'ACID POSTER', accent: '#d4ff00', secondary: '#ff005c' },
    holo:  { label: 'HOLO SCAN',   accent: '#00f0ff', secondary: '#d4ff00' }
  };

  const ASCII_BRIGHT = ['█', '█', '#', '@', '▓'];
  const ASCII_MID    = ['▓', '▒', '%', 'X', '&'];
  const ASCII_EDGE   = ['░', ':', '/', '0', '1', '+'];

  function mirrorHalfRows(halfRows) {
    return halfRows.map((row) => {
      const left = row.slice(0, 22);
      const center = row.charAt(22);
      const right = left.split('').reverse().join('');
      return left + center + right;
    });
  }

  function isSolidChar(ch) {
    return ch === '#' || ch === '+' || ch === 't';
  }

  // Precompute outline edge mask for blazing NEON CYBER & PUNK contour effects
  function buildOutlineMask(rows) {
    const H = rows.length;
    const W = rows[0].length;
    const mask = [];
    for (let r = 0; r < H; r++) {
      const rowMask = new Uint8Array(W);
      for (let c = 0; c < W; c++) {
        if (!isSolidChar(rows[r].charAt(c))) continue;
        const up    = r > 0     ? isSolidChar(rows[r - 1].charAt(c)) : false;
        const down  = r < H - 1 ? isSolidChar(rows[r + 1].charAt(c)) : false;
        const left  = c > 0     ? isSolidChar(rows[r].charAt(c - 1)) : false;
        const right = c < W - 1 ? isSolidChar(rows[r].charAt(c + 1)) : false;
        if (!up || !down || !left || !right) {
          rowMask[c] = 1;
        }
      }
      mask.push(rowMask);
    }
    return mask;
  }

  class PermSecSkullRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');

      this.cranium = mirrorHalfRows(CRANIUM_HALF);
      this.jaw = mirrorHalfRows(JAW_HALF);
      this.craniumEdge = buildOutlineMask(this.cranium);
      this.jawEdge = buildOutlineMask(this.jaw);

      this.crackSet = new Set(SKULL_CRACK.map(([c, r]) => `${c},${r}`));

      this.gridCols = 45;
      this.craniumRows = this.cranium.length; // 30
      this.jawRows = this.jaw.length;         // 10

      // Offscreen buffer for clean VHS horizontal slice tearing
      this.buffer = document.createElement('canvas');
      this.bctx = this.buffer.getContext('2d');

      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      // Style & FX state
      this.styleMode = 'mix';   // 'mix' | 'punk' | 'neon' | 'ascii' | 'acid' | 'holo'
      this.activeStyle = 'punk';
      this.styleSwitchTime = 0;
      this.onStyleChange = null;

      this.glitchPower = 0;
      this.eyeMode = 'x';
      this.lockedEyeMode = null;
      this.eyeTimer = 0;
      this.hideAuraFrame = false;
      this.cutinMode = null;
      this.cutinTimer = 0;
      this.intensityMode = 'auto';

      // Dedicated Pre-Hack Solo Laugh Intro state
      this.introActive = false;
      this.introStartTime = 0;
      this.introLaughWord = '';
      this.introLaughFrames = 0;
      this.introBeatCount = 0;
      this.introRings = [];

      // Deterministic paint drip lengths for ACID style
      this.acidDrips = [];
      for (let i = 0; i < this.gridCols; i++) {
        this.acidDrips.push(Math.random() < 0.32 ? (2 + Math.floor(Math.random() * 6)) : 0);
      }

      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth || 1280);
      this.height = Math.max(1, window.innerHeight || 720);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = false;

      this.buffer.width = this.canvas.width;
      this.buffer.height = this.canvas.height;
      this.bctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.bctx.imageSmoothingEnabled = false;
    }

    setMode(mode) {
      this.intensityMode = mode;
    }

    setLockedEyeMode(mode) {
      this.lockedEyeMode = mode || null;
      if (this.lockedEyeMode) {
        this.eyeMode = this.lockedEyeMode;
        this.eyeTimer = 999999;
      } else {
        this.eyeTimer = 1;
      }
    }

    setHideAuraFrame(hide) {
      this.hideAuraFrame = Boolean(hide);
    }

    setStyleMode(mode) {
      this.styleMode = mode;
      if (mode !== 'mix' && STYLE_META[mode]) {
        this._applyActiveStyle(mode);
      } else {
        this.pickNextMixStyle();
      }
      this.glitchPower = Math.max(this.glitchPower, 0.9);
    }

    getActiveStyle() {
      return this.activeStyle;
    }

    getStyleMeta(styleId) {
      return STYLE_META[styleId || this.activeStyle] || STYLE_META.punk;
    }

    _applyActiveStyle(styleId) {
      if (this.activeStyle !== styleId) {
        this.activeStyle = styleId;
        if (typeof this.onStyleChange === 'function') {
          this.onStyleChange(styleId, STYLE_META[styleId]);
        }
      }
    }

    pickNextMixStyle() {
      const candidates = STYLE_LIST.filter((s) => s !== this.activeStyle);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      this._applyActiveStyle(next);
    }

    /* ----------------------------------------------------------------------
       PRE-HACK SOLO LAUGH INTRO CONTROLS
       ---------------------------------------------------------------------- */
    startIntroLaugh(nowSec) {
      this.introActive = true;
      this.introStartTime = nowSec;
      this.introBeatCount = 0;
      this.introLaughWord = 'ХА!';
      this.introLaughFrames = 0;
      this.introRings = [];
      this.cutinMode = null;
      this.cutinTimer = 0;
      this._applyActiveStyle('punk');
      this.eyeMode = 'laugh';
      this.eyeTimer = 200;
      this.glitchPower = 0.85;
    }

    stopIntroLaugh() {
      this.introActive = false;
      this.introRings = [];
      this.introLaughWord = '';
      this.introLaughFrames = 0;
    }

    pulseIntroLaughBeat(beatIndex, word, peak) {
      this.introBeatCount = beatIndex + 1;
      this.introLaughWord = word;
      this.introLaughFrames = 14;
      this.glitchPower = Math.min(1.4, 0.72 + beatIndex * 0.08);

      // Push radial hype shockwave ring from skull center
      this.introRings.push({
        radius: 60,
        alpha: 0.9,
        color: beatIndex % 3 === 0 ? '#ff005c' : (beatIndex % 3 === 1 ? '#00f0ff' : '#d4ff00')
      });

      // Cycle wicked laughing eyes on every beat
      const eyeCycle = ['laugh', 'x', 'angry', 'laugh', 'x', 'laugh', 'angry', 'x', 'alert'];
      this.eyeMode = eyeCycle[beatIndex % eyeCycle.length];
      this.eyeTimer = 45;

      // Rapid hype style flashes as the maniacal laugh accelerates toward the hack drop!
      if (beatIndex === 3) this._applyActiveStyle('neon');
      else if (beatIndex === 5) this._applyActiveStyle('acid');
      else if (beatIndex === 6) this._applyActiveStyle('ascii');
      else if (beatIndex === 7) this._applyActiveStyle('punk');
      else if (beatIndex >= 8) this._applyActiveStyle('neon');
    }

    triggerGlitch(power = 0.85, eventType = 'glitch') {
      this.glitchPower = Math.min(1.4, Math.max(this.glitchPower, power));

      // In HYPE MIX mode, swap skull styles on big laughs, screams & glitches!
      if (this.styleMode === 'mix' && !this.introActive) {
        const swapChance = eventType === 'scream' ? 0.85 : (eventType === 'laugh' ? 0.62 : 0.35);
        if (Math.random() < swapChance) {
          this.pickNextMixStyle();
        }
      }

      if (eventType === 'scream') {
        this.eyeMode = Math.random() > 0.35 ? 'x' : 'alert';
        this.eyeTimer = 30;
        if (Math.random() < 0.38) {
          this.cutinMode = Math.random() > 0.5 ? 'myos' : 'eye';
          this.cutinTimer = 9;
        }
      } else if (eventType === 'laugh') {
        const laughEyes = ['laugh', 'x', 'angry', 'dollar'];
        this.eyeMode = laughEyes[Math.floor(Math.random() * laughEyes.length)];
        this.eyeTimer = 28;
      } else if (eventType === 'talk') {
        const opts = ['x', 'scan', 'ring', 'heart', 'hollow'];
        this.eyeMode = opts[Math.floor(Math.random() * opts.length)];
        this.eyeTimer = 22;
      } else {
        this.eyeMode = Math.random() > 0.45 ? 'x' : 'scan';
        this.eyeTimer = 14;
        if (Math.random() < 0.22) {
          this.cutinMode = Math.random() > 0.5 ? 'eye' : 'myos';
          this.cutinTimer = 7;
        }
      }
    }

    /* ----------------------------------------------------------------------
       MAIN RENDER ENTRY
       ---------------------------------------------------------------------- */
    render(timeSec, jawLevel, audioEnergy) {
      const ctx = this.ctx;
      const bctx = this.bctx;
      const W = this.width;
      const H = this.height;

      // Periodic auto style-rotation in HYPE MIX mode even between loud events
      if (this.styleMode === 'mix' && !this.introActive && timeSec - this.styleSwitchTime > 4.2) {
        this.styleSwitchTime = timeSec;
        this.pickNextMixStyle();
        this.glitchPower = Math.max(this.glitchPower, 0.55);
      }

      this.glitchPower *= 0.86;
      if (this.intensityMode === 'overload' && !this.introActive) {
        this.glitchPower = Math.max(this.glitchPower, 0.34 + Math.random() * 0.28);
      } else if (Math.random() < 0.03) {
        this.glitchPower = Math.max(this.glitchPower, 0.24 + Math.random() * 0.3);
      }

      if (this.lockedEyeMode) {
        this.eyeMode = this.lockedEyeMode;
      } else if (this.eyeTimer > 0) {
        this.eyeTimer--;
        if (this.eyeTimer === 0) {
          this.eyeMode = this.activeStyle === 'neon' ? 'x' : 'hollow';
        }
      }
      if (this.cutinTimer > 0) {
        this.cutinTimer--;
        if (this.cutinTimer === 0) this.cutinMode = null;
      }

      ctx.clearRect(0, 0, W, H);
      bctx.clearRect(0, 0, W, H);

      // Subliminal broadcast cut-in graphics (takeover stage only)
      if (!this.introActive && this.cutinMode) {
        this._renderCutin(ctx, W, H, timeSec);
        return;
      }

      // Compute skull pixel size & position (zoomed & centered during Pre-Hack Laugh Intro!)
      let scaleBoost = 1;
      let centerYRatio = 0.41;

      if (this.introActive) {
        const elapsed = Math.max(0, timeSec - this.introStartTime);
        const zoomProgress = Math.min(1, elapsed / 2.0);
        // Dramatic snap-in zoom from 0.72x -> 1.18x + bounce on every laugh syllable!
        scaleBoost = 0.72 + zoomProgress * 0.44 + jawLevel * 0.1;
        centerYRatio = 0.48;
      }

      const maxSkullH = H * (W < 820 ? 0.48 : 0.58) * scaleBoost;
      const maxSkullW = W * (W < 820 ? 0.82 : 0.48) * scaleBoost;
      const totalVirtualRows = this.craniumRows + this.jawRows + 6;
      const px = Math.max(4, Math.floor(Math.min(maxSkullH / totalVirtualRows, maxSkullW / this.gridCols)));

      const skullW = this.gridCols * px;
      const skullH = (this.craniumRows + this.jawRows) * px;

      const jitterAmp = this.glitchPower * 15 + jawLevel * (this.introActive ? 8 : 4);
      const jx = (Math.random() - 0.5) * jitterAmp;
      const jy = (Math.random() - 0.5) * jitterAmp * 0.75 + Math.sin(timeSec * 3.4) * 3.5;

      const baseX = Math.floor((W - skullW) / 2 + jx);
      const baseY = Math.floor((H * centerYRatio - skullH / 2) + jy);

      // Jaw drop (extra wide maniacal open jaw during laugh!)
      const jawDropPx = Math.round(jawLevel * (this.introActive ? 6.8 : 5.8) * px);
      const jawJitterX = jawLevel > 0.1 ? Math.round((Math.random() - 0.5) * px * 0.85) : 0;

      // Draw Intro Shockwave Rings & giant "ХА-ХА!" background bursts behind skull during pre-hack laugh
      if (this.introActive) {
        this._renderIntroBackdrop(bctx, W, H, baseX + skullW / 2, baseY + skullH / 2, jawLevel);
      } else if (!this.hideAuraFrame) {
        this._renderStyleAura(bctx, baseX, baseY, skullW, skullH + jawDropPx, px, timeSec, jawLevel);
      }

      // Draw the active HYPE SKULL STYLE onto offscreen buffer
      const style = this.activeStyle;
      if (style === 'neon') {
        this._renderNeonCyberSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy);
      } else if (style === 'ascii') {
        this._renderAsciiVideoSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy);
      } else if (style === 'acid') {
        this._renderAcidPosterSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy);
      } else if (style === 'holo') {
        this._renderHoloScanSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy);
      } else {
        this._renderPunkZineSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy);
      }

      // Blit buffer to main canvas with VHS Horizontal Slice Tearing!
      ctx.drawImage(this.buffer, 0, 0, W, H);

      const tearChance = (this.introActive ? 0.35 : 0.22) + this.glitchPower * 0.78 + jawLevel * 0.35;
      if (Math.random() < tearChance) {
        const slices = 3 + Math.floor(this.glitchPower * 10);
        for (let i = 0; i < slices; i++) {
          const sy = Math.floor(baseY - 24 + Math.random() * (skullH + jawDropPx + 48));
          const sh = Math.max(4, Math.floor(px * (0.7 + Math.random() * 2.4)));
          const dx = Math.floor((Math.random() - 0.5) * (24 + this.glitchPower * 82));
          const clampedY = Math.max(0, Math.min(H - sh, sy));

          ctx.clearRect(0, clampedY, W, sh);
          ctx.drawImage(
            this.buffer,
            0, clampedY * this.dpr, W * this.dpr, sh * this.dpr,
            dx, clampedY, W, sh
          );

          if (Math.random() < 0.38) {
            const meta = STYLE_META[style];
            ctx.fillStyle = Math.random() > 0.5 ? meta.accent : meta.secondary;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(0, clampedY, W, 2);
            ctx.globalAlpha = 1;
          }
        }
      }

      // Foreground "ХА-ХА!" flash overlay during Pre-Hack Laugh Intro
      if (this.introActive && this.introLaughFrames > 0) {
        this._renderIntroLaughStamp(ctx, W, H, baseY + skullH + jawDropPx);
        this.introLaughFrames--;
      }
    }

    /* ======================================================================
       STYLE 1: PUNK ZINE (Bold Halftone Print, Forehead Crack, Tape & RGB)
       ====================================================================== */
    _renderPunkZineSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(3 + this.glitchPower * 18 + jawLevel * 7);
      const rgbShiftY = Math.round((Math.random() - 0.5) * this.glitchPower * 8);

      // RGB Ghost Layers
      ctx.save();
      ctx.globalAlpha = 0.68;
      this._drawSolidSkull(ctx, ox - rgbShift, oy - rgbShiftY, px, jawDropPx, jawJitterX, '#00f0ff', '#007799', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy + rgbShiftY, px, jawDropPx, jawJitterX, '#ff005c', '#99003a', false);
      ctx.restore();

      // Open mouth equalizer glow
      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff005c', '#00f0ff', '#d4ff00', '#ffffff']);
      }

      // Crisp primary high-contrast white skull with clean Ben-Day halftone shading & forehead crack
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#f6f6fa', '#9da3b4', true, {
        halftoneDots: true,
        drawCrack: true,
        crackColor: '#ff005c',
        outlineColor: null
      });

      // Cohesive horizontal glitch band corruption (way cleaner than random confetti dots!)
      if (this.glitchPower > 0.35) {
        this._drawCohesiveAsciiBand(ctx, ox, oy, px, '#00f0ff', '#ff005c');
      }

      // Dynamic Eyes
      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#ffffff', '#ff005c', '#00f0ff');
    }

    /* ======================================================================
       STYLE 2: NEON CYBER (Pitch-Black Stealth Skull + Blazing LED Edges)
       ====================================================================== */
    _renderNeonCyberSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      // Dark tactical fill body
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#090910', '#121220', true, {
        halftoneDots: false,
        drawCrack: true,
        crackColor: '#00f0ff'
      });

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ff005c', '#ffffff', '#00f0ff']);
      }

      // Blazing double-neon outline pass on boundary pixels
      ctx.save();
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#00f0ff';

      // Cranium neon edges + teeth glow
      for (let r = 0; r < this.craniumRows; r++) {
        const row = this.cranium[r];
        const edge = this.craniumEdge[r];
        const y = oy + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          const ch = row.charAt(c);
          const x = ox + c * px;
          if (edge[c]) {
            ctx.fillStyle = (c < this.gridCols / 2) ? '#00f0ff' : '#ff005c';
            ctx.fillRect(x, y, px, px);
          } else if (ch === 't') {
            ctx.fillStyle = '#e8ffff';
            ctx.fillRect(x, y, px, px);
          } else if (ch === '+' && (r + c) % 3 === 0) {
            ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
            ctx.fillRect(x, y, px, px);
          }
        }
      }

      // Jaw neon edges + lower teeth glow
      const jawStartY = oy + this.craniumRows * px + jawDropPx;
      const jawStartX = ox + jawJitterX;
      ctx.shadowColor = '#ff005c';
      for (let r = 0; r < this.jawRows; r++) {
        const row = this.jaw[r];
        const edge = this.jawEdge[r];
        const y = jawStartY + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          const ch = row.charAt(c);
          const x = jawStartX + c * px;
          if (edge[c]) {
            ctx.fillStyle = (c < this.gridCols / 2) ? '#ff005c' : '#00f0ff';
            ctx.fillRect(x, y, px, px);
          } else if (ch === 't') {
            ctx.fillStyle = '#ffe8f2';
            ctx.fillRect(x, y, px, px);
          }
        }
      }
      ctx.restore();

      // Always keep blazing Cyber LED eyes ON in Neon Cyber mode!
      const savedMode = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'x';
      ctx.save();
      ctx.shadowBlur = 18;
      ctx.shadowColor = '#00f0ff';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.5), '#ffffff', '#ff005c', '#00f0ff');
      ctx.restore();
      this.eyeMode = savedMode;
    }

    /* ======================================================================
       STYLE 3: ASCII VIDEO (Full Shimmering Cinematic ASCII Art Skull)
       ====================================================================== */
    _renderAsciiVideoSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ffffff', '#d4ff00', '#00f0ff']);
      }

      ctx.save();
      ctx.font = `800 ${Math.max(8, Math.floor(px * 1.08))}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';

      const drawAsciiGrid = (rows, edges, startX, startY) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r];
          const edge = edges[r];
          const y = startY + r * px;
          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c);
            if (ch === '.') continue;
            const x = startX + c * px;

            if (ch === 'e' || ch === 'n' || ch === 'g') {
              ctx.fillStyle = '#050507';
              ctx.fillRect(x, y, px, px);
              continue;
            }

            // Pick ASCII density by shading & edge
            let glyph = '#';
            let color = '#f4f4f6';

            if (edge[c]) {
              glyph = ASCII_EDGE[(r * 7 + c * 3 + Math.floor(timeSec * 14)) % ASCII_EDGE.length];
              color = (r + c) % 4 === 0 ? '#00f0ff' : '#9ca3af';
            } else if (ch === '+') {
              glyph = ASCII_MID[(r * 5 + c * 11 + Math.floor(timeSec * 10)) % ASCII_MID.length];
              color = '#00f0ff';
            } else if (ch === 't') {
              glyph = '█';
              color = '#ffffff';
            } else {
              const hash = (r * 13 + c * 17 + Math.floor(timeSec * 12)) % ASCII_BRIGHT.length;
              glyph = ASCII_BRIGHT[hash];
              color = hash === 0 ? '#ffffff' : (Math.random() < 0.04 ? '#ff005c' : '#e6faff');
            }

            ctx.fillStyle = 'rgba(5, 5, 7, 0.82)';
            ctx.fillRect(x, y, px, px);
            ctx.fillStyle = color;
            ctx.fillText(glyph, x, y);
          }
        }
      };

      drawAsciiGrid(this.cranium, this.craniumEdge, ox, oy);
      drawAsciiGrid(this.jaw, this.jawEdge, ox + jawJitterX, oy + this.craniumRows * px + jawDropPx);
      ctx.restore();

      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#d4ff00', '#ff005c', '#00f0ff');
    }

    /* ======================================================================
       STYLE 4: ACID POSTER (Acid Lime + Hot Magenta + Dripping Paint + Crown)
       ====================================================================== */
    _renderAcidPosterSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(4 + this.glitchPower * 20 + jawLevel * 8);

      // Ultraviolet & Hot Magenta punk poster shadows
      ctx.save();
      ctx.globalAlpha = 0.8;
      this._drawSolidSkull(ctx, ox - rgbShift, oy + 3, px, jawDropPx, jawJitterX, '#8f00ff', '#520099', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy - 3, px, jawDropPx, jawJitterX, '#ff005c', '#aa003d', false);
      ctx.restore();

      // Floating Neon Punk Crown above skull!
      this._drawPixelCrown(ctx, ox, oy - px * 7.5, px, timeSec);

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff005c', '#d4ff00', '#8f00ff', '#ffffff']);
      }

      // Blazing Acid Lime skull with hot magenta halftone & paint drips
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#d4ff00', '#ff005c', true, {
        halftoneDots: true,
        drawCrack: true,
        crackColor: '#050507',
        stripeOverlay: true
      });

      // Dripping street-art paint streaks hanging off the lower mandible!
      const jawBottomY = oy + (this.craniumRows + this.jawRows - 2) * px + jawDropPx;
      ctx.fillStyle = '#d4ff00';
      for (let c = 12; c < this.gridCols - 12; c++) {
        const dripLen = this.acidDrips[c];
        if (!dripLen) continue;
        const animLen = dripLen + Math.floor(Math.sin(timeSec * 3 + c) * 1.4);
        ctx.fillStyle = c % 2 === 0 ? '#d4ff00' : '#ff005c';
        ctx.fillRect(ox + jawJitterX + c * px, jawBottomY, px, Math.max(1, animLen) * px);
      }

      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#ff005c', '#ffffff', '#00f0ff');
    }

    /* ======================================================================
       STYLE 5: HOLO SCAN (3D Laser Scanline Hologram + Rotating HUD Reticle)
       ====================================================================== */
    _renderHoloScanSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const cx = ox + (this.gridCols * px) / 2;
      const cy = oy + ((this.craniumRows + this.jawRows) * px) / 2;

      // Rotating futuristic holographic reticle rings behind skull
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.38)';
      ctx.lineWidth = 2;
      const r1 = this.gridCols * px * 0.62;
      ctx.save();
      ctx.rotate(timeSec * 0.65);
      ctx.setLineDash([18, 12, 6, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, r1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-timeSec * 0.9);
      ctx.strokeStyle = 'rgba(255, 0, 92, 0.34)';
      ctx.setLineDash([8, 22]);
      ctx.beginPath();
      ctx.arc(0, 0, r1 * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ffffff', '#00f0ff', '#ff005c']);
      }

      // Render skull as wavy glowing horizontal laser scanlines!
      const drawHoloGrid = (rows, startX, startY) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r];
          const waveX = Math.round(Math.sin(timeSec * 7 + r * 0.45) * (2 + this.glitchPower * 8));
          const y = startY + r * px;
          const scanBright = Math.abs((r - Math.floor(timeSec * 18)) % 14) < 2;

          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c);
            if (ch === '.') continue;
            const x = startX + c * px + waveX;

            if (ch === 'e' || ch === 'n' || ch === 'g') {
              ctx.fillStyle = 'rgba(5, 5, 7, 0.78)';
              ctx.fillRect(x, y, px, px);
              continue;
            }

            // Laser-sliced alternating row thickness
            const sliceH = Math.max(2, Math.floor(px * (r % 2 === 0 ? 0.76 : 0.48)));
            ctx.fillStyle = scanBright
              ? '#ffffff'
              : (ch === '+' ? 'rgba(0, 240, 255, 0.48)' : 'rgba(0, 240, 255, 0.86)');
            ctx.fillRect(x, y, px, sliceH);

            if (scanBright) {
              ctx.fillStyle = 'rgba(255, 0, 92, 0.55)';
              ctx.fillRect(x + 4, y + 1, px, Math.max(1, sliceH - 1));
            }
          }
        }
      };

      drawHoloGrid(this.cranium, ox, oy);
      drawHoloGrid(this.jaw, ox + jawJitterX, oy + this.craniumRows * px + jawDropPx);

      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.35), '#ffffff', '#ff005c', '#00f0ff');
    }

    /* ======================================================================
       SHARED SKULL DRAWING HELPERS
       ====================================================================== */
    _drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, mainColor, shadeColor, isPrimary, opts = {}) {
      const drawHalf = (rows, startX, startY, isCranium) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r];
          const y = startY + r * px;
          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c);
            if (ch === '.') continue;
            const x = startX + c * px;

            if (ch === 'e' || ch === 'n' || ch === 'g') {
              if (isPrimary) {
                ctx.fillStyle = '#050507';
                ctx.fillRect(x, y, px, px);
              }
              continue;
            }

            // Asymmetric rebel forehead lightning crack
            if (isPrimary && isCranium && opts.drawCrack && this.crackSet.has(`${c},${r}`)) {
              ctx.fillStyle = opts.crackColor || '#ff005c';
              ctx.fillRect(x, y, px, px);
              continue;
            }

            if (ch === '+') {
              if (isPrimary && opts.halftoneDots) {
                // Authentic comic Ben-Day dot halftone shading!
                ctx.fillStyle = mainColor;
                ctx.fillRect(x, y, px, px);
                if ((r + c) % 2 === 0) {
                  ctx.fillStyle = shadeColor;
                  const inset = Math.max(1, Math.floor(px * 0.2));
                  ctx.fillRect(x + inset, y + inset, Math.max(2, px - inset * 2), Math.max(2, px - inset * 2));
                }
              } else {
                ctx.fillStyle = (r + c) % 2 === 0 ? shadeColor : mainColor;
                ctx.fillRect(x, y, px, px);
              }
              continue;
            }

            // Diagonal poster stripes for ACID style
            if (isPrimary && opts.stripeOverlay && ((r + c) % 7 === 0) && ch !== 't') {
              ctx.fillStyle = '#121218';
              ctx.fillRect(x, y, px, px);
              continue;
            }

            ctx.fillStyle = ch === 't' && isPrimary ? '#ffffff' : mainColor;
            ctx.fillRect(x, y, px, px);
          }
        }
      };

      drawHalf(this.cranium, ox, oy, true);
      drawHalf(this.jaw, ox + jawJitterX, oy + this.craniumRows * px + jawDropPx, false);
    }

    _drawCohesiveAsciiBand(ctx, ox, oy, px, colA, colB) {
      // Corrupts 1-2 cohesive horizontal strips into crisp ASCII glyphs instead of messy random specks
      const bandRow = 4 + Math.floor(Math.random() * (this.craniumRows - 8));
      const bandH = 2;
      ctx.save();
      ctx.font = `800 ${Math.max(8, px)}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      for (let r = bandRow; r < Math.min(this.craniumRows, bandRow + bandH); r++) {
        const row = this.cranium[r];
        const y = oy + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          const ch = row.charAt(c);
          if (!isSolidChar(ch)) continue;
          const x = ox + c * px;
          ctx.fillStyle = '#050507';
          ctx.fillRect(x, y, px, px);
          ctx.fillStyle = (c % 3 === 0) ? colA : ((c % 3 === 1) ? colB : '#ffffff');
          const glyph = ASCII_MID[(r * 9 + c * 5) % ASCII_MID.length];
          ctx.fillText(glyph, x, y);
        }
      }
      ctx.restore();
    }

    _drawPixelCrown(ctx, ox, crownY, px, timeSec) {
      const crownCols = PIXEL_CROWN[0].length;
      const startX = ox + Math.floor((this.gridCols - crownCols) / 2) * px;
      const bob = Math.round(Math.sin(timeSec * 6) * px * 0.6);

      for (let r = 0; r < PIXEL_CROWN.length; r++) {
        for (let c = 0; c < crownCols; c++) {
          if (PIXEL_CROWN[r].charAt(c) !== '1') continue;
          const x = startX + c * px;
          const y = crownY + r * px + bob;
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(x - 3, y, px, px);
          ctx.fillStyle = '#ff005c';
          ctx.fillRect(x + 3, y, px, px);
          ctx.fillStyle = '#d4ff00';
          ctx.fillRect(x, y, px, px);
        }
      }
    }

    _drawMouthInterior(ctx, ox, mouthTopY, px, jawDropPx, jawLevel, audioEnergy, palette) {
      const leftCol = 11;
      const cols = 23;
      const x = ox + leftCol * px;
      const w = cols * px;
      const h = jawDropPx + px * 1.4;

      ctx.fillStyle = '#050507';
      ctx.fillRect(x, mouthTopY, w, h);

      for (let i = 0; i < cols; i++) {
        if (Math.random() < 0.2) continue;
        const barFactor = Math.min(1, (0.35 + Math.random() * 0.72) * (jawLevel + audioEnergy * 0.35));
        const bh = Math.max(2, Math.floor(h * barFactor));
        const by = mouthTopY + Math.floor((h - bh) / 2);
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(x + i * px + 1, by, Math.max(2, px - 2), bh);
      }
    }

    _drawEyes(ctx, ox, oy, px, timeSec, jawLevel, mainColor, echoA, echoB) {
      if (this.eyeMode === 'hollow' && jawLevel < 0.22) return;

      // Sockets span cols 10..19 (left) and 25..34 (right), rows 14..20
      // Center 8x6 eye icon at cols 11..18 (left) and 26..33 (right), rows 15..20
      const leftX = ox + 11 * px;
      const rightX = ox + 26 * px;
      const eyeY = oy + 15 * px;

      if (this.eyeMode === 'scan' || (this.eyeMode === 'hollow' && jawLevel >= 0.22)) {
        const barY = eyeY + Math.floor(((Math.sin(timeSec * 30) + 1) / 2) * 5 * px);
        ctx.fillStyle = Math.random() > 0.5 ? '#00f0ff' : '#ff005c';
        ctx.fillRect(ox + 10 * px, barY, 10 * px, Math.max(2, Math.floor(px * 0.8)));
        ctx.fillRect(ox + 25 * px, barY, 10 * px, Math.max(2, Math.floor(px * 0.8)));
        return;
      }

      let leftPat = EYE_PATTERNS.x;
      let rightPat = EYE_PATTERNS.x;
      let col = mainColor;

      if (this.eyeMode === 'laugh') {
        leftPat = EYE_PATTERNS.laugh;
        rightPat = EYE_PATTERNS.laugh;
        col = '#d4ff00';
      } else if (this.eyeMode === 'angry') {
        leftPat = EYE_PATTERNS.angryLeft;
        rightPat = EYE_PATTERNS.angryRight;
        col = '#ff005c';
      } else if (this.eyeMode === 'heart') {
        leftPat = EYE_PATTERNS.heart;
        rightPat = EYE_PATTERNS.heart;
        col = '#ff005c';
      } else if (this.eyeMode === 'alert') {
        leftPat = EYE_PATTERNS.alert;
        rightPat = EYE_PATTERNS.alert;
        col = '#d4ff00';
      } else if (this.eyeMode === 'ring') {
        leftPat = EYE_PATTERNS.ring;
        rightPat = EYE_PATTERNS.ring;
        col = '#00f0ff';
      } else if (this.eyeMode === 'dollar') {
        leftPat = EYE_PATTERNS.dollar;
        rightPat = EYE_PATTERNS.dollar;
        col = '#d4ff00';
      }

      this._stampEyePattern(ctx, leftPat, leftX, eyeY, px, col, echoA, echoB);
      this._stampEyePattern(ctx, rightPat, rightX, eyeY, px, col, echoA, echoB);
    }

    _stampEyePattern(ctx, pattern, startX, startY, px, color, echoA, echoB) {
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          if (pattern[r].charAt(c) !== '1') continue;
          const x = startX + c * px;
          const y = startY + r * px;
          ctx.fillStyle = echoA;
          ctx.fillRect(x + 2, y, px, px);
          ctx.fillStyle = echoB;
          ctx.fillRect(x - 2, y, px, px);
          ctx.fillStyle = color;
          ctx.fillRect(x, y, px, px);
        }
      }
    }

    /* ----------------------------------------------------------------------
       HYPE PUNK AURA & STYLE TAG AROUND THE SKULL
       ---------------------------------------------------------------------- */
    _renderStyleAura(ctx, bx, by, bw, bh, px, timeSec, jawLevel) {
      const meta = STYLE_META[this.activeStyle] || STYLE_META.punk;
      const pad = Math.floor(px * 2.4);
      const x1 = bx - pad;
      const y1 = by - pad;
      const x2 = bx + bw + pad;
      const y2 = by + bh + pad;
      const cornerLen = px * 3.5;

      ctx.save();
      ctx.strokeStyle = this.glitchPower > 0.45 ? meta.accent : 'rgba(244, 244, 246, 0.72)';
      ctx.lineWidth = Math.max(2, Math.floor(px * 0.34));

      // Brutalist corner brackets
      ctx.beginPath();
      ctx.moveTo(x1, y1 + cornerLen); ctx.lineTo(x1, y1); ctx.lineTo(x1 + cornerLen, y1);
      ctx.moveTo(x2 - cornerLen, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + cornerLen);
      ctx.moveTo(x1, y2 - cornerLen); ctx.lineTo(x1, y2); ctx.lineTo(x1 + cornerLen, y2);
      ctx.moveTo(x2 - cornerLen, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - cornerLen);
      ctx.stroke();

      // Street-art punk tape sticker badge at top-right corner of skull frame
      const tagText = `// ${meta.label}`;
      ctx.font = `800 ${Math.max(10, Math.floor(px * 1.45))}px "JetBrains Mono", monospace`;
      const tw = ctx.measureText(tagText).width + 14;
      const th = Math.max(18, Math.floor(px * 2.2));
      ctx.fillStyle = meta.accent;
      ctx.fillRect(x2 - tw + 6, y1 - th * 0.55, tw, th);
      ctx.fillStyle = '#050507';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(tagText, x2 - tw + 13, y1 - th * 0.55 + th / 2);

      // Punk X-crosses & zine bursts on beats
      if (jawLevel > 0.22 || this.glitchPower > 0.35) {
        const count = 4 + Math.floor(this.glitchPower * 7);
        ctx.font = `800 ${Math.max(12, px * 2.1)}px "JetBrains Mono", monospace`;
        for (let i = 0; i < count; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const fx = side < 0 ? x1 - px * (2 + Math.random() * 6) : x2 + px * (1.2 + Math.random() * 5);
          const fy = y1 + Math.random() * (bh + pad * 2);
          ctx.fillStyle = i % 3 === 0 ? meta.accent : (i % 3 === 1 ? meta.secondary : '#d4ff00');
          const sym = i % 3 === 0 ? '✕' : (i % 3 === 1 ? '▓' : '+');
          ctx.fillText(sym, fx, fy);
        }
      }
      ctx.restore();
    }

    /* ----------------------------------------------------------------------
       PRE-HACK SOLO LAUGH INTRO VISUALS (SHOCKWAVES + "ХА-ХА-ХА!")
       ---------------------------------------------------------------------- */
    _renderIntroBackdrop(ctx, W, H, cx, cy, jawLevel) {
      // Pitch-black tension backdrop with subtle pulse glow on laugh beats
      ctx.save();
      if (jawLevel > 0.35) {
        const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.48);
        grad.addColorStop(0, `rgba(255, 0, 92, ${jawLevel * 0.24})`);
        grad.addColorStop(0.5, `rgba(0, 240, 255, ${jawLevel * 0.1})`);
        grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      // Expanding radial glitch shockwaves triggered on each laugh syllable
      for (let i = this.introRings.length - 1; i >= 0; i--) {
        const ring = this.introRings[i];
        ring.radius += 26;
        ring.alpha *= 0.88;
        if (ring.alpha <= 0.03) {
          this.introRings.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = ring.alpha;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - ring.radius, cy - ring.radius * 0.78, ring.radius * 2, ring.radius * 1.56);
      }
      ctx.restore();
    }

    _renderIntroLaughStamp(ctx, W, H, belowSkullY) {
      const word = this.introLaughWord || 'ХА-ХА!';
      ctx.save();
      const y = Math.min(H - 64, Math.max(belowSkullY + 46, H * 0.82));
      const x = W / 2 + (Math.random() - 0.5) * 28;
      const fontSize = Math.floor(Math.min(W * 0.1, 86));

      ctx.font = `800 ${fontSize}px "Rubik Glitch", "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Chromatic RGB punch
      ctx.fillStyle = '#00f0ff';
      ctx.fillText(word, x - 5, y - 2);
      ctx.fillStyle = '#ff005c';
      ctx.fillText(word, x + 5, y + 2);
      ctx.fillStyle = this.introBeatCount >= 7 ? '#d4ff00' : '#ffffff';
      ctx.fillText(word, x, y);

      // Side scattered mini "HA" echoes during rapid cackle
      if (this.introBeatCount >= 4) {
        ctx.font = `800 ${Math.floor(fontSize * 0.42)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = 'rgba(255, 0, 92, 0.78)';
        ctx.fillText('ХА-ХА', W * (0.14 + Math.random() * 0.14), H * (0.22 + Math.random() * 0.45));
        ctx.fillStyle = 'rgba(0, 240, 255, 0.78)';
        ctx.fillText('HA-HA', W * (0.72 + Math.random() * 0.14), H * (0.22 + Math.random() * 0.45));
      }
      ctx.restore();
    }

    /* ----------------------------------------------------------------------
       SUBLIMINAL BROADCAST CUT-IN GRAPHICS
       ---------------------------------------------------------------------- */
    _renderCutin(ctx, W, H, timeSec) {
      const cx = W / 2;
      const cy = H * 0.41;

      if (this.cutinMode === 'myos') {
        ctx.save();
        const boxW = Math.min(W * 0.72, 460);
        const boxH = 160;

        ctx.fillStyle = '#f4f4f6';
        ctx.fillRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

        ctx.fillStyle = '#050507';
        ctx.font = '800 68px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('myOS 2.0', cx, cy - 8);

        ctx.font = '800 18px "JetBrains Mono", monospace';
        ctx.fillText('SYSTEM KERNEL // BREACHED', cx, cy + 44);

        ctx.strokeStyle = '#ff005c';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(cx - boxW * 0.46, cy - boxH * 0.6);
        ctx.lineTo(cx + boxW * 0.46, cy + boxH * 0.6);
        ctx.moveTo(cx + boxW * 0.46, cy - boxH * 0.6);
        ctx.lineTo(cx - boxW * 0.46, cy + boxH * 0.6);
        ctx.stroke();

        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();
      } else {
        const r = Math.min(W, H) * 0.16;
        ctx.save();
        ctx.translate(cx + (Math.random() - 0.5) * 14, cy + (Math.random() - 0.5) * 10);

        ctx.lineWidth = 12;
        ctx.strokeStyle = '#00f0ff';
        ctx.beginPath();
        ctx.moveTo(-r * 1.65 - 6, 0);
        ctx.lineTo(0, -r * 0.95);
        ctx.lineTo(r * 1.65 - 6, 0);
        ctx.lineTo(0, r * 0.95);
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = '#f4f4f6';
        ctx.fillStyle = '#050507';
        ctx.beginPath();
        ctx.moveTo(-r * 1.65, 0);
        ctx.lineTo(0, -r * 0.95);
        ctx.lineTo(r * 1.65, 0);
        ctx.lineTo(0, r * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const pupilX = Math.sin(timeSec * 30) * 10;
        ctx.fillStyle = '#ff005c';
        ctx.fillRect(pupilX - r * 0.38, -r * 0.38, r * 0.76, r * 0.76);
        ctx.fillStyle = '#d4ff00';
        ctx.fillRect(pupilX - r * 0.16, -r * 0.16, r * 0.32, r * 0.32);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('МЫ ВИДИМ ВСЁ // WE SEE YOU', 0, r * 1.32);
        ctx.restore();
      }
    }
  }

  global.PermSecSkullRenderer = PermSecSkullRenderer;
})(window);
