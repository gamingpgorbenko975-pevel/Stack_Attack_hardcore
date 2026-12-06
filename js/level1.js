/**
 * STACK ATTACK: КОНТРАБАНДА — level1.js
 * Уровень 1 — склад: кран сбрасывает ящики, нужно добраться до рубильника.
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
    drawCraneTrolley,
    drawHazardStripe,
    drawIndustrialLamp,
    drawKillSwitch,
    drawPixelText,
    drawWorker,
    drawWrench,
  } = SA; // sprites.js
  const { StackGrid } = SA; // stack-grid.js
  const { LOGICAL_H, LOGICAL_W } = SA; // types.js

  class Level1Warehouse {
    player;
    grid;
    craneOff = false;
    doorOpen = 0; // 0..1

    t = 0;
    craneX = 318;
    craneTargetCol = 7;
    craneState = 'moving';
    craneTimer = 0.6;
    holdingKind = 'wood';
    dropCount = 0;
    tools = [];
    toolTimer = 4.5;
    dustMotes = [];

    floorY = 324;
    railY = 44;
    catwalk = { x: 488, y: 162, w: 128, h: 14 };
    leftShelf = { x: 24, y: 230, w: 72, h: 10 };
    switchPos = { x: 558, y: 162 };
    exitDoor = { x: 48, y: 266, w: 54, h: 58 };

    solids;
    onStatsRow;
    onStatsPush;

    constructor(onStatsRow, onStatsPush) {
      this.onStatsRow = onStatsRow;
      this.onStatsPush = onStatsPush;
      this.grid = new StackGrid({
        cols: 10,
        maxRows: 6,
        tile: 34,
        originX: 148,
        floorY: this.floorY,
        gravity: 540,
        fallMaxSpeed: 215,
        allowRowBurn: true,
        tntAutoFuse: 2.8,
      });
      this.solids = [
        { x: 0, y: this.floorY, w: LOGICAL_W, h: 40 }, // floor
        { x: 0, y: 0, w: 24, h: LOGICAL_H }, // left wall
        { x: LOGICAL_W - 24, y: 0, w: 24, h: LOGICAL_H }, // right wall
        this.catwalk,
      ];
      this.player = createPlayer(118, this.floorY);
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: 30 + Math.random() * 580,
          y: 60 + Math.random() * 250,
          s: Math.random() < 0.7 ? 1 : 2,
          sp: 6 + Math.random() * 10,
        });
      }
      this.reset();
    }

    reset() {
      this.t = 0;
      this.craneOff = false;
      this.doorOpen = 0;
      this.craneX = 280;
      this.craneTargetCol = 8;
      this.craneState = 'moving';
      this.craneTimer = 0.5;
      this.holdingKind = 'wood';
      this.dropCount = 0;
      this.tools = [];
      this.toolTimer = 5.5;
      this.grid.clear();

      // Starter Stack Attack crates giving immediate climb/push playability
      this.grid.placeSettled(1, 0, 'wood');
      this.grid.placeSettled(4, 0, 'iron');
      this.grid.placeSettled(6, 0, 'wood');
      this.grid.placeSettled(7, 0, 'wood');
      this.grid.placeSettled(8, 0, 'gold');
      this.grid.placeSettled(9, 0, 'iron');
      this.grid.placeSettled(9, 1, 'wood');
      this.grid.placeSettled(8, 1, 'wood');

      this.player = createPlayer(112, this.floorY);
      this.player.facing = 1;
      this.player.invulnT = 0.6;
    }

    /** Respawn after a death. A disabled crane acts as a checkpoint; otherwise the level restarts. */
    respawn() {
      if (!this.craneOff) {
        this.reset();
        return false;
      }
      // Keep the open exit, but clear anything that could kill the worker again on arrival.
      this.tools = [];
      this.grid.crates = this.grid.crates.filter((c) => c.kind !== 'tnt' && c.state === 'settled');
      this.grid.dropUnsupportedCrates();
      this.player = createPlayer(112, this.floorY);
      this.player.facing = -1;
      this.player.invulnT = 0.9;
      return true;
    }

    pickNextCrateKind() {
      const total = this.grid.crates.length;
      if (total > 34 && Math.random() < 0.45)
        return 'tnt';
      const r = Math.random();
      if (r < 0.62)
        return 'wood';
      if (r < 0.84)
        return 'gold';
      return 'iron';
    }

    pickNextColumn() {
      // Encourage buildable staircase toward the right catwalk (cols 5..9), while keeping action everywhere!
      const needStairs = this.grid.getColumnHeight(9) < 4 || this.grid.getColumnHeight(8) < 3;
      if (needStairs && Math.random() < 0.58) {
        const candidates = [5, 6, 7, 8, 9].filter((c) => this.grid.getColumnHeight(c, true) < 5 && !this.grid.hasFallingInCol(c));
        if (candidates.length > 0) {
          return candidates[Math.floor(Math.random() * candidates.length)];
        }
      }
      const pCol = Math.floor((this.player.x - this.grid.originX) / this.grid.tile);
      const validBias = pCol >= 0 && pCol < this.grid.cols ? pCol : undefined;
      return this.grid.pickSmartDropColumn(5, validBias, 1.3);
    }

    update(dt, input, fx) {
      this.t += dt;

      // Update crane state machine
      if (!this.craneOff) {
        const targetX = this.grid.colX(this.craneTargetCol) + this.grid.tile / 2;
        const craneSpeed = Math.min(245, 145 + this.dropCount * 4.5);

        if (this.craneState === 'moving') {
          const dx = targetX - this.craneX;
          if (Math.abs(dx) <= craneSpeed * dt) {
            this.craneX = targetX;
            this.craneState = 'telegraph';
            this.craneTimer = Math.max(0.42, 0.72 - this.dropCount * 0.012);
            sound.sfxWarningBeep();
          }
          else {
            this.craneX += Math.sign(dx) * craneSpeed * dt;
          }
        }
        else if (this.craneState === 'telegraph') {
          this.craneTimer -= dt;
          if (this.craneTimer <= 0) {
            const kind = this.holdingKind ?? 'wood';
            this.grid.spawnFalling(this.craneTargetCol, this.railY + 24, kind, 45);
            this.holdingKind = null;
            this.dropCount++;
            this.craneState = 'cooldown';
            this.craneTimer = Math.max(0.45, 0.85 - this.dropCount * 0.015);
          }
        }
        else if (this.craneState === 'cooldown') {
          this.craneTimer -= dt;
          if (this.craneTimer <= 0) {
            // Ensure warehouse never overflows past height 5 everywhere
            if (this.grid.crates.length >= 44) {
              this.grid.purgeTopRow(fx);
              fx.floatText(320, 120, 'СБРОС ПЕРЕГРУЗКИ!', '#f97316', 10);
            }
            this.holdingKind = this.pickNextCrateKind();
            this.craneTargetCol = this.pickNextColumn();
            this.craneState = 'moving';
          }
        }

        // Occasional falling loose wrench from vibrating rafters (hardcore spice!)
        this.toolTimer -= dt;
        if (this.toolTimer <= 0) {
          this.toolTimer = Math.max(2.6, 5.2 - this.dropCount * 0.12);
          const wx = Math.max(120, Math.min(540, this.player.x + (Math.random() - 0.5) * 140));
          this.tools.push({ x: wx, y: 58, vy: 60, rot: 0 });
          fx.burst(wx, 54, 4, ['#fde047', '#fb923c'], 40, 100, 2);
        }
      }
      else {
        // Smoothly open exit blast door
        this.doorOpen = Math.min(1, this.doorOpen + dt * 1.15);
        // Occasional sparks from dead crane
        if (Math.random() < 0.12) {
          fx.spawnParticle({
            x: this.craneX + (Math.random() - 0.5) * 24,
            y: this.railY + 8,
            vx: (Math.random() - 0.5) * 70,
            vy: -20 - Math.random() * 40,
            size: 2,
            color: Math.random() < 0.5 ? '#fde047' : '#38bdf8',
            alpha: 1,
            life: 0.35,
            gravity: 240,
          });
        }
      }

      // Update falling wrenches
      let died = false;
      const pBox = playerHitbox(this.player, 3);
      for (let i = this.tools.length - 1; i >= 0; i--) {
        const tl = this.tools[i];
        tl.vy = Math.min(260, tl.vy + 420 * dt);
        tl.y += tl.vy * dt;
        tl.rot += dt * 10;
        if (this.player.invulnT <= 0 &&
          rectsOverlap(pBox, { x: tl.x - 6, y: tl.y - 6, w: 12, h: 12 })) {
          died = true;
        }
        if (tl.y > this.floorY) {
          fx.burst(tl.x, this.floorY, 5, ['#94a3b8', '#fde047'], 70, 200, 2);
          this.tools.splice(i, 1);
        }
      }

      // Update crate grid
      let blastKilled = false;
      this.grid.update(dt, fx, {
        onRowBurn: (cnt) => {
          this.onStatsRow(cnt);
          fx.floatText(318, 260, cnt > 1 ? `РЯДЫ x${cnt}!` : 'РЯД СОЖЖЁН!', '#fde047', 12);
        },
        onCratePushed: () => this.onStatsPush(),
        onTntBlast: (cx, cy, rad) => {
          const dist = Math.hypot(this.player.x - cx, this.player.y - 13 - cy);
          if (dist < rad * 0.72 && this.player.invulnT <= 0) {
            blastKilled = true;
          }
        },
      });
      if (blastKilled)
        died = true;

      // Update player body
      const res = updatePlayerBody(this.player, dt, input, {
        maxSpeed: 152,
        jumpVel: -308,
        gravity: 900,
        solids: this.solids,
        oneWay: [this.leftShelf],
        grid: this.grid,
        gridCb: { onCratePushed: () => this.onStatsPush() },
        boundsLeft: 24,
        boundsRight: LOGICAL_W - 24,
        boundsTop: 56,
      }, fx);

      if (res.crushedBy) {
        died = true;
      }

      // Check Crane Kill-Switch interaction
      let canInteract = false;
      let interactLabel = '';
      const nearSwitch = !this.craneOff &&
        Math.abs(this.player.x - this.switchPos.x) < 28 &&
        Math.abs(this.player.y - this.switchPos.y) < 26;

      if (nearSwitch) {
        canInteract = true;
        interactLabel = 'ОТКЛЮЧИТЬ КРАН';
        // Trigger on action press OR walking right into the lever handle!
        if (input.actionPressed || Math.abs(this.player.x - this.switchPos.x) < 13) {
          this.craneOff = true;
          this.craneState = 'dead';
          this.holdingKind = null;
          this.tools = [];
          sound.sfxSwitch();
          sound.sfxDoorOpen();
          fx.shake(7, 0.35);
          fx.flash('#4ade80', 0.25, 1.8);
          fx.rumble(0.8, 0.9, 320);
          fx.burst(this.craneX, this.railY + 12, 32, ['#fde047', '#fb923c', '#38bdf8', '#ffffff'], 200, 260, 3);
          fx.burst(this.switchPos.x, this.switchPos.y - 20, 14, ['#4ade80', '#fef08a'], 110, 180, 2);
          fx.floatText(this.switchPos.x - 16, this.switchPos.y - 44, 'КРАН ОТКЛЮЧЁН!', '#4ade80', 11);
          fx.floatText(84, 240, 'ДВЕРЬ ОТКРЫТА!', '#4ade80', 10);
        }
      }

      // Check Exit Blast Door completion
      let completed = false;
      const atDoor = this.doorOpen > 0.7 &&
        rectsOverlap(playerHitbox(this.player, 0), {
          x: this.exitDoor.x + 8,
          y: this.exitDoor.y + 10,
          w: this.exitDoor.w - 16,
          h: this.exitDoor.h - 10,
        });

      if (atDoor) {
        completed = true;
        sound.sfxPickup();
      }

      // Floating dust motes
      for (const m of this.dustMotes) {
        m.y -= m.sp * dt * 0.35;
        m.x += Math.sin(this.t * 1.2 + m.y * 0.05) * 6 * dt;
        if (m.y < 55)
          m.y = this.floorY - 8;
      }

      return {
        died,
        completed,
        canInteract,
        interactLabel,
        objective: this.craneOff
          ? 'Спустись и выйди через открытую дверь!'
          : 'Прыгай и толкай ящики → отключи кран справа вверху!',
      };
    }

    draw(ctx, equip) {
      const t = this.t;

      // Warm dusty industrial warehouse background
      const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bg.addColorStop(0, '#131217');
      bg.addColorStop(0.55, '#1d1917');
      bg.addColorStop(1, '#121011');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Concrete wall panels & steel pillars
      for (let px = 24; px < LOGICAL_W - 24; px += 74) {
        ctx.fillStyle = '#24201e';
        ctx.fillRect(px + 6, 48, 62, this.floorY - 48);
        ctx.fillStyle = '#191616';
        ctx.fillRect(px + 6, 178, 62, 4);
        // Rivet line
        ctx.fillStyle = '#332d2a';
        ctx.fillRect(px, 48, 6, this.floorY - 48);
      }

      // High frosted warehouse windows showing night rain outside
      for (const wx of [180, 318, 456]) {
        ctx.fillStyle = '#0d1522';
        ctx.fillRect(wx - 28, 76, 56, 36);
        ctx.strokeStyle = '#3f3833';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx - 28, 76, 56, 36);
        ctx.fillStyle = '#3f3833';
        ctx.fillRect(wx - 1, 76, 2, 36);
        ctx.fillRect(wx - 28, 93, 56, 2);
        // Faint moon diagonal
        ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.fillRect(wx - 24, 80, 18, 28);
      }

      // Stenciled sector markings on wall
      drawPixelText(ctx, 'СКЛАД №04', 318, 146, 'rgba(245, 158, 11, 0.2)', 18, 'center', '');
      drawPixelText(ctx, 'STACK ATTACK ZONE', 318, 168, 'rgba(245, 158, 11, 0.14)', 9, 'center', '');

      // Background guide arrow pointing up-right toward crane kill-switch!
      if (!this.craneOff) {
        const blink = 0.35 + 0.25 * Math.sin(t * 5);
        ctx.fillStyle = `rgba(251, 191, 36, ${blink})`;
        drawPixelText(ctx, 'ПУЛЬТ КРАНА ↗', 432, 132, `rgba(251,191,36,${blink + 0.25})`, 8);
      }
      else {
        const blink = 0.5 + 0.4 * Math.sin(t * 8);
        drawPixelText(ctx, '↙ ВЫХОД ОТКРЫТ!', 126, 212, `rgba(74,222,128,${blink})`, 9);
      }

      // Subtle column grid guide lines inside crate zone
      ctx.strokeStyle = 'rgba(255, 220, 160, 0.045)';
      ctx.lineWidth = 1;
      for (let c = 0; c <= this.grid.cols; c++) {
        const gx = this.grid.colX(c);
        ctx.beginPath();
        ctx.moveTo(gx, 60);
        ctx.lineTo(gx, this.floorY);
        ctx.stroke();
      }

      // Overhead volumetric tungsten lights
      const lampCol = this.craneOff ? '#86efac' : '#ffd178';
      drawIndustrialLamp(ctx, 110, 48, lampCol, 220, Math.sin(t * 1.1) * 0.03, 0.11);
      drawIndustrialLamp(ctx, 318, 48, '#ffd178', 250, Math.sin(t * 0.9 + 1) * 0.02, 0.11);
      drawIndustrialLamp(ctx, 540, 48, this.craneOff ? '#86efac' : '#fca5a5', 140, 0, 0.13);

      // Side steel walls
      ctx.fillStyle = '#272a33';
      ctx.fillRect(0, 0, 24, LOGICAL_H);
      ctx.fillRect(LOGICAL_W - 24, 0, 24, LOGICAL_H);
      ctx.fillStyle = '#3f4554';
      ctx.fillRect(21, 0, 3, LOGICAL_H);
      ctx.fillRect(LOGICAL_W - 24, 0, 3, LOGICAL_H);

      // Overhead crane I-beam rail
      ctx.fillStyle = '#1f2430';
      ctx.fillRect(24, this.railY - 12, LOGICAL_W - 48, 14);
      ctx.fillStyle = '#475569';
      ctx.fillRect(24, this.railY - 12, LOGICAL_W - 48, 3);
      ctx.fillRect(24, this.railY - 1, LOGICAL_W - 48, 3);
      drawHazardStripe(ctx, 148, this.railY - 9, this.grid.arenaWidth, 5, '#d97706', '#181a20', 8);

      // Crane drop zone floor boundary markers
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, this.floorY, LOGICAL_W, 36);
      drawHazardStripe(ctx, this.grid.originX, this.floorY, this.grid.arenaWidth, 8, '#e09f1f', '#14161c', 10);
      ctx.fillStyle = '#475569';
      ctx.fillRect(24, this.floorY, this.grid.originX - 24, 6);
      ctx.fillRect(this.grid.rightX, this.floorY, LOGICAL_W - 24 - this.grid.rightX, 6);

      // Left helper shelf (visual + vantage)
      ctx.fillStyle = '#334155';
      ctx.fillRect(this.leftShelf.x, this.leftShelf.y, this.leftShelf.w, this.leftShelf.h);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(this.leftShelf.x, this.leftShelf.y, this.leftShelf.w, 2);
      // Partner's forgotten toolbox on shelf
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(36, this.leftShelf.y - 10, 18, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(42, this.leftShelf.y - 13, 6, 3);

      // Right High Catwalk + support brackets
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(this.catwalk.x, this.catwalk.y, this.catwalk.w, this.catwalk.h);
      drawHazardStripe(ctx, this.catwalk.x, this.catwalk.y, this.catwalk.w, 5, '#f59e0b', '#111827', 7);
      // Diagonal steel struts under catwalk
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(this.catwalk.x + 12, this.catwalk.y + 14);
      ctx.lineTo(LOGICAL_W - 24, this.catwalk.y + 72);
      ctx.moveTo(this.catwalk.x + 10, this.catwalk.y + 14);
      ctx.lineTo(this.catwalk.x + 10, this.floorY);
      ctx.stroke();
      // Guard rail behind switch
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.catwalk.x + 2, this.catwalk.y);
      ctx.lineTo(this.catwalk.x + 2, this.catwalk.y - 18);
      ctx.lineTo(LOGICAL_W - 24, this.catwalk.y - 18);
      ctx.stroke();

      // Abandoned blue hardhat of kidnapped partner near start for storytelling!
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(118, this.floorY - 3, 12, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(120, this.floorY - 7, 8, 4);

      // Exit Blast Door
      drawBlastDoor(ctx, this.exitDoor.x, this.exitDoor.y, this.exitDoor.w, this.exitDoor.h, this.doorOpen, this.craneOff ? 'В ПОРТ' : 'ЗАПЕРТО', t);

      // Crane Kill-Switch console
      drawKillSwitch(ctx, this.switchPos.x, this.switchPos.y, this.craneOff, t);
      if (!this.craneOff) {
        const dist = Math.hypot(this.player.x - this.switchPos.x, this.player.y - this.switchPos.y);
        if (dist < 42) {
          drawPixelText(ctx, '[E] ВЫКЛ', this.switchPos.x, this.switchPos.y - 44, '#fef08a', 8);
        }
      }

      // Power cable linking Kill-Switch to overhead crane
      ctx.strokeStyle = this.craneOff ? '#22c55e' : '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.switchPos.x + 14, this.switchPos.y - 18);
      ctx.lineTo(LOGICAL_W - 28, this.switchPos.y - 18);
      ctx.lineTo(LOGICAL_W - 28, this.railY - 4);
      ctx.stroke();

      // Telegraph beam when crane is poised to drop!
      if (!this.craneOff && this.craneState === 'telegraph') {
        const colX = this.grid.colX(this.craneTargetCol);
        const landH = this.grid.getColumnHeight(this.craneTargetCol, false);
        const landY = this.grid.rowY(landH) + this.grid.tile;
        const blink = Math.floor(t * 20) % 2 === 0;
        ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.22)' : 'rgba(251, 191, 36, 0.12)';
        ctx.fillRect(colX + 3, this.railY + 56, this.grid.tile - 6, landY - (this.railY + 56));
        drawPixelText(ctx, '▼', colX + this.grid.tile / 2, landY - 9, '#ef4444', 9);
      }

      // Draw Stack Attack crates
      this.grid.draw(ctx, t);

      // Draw overhead crane trolley
      drawCraneTrolley(ctx, this.craneX, this.railY, this.holdingKind, this.grid.tile, !this.craneOff, t, this.craneState === 'telegraph');

      // Draw falling loose wrenches (with tiny top warning)
      for (const tl of this.tools) {
        drawWrench(ctx, tl.x, tl.y, tl.rot);
      }

      // Draw player worker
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
      });

      // Ambient floating warehouse dust
      ctx.fillStyle = 'rgba(255, 232, 180, 0.25)';
      for (const m of this.dustMotes) {
        ctx.fillRect(Math.round(m.x), Math.round(m.y), m.s, m.s);
      }

      // Diegetic subtle hint strip at bottom margin
      drawPixelText(ctx, this.craneOff
        ? 'КРАН ОСТАНОВЛЕН! СПУСКАЙСЯ К ДВЕРИ СЛЕВА ◄'
        : 'УПИРАЙСЯ В ЯЩИК ЧТОБЫ ТОЛКАТЬ • ЗАБЕРИСЬ НА ПУЛЬТ СПРАВА ▲', LOGICAL_W / 2, 346, this.craneOff ? '#86efac' : '#cbd5e1', 8);
    }
  }

  Object.assign(SA, { Level1Warehouse });
})(window.StackAttack = window.StackAttack || {});
