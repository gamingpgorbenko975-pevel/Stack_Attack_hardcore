/**
 * STACK ATTACK: КОНТРАБАНДА — level2.js
 * Уровень 2 — штормовой порт.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const { createPlayer, playerHitbox, rectsOverlap, updatePlayerBody } = SA; // player-physics.js
  const {
    drawBarrel,
    drawBlastDoor,
    drawCrate,
    drawHammer,
    drawHazardStripe,
    drawIndustrialLamp,
    drawPixelText,
    drawSaw,
    drawSeagull,
    drawSmuggler,
    drawSpikes,
    drawWorker,
    drawWrench,
  } = SA; // sprites.js
  const { LOGICAL_H, LOGICAL_W } = SA; // types.js

  class Level2Port {
    worldW = 4680;
    waterY = 330;
    player;
    camX = 0;

    t = 0;
    spawnX = 64;
    spawnY = 286;

    platforms = [];
    movingPlats = [];
    bobCrates = [];
    oilZones = [];
    spikes = [];
    tires = [];
    gulls = [];
    launchers = [];
    projTools = [];
    saws = [];
    vents = [];
    anchors = [];
    barrelSpawners = [];
    barrels = [];
    sparkCables = [];
    guards = [];
    lamps = [];
    buoys = [];
    shipHatch = { x: 4532, y: 158, w: 50, h: 56 };
    lightningAlpha = 0;
    lightningTimer = 6;

    constructor() {
      this.player = createPlayer(this.spawnX, this.spawnY);
      this.buildWorld();
      this.fullReset();
    }

    buildWorld() {
      // ===== ZONE 1: СКЛАДСКОЙ ПИРС (0 .. 840) =====
      this.platforms = [
        { x: 0, y: 286, w: 230, h: 74, style: 'dock' },
        { x: 295, y: 278, w: 120, h: 82, style: 'dock' },
        { x: 482, y: 266, w: 96, h: 94, style: 'dock' },
        { x: 642, y: 284, w: 190, h: 76, style: 'dock' },

        // ===== ZONE 2: КОНТЕЙНЕРНЫЙ ТЕРМИНАЛ (840 .. 1660) =====
        { x: 896, y: 286, w: 290, h: 74, style: 'dock' },
        { x: 938, y: 242, w: 108, h: 44, style: 'container_blue', label: 'CARGO-12' },
        { x: 1068, y: 206, w: 112, h: 80, style: 'container_rust', label: 'RU-04' },
        { x: 1245, y: 240, w: 120, h: 120, style: 'container_red', label: 'ОПАСНО' },
        { x: 1320, y: 196, w: 96, h: 44, style: 'container_teal', label: 'PORT' },
        { x: 1478, y: 272, w: 185, h: 88, style: 'dock' },

        // ===== ZONE 3: РЕМОНТНЫЙ ДОК — ИНСТРУМЕНТЫ! (1660 .. 2520) =====
        { x: 1720, y: 264, w: 130, h: 96, style: 'dock' },
        { x: 1918, y: 244, w: 112, h: 16, style: 'beam' },
        { x: 2092, y: 268, w: 185, h: 92, style: 'dock' },
        { x: 2150, y: 218, w: 72, h: 12, style: 'beam' },
        { x: 2338, y: 242, w: 168, h: 118, style: 'container_blue', label: 'РЕМОНТ' },

        // ===== ZONE 4: КРАНОВЫЙ ПРОЛЁТ НАД МОРЕМ (2520 .. 3320) =====
        { x: 2566, y: 278, w: 80, h: 82, style: 'dock' },
        // moving platforms & bobbing crates cross 2646..3140!
        { x: 2890, y: 256, w: 82, h: 104, style: 'container_rust', label: 'ПИРС-7' },
        { x: 3150, y: 278, w: 175, h: 82, style: 'dock' },

        // ===== ZONE 5: ЯКОРНАЯ ЗАСТАВА (3320 .. 4180) =====
        { x: 3386, y: 278, w: 230, h: 82, style: 'dock' },
        { x: 3678, y: 254, w: 132, h: 106, style: 'container_red', label: 'ТАМОЖНЯ' },
        { x: 3868, y: 278, w: 265, h: 82, style: 'dock' },
        { x: 3960, y: 222, w: 100, h: 14, style: 'beam' },

        // ===== ZONE 6: ШТОРМОВОЙ ТРАП НА КОРАБЛЬ (4180 .. 4680) =====
        { x: 4192, y: 276, w: 74, h: 84, style: 'dock' },
        { x: 4295, y: 246, w: 68, h: 12, style: 'beam' },
        { x: 4388, y: 214, w: 292, h: 146, style: 'ship', label: 'ЧЁРНЫЙ ГРУЗ' },
      ];

      this.movingPlats = [
        // Zone 4 suspended crane platforms over ocean
        { x: 2685, y: 256, w: 72, h: 12, ax: 2668, ay: 256, bx: 2796, by: 230, speed: 1.45, phase: 0, prevX: 2685, prevY: 256 },
        { x: 3000, y: 246, w: 68, h: 12, ax: 2986, ay: 260, bx: 3062, by: 212, speed: 1.75, phase: 1.2, prevX: 3000, prevY: 246 },
      ];

      this.bobCrates = [
        { x: 242, y: 314, w: 34, h: 34, baseY: 314, dip: 0, sinking: false },
        { x: 590, y: 312, w: 34, h: 34, baseY: 312, dip: 0, sinking: false },
        { x: 1426, y: 312, w: 34, h: 34, baseY: 312, dip: 0, sinking: false },
        { x: 2826, y: 312, w: 34, h: 34, baseY: 312, dip: 0, sinking: false },
      ];

      this.tires = [
        { x: 1030, y: 274, w: 28, h: 12, power: -430, squish: 0 },
        { x: 1255, y: 228, w: 28, h: 12, power: -395, squish: 0 },
        { x: 3112, y: 308, w: 28, h: 12, power: -415, squish: 0 },
        { x: 4232, y: 264, w: 28, h: 12, power: -410, squish: 0 },
      ];

      this.oilZones = [
        { x: 676, y: 282, w: 96, h: 4 },
        { x: 1510, y: 270, w: 92, h: 4 },
        { x: 2120, y: 266, w: 120, h: 4 },
        { x: 3425, y: 276, w: 130, h: 4 },
        { x: 3910, y: 276, w: 110, h: 4 },
      ];

      this.spikes = [
        // Rusty nails / dock cleats / glass traps
        { x: 785, y: 274, w: 28, h: 10 },
        { x: 1120, y: 196, w: 24, h: 10 },
        { x: 1796, y: 254, w: 26, h: 10 },
        { x: 2224, y: 258, w: 28, h: 10 },
        { x: 3748, y: 244, w: 28, h: 10 },
        { x: 4046, y: 268, w: 24, h: 10 },
      ];

      this.gulls = [
        // Zone 1 patrolling gull
        this.makeGull(380, 212, 95, 78, 'patrol'),
        this.makeGull(600, 178, 80, 62, 'diver'),
        // Zone 2
        this.makeGull(1010, 166, 95, 86, 'patrol'),
        this.makeGull(1355, 134, 85, 70, 'diver'),
        // Zone 3
        this.makeGull(1960, 186, 110, 92, 'patrol'),
        this.makeGull(2360, 160, 90, 72, 'diver'),
        // Zone 4 over ocean!
        this.makeGull(2740, 148, 80, 74, 'diver'),
        this.makeGull(2955, 194, 105, 96, 'patrol'),
        this.makeGull(3095, 142, 75, 72, 'diver'),
        // Zone 5 & 6
        this.makeGull(3540, 152, 90, 78, 'diver'),
        this.makeGull(3810, 198, 100, 98, 'patrol'),
        this.makeGull(4310, 146, 85, 80, 'diver'),
      ];

      this.launchers = [
        // Spinning wrenches & arcing hammers from repair hoists
        { x: 1170, y: 194, dir: -1, kind: 'wrench', interval: 2.35, timer: 1.0, speed: 145 },
        { x: 1842, y: 248, dir: -1, kind: 'wrench', interval: 1.95, timer: 0.4, speed: 165 },
        { x: 2022, y: 230, dir: -1, kind: 'hammer', interval: 2.2, timer: 1.1, speed: 120 },
        { x: 2496, y: 224, dir: -1, kind: 'wrench', interval: 1.85, timer: 0.7, speed: 175 },
        { x: 3606, y: 260, dir: -1, kind: 'hammer', interval: 2.1, timer: 0.6, speed: 135 },
        { x: 4120, y: 256, dir: -1, kind: 'wrench', interval: 1.75, timer: 0.5, speed: 180 },
      ];

      this.saws = [
        // Swinging pendulum saws in Repair Dock & Anchor Post
        { pivotX: 1690, pivotY: 120, len: 118, amp: 0.72, speed: 2.2, phase: 0, r: 15, x: 0, y: 0 },
        { pivotX: 1974, pivotY: 96, len: 116, amp: 0.76, speed: 2.5, phase: 1.4, r: 16, x: 0, y: 0 },
        { pivotX: 2308, pivotY: 110, len: 116, amp: 0.68, speed: 2.4, phase: 2.6, r: 15, x: 0, y: 0 },
        { pivotX: 3840, pivotY: 116, len: 122, amp: 0.75, speed: 2.65, phase: 0.8, r: 16, x: 0, y: 0 },
      ];

      this.vents = [
        { x: 734, y: 284, w: 18, h: 66, period: 2.6, onDur: 1.0, phase: 0, active: false, warn: false },
        { x: 1570, y: 272, w: 18, h: 68, period: 2.4, onDur: 0.95, phase: 0.8, active: false, warn: false },
        { x: 2175, y: 268, w: 18, h: 66, period: 2.2, onDur: 0.9, phase: 1.1, active: false, warn: false },
        { x: 2404, y: 242, w: 18, h: 68, period: 2.1, onDur: 0.85, phase: 0.3, active: false, warn: false },
        { x: 3255, y: 278, w: 18, h: 72, period: 2.3, onDur: 0.9, phase: 1.5, active: false, warn: false },
        { x: 4000, y: 278, w: 18, h: 70, period: 2.0, onDur: 0.85, phase: 0.4, active: false, warn: false },
      ];

      this.anchors = [
        // Heavy slamming iron ship anchors!
        { x: 3442, w: 30, h: 36, topY: 148, botY: 242, period: 2.3, phase: 0, y: 148, slammed: false },
        { x: 3534, w: 30, h: 36, topY: 148, botY: 242, period: 2.3, phase: 1.15, y: 148, slammed: false },
        { x: 3706, w: 28, h: 36, topY: 128, botY: 218, period: 2.1, phase: 0.5, y: 128, slammed: false },
        { x: 4332, w: 26, h: 32, topY: 118, botY: 214, period: 2.2, phase: 0.9, y: 118, slammed: false },
      ];

      this.barrelSpawners = [
        { x: 1158, y: 274, dir: -1, interval: 3.1, timer: 1.2, minX: 880, maxX: 1190, explosive: false },
        { x: 2480, y: 230, dir: -1, interval: 2.8, timer: 0.9, minX: 2320, maxX: 2510, explosive: true },
        { x: 4100, y: 266, dir: -1, interval: 2.7, timer: 1.0, minX: 3850, maxX: 4140, explosive: true },
      ];

      this.sparkCables = [
        { x: 515, y: 264, w: 34, period: 2.5, phase: 0.4, active: false },
        { x: 1742, y: 262, w: 34, period: 2.1, phase: 1.0, active: false },
        { x: 2916, y: 254, w: 32, period: 2.2, phase: 0.2, active: false },
        { x: 3930, y: 276, w: 36, period: 1.9, phase: 0.9, active: false },
      ];

      this.guards = [
        { x: 1545, y: 272, minX: 1495, maxX: 1625, speed: 62, facing: -1 },
        { x: 2180, y: 268, minX: 2108, maxX: 2212, speed: 66, facing: 1 },
        { x: 3500, y: 278, minX: 3402, maxX: 3592, speed: 74, facing: -1 },
        { x: 4465, y: 214, minX: 4410, maxX: 4512, speed: 72, facing: -1 },
      ];

      this.buoys = [
        { x: 1502, y: 272, lit: false, zone: 'РЕМОНТНЫЙ ДОК' },
        { x: 3190, y: 278, lit: false, zone: 'ЯКОРНАЯ ЗАСТАВА' },
      ];

      for (let lx = 110; lx < this.worldW - 220; lx += 320) {
        this.lamps.push({ x: lx, y: 120 + (lx % 3) * 12 });
      }
    }

    makeGull(x, y, range, speed, type) {
      return {
        x,
        y,
        baseX: x,
        baseY: y,
        range,
        speed,
        facing: -1,
        type,
        diveState: 'hover',
        diveT: 0,
        vx: -speed,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
      };
    }

    /** Full reset (on new run / Game Over — wipes buoys!) */
    fullReset() {
      this.spawnX = 64;
      this.spawnY = 286;
      for (const b of this.buoys)
        b.lit = false;
      this.respawn();
    }

    /** Respawn at the last lit buoy (or the level start). Returns true when a checkpoint was used. */
    respawn() {
      this.player = createPlayer(this.spawnX, this.spawnY);
      this.player.facing = 1;
      this.player.invulnT = 0.85;
      this.projTools = [];
      this.barrels = [];
      for (const bc of this.bobCrates) {
        bc.dip = 0;
        bc.y = bc.baseY;
      }
      for (const g of this.gulls) {
        g.x = g.baseX;
        g.y = g.baseY;
        g.diveState = 'hover';
        g.diveT = 0;
      }
      this.camX = Math.max(0, Math.min(this.worldW - LOGICAL_W, this.player.x - 180));
      return this.buoys.some((b) => b.lit);
    }

    update(dt, input, fx) {
      this.t += dt;

      // Distant storm lightning
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 4.5 + Math.random() * 6;
        this.lightningAlpha = 0.34;
      }
      if (this.lightningAlpha > 0)
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 1.4);

      // Moving suspended crane platforms
      for (const mp of this.movingPlats) {
        mp.prevX = mp.x;
        mp.prevY = mp.y;
        const s = 0.5 + 0.5 * Math.sin(this.t * mp.speed + mp.phase);
        mp.x = mp.ax + (mp.bx - mp.ax) * s;
        mp.y = mp.ay + (mp.by - mp.ay) * s;
      }

      // Carry player if standing on moving platform
      if (this.player.onGround) {
        for (const mp of this.movingPlats) {
          if (this.player.x + this.player.w / 2 > mp.prevX &&
            this.player.x - this.player.w / 2 < mp.prevX + mp.w &&
            Math.abs(this.player.y - mp.prevY) <= 5) {
            this.player.x += mp.x - mp.prevX;
            this.player.y += mp.y - mp.prevY;
            break;
          }
        }
      }

      // Update bobbing water crates
      for (const bc of this.bobCrates) {
        const stood = this.player.onGround &&
          this.player.x + this.player.w / 2 > bc.x &&
          this.player.x - this.player.w / 2 < bc.x + bc.w &&
          Math.abs(this.player.y - bc.y) <= 6;
        if (stood) {
          bc.dip = Math.min(20, bc.dip + dt * 26);
        }
        else {
          bc.dip = Math.max(0, bc.dip - dt * 18);
        }
        const prevY = bc.y;
        bc.y = bc.baseY + Math.sin(this.t * 3 + bc.x * 0.03) * 3 + bc.dip;
        if (stood) {
          this.player.y += bc.y - prevY;
        }
      }

      // Build solids list
      const solids = [...this.platforms, ...this.movingPlats, ...this.bobCrates];

      updatePlayerBody(this.player, dt, input, {
        maxSpeed: 162,
        jumpVel: -338,
        gravity: 910,
        solids,
        oilZones: this.oilZones,
        boundsLeft: 12,
        boundsRight: this.worldW - 24,
        boundsTop: 10,
        allowPush: false,
      }, fx);

      // Rubber tire bouncers!
      for (const tr of this.tires) {
        if (tr.squish > 0)
          tr.squish = Math.max(0, tr.squish - dt * 5);
        if (this.player.vy >= 0 &&
          this.player.x + this.player.w / 2 > tr.x &&
          this.player.x - this.player.w / 2 < tr.x + tr.w &&
          this.player.y >= tr.y - 2 &&
          this.player.y <= tr.y + tr.h + 6) {
          this.player.vy = tr.power;
          this.player.y = tr.y - 1;
          this.player.onGround = false;
          this.player.squashX = 0.72;
          this.player.squashY = 1.32;
          tr.squish = 1;
          sound.sfxBounce();
          fx.burst(tr.x + tr.w / 2, tr.y, 7, ['#fde047', '#94a3b8'], 90, 180, 2);
        }
      }

      // Smooth lookahead camera
      const targetCam = this.player.x - LOGICAL_W * 0.34 + this.player.facing * 32;
      const clampedCam = Math.max(0, Math.min(this.worldW - LOGICAL_W, targetCam));
      this.camX += (clampedCam - this.camX) * Math.min(1, dt * 8.5);

      // Lantern checkpoint buoys (only valid for active lives in current run!)
      for (const b of this.buoys) {
        if (!b.lit && Math.abs(this.player.x - b.x) < 28 && Math.abs(this.player.y - b.y) < 42) {
          b.lit = true;
          this.spawnX = b.x;
          this.spawnY = b.y;
          sound.sfxSwitch();
          fx.burst(b.x, b.y - 24, 14, ['#4ade80', '#fef08a'], 110, 120, 2);
          fx.floatText(b.x, b.y - 42, `МАЯК: ${b.zone}`, '#4ade80', 9);
        }
      }

      let died = false;
      const inv = this.player.invulnT > 0;
      const pBox = playerHitbox(this.player, 3);

      // Fall into stormy sea!
      if (this.player.y > this.waterY + 14) {
        fx.burst(this.player.x, this.waterY, 18, ['#bae6fd', '#38bdf8', '#ffffff'], 130, 260, 3);
        died = true;
      }

      // Spikes
      if (!inv) {
        for (const sp of this.spikes) {
          if (rectsOverlap(pBox, { x: sp.x + 2, y: sp.y + 3, w: sp.w - 4, h: sp.h - 3 })) {
            died = true;
          }
        }
      }

      // Seagulls (patrol + dive-bomb!)
      for (const g of this.gulls) {
        const onScreen = Math.abs(g.x - this.player.x) < 380;
        if (g.type === 'patrol') {
          g.x += g.vx * dt;
          g.y = g.baseY + Math.sin(this.t * 4 + g.phase) * 10;
          if (g.x < g.baseX - g.range) {
            g.x = g.baseX - g.range;
            g.vx = Math.abs(g.speed);
          }
          else if (g.x > g.baseX + g.range) {
            g.x = g.baseX + g.range;
            g.vx = -Math.abs(g.speed);
          }
          g.facing = g.vx >= 0 ? 1 : -1;
        }
        else {
          if (g.diveState === 'hover') {
            g.x = g.baseX + Math.sin(this.t * 1.8 + g.phase) * 32;
            g.y = g.baseY + Math.sin(this.t * 3.8 + g.phase) * 6;
            g.facing = this.player.x >= g.x ? 1 : -1;
            if (onScreen && Math.abs(this.player.x - g.x) < 125 && this.player.y > g.y + 20) {
              g.diveState = 'telegraph';
              g.diveT = 0.42;
              sound.sfxSeagull();
              fx.floatText(g.x, g.y - 16, '!', '#ef4444', 10);
            }
          }
          else if (g.diveState === 'telegraph') {
            g.diveT -= dt;
            g.y -= 18 * dt;
            g.facing = this.player.x >= g.x ? 1 : -1;
            if (g.diveT <= 0) {
              const dx = this.player.x - g.x;
              const dy = this.player.y - 12 - g.y;
              const len = Math.max(1, Math.hypot(dx, dy));
              g.vx = (dx / len) * 205;
              g.vy = (dy / len) * 205;
              g.diveState = 'dive';
              g.diveT = 0.85;
              fx.burst(g.x, g.y, 4, ['#ffffff', '#cbd5e1'], 60, 40, 2);
            }
          }
          else if (g.diveState === 'dive') {
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.diveT -= dt;
            if (g.diveT <= 0 || g.y > this.waterY - 18) {
              g.diveState = 'return';
            }
          }
          else {
            const dx = g.baseX - g.x;
            const dy = g.baseY - g.y;
            const len = Math.max(1, Math.hypot(dx, dy));
            g.x += (dx / len) * 115 * dt;
            g.y += (dy / len) * 115 * dt;
            g.facing = dx >= 0 ? 1 : -1;
            if (len < 10)
              g.diveState = 'hover';
          }
        }

        if (!inv && rectsOverlap(pBox, { x: g.x - 10, y: g.y - 5, w: 20, h: 10 })) {
          died = true;
        }
      }

      // Tool Launchers (wrenches & arcing hammers)
      for (const ln of this.launchers) {
        if (Math.abs(ln.x - this.player.x) > 420)
          continue;
        ln.timer -= dt;
        if (ln.timer <= 0) {
          ln.timer = ln.interval;
          if (ln.kind === 'wrench') {
            this.projTools.push({
              x: ln.x,
              y: ln.y,
              vx: ln.dir * ln.speed,
              vy: 0,
              rot: 0,
              kind: 'wrench',
              gravity: 0,
              life: 3.0,
            });
          }
          else {
            this.projTools.push({
              x: ln.x,
              y: ln.y,
              vx: ln.dir * ln.speed,
              vy: -210,
              rot: 0,
              kind: 'hammer',
              gravity: 440,
              life: 2.6,
            });
          }
        }
      }

      for (let i = this.projTools.length - 1; i >= 0; i--) {
        const pt = this.projTools[i];
        pt.life -= dt;
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += dt * 11 * Math.sign(pt.vx || 1);
        if (!inv && rectsOverlap(pBox, { x: pt.x - 7, y: pt.y - 7, w: 14, h: 14 })) {
          died = true;
        }
        if (pt.life <= 0 || pt.y > this.waterY + 12) {
          this.projTools.splice(i, 1);
        }
      }

      // Swinging pendulum saws
      for (const s of this.saws) {
        const ang = Math.sin(this.t * s.speed + s.phase) * s.amp;
        s.x = s.pivotX + Math.sin(ang) * s.len;
        s.y = s.pivotY + Math.cos(ang) * s.len;
        if (!inv) {
          const dist = Math.hypot(this.player.x - s.x, this.player.y - 13 - s.y);
          if (dist < s.r + 5)
            died = true;
        }
      }

      // Steam vents
      for (const v of this.vents) {
        const cyc = (this.t + v.phase) % v.period;
        v.active = cyc < v.onDur;
        v.warn = cyc >= v.period - 0.45;
        if (v.active && Math.abs(v.x - this.player.x) < 380 && Math.random() < 0.4) {
          fx.spawnParticle({
            x: v.x + Math.random() * v.w,
            y: v.y,
            vx: (Math.random() - 0.5) * 20,
            vy: -130 - Math.random() * 50,
            size: 3 + Math.random() * 3,
            color: '#e2e8f0',
            alpha: 0.7,
            life: 0.42,
            gravity: -40,
          });
        }
        if (!inv && v.active) {
          if (rectsOverlap(pBox, { x: v.x + 2, y: v.y - v.h + 8, w: v.w - 4, h: v.h - 8 })) {
            died = true;
          }
        }
      }

      // Heavy slamming anchors
      for (const a of this.anchors) {
        const cyc = ((this.t + a.phase) % a.period) / a.period;
        // 0..0.45 hold high, 0.45..0.55 SLAM DOWN, 0.55..0.72 sit low, 0.72..1.0 hoist up
        if (cyc < 0.45) {
          a.y = a.topY;
          a.slammed = false;
        }
        else if (cyc < 0.56) {
          const p = (cyc - 0.45) / 0.11;
          a.y = a.topY + (a.botY - a.topY) * p * p;
        }
        else if (cyc < 0.74) {
          a.y = a.botY;
          if (!a.slammed && Math.abs(a.x - this.player.x) < 340) {
            a.slammed = true;
            sound.sfxCrateDrop(true);
            fx.shake(2.5, 0.1);
            fx.burst(a.x + a.w / 2, a.botY + a.h, 6, ['#fde047', '#94a3b8'], 70, 180, 2);
          }
        }
        else {
          const p = (cyc - 0.74) / 0.26;
          a.y = a.botY - (a.botY - a.topY) * p;
        }
        if (!inv && rectsOverlap(pBox, { x: a.x + 3, y: a.y + 4, w: a.w - 6, h: a.h - 4 })) {
          died = true;
        }
      }

      // Rolling dock barrels
      for (const sp of this.barrelSpawners) {
        if (Math.abs(sp.x - this.player.x) > 450)
          continue;
        sp.timer -= dt;
        if (sp.timer <= 0) {
          sp.timer = sp.interval;
          this.barrels.push({
            x: sp.x,
            y: sp.y,
            vx: sp.dir * 108,
            vy: 0,
            r: 11,
            rot: 0,
            minX: sp.minX,
            maxX: sp.maxX,
            explosive: sp.explosive,
          });
        }
      }
      for (let i = this.barrels.length - 1; i >= 0; i--) {
        const br = this.barrels[i];
        br.x += br.vx * dt;
        br.rot += (br.vx / br.r) * dt;
        if (!inv && Math.hypot(this.player.x - br.x, this.player.y - 12 - br.y) < br.r + 5) {
          if (br.explosive) {
            sound.sfxExplosion();
            fx.burst(br.x, br.y, 18, ['#fde047', '#f97316', '#ef4444'], 140, 180, 3);
          }
          died = true;
        }
        if (br.x < br.minX || br.x > br.maxX) {
          if (br.explosive) {
            fx.burst(br.x, br.y, 10, ['#fb923c', '#94a3b8'], 80, 160, 2);
          }
          this.barrels.splice(i, 1);
        }
      }

      // Sparking welding/mooring cables
      for (const sc of this.sparkCables) {
        const cyc = (this.t + sc.phase) % sc.period;
        sc.active = cyc < 0.78;
        if (!inv && sc.active && rectsOverlap(pBox, { x: sc.x + 2, y: sc.y - 6, w: sc.w - 4, h: 10 })) {
          died = true;
        }
      }

      // Smuggler deck guards
      for (const gd of this.guards) {
        gd.x += gd.facing * gd.speed * dt;
        if (gd.x <= gd.minX) {
          gd.x = gd.minX;
          gd.facing = 1;
        }
        else if (gd.x >= gd.maxX) {
          gd.x = gd.maxX;
          gd.facing = -1;
        }
        if (!inv && rectsOverlap(pBox, { x: gd.x - 7, y: gd.y - 25, w: 14, h: 25 })) {
          died = true;
        }
      }

      // Check ship boarding hatch!
      const completed = rectsOverlap(playerHitbox(this.player, 0), this.shipHatch);
      if (completed) {
        sound.sfxDoorOpen();
        sound.sfxPickup();
      }

      const pct = Math.min(100, Math.max(0, Math.round((this.player.x / (this.shipHatch.x + 10)) * 100)));

      return {
        died,
        completed,
        objective: `Доберись по порту до корабля контрабандистов (${pct}%)`,
        progressPct: pct,
      };
    }

    draw(ctx, equip) {
      const t = this.t;
      const cx = Math.round(this.camX);

      // 1) Stormy twilight harbor sky
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, '#070b14');
      sky.addColorStop(0.45, '#131d33');
      sky.addColorStop(0.75, '#3b2131');
      sky.addColorStop(1, '#0b1826');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Lightning flash
      if (this.lightningAlpha > 0) {
        ctx.fillStyle = `rgba(226, 232, 240, ${this.lightningAlpha})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Moon
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(510 - cx * 0.03, 72, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0e1628';
      ctx.beginPath();
      ctx.arc(518 - cx * 0.03, 68, 20, 0, Math.PI * 2);
      ctx.fill();

      // Parallax rushing storm clouds
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      for (let i = 0; i < 8; i++) {
        const clx = ((i * 140 - cx * 0.08 - t * 14) % (LOGICAL_W + 180) + LOGICAL_W + 180) % (LOGICAL_W + 180) - 90;
        const cly = 38 + (i % 3) * 26;
        ctx.fillRect(clx, cly, 110, 18);
        ctx.fillRect(clx + 22, cly - 10, 68, 12);
      }

      // Far parallax lighthouse + sweeping golden beam
      const lhX = 220 - cx * 0.09 + 180;
      ctx.save();
      ctx.translate(lhX, 206);
      ctx.rotate(Math.sin(t * 0.75) * 0.55);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.075)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(420, -34);
      ctx.lineTo(420, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lhX - 9, 208, 18, 122);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lhX - 8, 230, 16, 16);
      ctx.fillRect(lhX - 8, 266, 16, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lhX - 5, 201, 10, 8);

      // Mid parallax giant port gantry cranes
      ctx.fillStyle = '#0b1220';
      for (let i = 0; i < 12; i++) {
        const gx = i * 240 - (cx * 0.22) % 240;
        ctx.fillRect(gx + 30, 105, 10, 225);
        ctx.fillRect(gx + 66, 125, 8, 205);
        ctx.fillRect(gx - 20, 118, 165, 8);
        // Warning red aircraft beacon
        if (Math.floor(t * 2 + i) % 2 === 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(gx + 33, 100, 4, 4);
          ctx.fillStyle = '#0b1220';
        }
      }

      // Background water surface
      ctx.fillStyle = '#082032';
      ctx.fillRect(0, this.waterY - 8, LOGICAL_W, 44);

      // ---- WORLD SPACE ----
      ctx.save();
      ctx.translate(-cx, 0);

      // Dock street lamps
      for (const l of this.lamps) {
        if (l.x < cx - 120 || l.x > cx + LOGICAL_W + 120)
          continue;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(l.x - 2, l.y, 4, this.waterY - l.y);
        ctx.fillRect(l.x, l.y, 20, 3);
        drawIndustrialLamp(ctx, l.x + 18, l.y + 3, '#ffd27a', 190, Math.sin(t * 1.5 + l.x) * 0.04, 0.09);
      }

      // Giant Cargo Ship hull & superstructure at the finale!
      if (cx + LOGICAL_W > 4250) {
        // Towering dark superstructure
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(4440, 42, 235, 174);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(4470, 62, 190, 152);
        // Smokestack with red smuggler stripe
        ctx.fillStyle = '#334155';
        ctx.fillRect(4580, 12, 46, 54);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(4580, 26, 46, 14);
        // Glowing bridge portholes
        ctx.fillStyle = '#facc15';
        for (let wx = 4488; wx < 4640; wx += 22) {
          ctx.fillRect(wx, 82, 10, 10);
          ctx.fillRect(wx, 114, 10, 10);
        }
        // Red hull band & name
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(4388, 282, 292, 52);
        drawPixelText(ctx, 'МВ «ЧЁРНЫЙ ГРУЗ»', 4545, 250, '#fbbf24', 11);
      }

      // Crane overhead rails for moving platforms
      for (const mp of this.movingPlats) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(mp.ax - 8, 26, mp.bx - mp.ax + mp.w + 16, 6);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(mp.x + 8, 32);
        ctx.lineTo(mp.x + 8, mp.y);
        ctx.moveTo(mp.x + mp.w - 8, 32);
        ctx.lineTo(mp.x + mp.w - 8, mp.y);
        ctx.stroke();
      }

      // Static platforms & shipping containers
      for (const pl of this.platforms) {
        if (pl.x + pl.w < cx - 20 || pl.x > cx + LOGICAL_W + 20)
          continue;
        this.drawPlatform(ctx, pl);
      }

      // Moving crane platforms
      for (const mp of this.movingPlats) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(Math.round(mp.x), Math.round(mp.y), mp.w, mp.h);
        drawHazardStripe(ctx, Math.round(mp.x), Math.round(mp.y), mp.w, 5, '#facc15', '#111827', 6);
      }

      // Bobbing floating crates
      for (const bc of this.bobCrates) {
        if (bc.x + bc.w < cx - 20 || bc.x > cx + LOGICAL_W + 20)
          continue;
        drawCrate(ctx, bc.x, bc.y, bc.w, 'wood', t);
      }

      // Oil slicks (rainbow sheen)
      for (const oz of this.oilZones) {
        if (oz.x + oz.w < cx - 20 || oz.x > cx + LOGICAL_W + 20)
          continue;
        ctx.fillStyle = '#090b10';
        ctx.fillRect(oz.x, oz.y, oz.w, 4);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(oz.x + 6, oz.y + 1, oz.w * 0.35, 1);
        ctx.fillStyle = 'rgba(217, 70, 239, 0.35)';
        ctx.fillRect(oz.x + oz.w * 0.52, oz.y + 1, oz.w * 0.3, 1);
      }

      // Spikes
      for (const sp of this.spikes) {
        if (sp.x + sp.w < cx - 20 || sp.x > cx + LOGICAL_W + 20)
          continue;
        drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h, 'up', 1);
      }

      // Rubber tire bouncers
      for (const tr of this.tires) {
        const sq = tr.squish * 4;
        ctx.fillStyle = '#18181b';
        ctx.fillRect(tr.x - sq * 0.5, tr.y + sq, tr.w + sq, tr.h - sq * 0.5);
        ctx.fillStyle = '#52525b';
        ctx.fillRect(tr.x + 4, tr.y + sq + 2, tr.w - 8, 3);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(tr.x + tr.w / 2 - 4, tr.y + sq - 2, 8, 2);
      }

      // Lantern checkpoint buoys
      for (const b of this.buoys) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(b.x - 2, b.y - 30, 4, 30);
        ctx.fillStyle = b.lit ? '#22c55e' : '#f59e0b';
        ctx.fillRect(b.x - 6, b.y - 36, 12, 8);
        if (b.lit) {
          ctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
          ctx.beginPath();
          ctx.arc(b.x, b.y - 32, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Steam vents
      for (const v of this.vents) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(v.x, v.y - 4, v.w, 6);
        ctx.fillStyle = v.warn ? '#ef4444' : v.active ? '#f97316' : '#334155';
        ctx.fillRect(v.x + 3, v.y - 3, v.w - 6, 3);
        if (v.active) {
          const g = ctx.createLinearGradient(v.x, v.y, v.x, v.y - v.h);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
          g.addColorStop(0.6, 'rgba(226, 232, 240, 0.55)');
          g.addColorStop(1, 'rgba(226, 232, 240, 0.05)');
          ctx.fillStyle = g;
          ctx.fillRect(v.x + 2, v.y - v.h, v.w - 4, v.h);
        }
      }

      // Sparking cables
      for (const sc of this.sparkCables) {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(sc.x, sc.y, sc.w, 3);
        if (sc.active) {
          ctx.strokeStyle = Math.floor(t * 25) % 2 === 0 ? '#38bdf8' : '#fef08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sc.x, sc.y);
          for (let sx = sc.x + 5; sx <= sc.x + sc.w; sx += 6) {
            ctx.lineTo(sx, sc.y - 2 - ((sx + Math.floor(t * 90)) % 7));
          }
          ctx.stroke();
        }
      }

      // Tool launcher boxes
      for (const ln of this.launchers) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(ln.x - 8, ln.y - 8, 16, 16);
        ctx.fillStyle = ln.timer < 0.4 ? '#ef4444' : '#f59e0b';
        ctx.fillRect(ln.x + ln.dir * 6 - 2, ln.y - 3, 4, 6);
      }

      // Heavy anchors
      for (const a of this.anchors) {
        // Chain
        ctx.fillStyle = '#64748b';
        ctx.fillRect(a.x + a.w / 2 - 2, 0, 4, a.y);
        // Anchor body
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(a.x, a.y, a.w, a.h);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.strokeRect(a.x + 1, a.y + 1, a.w - 2, a.h - 2);
        drawHazardStripe(ctx, a.x + 2, a.y + a.h - 7, a.w - 4, 5, '#ef4444', '#09090b', 4);
        // Anchor symbol
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(a.x + a.w / 2 - 2, a.y + 6, 4, 16);
        ctx.fillRect(a.x + 7, a.y + 18, a.w - 14, 4);
      }

      // Pendulum saws
      for (const s of this.saws) {
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.pivotX, s.pivotY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.fillRect(s.pivotX - 4, s.pivotY - 4, 8, 8);
        drawSaw(ctx, s.x, s.y, s.r, t);
      }

      // Rolling barrels
      for (const br of this.barrels) {
        drawBarrel(ctx, br.x, br.y, br.r, br.rot, br.explosive);
      }

      // Smuggler guards
      for (const gd of this.guards) {
        drawSmuggler(ctx, gd.x, gd.y, gd.facing, t, 'patrol', true);
      }

      // Ship boarding hatch door (GOAL!)
      drawBlastDoor(ctx, this.shipHatch.x, this.shipHatch.y, this.shipHatch.w, this.shipHatch.h, 1, 'НА БОРТ', t);

      // Flying wrenches & hammers
      for (const pt of this.projTools) {
        if (pt.kind === 'wrench')
          drawWrench(ctx, pt.x, pt.y, pt.rot);
        else
          drawHammer(ctx, pt.x, pt.y, pt.rot);
      }

      // Seagulls
      for (const g of this.gulls) {
        if (g.x < cx - 40 || g.x > cx + LOGICAL_W + 40)
          continue;
        drawSeagull(ctx, g.x, g.y, g.facing, t, g.diveState === 'dive');
      }

      // Zone wooden signposts
      const signs = [
        { x: 118, y: 286, txt: 'ПОРТ →' },
        { x: 916, y: 286, txt: 'КОНТЕЙНЕРЫ' },
        { x: 1742, y: 264, txt: 'ОСТ. ИНСТРУМЕНТЫ!' },
        { x: 2594, y: 278, txt: 'КРАНЫ' },
        { x: 3405, y: 278, txt: 'ЯКОРЯ!' },
        { x: 4215, y: 276, txt: 'ТРАП ↗' },
      ];
      for (const sg of signs) {
        if (sg.x < cx - 60 || sg.x > cx + LOGICAL_W + 60)
          continue;
        ctx.fillStyle = '#475569';
        ctx.fillRect(sg.x - 1, sg.y - 26, 2, 26);
        drawPixelText(ctx, sg.txt, sg.x, sg.y - 31, '#fef08a', 7);
      }

      // Player worker
      drawWorker(ctx, {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        vx: this.player.vx,
        vy: this.player.vy,
        onGround: this.player.onGround,
        pushing: false,
        animTime: this.player.animTime,
        helmet: equip.helmet,
        vest: equip.vest,
        armorGlow: equip.armorCharge > 0,
        invulnBlink: this.player.invulnT > 0,
        squashX: this.player.squashX,
        squashY: this.player.squashY,
      });

      ctx.restore();

      // Foreground animated stormy waves
      ctx.fillStyle = 'rgba(12, 54, 82, 0.88)';
      ctx.beginPath();
      ctx.moveTo(0, LOGICAL_H);
      for (let wx = 0; wx <= LOGICAL_W + 16; wx += 16) {
        const wy = this.waterY + Math.sin((wx + cx * 0.85) * 0.045 + t * 4.2) * 4;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.closePath();
      ctx.fill();
      // White sea foam crests
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let wx = 0; wx <= LOGICAL_W; wx += 16) {
        const wy = this.waterY + Math.sin((wx + cx * 0.85) * 0.045 + t * 4.2) * 4;
        if (wx === 0)
          ctx.moveTo(wx, wy);
        else
          ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Driving diagonal port rain!
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 60; i++) {
        const rx = ((i * 67 - t * 180 - cx * 0.5) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
        const ry = ((i * 41 + t * 390) % LOGICAL_H + LOGICAL_H) % LOGICAL_H;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 12);
      }
      ctx.stroke();

      // Compact progress bar along very bottom
      const barW = 180;
      const barX = LOGICAL_W / 2 - barW / 2;
      const pct = Math.min(1, Math.max(0, this.player.x / this.shipHatch.x));
      ctx.fillStyle = 'rgba(9, 10, 15, 0.72)';
      ctx.fillRect(barX - 2, LOGICAL_H - 13, barW + 4, 8);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(barX, LOGICAL_H - 11, barW * pct, 4);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(barX + barW - 3, LOGICAL_H - 12, 3, 6);
    }

    drawPlatform(ctx, pl) {
      const x = Math.round(pl.x);
      const y = Math.round(pl.y);
      if (pl.style === 'dock') {
        // Wooden pilings below
        ctx.fillStyle = '#2d1e15';
        for (let px = x + 10; px < x + pl.w - 10; px += 38) {
          ctx.fillRect(px, y + 10, 10, pl.h - 10);
          ctx.fillStyle = '#3d2a1e';
          ctx.fillRect(px + 2, y + 10, 3, pl.h - 10);
          ctx.fillStyle = '#2d1e15';
        }
        // Cross braces
        ctx.fillStyle = '#241810';
        ctx.fillRect(x, y + 12, pl.w, 6);
        // Top planks / concrete curb
        ctx.fillStyle = '#5c4028';
        ctx.fillRect(x, y, pl.w, 11);
        ctx.fillStyle = '#7c5636';
        ctx.fillRect(x, y, pl.w, 3);
        for (let px = x; px < x + pl.w; px += 14) {
          ctx.fillStyle = '#302013';
          ctx.fillRect(px, y, 1, 11);
        }
        drawHazardStripe(ctx, x, y + 9, Math.min(28, pl.w), 3, '#f59e0b', '#14151a', 4);
        drawHazardStripe(ctx, x + pl.w - Math.min(28, pl.w), y + 9, Math.min(28, pl.w), 3, '#f59e0b', '#14151a', 4);
      }
      else if (pl.style === 'beam') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(x, y, pl.w, pl.h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x, y, pl.w, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 4, y + 4, pl.w - 8, Math.max(2, pl.h - 7));
      }
      else if (pl.style === 'ship') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, y, pl.w, pl.h);
        drawHazardStripe(ctx, x, y, pl.w, 7, '#f59e0b', '#0f172a', 8);
        ctx.fillStyle = '#334155';
        for (let ry = y + 20; ry < y + pl.h; ry += 26) {
          ctx.fillRect(x, ry, pl.w, 2);
        }
      }
      else {
        // Corrugated steel shipping container!
        const pal = {
          container_blue: ['#1d4ed8', '#1e40af', '#60a5fa'],
          container_red: ['#b91c1c', '#7f1d1d', '#f87171'],
          container_rust: ['#b45309', '#78350f', '#fbbf24'],
          container_teal: ['#0f766e', '#115e59', '#5eead4'],
        };
        const [main, dark, hi] = pal[pl.style];
        ctx.fillStyle = main;
        ctx.fillRect(x, y, pl.w, pl.h);
        // Corrugated vertical ribs
        ctx.fillStyle = dark;
        for (let rx = x + 6; rx < x + pl.w - 4; rx += 8) {
          ctx.fillRect(rx, y + 5, 3, pl.h - 8);
        }
        ctx.fillStyle = hi;
        ctx.fillRect(x, y, pl.w, 3);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, pl.w - 2, pl.h - 2);
        if (pl.label) {
          drawPixelText(ctx, pl.label, x + pl.w / 2, y + 18, 'rgba(255,255,255,0.75)', 7);
        }
      }
    }
  }

  Object.assign(SA, { Level2Port });
})(window.StackAttack = window.StackAttack || {});
