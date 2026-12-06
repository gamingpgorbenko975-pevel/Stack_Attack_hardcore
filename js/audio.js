/**
 * STACK ATTACK: КОНТРАБАНДА — audio.js
 * Брутальная процедурная музыка и звуковые эффекты на Web Audio API.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Helper to parse compact step strings like "D2 . D2 . F2 . E2 ."
  const NOTE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4,
    F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9,
    'A#': 10, Bb: 10, B: 11,
  };

  function parseNotes(str) {
    return str
      .trim()
      .split(/\s+/)
      .map((tok) => {
      if (tok === '.' || tok === '-')
        return null;
      const m = tok.match(/^([A-G][#b]?)(\d)$/);
      if (!m)
        return null;
      return (parseInt(m[2], 10) + 1) * 12 + NOTE_MAP[m[1]];
    });
  }

  function parseHits(str) {
    return str
      .replace(/\s+/g, '')
      .split('')
      .map((ch) => (ch === 'X' ? 2 : ch === 'x' || ch === '1' ? 1 : 0));
  }

  const TRACKS = {
    // Retro Nastya studio startup jingle (warm FM-retro + heavy industrial sting)
    splash: {
      bpm: 132,
      steps: 16,
      bass: parseNotes('D2 . . . A1 . . . F2 . G2 . A2 . . .'),
      riff: parseNotes('. . . . . . . . . . . . D3 . . .'),
      lead: parseNotes('D4 F4 A4 D5 C5 A4 F4 G4 A4 C5 D5 F5 A5 . . .'),
      kick: parseHits('X... x... x... X...'),
      snare: parseHits('.... .... .... X...'),
      hat: parseHits('x.x. x.x. x.x. x...'),
      clang: parseHits('.... .... .... X...'),
      bassWave: 'sawtooth',
      leadWave: 'square',
      leadCutoff: 3400,
      distAmount: 22,
      loop: false,
    },

    // Eerie dark warehouse suspense for intro cutscene
    cutscene: {
      bpm: 86,
      steps: 32,
      bass: parseNotes('C2 . . . . . . . C2 . . . Db2 . . . ' +
        'C2 . . . . . . . G1 . . . Bb1 . . .'),
      riff: parseNotes('. . . . . . . . . . . . . . . . ' +
        '. . . . . . . . . . . . . . . .'),
      lead: parseNotes('G4 . . . . . Eb4 . . . . . . . . . ' +
        'F#4 . . . . . . . C4 . . . . . . .'),
      kick: parseHits('x....... ........ x....... ....x...'),
      snare: parseHits('........ ........ ........ ........'),
      hat: parseHits('..x...x. ..x...x. ..x...x. ..x...x.'),
      clang: parseHits('........ ....x... ........ ........'),
      bassWave: 'triangle',
      leadWave: 'sine',
      leadCutoff: 1100,
      distAmount: 8,
      loop: true,
    },

    // Title: Heavy D-Phrygian Industrial Anthem
    title: {
      bpm: 136,
      steps: 32,
      bass: parseNotes('D2 D2 . D2 Eb2 . D2 . D2 D2 F2 . E2 . C2 . ' +
        'D2 D2 . D2 G2 . F2 . Eb2 . D2 C2 Bb1 . A1 .'),
      riff: parseNotes('D2 . . D2 Eb2 . . . D2 . F2 . . . C2 . ' +
        'D2 . . D2 G2 . F2 . Eb2 . . . Bb1 . A1 .'),
      lead: parseNotes('D4 . . . Eb4 . F4 . A4 . G4 . F4 . Eb4 . ' +
        'D4 . F4 . G4 . Bb4 . A4 . G4 F4 E4 . . .'),
      kick: parseHits('Xx.x..x. Xx.x..x. Xx.x..x. Xx.xx.x.'),
      snare: parseHits('....X... ....X... ....X... ....X.x.'),
      hat: parseHits('x.x.x.x. x.x.x.x. x.x.x.x. x.x.xxxx'),
      clang: parseHits('X....... ....x... X....... ..x.....'),
      bassWave: 'sawtooth',
      leadWave: 'square',
      leadCutoff: 2800,
      distAmount: 55,
      loop: true,
    },

    // Level 1: Warehouse — Crunchy Industrial Groove / Stack Attack Metal Homage (E-minor)
    level1: {
      bpm: 130,
      steps: 32,
      bass: parseNotes('E2 . E2 E2 G2 . E2 . A2 . G2 . F#2 . D2 . ' +
        'E2 . E2 E2 B2 . A2 . G2 . F#2 E2 D2 . B1 .'),
      riff: parseNotes('E2 . . E2 G2 . . . A2 . . . F#2 . . . ' +
        'E2 . . E2 B2 . A2 . G2 . . . D2 . B1 .'),
      lead: parseNotes('E4 . G4 . B4 . A4 G4 A4 . B4 . D5 . B4 . ' +
        'E5 . D5 . B4 . A4 G4 F#4 . G4 A4 B4 . . .'),
      kick: parseHits('X..x.x.. X..x..x. X..x.x.. X.x.x.x.'),
      snare: parseHits('....X... ....X..x ....X... ....X.x.'),
      hat: parseHits('x.xxx.xx x.xxx.xx x.xxx.xx x.xxxxxx'),
      clang: parseHits('....x... ..x..... ....x... X...x...'),
      bassWave: 'sawtooth',
      leadWave: 'square',
      leadCutoff: 2600,
      distAmount: 50,
      loop: true,
    },

    // Level 2: The Port — Fast Stormy Thrash / Darksynth Metal (C-minor, 152 BPM)
    level2: {
      bpm: 152,
      steps: 32,
      bass: parseNotes('C2 C2 C2 G2 C2 C2 Eb2 F2 Ab1 Ab1 Ab1 Eb2 Bb1 Bb1 F2 G2 ' +
        'C2 C2 C2 Bb2 G2 G2 F2 Eb2 F2 F2 Eb2 D2 G1 G1 B1 D2'),
      riff: parseNotes('C2 . . . . . Eb2 . Ab1 . . . Bb1 . . . ' +
        'C2 . . . G2 . . . F2 . . . G1 . B1 .'),
      lead: parseNotes('C5 . Eb5 G5 F5 . Eb5 D5 Eb5 . C5 Ab4 Bb4 . D5 F5 ' +
        'G5 . F5 Eb5 D5 . C5 Bb4 C5 . D5 Eb5 D5 . B4 G4'),
      kick: parseHits('Xxxx..xx Xxxx..xx Xxxx..xx Xx.xxx.x'),
      snare: parseHits('....X... ....X... ....X... ....X..X'),
      hat: parseHits('xxxxxxxx xxxxxxxx xxxxxxxx xxxxxxxx'),
      clang: parseHits('X....... ........ X....... ....X...'),
      bassWave: 'sawtooth',
      leadWave: 'sawtooth',
      leadCutoff: 3400,
      distAmount: 62,
      loop: true,
    },

    // Level 3: Cargo Ship Labyrinth — Claustrophobic Dark Cyber-Industrial (F#-minor, 118 BPM)
    level3: {
      bpm: 118,
      steps: 32,
      bass: parseNotes('F#1 . F#2 . F#1 . G1 . F#1 . A1 . C#2 . B1 . ' +
        'F#1 . F#2 . D2 . C#2 . B1 . A1 . G1 . E1 .'),
      riff: parseNotes('F#2 . . . . . G2 . . . . . C#2 . . . ' +
        'F#2 . . . D2 . . . B1 . . . G1 . . .'),
      lead: parseNotes('C#5 . . . . . D5 . C#5 . . A4 F#4 . . . ' +
        'A4 . . . B4 . . . G4 . F#4 . E4 . C#4 .'),
      kick: parseHits('X...x... ..x.X... X...x... x..x..x.'),
      snare: parseHits('....X... ....X... ....X... ....X.x.'),
      hat: parseHits('x.x.x.x. xxx.x.x. x.x.x.x. x.xxx.xx'),
      clang: parseHits('..x..... ......x. ..x..... X.....x.'),
      bassWave: 'square',
      leadWave: 'triangle',
      leadCutoff: 2000,
      distAmount: 42,
      loop: true,
    },

    // Level 3 Minigame: Ship Hold Stack Attack — Frantic 8-bit Metal (A-minor, 162 BPM)
    minigame: {
      bpm: 162,
      steps: 32,
      bass: parseNotes('A2 E2 A2 E2 C3 E2 B2 E2 F2 C2 F2 C2 G2 D2 E2 B1 ' +
        'A2 E2 A2 C3 D3 A2 C3 A2 F2 F2 E2 E2 D2 E2 G#2 B2'),
      riff: parseNotes('A2 . . A2 C3 . B2 . F2 . . F2 G2 . E2 . ' +
        'A2 . . C3 D3 . C3 . F2 . E2 . D2 . E2 .'),
      lead: parseNotes('A4 C5 E5 A5 G5 E5 D5 C5 F4 A4 C5 F5 E5 D5 C5 B4 ' +
        'A4 B4 C5 E5 F5 E5 D5 C5 D5 C5 B4 A4 G#4 B4 E5 .'),
      kick: parseHits('X.x.X.x. X.x.X.x. X.x.X.x. X.xxX.xx'),
      snare: parseHits('..X...X. ..X...X. ..X...X. ..X.x.X.'),
      hat: parseHits('xxxxxxxx xxxxxxxx xxxxxxxx xxxxxxxx'),
      clang: parseHits('X...X... X...X... X...X... X.X.X.X.'),
      bassWave: 'square',
      leadWave: 'square',
      leadCutoff: 4000,
      distAmount: 48,
      loop: true,
    },

    // Level 4: Secret Smugglers' Vault — Brutal Syncopated Djent/Hardcore (B-Phrygian, 166 BPM)
    level4: {
      bpm: 166,
      steps: 32,
      bass: parseNotes('B1 B1 . B1 C2 . B1 B1 . C2 B1 . F2 . E2 . ' +
        'B1 B1 . C2 D2 . B1 . C2 . G2 F#2 E2 . C2 .'),
      riff: parseNotes('B1 B1 . B1 C2 . B1 B1 . C2 . . F2 . E2 . ' +
        'B1 B1 . C2 D2 . . . C2 . G2 F#2 E2 . C2 .'),
      lead: parseNotes('F#4 . G4 . C5 . B4 . F4 . E4 . C5 . B4 G4 ' +
        'F#4 . B4 . C5 . E5 . D5 C5 B4 . G4 . F#4 .'),
      kick: parseHits('Xx.x.xXx .xx.X.x. Xx.x.x.x Xx.xxx.x'),
      snare: parseHits('....X... ....X... ....X... ....X.XX'),
      hat: parseHits('x.xxx.xx x.xxx.xx x.xxx.xx xxxxxxxx'),
      clang: parseHits('X....X.. ..X...X. X..X.... X.X.X...'),
      bassWave: 'sawtooth',
      leadWave: 'sawtooth',
      leadCutoff: 3600,
      distAmount: 78,
      loop: true,
    },

    // Level 4 Boss: Mega-Crane Foreman — Doom/Thrash Metal (D-Phrygian, 174 BPM)
    boss: {
      bpm: 174,
      steps: 32,
      bass: parseNotes('D1 D1 D1 D1 Eb1 D1 D1 D1 F1 D1 D1 D1 Ab1 G1 F1 Eb1 ' +
        'D1 D1 D1 D1 Bb1 A1 G1 F1 Eb1 Eb1 D1 C1 Bb1 A1 G1 A1'),
      riff: parseNotes('D2 . D2 . Eb2 . D2 . F2 . D2 . Ab2 . G2 . ' +
        'D2 . D2 . Bb2 . A2 . Eb2 . D2 . Bb1 . A1 .'),
      lead: parseNotes('D5 . Eb5 F5 Ab5 G5 F5 Eb5 D5 F5 A5 . Bb5 A5 G5 F5 ' +
        'Eb5 . D5 C5 Bb4 C5 D5 F5 E5 G5 A5 C#6 D6 . A5 .'),
      kick: parseHits('XxxxXxxx XxxxXxxx XxxxXxxx XxxxXxxx'),
      snare: parseHits('....X... ....X..x ....X... ..X.X.XX'),
      hat: parseHits('xxxxxxxx xxxxxxxx xxxxxxxx xxxxxxxx'),
      clang: parseHits('X...X... X...X... X.X.X... X.X.X.X.'),
      bassWave: 'sawtooth',
      leadWave: 'sawtooth',
      leadCutoff: 4200,
      distAmount: 85,
      loop: true,
    },

    // Boss Phase 3 Rage (even faster & more furious!)
    boss_rage: {
      bpm: 194,
      steps: 32,
      bass: parseNotes('D1 D1 D2 D1 Eb1 D1 Eb2 D1 F1 D1 F2 D1 Ab1 G1 F1 Eb1 ' +
        'D1 D1 D2 D1 Bb1 A1 G1 F1 Eb1 Eb2 D1 C1 Bb1 A1 C#2 A1'),
      riff: parseNotes('D2 D2 . D2 Eb2 . F2 . Ab2 . G2 . F2 . Eb2 . ' +
        'D2 D2 . F2 Bb2 . A2 . G2 . F2 . E2 . C#2 .'),
      lead: parseNotes('A5 Bb5 A5 G5 F5 G5 F5 Eb5 D5 F5 Ab5 G5 F5 Eb5 D5 C#5 ' +
        'D5 F5 A5 D6 C#6 A5 Bb5 G5 A5 F5 G5 E5 D5 A4 C#5 E5'),
      kick: parseHits('XxxxXxxx XxxxXxxx XxxxXxxx XxxxXxxx'),
      snare: parseHits('..X...X. ..X.X.X. ..X...X. X.X.X.XX'),
      hat: parseHits('xxxxxxxx xxxxxxxx xxxxxxxx xxxxxxxx'),
      clang: parseHits('X.X.X.X. X.X.X.X. X.X.X.X. XXXXXXXX'),
      bassWave: 'sawtooth',
      leadWave: 'square',
      leadCutoff: 4800,
      distAmount: 95,
      loop: true,
    },

    // Victory: Heroic Synth-Metal Sunrise (D-major / rock)
    victory: {
      bpm: 136,
      steps: 32,
      bass: parseNotes('D2 . D2 D2 A2 . F#2 . G2 . G2 G2 A2 . B2 . ' +
        'B1 . B1 B1 F#2 . D2 . G2 . A2 . D2 . . .'),
      riff: parseNotes('D2 . . . A2 . . . G2 . . . A2 . . . ' +
        'B1 . . . F#2 . . . G2 . A2 . D2 . . .'),
      lead: parseNotes('D5 . E5 . F#5 . A5 . G5 . F#5 . E5 . D5 E5 ' +
        'F#5 . G5 . A5 . B5 . A5 . G5 E5 D5 . . .'),
      kick: parseHits('X..x..x. X..x..x. X..x..x. X.x.X...'),
      snare: parseHits('....X... ....X... ....X... ....X...'),
      hat: parseHits('x.x.x.x. x.x.x.x. x.x.x.x. x.x.x.x.'),
      bassWave: 'sawtooth',
      leadWave: 'square',
      leadCutoff: 3800,
      distAmount: 34,
      loop: true,
    },

    // Game Over: Heavy Funeral Power Chords
    gameover: {
      bpm: 92,
      steps: 16,
      bass: parseNotes('D2 . . . C2 . . . Bb1 . . . A1 . . .'),
      riff: parseNotes('D2 . . . C2 . . . Bb1 . . . A1 . . .'),
      lead: parseNotes('F4 . E4 . Eb4 . D4 . C#4 . . . D4 . . .'),
      kick: parseHits('X... X... X... X...'),
      snare: parseHits('..x. ..x. ..x. X...'),
      hat: parseHits('x.x. x.x. x.x. x...'),
      clang: parseHits('X... .... X... X...'),
      bassWave: 'sawtooth',
      leadWave: 'sawtooth',
      leadCutoff: 1500,
      distAmount: 65,
      loop: false,
    },
  };

  function makeDistortionCurve(amount) {
    const n = 256;
    const buf = new ArrayBuffer(n * 4);
    const curve = new Float32Array(buf);
    const k = Math.max(1, amount);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  class SoundEngine {
    ctx = null;
    masterGain = null;
    musicGain = null;
    sfxGain = null;
    noiseBuf = null;
    distCache = new Map();

    muted = false;
    currentTrack = 'none';
    stepIndex = 0;
    nextStepTime = 0;
    timerId = null;
    unlocked = false;

    isMuted() {
      return this.muted;
    }

    isUnlocked() {
      return this.unlocked && this.ctx?.state === 'running';
    }

    getTrack() {
      return this.currentTrack;
    }

    unlock() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx)
            return;
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.72;
          this.masterGain.connect(this.ctx.destination);

          this.musicGain = this.ctx.createGain();
          this.musicGain.gain.value = 0.42;
          this.musicGain.connect(this.masterGain);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = 0.78;
          this.sfxGain.connect(this.masterGain);

          // Prebuild white noise buffer
          const sr = this.ctx.sampleRate;
          this.noiseBuf = this.ctx.createBuffer(1, sr * 1.5, sr);
          const data = this.noiseBuf.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
          }
        }
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
        this.unlocked = true;
        if (this.currentTrack !== 'none' && this.timerId === null) {
          this.startScheduler();
        }
      }
      catch {
        // Ignore audio errors on restricted devices
      }
    }

    setMuted(m) {
      this.muted = m;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.unlock();
      this.setMuted(!this.muted);
      return this.muted;
    }

    playTrack(track, forceRestart = false) {
      if (this.currentTrack === track && !forceRestart)
        return;
      this.currentTrack = track;
      this.stepIndex = 0;
      this.stopScheduler();
      if (track === 'none')
        return;
      if (this.ctx && this.unlocked) {
        this.nextStepTime = this.ctx.currentTime + 0.04;
        this.startScheduler();
      }
    }

    stopScheduler() {
      if (this.timerId !== null) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    startScheduler() {
      if (!this.ctx || this.timerId !== null)
        return;
      this.nextStepTime = this.ctx.currentTime + 0.03;
      this.timerId = window.setInterval(() => {
        this.schedulerTick();
      }, 28);
    }

    getDistCurve(amount) {
      let c = this.distCache.get(amount);
      if (!c) {
        c = makeDistortionCurve(amount);
        this.distCache.set(amount, c);
      }
      return c;
    }

    schedulerTick() {
      if (!this.ctx || !this.musicGain || this.currentTrack === 'none')
        return;
      if (this.ctx.state !== 'running')
        return;
      const def = TRACKS[this.currentTrack];
      if (!def)
        return;

      const stepDur = 60 / def.bpm / 4; // 16th note
      const lookahead = 0.11;

      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        if (this.stepIndex >= def.steps) {
          if (def.loop) {
            this.stepIndex = 0;
          }
          else {
            this.stopScheduler();
            return;
          }
        }
        this.scheduleStep(def, this.stepIndex, this.nextStepTime, stepDur);
        this.nextStepTime += stepDur;
        this.stepIndex++;
      }
    }

    scheduleStep(def, s, t, dur) {
      if (!this.ctx || !this.musicGain)
        return;

      // 1) Kick drum
      const k = def.kick[s] || 0;
      if (k > 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(k === 2 ? 150 : 125, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.11);
        g.gain.setValueAtTime(k === 2 ? 0.56 : 0.42, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.15);
      }

      // 2) Snare drum
      const sn = def.snare[s] || 0;
      if (sn > 0 && this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, t);
        bp.Q.value = 0.7;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(sn === 2 ? 0.34 : 0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.musicGain);
        src.start(t);
        src.stop(t + 0.14);

        // Punch tone
        const to = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        to.type = 'triangle';
        to.frequency.setValueAtTime(210, t);
        to.frequency.exponentialRampToValueAtTime(95, t + 0.06);
        tg.gain.setValueAtTime(sn === 2 ? 0.24 : 0.12, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        to.connect(tg);
        tg.connect(this.musicGain);
        to.start(t);
        to.stop(t + 0.08);
      }

      // 3) Hi-hat
      const hh = def.hat[s] || 0;
      if (hh > 0 && this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(7200, t);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain);
        src.start(t);
        src.stop(t + 0.04);
      }

      // 4) Industrial metal clang / anvil
      const cl = def.clang?.[s] || 0;
      if (cl > 0) {
        const freqs = [487, 733, 1189];
        for (const f of freqs) {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'square';
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(cl === 2 ? 0.045 : 0.024, t);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
          o.connect(g);
          g.connect(this.musicGain);
          o.start(t);
          o.stop(t + 0.17);
        }
      }

      // 5) Bass line
      const bNote = def.bass[s];
      if (bNote !== null && bNote !== undefined) {
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = def.bassWave;
        osc.frequency.setValueAtTime(midiToFreq(bNote), t);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, t);
        lp.frequency.exponentialRampToValueAtTime(190, t + dur * 0.9);
        g.gain.setValueAtTime(0.28, t);
        g.gain.exponentialRampToValueAtTime(0.008, t + dur * 0.96);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + dur * 1.02);
      }

      // 6) Distorted Metal Power-Chord Guitar Riff (root + 5th)
      const rNote = def.riff[s];
      if (rNote !== null && rNote !== undefined) {
        const ws = this.ctx.createWaveShaper();
        ws.curve = this.getDistCurve(def.distAmount);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1950, t);
        lp.frequency.exponentialRampToValueAtTime(760, t + dur * 1.8);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.004, t + dur * 1.9);

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        o1.type = 'sawtooth';
        o2.type = 'sawtooth';
        o1.frequency.setValueAtTime(midiToFreq(rNote), t);
        o2.frequency.setValueAtTime(midiToFreq(rNote + 7), t);
        o2.detune.value = 6;
        o1.connect(ws);
        o2.connect(ws);
        ws.connect(lp);
        lp.connect(g);
        g.connect(this.musicGain);
        o1.start(t);
        o2.start(t);
        o1.stop(t + dur * 2.0);
        o2.stop(t + dur * 2.0);
      }

      // 7) Lead synth / solo
      const lNote = def.lead[s];
      if (lNote !== null && lNote !== undefined) {
        const o = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = def.leadWave;
        o.frequency.setValueAtTime(midiToFreq(lNote), t);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(def.leadCutoff, t);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.004, t + dur * 1.4);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.musicGain);
        o.start(t);
        o.stop(t + dur * 1.48);
      }
    }

    // ==================== CRUNCHY SOUND EFFECTS ====================

    sfxJump() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(175, t);
      o.frequency.exponentialRampToValueAtTime(480, t + 0.11);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.13);
    }

    sfxBounce() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(640, t + 0.17);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.2);
    }

    sfxLand() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.06);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.07);
    }

    sfxPushCrate() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.linearRampToValueAtTime(280, t + 0.11);
      bp.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.26, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.13);
    }

    sfxCrateDrop(heavy = false) {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(heavy ? 95 : 135, t);
      o.frequency.exponentialRampToValueAtTime(28, t + (heavy ? 0.18 : 0.11));
      g.gain.setValueAtTime(heavy ? 0.36 : 0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.19 : 0.12));
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.2);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(heavy ? 500 : 750, t);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.22 : 0.14, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.1);
    }

    sfxRowBurn() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      // Explosion rumble
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + 0.45);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.42, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.48);

      // Rising brutal power-chord arpeggio
      const notes = [50, 57, 62, 69, 74];
      notes.forEach((n, i) => {
        if (!this.ctx || !this.sfxGain)
          return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(midiToFreq(n), t + i * 0.045);
        g.gain.setValueAtTime(0.16, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.22);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t + i * 0.045);
        o.stop(t + i * 0.045 + 0.24);
      });
    }

    sfxSwitch() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      [320, 540, 860].forEach((f, i) => {
        if (!this.ctx || !this.sfxGain)
          return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(f, t + i * 0.055);
        g.gain.setValueAtTime(0.2, t + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.14);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t + i * 0.055);
        o.stop(t + i * 0.055 + 0.15);
      });
    }

    sfxDoorOpen() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(190, t);
      bp.frequency.linearRampToValueAtTime(520, t + 0.32);
      bp.Q.value = 3;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.38);
    }

    sfxPickup() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      [62, 66, 69, 74].forEach((n, i) => {
        if (!this.ctx || !this.sfxGain)
          return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(midiToFreq(n), t + i * 0.06);
        g.gain.setValueAtTime(0.18, t + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.22);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t + i * 0.06);
        o.stop(t + i * 0.06 + 0.24);
      });
    }

    sfxLocked() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      [160, 125].forEach((f, i) => {
        if (!this.ctx || !this.sfxGain)
          return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t + i * 0.08);
        g.gain.setValueAtTime(0.16, t + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.09);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t + i * 0.08);
        o.stop(t + i * 0.08 + 0.1);
      });
    }

    sfxShieldBreak() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      // Hardhat metallic BONK!
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(720, t);
      o.frequency.exponentialRampToValueAtTime(220, t + 0.2);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.24);
    }

    sfxDeath() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, t);
      lp.frequency.exponentialRampToValueAtTime(120, t + 0.35);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.4, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.4);

      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.38);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.42);
    }

    sfxHeadWhack() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      // Brutal heavy whack + high ear-ringing ping
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(26, t + 0.22);
      g.gain.setValueAtTime(0.65, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.25);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.16);

      // Subtle ear ring
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'sine';
      ring.frequency.value = 2650;
      rg.gain.setValueAtTime(0.001, t);
      rg.gain.linearRampToValueAtTime(0.08, t + 0.12);
      rg.gain.exponentialRampToValueAtTime(0.0005, t + 1.3);
      ring.connect(rg);
      rg.connect(this.sfxGain);
      ring.start(t);
      ring.stop(t + 1.35);
    }

    sfxSeagull() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(1150, t);
      o.frequency.linearRampToValueAtTime(1680, t + 0.08);
      o.frequency.exponentialRampToValueAtTime(780, t + 0.24);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      bp.Q.value = 3;
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      o.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.28);
    }

    sfxWarningBeep() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(920, t);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.065);
    }

    sfxBossHit() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, t);
      lp.frequency.exponentialRampToValueAtTime(120, t + 0.5);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.5, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.55);

      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(340, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.35);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.4);
    }

    sfxExplosion() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t);
      lp.frequency.exponentialRampToValueAtTime(60, t + 0.65);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.7);
    }

    sfxLaser() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(680, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.16);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.19);
    }

    sfxCraneLift() {
      if (!this.ctx || !this.sfxGain || this.muted)
        return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(90, t);
      o.frequency.linearRampToValueAtTime(240, t + 1.2);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
      o.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 1.35);
    }

    sfxStep() {
      if (!this.ctx || !this.sfxGain || !this.noiseBuf || this.muted)
        return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.035);
    }
  }

  const sound = new SoundEngine();

  Object.assign(SA, { sound });
})(window.StackAttack = window.StackAttack || {});
