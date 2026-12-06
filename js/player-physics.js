/**
 * STACK ATTACK: КОНТРАБАНДА — player-physics.js
 * Физика рабочего: бег, прыжки, лестницы, толкание ящиков.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js

  function createPlayer(x, y) {
    return {
      x,
      y,
      w: 16,
      h: 26,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      wasOnGround: false,
      coyoteT: 0,
      jumpBufT: 0,
      pushing: false,
      pushTargetId: -1,
      pushTimer: 0,
      climbing: false,
      animTime: 0,
      stepTimer: 0,
      invulnT: 0,
      squashX: 1,
      squashY: 1,
      onOil: false,
      conveyorVx: 0,
    };
  }

  function updatePlayerBody(p, dt, input, opts, fx) {
    const maxSpeed = opts.maxSpeed ?? 148;
    const jumpVel = opts.jumpVel ?? -302; // easily clears 1 tile (34px) + crisp platforming
    const gravity = opts.gravity ?? 920;

    p.animTime += dt;
    if (p.invulnT > 0)
      p.invulnT = Math.max(0, p.invulnT - dt);

    // Recover squash & stretch smoothly
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 16);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 16);

    // Check ladders
    const pCenterX = p.x;
    const pMidY = p.y - p.h * 0.5;
    const touchingLadder = opts.ladders?.find((l) => pCenterX >= l.x - 2 &&
      pCenterX <= l.x + l.w + 2 &&
      p.y >= l.y + 1 &&
      p.y - p.h <= l.y + l.h) ?? null;

    const standingAboveLadder = opts.ladders?.find((l) => pCenterX >= l.x - 2 &&
      pCenterX <= l.x + l.w + 2 &&
      Math.abs(p.y - l.y) <= 6) ?? null;

    if (!p.climbing) {
      if (touchingLadder && input.up && pMidY > touchingLadder.y - 2) {
        p.climbing = true;
        p.x = touchingLadder.x + touchingLadder.w / 2;
        p.vx = 0;
        p.vy = 0;
      }
      else if (standingAboveLadder && input.down && p.onGround) {
        p.climbing = true;
        p.x = standingAboveLadder.x + standingAboveLadder.w / 2;
        p.y = standingAboveLadder.y + 6;
        p.vx = 0;
        p.vy = 0;
      }
    }

    if (p.climbing) {
      const activeL = touchingLadder ?? standingAboveLadder;
      if (!activeL) {
        p.climbing = false;
      }
      else {
        const climbSpeed = 105;
        p.vy = input.up ? -climbSpeed : input.down ? climbSpeed : 0;
        p.vx = input.left ? -55 : input.right ? 55 : 0;
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        if (p.y < activeL.y + 1 && input.up) {
          p.y = activeL.y;
          p.climbing = false;
          p.onGround = true;
          p.vy = 0;
        }
        else if (p.y > activeL.y + activeL.h && input.down) {
          p.y = activeL.y + activeL.h;
          p.climbing = false;
        }
        if (input.jumpPressed && !input.up) {
          p.climbing = false;
          p.vy = jumpVel * 0.9;
          sound.sfxJump();
        }
        p.onGround = false;
        p.pushing = false;
        return { crushedBy: null };
      }
    }

    // Oil & conveyor check
    p.onOil = false;
    p.conveyorVx = 0;
    if (p.onGround) {
      if (opts.oilZones) {
        for (const oz of opts.oilZones) {
          if (p.x + p.w / 2 > oz.x && p.x - p.w / 2 < oz.x + oz.w && Math.abs(p.y - oz.y) <= 5) {
            p.onOil = true;
            break;
          }
        }
      }
      if (opts.conveyors) {
        for (const cv of opts.conveyors) {
          if (p.x + p.w / 2 > cv.x && p.x - p.w / 2 < cv.x + cv.w && Math.abs(p.y - cv.y) <= 5) {
            p.conveyorVx = cv.speed;
            break;
          }
        }
      }
    }

    // Horizontal movement
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0)
      p.facing = dir;

    const accel = p.onGround ? (p.onOil ? 290 : 1450) : 980;
    const decel = p.onGround ? (p.onOil ? 110 : 1550) : 420;
    const targetVx = dir * (p.onOil ? maxSpeed * 1.18 : maxSpeed);

    if (dir !== 0) {
      if (p.vx < targetVx)
        p.vx = Math.min(targetVx, p.vx + accel * dt);
      else if (p.vx > targetVx)
        p.vx = Math.max(targetVx, p.vx - accel * dt);
    }
    else {
      if (p.vx > 0)
        p.vx = Math.max(0, p.vx - decel * dt);
      else if (p.vx < 0)
        p.vx = Math.min(0, p.vx + decel * dt);
    }

    // Coyote time & jump buffer
    if (p.onGround)
      p.coyoteT = 0.095;
    else
      p.coyoteT = Math.max(0, p.coyoteT - dt);

    if (input.jumpPressed)
      p.jumpBufT = 0.115;
    else
      p.jumpBufT = Math.max(0, p.jumpBufT - dt);

    if (p.jumpBufT > 0 && p.coyoteT > 0) {
      p.vy = jumpVel;
      p.onGround = false;
      p.coyoteT = 0;
      p.jumpBufT = 0;
      p.squashX = 0.78;
      p.squashY = 1.24;
      sound.sfxJump();
      fx.burst(p.x, p.y, 4, ['#e2e8f0', '#94a3b8'], 45, 80, 2);
    }

    // Variable jump height cut when button released
    if (!input.jump && p.vy < -110) {
      p.vy *= Math.pow(0.45, dt * 15);
    }

    // Gravity
    p.vy = Math.min(480, p.vy + gravity * dt);

    // Gather all solids (static + grid crates)
    const crateRects = opts.grid ? opts.grid.getSolidRects() : [];

    // ---- Move X ----
    const moveX = (p.vx + p.conveyorVx) * dt;
    p.x += moveX;

    if (p.x - p.w / 2 < opts.boundsLeft) {
      p.x = opts.boundsLeft + p.w / 2;
      p.vx = Math.max(0, p.vx);
    }
    if (p.x + p.w / 2 > opts.boundsRight) {
      p.x = opts.boundsRight - p.w / 2;
      p.vx = Math.min(0, p.vx);
    }

    // Static solid X collision
    for (const s of opts.solids) {
      if (p.y > s.y + 1 && p.y - p.h < s.y + s.h - 1) {
        if (p.x + p.w / 2 > s.x && p.x - p.w / 2 < s.x + s.w) {
          if (moveX > 0) {
            p.x = s.x - p.w / 2;
            p.vx = 0;
          }
          else if (moveX < 0) {
            p.x = s.x + s.w + p.w / 2;
            p.vx = 0;
          }
          else {
            // Depenetrate nearest
            const dL = Math.abs(p.x + p.w / 2 - s.x);
            const dR = Math.abs(s.x + s.w - (p.x - p.w / 2));
            p.x = dL < dR ? s.x - p.w / 2 : s.x + s.w + p.w / 2;
          }
        }
      }
    }

    // Crate X collision + automatic Stack Attack push!
    p.pushing = false;
    let hitPushCrate = null;
    const allowPush = opts.allowPush ?? true;

    for (const cr of crateRects) {
      // A falling crate must never shove the worker aside — it lands on his head (checkPlayerCrushed).
      if (cr.crate.state === 'falling')
        continue;
      const overlapY = p.y > cr.y + 3 && p.y - p.h < cr.y + cr.h - 3;
      if (!overlapY)
        continue;
      if (p.x + p.w / 2 > cr.x && p.x - p.w / 2 < cr.x + cr.w) {
        const fromLeft = p.x < cr.x + cr.w / 2;
        if (fromLeft) {
          p.x = cr.x - p.w / 2;
          if (p.vx > 0)
            p.vx = 0;
          if (allowPush && p.onGround && dir === 1 && cr.crate.state === 'settled') {
            if (Math.abs(p.y - (cr.y + cr.h)) <= 8) {
              hitPushCrate = cr.crate;
            }
          }
        }
        else {
          p.x = cr.x + cr.w + p.w / 2;
          if (p.vx < 0)
            p.vx = 0;
          if (allowPush && p.onGround && dir === -1 && cr.crate.state === 'settled') {
            if (Math.abs(p.y - (cr.y + cr.h)) <= 8) {
              hitPushCrate = cr.crate;
            }
          }
        }
      }
    }

    if (hitPushCrate && opts.grid && dir !== 0) {
      p.pushing = true;
      if (p.pushTargetId === hitPushCrate.id) {
        p.pushTimer += dt;
      }
      else {
        p.pushTargetId = hitPushCrate.id;
        p.pushTimer = 0;
      }
      const req = hitPushCrate.kind === 'iron' ? 0.14 : 0.05;
      if (p.pushTimer >= req) {
        const pushed = opts.grid.tryPush(hitPushCrate, dir, opts.gridCb);
        if (pushed) {
          p.pushTimer = 0;
          p.pushTargetId = -1;
          fx.burst(dir === 1 ? hitPushCrate.x : hitPushCrate.x + opts.grid.tile, hitPushCrate.y + opts.grid.tile, 4, ['#d6c4a5', '#f59e0b'], 40, 120, 2);
        }
        else {
          // Slightly shake/strain feedback capped
          p.pushTimer = req * 0.5;
        }
      }
    }
    else {
      p.pushTargetId = -1;
      p.pushTimer = 0;
    }

    // ---- Move Y ----
    p.wasOnGround = p.onGround;
    const prevY = p.y;
    p.y += p.vy * dt;
    p.onGround = false;

    if (opts.boundsTop !== undefined && p.y - p.h < opts.boundsTop) {
      p.y = opts.boundsTop + p.h;
      if (p.vy < 0)
        p.vy = 0;
    }

    // Check static solids Y
    for (const s of opts.solids) {
      if (p.x + p.w / 2 > s.x + 1 && p.x - p.w / 2 < s.x + s.w - 1) {
        if (p.vy >= 0 && prevY <= s.y + 8 && p.y >= s.y) {
          p.y = s.y;
          p.vy = 0;
          p.onGround = true;
        }
        else if (p.vy < 0 && prevY - p.h >= s.y + s.h - 8 && p.y - p.h <= s.y + s.h) {
          p.y = s.y + s.h + p.h;
          p.vy = 0;
        }
      }
    }

    // One-way platforms (drop down if holding down + jump? Or standard stand-on-top)
    if (opts.oneWay && p.vy >= 0) {
      for (const ow of opts.oneWay) {
        if (p.x + p.w / 2 > ow.x + 1 && p.x - p.w / 2 < ow.x + ow.w - 1) {
          if (prevY <= ow.y + 7 && p.y >= ow.y && !(input.down && input.jumpPressed)) {
            p.y = ow.y;
            p.vy = 0;
            p.onGround = true;
          }
        }
      }
    }

    // Crates Y collision (gentle toe-forgiveness for standing on top)
    for (const cr of crateRects) {
      if (p.x + p.w / 2 > cr.x + 1 && p.x - p.w / 2 < cr.x + cr.w - 1) {
        if (p.vy >= 0 && prevY <= cr.y + 10 && p.y >= cr.y) {
          p.y = cr.y;
          p.vy = 0;
          p.onGround = true;
        }
        else if (p.vy < 0 &&
          cr.crate.state === 'settled' &&
          prevY - p.h >= cr.y + cr.h - 8 &&
          p.y - p.h <= cr.y + cr.h) {
          p.y = cr.y + cr.h + p.h;
          p.vy = 0;
        }
      }
    }

    // Landing feedback
    if (p.onGround && !p.wasOnGround) {
      p.squashX = 1.22;
      p.squashY = 0.8;
      sound.sfxLand();
      fx.burst(p.x, p.y, 4, ['#cbd5e1', '#94a3b8'], 35, 110, 2);
    }

    // Footstep ticks
    if (p.onGround && Math.abs(p.vx) > 65 && !p.pushing) {
      p.stepTimer -= dt;
      if (p.stepTimer <= 0) {
        sound.sfxStep();
        p.stepTimer = 0.24;
      }
    }

    // Check falling crate crush
    let crushedBy = null;
    if (opts.grid && p.invulnT <= 0) {
      crushedBy = opts.grid.checkPlayerCrushed(p.x, p.y, p.w, p.h, p.onGround);
    }

    return { crushedBy };
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function playerHitbox(p, pad = 2) {
    return {
      x: p.x - p.w / 2 + pad,
      y: p.y - p.h + pad,
      w: p.w - pad * 2,
      h: p.h - pad * 2,
    };
  }

  Object.assign(SA, { createPlayer, updatePlayerBody, rectsOverlap, playerHitbox });
})(window.StackAttack = window.StackAttack || {});
