/* ==========================================================================
   LAUNCHPAD PERMSEC — 4x4 Cyberpunk Drum Pad + 16-Step Pattern Sequencer
   Keyboard (1234/QWER/ASDF/ZXCV) + Mouse/Touch + Procedural Web Audio + Skull!
   ========================================================================== */

(function () {
  'use strict';

  const PADS = [
    // Row 1: Drums
    { id: 'kick',   key: '1', label: 'KICK 808',    color: 'pad-cyan',    type: 'kick' },
    { id: 'snare',  key: '2', label: 'CYBER SNARE', color: 'pad-cyan',    type: 'snare' },
    { id: 'clap',   key: '3', label: 'CLAP CRUSH',  color: 'pad-cyan',    type: 'clap' },
    { id: 'hat',    key: '4', label: 'HI-HAT',      color: 'pad-cyan',    type: 'hat' },
    // Row 2: Bass
    { id: 'b1',     key: 'Q', label: 'BASS D1',     color: 'pad-acid',    type: 'bass', freq: 73.42 },
    { id: 'b2',     key: 'W', label: 'BASS Eb1',    color: 'pad-acid',    type: 'bass', freq: 77.78 },
    { id: 'b3',     key: 'E', label: 'BASS F1',     color: 'pad-acid',    type: 'bass', freq: 87.31 },
    { id: 'b4',     key: 'R', label: 'BASS A1',     color: 'pad-acid',    type: 'bass', freq: 110.0 },
    // Row 3: Synth Leads
    { id: 'l1',     key: 'A', label: 'LEAD D4',     color: 'pad-white',   type: 'lead', freq: 293.66 },
    { id: 'l2',     key: 'S', label: 'LEAD F4',     color: 'pad-white',   type: 'lead', freq: 349.23 },
    { id: 'l3',     key: 'D', label: 'LEAD G4',     color: 'pad-white',   type: 'lead', freq: 392.0 },
    { id: 'l4',     key: 'F', label: 'LEAD A4',     color: 'pad-white',   type: 'lead', freq: 440.0 },
    // Row 4: PermSec FX & Skull Vocals
    { id: 'fx1',    key: 'Z', label: 'GLITCH RIP',  color: 'pad-magenta', type: 'glitch' },
    { id: 'fx2',    key: 'X', label: 'MODEM ZAP',   color: 'pad-magenta', type: 'modem' },
    { id: 'fx3',    key: 'C', label: '💀 HA-HA!',   color: 'pad-magenta', type: 'laugh' },
    { id: 'fx4',    key: 'V', label: '💀 ROAR!',    color: 'pad-magenta', type: 'scream' }
  ];

  // Key mapping including Russian keyboard equivalents
  const KEY_TO_PAD = {
    '1': 0, '2': 1, '3': 2, '4': 3,
    'q': 4, 'й': 4, 'w': 5, 'ц': 5, 'e': 6, 'у': 6, 'r': 7, 'к': 7,
    'a': 8, 'ф': 8, 's': 9, 'ы': 9, 'd': 10, 'в': 10, 'f': 11, 'а': 11,
    'z': 12, 'я': 12, 'x': 13, 'ч': 13, 'c': 14, 'с': 14, 'v': 15, 'м': 15
  };

  const SEQ_TRACKS = [
    { name: 'KICK',  padIdx: 0 },
    { name: 'SNARE', padIdx: 1 },
    { name: 'HAT',   padIdx: 3 },
    { name: 'BASS',  padIdx: 4 }
  ];

  const PRESETS = {
    cyber: [
      [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,0],
      [1,0,0,1, 0,0,1,0, 1,0,0,0, 0,1,0,1]
    ],
    phonk: [
      [1,0,0,1, 0,0,1,0, 1,0,1,0, 0,0,1,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
      [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      [1,0,0,1, 0,0,0,1, 1,0,1,0, 0,0,1,0]
    ],
    glitch: [
      [1,0,1,0, 0,1,0,0, 1,0,0,1, 0,1,1,0],
      [0,0,0,1, 1,0,0,0, 0,1,0,0, 1,0,0,1],
      [1,0,1,1, 0,1,1,0, 1,1,0,1, 1,0,1,1],
      [1,1,0,0, 0,0,1,1, 0,1,0,1, 1,0,0,0]
    ]
  };

  // DOM
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const padGrid = document.getElementById('lp-grid');
  const seqGrid = document.getElementById('lp-seq');
  const btnSeqPlay = document.getElementById('lp-play');
  const btnSeqClear = document.getElementById('lp-clear');
  const bpmRange = document.getElementById('lp-bpm');
  const bpmVal = document.getElementById('lp-bpm-val');

  const permAudio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let padEls = [];
  let seqState = PRESETS.cyber.map((r) => r.slice());
  let seqCells = [];
  let seqRunning = false;
  let seqStep = 0;
  let seqTimer = null;
  let bpm = 124;
  let energyBoost = 0;
  let jawBoost = 0;

  function synthPadSound(pad) {
    permAudio.init();
    const ctx = permAudio.ctx;
    const out = permAudio.compressor;
    const now = ctx.currentTime;

    if (pad.type === 'kick') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
      g.gain.setValueAtTime(0.88, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g); g.connect(out);
      osc.start(now); osc.stop(now + 0.3);
      bg.pulse(0.95);
      skull.triggerGlitch(0.6, 'glitch');
      energyBoost = 1;
    } else if (pad.type === 'snare') {
      const src = ctx.createBufferSource();
      src.buffer = permAudio.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(1950, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      src.connect(bp); bp.connect(g); g.connect(out);
      src.start(now, Math.random() * 0.5, 0.16);
      jawBoost = Math.max(jawBoost, 0.65);
      energyBoost = Math.max(energyBoost, 0.7);
    } else if (pad.type === 'clap') {
      [0, 0.018, 0.036].forEach((off) => {
        const src = ctx.createBufferSource();
        src.buffer = permAudio.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass'; hp.frequency.setValueAtTime(1400, now + off);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.32, now + off);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
        src.connect(hp); hp.connect(g); g.connect(out);
        src.start(now + off, Math.random() * 0.5, 0.1);
      });
      energyBoost = Math.max(energyBoost, 0.65);
    } else if (pad.type === 'hat') {
      const src = ctx.createBufferSource();
      src.buffer = permAudio.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.setValueAtTime(7800, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      src.connect(hp); hp.connect(g); g.connect(out);
      src.start(now, Math.random() * 0.5, 0.06);
    } else if (pad.type === 'bass') {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(pad.freq, now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(760, now);
      flt.frequency.exponentialRampToValueAtTime(120, now + 0.24);
      flt.Q.setValueAtTime(5, now);
      g.gain.setValueAtTime(0.4, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(flt); flt.connect(g); g.connect(out);
      osc.start(now); osc.stop(now + 0.28);
      bg.pulse(0.6);
      energyBoost = Math.max(energyBoost, 0.72);
    } else if (pad.type === 'lead') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(pad.freq, now);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g); g.connect(out);
      osc.start(now); osc.stop(now + 0.24);
      jawBoost = Math.max(jawBoost, 0.78);
    } else if (pad.type === 'glitch') {
      permAudio.playGlitchHit(false);
      skull.triggerGlitch(1.1, 'glitch');
      bg.pulse(1.0);
    } else if (pad.type === 'modem') {
      permAudio.playDataScreech(now, 10, 0.02, 0.22);
      skull.triggerGlitch(0.9, 'talk');
    } else if (pad.type === 'laugh') {
      permAudio.playSkullChatter('laugh');
      skull.triggerGlitch(1.1, 'laugh');
      bg.pulse(0.95);
    } else if (pad.type === 'scream') {
      permAudio.playSkullChatter('scream');
      skull.triggerGlitch(1.3, 'scream');
      bg.pulse(1.2);
    }
  }

  function triggerPad(index) {
    const pad = PADS[index];
    if (!pad) return;
    synthPadSound(pad);
    const el = padEls[index];
    if (el) {
      el.classList.add('pad-hit');
      setTimeout(() => el.classList.remove('pad-hit'), 130);
    }
  }

  function buildPads() {
    padGrid.innerHTML = '';
    padEls = PADS.map((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lp-pad ${p.color}`;
      btn.innerHTML = `<span class="pad-key">${p.key}</span><strong class="pad-lbl">${p.label}</strong>`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerPad(idx);
      });
      padGrid.appendChild(btn);
      return btn;
    });
  }

  function buildSequencer() {
    seqGrid.innerHTML = '';
    seqCells = [];
    SEQ_TRACKS.forEach((tr, r) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'seq-row';
      const lbl = document.createElement('span');
      lbl.className = 'seq-lbl';
      lbl.textContent = tr.name;
      rowEl.appendChild(lbl);

      const cells = [];
      for (let c = 0; c < 16; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `seq-cell ${seqState[r][c] ? 'seq-on' : ''} ${c % 4 === 0 ? 'seq-beat' : ''}`;
        cell.addEventListener('click', () => {
          seqState[r][c] = seqState[r][c] ? 0 : 1;
          cell.classList.toggle('seq-on', Boolean(seqState[r][c]));
        });
        rowEl.appendChild(cell);
        cells.push(cell);
      }
      seqCells.push(cells);
      seqGrid.appendChild(rowEl);
    });
  }

  function refreshSeqUI() {
    for (let r = 0; r < SEQ_TRACKS.length; r++) {
      for (let c = 0; c < 16; c++) {
        seqCells[r][c].classList.toggle('seq-on', Boolean(seqState[r][c]));
      }
    }
  }

  function startSequencer() {
    permAudio.init();
    if (seqRunning) {
      stopSequencer();
      return;
    }
    seqRunning = true;
    seqStep = 0;
    btnSeqPlay.textContent = '⏹ СТОП ЛУП';
    btnSeqPlay.classList.add('ctrl-btn-accent');
    scheduleSeqStep();
  }

  function stopSequencer() {
    seqRunning = false;
    if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
    btnSeqPlay.textContent = '▶ ИГРАТЬ ЛУП';
    btnSeqPlay.classList.remove('ctrl-btn-accent');
    seqCells.forEach((row) => row.forEach((cell) => cell.classList.remove('seq-now')));
  }

  function scheduleSeqStep() {
    if (!seqRunning) return;
    const stepMs = (60 / bpm / 4) * 1000;
    const cur = seqStep % 16;

    for (let r = 0; r < SEQ_TRACKS.length; r++) {
      for (let c = 0; c < 16; c++) {
        seqCells[r][c].classList.toggle('seq-now', c === cur);
      }
      if (seqState[r][cur]) {
        // Slightly vary bass pitch across steps for instant groove!
        if (r === 3) {
          const bassPads = [4, 4, 5, 6];
          triggerPad(bassPads[Math.floor(cur / 4) % bassPads.length]);
        } else {
          triggerPad(SEQ_TRACKS[r].padIdx);
        }
      }
    }

    seqStep++;
    seqTimer = setTimeout(scheduleSeqStep, stepMs);
  }

  btnSeqPlay.addEventListener('click', startSequencer);
  btnSeqClear.addEventListener('click', () => {
    seqState = SEQ_TRACKS.map(() => new Array(16).fill(0));
    refreshSeqUI();
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      seqState = p.map((r) => r.slice());
      refreshSeqUI();
      if (!seqRunning) startSequencer();
    });
  });

  bpmRange.addEventListener('input', () => {
    bpm = Number(bpmRange.value);
    bpmVal.textContent = `${bpm} BPM`;
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); startSequencer(); return; }
    const idx = KEY_TO_PAD[e.key.toLowerCase()];
    if (typeof idx === 'number') triggerPad(idx);
  });

  window.addEventListener('resize', () => { bg.resize(); skull.resize(); });

  buildPads();
  buildSequencer();

  const t0 = performance.now();
  function loop(now) {
    const t = (now - t0) * 0.001;
    energyBoost *= 0.9;
    jawBoost *= 0.84;
    const jaw = Math.max(jawBoost, permAudio.getJawLevel());
    bg.render(t, energyBoost);
    skull.render(t, Math.min(1, jaw), energyBoost);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
