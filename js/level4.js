/**
 * STACK ATTACK: КОНТРАБАНДА — level4.js
 * Уровень 4 — секретный склад контрабандистов и финальный босс.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const { createPlayer, playerHitbox, rectsOverlap, updatePlayerBody } = SA; // player-physics.js
  const {
    drawBlastDoor,
    drawBossCrane,
    drawCage,
    drawCrate,
    drawHazardStripe,
    drawPartner,
    drawPixelText,
    drawSaw,
    drawSmuggler,
    drawSpikes,
    drawWorker,
    drawWrench,
  } = SA; // sprites.js
  const { StackGrid } = SA; // stack-grid.js
  const { LOGICAL_H, LOGICAL_W } = SA; // types.js

  class Level4SecretVault {
    worldW = 3260;
    lavaY = 338;
    player;
    camX = 0;

    t = 0;
    spawnX = 56;
    spawnY = 278;
    checkpointLit = false;
    checkpointX = 1664;
    checkpointY = 266;

    solids = [];
    crumbles = [];
    conveyors = [];
    staticSpikes = [];
    timedSpikes = [];
    lasers = [];
    saws = [];
    crushers = [];
    drones = [];
    guards = [];
    bolts = [];
    bossDoor = { x: 3126, y: 196, w: 58, h: 64 };

    constructor() {
      this.player = createPlayer(this.spawnX, this.spawnY);
      this.buildGauntlet();
      this.fullReset();
    }

    buildGauntlet() {
      // Verified physics: maxSpeed=166, jumpVel=-342, grav=920 -> maxH=63.5px, flatSpan~123px (+16 player +16 coyote)
      this.solids = [
        // Start platform (lift arrival)
        { x: 0, y: 278, w: 145, h: 82 },

        // Section 1: Pixel-tight tiny beams & retractable spikes (145..760)
        { x: 222, y: 262, w: 30, h: 12 }, // gap 77, tiny 30px!
        { x: 326, y: 236, w: 28, h: 12 }, // gap 74, tiny 28px!
        { x: 428, y: 212, w: 32, h: 12 }, // gap 74, tiny 32px!
        { x: 534, y: 244, w: 28, h: 12 }, // gap 74, tiny 28px!
        { x: 632, y: 274, w: 126, h: 86 }, // gap 70

        // Section 2: Conveyor hell + Laser gates (760..1240)
        // (conveyors listed below are also solid!)
        { x: 1126, y: 256, w: 92, h: 104 },

        // Section 3: Crumbling contraband crate chasm (1240..1620)
        // (crumbles span between 1218 and 1618!)
        { x: 1618, y: 266, w: 118, h: 94 }, // MIDPOINT CHECKPOINT!

        // Section 4: Hydraulic crushers & shooter alley (1736..2260)
        { x: 1804, y: 266, w: 232, h: 94 }, // gap 68
        { x: 2110, y: 238, w: 140, h: 122 }, // gap 74, dy=-28

        // Section 5: Saw & Drone precision skyscraper climb (2260..2800)
        { x: 2322, y: 218, w: 30, h: 12 }, // gap 72
        { x: 2426, y: 184, w: 28, h: 12 }, // gap 74, dy=-34
        { x: 2530, y: 214, w: 30, h: 12 }, // gap 76
        { x: 2634, y: 180, w: 30, h: 12 }, // gap 74, dy=-34
        { x: 2736, y: 210, w: 80, h: 150 }, // gap 72

        // Section 6: Final conveyor + pixel jump into Boss Gate (2816..3260)
        { x: 3048, y: 260, w: 212, h: 100 }, // BOSS DOOR DECK
      ];

      this.conveyors = [
        // Push LEFT (fighting you) or RIGHT (into spikes/lasers)!
        { x: 822, y: 270, w: 112, h: 14, speed: -72 },
        { x: 996, y: 264, w: 72, h: 14, speed: 78 },
        { x: 2876, y: 244, w: 106, h: 14, speed: 84 },
      ];

      this.crumbles = [
        { x: 1282, y: 248, w: 32, h: 32, state: 'solid', timer: 0 },
        { x: 1368, y: 222, w: 32, h: 32, state: 'solid', timer: 0 },
        { x: 1456, y: 196, w: 32, h: 32, state: 'solid', timer: 0 },
        { x: 1542, y: 230, w: 32, h: 32, state: 'solid', timer: 0 },
        // Extra spicy tiny bonus crumble before boss gate
        { x: 2998, y: 252, w: 26, h: 26, state: 'solid', timer: 0 },
      ];

      this.staticSpikes = [
        { x: 656, y: 264, w: 20, h: 10 },
        { x: 1188, y: 246, w: 24, h: 10 },
        { x: 2158, y: 228, w: 24, h: 10 },
        { x: 2770, y: 200, w: 24, h: 10 },
      ];

      this.timedSpikes = [
        { x: 432, y: 202, w: 24, h: 10, dir: 'up', period: 1.9, phase: 0, extend: 0 },
        { x: 866, y: 260, w: 24, h: 10, dir: 'up', period: 1.8, phase: 0.6, extend: 0 },
        { x: 1910, y: 256, w: 28, h: 10, dir: 'up', period: 1.7, phase: 0.2, extend: 0 },
        { x: 2534, y: 204, w: 22, h: 10, dir: 'up', period: 1.85, phase: 0.9, extend: 0 },
        { x: 2918, y: 234, w: 24, h: 10, dir: 'up', period: 1.65, phase: 0.4, extend: 0 },
      ];

      this.lasers = [
        { x: 706, y: 40, h: 234, period: 2.1, onDur: 0.78, phase: 0, active: false, warn: false },
        { x: 966, y: 40, h: 290, period: 1.95, onDur: 0.75, phase: 0.7, active: false, warn: false },
        { x: 1166, y: 40, h: 216, period: 1.9, onDur: 0.75, phase: 1.2, active: false, warn: false },
        { x: 1418, y: 40, h: 290, period: 2.2, onDur: 0.72, phase: 0.4, active: false, warn: false },
        { x: 2068, y: 40, h: 290, period: 1.9, onDur: 0.74, phase: 0.3, active: false, warn: false },
        { x: 2848, y: 40, h: 290, period: 1.8, onDur: 0.72, phase: 0.8, active: false, warn: false },
      ];

      this.saws = [
        { ax: 286, ay: 185, bx: 286, by: 295, r: 14, speed: 3.1, phase: 0 },
        { ax: 492, ay: 285, bx: 492, by: 165, r: 14, speed: 3.2, phase: 1.1 },
        { ax: 1326, ay: 150, bx: 1326, by: 270, r: 14, speed: 2.8, phase: 0.3 },
        { ax: 1506, ay: 275, bx: 1506, by: 145, r: 14, speed: 3.0, phase: 1.6 },
        { ax: 2278, ay: 155, bx: 2278, by: 265, r: 15, speed: 3.2, phase: 0.2 },
        { ax: 2484, ay: 256, bx: 2484, by: 132, r: 15, speed: 3.3, phase: 1.5 },
        { ax: 2690, ay: 120, bx: 2690, by: 252, r: 15, speed: 3.4, phase: 0.6 },
      ];

      this.crushers = [
        { x: 1834, w: 32, h: 40, topY: 134, botY: 226, period: 1.85, phase: 0, y: 134, slammed: false },
        { x: 1962, w: 32, h: 40, topY: 134, botY: 226, period: 1.85, phase: 0.92, y: 134, slammed: false },
      ];

      this.drones = [
        { x: 580, y: 175, ax: 525, ay: 175, bx: 625, by: 145, speed: 2.4, phase: 0 },
        { x: 1030, y: 185, ax: 980, ay: 205, bx: 1110, by: 155, speed: 2.6, phase: 1.0 },
        { x: 2380, y: 125, ax: 2320, ay: 145, bx: 2460, by: 110, speed: 2.9, phase: 0.4 },
        { x: 2600, y: 125, ax: 2540, ay: 115, bx: 2665, by: 145, speed: 3.1, phase: 1.8 },
      ];

      this.guards = [
        { x: 720, y: 274, minX: 682, maxX: 748, speed: 58, facing: -1, shooter: true, shootT: 1.2 },
        { x: 1890, y: 266, minX: 1816, maxX: 2020, speed: 78, facing: -1, shooter: false, shootT: 0 },
        { x: 2212, y: 238, minX: 2188, maxX: 2240, speed: 45, facing: -1, shooter: true, shootT: 1.0 },
        { x: 3090, y: 260, minX: 3058, maxX: 3118, speed: 54, facing: -1, shooter: true, shootT: 0.9 },
      ];
    }

    fullReset() {
      this.spawnX = 56;
      this.spawnY = 278;
      this.checkpointLit = false;
      this.respawn();
    }

    /** Respawn at the midpoint beacon (or the level start). Returns true when a checkpoint was used. */
    respawn() {
      this.player = createPlayer(this.spawnX, this.spawnY);
      this.player.facing = 1;
      this.player.invulnT = 0.85;
      this.bolts = [];
      for (const c of this.crumbles) {
        c.state = 'solid';
        c.timer = 0;
      }
      this.camX = Math.max(0, Math.min(this.worldW - LOGICAL_W, this.player.x - 160));
      return this.checkpointLit;
    }

    update(dt, input, fx) {
      this.t += dt;

      // Update crumbling crates
      for (const cr of this.crumbles) {
        if (cr.state === 'solid') {
          const stood = this.player.onGround &&
            this.player.x + this.player.w / 2 > cr.x &&
            this.player.x - this.player.w / 2 < cr.x + cr.w &&
            Math.abs(this.player.y - cr.y) <= 5;
          if (stood) {
            cr.state = 'shaking';
            cr.timer = 0.44;
            sound.sfxPushCrate();
          }
        }
        else if (cr.state === 'shaking') {
          cr.timer -= dt;
          if (cr.timer <= 0) {
            cr.state = 'gone';
            cr.timer = 2.3;
            sound.sfxCrateDrop(false);
            fx.burst(cr.x + cr.w / 2, cr.y + cr.h / 2, 10, ['#855f42', '#5c3a21', '#f59e0b'], 110, 220, 3);
          }
        }
        else {
          cr.timer -= dt;
          if (cr.timer <= 0) {
            cr.state = 'solid';
          }
        }
      }

      const activeSolids = [
        ...this.solids,
        ...this.conveyors,
        ...this.crumbles.filter((c) => c.state !== 'gone'),
      ];

      updatePlayerBody(this.player, dt, input, {
        maxSpeed: 166,
        jumpVel: -344,
        gravity: 915,
        solids: activeSolids,
        conveyors: this.conveyors,
        boundsLeft: 12,
        boundsRight: this.worldW - 22,
        boundsTop: 32,
        allowPush: false,
      }, fx);

      const targetCam = this.player.x - LOGICAL_W * 0.34 + this.player.facing * 36;
      const clampedCam = Math.max(0, Math.min(this.worldW - LOGICAL_W, targetCam));
      this.camX += (clampedCam - this.camX) * Math.min(1, dt * 9);

      // Midpoint checkpoint beacon (only inside active run with lives remaining)
      if (!this.checkpointLit && Math.abs(this.player.x - this.checkpointX) < 28 && Math.abs(this.player.y - this.checkpointY) < 40) {
        this.checkpointLit = true;
        this.spawnX = this.checkpointX;
        this.spawnY = this.checkpointY;
        sound.sfxSwitch();
        fx.burst(this.checkpointX, this.checkpointY - 24, 18, ['#4ade80', '#fde047'], 120, 120, 2);
        fx.floatText(this.checkpointX, this.checkpointY - 42, 'СЕКТОР B — МАЯК!', '#4ade80', 10);
      }

      let died = false;
      const inv = this.player.invulnT > 0;
      const pBox = playerHitbox(this.player, 3);

      // Molten smelter pit below!
      if (this.player.y > this.lavaY + 10) {
        fx.burst(this.player.x, this.lavaY, 22, ['#fef08a', '#f97316', '#ef4444'], 160, 220, 3);
        died = true;
      }

      // Static spikes
      if (!inv) {
        for (const sp of this.staticSpikes) {
          if (rectsOverlap(pBox, { x: sp.x + 2, y: sp.y + 3, w: sp.w - 4, h: sp.h - 3 }))
            died = true;
        }
      }

      // Timed retractable spikes
      for (const ts of this.timedSpikes) {
        const cyc = ((this.t + ts.phase) % ts.period) / ts.period;
        if (cyc < 0.42)
          ts.extend = 0;
        else if (cyc < 0.5)
          ts.extend = 0.25; // glint warning
        else if (cyc < 0.85)
          ts.extend = 1;
        else
          ts.extend = Math.max(0, 1 - (cyc - 0.85) / 0.15);

        if (!inv && ts.extend > 0.65 && rectsOverlap(pBox, { x: ts.x + 2, y: ts.y + 3, w: ts.w - 4, h: ts.h - 3 })) {
          died = true;
        }
      }

      // Laser gates
      for (const ls of this.lasers) {
        const cyc = (this.t + ls.phase) % ls.period;
        ls.active = cyc < ls.onDur;
        ls.warn = cyc >= ls.period - 0.42;
        if (!inv && ls.active && rectsOverlap(pBox, { x: ls.x - 3, y: ls.y, w: 6, h: ls.h })) {
          died = true;
        }
      }

      // Rail saws
      for (const s of this.saws) {
        const p = 0.5 + 0.5 * Math.sin(this.t * s.speed + s.phase);
        const sx = s.ax + (s.bx - s.ax) * p;
        const sy = s.ay + (s.by - s.ay) * p;
        if (!inv && Math.hypot(this.player.x - sx, this.player.y - 13 - sy) < s.r + 4) {
          died = true;
        }
      }

      // Hydraulic crushers
      for (const cr of this.crushers) {
        const cyc = ((this.t + cr.phase) % cr.period) / cr.period;
        if (cyc < 0.42) {
          cr.y = cr.topY;
          cr.slammed = false;
        }
        else if (cyc < 0.52) {
          const p = (cyc - 0.42) / 0.1;
          cr.y = cr.topY + (cr.botY - cr.topY) * p * p;
        }
        else if (cyc < 0.72) {
          cr.y = cr.botY;
          if (!cr.slammed && Math.abs(cr.x - this.player.x) < 340) {
            cr.slammed = true;
            sound.sfxCrateDrop(true);
            fx.shake(3, 0.12);
            fx.burst(cr.x + cr.w / 2, cr.botY + cr.h, 6, ['#ef4444', '#fde047'], 80, 180, 2);
          }
        }
        else {
          const p = (cyc - 0.72) / 0.28;
          cr.y = cr.botY - (cr.botY - cr.topY) * p;
        }
        if (!inv && rectsOverlap(pBox, { x: cr.x + 2, y: cr.y + 4, w: cr.w - 4, h: cr.h - 4 })) {
          died = true;
        }
      }

      // Security flying drones
      for (const dr of this.drones) {
        const p = 0.5 + 0.5 * Math.sin(this.t * dr.speed + dr.phase);
        dr.x = dr.ax + (dr.bx - dr.ax) * p;
        dr.y = dr.ay + (dr.by - dr.ay) * p;
        if (!inv && Math.hypot(this.player.x - dr.x, this.player.y - 13 - dr.y) < 13) {
          died = true;
        }
      }

      // Armed smugglers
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
        if (gd.shooter && Math.abs(gd.x - this.player.x) < 340) {
          gd.shootT -= dt;
          if (gd.shootT <= 0) {
            gd.shootT = 1.55;
            const dir = this.player.x >= gd.x ? 1 : -1;
            gd.facing = dir;
            this.bolts.push({ x: gd.x + dir * 10, y: gd.y - 16, vx: dir * 215, life: 2.2 });
            sound.sfxLaser();
          }
        }
        if (!inv && rectsOverlap(pBox, { x: gd.x - 7, y: gd.y - 25, w: 14, h: 25 })) {
          died = true;
        }
      }

      // Bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.x += b.vx * dt;
        b.life -= dt;
        if (!inv && rectsOverlap(pBox, { x: b.x - 5, y: b.y - 3, w: 10, h: 6 }))
          died = true;
        if (b.life <= 0)
          this.bolts.splice(i, 1);
      }

      const reachBoss = rectsOverlap(playerHitbox(this.player, 0), this.bossDoor);
      if (reachBoss) {
        sound.sfxDoorOpen();
      }

      const pct = Math.min(100, Math.max(0, Math.round((this.player.x / this.bossDoor.x) * 100)));

      return {
        died,
        reachBoss,
        objective: `СЕКРЕТНЫЙ СКЛАД: доберись до логова БОССА! (${pct}%)`,
        progressPct: pct,
      };
    }

    draw(ctx, equip) {
      const t = this.t;
      const cx = Math.round(this.camX);

      // Dark crimson-obsidian vault backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bg.addColorStop(0, '#0a070b');
      bg.addColorStop(0.55, '#1c0c12');
      bg.addColorStop(1, '#3b110c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Pulsing crimson siren wash
      const siren = 0.04 + 0.04 * Math.sin(t * 4.5);
      ctx.fillStyle = `rgba(220, 38, 38, ${siren})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Parallax giant industrial gears rotating in shadow
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const gx = i * 190 - (cx * 0.25) % 190;
        const gy = i % 2 === 0 ? 150 : 230;
        const gr = i % 2 === 0 ? 48 : 34;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate((i % 2 === 0 ? 1 : -1) * t * 0.45);
        ctx.fillStyle = 'rgba(39, 25, 31, 0.72)';
        ctx.beginPath();
        ctx.arc(0, 0, gr, 0, Math.PI * 2);
        ctx.fill();
        for (let k = 0; k < 8; k++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-5, -gr - 8, 10, 12);
        }
        ctx.fillStyle = '#12080d';
        ctx.beginPath();
        ctx.arc(0, 0, gr * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Background gold contraband stacks silhouette
      ctx.fillStyle = 'rgba(20, 11, 15, 0.75)';
      for (let i = 0; i < 14; i++) {
        const bx = i * 110 - (cx * 0.35) % 110;
        const bh = 70 + (i % 3) * 35;
        ctx.fillRect(bx, LOGICAL_H - bh, 72, bh);
      }

      // Ceiling steel girder
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, LOGICAL_W, 34);
      drawHazardStripe(ctx, 0, 28, LOGICAL_W, 6, '#dc2626', '#09090b', 10);

      // ---- WORLD SPACE ----
      ctx.save();
      ctx.translate(-cx, 0);

      // Solids (dark armored beams & platforms)
      for (const s of this.solids) {
        if (s.x + s.w < cx - 20 || s.x > cx + LOGICAL_W + 20)
          continue;
        ctx.fillStyle = '#1f2430';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        if (s.h <= 16) {
          drawHazardStripe(ctx, s.x, s.y, s.w, 5, '#facc15', '#111827', 5);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1;
          ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
        }
        else {
          drawHazardStripe(ctx, s.x, s.y, s.w, 6, '#dc2626', '#111827', 8);
          ctx.fillStyle = '#2d3343';
          for (let ry = s.y + 16; ry < s.y + s.h; ry += 22) {
            ctx.fillRect(s.x + 4, ry, s.w - 8, 2);
          }
        }
      }

      // Conveyor belts with animated chevrons!
      for (const cv of this.conveyors) {
        ctx.fillStyle = '#27272a';
        ctx.fillRect(cv.x, cv.y, cv.w, cv.h);
        ctx.fillStyle = '#52525b';
        ctx.fillRect(cv.x, cv.y, cv.w, 3);
        ctx.save();
        ctx.beginPath();
        ctx.rect(cv.x + 2, cv.y + 2, cv.w - 4, cv.h - 4);
        ctx.clip();
        const shift = ((t * cv.speed) % 14 + 14) % 14;
        ctx.fillStyle = cv.speed > 0 ? '#facc15' : '#38bdf8';
        for (let ax = cv.x - 14 + shift; ax < cv.x + cv.w + 14; ax += 14) {
          drawPixelText(ctx, cv.speed > 0 ? '»' : '«', ax, cv.y + 7, cv.speed > 0 ? '#facc15' : '#38bdf8', 8, 'center', '');
        }
        ctx.restore();
        ctx.strokeStyle = '#09090b';
        ctx.strokeRect(cv.x, cv.y, cv.w, cv.h);
      }

      // Crumbling crates
      for (const cr of this.crumbles) {
        if (cr.state === 'gone') {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
          ctx.setLineDash([3, 3]);
          ctx.strokeRect(cr.x + 1, cr.y + 1, cr.w - 2, cr.h - 2);
          ctx.setLineDash([]);
        }
        else {
          const jx = cr.state === 'shaking' ? Math.sin(t * 75) * 2.5 : 0;
          drawCrate(ctx, cr.x + jx, cr.y, cr.w, 'crumble', t);
        }
      }

      // Checkpoint beacon
      ctx.fillStyle = '#334155';
      ctx.fillRect(this.checkpointX - 3, this.checkpointY - 34, 6, 34);
      ctx.fillStyle = this.checkpointLit ? '#22c55e' : '#ef4444';
      ctx.fillRect(this.checkpointX - 7, this.checkpointY - 40, 14, 8);
      drawPixelText(ctx, this.checkpointLit ? 'ОК' : 'МАЯК', this.checkpointX, this.checkpointY - 48, this.checkpointLit ? '#4ade80' : '#fca5a5', 6);

      // Static spikes & timed spikes
      for (const sp of this.staticSpikes)
        drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h, 'up', 1);
      for (const ts of this.timedSpikes)
        drawSpikes(ctx, ts.x, ts.y, ts.w, ts.h, ts.dir, ts.extend);

      // Laser gates
      for (const ls of this.lasers) {
        ctx.fillStyle = '#3f3f46';
        ctx.fillRect(ls.x - 6, ls.y - 8, 12, 10);
        ctx.fillStyle = ls.active ? '#ef4444' : ls.warn ? '#facc15' : '#71717a';
        ctx.fillRect(ls.x - 3, ls.y - 2, 6, 4);
        if (ls.active) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          ctx.fillRect(ls.x - 6, ls.y, 12, ls.h);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(ls.x - 2, ls.y, 4, ls.h);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ls.x - 1, ls.y, 2, ls.h);
        }
        else if (ls.warn) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ls.x, ls.y);
          ctx.lineTo(ls.x, ls.y + ls.h);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Rail saws
      for (const s of this.saws) {
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.ax, s.ay);
        ctx.lineTo(s.bx, s.by);
        ctx.stroke();
        const p = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        drawSaw(ctx, s.ax + (s.bx - s.ax) * p, s.ay + (s.by - s.ay) * p, s.r, t);
      }

      // Hydraulic crushers
      for (const cr of this.crushers) {
        ctx.fillStyle = '#52525b';
        ctx.fillRect(cr.x + 10, 32, cr.w - 20, cr.y - 30);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
        drawHazardStripe(ctx, cr.x + 2, cr.y + cr.h - 9, cr.w - 4, 7, '#ef4444', '#09090b', 5);
        ctx.strokeStyle = '#a1a1aa';
        ctx.strokeRect(cr.x + 0.5, cr.y + 0.5, cr.w - 1, cr.h - 1);
      }

      // Security flying drones
      for (const dr of this.drones) {
        const rx = Math.round(dr.x);
        const ry = Math.round(dr.y);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(rx - 10, ry - 6, 20, 12);
        ctx.strokeStyle = '#ef4444';
        ctx.strokeRect(rx - 10, ry - 6, 20, 12);
        // Spinning top rotor
        const rw = Math.floor(Math.sin(t * 40) * 12);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(rx - Math.abs(rw), ry - 10, Math.abs(rw) * 2 + 2, 2);
        // Glowing eye
        ctx.fillStyle = '#ff2a2a';
        ctx.fillRect(rx - 3, ry - 2, 6, 4);
        // Subtle scan cone
        ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
        ctx.beginPath();
        ctx.moveTo(rx, ry + 6);
        ctx.lineTo(rx - 14, ry + 34);
        ctx.lineTo(rx + 14, ry + 34);
        ctx.closePath();
        ctx.fill();
      }

      // Smugglers
      for (const gd of this.guards) {
        drawSmuggler(ctx, gd.x, gd.y, gd.facing, t, gd.shooter ? 'shooter' : 'patrol', true);
      }

      // Bolts
      for (const b of this.bolts) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(Math.round(b.x - 6), Math.round(b.y - 2), 12, 4);
        ctx.fillStyle = '#fef2f2';
        ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 1), 6, 2);
      }

      // Monumental BOSS DOOR!
      drawBlastDoor(ctx, this.bossDoor.x, this.bossDoor.y, this.bossDoor.w, this.bossDoor.h, 1, 'БОСС Ω', t);
      drawPixelText(ctx, '☠ ЛОГОВО БОССА ☠', this.bossDoor.x + this.bossDoor.w / 2, this.bossDoor.y - 30, '#ef4444', 8);

      // Player worker (Helmet + Vest!)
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

      // Molten orange furnace pit along very bottom!
      const lava = ctx.createLinearGradient(0, this.lavaY - 6, 0, LOGICAL_H);
      lava.addColorStop(0, '#fde047');
      lava.addColorStop(0.35, '#f97316');
      lava.addColorStop(1, '#991b1b');
      ctx.fillStyle = lava;
      ctx.beginPath();
      ctx.moveTo(0, LOGICAL_H);
      for (let x = 0; x <= LOGICAL_W + 16; x += 16) {
        const y = this.lavaY + Math.sin((x + cx) * 0.06 + t * 5) * 3;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.closePath();
      ctx.fill();

      // Progress bar at top-bottom edge
      const barW = 180;
      const barX = LOGICAL_W / 2 - barW / 2;
      const pct = Math.min(1, Math.max(0, this.player.x / this.bossDoor.x));
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(barX - 2, LOGICAL_H - 12, barW + 4, 8);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(barX, LOGICAL_H - 10, barW * pct, 4);
    }
  }

  class Level4BossArena {
    maxHp = 10; // Burn 10 rows to beat the boss!
    rowsBurned = 0;
    grid;
    player;

    t = 0;
    bossX = 320;
    bossRailY = 66;
    floorY = 328;
    targetCol = 3;
    bossState = 'track';
    stateT = 0.6;
    holding = 'wood';
    hurtFlash = 0;
    dropCounter = 0;
    wrenches = [];
    wrenchTimer = 6;
    firePillars = [];
    cageY = 128;
    cageOpen = false;
    deathT = 0;
    rageAnnounced = false;
    phase2Announced = false;
    tauntText = 'ЛОВИ ЯЩИК!';
    tauntT = 2.0;

    onStatsRow;
    onStatsPush;

    constructor(onStatsRow, onStatsPush) {
      this.onStatsRow = onStatsRow;
      this.onStatsPush = onStatsPush;
      this.grid = new StackGrid({
        cols: 8,
        maxRows: 6,
        tile: 34,
        originX: 184, // centered 272px wide
        floorY: this.floorY,
        gravity: 630,
        fallMaxSpeed: 265,
        allowRowBurn: true,
        tntAutoFuse: 2.6,
      });
      this.player = createPlayer(320, this.floorY);
      this.reset();
    }

    reset() {
      this.t = 0;
      this.rowsBurned = 0;
      this.bossX = 320;
      this.targetCol = 4;
      this.bossState = 'track';
      this.stateT = 0.6;
      this.holding = 'gold';
      this.hurtFlash = 0;
      this.dropCounter = 0;
      this.wrenches = [];
      this.wrenchTimer = 5.5;
      this.firePillars = [];
      this.cageY = 128;
      this.cageOpen = false;
      this.deathT = 0;
      this.rageAnnounced = false;
      this.phase2Announced = false;
      this.tauntText = 'СМЕНЩИКА НЕ ОТДАМ!';
      this.tauntT = 2.2;

      this.grid.clear();
      // Seed 3 starter crates so player immediately begins row strategy
      this.grid.placeSettled(0, 0, 'gold');
      this.grid.placeSettled(3, 0, 'wood');
      this.grid.placeSettled(7, 0, 'iron');

      this.player = createPlayer(286, this.floorY);
      this.player.invulnT = 0.9;
    }

    get bossHp() {
      return Math.max(0, this.maxHp - this.rowsBurned);
    }

    get phase() {
      if (this.rowsBurned >= 7)
        return 3;
      if (this.rowsBurned >= 4)
        return 2;
      return 1;
    }

    pickCrate() {
      // Helpful dangerous TNT when stack builds high
      if (this.grid.crates.length > 26 && Math.random() < 0.36)
        return 'tnt';
      const r = Math.random();
      if (this.phase === 3) {
        if (r < 0.45)
          return 'wood';
        if (r < 0.78)
          return 'gold';
        if (r < 0.92)
          return 'iron';
        return 'tnt';
      }
      if (r < 0.56)
        return 'wood';
      if (r < 0.84)
        return 'gold';
      return 'iron';
    }

    pickTargetColumn() {
      const pCol = Math.max(0, Math.min(this.grid.cols - 1, Math.floor((this.player.x - this.grid.originX) / this.grid.tile)));
      const pColH = this.grid.getColumnHeight(pCol, true);

      // Boss loves dropping crates right ON THE PLAYER'S HEAD (~68% of the time if column has space!)
      // Player cleverly baits the boss over missing holes in a row!
      if (pColH < 5 && !this.grid.hasFallingInCol(pCol) && Math.random() < 0.68) {
        return pCol;
      }
      return this.grid.pickSmartDropColumn(5, pCol, 2.2);
    }

    update(dt, input, fx) {
      this.t += dt;
      if (this.hurtFlash > 0)
        this.hurtFlash = Math.max(0, this.hurtFlash - dt);
      if (this.tauntT > 0)
        this.tauntT = Math.max(0, this.tauntT - dt);

      // Update rising fiery damage pillars
      for (let i = this.firePillars.length - 1; i >= 0; i--) {
        this.firePillars[i].life -= dt;
        if (this.firePillars[i].life <= 0)
          this.firePillars.splice(i, 1);
      }

      // ---- BOSS DEFEATED LIVE EXPLOSION & RESCUE SEQUENCE ----
      if (this.bossState === 'dying') {
        this.deathT += dt;
        if (this.deathT < 1.8 && Math.random() < 0.32) {
          const ex = this.bossX + (Math.random() - 0.5) * 90;
          const ey = this.bossRailY + (Math.random() - 0.5) * 38;
          fx.burst(ex, ey, 16, ['#fffbeb', '#fde047', '#f97316', '#ef4444'], 190, 200, 3.5);
          fx.shake(7, 0.16);
          sound.sfxExplosion();
          fx.rumble(0.8, 1, 120);
        }
        // Lower shift-mate cage safely!
        this.cageY = Math.min(256, this.cageY + dt * 78);
        if (this.cageY >= 254 && !this.cageOpen) {
          this.cageOpen = true;
          sound.sfxPickup();
          fx.floatText(this.grid.rightX + 92, 232, 'СВОБОДЕН!!', '#4ade80', 12);
        }
        this.grid.update(dt, fx);
        return {
          died: false,
          victory: this.deathT >= 2.8,
          rowsBurned: this.maxHp,
          rowsTarget: this.maxHp,
          bossHp: 0,
          bossMaxHp: this.maxHp,
          rageMode: false,
          objective: 'БОСС УНИЧТОЖЕН! ОСВОБОЖДАЕМ СМЕНЩИКА!',
        };
      }

      // Announce phase escalations
      if (this.phase === 2 && !this.phase2Announced) {
        this.phase2Announced = true;
        fx.floatText(320, 120, 'ФАЗА 2: ДВОЙНОЙ СБРОС!', '#fb923c', 12);
        fx.shake(5, 0.25);
      }
      else if (this.phase === 3 && !this.rageAnnounced) {
        this.rageAnnounced = true;
        fx.floatText(320, 120, 'ФАЗА 3: ЯРОСТЬ БОССА!!', '#ef4444', 13);
        fx.flash('#ef4444', 0.35, 1.4);
        fx.shake(8, 0.35);
      }

      // ---- BOSS AI STATE MACHINE ----
      const spd = this.phase === 3 ? 280 : this.phase === 2 ? 232 : 192;
      const tx = this.grid.colX(this.targetCol) + this.grid.tile / 2;

      if (this.bossState === 'track') {
        const dx = tx - this.bossX;
        if (Math.abs(dx) <= spd * dt) {
          this.bossX = tx;
          this.bossState = 'lock';
          this.stateT = this.phase === 3 ? 0.32 : this.phase === 2 ? 0.42 : 0.52;
          sound.sfxWarningBeep();
        }
        else {
          this.bossX += Math.sign(dx) * spd * dt;
        }
      }
      else if (this.bossState === 'lock') {
        this.stateT -= dt;
        if (this.stateT <= 0) {
          const dropVy = this.phase === 3 ? 115 : this.phase === 2 ? 85 : 65;
          this.grid.spawnFalling(this.targetCol, this.bossRailY + 24, this.holding ?? 'wood', dropVy);
          this.holding = null;
          this.dropCounter++;

          // Phase 2 & 3: every 3rd drop fires a bonus SECOND side crate to fill arena faster & intensify pressure!
          if (this.phase >= 2 && this.dropCounter % 3 === 0) {
            const secondCol = this.grid.pickSmartDropColumn(5);
            if (secondCol !== this.targetCol && !this.grid.hasFallingInCol(secondCol)) {
              this.grid.spawnFalling(secondCol, this.bossRailY + 18, 'wood', dropVy - 15);
              fx.burst(this.grid.colX(secondCol) + 17, this.bossRailY + 18, 6, ['#fde047', '#fb923c'], 70, 120, 2);
            }
          }

          this.bossState = 'cooldown';
          this.stateT = this.phase === 3 ? 0.28 : this.phase === 2 ? 0.4 : 0.52;
        }
      }
      else if (this.bossState === 'cooldown') {
        this.stateT -= dt;
        if (this.stateT <= 0) {
          if (this.grid.crates.length >= 36) {
            this.grid.purgeTopRow(fx);
            fx.floatText(320, 118, 'ПЕРЕГРУЗ: ВЕРХ СГОРЕЛ!', '#f97316', 9);
          }
          // Phase 3 occasional sweeping laser beam!
          if (this.phase === 3 && this.dropCounter % 6 === 0 && this.dropCounter > 0) {
            this.bossState = 'laser_warn';
            this.stateT = 0.72;
            this.holding = null;
            sound.sfxWarningBeep();
          }
          else {
            this.holding = this.pickCrate();
            this.targetCol = this.pickTargetColumn();
            this.bossState = 'track';
          }
        }
      }
      else if (this.bossState === 'laser_warn') {
        this.stateT -= dt;
        // Gently align near player before firing
        this.bossX += (this.player.x - this.bossX) * Math.min(1, dt * 2.2);
        this.bossX = Math.max(this.grid.originX + 18, Math.min(this.grid.rightX - 18, this.bossX));
        if (this.stateT <= 0) {
          this.bossState = 'laser_fire';
          this.stateT = 0.65;
          sound.sfxLaser();
          fx.shake(4, 0.25);
        }
      }
      else if (this.bossState === 'laser_fire') {
        this.stateT -= dt;
        if (this.stateT <= 0) {
          this.holding = this.pickCrate();
          this.targetCol = this.pickTargetColumn();
          this.bossState = 'track';
        }
      }

      // Phase 2 & 3 boss hurls an occasional spinning wrench!
      if (this.phase >= 2) {
        this.wrenchTimer -= dt;
        if (this.wrenchTimer <= 0) {
          this.wrenchTimer = this.phase === 3 ? 3.8 : 5.2;
          const dx = this.player.x - this.bossX;
          const dy = this.player.y - 16 - (this.bossRailY + 12);
          const len = Math.max(1, Math.hypot(dx, dy));
          const wsp = this.phase === 3 ? 175 : 145;
          this.wrenches.push({
            x: this.bossX,
            y: this.bossRailY + 14,
            vx: (dx / len) * wsp,
            vy: (dy / len) * wsp,
            rot: 0,
          });
          sound.sfxWarningBeep();
        }
      }

      let died = false;
      const inv = this.player.invulnT > 0;
      const pBox = playerHitbox(this.player, 3);

      // Laser hit check (crate directly above player shields? Or just sidestep!)
      if (!inv && this.bossState === 'laser_fire') {
        if (Math.abs(this.player.x - this.bossX) < 10) {
          died = true;
        }
      }

      // Update boss thrown wrenches
      for (let i = this.wrenches.length - 1; i >= 0; i--) {
        const w = this.wrenches[i];
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.rot += dt * 13;
        if (!inv && rectsOverlap(pBox, { x: w.x - 6, y: w.y - 6, w: 12, h: 12 })) {
          died = true;
        }
        if (w.y > this.floorY || w.x < this.grid.originX - 10 || w.x > this.grid.rightX + 10) {
          fx.burst(w.x, Math.min(w.y, this.floorY), 4, ['#cbd5e1', '#fde047'], 60, 150, 2);
          this.wrenches.splice(i, 1);
        }
      }

      // Update StackGrid & deal 1 boss HP damage per burned row!
      this.grid.update(dt, fx, {
        onRowBurn: (cnt) => {
          this.rowsBurned = Math.min(this.maxHp, this.rowsBurned + cnt);
          this.onStatsRow(cnt);
          this.hurtFlash = 0.42;
          sound.sfxBossHit();
          fx.shake(9, 0.36);
          fx.rumble(0.9, 1, 320);

          // Launch blazing flame pillar from burned row STRAIGHT into Boss Mega-Crane!
          this.firePillars.push({ x: this.bossX, y: this.floorY, life: 0.48, maxLife: 0.48 });
          fx.burst(this.bossX, this.bossRailY, 26, ['#fffbeb', '#fde047', '#f97316', '#ef4444'], 210, 220, 3);
          const taunts = ['АЙ! ХВАТИТ!', 'МОЙ КРАН!!', 'РАЗДАВЛЮ!', 'ЛОВИ НА ГОЛОВУ!', 'ПРОКЛЯТЬЕ!'];
          this.tauntText = taunts[this.rowsBurned % taunts.length];
          this.tauntT = 1.6;
          fx.floatText(this.bossX, this.bossRailY - 26, cnt > 1 ? `КРИТ -${cnt}!` : `УДАР! -1 HP`, '#fde047', 12);
          fx.floatText(320, 200, `РЯДОВ: ${this.rowsBurned} / ${this.maxHp}`, '#4ade80', 12);

          if (this.rowsBurned >= this.maxHp) {
            this.bossState = 'dying';
            this.deathT = 0;
            this.holding = null;
            this.wrenches = [];
            sound.sfxExplosion();
            fx.flash('#ffffff', 0.85, 1.5);
            fx.floatText(this.bossX, this.bossRailY - 32, 'НЕЕЕЕТ!!', '#ef4444', 15);
          }
        },
        onCratePushed: () => this.onStatsPush(),
        onTntBlast: (cx, cy, rad) => {
          if (!inv && Math.hypot(this.player.x - cx, this.player.y - 13 - cy) < rad * 0.68) {
            died = true;
          }
        },
      });

      // Update player
      const res = updatePlayerBody(this.player, dt, input, {
        maxSpeed: 168,
        jumpVel: -314,
        gravity: 915,
        solids: [
          { x: 0, y: this.floorY, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: this.grid.originX, h: LOGICAL_H },
          { x: this.grid.rightX, y: 0, w: LOGICAL_W - this.grid.rightX, h: LOGICAL_H },
        ],
        grid: this.grid,
        gridCb: { onCratePushed: () => this.onStatsPush() },
        boundsLeft: this.grid.originX,
        boundsRight: this.grid.rightX,
        boundsTop: 84,
      }, fx);

      let crushedCrateId;
      if (res.crushedBy) {
        died = true;
        crushedCrateId = res.crushedBy.id;
      }

      return {
        died,
        crushedCrateId,
        victory: false,
        rowsBurned: this.rowsBurned,
        rowsTarget: this.maxHp,
        bossHp: this.bossHp,
        bossMaxHp: this.maxHp,
        rageMode: this.phase === 3,
        objective: `БОСС: заманивай сбросы и сожги 10 рядов (${this.rowsBurned}/${this.maxHp})!`,
      };
    }

    draw(ctx, equip) {
      const t = this.t;
      const rage = this.phase === 3;

      // Dramatic molten crimson boss chamber
      const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bg.addColorStop(0, '#090407');
      bg.addColorStop(0.5, rage ? '#2e080e' : '#1b0910');
      bg.addColorStop(1, '#3d100a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Flashing red emergency light when boss enraged
      if (rage) {
        ctx.fillStyle = `rgba(239, 68, 68, ${0.08 + 0.08 * Math.sin(t * 10)})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Subtle column shading in arena
      for (let c = 0; c < this.grid.cols; c++) {
        ctx.fillStyle = c % 2 === 0 ? 'rgba(239, 68, 68, 0.04)' : 'rgba(255, 255, 255, 0.015)';
        ctx.fillRect(this.grid.colX(c), this.bossRailY, this.grid.tile, this.floorY - this.bossRailY);
      }

      // Highlight almost-complete rows (7/8 crates!)
      for (let r = 0; r < 4; r++) {
        let cnt = 0;
        for (let c = 0; c < this.grid.cols; c++) {
          if (this.grid.getSettledAt(c, r))
            cnt++;
        }
        if (cnt === this.grid.cols - 1) {
          const ry = this.grid.rowY(r);
          ctx.fillStyle = `rgba(250, 204, 21, ${0.12 + Math.sin(t * 14) * 0.06})`;
          ctx.fillRect(this.grid.originX, ry, this.grid.arenaWidth, this.grid.tile);
        }
      }

      // Side armored fortress walls
      ctx.fillStyle = '#120f14';
      ctx.fillRect(0, 0, this.grid.originX, LOGICAL_H);
      ctx.fillRect(this.grid.rightX, 0, LOGICAL_W - this.grid.rightX, LOGICAL_H);
      drawHazardStripe(ctx, this.grid.originX - 8, 56, 8, this.floorY - 56, '#ef4444', '#09090b', 8);
      drawHazardStripe(ctx, this.grid.rightX, 56, 8, this.floorY - 56, '#ef4444', '#09090b', 8);

      // Left panel: BOSS 10-SEGMENT HP / ROW REACTOR!
      ctx.fillStyle = '#09070b';
      ctx.fillRect(22, 76, 134, 232);
      ctx.strokeStyle = rage ? '#ef4444' : '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.strokeRect(22, 76, 134, 232);
      drawPixelText(ctx, 'БОСС: МЕГА-КРАН', 89, 94, '#f87171', 8);
      drawPixelText(ctx, `РЯДОВ: ${this.rowsBurned}/${this.maxHp}`, 89, 110, '#fde047', 9);
      for (let i = 0; i < this.maxHp; i++) {
        const alive = i < this.bossHp;
        const by = 282 - i * 16;
        ctx.fillStyle = alive ? (i < 3 ? '#ef4444' : i < 6 ? '#f97316' : '#eab308') : '#1f2937';
        ctx.fillRect(42, by, 94, 12);
        ctx.strokeStyle = '#09090b';
        ctx.strokeRect(42, by, 94, 12);
      }
      drawPixelText(ctx, rage ? '★ ЯРОСТЬ ★' : this.phase === 2 ? 'ФАЗА 2' : 'ФАЗА 1', 89, 300, rage ? '#ff4444' : '#cbd5e1', 7);

      // Right panel: SUSPENDED STEEL CAGE WITH KIDNAPPED SHIFT-MATE!
      ctx.fillStyle = '#180c11';
      ctx.fillRect(this.grid.rightX + 20, 62, 144, 252);
      ctx.strokeStyle = '#3f3f46';
      ctx.strokeRect(this.grid.rightX + 20, 62, 144, 252);
      drawPixelText(ctx, 'СМЕНЩИК', this.grid.rightX + 92, 78, '#7dd3fc', 8);
      // Landing pad under cage
      ctx.fillStyle = '#334155';
      ctx.fillRect(this.grid.rightX + 52, 304, 80, 10);
      drawHazardStripe(ctx, this.grid.rightX + 52, 304, 80, 4, '#facc15', '#09090b', 5);
      drawCage(ctx, this.grid.rightX + 92, this.cageY + (this.bossState === 'dying' ? 0 : Math.sin(t * 2.2) * 3), 56, 50, this.cageOpen, t);
      if (this.cageOpen) {
        // Shift-mate freed jumping outside cage!
        drawPartner(ctx, this.grid.rightX + 92, 304, -1, 'cheer', t);
      }

      // Overhead heavy rail beam
      ctx.fillStyle = '#27272a';
      ctx.fillRect(this.grid.originX - 10, this.bossRailY - 12, this.grid.arenaWidth + 20, 12);
      drawHazardStripe(ctx, this.grid.originX, this.bossRailY - 9, this.grid.arenaWidth, 5, '#dc2626', '#09090b', 8);

      // Burning molten grate floor
      ctx.fillStyle = '#27272a';
      ctx.fillRect(0, this.floorY, LOGICAL_W, 32);
      drawHazardStripe(ctx, this.grid.originX, this.floorY, this.grid.arenaWidth, 8, '#f97316', '#09090b', 8);
      // Glowing lava seam beneath floor grate
      ctx.fillStyle = `rgba(249, 115, 22, ${0.4 + Math.sin(t * 7) * 0.2})`;
      ctx.fillRect(this.grid.originX, this.floorY + 12, this.grid.arenaWidth, 4);

      // Boss lock-on crosshair laser telegraph!
      if (this.bossState === 'lock') {
        const colX = this.grid.colX(this.targetCol);
        const h = this.grid.getColumnHeight(this.targetCol, false);
        const landY = this.grid.rowY(h) + this.grid.tile;
        ctx.fillStyle = Math.floor(t * 24) % 2 === 0 ? 'rgba(239, 68, 68, 0.32)' : 'rgba(251, 191, 36, 0.18)';
        ctx.fillRect(colX + 2, this.bossRailY + 52, this.grid.tile - 4, landY - (this.bossRailY + 52));
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(colX + 4, landY - this.grid.tile + 4, this.grid.tile - 8, this.grid.tile - 8);
        drawPixelText(ctx, '▼', colX + this.grid.tile / 2, landY - 12, '#fef08a', 11);
      }

      // Fire damage pillars shooting up into boss on row burn!
      for (const fp of this.firePillars) {
        const a = fp.life / fp.maxLife;
        const pw = 42 * a + 10;
        ctx.fillStyle = `rgba(249, 115, 22, ${a * 0.6})`;
        ctx.fillRect(fp.x - pw / 2, this.bossRailY, pw, fp.y - this.bossRailY);
        ctx.fillStyle = `rgba(254, 240, 138, ${a * 0.85})`;
        ctx.fillRect(fp.x - pw / 4, this.bossRailY, pw / 2, fp.y - this.bossRailY);
      }

      // Crates
      this.grid.draw(ctx, t);

      // Boss Mega-Crane (disappears after huge explosion end)
      if (!(this.bossState === 'dying' && this.deathT > 1.85)) {
        drawBossCrane(ctx, this.bossX, this.bossRailY, this.bossHp, this.maxHp, this.holding, this.grid.tile, t, this.hurtFlash, rage, this.bossState === 'laser_warn' ? 1 - this.stateT / 0.72 : 0, this.bossState === 'laser_fire');
      }

      // Boss taunt bubble
      if (this.tauntT > 0 && this.bossState !== 'dying') {
        const bx = Math.max(210, Math.min(430, this.bossX));
        ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
        ctx.fillRect(bx - 56, 18, 112, 16);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 56, 18, 112, 16);
        drawPixelText(ctx, this.tauntText, bx, 26, '#fef08a', 7, 'center', '');
      }

      // Thrown boss wrenches
      for (const w of this.wrenches) {
        drawWrench(ctx, w.x, w.y, w.rot);
      }

      // Player worker
      drawWorker(ctx, {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        vx: this.player.vx,
        vy: this.player.vy,
        onGround: this.player.onGround,
        pushing: this.player.pushing,
        animTime: this.player.animTime,
        helmet: equip.helmet,
        vest: equip.vest,
        armorGlow: equip.armorCharge > 0,
        invulnBlink: this.player.invulnT > 0,
        squashX: this.player.squashX,
        squashY: this.player.squashY,
        celebrating: this.bossState === 'dying',
      });

      // Bottom hint
      drawPixelText(ctx, 'СОВЕТ: ЗАМАНИВАЙ БОССА НА ПУСТЫЕ ЯЧЕЙКИ И ТОЛКАЙ ЯЩИКИ В РЯД (8 ШТ.)', LOGICAL_W / 2, 348, '#fca5a5', 7);
    }
  }

  Object.assign(SA, { Level4SecretVault, Level4BossArena });
})(window.StackAttack = window.StackAttack || {});
