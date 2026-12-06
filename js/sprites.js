/**
 * STACK ATTACK: КОНТРАБАНДА — sprites.js
 * Пиксельная отрисовка персонажей, ящиков, кранов и декораций.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  function drawPixelText(ctx, text, x, y, color = '#fef3c7', size = 10, align = 'center', outline = '#090a0f') {
    ctx.save();
    ctx.font = size >= 12
      ? `400 ${size}px "Arcade Display", sans-serif`
      : `600 ${size}px "Arcade Mono", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (outline) {
      ctx.fillStyle = outline;
      ctx.fillText(text, rx - 1, ry);
      ctx.fillText(text, rx + 1, ry);
      ctx.fillText(text, rx, ry - 1);
      ctx.fillText(text, rx, ry + 1);
      ctx.fillText(text, rx + 1, ry + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, rx, ry);
    ctx.restore();
  }

  function drawHazardStripe(ctx, x, y, w, h, colA = '#e09f1f', colB = '#181a20', stripeW = 8) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = colB;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = colA;
    for (let sx = x - h; sx < x + w + h; sx += stripeW * 2) {
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + stripeW, y + h);
      ctx.lineTo(sx + stripeW + h, y);
      ctx.lineTo(sx + h, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLightCone(ctx, x, y, topW, botW, height, color = 'rgba(255, 205, 112, 0.14)') {
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x, y + height);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255, 205, 112, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - topW / 2, y);
    ctx.lineTo(x + topW / 2, y);
    ctx.lineTo(x + botW / 2, y + height);
    ctx.lineTo(x - botW / 2, y + height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawIndustrialLamp(ctx, x, y, color = '#ffd27a', coneH = 170, sway = 0, coneAlpha = 0.13) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(sway);
    // Cord
    ctx.fillStyle = '#2b2f3a';
    ctx.fillRect(-1, 0, 2, 12);
    // Cone light
    if (coneH > 0) {
      const r = parseInt(color.slice(1, 3), 16) || 255;
      const g = parseInt(color.slice(3, 5), 16) || 210;
      const b = parseInt(color.slice(5, 7), 16) || 120;
      drawLightCone(ctx, 0, 18, 14, coneH * 0.72, coneH, `rgba(${r},${g},${b},${coneAlpha})`);
    }
    // Shade
    ctx.fillStyle = '#39404f';
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.lineTo(4, 12);
    ctx.lineTo(10, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1f232c';
    ctx.fillRect(-10, 17, 20, 2);
    // Bulb
    ctx.fillStyle = color;
    ctx.fillRect(-3, 18, 6, 3);
    ctx.restore();
  }

  function drawWorker(ctx, o) {
    if (o.invulnBlink && Math.floor(o.animTime * 22) % 2 === 0)
      return;

    ctx.save();
    ctx.translate(Math.round(o.x), Math.round(o.y));

    // Armor shield subtle aura when active
    if (o.armorGlow) {
      const pulse = 0.25 + 0.15 * Math.sin(o.animTime * 6);
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -14, 12, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ground shadow
    if (o.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(-8, -2, 16, 3);
    }

    const sx = (o.squashX ?? 1) * o.facing;
    const sy = o.squashY ?? 1;
    ctx.scale(sx, sy);

    const running = o.onGround && Math.abs(o.vx) > 12;
    const stride = running ? Math.sin(o.animTime * 16) : 0;
    const bob = running ? Math.abs(Math.cos(o.animTime * 16)) * -2 : Math.sin(o.animTime * 3.5) * 0.6;
    const lean = o.pushing ? 2 : 0;

    if (o.climbing) {
      const cl = Math.sin(o.animTime * 12);
      // Back view climbing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -8 + (cl > 0 ? -2 : 0), 5, 8);
      ctx.fillRect(1, -8 + (cl <= 0 ? -2 : 0), 5, 8);
      // Boots
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(-6, -3 + (cl > 0 ? -2 : 0), 5, 3);
      ctx.fillRect(1, -3 + (cl <= 0 ? -2 : 0), 5, 3);
      // Torso
      ctx.fillStyle = o.vest ? '#f97316' : '#2a4d7c';
      ctx.fillRect(-7, -19, 14, 12);
      if (o.vest) {
        ctx.fillStyle = '#e2f974';
        ctx.fillRect(-7, -15, 14, 2);
        ctx.fillRect(-7, -11, 14, 2);
      }
      // Arms reaching up
      ctx.fillStyle = '#355f96';
      ctx.fillRect(-9, -24 + (cl > 0 ? 0 : 4), 3, 10);
      ctx.fillRect(6, -24 + (cl <= 0 ? 0 : 4), 3, 10);
      // Head
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(-5, -26, 10, 8);
      if (o.helmet) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, -29, 14, 5);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-8, -25, 16, 2);
      }
      else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(-6, -28, 12, 4);
      }
      ctx.restore();
      return;
    }

    // Legs
    const leftLegX = -5 + stride * 4;
    const rightLegX = 1 - stride * 4;
    const leftLegY = !o.onGround ? (o.vy < 0 ? -9 : -7) : -8 + (stride > 0 ? -1 : 0);
    const rightLegY = !o.onGround ? (o.vy < 0 ? -6 : -9) : -8 + (stride < 0 ? -1 : 0);

    // Back leg
    ctx.fillStyle = '#1b3556';
    ctx.fillRect(Math.round(leftLegX), Math.round(leftLegY), 4, 6);
    ctx.fillStyle = '#2d1c12';
    ctx.fillRect(Math.round(leftLegX), Math.round(leftLegY + 5), 5, 3);

    // Front leg
    ctx.fillStyle = '#254a75';
    ctx.fillRect(Math.round(rightLegX), Math.round(rightLegY), 4, 6);
    ctx.fillStyle = '#4a2e1d';
    ctx.fillRect(Math.round(rightLegX), Math.round(rightLegY + 5), 6, 3);

    // Back arm
    ctx.save();
    ctx.translate(lean, Math.round(bob));
    ctx.fillStyle = '#1d3c63';
    if (o.pushing) {
      ctx.fillRect(4, -17, 7, 3);
    }
    else if (o.celebrating) {
      ctx.fillRect(-8, -25 - Math.abs(Math.sin(o.animTime * 10)) * 3, 3, 9);
    }
    else {
      ctx.fillRect(-6 - stride * 3, -17, 3, 8);
    }

    // Torso (industrial shirt + overalls)
    ctx.fillStyle = '#8b9bb4'; // undershirt sleeves/collar
    ctx.fillRect(-6, -19, 12, 11);
    ctx.fillStyle = '#2a5687'; // denim overalls
    ctx.fillRect(-6, -15, 12, 8);
    ctx.fillRect(-4, -19, 2, 5);
    ctx.fillRect(2, -19, 2, 5);
    // Belt
    ctx.fillStyle = '#201915';
    ctx.fillRect(-6, -10, 12, 2);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(1, -10, 3, 2);

    // High-Vis Safety Vest (when collected on Ship!)
    if (o.vest) {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-7, -19, 14, 10);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(-7, -19, 3, 10);
      // Reflective neon stripes
      ctx.fillStyle = '#d9f99d';
      ctx.fillRect(-7, -16, 14, 2);
      ctx.fillRect(-7, -12, 14, 2);
      // Zipper gap
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(1, -19, 1, 10);
    }

    // Head
    const headY = -27 + (o.pushing ? 1 : 0);
    ctx.fillStyle = '#e8b48a'; // skin
    ctx.fillRect(-4 + lean * 0.3, headY, 10, 8);
    // Ear & hair
    ctx.fillStyle = '#472d1c';
    ctx.fillRect(-5 + lean * 0.3, headY, 3, 6);
    // Stubble jaw
    ctx.fillStyle = '#c48d66';
    ctx.fillRect(0 + lean * 0.3, headY + 6, 6, 2);
    // Determined eye + brow
    ctx.fillStyle = '#111827';
    ctx.fillRect(3 + lean * 0.3, headY + 3, 2, 2);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(2 + lean * 0.3, headY + 2, 4, 1);

    // Headgear: Hardhat OR default dark worker cap
    if (o.helmet) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6 + lean * 0.3, headY - 4, 13, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-2 + lean * 0.3, headY - 3, 6, 2);
      // Center ridge
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-1 + lean * 0.3, headY - 5, 4, 2);
      // Brim
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-7 + lean * 0.3, headY, 16, 2);
      // Mini headlamp dot
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(5 + lean * 0.3, headY - 2, 2, 2);
    }
    else {
      // Worker beanie / flat cap
      ctx.fillStyle = '#475569';
      ctx.fillRect(-6 + lean * 0.3, headY - 3, 12, 4);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-4 + lean * 0.3, headY - 2, 7, 1);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(3 + lean * 0.3, headY, 5, 1);
    }

    // Front arm & leather glove
    ctx.fillStyle = o.vest ? '#fb923c' : '#94a3b8';
    if (o.pushing) {
      ctx.fillRect(2, -16, 7, 3);
      ctx.fillStyle = '#78350f'; // glove
      ctx.fillRect(8, -17, 3, 5);
    }
    else if (o.celebrating) {
      const wave = Math.abs(Math.sin(o.animTime * 10)) * 3;
      ctx.fillRect(5, -26 - wave, 3, 10);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(5, -28 - wave, 3, 3);
    }
    else if (!o.onGround) {
      ctx.fillRect(2, -20, 4, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(3, -22, 3, 3);
    }
    else {
      const ax = -1 + stride * 4;
      ctx.fillRect(Math.round(ax), -17, 3, 7);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(Math.round(ax), -11, 3, 3);
    }

    ctx.restore();
    ctx.restore();
  }

  function drawPartner(ctx, x, y, facing, pose, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);

    if (pose === 'knocked') {
      ctx.rotate(-Math.PI / 2);
      ctx.translate(4, 0);
    }

    const lean = pose === 'peek' ? 4 : 0;
    const bob = pose === 'cheer' ? -Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 3) * 0.5;

    // Shadow
    if (pose !== 'knocked') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-7, -2, 14, 3);
    }

    // Legs
    ctx.fillStyle = '#334155';
    ctx.fillRect(-5, -8, 4, 6);
    ctx.fillRect(1, -8, 4, 6);
    ctx.fillStyle = '#3f2414';
    ctx.fillRect(-5, -3, 5, 3);
    ctx.fillRect(1, -3, 6, 3);

    ctx.translate(lean, Math.round(bob));
    // Red plaid flannel + dark green overalls
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-6, -19, 12, 11);
    ctx.fillStyle = '#166534';
    ctx.fillRect(-6, -14, 12, 7);
    ctx.fillRect(-4, -19, 2, 5);
    ctx.fillRect(2, -19, 2, 5);

    // Head
    const headY = -27 + (pose === 'peek' ? 3 : 0);
    ctx.fillStyle = '#f0be96';
    ctx.fillRect(-4 + (pose === 'peek' ? 2 : 0), headY, 10, 8);
    // Moustache
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(1 + (pose === 'peek' ? 2 : 0), headY + 5, 5, 2);
    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(3 + (pose === 'peek' ? 2 : 0), headY + 3, 2, 2);
    // Orange-amber partner helmet (iconic!)
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-6 + (pose === 'peek' ? 2 : 0), headY - 4, 13, 5);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-7 + (pose === 'peek' ? 2 : 0), headY, 16, 2);

    // Arm
    ctx.fillStyle = '#dc2626';
    if (pose === 'wave' || pose === 'cheer') {
      const wv = Math.sin(t * 14) * 2;
      ctx.fillRect(4, -27 + wv, 3, 10);
      ctx.fillStyle = '#f0be96';
      ctx.fillRect(4, -29 + wv, 3, 3);
    }
    else if (pose === 'peek') {
      ctx.fillRect(4, -16, 6, 3);
    }
    else {
      ctx.fillRect(-1, -17, 3, 7);
    }

    ctx.restore();
  }

  function drawSmuggler(ctx, x, y, facing, t, variant = 'patrol', walking = true) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);

    const stride = walking ? Math.sin(t * 11) * 3 : 0;

    if (variant === 'shadow') {
      // Menacing silhouette for cutscene
      ctx.fillStyle = '#050609';
      ctx.fillRect(-8, -32, 16, 32);
      ctx.fillRect(-10, -24, 20, 14);
      // Glowing red eyes
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(2, -26, 3, 2);
      // Raised iron pipe
      ctx.fillStyle = '#64748b';
      ctx.save();
      ctx.translate(5, -22);
      ctx.rotate(-0.6 + Math.sin(t * 2) * 0.05);
      ctx.fillRect(0, -18, 4, 18);
      ctx.restore();
      ctx.restore();
      return;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-8, -2, 16, 3);

    // Boots & dark pants
    ctx.fillStyle = '#111319';
    ctx.fillRect(-5 + stride, -9, 4, 9);
    ctx.fillRect(1 - stride, -9, 4, 9);

    // Heavy dark trench/jacket
    ctx.fillStyle = variant === 'shooter' ? '#3f1d2e' : '#1f2430';
    ctx.fillRect(-7, -21, 14, 13);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-7, -14, 14, 2); // crimson band

    // Head + ski mask / bandana
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-5, -29, 10, 9);
    ctx.fillStyle = '#dc2626'; // bandana
    ctx.fillRect(-5, -24, 11, 3);
    // Glowing angry goggles/visor
    ctx.fillStyle = variant === 'shooter' ? '#fb7185' : '#fbbf24';
    ctx.fillRect(1, -27, 5, 2);
    // Black watch cap
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-6, -31, 12, 3);

    // Weapon
    if (variant === 'shooter') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(4, -18, 10, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(13, -17, 2, 2);
    }
    else {
      // Red-tipped crowbar
      ctx.fillStyle = '#64748b';
      ctx.fillRect(5, -22, 3, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(5, -24, 6, 3);
    }

    ctx.restore();
  }

  function drawCrate(ctx, x, y, size, kind = 'wood', t = 0, burnProgress = 0 // 0..1 when burning row
  ) {
    ctx.save();
    const rx = Math.round(x);
    const ry = Math.round(y);
    const s = Math.round(size);

    if (burnProgress > 0) {
      // Blazing white-orange burn flash
      const scale = 1 - burnProgress * 0.25;
      ctx.translate(rx + s / 2, ry + s / 2);
      ctx.scale(scale, scale);
      ctx.fillStyle = burnProgress < 0.35 ? '#fffbeb' : burnProgress < 0.7 ? '#fb923c' : '#dc2626';
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.strokeRect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2);
      ctx.restore();
      return;
    }

    if (kind === 'wood') {
      ctx.fillStyle = '#8a5528';
      ctx.fillRect(rx, ry, s, s);
      // Planks background
      ctx.fillStyle = '#a96b34';
      ctx.fillRect(rx + 3, ry + 3, s - 6, s - 6);
      // Plank lines
      ctx.fillStyle = '#6d401c';
      ctx.fillRect(rx + 3, ry + Math.floor(s * 0.35), s - 6, 1);
      ctx.fillRect(rx + 3, ry + Math.floor(s * 0.65), s - 6, 1);
      // Diagonal brace
      ctx.strokeStyle = '#c48342';
      ctx.lineWidth = Math.max(3, Math.floor(s / 8));
      ctx.beginPath();
      ctx.moveTo(rx + 4, ry + s - 4);
      ctx.lineTo(rx + s - 4, ry + 4);
      ctx.stroke();
      ctx.strokeStyle = '#5e3515';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx + 5, ry + s - 3);
      ctx.lineTo(rx + s - 3, ry + 5);
      ctx.stroke();
      // Outer wooden frame
      ctx.strokeStyle = '#c98845';
      ctx.lineWidth = 3;
      ctx.strokeRect(rx + 1.5, ry + 1.5, s - 3, s - 3);
      ctx.strokeStyle = '#3d220d';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, s - 1, s - 1);
      // Corner nails
      ctx.fillStyle = '#2b1d12';
      ctx.fillRect(rx + 2, ry + 2, 2, 2);
      ctx.fillRect(rx + s - 4, ry + 2, 2, 2);
      ctx.fillRect(rx + 2, ry + s - 4, 2, 2);
      ctx.fillRect(rx + s - 4, ry + s - 4, 2, 2);
    }
    else if (kind === 'gold') {
      // Contraband crate (dark ebony + gold brass trim)
      ctx.fillStyle = '#27221d';
      ctx.fillRect(rx, ry, s, s);
      ctx.fillStyle = '#3b332a';
      ctx.fillRect(rx + 3, ry + 3, s - 6, s - 6);
      // Brass straps
      ctx.fillStyle = '#eab308';
      ctx.fillRect(rx, ry, s, 3);
      ctx.fillRect(rx, ry + s - 3, s, 3);
      ctx.fillRect(rx, ry, 3, s);
      ctx.fillRect(rx + s - 3, ry, 3, s);
      // Stamp X
      ctx.fillStyle = '#facc15';
      ctx.fillRect(rx + Math.floor(s / 2) - 4, ry + Math.floor(s / 2) - 4, 8, 8);
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(rx + Math.floor(s / 2) - 2, ry + Math.floor(s / 2) - 2, 4, 4);
      ctx.strokeStyle = '#14110f';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, s - 1, s - 1);
    }
    else if (kind === 'iron') {
      // Heavy bolted steel crate
      ctx.fillStyle = '#334155';
      ctx.fillRect(rx, ry, s, s);
      ctx.fillStyle = '#475569';
      ctx.fillRect(rx + 3, ry + 3, s - 6, s - 6);
      // Highlight bevel
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(rx + 1, ry + 1, s - 2, 2);
      ctx.fillRect(rx + 1, ry + 1, 2, s - 2);
      // Cross ribs
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rx + 4, ry + Math.floor(s / 2) - 1, s - 8, 3);
      ctx.fillRect(rx + Math.floor(s / 2) - 1, ry + 4, 3, s - 8);
      // Rivets
      ctx.fillStyle = '#cbd5e1';
      const pts = [4, s - 6];
      for (const px of pts) {
        for (const py of pts) {
          ctx.fillRect(rx + px, ry + py, 2, 2);
        }
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, s - 1, s - 1);
    }
    else if (kind === 'tnt') {
      const blink = Math.floor(t * 10) % 2 === 0;
      ctx.fillStyle = blink ? '#dc2626' : '#991b1b';
      ctx.fillRect(rx, ry, s, s);
      drawHazardStripe(ctx, rx + 2, ry + 2, s - 4, 5, '#facc15', '#18181b', 4);
      drawHazardStripe(ctx, rx + 2, ry + s - 7, s - 4, 5, '#facc15', '#18181b', 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(rx + 4, ry + Math.floor(s / 2) - 4, s - 8, 8);
      drawPixelText(ctx, 'TNT', rx + s / 2, ry + s / 2 + 0.5, '#991b1b', 7, 'center', '');
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, s - 1, s - 1);
    }
    else if (kind === 'crumble') {
      ctx.fillStyle = '#6b4c35';
      ctx.fillRect(rx, ry, s, s);
      ctx.fillStyle = '#855f42';
      ctx.fillRect(rx + 2, ry + 2, s - 4, s - 4);
      // Cracks
      ctx.strokeStyle = '#1f140d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx + 5, ry + 2);
      ctx.lineTo(rx + s * 0.45, ry + s * 0.5);
      ctx.lineTo(rx + s * 0.3, ry + s - 2);
      ctx.moveTo(rx + s * 0.45, ry + s * 0.5);
      ctx.lineTo(rx + s - 4, ry + s * 0.7);
      ctx.stroke();
      ctx.strokeStyle = '#332012';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, s - 1, s - 1);
    }
    else {
      // Mystery contraband box for cutscene (glowing slit!)
      ctx.fillStyle = '#442b18';
      ctx.fillRect(rx, ry, s, s);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(rx + 3, ry + 3, s - 6, s - 6);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 2, ry + 2, s - 4, s - 4);
      // Red stencil skull / "?"
      drawPixelText(ctx, '!!!', rx + s / 2, ry + s / 2 + 2, '#ef4444', 9, 'center', '#1a0c08');
    }

    ctx.restore();
  }

  function drawCraneTrolley(ctx, x, railY, holdingKind, tileSize, active, t, warning = false) {
    ctx.save();
    const rx = Math.round(x);
    const ry = Math.round(railY);

    // Wheels on rail
    ctx.fillStyle = '#64748b';
    ctx.fillRect(rx - 14, ry - 4, 6, 6);
    ctx.fillRect(rx + 8, ry - 4, 6, 6);

    // Trolley body
    ctx.fillStyle = active ? '#d97706' : '#475569';
    ctx.fillRect(rx - 18, ry, 36, 12);
    drawHazardStripe(ctx, rx - 16, ry + 8, 32, 4, active ? '#facc15' : '#64748b', '#18181b', 5);

    // Siren light on trolley
    const blink = Math.floor(t * (warning ? 14 : 4)) % 2 === 0;
    ctx.fillStyle = !active ? '#22c55e' : warning ? (blink ? '#ef4444' : '#7f1d1d') : blink ? '#fbbf24' : '#78350f';
    ctx.fillRect(rx - 3, ry - 7, 6, 5);

    // Cables & claws
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(rx - 8, ry + 12, 2, 10);
    ctx.fillRect(rx + 6, ry + 12, 2, 10);

    // Spreader bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(rx - 14, ry + 20, 28, 4);

    if (holdingKind) {
      // Claws gripping crate
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(rx - tileSize / 2 - 2, ry + 22, 3, 12);
      ctx.fillRect(rx + tileSize / 2 - 1, ry + 22, 3, 12);
      drawCrate(ctx, rx - tileSize / 2, ry + 24, tileSize, holdingKind, t);
    }
    else {
      // Open claws
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(rx - 15, ry + 24, 3, 8);
      ctx.fillRect(rx + 12, ry + 24, 3, 8);
    }

    ctx.restore();
  }

  function drawBossCrane(ctx, x, railY, hp, maxHp, holdingKind, tileSize, t, hurtFlash, rage, laserWarn = 0, // 0..1
  laserActive = false) {
    ctx.save();
    const rx = Math.round(x);
    const ry = Math.round(railY);
    const wobble = hurtFlash > 0 ? Math.sin(t * 90) * 4 : 0;

    ctx.translate(rx + wobble, ry);

    // Overhead heavy armor carriage
    ctx.fillStyle = hurtFlash > 0 ? '#ffffff' : rage ? '#7f1d1d' : '#27272a';
    ctx.fillRect(-46, -24, 92, 38);
    ctx.strokeStyle = rage ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-45, -23, 90, 36);

    // Hazard shoulders
    drawHazardStripe(ctx, -44, 6, 88, 7, rage ? '#ef4444' : '#facc15', '#09090b', 6);

    // Twin exhaust stacks
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(-38, -36, 8, 13);
    ctx.fillRect(30, -36, 8, 13);
    // Exhaust flame when angry
    if (rage || hp <= 6) {
      const fh = 6 + Math.sin(t * 24) * 3;
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-37, -36 - fh, 6, fh);
      ctx.fillRect(31, -36 - fh, 6, fh);
    }

    // Armored cockpit glass + Smuggler Foreman silhouette
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-22, -18, 44, 20);
    ctx.fillStyle = rage ? 'rgba(239, 68, 68, 0.35)' : 'rgba(251, 191, 36, 0.22)';
    ctx.fillRect(-20, -16, 40, 16);

    // Foreman head inside
    const laugh = Math.sin(t * (rage ? 18 : 6)) * 1.5;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-8, -12 + laugh, 16, 12);
    // Boss cap with skull emblem
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-11, -16 + laugh, 22, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-2, -15 + laugh, 4, 3);
    // Glowing eyes
    ctx.fillStyle = rage ? '#ff2a2a' : '#facc15';
    ctx.fillRect(-5, -9 + laugh, 4, 2);
    ctx.fillRect(2, -9 + laugh, 4, 2);
    // Cigar glow
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(6, -5 + laugh, 4, 2);

    // Glass cracks based on damage
    const dmg = maxHp - hp;
    if (dmg >= 3) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.lineTo(-8, -6);
      ctx.lineTo(-14, 0);
      ctx.stroke();
    }
    if (dmg >= 6) {
      ctx.strokeStyle = 'rgba(255,200,150,0.7)';
      ctx.beginPath();
      ctx.moveTo(18, -15);
      ctx.lineTo(6, -4);
      ctx.lineTo(14, 1);
      ctx.stroke();
    }

    // Side turret warning sirens
    const sBlink = Math.floor(t * (rage ? 16 : 7)) % 2 === 0;
    ctx.fillStyle = sBlink ? '#ef4444' : '#450a0a';
    ctx.fillRect(-44, -20, 8, 8);
    ctx.fillRect(36, -20, 8, 8);

    // Heavy hydraulic claw
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-16, 14, 32, 8);
    ctx.fillStyle = '#a1a1aa';
    ctx.fillRect(-18, 20, 4, 10);
    ctx.fillRect(14, 20, 4, 10);

    if (holdingKind) {
      drawCrate(ctx, -tileSize / 2, 22, tileSize, holdingKind, t);
    }

    // Sweep laser emitter
    if (laserWarn > 0 && !laserActive) {
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 + laserWarn * 0.6})`;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, 290);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    else if (laserActive) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.fillRect(-10, 22, 20, 290);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-5, 22, 10, 290);
      ctx.fillStyle = '#fef2f2';
      ctx.fillRect(-2, 22, 4, 290);
    }

    ctx.restore();
  }

  function drawSeagull(ctx, x, y, facing, t, diving = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);
    if (diving)
      ctx.rotate(0.45);

    const flap = Math.sin(t * (diving ? 24 : 11)) * 6;
    // Back wing
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-10, -8 - flap * 0.8);
    ctx.lineTo(2, -4);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, -3, 18, 7);
    // Tail
    ctx.fillStyle = '#334155';
    ctx.fillRect(-13, -2, 5, 4);
    // Head
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, -6, 7, 7);
    // Angry eyebrow & eye
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, -4, 2, 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(9, -5, 4, 1);
    // Orange hooked beak
    ctx.fillStyle = '#f97316';
    ctx.fillRect(13, -3, 6, 3);
    ctx.fillRect(17, -1, 2, 2);

    // Front wing
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-12, -9 + flap);
    ctx.lineTo(5, -2);
    ctx.closePath();
    ctx.fill();
    // Dark wing tip
    ctx.fillStyle = '#334155';
    ctx.fillRect(-12, -9 + flap, 4, 3);

    ctx.restore();
  }

  function drawWrench(ctx, x, y, rot) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(rot);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-10, -2, 20, 4);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-10, -2, 20, 1);
    // Jaw ends
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-13, -5, 6, 10);
    ctx.fillRect(7, -5, 6, 10);
    // Notch cutout look
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -2, 4, 4);
    ctx.fillRect(10, -2, 4, 4);
    ctx.restore();
  }

  function drawHammer(ctx, x, y, rot) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(rot);
    // Wood handle
    ctx.fillStyle = '#a16207';
    ctx.fillRect(-2, -4, 4, 15);
    // Steel head
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-8, -9, 16, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-8, -9, 16, 2);
    ctx.restore();
  }

  function drawSaw(ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(t * 14);
    const teeth = 10;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const ang = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r : r * 0.72;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0)
        ctx.moveTo(px, py);
      else
        ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Inner disc & blood/rust rim
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }

  function drawBarrel(ctx, x, y, r, rot, explosive = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(rot);
    ctx.fillStyle = explosive ? '#b91c1c' : '#1d4ed8';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = explosive ? '#facc15' : '#93c5fd';
    ctx.fillRect(-r + 2, -2, (r - 2) * 2, 4);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpikes(ctx, x, y, w, h, dir = 'up', extend = 1 // 0..1 for timed spikes
  ) {
    if (extend <= 0.05) {
      // Base slot plate
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, dir === 'up' ? y + h - 3 : y, w, 3);
      return;
    }
    const toothW = 8;
    const count = Math.max(1, Math.floor(w / toothW));
    const actualW = w / count;
    const eh = h * extend;

    ctx.save();
    for (let i = 0; i < count; i++) {
      const tx = x + i * actualW;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      if (dir === 'up') {
        ctx.moveTo(tx, y + h);
        ctx.lineTo(tx + actualW / 2, y + h - eh);
        ctx.lineTo(tx + actualW, y + h);
      }
      else {
        ctx.moveTo(tx, y);
        ctx.lineTo(tx + actualW / 2, y + eh);
        ctx.lineTo(tx + actualW, y);
      }
      ctx.closePath();
      ctx.fill();
      // Dark shadow half
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      if (dir === 'up') {
        ctx.moveTo(tx + actualW / 2, y + h);
        ctx.lineTo(tx + actualW / 2, y + h - eh);
        ctx.lineTo(tx + actualW, y + h);
      }
      else {
        ctx.moveTo(tx + actualW / 2, y);
        ctx.lineTo(tx + actualW / 2, y + eh);
        ctx.lineTo(tx + actualW, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Red glint tips
    ctx.fillStyle = '#ef4444';
    for (let i = 0; i < count; i++) {
      const tx = x + i * actualW + actualW / 2;
      ctx.fillRect(Math.round(tx - 1), Math.round(dir === 'up' ? y + h - eh : y + eh - 2), 2, 2);
    }
    ctx.restore();
  }

  function drawKillSwitch(ctx, x, y, // bottom center
  activated, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // Pedestal console
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-14, -34, 28, 34);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -33, 26, 32);
    drawHazardStripe(ctx, -12, -8, 24, 6, '#facc15', '#111827', 4);

    // Screen/light
    const pulse = Math.floor(t * 6) % 2 === 0;
    ctx.fillStyle = activated ? '#22c55e' : pulse ? '#ef4444' : '#7f1d1d';
    ctx.fillRect(-9, -29, 18, 8);
    drawPixelText(ctx, activated ? 'OFF' : 'КРАН', 0, -25, '#ffffff', 6, 'center', '');

    // Big lever handle
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(activated ? 0.65 : -0.65);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-2, -18, 4, 18);
    ctx.fillStyle = activated ? '#22c55e' : '#ef4444';
    ctx.fillRect(-6, -22, 12, 6);
    ctx.restore();

    // Glow beacon above
    if (!activated) {
      ctx.fillStyle = `rgba(239,68,68,${0.18 + Math.sin(t * 7) * 0.1})`;
      ctx.beginPath();
      ctx.arc(0, -34, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBlastDoor(ctx, x, y, w, h, openProgress, // 0=locked, 1=open
  label = 'ВЫХОД', t = 0) {
    ctx.save();
    // Frame
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 5, y - 6, w + 10, h + 6);
    drawHazardStripe(ctx, x - 5, y - 6, w + 10, 6, '#facc15', '#111827', 6);

    // Inner portal (glowing cyan/emerald or dark corridor when open)
    const grd = ctx.createLinearGradient(x, y, x, y + h);
    if (openProgress > 0.2) {
      grd.addColorStop(0, '#064e3b');
      grd.addColorStop(0.5, '#10b981');
      grd.addColorStop(1, '#022c22');
    }
    else {
      grd.addColorStop(0, '#090a0f');
      grd.addColorStop(1, '#18181b');
    }
    ctx.fillStyle = grd;
    ctx.fillRect(x, y, w, h);

    // Sliding steel shutter
    const shutH = Math.round(h * (1 - openProgress));
    if (shutH > 0) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, w, shutH);
      ctx.fillStyle = '#475569';
      for (let sy = y + 4; sy < y + shutH - 2; sy += 8) {
        ctx.fillRect(x + 2, sy, w - 4, 3);
      }
      if (openProgress < 0.05) {
        // Red lock bar
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 4, y + h / 2 - 4, w - 8, 8);
        drawPixelText(ctx, 'ЗАКР', x + w / 2, y + h / 2, '#fee2e2', 7, 'center', '#450a0a');
      }
    }
    else {
      // Open pulse arrows
      const dy = Math.sin(t * 7) * 2;
      drawPixelText(ctx, '>>>', x + w / 2, y + h / 2 + dy, '#ecfdf5', 9, 'center', '#064e3b');
    }

    // Signboard above
    ctx.fillStyle = '#090a0f';
    ctx.fillRect(x - 2, y - 20, w + 4, 12);
    ctx.strokeStyle = openProgress > 0.5 ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 2, y - 20, w + 4, 12);
    drawPixelText(ctx, label, x + w / 2, y - 14, openProgress > 0.5 ? '#4ade80' : '#f87171', 7, 'center', '');
    ctx.restore();
  }

  function drawCollectibleItem(ctx, x, y, item, t) {
    const bob = Math.sin(t * 4.5) * 3;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob));

    // Glow halo
    const glowCol = item === 'helmet'
      ? 'rgba(250, 204, 21, 0.28)'
      : item === 'vest'
        ? 'rgba(249, 115, 22, 0.28)'
        : 'rgba(56, 189, 248, 0.3)';
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
    ctx.fill();

    if (item === 'helmet') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-9, -6, 18, 9);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-5, -5, 8, 3);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-2, -8, 4, 3);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-11, 2, 22, 3);
      drawPixelText(ctx, 'КАСКА', 0, -14, '#fef08a', 7);
    }
    else if (item === 'vest') {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-8, -8, 16, 15);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3, -8, 6, 4); // neck cutout
      ctx.fillRect(0, -4, 1, 11);
      ctx.fillStyle = '#d9f99d';
      ctx.fillRect(-8, -2, 16, 3);
      ctx.fillRect(-8, 3, 16, 3);
      drawPixelText(ctx, 'ЖИЛЕТ', 0, -15, '#fdba74', 7);
    }
    else {
      // Heavy brass ship warehouse key
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-5, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-5, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-1, -2, 12, 4);
      ctx.fillRect(6, 2, 2, 4);
      ctx.fillRect(9, 2, 2, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, -2, 10, 1);
      drawPixelText(ctx, 'КЛЮЧ', 0, -14, '#7dd3fc', 7);
    }

    ctx.restore();
  }

  function drawCage(ctx, x, y, // top center
  w, h, opened, t) {
    ctx.save();
    // Chain to ceiling
    ctx.fillStyle = '#64748b';
    ctx.fillRect(Math.round(x - 2), 0, 4, Math.round(y));
    for (let cy = 4; cy < y; cy += 8) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(Math.round(x - 3), cy, 6, 3);
    }

    const lx = Math.round(x - w / 2);
    const ly = Math.round(y);

    // Back frame dark
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(lx, ly, w, h);

    // Partner inside if not opened
    if (!opened) {
      drawPartner(ctx, x, ly + h - 4, 1, 'wave', t);
    }

    // Front iron bars
    ctx.fillStyle = '#64748b';
    if (!opened) {
      for (let bx = lx + 5; bx < lx + w - 3; bx += 8) {
        ctx.fillRect(bx, ly + 4, 2, h - 8);
      }
    }
    else {
      // Swung open broken bars
      ctx.fillRect(lx + 4, ly + 4, 2, h - 8);
      ctx.fillRect(lx + w - 6, ly + 4, 2, h - 8);
    }

    // Top & bottom iron frame
    ctx.fillStyle = '#334155';
    ctx.fillRect(lx - 2, ly, w + 4, 5);
    ctx.fillRect(lx - 2, ly + h - 5, w + 4, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(lx - 2, ly, w + 4, 2);

    // Help speech bubble periodically when trapped
    if (!opened && Math.floor(t * 0.6) % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(x - 28, ly - 18, 56, 13);
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(x - 2, ly - 5, 4, 3);
      const lines = ['ПОМОГИ!', 'ЖГИ РЯДЫ!', 'БРАТАН!'];
      const msg = lines[Math.floor(t * 0.35) % lines.length];
      drawPixelText(ctx, msg, x, ly - 11.5, '#991b1b', 7, 'center', '');
    }

    ctx.restore();
  }

  Object.assign(SA, {
    drawPixelText,
    drawHazardStripe,
    drawLightCone,
    drawIndustrialLamp,
    drawWorker,
    drawPartner,
    drawSmuggler,
    drawCrate,
    drawCraneTrolley,
    drawBossCrane,
    drawSeagull,
    drawWrench,
    drawHammer,
    drawSaw,
    drawBarrel,
    drawSpikes,
    drawKillSwitch,
    drawBlastDoor,
    drawCollectibleItem,
    drawCage,
  });
})(window.StackAttack = window.StackAttack || {});
