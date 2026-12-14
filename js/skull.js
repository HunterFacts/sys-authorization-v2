/* ==========================================================================
   PERMSEC SKULL RENDERER v3 — 12 HYPE SKULLS + 14 HYPE EMOTIONS ENGINE
   45-col sculpted punk skull + articulated audio-synced jaw
   12 Styles:
     1) punk      (PUNK ZINE)       7)  newyear   (🎄 NEW YEAR)
     2) neon      (NEON CYBER)      8)  samurai   (⚔️ CYBER ONI)
     3) ascii     (ASCII VIDEO)     9)  demon     (🔥 HELLFIRE)
     4) acid      (ACID POSTER)     10) glitchcat (🐱 NEKO CYBER)
     5) holo      (HOLO SCAN)       11) gold      (👑 GOLD LUXE)
     6) bunny     (🐰 CYBER BUNNY)  12) visor     (🕶️ CYBER VISOR)
   14 Emotions:
     x, laugh, angry, heart, alert, ring, dollar,
     fire, star, spiral, wink, glitch, cry, loading
   ========================================================================== */

(function (global) {
  'use strict';

  // Left half (22 cols: 0..21) + center col (22) = 23 chars -> mirrored to 45 cols
  const CRANIUM_HALF = [
    '..............++++#####', // 00
    '...........+++#########', // 01
    '.........++############', // 02
    '.......++##############', // 03
    '......+################', // 04
    '.....+#################', // 05
    '....+##################', // 06
    '....###################', // 07
    '....###################', // 08
    '....###################', // 09
    '.....##################', // 10
    '.....##################', // 11
    '......######+++++######', // 12
    '......#####+eeeee######', // 13
    '......####eeeeeeee#####', // 14
    '......####eeeeeeeeee###', // 15
    '.....#####eeeeeeeeee###', // 16
    '....######eeeeeeeeee###', // 17
    '....######eeeeeeeeee###', // 18
    '....#######eeeeeeeee##n', // 19
    '.....######eeeeeeee##nn', // 20
    '......#######+####+#nnn', // 21
    '.......+########+##nnn#', // 22
    '.........++#####+##nn##', // 23
    '...........+#####++####', // 24
    '...........############', // 25
    '...........#tgttgttgttg', // 26
    '...........#tgttgttgttg', // 27
    '...........#tgttgttgttg', // 28
    '............tgttgttgttg'  // 29
  ];

  const JAW_HALF = [
    '..........#gtgttgttgttg', // 00
    '..........##tgttgttgttg', // 01
    '..........#############', // 02
    '..........+############', // 03
    '...........+###########', // 04
    '............###########', // 05
    '.............##########', // 06
    '..............+########', // 07
    '................+++####', // 08
    '..................++###'  // 09
  ];

  const SKULL_CRACK = [
    [13, 3], [14, 4], [14, 5], [15, 6], [14, 7], [15, 8], [16, 9], [16, 10],
    [15, 7], [13, 8]
  ];

  const PIXEL_CROWN = [
    '1000000001000000001',
    '1100000011100000011',
    '1110000111110000111',
    '1111111111111111111',
    '0111101111111011110',
    '0111111111111111110'
  ];

  // Pixel Cyber-Bunny Ears (35x14): left ear upright, right ear bent punk-style!
  // '1' = white/cyber outer ear, '2' = neon pink inner ear, '3' = cyan piercing ring
  const BUNNY_EARS = [
    '.....1111..........................',
    '....112211.........................',
    '....1122111........................',
    '...11222211.............111111.....',
    '...11222211...........1112222111...',
    '...31222211..........112222222111..',
    '...11222211.........1122211122211..',
    '....1122211........112211...11211..',
    '....11222111.......11211.....111...',
    '.....1122211......112211...........',
    '.....11222111....112211............',
    '......1122111....112211............',
    '.......111111...111111.............',
    '........11111...11111..............'
  ];

  // Pixel Festive Santa Hat (31x13): 'R' = crimson, 'D' = dark red shade, 'W' = fluffy white trim/pom
  const SANTA_HAT = [
    '...............RRRRR...........',
    '............RRRRRRRRRR.........',
    '..........RRRRRRRRRRRRRR.......',
    '.........RRRRRRRRRRRRRRRRW.....',
    '........RRRRRRRRRRRRRDRRWWW....',
    '.......RRRRRRRRRRRRDDR..WWW....',
    '......RRRRRRRRRRRRDD.....W.....',
    '.....RRRRRRRRRRRRD.............',
    '....RRRRRRRRRRRRR..............',
    '...RRRRRRRRRRRRRRR.............',
    '..WWWWWWWWWWWWWWWWW............',
    '.WWWWWWWWWWWWWWWWWWW...........',
    '.WWWWWWWWWWWWWWWWWWW...........'
  ];

  // Pixel Oni / Demon Horns (39x10)
  const ONI_HORNS = [
    '.11..................................11',
    '1121................................1211',
    '12211..............................11221',
    '.12211............................11221.',
    '..12211..........................11221..',
    '...122111......................111221...',
    '....112211....................112211....',
    '.....1122111................1112211.....',
    '.......112211..............112211.......',
    '........111111............111111........'
  ];

  // Pixel Cyber-Neko Cat Headphones (37x10): '1'=dark frame, '2'=neon purple/pink ear LED, '3'=cyan rim
  const NEKO_EARS = [
    '....33.........................33....',
    '...3113.......................3113...',
    '..312213.....................312213..',
    '.31222213...................31222213.',
    '.31222213333333333333333333331222213.',
    '3112221111111111111111111111111222113',
    '3111111333333333333333333333331111113',
    '3111.............................1113',
    '311...............................113',
    '31.................................13'
  ];

  // 14 Hype 8x6 Eye Patterns!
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
    ],
    // --- 7 BRAND-NEW HYPE EMOTIONS ---
    fire: [
      '00010000',
      '00111000',
      '01121100',
      '11222110',
      '11222210',
      '01111100'
    ],
    star: [
      '00011000',
      '00111100',
      '11122111',
      '01122110',
      '00111100',
      '00011000'
    ],
    spiralA: [
      '01111110',
      '11000011',
      '10111001',
      '10101001',
      '10111110',
      '01111000'
    ],
    spiralB: [
      '00011110',
      '01111001',
      '10010101',
      '10011101',
      '11000011',
      '01111110'
    ],
    winkClosed: [
      '00000000',
      '00000000',
      '11111111',
      '01111110',
      '00000000',
      '00000000'
    ],
    glitch: [
      '00011100',
      '00111000',
      '01111110',
      '00011100',
      '00111000',
      '01100000'
    ],
    cry: [
      '11111111',
      '11111111',
      '00111100',
      '00111100',
      '00111100',
      '00111100'
    ]
  };

  // All 12 Hype Skulls!
  const STYLE_LIST = [
    'punk', 'neon', 'ascii', 'acid', 'holo',
    'bunny', 'newyear', 'samurai', 'demon', 'glitchcat', 'gold', 'visor'
  ];

  const STYLE_META = {
    punk:      { label: 'PUNK ZINE',      accent: '#ff005c', secondary: '#00f0ff' },
    neon:      { label: 'NEON CYBER',     accent: '#00f0ff', secondary: '#ff005c' },
    ascii:     { label: 'ASCII VIDEO',    accent: '#00f0ff', secondary: '#ffffff' },
    acid:      { label: 'ACID POSTER',    accent: '#d4ff00', secondary: '#ff005c' },
    holo:      { label: 'HOLO SCAN',      accent: '#00f0ff', secondary: '#d4ff00' },
    bunny:     { label: '🐰 CYBER BUNNY', accent: '#ff4fd8', secondary: '#00f0ff' },
    newyear:   { label: '🎄 NEW YEAR',    accent: '#ff1e42', secondary: '#00f0ff' },
    samurai:   { label: '⚔️ CYBER ONI',   accent: '#ff1e42', secondary: '#ffcc00' },
    demon:     { label: '🔥 HELLFIRE',    accent: '#ff5500', secondary: '#ffcc00' },
    glitchcat: { label: '🐱 NEKO CYBER',  accent: '#c026d3', secondary: '#00f0ff' },
    gold:      { label: '👑 GOLD LUXE',   accent: '#ffd700', secondary: '#ffffff' },
    visor:     { label: '🕶️ CYBER VISOR', accent: '#00f0ff', secondary: '#d4ff00' }
  };

  const EMOTION_LIST = [
    { id: '',        label: '0 АВТО' },
    { id: 'x',       label: '1 ✕' },
    { id: 'laugh',   label: '2 ^ ^' },
    { id: 'angry',   label: '3 > <' },
    { id: 'heart',   label: '4 ♥' },
    { id: 'dollar',  label: '5 $' },
    { id: 'alert',   label: '6 !' },
    { id: 'fire',    label: '7 🔥' },
    { id: 'star',    label: '8 ⭐' },
    { id: 'spiral',  label: '9 🌀' },
    { id: 'wink',    label: '😉 ПОДМИГ' },
    { id: 'glitch',  label: '⚡ МОЛНИЯ' },
    { id: 'cry',     label: '😭 МЕМ' },
    { id: 'loading', label: '⏳ ЛОАД' }
  ];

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
        if (!up || !down || !left || !right) rowMask[c] = 1;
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

      this.buffer = document.createElement('canvas');
      this.bctx = this.buffer.getContext('2d');

      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      this.styleMode = 'mix';
      this.activeStyle = 'punk';
      this.allowedStyles = STYLE_LIST.slice();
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

      this.introActive = false;
      this.introStartTime = 0;
      this.introLaughWord = '';
      this.introLaughFrames = 0;
      this.introBeatCount = 0;
      this.introRings = [];

      // Deterministic drips & snowflakes
      this.acidDrips = [];
      for (let i = 0; i < this.gridCols; i++) {
        this.acidDrips.push(Math.random() < 0.32 ? (2 + Math.floor(Math.random() * 6)) : 0);
      }
      this.snowflakes = [];
      for (let i = 0; i < 36; i++) {
        this.snowflakes.push({
          x: Math.random(),
          y: Math.random(),
          sp: 0.08 + Math.random() * 0.14,
          s: 2 + Math.floor(Math.random() * 3)
        });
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

    setMode(mode) { this.intensityMode = mode; }

    setLockedEyeMode(mode) {
      this.lockedEyeMode = mode || null;
      if (this.lockedEyeMode) {
        this.eyeMode = this.lockedEyeMode;
        this.eyeTimer = 999999;
      } else {
        this.eyeTimer = 1;
      }
    }

    setHideAuraFrame(hide) { this.hideAuraFrame = Boolean(hide); }

    setStyleMode(mode) {
      this.styleMode = mode;
      if (mode !== 'mix' && STYLE_META[mode]) {
        this._applyActiveStyle(mode);
      } else {
        this.pickNextMixStyle();
      }
      this.glitchPower = Math.max(this.glitchPower, 0.9);
    }

    getActiveStyle() { return this.activeStyle; }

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

    setAllowedStyles(list) {
      if (Array.isArray(list) && list.length > 0) {
        const valid = list.filter((id) => Boolean(STYLE_META[id]));
        if (valid.length > 0) {
          this.allowedStyles = valid;
          if (!this.allowedStyles.includes(this.activeStyle)) {
            this._applyActiveStyle(this.allowedStyles[0]);
          }
        }
      }
    }

    pickNextMixStyle() {
      const pool = this.allowedStyles && this.allowedStyles.length > 0 ? this.allowedStyles : STYLE_LIST;
      const candidates = pool.filter((s) => s !== this.activeStyle);
      const source = candidates.length > 0 ? candidates : pool;
      const next = source[Math.floor(Math.random() * source.length)];
      this._applyActiveStyle(next);
    }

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

    pulseIntroLaughBeat(beatIndex, word) {
      this.introBeatCount = beatIndex + 1;
      this.introLaughWord = word;
      this.introLaughFrames = 14;
      this.glitchPower = Math.min(1.4, 0.72 + beatIndex * 0.08);
      this.introRings.push({
        radius: 60,
        alpha: 0.9,
        color: beatIndex % 3 === 0 ? '#ff005c' : (beatIndex % 3 === 1 ? '#00f0ff' : '#d4ff00')
      });
      const eyeCycle = ['laugh', 'x', 'fire', 'laugh', 'star', 'glitch', 'angry', 'x', 'fire'];
      this.eyeMode = eyeCycle[beatIndex % eyeCycle.length];
      this.eyeTimer = 45;

      const defaultIntro = ['punk', 'neon', 'visor', 'bunny', 'acid', 'demon', 'samurai', 'ascii', 'visor'];
      const filtered = defaultIntro.filter((s) => this.allowedStyles.includes(s));
      const pool = filtered.length > 0 ? filtered : this.allowedStyles;
      this._applyActiveStyle(pool[beatIndex % pool.length]);
    }

    triggerGlitch(power = 0.85, eventType = 'glitch') {
      this.glitchPower = Math.min(1.4, Math.max(this.glitchPower, power));

      if (this.styleMode === 'mix' && !this.introActive) {
        const swapChance = eventType === 'scream' ? 0.85 : (eventType === 'laugh' ? 0.65 : 0.35);
        if (Math.random() < swapChance) this.pickNextMixStyle();
      }

      if (this.lockedEyeMode) return;

      if (eventType === 'scream') {
        const opts = ['fire', 'glitch', 'x', 'alert', 'angry'];
        this.eyeMode = opts[Math.floor(Math.random() * opts.length)];
        this.eyeTimer = 30;
        if (Math.random() < 0.32) {
          this.cutinMode = Math.random() > 0.5 ? 'myos' : 'eye';
          this.cutinTimer = 9;
        }
      } else if (eventType === 'laugh') {
        const opts = ['laugh', 'cry', 'star', 'dollar', 'wink', 'x'];
        this.eyeMode = opts[Math.floor(Math.random() * opts.length)];
        this.eyeTimer = 28;
      } else if (eventType === 'talk') {
        const opts = ['x', 'scan', 'ring', 'heart', 'spiral', 'loading', 'star'];
        this.eyeMode = opts[Math.floor(Math.random() * opts.length)];
        this.eyeTimer = 22;
      } else {
        const opts = ['x', 'scan', 'glitch', 'wink', 'spiral'];
        this.eyeMode = opts[Math.floor(Math.random() * opts.length)];
        this.eyeTimer = 14;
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
          this.eyeMode = (this.activeStyle === 'neon' || this.activeStyle === 'glitchcat') ? 'x' : 'hollow';
        }
      }

      if (this.cutinTimer > 0) {
        this.cutinTimer--;
        if (this.cutinTimer === 0) this.cutinMode = null;
      }

      ctx.clearRect(0, 0, W, H);
      bctx.clearRect(0, 0, W, H);

      if (!this.introActive && this.cutinMode) {
        this._renderCutin(ctx, W, H, timeSec);
        return;
      }

      const style = this.activeStyle;
      const hasTallTopHat = (style === 'bunny' || style === 'newyear' || style === 'samurai' || style === 'demon' || style === 'glitchcat' || style === 'gold');

      let scaleBoost = hasTallTopHat ? 0.88 : 1;
      let centerYRatio = hasTallTopHat ? 0.46 : 0.41;

      if (this.introActive) {
        const elapsed = Math.max(0, timeSec - this.introStartTime);
        const zoomProgress = Math.min(1, elapsed / 2.0);
        scaleBoost = (0.72 + zoomProgress * 0.42 + jawLevel * 0.1) * (hasTallTopHat ? 0.9 : 1);
        centerYRatio = 0.5;
      }

      const maxSkullH = H * (W < 820 ? 0.46 : 0.56) * scaleBoost;
      const maxSkullW = W * (W < 820 ? 0.8 : 0.46) * scaleBoost;
      const totalVirtualRows = this.craniumRows + this.jawRows + 6;
      const px = Math.max(4, Math.floor(Math.min(maxSkullH / totalVirtualRows, maxSkullW / this.gridCols)));

      const skullW = this.gridCols * px;
      const skullH = (this.craniumRows + this.jawRows) * px;

      const jitterAmp = this.glitchPower * 14 + jawLevel * (this.introActive ? 8 : 4);
      const jx = (Math.random() - 0.5) * jitterAmp;
      const jy = (Math.random() - 0.5) * jitterAmp * 0.72 + Math.sin(timeSec * 3.4) * 3.5;

      const baseX = Math.floor((W - skullW) / 2 + jx);
      const baseY = Math.floor((H * centerYRatio - skullH / 2) + jy);

      const jawDropPx = Math.round(jawLevel * (this.introActive ? 6.8 : 5.8) * px);
      const jawJitterX = jawLevel > 0.1 ? Math.round((Math.random() - 0.5) * px * 0.85) : 0;

      if (this.introActive) {
        this._renderIntroBackdrop(bctx, W, H, baseX + skullW / 2, baseY + skullH / 2, jawLevel);
      } else if (!this.hideAuraFrame) {
        this._renderStyleAura(bctx, baseX, baseY, skullW, skullH + jawDropPx, px, timeSec, jawLevel);
      }

      // Dispatch to one of the 12 HYPE SKULL STYLES!
      switch (style) {
        case 'neon':      this._renderNeonCyberSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'ascii':     this._renderAsciiVideoSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'acid':      this._renderAcidPosterSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'holo':      this._renderHoloScanSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'bunny':     this._renderBunnySkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'newyear':   this._renderNewYearSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'samurai':   this._renderSamuraiSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'demon':     this._renderDemonSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'glitchcat': this._renderNekoSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'gold':      this._renderGoldSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        case 'visor':     this._renderVisorSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
        default:          this._renderPunkZineSkull(bctx, baseX, baseY, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy); break;
      }

      // Draw style label badge ON TOP of the skull, horns, flames & ears so it is never hidden or clipped!
      if (!this.introActive && !this.hideAuraFrame) {
        this._renderStyleBadge(bctx, baseX, baseY, skullW, px);
      }

      // Blit with VHS Horizontal Slice Tearing
      ctx.drawImage(this.buffer, 0, 0, W, H);

      const tearChance = (this.introActive ? 0.35 : 0.2) + this.glitchPower * 0.78 + jawLevel * 0.32;
      if (Math.random() < tearChance) {
        const slices = 3 + Math.floor(this.glitchPower * 9);
        for (let i = 0; i < slices; i++) {
          const sy = Math.floor(baseY - 40 + Math.random() * (skullH + jawDropPx + 70));
          const sh = Math.max(4, Math.floor(px * (0.7 + Math.random() * 2.2)));
          const dx = Math.floor((Math.random() - 0.5) * (22 + this.glitchPower * 76));
          const clampedY = Math.max(0, Math.min(H - sh, sy));

          ctx.clearRect(0, clampedY, W, sh);
          ctx.drawImage(this.buffer, 0, clampedY * this.dpr, W * this.dpr, sh * this.dpr, dx, clampedY, W, sh);

          if (Math.random() < 0.35) {
            const meta = STYLE_META[style] || STYLE_META.punk;
            ctx.fillStyle = Math.random() > 0.5 ? meta.accent : meta.secondary;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(0, clampedY, W, 2);
            ctx.globalAlpha = 1;
          }
        }
      }

      if (this.introActive && this.introLaughFrames > 0) {
        this._renderIntroLaughStamp(ctx, W, H, baseY + skullH + jawDropPx);
        this.introLaughFrames--;
      }
    }

    /* ======================================================================
       ORIGINAL 5 STYLES (PUNK, NEON, ASCII, ACID, HOLO)
       ====================================================================== */
    _renderPunkZineSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(3 + this.glitchPower * 18 + jawLevel * 7);
      ctx.save();
      ctx.globalAlpha = 0.68;
      this._drawSolidSkull(ctx, ox - rgbShift, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#007799', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy, px, jawDropPx, jawJitterX, '#ff005c', '#99003a', false);
      ctx.restore();

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff005c', '#00f0ff', '#d4ff00', '#ffffff']);
      }
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#f6f6fa', '#9da3b4', true, { halftoneDots: true, drawCrack: true, crackColor: '#ff005c' });
      if (this.glitchPower > 0.35) this._drawCohesiveAsciiBand(ctx, ox, oy, px, '#00f0ff', '#ff005c');
      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#ffffff', '#ff005c', '#00f0ff');
    }

    _renderNeonCyberSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#090910', '#121220', true, { drawCrack: true, crackColor: '#00f0ff' });
      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ff005c', '#ffffff', '#00f0ff']);
      }
      this._drawNeonEdges(ctx, ox, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#ff005c');
      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'x';
      ctx.save(); ctx.shadowBlur = 18; ctx.shadowColor = '#00f0ff';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.5), '#ffffff', '#ff005c', '#00f0ff');
      ctx.restore();
      this.eyeMode = saved;
    }

    _renderAsciiVideoSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ffffff', '#d4ff00', '#00f0ff']);
      }
      ctx.save();
      ctx.font = `800 ${Math.max(8, Math.floor(px * 1.08))}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      const drawAscii = (rows, edges, sx, sy) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r]; const edge = edges[r]; const y = sy + r * px;
          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c); if (ch === '.') continue;
            const x = sx + c * px;
            if (ch === 'e' || ch === 'n' || ch === 'g') { ctx.fillStyle = '#050507'; ctx.fillRect(x, y, px, px); continue; }
            let glyph = '#'; let color = '#f4f4f6';
            if (edge[c]) { glyph = ASCII_EDGE[(r * 7 + c * 3 + Math.floor(timeSec * 14)) % ASCII_EDGE.length]; color = (r + c) % 4 === 0 ? '#00f0ff' : '#9ca3af'; }
            else if (ch === '+') { glyph = ASCII_MID[(r * 5 + c * 11 + Math.floor(timeSec * 10)) % ASCII_MID.length]; color = '#00f0ff'; }
            else if (ch === 't') { glyph = '█'; color = '#ffffff'; }
            else { const h = (r * 13 + c * 17 + Math.floor(timeSec * 12)) % ASCII_BRIGHT.length; glyph = ASCII_BRIGHT[h]; color = h === 0 ? '#ffffff' : '#e6faff'; }
            ctx.fillStyle = 'rgba(5, 5, 7, 0.82)'; ctx.fillRect(x, y, px, px);
            ctx.fillStyle = color; ctx.fillText(glyph, x, y);
          }
        }
      };
      drawAscii(this.cranium, this.craniumEdge, ox, oy);
      drawAscii(this.jaw, this.jawEdge, ox + jawJitterX, oy + this.craniumRows * px + jawDropPx);
      ctx.restore();
      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#d4ff00', '#ff005c', '#00f0ff');
    }

    _renderAcidPosterSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(4 + this.glitchPower * 20 + jawLevel * 8);
      ctx.save(); ctx.globalAlpha = 0.8;
      this._drawSolidSkull(ctx, ox - rgbShift, oy + 3, px, jawDropPx, jawJitterX, '#8f00ff', '#520099', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy - 3, px, jawDropPx, jawJitterX, '#ff005c', '#aa003d', false);
      ctx.restore();
      this._drawPixelCrown(ctx, ox, oy - px * 7.5, px, timeSec, '#d4ff00', '#ff005c');
      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff005c', '#d4ff00', '#8f00ff', '#ffffff']);
      }
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#d4ff00', '#ff005c', true, { halftoneDots: true, drawCrack: true, crackColor: '#050507', stripeOverlay: true });
      const jawBottomY = oy + (this.craniumRows + this.jawRows - 2) * px + jawDropPx;
      for (let c = 12; c < this.gridCols - 12; c++) {
        const dl = this.acidDrips[c]; if (!dl) continue;
        ctx.fillStyle = c % 2 === 0 ? '#d4ff00' : '#ff005c';
        ctx.fillRect(ox + jawJitterX + c * px, jawBottomY, px, Math.max(1, dl + Math.floor(Math.sin(timeSec * 3 + c) * 1.4)) * px);
      }
      this._drawEyes(ctx, ox, oy, px, timeSec, jawLevel, '#ff005c', '#ffffff', '#00f0ff');
    }

    _renderHoloScanSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const cx = ox + (this.gridCols * px) / 2;
      const cy = oy + ((this.craniumRows + this.jawRows) * px) / 2;
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.38)'; ctx.lineWidth = 2;
      const r1 = this.gridCols * px * 0.62;
      ctx.save(); ctx.rotate(timeSec * 0.65); ctx.setLineDash([18, 12, 6, 12]);
      ctx.beginPath(); ctx.arc(0, 0, r1, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(-timeSec * 0.9); ctx.strokeStyle = 'rgba(255, 0, 92, 0.34)'; ctx.setLineDash([8, 22]);
      ctx.beginPath(); ctx.arc(0, 0, r1 * 0.84, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.restore();

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#ffffff', '#00f0ff', '#ff005c']);
      }
      const drawHolo = (rows, sx, sy) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r]; const waveX = Math.round(Math.sin(timeSec * 7 + r * 0.45) * (2 + this.glitchPower * 8));
          const y = sy + r * px; const bright = Math.abs((r - Math.floor(timeSec * 18)) % 14) < 2;
          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c); if (ch === '.') continue;
            const x = sx + c * px + waveX;
            if (ch === 'e' || ch === 'n' || ch === 'g') { ctx.fillStyle = 'rgba(5, 5, 7, 0.78)'; ctx.fillRect(x, y, px, px); continue; }
            const sh = Math.max(2, Math.floor(px * (r % 2 === 0 ? 0.76 : 0.48)));
            ctx.fillStyle = bright ? '#ffffff' : (ch === '+' ? 'rgba(0, 240, 255, 0.48)' : 'rgba(0, 240, 255, 0.86)');
            ctx.fillRect(x, y, px, sh);
          }
        }
      };
      drawHolo(this.cranium, ox, oy);
      drawHolo(this.jaw, ox + jawJitterX, oy + this.craniumRows * px + jawDropPx);
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.35), '#ffffff', '#ff005c', '#00f0ff');
    }

    /* ======================================================================
       7 BRAND-NEW HYPE SKULL STYLES!
       ====================================================================== */

    // 6) 🐰 CYBER BUNNY — Upright & Punk-Bent Rabbit Ears, Piercing, Hot Pink Glow
    _renderBunnySkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(3 + this.glitchPower * 16 + jawLevel * 6);
      const earBounce = Math.round(Math.sin(timeSec * 8) * px * 0.55 - jawLevel * px * 0.9);
      const earStartX = ox + 5 * px;
      const earStartY = oy - 12 * px + earBounce;

      // Chromatic ghost skull + ears
      ctx.save(); ctx.globalAlpha = 0.65;
      this._drawSolidSkull(ctx, ox - rgbShift, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#0088aa', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy, px, jawDropPx, jawJitterX, '#ff4fd8', '#aa0088', false);
      ctx.restore();

      // Draw Cyber-Bunny Ears!
      this._stampColorBitmap(ctx, BUNNY_EARS, earStartX - 3, earStartY, px, { '1': '#00f0ff', '2': '#00f0ff', '3': '#00f0ff' }, 0.55);
      this._stampColorBitmap(ctx, BUNNY_EARS, earStartX + 3, earStartY, px, { '1': '#ff4fd8', '2': '#ff0077', '3': '#d4ff00' }, 0.55);
      this._stampColorBitmap(ctx, BUNNY_EARS, earStartX, earStartY, px, { '1': '#fff5fc', '2': '#ff4fd8', '3': '#00f0ff' }, 1);

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff4fd8', '#00f0ff', '#ffffff', '#d4ff00']);
      }

      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#fff5fc', '#ff99e6', true, { halftoneDots: true, drawCrack: false });

      // Cute-deadly neon blush pixel cheeks!
      ctx.fillStyle = 'rgba(255, 79, 216, 0.72)';
      ctx.fillRect(ox + 7 * px, oy + 21 * px, 4 * px, 2 * px);
      ctx.fillRect(ox + 34 * px, oy + 21 * px, 4 * px, 2 * px);

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'heart';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.4), '#ff4fd8', '#00f0ff', '#ffffff');
      this.eyeMode = saved;
    }

    // 7) 🎄 NEW YEAR — Santa Hat, Blinking Christmas Garland & Falling Pixel Snow!
    _renderNewYearSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      // Falling pixel snow behind/around skull
      ctx.save();
      this.snowflakes.forEach((sf) => {
        const sx = ((sf.x + Math.sin(timeSec * 0.7 + sf.y * 6) * 0.03 + 1) % 1) * this.width;
        const sy = ((sf.y + timeSec * sf.sp) % 1) * this.height;
        ctx.fillStyle = 'rgba(225, 250, 255, 0.75)';
        ctx.fillRect(Math.floor(sx), Math.floor(sy), sf.s, sf.s);
      });
      ctx.restore();

      const rgbShift = Math.round(2 + this.glitchPower * 14);
      ctx.save(); ctx.globalAlpha = 0.6;
      this._drawSolidSkull(ctx, ox - rgbShift, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#007799', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy, px, jawDropPx, jawJitterX, '#ff1e42', '#990022', false);
      ctx.restore();

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff1e42', '#00ff88', '#ffd700', '#00f0ff']);
      }

      // Frosted icy-white skull
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#eefbff', '#9ad9ee', true, { halftoneDots: true });

      // Tilted Pixel Santa Hat on top of cranium!
      const hatBob = Math.round(Math.sin(timeSec * 5) * px * 0.35);
      this._stampColorBitmap(ctx, SANTA_HAT, ox + 11 * px, oy - 9 * px + hatBob, px, {
        'R': '#ff1e42', 'D': '#b80028', 'W': '#ffffff'
      }, 1);

      // Blinking festive garland lights across the brow!
      const lightCols = ['#ff1e42', '#00ff88', '#ffd700', '#00f0ff'];
      const blinkShift = Math.floor(timeSec * 5);
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const lx = ox + (8 + i * 4) * px;
        const ly = oy + (9 + (i % 2)) * px;
        const col = lightCols[(i + blinkShift) % lightCols.length];
        ctx.shadowBlur = 10; ctx.shadowColor = col; ctx.fillStyle = col;
        ctx.fillRect(lx, ly, Math.max(3, px * 1.15), Math.max(3, px * 1.15));
      }
      ctx.restore();

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'star';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.4), '#ffd700', '#ff1e42', '#00f0ff');
      this.eyeMode = saved;
    }

    // 8) ⚔️ CYBER ONI / SAMURAI — Crossed Neon Katanas + Crimson-Gold Oni Horns
    _renderSamuraiSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const cx = ox + (this.gridCols * px) / 2;
      const cy = oy + (this.craniumRows * px) / 2;

      // Crossed glowing Cyber-Katanas behind the skull!
      ctx.save();
      ctx.translate(cx, cy);
      [-0.68, 0.68].forEach((ang) => {
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-px * 1.1, -px * 31, px * 2.2, px * 58);
        ctx.fillStyle = '#ff1e42';
        ctx.fillRect(-px * 0.4, -px * 31, px * 0.8, px * 44);
        // Katana guard (tsuba) & handle
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-px * 3.2, px * 16, px * 6.4, px * 1.8);
        ctx.fillStyle = '#111118';
        ctx.fillRect(-px * 1.4, px * 17.8, px * 2.8, px * 11);
        ctx.restore();
      });
      ctx.restore();

      // Oni Horns
      this._stampColorBitmap(ctx, ONI_HORNS, ox + 3 * px, oy - 6 * px, px, { '1': '#ff1e42', '2': '#ffd700' }, 1);

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff1e42', '#ffd700', '#ffffff', '#ff1e42']);
      }

      // Matte charcoal-white warrior skull with crimson/gold war-paint stripes
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#f2eee8', '#b83240', true, { halftoneDots: true, drawCrack: true, crackColor: '#ffd700' });

      // Gold samurai cheek war-marks
      ctx.fillStyle = '#ff1e42';
      ctx.fillRect(ox + 6 * px, oy + 19 * px, 4 * px, px);
      ctx.fillRect(ox + 35 * px, oy + 19 * px, 4 * px, px);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(ox + 21 * px, oy + 5 * px, 3 * px, 6 * px);

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'angry';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.4), '#ffd700', '#ff1e42', '#ffffff');
      this.eyeMode = saved;
    }

    // 9) 🔥 HELLFIRE DEMON — Obsidian Skull + Animated Pixel Flames + Lava Cracks
    _renderDemonSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      // Animated rising pixel flames behind cranium!
      const flameCols = ['#ff2200', '#ff6600', '#ffaa00', '#ffee55'];
      for (let c = 4; c < this.gridCols - 4; c += 2) {
        const wave = Math.sin(timeSec * 14 + c * 0.9) * 0.5 + 0.5;
        const fh = Math.floor((4 + wave * 8 + jawLevel * 5) * (1 - Math.abs(c - 22) / 26));
        for (let h = 0; h < fh; h++) {
          const ci = Math.min(3, Math.floor((h / Math.max(1, fh)) * 4));
          ctx.fillStyle = flameCols[ci];
          ctx.fillRect(ox + c * px, oy + (4 - h) * px, px * 2, px);
        }
      }

      // Blazing Demon Horns
      this._stampColorBitmap(ctx, ONI_HORNS, ox + 3 * px, oy - 6 * px, px, { '1': '#220608', '2': '#ff4400' }, 1);

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ff2200', '#ff8800', '#ffee00', '#ffffff']);
      }

      // Dark volcanic obsidian skull + blazing lava outline
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#1b0d12', '#3d1016', true, { drawCrack: true, crackColor: '#ffaa00' });
      this._drawNeonEdges(ctx, ox, oy, px, jawDropPx, jawJitterX, '#ff4400', '#ffcc00');

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'fire';
      ctx.save(); ctx.shadowBlur = 16; ctx.shadowColor = '#ff5500';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.5), '#ffee44', '#ff2200', '#ff8800');
      ctx.restore();
      this.eyeMode = saved;
    }

    // 10) 🐱 NEKO CYBER — Glowing Cat-Ear Headphones + Neon Whiskers
    _renderNekoSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(3 + this.glitchPower * 15);
      ctx.save(); ctx.globalAlpha = 0.7;
      this._drawSolidSkull(ctx, ox - rgbShift, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#0077aa', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy, px, jawDropPx, jawJitterX, '#c026d3', '#701a75', false);
      ctx.restore();

      // Cyber-Neko Cat-Ear Headphones
      this._stampColorBitmap(ctx, NEKO_EARS, ox + 4 * px, oy - 7 * px, px, {
        '1': '#151026', '2': '#f43f5e', '3': '#00f0ff'
      }, 1);

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#c026d3', '#00f0ff', '#ff4fd8', '#ffffff']);
      }

      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#140f24', '#2e1065', true, { drawCrack: false });
      this._drawNeonEdges(ctx, ox, oy, px, jawDropPx, jawJitterX, '#c026d3', '#00f0ff');

      // Glowing Neon Whisker Bars on cheeks!
      ctx.save();
      ctx.shadowBlur = 10; ctx.shadowColor = '#00f0ff'; ctx.fillStyle = '#00f0ff';
      [20, 22].forEach((r) => {
        ctx.fillRect(ox + 1 * px, oy + r * px, 6 * px, Math.max(2, px * 0.7));
        ctx.fillRect(ox + 38 * px, oy + r * px, 6 * px, Math.max(2, px * 0.7));
      });
      ctx.restore();

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'wink';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.45), '#ff4fd8', '#00f0ff', '#ffffff');
      this.eyeMode = saved;
    }

    // 11) 👑 GOLD LUXE — 24K Gold Skull + Royal Jeweled Crown + Diamond Glints
    _renderGoldSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      this._drawPixelCrown(ctx, ox, oy - px * 7.2, px, timeSec, '#ffd700', '#ff1e42');

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#ffd700', '#ffffff', '#ff9900', '#ffd700']);
      }

      // Rich gold skull with dark-amber halftone
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#ffd700', '#b8860b', true, { halftoneDots: true });

      // Animated diagonal polished-gold sheen sweep!
      const sweepPos = ((timeSec * 28) % 65) - 10;
      ctx.fillStyle = 'rgba(255, 255, 230, 0.48)';
      for (let r = 0; r < this.craniumRows; r++) {
        const c = Math.floor(sweepPos - r * 0.5);
        if (c >= 0 && c < this.gridCols && isSolidChar(this.cranium[r].charAt(c))) {
          ctx.fillRect(ox + c * px, oy + r * px, px * 2, px);
        }
      }

      // Twinkling diamond sparkles
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) {
        const sx = ox + (8 + ((Math.floor(timeSec * 3) * 11 + i * 13) % 28)) * px;
        const sy = oy + (3 + ((Math.floor(timeSec * 3) * 7 + i * 9) % 18)) * px;
        ctx.fillRect(sx - px, sy, px * 3, px * 0.5);
        ctx.fillRect(sx, sy - px, px * 0.5, px * 3);
      }

      const saved = this.eyeMode;
      if (this.eyeMode === 'hollow') this.eyeMode = 'dollar';
      this._drawEyes(ctx, ox, oy, px, timeSec, Math.max(jawLevel, 0.4), '#ffffff', '#ff9900', '#ffd700');
      this.eyeMode = saved;
    }

    // 12) 🕶️ CYBER VISOR — Metallic Chrome Skull + Wide Animated LED Visor 2099
    _renderVisorSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, timeSec, jawLevel, audioEnergy) {
      const rgbShift = Math.round(3 + this.glitchPower * 15);
      ctx.save(); ctx.globalAlpha = 0.65;
      this._drawSolidSkull(ctx, ox - rgbShift, oy, px, jawDropPx, jawJitterX, '#00f0ff', '#005577', false);
      this._drawSolidSkull(ctx, ox + rgbShift, oy, px, jawDropPx, jawJitterX, '#d4ff00', '#667700', false);
      ctx.restore();

      if (jawDropPx > px * 0.35) {
        this._drawMouthInterior(ctx, ox, oy + (this.craniumRows - 1) * px, px, jawDropPx, jawLevel, audioEnergy, ['#00f0ff', '#d4ff00', '#ff005c', '#ffffff']);
      }

      // Brushed cyber-chrome metallic skull
      this._drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, '#d8e4f0', '#64748b', true, { halftoneDots: true });

      // Wide sleek glowing LED Visor wrapped across BOTH eyes (cols 5..39, rows 13..20)!
      const vx = ox + 5 * px;
      const vy = oy + 13 * px;
      const vw = 35 * px;
      const vh = 8 * px;

      ctx.save();
      ctx.fillStyle = '#070a14';
      ctx.fillRect(vx, vy, vw, vh);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = Math.max(2, px * 0.55);
      ctx.shadowBlur = 14; ctx.shadowColor = '#00f0ff';
      ctx.strokeRect(vx, vy, vw, vh);

      // Scanning laser pulse sweeping smoothly across the visor glass!
      const scanNorm = (Math.sin(timeSec * 5.2) + 1) / 2;
      const beamX = vx + px + scanNorm * (vw - px * 8);
      ctx.fillStyle = '#ff005c';
      ctx.fillRect(beamX, vy + px * 2.5, px * 6, px * 3);
      ctx.fillStyle = '#d4ff00';
      ctx.fillRect(beamX + px, vy + px * 3.2, px * 4, px * 1.6);

      // Diagonal glass glare reflection
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(vx + 3 * px, vy + px, 4 * px, px);
      ctx.fillRect(vx + 2 * px, vy + 2 * px, 3 * px, px);
      ctx.restore();

      // Still show locked avatar emotions over the visor if explicitly selected!
      if (this.lockedEyeMode) {
        this._drawEyes(ctx, ox, oy, px, timeSec, 0.6, '#d4ff00', '#ff005c', '#00f0ff');
      }
    }

    /* ======================================================================
       SHARED DRAWING HELPERS + 14 HYPE EMOTIONS RENDERER
       ====================================================================== */
    _stampColorBitmap(ctx, rows, startX, startY, px, colorMap, alpha = 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < rows[r].length; c++) {
          const ch = rows[r].charAt(c);
          const col = colorMap[ch];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(startX + c * px, startY + r * px, px, px);
        }
      }
      ctx.restore();
    }

    _drawNeonEdges(ctx, ox, oy, px, jawDropPx, jawJitterX, colLeft, colRight) {
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = colLeft;
      for (let r = 0; r < this.craniumRows; r++) {
        const row = this.cranium[r]; const edge = this.craniumEdge[r]; const y = oy + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          const x = ox + c * px;
          if (edge[c]) { ctx.fillStyle = (c < this.gridCols / 2) ? colLeft : colRight; ctx.fillRect(x, y, px, px); }
          else if (row.charAt(c) === 't') { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, px, px); }
        }
      }
      const jawStartY = oy + this.craniumRows * px + jawDropPx;
      const jawStartX = ox + jawJitterX;
      ctx.shadowColor = colRight;
      for (let r = 0; r < this.jawRows; r++) {
        const row = this.jaw[r]; const edge = this.jawEdge[r]; const y = jawStartY + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          const x = jawStartX + c * px;
          if (edge[c]) { ctx.fillStyle = (c < this.gridCols / 2) ? colRight : colLeft; ctx.fillRect(x, y, px, px); }
          else if (row.charAt(c) === 't') { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, px, px); }
        }
      }
      ctx.restore();
    }

    _drawSolidSkull(ctx, ox, oy, px, jawDropPx, jawJitterX, mainColor, shadeColor, isPrimary, opts = {}) {
      const drawHalf = (rows, startX, startY, isCranium) => {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r]; const y = startY + r * px;
          for (let c = 0; c < this.gridCols; c++) {
            const ch = row.charAt(c); if (ch === '.') continue;
            const x = startX + c * px;
            if (ch === 'e' || ch === 'n' || ch === 'g') {
              if (isPrimary) { ctx.fillStyle = '#050507'; ctx.fillRect(x, y, px, px); }
              continue;
            }
            if (isPrimary && isCranium && opts.drawCrack && this.crackSet.has(`${c},${r}`)) {
              ctx.fillStyle = opts.crackColor || '#ff005c'; ctx.fillRect(x, y, px, px); continue;
            }
            if (ch === '+') {
              if (isPrimary && opts.halftoneDots) {
                ctx.fillStyle = mainColor; ctx.fillRect(x, y, px, px);
                if ((r + c) % 2 === 0) {
                  ctx.fillStyle = shadeColor;
                  const inset = Math.max(1, Math.floor(px * 0.2));
                  ctx.fillRect(x + inset, y + inset, Math.max(2, px - inset * 2), Math.max(2, px - inset * 2));
                }
              } else {
                ctx.fillStyle = (r + c) % 2 === 0 ? shadeColor : mainColor; ctx.fillRect(x, y, px, px);
              }
              continue;
            }
            if (isPrimary && opts.stripeOverlay && ((r + c) % 7 === 0) && ch !== 't') {
              ctx.fillStyle = '#121218'; ctx.fillRect(x, y, px, px); continue;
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
      const bandRow = 4 + Math.floor(Math.random() * (this.craniumRows - 8));
      ctx.save();
      ctx.font = `800 ${Math.max(8, px)}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      for (let r = bandRow; r < Math.min(this.craniumRows, bandRow + 2); r++) {
        const row = this.cranium[r]; const y = oy + r * px;
        for (let c = 0; c < this.gridCols; c++) {
          if (!isSolidChar(row.charAt(c))) continue;
          const x = ox + c * px;
          ctx.fillStyle = '#050507'; ctx.fillRect(x, y, px, px);
          ctx.fillStyle = (c % 3 === 0) ? colA : ((c % 3 === 1) ? colB : '#ffffff');
          ctx.fillText(ASCII_MID[(r * 9 + c * 5) % ASCII_MID.length], x, y);
        }
      }
      ctx.restore();
    }

    _drawPixelCrown(ctx, ox, crownY, px, timeSec, mainCol = '#d4ff00', gemCol = '#ff005c') {
      const crownCols = PIXEL_CROWN[0].length;
      const startX = ox + Math.floor((this.gridCols - crownCols) / 2) * px;
      const bob = Math.round(Math.sin(timeSec * 6) * px * 0.6);
      for (let r = 0; r < PIXEL_CROWN.length; r++) {
        for (let c = 0; c < crownCols; c++) {
          if (PIXEL_CROWN[r].charAt(c) !== '1') continue;
          const x = startX + c * px; const y = crownY + r * px + bob;
          ctx.fillStyle = '#00f0ff'; ctx.fillRect(x - 2, y, px, px);
          ctx.fillStyle = gemCol; ctx.fillRect(x + 2, y, px, px);
          ctx.fillStyle = (r === 4 && (c === 5 || c === 9 || c === 13)) ? gemCol : mainCol;
          ctx.fillRect(x, y, px, px);
        }
      }
    }

    _drawMouthInterior(ctx, ox, mouthTopY, px, jawDropPx, jawLevel, audioEnergy, palette) {
      const x = ox + 11 * px; const w = 23 * px; const h = jawDropPx + px * 1.4;
      ctx.fillStyle = '#050507'; ctx.fillRect(x, mouthTopY, w, h);
      for (let i = 0; i < 23; i++) {
        if (Math.random() < 0.2) continue;
        const bh = Math.max(2, Math.floor(h * Math.min(1, (0.35 + Math.random() * 0.72) * (jawLevel + audioEnergy * 0.35))));
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(x + i * px + 1, mouthTopY + Math.floor((h - bh) / 2), Math.max(2, px - 2), bh);
      }
    }

    _drawEyes(ctx, ox, oy, px, timeSec, jawLevel, mainColor, echoA, echoB) {
      if (this.eyeMode === 'hollow' && jawLevel < 0.22) return;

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

      // Special animated Cyber-Loading radar spinner inside both sockets!
      if (this.eyeMode === 'loading') {
        [leftX + 4 * px, rightX + 4 * px].forEach((cx) => {
          const cy = eyeY + 3 * px;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(timeSec * 7.5);
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = Math.max(2, px * 0.9);
          ctx.beginPath();
          ctx.arc(0, 0, px * 2.5, 0, Math.PI * 1.35);
          ctx.stroke();
          ctx.strokeStyle = '#d4ff00';
          ctx.beginPath();
          ctx.arc(0, 0, px * 1.3, Math.PI, Math.PI * 2.1);
          ctx.stroke();
          ctx.restore();
        });
        return;
      }

      let leftPat = EYE_PATTERNS.x;
      let rightPat = EYE_PATTERNS.x;
      let col = mainColor;
      let col2 = null;

      switch (this.eyeMode) {
        case 'laugh':   leftPat = rightPat = EYE_PATTERNS.laugh; col = '#d4ff00'; break;
        case 'angry':   leftPat = EYE_PATTERNS.angryLeft; rightPat = EYE_PATTERNS.angryRight; col = '#ff005c'; break;
        case 'heart':   leftPat = rightPat = EYE_PATTERNS.heart; col = '#ff005c'; break;
        case 'alert':   leftPat = rightPat = EYE_PATTERNS.alert; col = '#d4ff00'; break;
        case 'ring':    leftPat = rightPat = EYE_PATTERNS.ring; col = '#00f0ff'; break;
        case 'dollar':  leftPat = rightPat = EYE_PATTERNS.dollar; col = '#d4ff00'; break;
        case 'fire':    leftPat = rightPat = EYE_PATTERNS.fire; col = '#ff4400'; col2 = '#ffee44'; break;
        case 'star':    leftPat = rightPat = EYE_PATTERNS.star; col = '#ffd700'; col2 = '#ffffff'; break;
        case 'spiral':  leftPat = rightPat = (Math.floor(timeSec * 8) % 2 === 0 ? EYE_PATTERNS.spiralA : EYE_PATTERNS.spiralB); col = '#c026d3'; break;
        case 'wink':    leftPat = EYE_PATTERNS.star; rightPat = EYE_PATTERNS.winkClosed; col = '#ff4fd8'; col2 = '#ffffff'; break;
        case 'glitch':  leftPat = rightPat = EYE_PATTERNS.glitch; col = '#d4ff00'; break;
        case 'cry':     leftPat = rightPat = EYE_PATTERNS.cry; col = '#00f0ff'; break;
      }

      this._stampEyePattern(ctx, leftPat, leftX, eyeY, px, col, col2, echoA, echoB);
      this._stampEyePattern(ctx, rightPat, rightX, eyeY, px, col, col2, echoA, echoB);

      // Animated pixel tears streaming down cheekbones for 😭 cry-laugh meme mode!
      if (this.eyeMode === 'cry') {
        const dropOffset = Math.floor((timeSec * 12) % 4);
        ctx.fillStyle = '#00f0ff';
        [leftX + 2 * px, rightX + 2 * px].forEach((tx) => {
          ctx.fillRect(tx, eyeY + (6 + dropOffset) * px, 4 * px, 2 * px);
        });
      }
    }

    _stampEyePattern(ctx, pattern, startX, startY, px, color, color2, echoA, echoB) {
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          const ch = pattern[r].charAt(c);
          if (ch !== '1' && ch !== '2') continue;
          const x = startX + c * px;
          const y = startY + r * px;
          ctx.fillStyle = echoA; ctx.fillRect(x + 2, y, px, px);
          ctx.fillStyle = echoB; ctx.fillRect(x - 2, y, px, px);
          ctx.fillStyle = (ch === '2' && color2) ? color2 : color;
          ctx.fillRect(x, y, px, px);
        }
      }
    }

    _getStyleFrameBounds(bx, by, bw, bh, px) {
      const style = this.activeStyle;
      const padX = Math.floor(px * (style === 'samurai' ? 3.8 : 2.6));
      const padBottom = Math.floor(px * 2.4);
      let topExtra = 0;
      if (style === 'bunny') topExtra = Math.floor(px * 12.2);
      else if (style === 'newyear') topExtra = Math.floor(px * 9.5);
      else if (style === 'samurai' || style === 'demon' || style === 'glitchcat' || style === 'gold' || style === 'acid') {
        topExtra = Math.floor(px * 7.8);
      }

      const x1 = Math.max(12, bx - padX);
      const x2 = Math.min(this.width - 12, bx + bw + padX);
      const y1 = Math.max(46, by - Math.floor(px * 2.2) - topExtra);
      const y2 = Math.min(this.height - 24, by + bh + padBottom);
      return { x1, y1, x2, y2 };
    }

    _renderStyleAura(ctx, bx, by, bw, bh, px, timeSec, jawLevel) {
      const meta = STYLE_META[this.activeStyle] || STYLE_META.punk;
      const { x1, y1, x2, y2 } = this._getStyleFrameBounds(bx, by, bw, bh, px);
      const cornerLen = px * 3.5;

      ctx.save();
      ctx.strokeStyle = this.glitchPower > 0.45 ? meta.accent : 'rgba(244, 244, 246, 0.72)';
      ctx.lineWidth = Math.max(2, Math.floor(px * 0.34));
      ctx.beginPath();
      ctx.moveTo(x1, y1 + cornerLen); ctx.lineTo(x1, y1); ctx.lineTo(x1 + cornerLen, y1);
      ctx.moveTo(x2 - cornerLen, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + cornerLen);
      ctx.moveTo(x1, y2 - cornerLen); ctx.lineTo(x1, y2); ctx.lineTo(x1 + cornerLen, y2);
      ctx.moveTo(x2 - cornerLen, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - cornerLen);
      ctx.stroke();

      if (jawLevel > 0.22 || this.glitchPower > 0.35) {
        const count = 4 + Math.floor(this.glitchPower * 7);
        ctx.font = `800 ${Math.max(12, px * 2.1)}px "JetBrains Mono", monospace`;
        for (let i = 0; i < count; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const fx = side < 0 ? x1 - px * (2 + Math.random() * 5) : x2 + px * (1.2 + Math.random() * 4);
          const fy = y1 + Math.random() * Math.max(40, y2 - y1);
          ctx.fillStyle = i % 3 === 0 ? meta.accent : (i % 3 === 1 ? meta.secondary : '#d4ff00');
          ctx.fillText(i % 3 === 0 ? '✕' : (i % 3 === 1 ? '▓' : '+'), fx, fy);
        }
      }
      ctx.restore();
    }

    _renderStyleBadge(ctx, bx, by, bw, px) {
      const meta = STYLE_META[this.activeStyle] || STYLE_META.punk;
      const { x1, y1, x2 } = this._getStyleFrameBounds(bx, by, bw, this.craniumRows * px, px);

      ctx.save();
      const fontSize = Math.max(11, Math.min(15, Math.floor(px * 1.45)));
      ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
      const tagText = `// ${meta.label}`;
      const textWidth = Math.ceil(ctx.measureText(tagText).width);
      const tw = textWidth + 28;
      const th = Math.max(22, Math.floor(fontSize * 1.85));

      // Place cleanly above top-right corner of the tall-adjusted bracket, clamped inside viewport!
      let tagX = x2 - tw + 4;
      if (tagX < x1) tagX = Math.floor((x1 + x2 - tw) / 2);
      tagX = Math.max(14, Math.min(this.width - tw - 14, tagX));
      const tagY = Math.max(36, y1 - th * 0.62);

      // Crisp dark outline + accent sticker so it ALWAYS reads cleanly over flames/horns/ears!
      ctx.fillStyle = '#050507';
      ctx.fillRect(tagX + 3, tagY + 3, tw, th);
      ctx.fillStyle = meta.accent;
      ctx.fillRect(tagX, tagY, tw, th);
      ctx.strokeStyle = '#050507';
      ctx.lineWidth = 2;
      ctx.strokeRect(tagX, tagY, tw, th);

      ctx.fillStyle = '#050507';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(tagText, tagX + tw / 2, tagY + th / 2 + 0.5);
      ctx.restore();
    }

    _renderIntroBackdrop(ctx, W, H, cx, cy, jawLevel) {
      ctx.save();
      if (jawLevel > 0.35) {
        const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.48);
        grad.addColorStop(0, `rgba(255, 0, 92, ${jawLevel * 0.24})`);
        grad.addColorStop(0.5, `rgba(0, 240, 255, ${jawLevel * 0.1})`);
        grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      }
      for (let i = this.introRings.length - 1; i >= 0; i--) {
        const ring = this.introRings[i];
        ring.radius += 26; ring.alpha *= 0.88;
        if (ring.alpha <= 0.03) { this.introRings.splice(i, 1); continue; }
        ctx.strokeStyle = ring.color; ctx.globalAlpha = ring.alpha; ctx.lineWidth = 4;
        ctx.strokeRect(cx - ring.radius, cy - ring.radius * 0.78, ring.radius * 2, ring.radius * 1.56);
      }
      ctx.restore();
    }

    _renderIntroLaughStamp(ctx, W, H, belowSkullY) {
      const word = this.introLaughWord || 'ХА-ХА!';
      ctx.save();
      const y = Math.min(H - 64, Math.max(belowSkullY + 46, H * 0.84));
      const x = W / 2 + (Math.random() - 0.5) * 28;
      const fontSize = Math.floor(Math.min(W * 0.1, 84));
      ctx.font = `800 ${fontSize}px "Rubik Glitch", "JetBrains Mono", monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#00f0ff'; ctx.fillText(word, x - 5, y - 2);
      ctx.fillStyle = '#ff005c'; ctx.fillText(word, x + 5, y + 2);
      ctx.fillStyle = this.introBeatCount >= 7 ? '#d4ff00' : '#ffffff'; ctx.fillText(word, x, y);
      ctx.restore();
    }

    _renderCutin(ctx, W, H, timeSec) {
      const cx = W / 2; const cy = H * 0.41;
      if (this.cutinMode === 'myos') {
        ctx.save();
        const boxW = Math.min(W * 0.72, 460); const boxH = 160;
        ctx.fillStyle = '#f4f4f6'; ctx.fillRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);
        ctx.fillStyle = '#050507'; ctx.font = '800 68px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('myOS 2.0', cx, cy - 8);
        ctx.font = '800 18px "JetBrains Mono", monospace';
        ctx.fillText('SYSTEM KERNEL // BREACHED', cx, cy + 44);
        ctx.strokeStyle = '#ff005c'; ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(cx - boxW * 0.46, cy - boxH * 0.6); ctx.lineTo(cx + boxW * 0.46, cy + boxH * 0.6);
        ctx.moveTo(cx + boxW * 0.46, cy - boxH * 0.6); ctx.lineTo(cx - boxW * 0.46, cy + boxH * 0.6);
        ctx.stroke();
        ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 6; ctx.stroke();
        ctx.restore();
      } else {
        const r = Math.min(W, H) * 0.16;
        ctx.save();
        ctx.translate(cx + (Math.random() - 0.5) * 14, cy + (Math.random() - 0.5) * 10);
        ctx.lineWidth = 12; ctx.strokeStyle = '#00f0ff';
        ctx.beginPath(); ctx.moveTo(-r * 1.65 - 6, 0); ctx.lineTo(0, -r * 0.95); ctx.lineTo(r * 1.65 - 6, 0); ctx.lineTo(0, r * 0.95); ctx.closePath(); ctx.stroke();
        ctx.strokeStyle = '#f4f4f6'; ctx.fillStyle = '#050507';
        ctx.beginPath(); ctx.moveTo(-r * 1.65, 0); ctx.lineTo(0, -r * 0.95); ctx.lineTo(r * 1.65, 0); ctx.lineTo(0, r * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
        const pupilX = Math.sin(timeSec * 30) * 10;
        ctx.fillStyle = '#ff005c'; ctx.fillRect(pupilX - r * 0.38, -r * 0.38, r * 0.76, r * 0.76);
        ctx.fillStyle = '#d4ff00'; ctx.fillRect(pupilX - r * 0.16, -r * 0.16, r * 0.32, r * 0.32);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 22px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText('МЫ ВИДИМ ВСЁ // WE SEE YOU', 0, r * 1.32);
        ctx.restore();
      }
    }
  }

  // Export style & emotion catalogs so every page stays automatically in sync!
  PermSecSkullRenderer.STYLE_LIST = STYLE_LIST;
  PermSecSkullRenderer.STYLE_META = STYLE_META;
  PermSecSkullRenderer.EMOTION_LIST = EMOTION_LIST;
  PermSecSkullRenderer.getStyleMenu = function (allowedIds) {
    const ids = Array.isArray(allowedIds) && allowedIds.length > 0
      ? allowedIds.filter((id) => Boolean(STYLE_META[id]))
      : STYLE_LIST;
    return [{ id: 'mix', label: '💀 СТИЛЬ: HYPE MIX' }].concat(
      ids.map((id) => ({ id, label: `💀 ${STYLE_META[id].label}` }))
    );
  };

  global.PermSecSkullRenderer = PermSecSkullRenderer;
})(window);
