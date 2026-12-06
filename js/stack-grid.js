/**
 * STACK ATTACK: КОНТРАБАНДА — stack-grid.js
 * Сетка ящиков в духе Stack Attack: падение, толкание, сжигание рядов.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const { drawCrate } = SA; // sprites.js

  class StackGrid {
    cols;
    maxRows;
    tile;
    originX;
    floorY;
    gravity;
    fallMaxSpeed;
    allowRowBurn;
    tntAutoFuse;

    crates = [];
    nextId = 1;
    burnLockTimer = 0;

    constructor(cfg) {
      this.cols = cfg.cols;
      this.maxRows = cfg.maxRows;
      this.tile = cfg.tile;
      this.originX = cfg.originX;
      this.floorY = cfg.floorY;
      this.gravity = cfg.gravity ?? 540;
      this.fallMaxSpeed = cfg.fallMaxSpeed ?? 230;
      this.allowRowBurn = cfg.allowRowBurn ?? true;
      this.tntAutoFuse = cfg.tntAutoFuse ?? 0;
    }

    clear() {
      this.crates = [];
      this.burnLockTimer = 0;
    }

    colX(col) {
      return this.originX + col * this.tile;
    }

    rowY(row) {
      return this.floorY - (row + 1) * this.tile;
    }

    get arenaWidth() {
      return this.cols * this.tile;
    }

    get rightX() {
      return this.originX + this.cols * this.tile;
    }

    placeSettled(col, row, kind = 'wood') {
      if (col < 0 || col >= this.cols || row < 0 || row >= this.maxRows)
        return null;
      if (this.getSettledAt(col, row))
        return null;
      const c = {
        id: this.nextId++,
        kind,
        col,
        row,
        x: this.colX(col),
        y: this.rowY(row),
        vy: 0,
        state: 'settled',
        slideFromCol: col,
        slideToCol: col,
        slideT: 0,
        slideDur: 0.14,
        burnT: 0,
        fromCrane: false,
        fuseT: 0,
      };
      this.crates.push(c);
      return c;
    }

    spawnFalling(col, startY, kind = 'wood', initialVy = 30) {
      const clampedCol = Math.max(0, Math.min(this.cols - 1, col));
      const c = {
        id: this.nextId++,
        kind,
        col: clampedCol,
        row: this.maxRows,
        x: this.colX(clampedCol),
        y: startY,
        vy: initialVy,
        state: 'falling',
        slideFromCol: clampedCol,
        slideToCol: clampedCol,
        slideT: 0,
        slideDur: 0.14,
        burnT: 0,
        fromCrane: true,
        fuseT: kind === 'tnt' && this.tntAutoFuse > 0 ? this.tntAutoFuse : 0,
      };
      this.crates.push(c);
      return c;
    }

    getSettledAt(col, row) {
      return this.crates.find((c) => (c.state === 'settled' || c.state === 'burning') && c.col === col && c.row === row);
    }

    getColumnHeight(col, includeFalling = false) {
      let h = 0;
      for (const c of this.crates) {
        if (c.state === 'settled' || c.state === 'burning') {
          if (c.col === col && c.row + 1 > h)
            h = c.row + 1;
        }
        else if (c.state === 'sliding') {
          if ((c.slideToCol === col || c.slideFromCol === col) && c.row + 1 > h)
            h = c.row + 1;
        }
        else if (includeFalling && c.state === 'falling' && c.col === col) {
          h += 1;
        }
      }
      return h;
    }

    hasFallingInCol(col) {
      return this.crates.some((c) => c.state === 'falling' && c.col === col);
    }

    isColumnCellBlocked(col, row, ignoreId = -1) {
      if (col < 0 || col >= this.cols || row < 0 || row >= this.maxRows)
        return true;
      const cellTop = this.rowY(row);
      const cellBot = cellTop + this.tile;
      for (const c of this.crates) {
        if (c.id === ignoreId)
          continue;
        if (c.state === 'settled' || c.state === 'burning') {
          if (c.col === col && c.row === row)
            return true;
        }
        else if (c.state === 'sliding') {
          if ((c.slideFromCol === col || c.slideToCol === col) && c.row === row)
            return true;
        }
        else if (c.state === 'falling') {
          if (c.col === col && c.y + this.tile > cellTop + 4 && c.y < cellBot - 4)
            return true;
        }
      }
      return false;
    }

    /** Smart column selection favoring lower columns & gaps to prevent frustrating starvation */
    pickSmartDropColumn(maxAllowedHeight, biasCol, biasStrength = 0) {
      const weights = [];
      let total = 0;

      // Inspect row 0 and row 1 occupancy to gently help complete lines
      const row0Holes = new Set();
      const row1Holes = new Set();
      for (let c = 0; c < this.cols; c++) {
        if (!this.getSettledAt(c, 0))
          row0Holes.add(c);
        if (!this.getSettledAt(c, 1))
          row1Holes.add(c);
      }

      for (let c = 0; c < this.cols; c++) {
        const h = this.getColumnHeight(c, true);
        if (h >= maxAllowedHeight || this.hasFallingInCol(c)) {
          weights.push(0);
          continue;
        }
        let w = Math.max(0.5, (maxAllowedHeight - h) * 1.4);
        if (row0Holes.size <= 3 && row0Holes.has(c))
          w += 3.2;
        else if (row1Holes.size <= 3 && row1Holes.has(c) && h === 1)
          w += 2.2;
        if (biasCol !== undefined && Math.abs(c - biasCol) <= 1) {
          w += biasStrength * (c === biasCol ? 1 : 0.45);
        }
        weights.push(w);
        total += w;
      }

      if (total <= 0) {
        // Fallback lowest column
        let best = 0;
        let bestH = 999;
        for (let c = 0; c < this.cols; c++) {
          const h = this.getColumnHeight(c, false);
          if (h < bestH) {
            bestH = h;
            best = c;
          }
        }
        return best;
      }

      let r = Math.random() * total;
      for (let c = 0; c < this.cols; c++) {
        r -= weights[c];
        if (r <= 0)
          return c;
      }
      return this.cols - 1;
    }

    tryPush(crate, dir, cb) {
      if (crate.state !== 'settled')
        return false;
      const targetCol = crate.col + dir;
      if (targetCol < 0 || targetCol >= this.cols)
        return false;
      // Cannot push if another crate sits directly on top
      if (this.isColumnCellBlocked(crate.col, crate.row + 1, crate.id))
        return false;
      // Cannot push if destination cell is occupied
      if (this.isColumnCellBlocked(targetCol, crate.row, crate.id))
        return false;

      crate.state = 'sliding';
      crate.slideFromCol = crate.col;
      crate.slideToCol = targetCol;
      crate.slideT = 0;
      crate.slideDur = crate.kind === 'iron' ? 0.22 : 0.13;
      sound.sfxPushCrate();
      cb?.onCratePushed?.();
      return true;
    }

    getSolidRects() {
      return this.crates
        .filter((c) => c.state !== 'burning')
        .map((c) => ({
        x: c.x,
        y: c.y,
        w: this.tile,
        h: this.tile,
        crate: c,
      }));
    }

    update(dt, fx, cb) {
      // 1) Update burning crates
      let finishedBurn = false;
      const burntRows = new Set();
      for (const c of this.crates) {
        if (c.state === 'burning') {
          c.burnT += dt / 0.34;
          if (Math.random() < 0.45) {
            fx.spawnParticle({
              x: c.x + Math.random() * this.tile,
              y: c.y + Math.random() * this.tile,
              vx: (Math.random() - 0.5) * 90,
              vy: -40 - Math.random() * 110,
              size: 2 + Math.random() * 3,
              color: Math.random() < 0.5 ? '#fde047' : '#f97316',
              alpha: 1,
              life: 0.35 + Math.random() * 0.2,
              gravity: -60,
            });
          }
          if (c.burnT >= 1) {
            finishedBurn = true;
            burntRows.add(c.row);
          }
        }
      }

      if (finishedBurn) {
        this.crates = this.crates.filter((c) => c.state !== 'burning');
        this.dropUnsupportedCrates();
      }

      if (this.burnLockTimer > 0) {
        this.burnLockTimer -= dt;
      }

      // 2) Update sliding crates
      for (const c of this.crates) {
        if (c.state === 'sliding') {
          c.slideT += dt / c.slideDur;
          if (c.slideT >= 1) {
            c.col = c.slideToCol;
            c.x = this.colX(c.col);
            c.y = this.rowY(c.row);
            c.state = 'settled';
            c.fromCrane = false;
            // Drop if pushed over empty void!
            if (c.row > 0 && !this.getSettledAt(c.col, c.row - 1)) {
              c.state = 'falling';
              c.vy = 20;
            }
          }
          else {
            // Ease-out smooth slide
            const ease = 1 - Math.pow(1 - c.slideT, 2);
            c.x = this.colX(c.slideFromCol) + (this.colX(c.slideToCol) - this.colX(c.slideFromCol)) * ease;
          }
        }
      }

      // 3) Update falling crates (sort bottom-up so stacked falling crates land in proper order)
      const falling = this.crates
        .filter((c) => c.state === 'falling')
        .sort((a, b) => b.y - a.y);

      for (const c of falling) {
        c.vy = Math.min(this.fallMaxSpeed, c.vy + this.gravity * dt);
        c.y += c.vy * dt;

        // Determine lowest available resting row
        let restRow = 0;
        for (const other of this.crates) {
          if (other.id === c.id)
            continue;
          if ((other.state === 'settled' || other.state === 'burning') && other.col === c.col) {
            if (other.y >= c.y + this.tile - 14 && other.row + 1 > restRow) {
              restRow = other.row + 1;
            }
          }
          else if (other.state === 'sliding' && (other.slideFromCol === c.col || other.slideToCol === c.col)) {
            if (other.y >= c.y + this.tile - 14 && other.row + 1 > restRow) {
              restRow = other.row + 1;
            }
          }
          else if (other.state === 'falling' && other.col === c.col && other.y > c.y) {
            // Don't pass through another falling crate
            if (c.y + this.tile > other.y) {
              c.y = other.y - this.tile;
              c.vy = Math.min(c.vy, other.vy);
            }
          }
        }

        const restY = this.rowY(restRow);
        if (c.y >= restY) {
          c.y = restY;
          c.row = restRow;
          c.vy = 0;
          c.state = 'settled';
          const wasHeavy = c.kind === 'iron' || c.fromCrane;
          sound.sfxCrateDrop(c.kind === 'iron');
          fx.burst(c.x + this.tile / 2, c.y + this.tile, wasHeavy ? 7 : 4, ['#d6c4a5', '#94a3b8', '#78350f'], 60, 180, 2);
          if (c.kind === 'iron' && c.fromCrane) {
            fx.shake(2.5, 0.12);
          }
          c.fromCrane = false;
          cb?.onCrateLanded?.(c);
        }
      }

      // 4) Update TNT fuses (if auto-fuse enabled for boss cleanup)
      const toExplode = [];
      for (const c of this.crates) {
        if (c.state === 'settled' && c.kind === 'tnt' && c.fuseT > 0) {
          c.fuseT -= dt;
          if (Math.random() < 0.25) {
            fx.spawnParticle({
              x: c.x + this.tile / 2,
              y: c.y,
              vx: (Math.random() - 0.5) * 40,
              vy: -50 - Math.random() * 40,
              size: 2,
              color: '#fef08a',
              alpha: 1,
              life: 0.2,
              gravity: 60,
            });
          }
          if (c.fuseT <= 0) {
            toExplode.push(c);
          }
        }
      }
      for (const bomb of toExplode) {
        const cx = bomb.x + this.tile / 2;
        const cy = bomb.y + this.tile / 2;
        const bCol = bomb.col;
        const bRow = bomb.row;
        // Clear adjacent crates in cross + self
        this.crates = this.crates.filter((other) => {
          if (other.id === bomb.id)
            return false;
          if (other.state === 'settled') {
            const dist = Math.abs(other.col - bCol) + Math.abs(other.row - bRow);
            if (dist <= 1)
              return false;
          }
          return true;
        });
        sound.sfxExplosion();
        fx.shake(6, 0.26);
        fx.rumble(0.6, 0.8, 220);
        fx.burst(cx, cy, 28, ['#fef08a', '#fb923c', '#ef4444', '#27272a'], 180, 220, 4);
        fx.floatText(cx, cy - 12, 'БУМ!', '#facc15', 11);
        cb?.onTntBlast?.(cx, cy, this.tile * 1.45);
        this.dropUnsupportedCrates();
      }

      // 5) Check for complete horizontal rows to burn!
      if (this.allowRowBurn && this.burnLockTimer <= 0) {
        this.checkAndBurnRows(fx, cb);
      }
    }

    dropUnsupportedCrates() {
      // Sort bottom-up
      const settled = this.crates
        .filter((c) => c.state === 'settled')
        .sort((a, b) => a.row - b.row);

      const occupied = new Set();
      for (const c of settled) {
        if (c.row === 0 || occupied.has(`${c.col},${c.row - 1}`)) {
          occupied.add(`${c.col},${c.row}`);
        }
        else {
          c.state = 'falling';
          c.vy = 10;
        }
      }
    }

    checkAndBurnRows(fx, cb) {
      const fullRows = [];
      for (let r = 0; r < this.maxRows; r++) {
        let count = 0;
        for (let col = 0; col < this.cols; col++) {
          const cr = this.crates.find((c) => c.state === 'settled' && c.col === col && c.row === r);
          if (cr)
            count++;
        }
        if (count === this.cols) {
          fullRows.push(r);
        }
      }

      if (fullRows.length > 0) {
        for (const r of fullRows) {
          for (const c of this.crates) {
            if (c.state === 'settled' && c.row === r) {
              c.state = 'burning';
              c.burnT = 0;
            }
          }
          const ry = this.rowY(r) + this.tile / 2;
          fx.burst(this.originX + this.arenaWidth / 2, ry, 26, ['#fffbeb', '#fde047', '#fb923c', '#ef4444'], 210, 90, 3);
        }
        this.burnLockTimer = 0.36;
        sound.sfxRowBurn();
        fx.shake(6.5, 0.3);
        fx.hitstop(0.055);
        fx.flash('#fb923c', 0.28, 1.8);
        fx.rumble(0.7, 0.9, 260);
        cb?.onRowBurn?.(fullRows.length, fullRows);
      }
    }

    /** Shatter a single falling/settled crate in splinters (e.g. Hardhat shield deflect!) */
    shatterCrate(id, fx) {
      const idx = this.crates.findIndex((c) => c.id === id);
      if (idx === -1)
        return;
      const c = this.crates[idx];
      this.crates.splice(idx, 1);
      fx.burst(c.x + this.tile / 2, c.y + this.tile / 2, 18, ['#facc15', '#c48342', '#78350f', '#ffffff'], 180, 260, 3);
      this.dropUnsupportedCrates();
    }

    /** Clear top rows above limit if arena gets critically jammed */
    purgeTopRow(fx) {
      let highest = -1;
      for (const c of this.crates) {
        if (c.state === 'settled' && c.row > highest)
          highest = c.row;
      }
      if (highest < 0)
        return false;
      const removed = this.crates.filter((c) => c.state === 'settled' && c.row === highest);
      this.crates = this.crates.filter((c) => !(c.state === 'settled' && c.row === highest));
      for (const r of removed) {
        fx.burst(r.x + this.tile / 2, r.y + this.tile / 2, 10, ['#fb923c', '#facc15', '#78350f'], 130, 200, 3);
      }
      sound.sfxExplosion();
      return removed.length > 0;
    }

    /** Check if any falling crate crushes the player (bottom-center x, bottom y) */
    checkPlayerCrushed(px, py, pw, ph, onGround) {
      const pLeft = px - pw * 0.34; // forgiving inner head core!
      const pRight = px + pw * 0.34;
      const pTop = py - ph + 3;
      const pBot = py;

      for (const c of this.crates) {
        if (c.state !== 'falling')
          continue;
        if (c.vy < 35)
          continue;
        const cLeft = c.x + 3;
        const cRight = c.x + this.tile - 3;
        const cBot = c.y + this.tile;
        const cTop = c.y;

        const horizOverlap = pRight > cLeft && pLeft < cRight;
        if (!horizOverlap)
          continue;

        // Crushed when crate lands on player's head while standing on floor/crate
        if (cBot >= pTop + 4 && cTop < pBot - 6 && onGround) {
          return c;
        }
        // Or heavy mid-air slam deeply engulfing player
        if (cBot >= pTop + 14 && cTop < pTop + 6) {
          return c;
        }
      }
      return null;
    }

    /** Render falling landing telegraphs behind crates */
    drawTelegraphs(ctx, t) {
      const pulse = 0.2 + 0.16 * Math.sin(t * 14);
      for (const c of this.crates) {
        if (c.state !== 'falling')
          continue;
        const h = this.getColumnHeight(c.col, false);
        const landY = this.rowY(h) + this.tile;
        if (landY <= c.y + this.tile)
          continue;

        ctx.save();
        // Subtle vertical laser guide
        ctx.fillStyle = c.kind === 'tnt' ? `rgba(239,68,68,${pulse * 1.4})` : `rgba(251,191,36,${pulse * 0.6})`;
        ctx.fillRect(c.x + 2, c.y + this.tile, this.tile - 4, landY - (c.y + this.tile));

        // Landing marker bracket
        ctx.fillStyle = c.kind === 'tnt' ? '#ef4444' : '#facc15';
        ctx.fillRect(c.x + 3, landY - 3, this.tile - 6, 3);
        ctx.restore();
      }
    }

    draw(ctx, t) {
      this.drawTelegraphs(ctx, t);
      for (const c of this.crates) {
        let ox = 0;
        if (c.kind === 'tnt' && c.state === 'settled' && c.fuseT > 0 && c.fuseT < 1.2) {
          ox = Math.sin(t * 55) * 1.5;
        }
        drawCrate(ctx, c.x + ox, c.y, this.tile, c.kind, t, c.state === 'burning' ? c.burnT : 0);
        // Show countdown dot on timed TNT
        if (c.kind === 'tnt' && c.state === 'settled' && c.fuseT > 0) {
          ctx.fillStyle = '#fef08a';
          const ratio = Math.max(0, c.fuseT / Math.max(0.1, this.tntAutoFuse));
          ctx.fillRect(c.x + 4, c.y + 3, (this.tile - 8) * ratio, 2);
        }
      }
    }
  }

  Object.assign(SA, { StackGrid });
})(window.StackAttack = window.StackAttack || {});
