/**
 * STACK ATTACK: КОНТРАБАНДА — engine.js
 * Игровой цикл: фазы игры, сложность, жизни, чекпоинты и эффекты.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const {
    createIntroCutscene,
    createSplashState,
    drawCraneLiftCutscene,
    drawIntroCutscene,
    drawSplash,
    drawTitleScene,
    drawVictoryCutscene,
    updateIntroCutscene,
    updateSplash,
  } = SA; // cutscenes.js
  const { InputManager } = SA; // input.js
  const { Level1Warehouse } = SA; // level1.js
  const { Level2Port } = SA; // level2.js
  const { Level3ShipMaze, Level3ShipMinigame } = SA; // level3.js
  const { Level4BossArena, Level4SecretVault } = SA; // level4.js
  const { drawHazardStripe, drawPixelText } = SA; // sprites.js
  const { DIFFICULTIES, DIFFICULTY_ORDER, LOGICAL_H, LOGICAL_W } = SA; // types.js

  /** Seconds before the Game Over screen restarts the run automatically. */
  const GAMEOVER_AUTO_RESTART = 10;
  const DEV_CODE = ['down', 'up', 'up', 'left', 'down', 'down', 'right', 'right', 'up'];

  class GameEngine {
    ctx;
    input = new InputManager();
    onHud;

    rafId = null;
    lastTime = 0;
    acc = 0;
    fixedDt = 1 / 60;

    phase = 'splash';
    paused = false;
    devImmortal = false;
    devCodeProgress = 0;
    globalT = 0;
    hudTimer = 0;

    difficulty = 'normal';
    lives = DIFFICULTIES.normal.lives;
    maxLives = DIFFICULTIES.normal.lives;
    infiniteLives = DIFFICULTIES.normal.infinite;
    equip = { helmet: false, vest: false, key: false, armorCharge: 0 };
    stats = {
      elapsedSec: 0,
      deaths: 0,
      rowsBurnedTotal: 0,
      cratesPushed: 0,
      cabinsVisited: 0,
    };

    deathFreezeT = 0;
    pendingDeath = false;
    liftT = 0;
    victoryT = 0;
    gameoverT = 0;

    splashState = createSplashState();
    introState = createIntroCutscene();
    stageCard = null;

    level1;
    level2;
    level3Maze;
    level3Mini;
    level4Vault;
    level4Boss;

    // Dynamic HUD details
    stageLabel = '';
    objective = '';
    canInteract = false;
    interactLabel = '';
    showVerticalPad = false;
    rowsBurned = 0;
    rowsTarget = 0;
    bossHp = 0;
    bossMaxHp = 10;
    cabinName = '';
    reachedStageName = 'УРОВЕНЬ 1: СКЛАД';

    // Juice & FX
    particles = [];
    floats = [];
    shakeAmp = 0;
    shakeT = 0;
    hitstopT = 0;
    flashCol = '#ffffff';
    flashAlpha = 0;
    flashDecay = 2;

    fx;

    constructor(canvas, onHud) {
      const ctx = canvas.getContext('2d');
      if (!ctx)
        throw new Error('2D context unavailable');
      this.ctx = ctx;
      this.ctx.imageSmoothingEnabled = false;
      this.onHud = onHud;

      this.fx = {
        spawnParticle: (p) => {
          if (this.particles.length > 260)
            this.particles.shift();
          this.particles.push({ ...p, maxLife: p.maxLife ?? p.life });
        },
        burst: (x, y, count, colors, speed = 120, gravity = 200, size = 2.5) => {
          for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = speed * (0.3 + Math.random() * 0.8);
            this.fx.spawnParticle({
              x,
              y,
              vx: Math.cos(ang) * sp,
              vy: Math.sin(ang) * sp - speed * 0.25,
              size: size * (0.7 + Math.random() * 0.7),
              color: colors[Math.floor(Math.random() * colors.length)],
              alpha: 1,
              life: 0.25 + Math.random() * 0.35,
              gravity,
            });
          }
        },
        floatText: (x, y, text, color = '#fef08a', size = 10) => {
          this.floats.push({ x, y, vy: -28, text, color, life: 1.35, maxLife: 1.35, size });
        },
        shake: (amount, duration = 0.2) => {
          this.shakeAmp = Math.max(this.shakeAmp, amount);
          this.shakeT = Math.max(this.shakeT, duration);
        },
        hitstop: (seconds) => {
          this.hitstopT = Math.max(this.hitstopT, seconds);
        },
        rumble: (weak, strong, ms) => {
          this.input.rumble(weak, strong, ms);
        },
        flash: (color, alpha = 0.4, decay = 2) => {
          this.flashCol = color;
          this.flashAlpha = Math.max(this.flashAlpha, alpha);
          this.flashDecay = decay;
        },
      };

      const addRow = (n) => {
        this.stats.rowsBurnedTotal += n;
      };
      const addPush = () => {
        this.stats.cratesPushed += 1;
      };

      this.level1 = new Level1Warehouse(addRow, addPush);
      this.level2 = new Level2Port();
      this.level3Maze = new Level3ShipMaze();
      this.level3Mini = new Level3ShipMinigame(addRow, addPush);
      this.level4Vault = new Level4SecretVault();
      this.level4Boss = new Level4BossArena(addRow, addPush);
    }

    start() {
      this.input.attach(() => {
        sound.unlock();
      });
      this.phase = 'splash';
      this.splashState = createSplashState();
      sound.playTrack('splash', true);
      this.emitHud();

      this.lastTime = performance.now();
      const loop = (now) => {
        const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.acc += rawDt;

        while (this.acc >= this.fixedDt) {
          this.tick(this.fixedDt);
          this.acc -= this.fixedDt;
        }

        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId !== null)
        cancelAnimationFrame(this.rafId);
      this.input.detach();
      sound.playTrack('none');
    }

    setVirtualKey(key, down) {
      sound.unlock();
      this.input.setVirtual(key, down);
    }

    unlockAudio() {
      sound.unlock();
      this.emitHud();
    }

    toggleMute() {
      sound.toggleMute();
      this.emitHud();
    }

    /** Геймпад в меню: null, 'pause' или 'menu' (см. input.js). */
    setGamepadMenuMode(mode) {
      this.input.setGamepadMenuMode(mode);
    }

    togglePause() {
      if (!this.isPlayablePhase())
        return;
      this.paused = !this.paused;
      this.devCodeProgress = 0;
      this.input.consumeDirections();
      this.emitHud();
    }

    processDevCode(direction) {
      // A wrong input restarts the combination; repeated keys must be released first.
      this.devCodeProgress = direction === DEV_CODE[this.devCodeProgress]
        ? this.devCodeProgress + 1
        : direction === DEV_CODE[0] ? 1 : 0;
      if (this.devCodeProgress === DEV_CODE.length) {
        this.devCodeProgress = 0;
        this.devImmortal = !this.devImmortal;
        sound.sfxPickup();
        this.fx.rumble(0.4, 0.6, 260);
        this.emitHud();
      }
    }

    /** Difficulty is chosen on the title screen and stays locked for the whole run. */
    setDifficulty(next) {
      if (this.phase !== 'title' || this.difficulty === next)
        return;
      this.difficulty = next;
      sound.sfxWarningBeep();
      this.emitHud();
    }

    cycleDifficulty(step) {
      const idx = DIFFICULTY_ORDER.indexOf(this.difficulty);
      const nextIdx = Math.max(0, Math.min(DIFFICULTY_ORDER.length - 1, idx + step));
      this.setDifficulty(DIFFICULTY_ORDER[nextIdx]);
    }

    goToTitle() {
      sound.unlock();
      this.paused = false;
      this.pendingDeath = false;
      this.stageCard = null;
      this.particles = [];
      this.floats = [];
      this.devCodeProgress = 0;
      this.input.consumeDirections();
      this.phase = 'title';
      sound.playTrack('title', true);
      this.emitHud();
    }

    livesText() {
      return this.infiniteLives ? '∞' : `${this.lives} / ${this.maxLives}`;
    }

    startNewGame(withIntro = true) {
      sound.unlock();
      this.paused = false;
      this.devImmortal = false;
      this.devCodeProgress = 0;
      this.input.consumeDirections();
      this.particles = [];
      this.floats = [];
      this.pendingDeath = false;
      this.deathFreezeT = 0;
      this.gameoverT = 0;
      this.stageCard = null;
      const difficulty = DIFFICULTIES[this.difficulty];
      this.infiniteLives = difficulty.infinite;
      this.maxLives = difficulty.lives;
      this.lives = difficulty.lives;
      this.equip = { helmet: false, vest: false, key: false, armorCharge: 0 };
      this.stats = {
        elapsedSec: 0,
        deaths: 0,
        rowsBurnedTotal: 0,
        cratesPushed: 0,
        cabinsVisited: 0,
      };
      this.rowsBurned = 0;
      this.rowsTarget = 0;
      this.bossHp = 0;
      this.cabinName = '';
      this.reachedStageName = 'УРОВЕНЬ 1: СКЛАД';

      this.level1.reset();
      this.level2.fullReset();
      this.level3Maze.fullReset();
      this.level3Mini.reset();
      this.level4Vault.fullReset();
      this.level4Boss.reset();

      if (withIntro) {
        this.phase = 'intro_cutscene';
        this.introState = createIntroCutscene();
        sound.playTrack('cutscene', true);
      }
      else {
        this.enterStageIntro('level1');
      }
      this.emitHud();
    }

    replaySplash() {
      sound.unlock();
      this.paused = false;
      this.devImmortal = false;
      this.devCodeProgress = 0;
      this.input.consumeDirections();
      this.particles = [];
      this.floats = [];
      this.phase = 'splash';
      this.splashState = createSplashState();
      sound.playTrack('splash', true);
      this.emitHud();
    }

    skipCutscene() {
      sound.unlock();
      if (this.phase === 'splash') {
        this.phase = 'title';
        sound.playTrack('title', true);
        this.emitHud();
      }
      else if (this.phase === 'intro_cutscene') {
        this.enterStageIntro('level1');
      }
      else if (this.phase === 'crane_lift_cutscene') {
        this.enterStageIntro('level4_vault');
      }
      else if (this.phase === 'stage_intro' && this.stageCard) {
        this.beginActualPhase(this.stageCard.nextPhase);
      }
    }

    isPlayablePhase() {
      return (this.phase === 'level1' ||
        this.phase === 'level2' ||
        this.phase === 'level3_maze' ||
        this.phase === 'level3_minigame' ||
        this.phase === 'level4_vault' ||
        this.phase === 'level4_boss');
    }

    enterStageIntro(next) {
      this.particles = [];
      this.floats = [];
      this.canInteract = false;
      this.showVerticalPad = false;

      const defs = {
        level1: {
          badge: 'УРОВЕНЬ 1 / 4',
          title: 'СКЛАД №04',
          subtitle: 'Прыгай и толкай ящики • Отключи кран • Открой выход',
          accent: '#f59e0b',
        },
        level2: {
          badge: 'УРОВЕНЬ 2 / 4',
          title: 'ШТОРМОВОЙ ПОРТ',
          subtitle: 'Чайки, инструменты, якоря • Доберись до корабля!',
          accent: '#38bdf8',
        },
        level3_maze: {
          badge: 'УРОВЕНЬ 3 / 4',
          title: 'КОРАБЛЬ • 10 КАЮТ',
          subtitle: 'Найди КАСКУ, ЖИЛЕТ и КЛЮЧ от склада корабля',
          accent: '#34d399',
        },
        level3_minigame: {
          badge: 'МИНИ-ИГРА • ТРЮМ',
          title: 'STACK ATTACK',
          subtitle: 'Сожги 5 рядов ящиков — кран поднимет наверх!',
          accent: '#facc15',
        },
        level4_vault: {
          badge: 'УРОВЕНЬ 4 / 4 • ХАРДКОР',
          title: 'СЕКРЕТНЫЙ СКЛАД',
          subtitle: 'Пиксельные прыжки, лазеры, пилы • Прорвись к БОССУ!',
          accent: '#ef4444',
        },
        level4_boss: {
          badge: 'ФИНАЛЬНЫЙ БОСС',
          title: 'МЕГА-КРАН БРИГАДИРА',
          subtitle: 'Босс бросает ящики на голову • Сожги 10 рядов!',
          accent: '#dc2626',
        },
      };

      const d = defs[next] ?? defs.level1;
      this.reachedStageName = `${d.badge}: ${d.title}`;
      this.stageLabel = d.title;
      this.stageCard = { ...d, nextPhase: next, t: 0, dur: 2.15 };
      this.phase = 'stage_intro';
      sound.sfxSwitch();
      this.emitHud();
    }

    beginActualPhase(next) {
      this.stageCard = null;
      this.phase = next;
      this.particles = [];
      this.floats = [];
      this.rowsBurned = 0;
      this.rowsTarget = 0;
      this.bossHp = 0;
      this.cabinName = '';

      if (next === 'level1') {
        this.stageLabel = '1 • СКЛАД';
        this.level1.reset();
        sound.playTrack('level1');
      }
      else if (next === 'level2') {
        this.stageLabel = '2 • ПОРТ';
        this.level2.fullReset();
        sound.playTrack('level2');
      }
      else if (next === 'level3_maze') {
        this.stageLabel = '3 • КОРАБЛЬ';
        this.level3Maze.fullReset();
        sound.playTrack('level3');
      }
      else if (next === 'level3_minigame') {
        this.stageLabel = '3 • ТРЮМ (5 РЯДОВ)';
        this.rowsTarget = 5;
        this.equip.armorCharge = 1; // Fresh hardhat+vest protection for hold!
        this.level3Mini.reset();
        sound.playTrack('minigame');
      }
      else if (next === 'level4_vault') {
        this.stageLabel = '4 • СЕКР. СКЛАД';
        this.equip.helmet = true;
        this.equip.vest = true;
        this.equip.armorCharge = 1;
        this.level4Vault.fullReset();
        sound.playTrack('level4');
      }
      else if (next === 'level4_boss') {
        this.stageLabel = 'БОСС • 10 РЯДОВ';
        this.rowsTarget = 10;
        this.bossHp = 10;
        this.bossMaxHp = 10;
        this.equip.helmet = true;
        this.equip.vest = true;
        this.equip.armorCharge = 1;
        this.level4Boss.reset();
        sound.playTrack('boss');
      }
      this.emitHud();
    }

    handlePlayerHit(px, py, isPitFall = false, crushedCrateId) {
      if (this.pendingDeath)
        return;

      if (this.devImmortal) {
        if (isPitFall) {
          // Pit and sea falls must recover to a valid checkpoint, not trap the player below the level.
          if (this.phase === 'level2')
            this.level2.respawn();
          else if (this.phase === 'level4_vault')
            this.level4Vault.respawn();
        }
        return;
      }

      // Armor shield from Helmet / Vest (found in Ship's 10 cabins!) absorbs 1 non-pit hit!
      if (!isPitFall && this.equip.armorCharge > 0) {
        this.equip.armorCharge = 0;
        if (crushedCrateId !== undefined) {
          if (this.phase === 'level3_minigame')
            this.level3Mini.grid.shatterCrate(crushedCrateId, this.fx);
          else if (this.phase === 'level4_boss')
            this.level4Boss.grid.shatterCrate(crushedCrateId, this.fx);
        }
        sound.sfxShieldBreak();
        this.fx.shake(6, 0.24);
        this.fx.hitstop(0.065);
        this.fx.flash('#facc15', 0.35, 2.5);
        this.fx.rumble(0.65, 0.7, 190);
        this.fx.burst(px, py - 18, 16, ['#facc15', '#fb923c', '#ffffff'], 150, 200, 2.5);
        this.fx.floatText(px, py - 34, 'КАСКА СПАСЛА!', '#fde047', 10);

        // Grant generous recovery invulnerability & gentle pop upward
        const body = this.getActivePlayerBody();
        if (body) {
          body.invulnT = 1.45;
          body.vy = -165;
        }
        this.emitHud();
        return;
      }

      // Real death: Easy never spends lives, Normal/Hard count down to Game Over.
      this.pendingDeath = true;
      this.deathFreezeT = 0.68;
      if (!this.infiniteLives)
        this.lives = Math.max(0, this.lives - 1);
      this.stats.deaths += 1;
      sound.sfxDeath();
      this.fx.shake(9, 0.35);
      this.fx.flash('#dc2626', 0.52, 1.9);
      this.fx.rumble(0.9, 1, 340);
      this.fx.burst(px, py - 12, 26, ['#ef4444', '#fb923c', '#fef08a', '#1e293b'], 190, 240, 3);
      const deathLabel = this.infiniteLives
        ? 'ЕЩЁ РАЗ!'
        : this.lives > 0
          ? `ЖИЗНИ: ${this.lives}`
          : 'GAME OVER';
      this.fx.floatText(px, py - 28, deathLabel, '#f87171', 11);
      this.emitHud();
    }

    getActivePlayerBody() {
      switch (this.phase) {
        case 'level1':
          return this.level1.player;
        case 'level2':
          return this.level2.player;
        case 'level3_maze':
          return this.level3Maze.player;
        case 'level3_minigame':
          return this.level3Mini.player;
        case 'level4_vault':
          return this.level4Vault.player;
        case 'level4_boss':
          return this.level4Boss.player;
        default:
          return null;
      }
    }

    finishDeathRespawn() {
      this.pendingDeath = false;
      if (!this.infiniteLives && this.lives <= 0) {
        this.phase = 'gameover';
        this.gameoverT = 0;
        this.paused = false;
        sound.playTrack('gameover', true);
        this.emitHud();
        return;
      }

      // Restore 1 armor charge on respawn if helmet or vest has been found
      if (this.equip.helmet || this.equip.vest) {
        this.equip.armorCharge = 1;
      }

      // Return to the latest checkpoint reached; stages without checkpoints restart from their beginning.
      let atCheckpoint = false;
      switch (this.phase) {
        case 'level1':
          atCheckpoint = this.level1.respawn();
          break;
        case 'level2':
          atCheckpoint = this.level2.respawn();
          break;
        case 'level3_maze':
          atCheckpoint = this.level3Maze.respawnAtCheckpoint();
          break;
        case 'level3_minigame':
          this.level3Mini.reset();
          break;
        case 'level4_vault':
          atCheckpoint = this.level4Vault.respawn();
          break;
        case 'level4_boss':
          this.level4Boss.reset();
          sound.playTrack('boss');
          break;
      }

      this.particles = [];
      this.floats = [];
      const body = this.getActivePlayerBody();
      if (body) {
        this.fx.floatText(body.x, body.y - 42, atCheckpoint ? 'ЧЕКПОИНТ' : 'НАЧАЛО УРОВНЯ', atCheckpoint ? '#4ade80' : '#fde68a', 10);
      }
      this.emitHud();
    }

    tick(dt) {
      this.globalT += dt;

      // Up climbs ladders in the ship and must not start a run while choosing difficulty.
      const allowUpJump = this.phase !== 'title' && !(this.phase === 'level3_maze' && this.showVerticalPad);
      const inp = this.input.poll(allowUpJump);
      const directions = this.input.consumeDirections();

      if (inp.pausePressed && this.isPlayablePhase()) {
        this.togglePause();
        return;
      }

      if (this.paused) {
        for (const direction of directions)
          this.processDevCode(direction);
        return;
      }

      // Update screen flash & shake even during hitstop
      if (this.flashAlpha > 0)
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * this.flashDecay);
      if (this.shakeT > 0) {
        this.shakeT -= dt;
        if (this.shakeT <= 0)
          this.shakeAmp = 0;
      }

      // Update particles & floating texts
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
        if (p.life <= 0)
          this.particles.splice(i, 1);
      }
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.life -= dt;
        f.y += f.vy * dt;
        if (f.life <= 0)
          this.floats.splice(i, 1);
      }

      if (this.hitstopT > 0) {
        this.hitstopT -= dt;
        return;
      }

      // Death freeze timer
      if (this.pendingDeath) {
        this.deathFreezeT -= dt;
        if (this.deathFreezeT <= 0) {
          this.finishDeathRespawn();
        }
        return;
      }

      // Track speedrun timer during playable phases
      if (this.isPlayablePhase()) {
        this.stats.elapsedSec += dt;
      }

      // Phase state machine
      switch (this.phase) {
        case 'splash':
          updateSplash(this.splashState, dt, this.fx, inp.anyPressed);
          if (this.splashState.done) {
            this.phase = 'title';
            sound.playTrack('title', true);
            this.emitHud();
          }
          break;

        case 'title':
          for (const direction of directions) {
            if (direction === 'left')
              this.cycleDifficulty(-1);
            else if (direction === 'right')
              this.cycleDifficulty(1);
          }
          if (inp.jumpPressed || inp.actionPressed) {
            this.startNewGame(true);
          }
          break;

        case 'intro_cutscene':
          updateIntroCutscene(this.introState, dt, this.fx, inp.anyPressed);
          if (this.introState.done) {
            this.enterStageIntro('level1');
          }
          break;

        case 'stage_intro':
          if (this.stageCard) {
            this.stageCard.t += dt;
            if (this.stageCard.t >= this.stageCard.dur || (this.stageCard.t > 0.45 && inp.anyPressed)) {
              this.beginActualPhase(this.stageCard.nextPhase);
            }
          }
          break;

        case 'level1': {
          const r = this.level1.update(dt, inp, this.fx);
          this.canInteract = r.canInteract;
          this.interactLabel = r.interactLabel;
          this.objective = r.objective;
          this.showVerticalPad = false;
          if (r.died)
            this.handlePlayerHit(this.level1.player.x, this.level1.player.y);
          else if (r.completed)
            this.enterStageIntro('level2');
          break;
        }

        case 'level2': {
          const r = this.level2.update(dt, inp, this.fx);
          this.canInteract = false;
          this.interactLabel = '';
          this.objective = r.objective;
          this.showVerticalPad = false;
          if (r.died) {
            const pit = this.level2.player.y > this.level2.waterY + 4;
            this.handlePlayerHit(this.level2.player.x, this.level2.player.y, pit);
          }
          else if (r.completed) {
            this.enterStageIntro('level3_maze');
          }
          break;
        }

        case 'level3_maze': {
          const r = this.level3Maze.update(dt, inp, this.equip, this.fx);
          this.canInteract = r.canInteract;
          this.interactLabel = r.interactLabel;
          this.cabinName = r.cabinName;
          this.objective = r.objective;
          this.showVerticalPad = r.onLadder;
          this.stats.cabinsVisited = r.visitedCount;
          if (r.died)
            this.handlePlayerHit(this.level3Maze.player.x, this.level3Maze.player.y);
          else if (r.enterMinigame)
            this.enterStageIntro('level3_minigame');
          break;
        }

        case 'level3_minigame': {
          const r = this.level3Mini.update(dt, inp, this.fx);
          this.canInteract = false;
          this.showVerticalPad = false;
          this.rowsBurned = r.rowsBurned;
          this.rowsTarget = r.rowsTarget;
          this.objective = r.objective;
          if (r.died)
            this.handlePlayerHit(this.level3Mini.player.x, this.level3Mini.player.y, false, r.crushedCrateId);
          else if (r.completed) {
            this.phase = 'crane_lift_cutscene';
            this.liftT = 0;
            sound.sfxCraneLift();
            this.emitHud();
          }
          break;
        }

        case 'crane_lift_cutscene':
          this.liftT += dt;
          if (this.liftT >= 3.25 || (this.liftT > 0.7 && inp.anyPressed)) {
            this.enterStageIntro('level4_vault');
          }
          break;

        case 'level4_vault': {
          const r = this.level4Vault.update(dt, inp, this.fx);
          this.canInteract = false;
          this.showVerticalPad = false;
          this.objective = r.objective;
          if (r.died) {
            const pit = this.level4Vault.player.y > this.level4Vault.lavaY;
            this.handlePlayerHit(this.level4Vault.player.x, this.level4Vault.player.y, pit);
          }
          else if (r.reachBoss) {
            this.enterStageIntro('level4_boss');
          }
          break;
        }

        case 'level4_boss': {
          const r = this.level4Boss.update(dt, inp, this.fx);
          this.canInteract = false;
          this.showVerticalPad = false;
          this.rowsBurned = r.rowsBurned;
          this.rowsTarget = r.rowsTarget;
          this.bossHp = r.bossHp;
          this.bossMaxHp = r.bossMaxHp;
          this.objective = r.objective;
          if (r.rageMode && sound.getTrack() === 'boss') {
            sound.playTrack('boss_rage');
          }
          if (r.died)
            this.handlePlayerHit(this.level4Boss.player.x, this.level4Boss.player.y, false, r.crushedCrateId);
          else if (r.victory) {
            this.phase = 'victory_cutscene';
            this.victoryT = 0;
            sound.playTrack('victory', true);
            this.emitHud();
          }
          break;
        }

        case 'victory_cutscene':
          this.victoryT += dt;
          if (Math.random() < 0.08) {
            const fxX = 120 + Math.random() * 400;
            const fxY = 60 + Math.random() * 140;
            this.fx.burst(fxX, fxY, 10, ['#fde047', '#4ade80', '#38bdf8', '#f472b6'], 90, 90, 2);
          }
          break;

        case 'gameover':
          this.gameoverT += dt;
          if (this.gameoverT >= GAMEOVER_AUTO_RESTART ||
            (this.gameoverT > 1.2 && (inp.jumpPressed || inp.actionPressed))) {
            this.startNewGame(false);
          }
          break;
      }

      // Periodic HUD broadcast (~15 Hz)
      this.hudTimer += dt;
      if (this.hudTimer >= 0.065) {
        this.hudTimer = 0;
        this.emitHud(inp.gamepadConnected);
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Camera shake offset
      if (this.shakeAmp > 0) {
        const sx = (Math.random() - 0.5) * 2 * this.shakeAmp;
        const sy = (Math.random() - 0.5) * 2 * this.shakeAmp;
        ctx.translate(Math.round(sx), Math.round(sy));
      }

      switch (this.phase) {
        case 'splash':
          drawSplash(ctx, this.splashState);
          break;
        case 'title':
          drawTitleScene(ctx, this.globalT);
          break;
        case 'intro_cutscene':
          drawIntroCutscene(ctx, this.introState);
          break;
        case 'stage_intro':
          this.drawStageIntro(ctx);
          break;
        case 'level1':
          this.level1.draw(ctx, this.equip);
          break;
        case 'level2':
          this.level2.draw(ctx, this.equip);
          break;
        case 'level3_maze':
          this.level3Maze.draw(ctx, this.equip);
          break;
        case 'level3_minigame':
          this.level3Mini.draw(ctx, this.equip);
          break;
        case 'crane_lift_cutscene':
          drawCraneLiftCutscene(ctx, this.liftT);
          break;
        case 'level4_vault':
          this.level4Vault.draw(ctx, this.equip);
          break;
        case 'level4_boss':
          this.level4Boss.draw(ctx, this.equip);
          break;
        case 'victory_cutscene':
          drawVictoryCutscene(ctx, this.victoryT, this.stats, DIFFICULTIES[this.difficulty].label);
          break;
        case 'gameover':
          this.drawGameOver(ctx);
          break;
      }

      // Particles (apply camera offset for scrolling levels!)
      const scrollCam = this.phase === 'level2'
        ? Math.round(this.level2.camX)
        : this.phase === 'level4_vault'
          ? Math.round(this.level4Vault.camX)
          : 0;

      ctx.save();
      if (scrollCam > 0)
        ctx.translate(-scrollCam, 0);
      for (const p of this.particles) {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), Math.ceil(p.size), Math.ceil(p.size));
      }
      ctx.globalAlpha = 1;

      // Floating pixel texts
      for (const f of this.floats) {
        ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.6);
        drawPixelText(ctx, f.text, f.x, f.y, f.color, f.size ?? 10);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Screen flash
      if (this.flashAlpha > 0) {
        ctx.fillStyle = this.flashCol;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(-16, -16, LOGICAL_W + 32, LOGICAL_H + 32);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    drawStageIntro(ctx) {
      const c = this.stageCard;
      if (!c)
        return;
      ctx.fillStyle = '#07080d';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle steel diagonal band
      drawHazardStripe(ctx, 0, 118, LOGICAL_W, 8, c.accent, '#0c0e14', 10);
      drawHazardStripe(ctx, 0, 234, LOGICAL_W, 8, c.accent, '#0c0e14', 10);

      ctx.fillStyle = '#11131b';
      ctx.fillRect(0, 126, LOGICAL_W, 108);

      const slide = Math.min(1, c.t / 0.28);
      const ox = (1 - slide * slide) * 80;

      drawPixelText(ctx, c.badge, LOGICAL_W / 2 - ox, 150, c.accent, 10);
      drawPixelText(ctx, c.title, LOGICAL_W / 2 + ox, 180, '#fffbeb', 18);
      drawPixelText(ctx, c.subtitle, LOGICAL_W / 2, 210, '#cbd5e1', 9);

      drawPixelText(ctx, `СЛОЖНОСТЬ: ${DIFFICULTIES[this.difficulty].label}  •  ЖИЗНИ: ${this.livesText()}`, LOGICAL_W / 2, 274, '#94a3b8', 9);
    }

    drawGameOver(ctx) {
      const t = this.gameoverT;
      ctx.fillStyle = '#090406';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const pulse = 0.08 + 0.06 * Math.sin(t * 3.5);
      ctx.fillStyle = `rgba(185, 28, 28, ${pulse})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      drawHazardStripe(ctx, 0, 70, LOGICAL_W, 8, '#dc2626', '#090406', 10);
      drawHazardStripe(ctx, 0, 268, LOGICAL_W, 8, '#dc2626', '#090406', 10);

      // Classic arcade "GAME OVER" slams onto the screen.
      const appear = Math.min(1, t / 0.35);
      const slam = 1 + (1 - appear) * 0.8;
      ctx.save();
      ctx.translate(LOGICAL_W / 2, 126);
      ctx.scale(slam, slam);
      ctx.globalAlpha = appear;
      ctx.font = '400 32px "Arcade Pixel", "Arcade Display", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1c0306';
      ctx.fillText('GAME OVER', 4, 5);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillText('GAME OVER', 2, 2);
      const grad = ctx.createLinearGradient(0, -16, 0, 16);
      grad.addColorStop(0, '#fee2e2');
      grad.addColorStop(0.5, '#ef4444');
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      ctx.fillText('GAME OVER', 0, 0);
      ctx.restore();

      const mins = Math.floor(this.stats.elapsedSec / 60);
      const secs = Math.floor(this.stats.elapsedSec % 60)
        .toString()
        .padStart(2, '0');
      drawPixelText(ctx, `ДОШЁЛ ДО: ${this.reachedStageName}`, LOGICAL_W / 2, 172, '#fef08a', 9);
      drawPixelText(ctx, `СЛОЖНОСТЬ: ${DIFFICULTIES[this.difficulty].label}  •  ВРЕМЯ: ${mins}:${secs}  •  РЯДОВ: ${this.stats.rowsBurnedTotal}  •  КАЮТ: ${this.stats.cabinsVisited}/10`, LOGICAL_W / 2, 193, '#94a3b8', 8);

      const secondsLeft = Math.max(1, Math.ceil(GAMEOVER_AUTO_RESTART - t));
      drawPixelText(ctx, `РЕСТАРТ ЧЕРЕЗ ${secondsLeft}`, LOGICAL_W / 2, 228, '#fca5a5', 13);
      drawPixelText(ctx, 'ПРОБЕЛ / E / A — РЕСТАРТ СЕЙЧАС', LOGICAL_W / 2, 250, '#64748b', 8);
    }

    emitHud(gamepadConnected = false) {
      this.onHud({
        phase: this.phase,
        paused: this.paused,
        devImmortal: this.devImmortal,
        difficulty: this.difficulty,
        infiniteLives: this.infiniteLives,
        muted: sound.isMuted(),
        stageLabel: this.stageLabel,
        objective: this.objective,
        lives: this.lives,
        maxLives: this.maxLives,
        equip: { ...this.equip },
        canInteract: this.canInteract,
        interactLabel: this.interactLabel,
        showVerticalPad: this.showVerticalPad,
        gamepadConnected,
        rowsBurned: this.rowsBurned,
        rowsTarget: this.rowsTarget,
        bossHp: this.bossHp,
        bossMaxHp: this.bossMaxHp,
        cabinName: this.cabinName,
        stats: { ...this.stats },
        needsAudioUnlock: !sound.isUnlocked() && !sound.isMuted(),
        musicTrack: sound.getTrack(),
      });
    }
  }

  Object.assign(SA, { GameEngine });
})(window.StackAttack = window.StackAttack || {});
