/* ==========================================================================
   LAUNCHPAD PERMSEC v2 — Fixed & Supercharged Drum & Bass / Cyberpunk Synth
   16 punchy pads (1234/QWER/ASDF/ZXCV + mouse/touch) + 16-step looper
   Presets: DRUM & BASS (172 BPM) | CYBERPUNK (126) | PHONK (136) | GLITCH (145)
   ========================================================================== */

(function () {
  'use strict';

  const PADS = [
    // Row 1: Punchy Drums
    { id: 'kick',  key: '1', label: 'KICK 808',    color: 'pad-cyan',    type: 'kick' },
    { id: 'snare', key: '2', label: 'DnB SNARE',   color: 'pad-cyan',    type: 'snare' },
    { id: 'clap',  key: '3', label: 'CLAP CRUSH',  color: 'pad-cyan',    type: 'clap' },
    { id: 'hat',   key: '4', label: 'HI-HAT',      color: 'pad-cyan',    type: 'hat' },
    // Row 2: Heavy Reese / Sub Bass (with rich upper harmonics audible on ALL speakers!)
    { id: 'b1',    key: 'Q', label: 'REESE D',     color: 'pad-acid',    type: 'bass', freq: 73.42 },
    { id: 'b2',    key: 'W', label: 'REESE Eb',    color: 'pad-acid',    type: 'bass', freq: 77.78 },
    { id: 'b3',    key: 'E', label: 'REESE F',     color: 'pad-acid',    type: 'bass', freq: 87.31 },
    { id: 'b4',    key: 'R', label: 'REESE A',     color: 'pad-acid',    type: 'bass', freq: 110.0 },
    // Row 3: Cyberpunk Leads
    { id: 'l1',    key: 'A', label: 'LEAD D4',     color: 'pad-white',   type: 'lead', freq: 293.66 },
    { id: 'l2',    key: 'S', label: 'LEAD F4',     color: 'pad-white',   type: 'lead', freq: 349.23 },
    { id: 'l3',    key: 'D', label: 'LEAD G4',     color: 'pad-white',   type: 'lead', freq: 392.0 },
    { id: 'l4',    key: 'F', label: 'LEAD A4',     color: 'pad-white',   type: 'lead', freq: 440.0 },
    // Row 4: Glitch FX & Skull Vocals
    { id: 'fx1',   key: 'Z', label: 'GLITCH RIP',  color: 'pad-magenta', type: 'glitch' },
    { id: 'fx2',   key: 'X', label: 'MODEM ZAP',   color: 'pad-magenta', type: 'modem' },
    { id: 'fx3',   key: 'C', label: '💀 HA-HA!',   color: 'pad-magenta', type: 'laugh' },
    { id: 'fx4',   key: 'V', label: '💀 ROAR!',    color: 'pad-magenta', type: 'scream' }
  ];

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
    dnb: {
      bpm: 172,
      grid: [
        [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0], // Classic 2-step Drum & Bass Kick
        [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0], // Snappy 2 & 4 DnB Snare
        [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,0], // Fast rolling DnB hats
        [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,1,0,1]  // Rolling Reese Bass
      ]
    },
    cyber: {
      bpm: 126,
      grid: [
        [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
        [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
        [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,0],
        [1,0,0,1, 0,0,1,0, 1,0,0,0, 0,1,0,1]
      ]
    },
    phonk: {
      bpm: 136,
      grid: [
        [1,0,0,1, 0,0,1,0, 1,0,1,0, 0,0,1,0],
        [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
        [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
        [1,0,0,1, 0,0,0,1, 1,0,1,0, 0,0,1,0]
      ]
    },
    glitch: {
      bpm: 145,
      grid: [
        [1,0,1,0, 0,1,0,0, 1,0,0,1, 0,1,1,0],
        [0,0,0,1, 1,0,0,0, 0,1,0,0, 1,0,0,1],
        [1,0,1,1, 0,1,1,0, 1,1,0,1, 1,0,1,1],
        [1,1,0,0, 0,0,1,1, 0,1,0,1, 1,0,0,0]
      ]
    }
  };

  const SKULL_STYLES = window.PermSecSkullRenderer.getStyleMenu();

  // DOM
  const bgCanvas = document.getElementById('bg-canvas');
  const skullCanvas = document.getElementById('skull-canvas');
  const padGrid = document.getElementById('lp-grid');
  const seqGrid = document.getElementById('lp-seq');
  const btnSeqPlay = document.getElementById('lp-play');
  const btnSeqClear = document.getElementById('lp-clear');
  const btnStyle = document.getElementById('lp-style');
  const btnStyleLabel = document.getElementById('lp-style-label');
  const btnMute = document.getElementById('lp-mute');
  const bpmRange = document.getElementById('lp-bpm');
  const bpmVal = document.getElementById('lp-bpm-val');
  const volRange = document.getElementById('lp-vol');

  const permAudio = new window.PermSecAudio();
  const bg = new window.PermSecBackground(bgCanvas);
  const skull = new window.PermSecSkullRenderer(skullCanvas);
  skull.onStyleChange = (id) => bg.setActiveStyle(id);

  let padEls = [];
  let seqState = PRESETS.dnb.grid.map((r) => r.slice());
  let seqCells = [];
  let seqRunning = false;
  let seqStep = 0;
  let seqTimer = null;
  let bpm = PRESETS.dnb.bpm;
  let styleIndex = 0;
  let energyBoost = 0;
  let jawBoost = 0;

  function ensureReadyAudio() {
    permAudio.init();
    if (permAudio.ctx && permAudio.ctx.state === 'suspended') {
      permAudio.ctx.resume().catch(() => {});
    }
    if (permAudio.masterGain && permAudio.ctx && !permAudio.isMuted) {
      permAudio.masterVolume = parseFloat(volRange.value);
      permAudio.masterGain.gain.setValueAtTime(permAudio.masterVolume, permAudio.ctx.currentTime);
    }
    return permAudio.ctx;
  }

  function synthPadSound(pad) {
    const ctx = ensureReadyAudio();
    if (!ctx) return;
    const out = permAudio.compressor;
    const now = ctx.currentTime;

    if (pad.type === 'kick') {
      // Punchy club/DnB kick: sine body + crisp click transient + soft overdrive!
      const osc = ctx.createOscillator();
      const click = ctx.createOscillator();
      const clip = ctx.createWaveShaper();
      const g = ctx.createGain();
      const cg = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.24);

      click.type = 'triangle';
      click.frequency.setValueAtTime(920, now);
      click.frequency.exponentialRampToValueAtTime(120, now + 0.025);
      cg.gain.setValueAtTime(0.35, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      clip.curve = permAudio.clipCurve;
      g.gain.setValueAtTime(0.95, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

      osc.connect(clip);
      clip.connect(g);
      click.connect(cg);
      cg.connect(g);
      g.connect(out);

      osc.start(now); click.start(now);
      osc.stop(now + 0.29); click.stop(now + 0.04);

      bg.pulse(0.95);
      skull.triggerGlitch(0.55, 'glitch');
      energyBoost = 1;
    } else if (pad.type === 'snare') {
      // Crispy DnB snare: snappy 210Hz body tone + bright white-noise crack!
      const tone = ctx.createOscillator();
      const tg = ctx.createGain();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(240, now);
      tone.frequency.exponentialRampToValueAtTime(115, now + 0.075);
      tg.gain.setValueAtTime(0.5, now);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      tone.connect(tg); tg.connect(out);
      tone.start(now); tone.stop(now + 0.1);

      const src = ctx.createBufferSource();
      src.buffer = permAudio.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'highpass'; bp.frequency.setValueAtTime(1100, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.48, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      src.connect(bp); bp.connect(ng); ng.connect(out);
      src.start(now, Math.random() * 0.5, 0.18);

      jawBoost = Math.max(jawBoost, 0.72);
      energyBoost = Math.max(energyBoost, 0.78);
    } else if (pad.type === 'clap') {
      [0, 0.016, 0.032].forEach((off) => {
        const src = ctx.createBufferSource();
        src.buffer = permAudio.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.setValueAtTime(1600, now + off); bp.Q.setValueAtTime(1.2, now + off);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.38, now + off);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.095);
        src.connect(bp); bp.connect(g); g.connect(out);
        src.start(now + off, Math.random() * 0.5, 0.11);
      });
      energyBoost = Math.max(energyBoost, 0.65);
    } else if (pad.type === 'hat') {
      const src = ctx.createBufferSource();
      src.buffer = permAudio.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.setValueAtTime(7200, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      src.connect(hp); hp.connect(g); g.connect(out);
      src.start(now, Math.random() * 0.5, 0.065);
    } else if (pad.type === 'bass') {
      // FAT DETUNED REESE / NEUROFUNK BASS (sub + detuned mid saws + overdrive -> audible on ANY speaker!)
      const sub = ctx.createOscillator();
      const saw1 = ctx.createOscillator();
      const saw2 = ctx.createOscillator();
      const mix = ctx.createGain();
      const shaper = ctx.createWaveShaper();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      sub.type = 'sine';
      sub.frequency.setValueAtTime(pad.freq, now);

      saw1.type = 'sawtooth';
      saw1.frequency.setValueAtTime(pad.freq * 2.0, now); // +1 octave for crisp speaker growl
      saw1.detune.setValueAtTime(-14, now);

      saw2.type = 'sawtooth';
      saw2.frequency.setValueAtTime(pad.freq * 2.0, now);
      saw2.detune.setValueAtTime(14, now);

      shaper.curve = permAudio.clipCurve;
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1850, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      flt.Q.setValueAtTime(4.8, now);

      mix.gain.setValueAtTime(0.55, now);
      g.gain.setValueAtTime(0.55, now);
      g.gain.setValueAtTime(0.48, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

      sub.connect(mix); saw1.connect(mix); saw2.connect(mix);
      mix.connect(shaper); shaper.connect(flt); flt.connect(g); g.connect(out);

      sub.start(now); saw1.start(now); saw2.start(now);
      sub.stop(now + 0.31); saw1.stop(now + 0.31); saw2.stop(now + 0.31);

      bg.pulse(0.75);
      energyBoost = Math.max(energyBoost, 0.85);
    } else if (pad.type === 'lead') {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(pad.freq, now);
      osc2.frequency.setValueAtTime(pad.freq * 1.004, now);
      flt.type = 'lowpass'; flt.frequency.setValueAtTime(2800, now);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(flt); osc2.connect(flt); flt.connect(g); g.connect(out);
      osc.start(now); osc2.start(now);
      osc.stop(now + 0.26); osc2.stop(now + 0.26);
      jawBoost = Math.max(jawBoost, 0.82);
    } else if (pad.type === 'glitch') {
      permAudio.playGlitchHit(false);
      skull.triggerGlitch(1.15, 'glitch');
      bg.pulse(1.0);
    } else if (pad.type === 'modem') {
      permAudio.playDataScreech(now, 10, 0.02, 0.24);
      skull.triggerGlitch(0.95, 'talk');
    } else if (pad.type === 'laugh') {
      permAudio.playSkullChatter('laugh');
      skull.triggerGlitch(1.15, 'laugh');
      bg.pulse(1.0);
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
    ensureReadyAudio();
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
      bpm = p.bpm;
      bpmRange.value = String(bpm);
      bpmVal.textContent = `${bpm} BPM`;
      seqState = p.grid.map((r) => r.slice());
      refreshSeqUI();
      if (!seqRunning) startSequencer();
    });
  });

  bpmRange.addEventListener('input', () => {
    bpm = Number(bpmRange.value);
    bpmVal.textContent = `${bpm} BPM`;
  });

  volRange.addEventListener('input', () => {
    if (permAudio.ctx && permAudio.masterGain && !permAudio.isMuted) {
      permAudio.masterVolume = parseFloat(volRange.value);
      permAudio.masterGain.gain.setTargetAtTime(permAudio.masterVolume, permAudio.ctx.currentTime, 0.02);
    }
  });

  btnMute.addEventListener('click', () => {
    ensureReadyAudio();
    const m = permAudio.toggleMute();
    btnMute.textContent = m ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
    btnMute.classList.toggle('ctrl-btn-active', !m);
  });

  btnStyle.addEventListener('click', () => {
    styleIndex = (styleIndex + 1) % SKULL_STYLES.length;
    const st = SKULL_STYLES[styleIndex];
    btnStyleLabel.textContent = st.label;
    skull.setStyleMode(st.id);
    bg.setActiveStyle(skull.getActiveStyle());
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
  bpmRange.value = String(bpm);
  bpmVal.textContent = `${bpm} BPM`;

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
