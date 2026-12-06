/**
 * STACK ATTACK: КОНТРАБАНДА — app.js
 * Интерфейс поверх игрового холста: верхняя панель (сложность, жизни, уровень, время),
 * титульный экран с выбором сложности, пауза, кнопки после Game Over и победы,
 * сенсорное управление для смартфонов. Подключается последним, после всех скриптов игры.
 */
(function (SA) {
  'use strict';

  // Второй экземпляр скрипта (например, из запасного загрузчика) не должен запускать игру повторно.
  if (SA.started) return;
  SA.started = true;

  const PLAYABLE_PHASES = new Set(['level1', 'level2', 'level3_maze', 'level3_minigame', 'level4_vault', 'level4_boss']);
  const CUTSCENE_PHASES = new Set(['splash', 'intro_cutscene', 'crane_lift_cutscene', 'stage_intro']);
  const EQUIP_PHASES = new Set(['level3_maze', 'level3_minigame', 'level4_vault', 'level4_boss']);

  const TRACK_TITLES = {
    splash: 'RNS Jingle',
    cutscene: 'Night Shift',
    title: 'Contraband Anthem',
    level1: 'Warehouse Groove',
    level2: 'Storm Port Thrash',
    level3: 'Bulkhead Industrial',
    minigame: 'Stack Attack 8-Bit Metal',
    level4: 'Vault Hardcore Djent',
    boss: 'Mega-Crane Doom',
    boss_rage: 'OVERDRIVE 194 BPM',
    victory: 'Dawn Victory',
    gameover: 'Game Over',
  };

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /** Холст рисует текст веб-шрифтом только после его загрузки, поэтому подгружаем шрифты заранее. */
  function preloadFonts() {
    const fonts = document.fonts;
    if (!fonts || typeof fonts.load !== 'function') return;
    Promise.all([
      fonts.load('400 16px "Arcade Display"', 'Stack АБВЖЩЯ'),
      fonts.load('600 16px "Arcade Mono"', 'Stack АБВЖЩЯ •—'),
      fonts.load('400 16px "Arcade Pixel"', 'GAME OVER'),
    ]).catch(() => undefined);
  }

  function boot() {
    const { GameEngine, DIFFICULTIES, LOGICAL_H } = SA;
    const $ = (id) => document.getElementById(id);
    const app = $('app');
    const viewport = $('viewport');

    const els = {
      canvas: $('game'),
      hudLives: $('hudLives'),
      hudDifficulty: $('hudDifficulty'),
      hudInfinite: $('hudInfinite'),
      hudPips: $('hudPips'),
      hudArmor: $('hudArmor'),
      hudDev: $('hudDev'),
      hudStage: $('hudStage'),
      hudTime: $('hudTime'),
      hudEquip: $('hudEquip'),
      equipHelmet: $('equipHelmet'),
      equipVest: $('equipVest'),
      equipKey: $('equipKey'),
      hudObjective: $('hudObjective'),
      hudPad: $('hudPad'),
      btnUnlock: $('btnUnlock'),
      btnMute: $('btnMute'),
      btnCrt: $('btnCrt'),
      btnTouch: $('btnTouch'),
      btnPause: $('btnPause'),
      crt: $('crt'),
      btnSkip: $('btnSkip'),
      objectiveMobile: $('objectiveMobile'),
      titleScreen: $('titleScreen'),
      btnStart: $('btnStart'),
      btnSplash: $('btnSplash'),
      pauseScreen: $('pauseScreen'),
      pauseStage: $('pauseStage'),
      pauseDifficulty: $('pauseDifficulty'),
      pauseLives: $('pauseLives'),
      pauseTrack: $('pauseTrack'),
      pauseDev: $('pauseDev'),
      btnResume: $('btnResume'),
      btnPauseMute: $('btnPauseMute'),
      btnRestart: $('btnRestart'),
      btnPauseMenu: $('btnPauseMenu'),
      gameoverActions: $('gameoverActions'),
      btnGameoverRestart: $('btnGameoverRestart'),
      btnGameoverMenu: $('btnGameoverMenu'),
      victoryActions: $('victoryActions'),
      btnVictoryNew: $('btnVictoryNew'),
      btnVictoryMenu: $('btnVictoryMenu'),
      touch: $('touch'),
      touchUp: $('touchUp'),
      touchDown: $('touchDown'),
      stampDifficulty: $('stampDifficulty'),
      stampTime: $('stampTime'),
      stampRows: $('stampRows'),
      touchAction: $('touchAction'),
      touchActionCaption: $('touchActionCaption'),
      portraitHint: $('portraitHint'),
      btnSupport: $('btnSupport'),
      supportModal: $('supportModal'),
      supportBackdrop: $('supportBackdrop'),
      btnSupportClose: $('btnSupportClose'),
      btnSupportDismiss: $('btnSupportDismiss'),
    };
    const missing = Object.keys(els).filter((key) => !els[key]);
    if (missing.length) {
      console.error('STACK ATTACK: в index.html нет элементов:', missing.join(', '));
      return;
    }
    const difficultyCards = Array.from(document.querySelectorAll('.difficulty__card'));

    const ui = {
      hud: null,
      showTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900,
      crtOn: true,
      portrait: isPortrait(),
      pipCount: -1,
      supportOpen: false,
    };

    function isPortrait() {
      return window.innerHeight > window.innerWidth * 1.05;
    }

    // Обновляем DOM только когда значение действительно изменилось.
    const setText = (el, text) => {
      if (el.textContent !== text) el.textContent = text;
    };
    const show = (el, visible) => {
      if (el.hidden === visible) el.hidden = !visible;
    };
    const setDifficulty = (el, id) => {
      if (el.dataset.difficulty !== id) el.dataset.difficulty = id;
    };

    const engine = new GameEngine(els.canvas, (snapshot) => {
      ui.hud = snapshot;
      render();
    });
    SA.engine = engine; // удобно для отладки из консоли браузера

    // ---------- Размер текста в меню подстраивается под высоту игрового экрана ----------

    function updateViewportMetrics() {
      const h = viewport.clientHeight || LOGICAL_H;
      const font = Math.max(9, Math.min(22, h / 26));
      viewport.style.setProperty('--ui-font', `${font.toFixed(2)}px`);
      viewport.classList.toggle('is-compact', h > 0 && h < 300);
    }

    // ---------- Сенсорные кнопки (удержание пальцем, несколько касаний сразу) ----------

    const touchReleasers = new Map();

    function bindTouchButton(btn) {
      const key = btn.dataset.vkey;
      let pointerId = null;
      const release = () => {
        if (pointerId === null) return;
        pointerId = null;
        btn.classList.remove('is-pressed');
        engine.setVirtualKey(key, false);
      };
      touchReleasers.set(btn, release);

      btn.addEventListener('contextmenu', (event) => event.preventDefault());
      btn.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        event.stopPropagation();
        pointerId = event.pointerId ?? 0;
        try {
          btn.setPointerCapture(event.pointerId);
        } catch (err) {
          // старые браузеры без захвата указателя
        }
        btn.classList.add('is-pressed');
        engine.setVirtualKey(key, true);
      });
      btn.addEventListener('pointerup', (event) => {
        event.preventDefault();
        if (pointerId !== null && (event.pointerId ?? 0) === pointerId) release();
      });
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
    }

    function releaseButtonsIn(container) {
      touchReleasers.forEach((release, btn) => {
        if (container.contains(btn)) release();
      });
    }

    function renderPips(lives, maxLives) {
      if (ui.pipCount !== maxLives) {
        ui.pipCount = maxLives;
        els.hudPips.textContent = '';
        for (let i = 0; i < maxLives; i++) {
          const pip = document.createElement('span');
          pip.className = 'pip';
          els.hudPips.appendChild(pip);
        }
      }
      Array.from(els.hudPips.children).forEach((pip, i) => pip.classList.toggle('is-full', i < lives));
    }

    // ---------- Отрисовка интерфейса по снимку состояния игры ----------

    function render() {
      const hud = ui.hud;
      if (!hud) return;

      const playing = PLAYABLE_PHASES.has(hud.phase);
      const cutscene = CUTSCENE_PHASES.has(hud.phase);
      const portraitTouch = ui.portrait && ui.showTouch;
      const difficulty = DIFFICULTIES[hud.difficulty];
      const livesText = hud.infiniteLives ? '∞' : `${hud.lives}/${hud.maxLives}`;
      const stageName = hud.phase === 'level3_maze' && hud.cabinName ? hud.cabinName : hud.stageLabel;
      const hasObjective = playing && Boolean(hud.objective);

      if (app.classList.contains('is-portrait-touch') !== portraitTouch) {
        app.classList.toggle('is-portrait-touch', portraitTouch);
        requestAnimationFrame(updateViewportMetrics);
      }

      // Верхняя панель
      show(els.hudLives, playing);
      setText(els.hudDifficulty, difficulty.label);
      setDifficulty(els.hudDifficulty, hud.difficulty);
      show(els.hudInfinite, hud.infiniteLives);
      show(els.hudPips, !hud.infiniteLives);
      renderPips(hud.lives, hud.maxLives);
      els.hudPips.title = `Жизни: ${livesText}`;
      show(els.hudArmor, hud.equip.armorCharge > 0);
      show(els.hudDev, playing && hud.devImmortal);
      show(els.hudStage, playing);
      setText(els.hudStage, stageName);
      show(els.hudTime, playing);
      setText(els.hudTime, formatTime(hud.stats.elapsedSec));
      show(els.hudEquip, EQUIP_PHASES.has(hud.phase));
      els.equipHelmet.classList.toggle('is-on', hud.equip.helmet);
      els.equipVest.classList.toggle('is-on', hud.equip.vest);
      els.equipKey.classList.toggle('is-on', hud.equip.key);
      show(els.hudObjective, hasObjective);
      setText(els.hudObjective, hud.objective);
      show(els.objectiveMobile, hasObjective);
      setText(els.objectiveMobile, hud.objective);
      show(els.hudPad, hud.gamepadConnected);
      show(els.btnUnlock, hud.needsAudioUnlock);
      setText(els.btnMute, hud.muted ? '🔇' : '🔊');
      els.btnMute.title = `Музыка: ${TRACK_TITLES[hud.musicTrack] || 'OFF'} (M)`;
      els.btnCrt.classList.toggle('is-on', ui.crtOn);
      show(els.crt, ui.crtOn);
      els.btnTouch.classList.toggle('is-on', ui.showTouch);
      show(els.btnPause, playing);
      setText(els.btnPause, hud.paused ? '▶' : '⏸');

      // Экраны поверх холста
      show(els.btnSkip, cutscene);
      show(els.titleScreen, hud.phase === 'title');
      difficultyCards.forEach((card) => {
        const active = card.dataset.difficulty === hud.difficulty;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-checked', String(active));
      });

      const pauseVisible = hud.paused && playing;
      if (!pauseVisible && !els.pauseScreen.hidden) releaseButtonsIn(els.pauseScreen);
      show(els.pauseScreen, pauseVisible);
      if (pauseVisible) {
        setText(els.pauseStage, stageName);
        setText(els.pauseDifficulty, difficulty.label);
        setDifficulty(els.pauseDifficulty, hud.difficulty);
        setText(els.pauseLives, livesText);
        setText(els.pauseTrack, `♪ ${TRACK_TITLES[hud.musicTrack] || '—'}`);
        show(els.pauseDev, hud.devImmortal);
        setText(els.btnPauseMute, hud.muted ? '🔇 ВКЛЮЧИТЬ ЗВУК' : '🔊 ВЫКЛЮЧИТЬ ЗВУК');
      }
      show(els.gameoverActions, hud.phase === 'gameover');
      show(els.victoryActions, hud.phase === 'victory_cutscene');

      // Сенсорное управление
      const touchVisible = ui.showTouch && playing && !hud.paused;
      if (!touchVisible && !els.touch.hidden) releaseButtonsIn(els.touch);
      show(els.touch, touchVisible);
      const vertical = hud.showVerticalPad || hud.phase === 'level3_maze';
      show(els.touchUp, vertical);
      show(els.touchDown, vertical);
      setText(els.stampDifficulty, `${difficulty.label} · ${livesText}`);
      setDifficulty(els.stampDifficulty, hud.difficulty);
      setText(els.stampTime, formatTime(hud.stats.elapsedSec));
      show(els.stampRows, hud.rowsTarget > 0);
      setText(els.stampRows, `${hud.rowsBurned}/${hud.rowsTarget}`);
      els.touchAction.classList.toggle('is-ready', hud.canInteract);
      setText(els.touchActionCaption, hud.canInteract ? 'ЖМИ' : 'ДЕЙСТВ');

      show(els.portraitHint, portraitTouch && !playing);

      // Кнопка и меню «Поддержать проект»
      app.classList.toggle('is-playing', playing && !hud.paused);
      app.classList.toggle('is-cutscene', cutscene);
      app.classList.toggle('is-touch-active', touchVisible);
      show(els.supportModal, ui.supportOpen);
      els.btnSupport.setAttribute('aria-expanded', String(ui.supportOpen));
    }

    function openSupport() {
      if (ui.supportOpen) return;
      ui.supportOpen = true;
      releaseButtonsIn(els.touch);
      if (ui.hud && PLAYABLE_PHASES.has(ui.hud.phase) && !ui.hud.paused) {
        engine.togglePause();
      }
      render();
    }

    function closeSupport() {
      if (!ui.supportOpen) return;
      ui.supportOpen = false;
      render();
    }

    // ---------- Кнопки ----------

    const onClick = (el, handler) => {
      el.addEventListener('click', (event) => {
        handler(event);
        el.blur(); // чтобы пробел во время игры не «нажимал» эту кнопку ещё раз
      });
    };

    onClick(els.btnUnlock, () => engine.unlockAudio());
    onClick(els.btnMute, () => engine.toggleMute());
    onClick(els.btnCrt, () => {
      ui.crtOn = !ui.crtOn;
      render();
    });
    onClick(els.btnTouch, () => {
      ui.showTouch = !ui.showTouch;
      render();
    });
    onClick(els.btnPause, () => engine.togglePause());
    onClick(els.btnSkip, () => engine.skipCutscene());
    difficultyCards.forEach((card) => onClick(card, () => engine.setDifficulty(card.dataset.difficulty)));
    onClick(els.btnStart, () => engine.startNewGame(true));
    onClick(els.btnSplash, () => engine.replaySplash());
    onClick(els.btnResume, () => engine.togglePause());
    onClick(els.btnPauseMute, () => engine.toggleMute());
    onClick(els.btnRestart, () => engine.startNewGame(false));
    onClick(els.btnPauseMenu, () => engine.goToTitle());
    onClick(els.btnGameoverRestart, () => engine.startNewGame(false));
    onClick(els.btnGameoverMenu, () => engine.goToTitle());
    onClick(els.btnVictoryNew, () => engine.startNewGame(true));
    onClick(els.btnVictoryMenu, () => engine.goToTitle());
    onClick(els.btnSupport, () => (ui.supportOpen ? closeSupport() : openSupport()));
    onClick(els.btnSupportClose, closeSupport);
    onClick(els.btnSupportDismiss, closeSupport);
    els.supportBackdrop.addEventListener('click', closeSupport);

    document.querySelectorAll('[data-vkey]').forEach(bindTouchButton);

    // Пока открыто меню поддержки, перехватываем клавиши, чтобы игра за ним не реагировала.
    window.addEventListener(
      'keydown',
      (event) => {
        if (!ui.supportOpen) return;
        if (event.code === 'Escape') {
          event.preventDefault();
          event.stopImmediatePropagation();
          closeSupport();
          return;
        }
        if (event.code !== 'Tab') {
          event.stopPropagation();
        }
      },
      true
    );

    // Браузеры разрешают звук только после действия пользователя.
    app.addEventListener('pointerdown', () => engine.unlockAudio());
    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyM') engine.toggleMute();
    });
    window.addEventListener('resize', () => {
      ui.portrait = isPortrait();
      updateViewportMetrics();
      render();
    });
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(updateViewportMetrics).observe(viewport);
    }

    // ---------- Геймпад в меню ----------
    // Стрелки и левый стик двигают фокус по кнопкам, A нажимает выбранную,
    // B возвращает назад, Start в паузе продолжает игру.

    const PAD = {
      BUTTON_A: 0,
      BUTTON_B: 1,
      BUTTON_START: 9,
      DPAD_UP: 12,
      DPAD_DOWN: 13,
      DPAD_LEFT: 14,
      DPAD_RIGHT: 15,
      STICK_DEAD: 0.5,
      REPEAT_FIRST_MS: 420,
      REPEAT_NEXT_MS: 115,
    };
    const DIRECTIONS = ['up', 'down', 'left', 'right'];
    const padPrev = { a: false, b: false, start: false };
    const padNext = { up: 0, down: 0, left: 0, right: 0 };
    const padHeld = { up: false, down: false, left: false, right: false };
    let padMenuMode = null;
    let activeMenuId = null;
    let gamepadNavOn = false;

    /** Возвращает экран меню, который сейчас должен реагировать на геймпад. */
    function activeMenu() {
      if (ui.supportOpen) return { id: 'support', el: els.supportModal, focus: '.support-link--donate' };
      if (!els.titleScreen.hidden) return { id: 'title', el: els.titleScreen, focus: '#btnStart' };
      if (!els.pauseScreen.hidden) return { id: 'pause', el: els.pauseScreen, focus: '#btnResume' };
      if (!els.gameoverActions.hidden) {
        return { id: 'gameover', el: els.gameoverActions, focus: '#btnGameoverRestart' };
      }
      if (!els.victoryActions.hidden) return { id: 'victory', el: els.victoryActions, focus: '#btnVictoryNew' };
      return null;
    }

    /** Режим для движка: в меню геймпад не управляет персонажем. */
    function padModeFor(menu) {
      if (!menu) return null;
      if (menu.id === 'pause') return 'pause';
      if (menu.id === 'support' && ui.hud && ui.hud.paused) return 'pause';
      return 'menu';
    }

    function menuItems(menu) {
      return Array.from(menu.el.querySelectorAll('button, a[href]')).filter(
        (el) => !el.disabled && !el.closest('[hidden]') && !el.hasAttribute('data-vkey')
      );
    }

    function setGamepadNav(on) {
      if (gamepadNavOn === on) return;
      gamepadNavOn = on;
      document.body.classList.toggle('gamepad-nav', on);
    }

    function focusMenuDefault(menu) {
      const items = menuItems(menu);
      const target = menu.el.querySelector(menu.focus) || items[0];
      if (target) target.focus({ preventScroll: true });
    }

    /** Переход к ближайшей кнопке в нужном направлении; без геометрии — по порядку. */
    function moveMenuFocus(menu, dir) {
      const items = menuItems(menu);
      if (!items.length) return;
      const cur = document.activeElement;
      const idx = items.indexOf(cur);
      if (idx < 0) {
        focusMenuDefault(menu);
        return;
      }
      const c = cur.getBoundingClientRect();
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height / 2;
      let best = null;
      let bestScore = Infinity;
      for (const el of items) {
        if (el === cur) continue;
        const r = el.getBoundingClientRect();
        const dx = r.left + r.width / 2 - cx;
        const dy = r.top + r.height / 2 - cy;
        let primary;
        let secondary;
        if (dir === 'up') {
          primary = -dy;
          secondary = Math.abs(dx);
        } else if (dir === 'down') {
          primary = dy;
          secondary = Math.abs(dx);
        } else if (dir === 'left') {
          primary = -dx;
          secondary = Math.abs(dy);
        } else {
          primary = dx;
          secondary = Math.abs(dy);
        }
        if (primary <= 0) continue;
        const score = primary + secondary * 2;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (!best) {
        // Геометрии нет или дальше некуда — идём по списку и зацикливаемся.
        const step = dir === 'up' || dir === 'left' ? -1 : 1;
        best = items[(idx + step + items.length) % items.length];
      }
      best.focus({ preventScroll: true });
    }

    function gamepadBack(menu) {
      if (menu.id === 'support') closeSupport();
      else if (menu.id === 'pause') engine.togglePause();
      else if (menu.id === 'gameover' || menu.id === 'victory') engine.goToTitle();
    }

    function gamepadActivate() {
      const el = document.activeElement;
      if (!el || el === document.body || !el.isConnected) return;
      el.click();
      // Кнопки после клика могут закрыть экран; возвращаем фокус, если элемент ещё на месте.
      if (el.isConnected && !el.closest('[hidden]')) el.focus({ preventScroll: true });
    }

    function readGamepads() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const state = { up: false, down: false, left: false, right: false, a: false, b: false, start: false };
      for (const pad of pads) {
        if (!pad || !pad.connected) continue;
        const btn = (i) => Boolean(pad.buttons[i] && pad.buttons[i].pressed);
        const ax = pad.axes[0] || 0;
        const ay = pad.axes[1] || 0;
        state.up ||= btn(PAD.DPAD_UP) || ay < -PAD.STICK_DEAD;
        state.down ||= btn(PAD.DPAD_DOWN) || ay > PAD.STICK_DEAD;
        state.left ||= btn(PAD.DPAD_LEFT) || ax < -PAD.STICK_DEAD;
        state.right ||= btn(PAD.DPAD_RIGHT) || ax > PAD.STICK_DEAD;
        state.a ||= btn(PAD.BUTTON_A);
        state.b ||= btn(PAD.BUTTON_B);
        state.start ||= btn(PAD.BUTTON_START);
      }
      return state;
    }

    function padFrame(now) {
      const pad = readGamepads();
      const menu = activeMenu();
      const menuId = menu ? menu.id : null;

      // Смена экрана: ставим фокус на кнопку по умолчанию.
      const enteredMenu = menuId !== activeMenuId;
      if (enteredMenu) {
        activeMenuId = menuId;
        if (menu) focusMenuDefault(menu);
      }

      // Режим движка обновляем только при изменении.
      const mode = padModeFor(menu);
      if (mode !== padMenuMode) {
        padMenuMode = mode;
        engine.setGamepadMenuMode(mode);
      }

      // Фокус мог уйти на скрытый элемент (например, после клика) — вернём его в меню.
      if (menu && !menuItems(menu).includes(document.activeElement)) {
        focusMenuDefault(menu);
      }

      const wasActive = gamepadNavOn;
      let navigated = false;
      for (const dir of DIRECTIONS) {
        const down = pad[dir];
        if (down && !padHeld[dir]) {
          // Первое нажатие — сразу, дальше — автоповтор при удержании.
          padNext[dir] = now + PAD.REPEAT_FIRST_MS;
          if (menu) moveMenuFocus(menu, dir);
          navigated ||= Boolean(menu);
        } else if (down && now >= padNext[dir]) {
          padNext[dir] = now + PAD.REPEAT_NEXT_MS;
          if (menu) moveMenuFocus(menu, dir);
          navigated ||= Boolean(menu);
        }
        padHeld[dir] = down;
      }

      if (menu && pad.a && !padPrev.a) gamepadActivate();
      if (menu && pad.b && !padPrev.b) gamepadBack(menu);
      // Start, которым открыли паузу в этом же кадре, уже обработал движок — второй раз не нажимаем.
      if (menu && menu.id === 'pause' && !enteredMenu && pad.start && !padPrev.start) engine.togglePause();

      padPrev.a = pad.a;
      padPrev.b = pad.b;
      padPrev.start = pad.start;

      if (navigated || (menu && pad.a)) setGamepadNav(true);
      else if (!wasActive) setGamepadNav(false);
    }

    function padLoop(now) {
      padFrame(now);
      requestAnimationFrame(padLoop);
    }

    // Мышь или тач возвращают обычный вид фокуса.
    document.addEventListener('pointerdown', () => setGamepadNav(false), true);

    updateViewportMetrics();
    preloadFonts();
    engine.start();
    requestAnimationFrame(padLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})(window.StackAttack = window.StackAttack || {});
