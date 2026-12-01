/**
 * Vintage Electronic Vacuum Tube Character Rig (ST / Octal Glass Envelope)
 * - Stepped coke-bottle / shouldered clear cool cyan glass (#DCEEF8, zero flesh/peach tint!)
 * - Dark chrome mercury getter dome cap on top
 * - Top & bottom serrated mica insulator discs
 * - Finned dark steel anode plate cage + glowing red-orange heater filament coils
 * - Glass stem pinch with copper leads + ribbed octal bakelite base + center spigot + brass pins
 */
(function (global) {
  const VCOL = {
    ink: '#151820',
    orange: '#FF6B1A',
    orangeHot: '#FF3D1F',
    yellow: '#FFC400',
    metalDark: '#202530',
    anodeDark: '#363E4D',
    anodeRim: '#556075',
    mica: '#A9B6C8',
    chromeTop: '#8C9AB0',
    chromeDark: '#3B4454',
    red: '#E8343F',
    white: '#FFFFFF',
  };

  function drawVacuumTube(ctx, opts) {
    const {
      x = 432,
      y = 1360,
      scale = 1.0,
      t = 0,
      heat = 0.5,
      glare = 0.0,
      rattle = 0.0,
      expr = 'smug',    // 'smug' | 'bully' | 'shock' | 'dizzy'
      lookSide = -1,    // -1 look toward left T1, +1 right
    } = opts || {};

    const rx = x + rattle * Math.sin(t * 58) * 6;
    const ry = y;
    const squashY = expr === 'bully' ? 1.0 + Math.sin(t * 9) * 0.015 : 1.0;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(scale / Math.sqrt(squashY), scale * squashY);

    // Contact shadow
    ctx.fillStyle = 'rgba(21, 24, 32, 0.16)';
    ctx.beginPath(); ctx.ellipse(0, 4, 128, 13, 0, 0, Math.PI * 2); ctx.fill();

    // Subtle localized orange filament heat glow (around anode core only, not skin-tinting glass!)
    const aura = ctx.createRadialGradient(0, -255, 20, 0, -255, 220 + heat * 75);
    aura.addColorStop(0, `rgba(255, 92, 24, ${0.14 + heat * 0.24})`);
    aura.addColorStop(1, 'rgba(255, 92, 24, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -255, 220 + heat * 75, 0, Math.PI * 2); ctx.fill();

    // 1) Octal Metal Brass Pins + Center Alignment Keying Spigot (classic 8-pin radio tube signature!)
    for (const pxOff of [-66, -40, 40, 66]) {
      ctx.fillStyle = '#D4A238';
      ctx.strokeStyle = VCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.roundRect(pxOff - 6, -24, 12, 24, 3); ctx.fill(); ctx.stroke();
    }
    // Center thick black octal keying post
    ctx.fillStyle = '#1D212B';
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-11, -24, 22, 26, 5); ctx.fill(); ctx.stroke();

    // 2) Stepped Ribbed Black Bakelite Socket Base
    ctx.fillStyle = VCOL.metalDark;
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-94, -84, 188, 62, 10); ctx.fill(); ctx.stroke();
    // Base grip ribs
    ctx.fillStyle = '#343C4D';
    for (const ribY of [-72, -56, -40]) {
      ctx.fillRect(-86, ribY, 172, 6);
    }
    // Chrome lower ferrule collar
    ctx.fillStyle = '#9BA7B8';
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-84, -96, 168, 16, 4); ctx.fill(); ctx.stroke();

    // 3) Classic ST-Shaped ("Coke-Bottle" Shouldered) Vintage Glass Envelope!
    // Wide bulbous lower belly (w = ±96) tapering smoothly via iconic shoulder into narrower domed neck (w = ±62), flat chrome cap!
    const bulb = new Path2D();
    bulb.moveTo(-82, -96);
    bulb.lineTo(-96, -185);                                     // flared lower tube belly
    bulb.bezierCurveTo(-104, -270, -76, -320, -64, -365);      // classic ST stepped shoulder!
    bulb.lineTo(-64, -405);                                     // upper narrow neck
    bulb.bezierCurveTo(-64, -448, -28, -462, 0, -462);         // smooth flat-rounded tube crown (NO nipple!)
    bulb.bezierCurveTo(28, -462, 64, -448, 64, -405);
    bulb.lineTo(64, -365);
    bulb.bezierCurveTo(76, -320, 104, -270, 96, -185);
    bulb.lineTo(82, -96);
    bulb.closePath();

    // Cool clear cyan-ice glass fill (zero flesh tones!)
    const gFill = ctx.createLinearGradient(-96, 0, 96, 0);
    gFill.addColorStop(0, 'rgba(182, 218, 240, 0.48)');
    gFill.addColorStop(0.28, 'rgba(232, 246, 255, 0.25)');
    gFill.addColorStop(0.72, 'rgba(218, 238, 250, 0.22)');
    gFill.addColorStop(1, 'rgba(155, 198, 226, 0.50)');
    ctx.fillStyle = gFill;
    ctx.fill(bulb);

    // Clip all internals strictly inside the glass envelope
    ctx.save();
    ctx.clip(bulb);

    // Chrome Mercury Getter Mirror Flash inside top dome (classic signature of real vacuum tubes!)
    const getterGrad = ctx.createLinearGradient(-64, -465, 64, -385);
    getterGrad.addColorStop(0, VCOL.chromeTop);
    getterGrad.addColorStop(0.45, VCOL.chromeDark);
    getterGrad.addColorStop(0.85, '#6C788C');
    ctx.fillStyle = getterGrad;
    ctx.beginPath();
    ctx.moveTo(-66, -465); ctx.lineTo(66, -465); ctx.lineTo(66, -398);
    ctx.quadraticCurveTo(0, -378, -66, -398);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = VCOL.ink; ctx.lineWidth = 3.5; ctx.stroke();

    // Top dome specular chrome highlight arc
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(-26, -432, 16, 8, -0.35, 0, Math.PI * 2); ctx.fill();

    // Internal flared Glass Stem Pinch + glowing filament lead wires at bottom
    ctx.strokeStyle = '#7AA2BD';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, -96); ctx.quadraticCurveTo(-18, -138, -28, -148);
    ctx.lineTo(28, -148); ctx.quadraticCurveTo(18, -138, 26, -96);
    ctx.stroke();
    // Copper/orange glowing feed wires down stem
    ctx.strokeStyle = heat > 0.6 ? VCOL.orangeHot : '#C97B2B';
    ctx.lineWidth = 3.2;
    for (const lx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.moveTo(lx, -148); ctx.lineTo(lx * 0.7, -96); ctx.stroke();
    }

    // Two Vertical Metal Support Rods spanning top mica <-> bottom mica
    ctx.strokeStyle = '#8F9BB0';
    ctx.lineWidth = 4;
    for (const rxOff of [-68, 68]) {
      ctx.beginPath(); ctx.moveTo(rxOff, -388); ctx.lineTo(rxOff, -145); ctx.stroke();
    }

    // Horizontal Metallic Anode Cooling Fins sticking out sides of plate box
    ctx.fillStyle = VCOL.anodeDark;
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 3.2;
    for (let fy = -332; fy <= -180; fy += 38) {
      ctx.fillRect(-74, fy, 148, 12);
      ctx.strokeRect(-74, fy, 148, 12);
    }

    // Central Dark Gunmetal Anode Plate Chassis
    ctx.fillStyle = VCOL.anodeDark;
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-54, -354, 108, 200, 8); ctx.fill(); ctx.stroke();

    // Top & Bottom Serrated Mica Insulator Discs
    ctx.fillStyle = VCOL.mica;
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-72, -366, 144, 12, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-78, -156, 156, 12, 4); ctx.fill(); ctx.stroke();

    // Glowing Red-Orange Heater Filament Coils visible in vertical slots
    const pulse = 0.85 + 0.15 * Math.sin(t * 19);
    ctx.strokeStyle = heat > 0.65 ? VCOL.orangeHot : VCOL.orange;
    ctx.lineWidth = 6 * heat * pulse + 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = VCOL.orangeHot;
    ctx.shadowBlur = 16 * heat;
    for (const fx of [-22, 0, 22]) {
      ctx.beginPath();
      ctx.moveTo(fx, -162);
      for (let yPos = -178; yPos >= -346; yPos -= 24) {
        ctx.lineTo(fx + ((yPos % 48 === 0) ? 6 : -6), yPos);
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Bright Crisp Glass Specular Glare Streaks along ST shoulder
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-78, -135);
    ctx.quadraticCurveTo(-86, -240, -56, -355);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(76, -150);
    ctx.quadraticCurveTo(80, -225, 62, -310);
    ctx.stroke();

    ctx.restore(); // end glass clip

    // Thick outer glass ink outline
    ctx.strokeStyle = VCOL.ink;
    ctx.lineWidth = 5.5;
    ctx.stroke(bulb);

    // 4) Bully / Expressive Face mounted clearly on the dark Anode Chassis (y = -255)
    ctx.save();
    ctx.translate(0, -255);
    const eyeSep = 26;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * eyeSep, -10);
      if (expr === 'dizzy') {
        ctx.strokeStyle = VCOL.white; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, 8); ctx.moveTo(9, -8); ctx.lineTo(-9, 8); ctx.stroke();
      } else if (expr === 'shock') {
        ctx.fillStyle = VCOL.white; ctx.strokeStyle = VCOL.ink; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VCOL.ink; ctx.beginPath(); ctx.arc(lookSide * 3, -2, 4.5, 0, Math.PI * 2); ctx.fill();
      } else {
        const narrow = glare > 0.3 ? 0.68 : 0.92;
        ctx.fillStyle = glare > 0.4 ? '#FFE066' : '#FFF4CC';
        ctx.strokeStyle = VCOL.ink; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 15 * narrow, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = glare > 0.4 ? '#C41919' : VCOL.ink;
        ctx.beginPath(); ctx.arc(lookSide * 4.5, 3.5, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = VCOL.white; ctx.beginPath(); ctx.arc(lookSide * 4.5 - 1.5, 1.5, 1.8, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = glare > 0.4 ? VCOL.red : VCOL.ink;
        ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-15, side < 0 ? -15 : -8);
        ctx.lineTo(15, side < 0 ? -8 : -15);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (glare > 0.35 && expr === 'bully') {
      const flick = 0.6 + 0.4 * Math.sin(t * 28);
      ctx.strokeStyle = `rgba(232, 52, 63, ${0.88 * glare * flick})`;
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = -0.3 + i * 0.22;
        ctx.beginPath();
        ctx.moveTo(-eyeSep + Math.cos(a + 2.2) * 24, -10 + Math.sin(a + 2.2) * 24);
        ctx.lineTo(-eyeSep + Math.cos(a + 2.2) * 44, -10 + Math.sin(a + 2.2) * 44);
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(0, 24);
    if (expr === 'shock') {
      ctx.fillStyle = '#380D12'; ctx.strokeStyle = VCOL.white; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, 2, 14, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expr === 'dizzy') {
      ctx.strokeStyle = VCOL.white; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-16, 2); ctx.quadraticCurveTo(-8, -6, 0, 2); ctx.quadraticCurveTo(8, 10, 16, 2); ctx.stroke();
    } else {
      const grinOpen = glare > 0.3 ? 16 : 9;
      const gp = new Path2D();
      gp.moveTo(-26, -6); gp.quadraticCurveTo(0, 2, 26, -8);
      gp.quadraticCurveTo(22, grinOpen + 4, 0, grinOpen + 4);
      gp.quadraticCurveTo(-22, grinOpen + 4, -26, -6);
      gp.closePath();
      ctx.fillStyle = '#FFE4A3'; ctx.fill(gp);
      ctx.strokeStyle = VCOL.ink; ctx.lineWidth = 3.5; ctx.stroke(gp);
      ctx.beginPath();
      for (const tx of [-12, 0, 12]) { ctx.moveTo(tx, -2); ctx.lineTo(tx, grinOpen + 1); }
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore(); // end face

    // 5) Heat Waves & High-Voltage Sparks
    const wavePhase = t * 4.5;
    ctx.strokeStyle = `rgba(255, 90, 31, ${0.42 + 0.45 * heat})`;
    ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    for (const wx of [-48, 0, 48]) {
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        const wy = -476 - f * (52 + heat * 32);
        const wdx = wx + Math.sin(wavePhase + f * 6.5 + wx) * (7 + heat * 5);
        if (i === 0) ctx.moveTo(wdx, wy); else ctx.lineTo(wdx, wy);
      }
      ctx.stroke();
    }

    if (heat > 0.55) {
      const sp = Math.floor(t * 16);
      ctx.strokeStyle = VCOL.yellow; ctx.lineWidth = 4.5;
      for (let k = 0; k < 2; k++) {
        const side = k === 0 ? -1 : 1;
        const sy = -140 - ((sp * 37 + k * 71) % 140);
        const sx = side * (104 + ((sp * 19 + k * 41) % 24));
        ctx.beginPath();
        ctx.moveTo(sx, sy); ctx.lineTo(sx + side * 14, sy - 10);
        ctx.lineTo(sx + side * 6, sy - 20); ctx.lineTo(sx + side * 20, sy - 30);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  global.TinyVacuumTubeRig = { drawVacuumTube };
})(window);
