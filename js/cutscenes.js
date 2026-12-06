/**
 * STACK ATTACK: КОНТРАБАНДА — cutscenes.js
 * Заставка Retro Nastya studio, вступительная катсцена, подъём на кране и финал.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const {
    drawCrate,
    drawHazardStripe,
    drawIndustrialLamp,
    drawLightCone,
    drawPartner,
    drawPixelText,
    drawSmuggler,
    drawWorker,
  } = SA; // sprites.js
  const { LOGICAL_H, LOGICAL_W } = SA; // types.js

  function createSplashState() {
    return { t: 0, sparked: false, done: false };
  }

  function updateSplash(s, dt, fx, skip) {
    s.t += dt;
    if (!s.sparked && s.t >= 0.72) {
      s.sparked = true;
      fx.shake(4.5, 0.22);
      fx.burst(LOGICAL_W / 2, 168, 36, ['#fde047', '#fb923c', '#f472b6', '#ffffff'], 200, 260, 2.5);
      sound.sfxCrateDrop(true);
    }
    if (s.t >= 0.75 && s.t < 2.2 && Math.random() < 0.22) {
      fx.spawnParticle({
        x: 160 + Math.random() * 320,
        y: 145 + Math.random() * 45,
        vx: (Math.random() - 0.5) * 40,
        vy: 20 + Math.random() * 40,
        size: 2,
        color: Math.random() < 0.5 ? '#fbbf24' : '#f472b6',
        alpha: 0.9,
        life: 0.5,
        gravity: 120,
      });
    }
    if (s.t >= 3.8 || (skip && s.t > 0.45)) {
      s.done = true;
    }
  }

  function drawSplash(ctx, s) {
    const t = s.t;
    // Deep retro CRT void
    const bg = ctx.createRadialGradient(LOGICAL_W / 2, LOGICAL_H / 2, 20, LOGICAL_W / 2, LOGICAL_H / 2, 380);
    bg.addColorStop(0, '#1e1326');
    bg.addColorStop(0.55, '#0d0c14');
    bg.addColorStop(1, '#040407');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle retro perspective synth grid at bottom
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.14)';
    ctx.lineWidth = 1;
    for (let gy = 235; gy < LOGICAL_H; gy += 14) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(LOGICAL_W, gy);
      ctx.stroke();
    }
    for (let gx = -240; gx <= LOGICAL_W + 240; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(LOGICAL_W / 2 + (gx - LOGICAL_W / 2) * 0.18, 235);
      ctx.lineTo(gx, LOGICAL_H);
      ctx.stroke();
    }
    ctx.restore();

    // Falling industrial logo banner lowered by dual crane chains
    const dropProg = Math.min(1, t / 0.72);
    const eased = dropProg < 1 ? dropProg * dropProg * dropProg : 1;
    const bounce = t >= 0.72 ? Math.sin((t - 0.72) * 18) * Math.exp(-(t - 0.72) * 6) * 8 : 0;
    const boxY = -90 + eased * 212 + bounce;

    // Chains
    ctx.fillStyle = '#475569';
    ctx.fillRect(156, 0, 4, boxY + 6);
    ctx.fillRect(LOGICAL_W - 160, 0, 4, boxY + 6);
    for (let cy = 4; cy < boxY; cy += 10) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(154, cy, 8, 3);
      ctx.fillRect(LOGICAL_W - 162, cy, 8, 3);
    }

    // Emblem frame
    const bx = 132;
    const bw = LOGICAL_W - 264;
    const bh = 96;
    ctx.save();
    ctx.fillStyle = '#120f1c';
    ctx.fillRect(bx, boxY, bw, bh);
    drawHazardStripe(ctx, bx, boxY, bw, 7, '#f59e0b', '#14111b', 8);
    drawHazardStripe(ctx, bx, boxY + bh - 7, bw, 7, '#f59e0b', '#14111b', 8);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, boxY + 1, bw - 2, bh - 2);

    // Retro sheen sweep across plaque
    if (t > 1.0 && t < 2.2) {
      const sx = bx + ((t - 1.0) / 1.0) * (bw + 80) - 40;
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 2, boxY + 8, bw - 4, bh - 16);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(sx, boxY);
      ctx.lineTo(sx + 28, boxY);
      ctx.lineTo(sx - 12, boxY + bh);
      ctx.lineTo(sx - 40, boxY + bh);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Pixel crown / crate emblem icon
    drawCrate(ctx, LOGICAL_W / 2 - 12, boxY + 13, 22, 'gold', t);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(LOGICAL_W / 2 - 6, boxY + 18, 10, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(LOGICAL_W / 2 - 4, boxY + 23, 6, 3);

    // Studio Name: "Retro Nastya studio"
    ctx.save();
    ctx.font = '400 18px "Arcade Pixel", "Arcade Display", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Neon magenta/amber drop shadow
    ctx.fillStyle = '#be185d';
    ctx.fillText('Retro Nastya', LOGICAL_W / 2 + 2, boxY + 55);
    const grad = ctx.createLinearGradient(0, boxY + 42, 0, boxY + 64);
    grad.addColorStop(0, '#fffbeb');
    grad.addColorStop(0.5, '#fbbf24');
    grad.addColorStop(1, '#f472b6');
    ctx.fillStyle = grad;
    ctx.fillText('Retro Nastya', LOGICAL_W / 2, boxY + 53);
    ctx.restore();

    drawPixelText(ctx, '★  S T U D I O  ★', LOGICAL_W / 2, boxY + 76, '#38bdf8', 10);
    ctx.restore();

    if (t > 1.35) {
      const a = Math.min(1, (t - 1.35) * 2);
      ctx.globalAlpha = a;
      drawPixelText(ctx, 'ПРЕДСТАВЛЯЕТ ХАРДКОР-БОЕВИК', LOGICAL_W / 2, 260, '#cbd5e1', 10);
      drawPixelText(ctx, '1999 • HARDCORE ARCADE EDITION', LOGICAL_W / 2, 280, '#64748b', 8);
      ctx.globalAlpha = 1;
    }

    // Fade out at very end
    if (t > 3.25) {
      const fa = Math.min(1, (t - 3.25) / 0.55);
      ctx.fillStyle = `rgba(5, 6, 9, ${fa})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
  }

  function drawTitleScene(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    sky.addColorStop(0, '#090b12');
    sky.addColorStop(0.45, '#191322');
    sky.addColorStop(0.76, '#3b181e');
    sky.addColorStop(1, '#120d10');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (Math.sin(t * 2.1) > 0.985) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    // Sweeping lighthouse beam
    ctx.save();
    ctx.translate(290, 238);
    ctx.rotate(Math.sin(t * 0.6) * 0.45 - 0.1);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.06)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(380, -32);
    ctx.lineTo(380, 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Port crane & cargo ship silhouettes
    ctx.fillStyle = '#0e0c14';
    ctx.fillRect(72, 95, 8, 175);
    ctx.fillRect(30, 102, 130, 6);
    ctx.fillRect(510, 74, 10, 196);
    ctx.fillRect(435, 82, 155, 7);

    ctx.beginPath();
    ctx.moveTo(400, 248);
    ctx.lineTo(632, 248);
    ctx.lineTo(612, 274);
    ctx.lineTo(418, 274);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(542, 206, 48, 42);
    ctx.fillStyle = '#ef4444';
    for (let wx = 550; wx < 584; wx += 9) {
      ctx.fillRect(wx, 215, 4, 4);
      ctx.fillRect(wx, 225, 4, 4);
    }

    // Sea shimmer
    ctx.fillStyle = '#0c1624';
    ctx.fillRect(0, 266, LOGICAL_W, 40);
    for (let i = 0; i < 20; i++) {
      const rx = ((i * 53 + t * 24) % (LOGICAL_W + 40)) - 20;
      const ry = 272 + (i % 4) * 6;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(251, 146, 60, 0.25)' : 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(rx, ry, 20 + (i % 3) * 8, 2);
    }

    // Pier floor
    ctx.fillStyle = '#181a21';
    ctx.fillRect(0, 294, LOGICAL_W, 66);
    drawHazardStripe(ctx, 0, 294, LOGICAL_W, 8, '#e09f1f', '#14151a', 10);

    // Crate stacks
    drawCrate(ctx, 18, 262, 32, 'wood', t);
    drawCrate(ctx, 50, 262, 32, 'iron', t);
    drawCrate(ctx, 82, 262, 32, 'wood', t);
    drawCrate(ctx, 32, 230, 32, 'gold', t);
    drawCrate(ctx, 64, 230, 32, 'wood', t);
    drawCrate(ctx, 44, 198, 32, 'wood', t);

    drawCrate(ctx, 518, 262, 32, 'iron', t);
    drawCrate(ctx, 550, 262, 32, 'wood', t);
    drawCrate(ctx, 582, 262, 32, 'gold', t);
    drawCrate(ctx, 542, 230, 32, 'tnt', t);
    drawCrate(ctx, 574, 230, 32, 'wood', t);

    const craneX = 320 + Math.sin(t * 0.5) * 165;
    ctx.fillStyle = '#272b36';
    ctx.fillRect(0, 12, LOGICAL_W, 5);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(craneX - 16, 16, 32, 9);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(craneX - 1, 25, 2, 22);
    drawCrate(ctx, craneX - 11, 45, 22, 'wood', t);

    drawIndustrialLamp(ctx, 162, 16, '#ffd178', 260, Math.sin(t * 1.4) * 0.05, 0.15);

    drawWorker(ctx, {
      x: 158,
      y: 294,
      facing: 1,
      vx: 0,
      vy: 0,
      onGround: true,
      pushing: false,
      animTime: t,
      helmet: true,
      vest: true,
    });

    // Smuggler far right guarding crate
    drawSmuggler(ctx, 488, 294, -1, t, 'patrol', false);

    // Slanted rain
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 44; i++) {
      const rx = ((i * 71 - t * 140) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ry = ((i * 43 + t * 340) % LOGICAL_H + LOGICAL_H) % LOGICAL_H;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 11);
    }
    ctx.stroke();
  }

  function createIntroCutscene() {
    return { t: 0, whacked: false, doorSlammed: false, lightOn: false, done: false };
  }

  function updateIntroCutscene(s, dt, fx, skip) {
    s.t += dt;

    // Head whack at 4.55s!
    if (!s.whacked && s.t >= 4.55) {
      s.whacked = true;
      sound.playTrack('none');
      sound.sfxHeadWhack();
      fx.shake(12, 0.45);
      fx.flash('#ffffff', 0.95, 4.5);
      fx.rumble(1, 1, 380);
      fx.burst(344, 240, 24, ['#ffffff', '#fef08a', '#ef4444', '#fb923c'], 220, 180, 3);
    }

    // Heavy iron door slam in darkness at 6.1s
    if (!s.doorSlammed && s.t >= 6.1) {
      s.doorSlammed = true;
      sound.sfxDoorOpen();
      fx.shake(4, 0.2);
    }

    // Light flickers back on at 7.1s
    if (!s.lightOn && s.t >= 7.1) {
      s.lightOn = true;
      sound.sfxSwitch();
    }

    if (s.t >= 11.4 || (skip && s.t > 0.5)) {
      s.done = true;
    }
  }

  function drawIntroCutscene(ctx, s) {
    const t = s.t;

    // Pitch darkness phase (4.72s .. 7.1s)
    if (t >= 4.72 && t < 7.1) {
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle wobble impact text right after hit
      if (t < 5.35) {
        drawPixelText(ctx, 'ХРЯСЬ!!', 345, 165, '#ef4444', 22);
      }
      else if (t < 6.15) {
        drawPixelText(ctx, '...', LOGICAL_W / 2, 175, '#64748b', 16);
      }
      else {
        drawPixelText(ctx, '* глухой удар металлической двери *', LOGICAL_W / 2, 178, '#94a3b8', 10);
      }

      drawPixelText(ctx, '[ПРОПУСТИТЬ: ПРОБЕЛ / A / ТАП]', LOGICAL_W - 14, LOGICAL_H - 14, '#334155', 7, 'right', '');
      return;
    }

    // Dark night-shift warehouse background
    ctx.fillStyle = '#121319';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Wall panels & stencil
    ctx.fillStyle = '#191b24';
    for (let wx = 20; wx < LOGICAL_W; wx += 96) {
      ctx.fillRect(wx, 40, 82, 232);
    }
    drawPixelText(ctx, 'СКЛАД • СЕКТОР 04 • НОЧНАЯ СМЕНА', 320, 74, 'rgba(245, 158, 11, 0.25)', 10);

    // Back crate stacks
    drawCrate(ctx, 40, 238, 36, 'wood', t);
    drawCrate(ctx, 76, 238, 36, 'iron', t);
    drawCrate(ctx, 56, 202, 36, 'wood', t);
    drawCrate(ctx, 515, 238, 36, 'iron', t);
    drawCrate(ctx, 551, 238, 36, 'wood', t);
    drawCrate(ctx, 535, 202, 36, 'wood', t);

    // Floor
    ctx.fillStyle = '#1f232e';
    ctx.fillRect(0, 274, LOGICAL_W, 86);
    drawHazardStripe(ctx, 0, 274, LOGICAL_W, 8, '#d97706', '#111318', 10);

    // Flickering tungsten lamp right over mystery box
    const flicker = t >= 7.1 && t < 7.65 ? (Math.floor(t * 28) % 2 === 0 ? 0.03 : 0.2) : 0.17;
    drawIndustrialLamp(ctx, 360, 12, '#ffcf70', 265, Math.sin(t * 1.6) * 0.04, flicker);

    // The mysterious contraband crate!
    const boxX = 365;
    const boxY = 238;
    drawCrate(ctx, boxX, boxY, 36, 'mystery', t);

    // Open lid once partner opens it (after 1.5s)
    if (t >= 1.5 && t < 4.72) {
      ctx.save();
      ctx.translate(boxX + 36, boxY);
      ctx.rotate(-0.9);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(-36, -6, 36, 6);
      ctx.restore();
      // Mysterious golden-red glow streaming up out of box!
      drawLightCone(ctx, boxX + 18, boxY - 62, 54, 24, 62, 'rgba(251, 191, 36, 0.22)');
    }
    else if (t >= 7.1) {
      // Box left knocked ajar and empty after kidnapping
      ctx.fillStyle = '#442b18';
      ctx.fillRect(boxX + 42, 266, 30, 8);
    }

    // ---- Before whack (0 .. 4.72s) ----
    if (t < 4.72) {
      const walkProg = Math.min(1, t / 1.4);
      const partnerX = 210 + walkProg * 140;
      const pose = t < 1.4 ? 'idle' : t < 4.55 ? 'peek' : 'knocked';
      drawPartner(ctx, partnerX, 274, 1, pose, t);

      // Speech bubbles
      if (t >= 0.4 && t < 1.5) {
        drawBubble(ctx, partnerX, 222, 'Странный ящик...');
      }
      else if (t >= 1.8 && t < 3.6) {
        drawBubble(ctx, partnerX + 4, 220, 'Ого! Это же контрабанда?!');
      }
      else if (t >= 3.6 && t < 4.5) {
        drawBubble(ctx, partnerX + 4, 220, 'Кто здесь?..');
      }

      // Shadowy smuggler creeps in from behind right stacks at 2.8s!
      if (t >= 2.6) {
        const creep = Math.min(1, (t - 2.6) / 1.55);
        const sx = 240 + creep * 88;
        ctx.save();
        drawSmuggler(ctx, sx, 274, 1, t, 'shadow', creep < 1);
        // Strike swing right at 4.35..4.72s
        if (t >= 4.35) {
          const sw = Math.min(1, (t - 4.35) / 0.2);
          ctx.translate(sx + 6, 250);
          ctx.rotate(-0.8 + sw * 2.1);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(0, -24, 5, 24);
        }
        ctx.restore();
      }
    }
    else {
      // ---- After darkness (7.1 .. 11.4s): Partner VANISHED! ----
      // Abandoned cracked blue hardhat of the partner on the floor!
      const hx = 342;
      const hy = 269;
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(hx - 8, hy, 16, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(hx - 6, hy - 5, 12, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hx, hy - 4, 2, 4); // crack!

      // Small glowing scrap note / red arrow trail
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(384, 270, 8, 4);

      // Hero runs in from left at 7.7s!
      if (t >= 7.6) {
        const hp = Math.min(1, (t - 7.6) / 1.3);
        const heroX = 60 + hp * 215;
        drawWorker(ctx, {
          x: heroX,
          y: 274,
          facing: 1,
          vx: hp < 1 ? 140 : 0,
          vy: 0,
          onGround: true,
          pushing: false,
          animTime: t,
          helmet: false,
          vest: false,
        });

        if (t >= 9.0 && t < 10.2) {
          drawBubble(ctx, heroX, 224, 'Сменщик?! Только каска...');
        }
        else if (t >= 10.2) {
          drawBubble(ctx, heroX, 224, 'КОНТРАБАНДИСТЫ! Я его найду!');
        }
      }
    }

    // Cinematic letterbox bars
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, LOGICAL_W, 30);
    ctx.fillRect(0, LOGICAL_H - 36, LOGICAL_W, 36);

    // Caption bar
    let caption = '02:14 — Сменщик проверяет ночную поставку...';
    if (t >= 1.6 && t < 3.4)
      caption = 'Внутри ящика — нелегальный груз контрабандистов!';
    else if (t >= 3.4 && t < 4.72)
      caption = 'Кто-то подкрался из темноты...';
    else if (t >= 7.1 && t < 8.9)
      caption = 'Свет включился. Напарник бесследно исчез.';
    else if (t >= 8.9)
      caption = 'Кран запущен. Дверь заперта. Пора выбираться!';

    drawPixelText(ctx, caption, LOGICAL_W / 2, LOGICAL_H - 18, '#fef3c7', 10);
    drawPixelText(ctx, '[ПРОПУСК: E / ПРОБЕЛ]', LOGICAL_W - 12, 15, '#64748b', 7, 'right', '');

    // Subtle fade out into level 1
    if (t > 10.9) {
      ctx.fillStyle = `rgba(5,6,9,${Math.min(1, (t - 10.9) / 0.5)})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
  }

  function drawBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = '600 8px "Arcade Mono", monospace';
    const w = Math.max(76, ctx.measureText(text).width + 16);
    const bx = Math.max(12, Math.min(LOGICAL_W - w - 12, x - w / 2));
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(Math.round(bx), Math.round(y - 11), Math.round(w), 18);
    ctx.strokeStyle = '#090a0f';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(bx), Math.round(y - 11), Math.round(w), 18);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(Math.round(x - 3), Math.round(y + 7), 6, 5);
    drawPixelText(ctx, text, bx + w / 2, y - 2, '#0f172a', 8, 'center', '');
    ctx.restore();
  }

  // ==================== CRANE LIFT CUTSCENE (Ship -> Secret Vault) ====================

  function drawCraneLiftCutscene(ctx, t) {
    // Shaft rising upward from blue-steel ship hold to crimson secret vault
    const p = Math.min(1, t / 3.2);
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, p > 0.5 ? '#2b0b12' : '#0c1a2a');
    bg.addColorStop(1, '#090b10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Scrolling industrial shaft girders downward (creates strong upward lift sensation!)
    const scroll = (t * 170) % 48;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 150, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 150, 0, 150, LOGICAL_H);
    for (let y = -48 + scroll; y < LOGICAL_H + 48; y += 48) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(140, y, 16, 20);
      ctx.fillRect(LOGICAL_W - 156, y, 16, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(156, y, LOGICAL_W - 312, 4);
      // Siren stripes passing by
      if (p > 0.45) {
        ctx.fillStyle = Math.floor(t * 8) % 2 === 0 ? '#ef4444' : '#7f1d1d';
        ctx.fillRect(146, y + 6, 5, 8);
        ctx.fillRect(LOGICAL_W - 151, y + 6, 5, 8);
      }
    }

    // Crane cable + lifting platform carrying our hero!
    const sway = Math.sin(t * 3.5) * 4;
    const platY = 265 - Math.sin(p * Math.PI * 0.5) * 70;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(LOGICAL_W / 2 - 2 + sway * 0.3, 0, 4, platY - 40);
    // Dual sling chains
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(LOGICAL_W / 2 + sway * 0.3, platY - 40);
    ctx.lineTo(LOGICAL_W / 2 - 42 + sway, platY);
    ctx.moveTo(LOGICAL_W / 2 + sway * 0.3, platY - 40);
    ctx.lineTo(LOGICAL_W / 2 + 42 + sway, platY);
    ctx.stroke();

    // Steel cargo lift pad
    ctx.fillStyle = '#475569';
    ctx.fillRect(LOGICAL_W / 2 - 46 + sway, platY, 92, 12);
    drawHazardStripe(ctx, LOGICAL_W / 2 - 46 + sway, platY + 6, 92, 6, '#facc15', '#18181b', 6);

    // Hero riding proudly with helmet + vest!
    drawWorker(ctx, {
      x: LOGICAL_W / 2 + sway,
      y: platY,
      facing: 1,
      vx: 0,
      vy: 0,
      onGround: true,
      pushing: false,
      animTime: t,
      helmet: true,
      vest: true,
      armorGlow: true,
    });

    // Dramatic text
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 18, LOGICAL_W, 44);
    drawPixelText(ctx, '5 РЯДОВ СОЖЖЕНО — ПОДЪЁМ НА КРАНЕ!', LOGICAL_W / 2, 34, '#4ade80', 12);
    drawPixelText(ctx, 'Впереди: СЕКРЕТНЫЙ СКЛАД КОНТРАБАНДИСТОВ', LOGICAL_W / 2, 51, '#fca5a5', 9);

    if (t > 2.75) {
      ctx.fillStyle = `rgba(5,6,9,${Math.min(1, (t - 2.75) / 0.5)})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
  }

  // ==================== VICTORY CUTSCENE ====================

  function drawVictoryCutscene(ctx, t, stats, difficultyLabel) {
    // Golden sunrise over calm port!
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    sky.addColorStop(0, '#1e3a5f');
    sky.addColorStop(0.45, '#be4b49');
    sky.addColorStop(0.75, '#f59e0b');
    sky.addColorStop(1, '#fef08a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Rising sun
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(LOGICAL_W / 2, 232, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.arc(LOGICAL_W / 2, 232, 72 + Math.sin(t * 3) * 4, 0, Math.PI * 2);
    ctx.fill();

    // Calm sparkling ocean
    ctx.fillStyle = '#0f3454';
    ctx.fillRect(0, 232, LOGICAL_W, 60);
    for (let i = 0; i < 16; i++) {
      const sx = LOGICAL_W / 2 - 70 + Math.sin(t * 2 + i) * 35 + (i % 5) * 20;
      const sy = 238 + i * 3;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.fillRect(sx, sy, 28, 2);
    }

    // Pier / upper roof platform
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 276, LOGICAL_W, 84);
    drawHazardStripe(ctx, 0, 276, LOGICAL_W, 8, '#facc15', '#0f172a', 10);

    // Wrecked smoking boss crane scrap on left
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(46, 242, 74, 34);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(54, 248, 52, 18);
    // Foreman stuck upside-down in barrel!
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(130, 246, 24, 30);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(133, 232, 6, 14); // legs waving!
    ctx.fillRect(143, 234 + Math.sin(t * 10) * 3, 6, 12);

    // Hero & freed shift-mate celebrating side by side!
    drawWorker(ctx, {
      x: 292,
      y: 276,
      facing: 1,
      vx: 0,
      vy: 0,
      onGround: true,
      pushing: false,
      animTime: t,
      helmet: true,
      vest: true,
      celebrating: true,
    });
    drawPartner(ctx, 346, 276, -1, 'cheer', t);

    if (Math.floor(t * 0.5) % 2 === 0) {
      drawBubble(ctx, 346, 224, 'СПАСИБО, БРАТАН! СМЕНА СПАСЕНА!');
    }
    else {
      drawBubble(ctx, 292, 224, 'Пора пить чай, напарник!');
    }

    // Victory banner & hardcore run summary
    ctx.fillStyle = 'rgba(9, 10, 15, 0.78)';
    ctx.fillRect(108, 22, LOGICAL_W - 216, 134);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(108, 22, LOGICAL_W - 216, 134);

    drawPixelText(ctx, 'ПОБЕДА! СМЕНЩИК СПАСЁН!', LOGICAL_W / 2, 46, '#fde047', 14);
    drawPixelText(ctx, 'БОСС КОНТРАБАНДИСТОВ ПОВЕРЖЕН', LOGICAL_W / 2, 66, '#4ade80', 9);

    const mins = Math.floor(stats.elapsedSec / 60);
    const secs = Math.floor(stats.elapsedSec % 60)
      .toString()
      .padStart(2, '0');

    drawPixelText(ctx, `ВРЕМЯ ЗАБЕГА: ${mins}:${secs}`, LOGICAL_W / 2, 92, '#fef3c7', 10);
    drawPixelText(ctx, `СОЖЖЕНО РЯДОВ: ${stats.rowsBurnedTotal}  •  ЯЩИКОВ СДВИНУТО: ${stats.cratesPushed}`, LOGICAL_W / 2, 112, '#cbd5e1', 8);
    drawPixelText(ctx, `СМЕРТЕЙ: ${stats.deaths}  •  КАЮТ ПРОЙДЕНО: ${stats.cabinsVisited}/10`, LOGICAL_W / 2, 129, '#cbd5e1', 8);
    drawPixelText(ctx, `СЛОЖНОСТЬ: ${difficultyLabel}  •  Retro Nastya studio`, LOGICAL_W / 2, 146, '#f472b6', 8);
  }

  Object.assign(SA, {
    createSplashState,
    updateSplash,
    drawSplash,
    drawTitleScene,
    createIntroCutscene,
    updateIntroCutscene,
    drawIntroCutscene,
    drawCraneLiftCutscene,
    drawVictoryCutscene,
  });
})(window.StackAttack = window.StackAttack || {});
