/**
 * STACK ATTACK: КОНТРАБАНДА — input.js
 * Управление: клавиатура, геймпад (с вибрацией) и сенсорные кнопки.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const KEY_DIRECTIONS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  class InputManager {
    keys = new Set();
    virtual = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      action: false,
      pause: false,
    };

    prevJump = false;
    prevAction = false;
    prevPause = false;
    prevAny = false;
    prevPadDirection = null;
    directionQueue = [];

    activePadIndex = null;
    onUnlockCallback;
    // Режим меню: геймпад управляет кнопками интерфейса, а не персонажем.
    menuBlockButtons = false;
    menuBlockDirections = false;

    /** null — обычная игра; 'pause' — пауза (кнопки A/Start отдаём меню); 'menu' — меню целиком. */
    setGamepadMenuMode(mode) {
      this.menuBlockButtons = mode === 'pause' || mode === 'menu';
      this.menuBlockDirections = mode === 'menu';
    }

    handleKeyDown = (e) => {
      this.onUnlockCallback?.();
      const code = e.code;
      if ([
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Space',
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyE',
        'KeyF',
        'KeyZ',
        'KeyX',
        'Enter',
        'Escape',
        'KeyP',
      ].includes(code)) {
        e.preventDefault();
      }
      if (!e.repeat && !this.keys.has(code) && KEY_DIRECTIONS[code]) {
        this.directionQueue.push(KEY_DIRECTIONS[code]);
      }
      this.keys.add(code);
    };

    handleKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    handleBlur = () => {
      this.keys.clear();
      this.directionQueue = [];
      this.prevPadDirection = null;
      Object.keys(this.virtual).forEach((k) => {
        this.virtual[k] = false;
      });
    };

    handleGamepadConnected = (e) => {
      this.activePadIndex = e.gamepad.index;
    };

    handleGamepadDisconnected = (e) => {
      if (this.activePadIndex === e.gamepad.index) {
        this.activePadIndex = null;
      }
    };

    attach(onUnlock) {
      this.onUnlockCallback = onUnlock;
      window.addEventListener('keydown', this.handleKeyDown, { passive: false });
      window.addEventListener('keyup', this.handleKeyUp);
      window.addEventListener('blur', this.handleBlur);
      window.addEventListener('gamepadconnected', this.handleGamepadConnected);
      window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    }

    detach() {
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      window.removeEventListener('blur', this.handleBlur);
      window.removeEventListener('gamepadconnected', this.handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    }

    setVirtual(key, down) {
      if (down)
        this.onUnlockCallback?.();
      if (down && !this.virtual[key] && (key === 'left' || key === 'right' || key === 'up' || key === 'down')) {
        this.directionQueue.push(key);
      }
      this.virtual[key] = down;
    }

    consumeDirections() {
      return this.directionQueue.splice(0);
    }

    clearVirtual() {
      Object.keys(this.virtual).forEach((k) => {
        this.virtual[k] = false;
      });
    }

    getGamepad() {
      if (!navigator.getGamepads)
        return null;
      const pads = navigator.getGamepads();
      if (!pads)
        return null;
      if (this.activePadIndex !== null && pads[this.activePadIndex]?.connected) {
        return pads[this.activePadIndex];
      }
      for (let i = 0; i < pads.length; i++) {
        if (pads[i]?.connected) {
          this.activePadIndex = i;
          return pads[i];
        }
      }
      return null;
    }

    rumble(weak, strong, durationMs) {
      try {
        const pad = this.getGamepad();
        if (!pad)
          return;
        const act = pad.vibrationActuator;
        if (act?.playEffect) {
          void act.playEffect('dual-rumble', {
            duration: Math.min(600, Math.max(20, durationMs)),
            weakMagnitude: Math.min(1, Math.max(0, weak)),
            strongMagnitude: Math.min(1, Math.max(0, strong)),
          });
        }
      }
      catch {
        // Ignore rumble failure
      }
    }

    poll(jumpAllowsUp = true) {
      const pad = this.getGamepad();
      let padLeft = false;
      let padRight = false;
      let padUp = false;
      let padDown = false;
      let padJump = false;
      let padAction = false;
      let padPause = false;
      let padAny = false;

      if (pad) {
        const dead = 0.34;
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        padLeft = ax0 < -dead || Boolean(pad.buttons[14]?.pressed);
        padRight = ax0 > dead || Boolean(pad.buttons[15]?.pressed);
        padUp = ax1 < -dead || Boolean(pad.buttons[12]?.pressed);
        padDown = ax1 > dead || Boolean(pad.buttons[13]?.pressed);
        padJump = Boolean(pad.buttons[0]?.pressed || pad.buttons[3]?.pressed); // A / Cross / Y
        padAction = Boolean(pad.buttons[2]?.pressed || pad.buttons[1]?.pressed || pad.buttons[5]?.pressed); // X / B / RB
        padPause = Boolean(pad.buttons[9]?.pressed || pad.buttons[8]?.pressed); // Start / Back
        padAny = padJump || padAction || padPause;
        if (padAny)
          this.onUnlockCallback?.();
      }

      if (this.menuBlockButtons) {
        padJump = false;
        padAction = false;
        padPause = false;
      }
      if (this.menuBlockDirections) {
        padLeft = false;
        padRight = false;
        padUp = false;
        padDown = false;
      }
      padAny = padJump || padAction || padPause;

      const padDirection = padUp ? 'up' : padDown ? 'down' : padLeft ? 'left' : padRight ? 'right' : null;
      if (padDirection && padDirection !== this.prevPadDirection) {
        this.directionQueue.push(padDirection);
      }
      this.prevPadDirection = padDirection;

      const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtual.left || padLeft;
      const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtual.right || padRight;
      const up = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.virtual.up || padUp;
      const down = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.virtual.down || padDown;

      const explicitJump = this.keys.has('Space') ||
        this.keys.has('KeyZ') ||
        this.keys.has('KeyK') ||
        this.virtual.jump ||
        padJump;

      const jump = explicitJump || (jumpAllowsUp && (this.keys.has('ArrowUp') || this.keys.has('KeyW')));

      const action = this.keys.has('KeyE') ||
        this.keys.has('KeyF') ||
        this.keys.has('KeyX') ||
        this.keys.has('Enter') ||
        this.virtual.action ||
        padAction;

      const pause = this.keys.has('Escape') ||
        this.keys.has('KeyP') ||
        this.virtual.pause ||
        padPause;

      const anyNow = jump ||
        action ||
        this.keys.has('Enter') ||
        this.keys.has('Space') ||
        padAny;

      const state = {
        left,
        right,
        up,
        down,
        jump,
        jumpPressed: jump && !this.prevJump,
        action,
        actionPressed: action && !this.prevAction,
        pausePressed: pause && !this.prevPause,
        anyPressed: anyNow && !this.prevAny,
        gamepadConnected: Boolean(pad),
        gamepadName: pad?.id ?? '',
      };

      this.prevJump = jump;
      this.prevAction = action;
      this.prevPause = pause;
      this.prevAny = anyNow;

      return state;
    }
  }

  Object.assign(SA, { InputManager });
})(window.StackAttack = window.StackAttack || {});
