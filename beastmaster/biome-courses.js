// Course rules and scenery for rounds after the Classic Arena.
const BeastmasterBiomes = (() => {
  const themes = ['industrial', 'jungle', 'snow', 'lava', 'sky', 'underwater'];
  const names = {
    industrial: 'CLASSIC ARENA', jungle: 'JUNGLE RUINS', snow: 'SNOWY HARBOR',
    lava: 'FLOOR IS LAVA', sky: 'SKY FORTRESS', underwater: 'UNDERWATER'
  };
  const colors = {
    jungle: [0x163c38, 0x38634d, 0x244936, 0x86a950, 0x9cc76a],
    snow: [0x29486b, 0x7197b1, 0x47647d, 0xa8d7eb, 0xc4efff],
    lava: [0x392337, 0x754237, 0x49343d, 0xb86b42, 0xffa34b],
    sky: [0x304577, 0x799bc8, 0x465c86, 0x8e9fc9, 0xc7d8f7],
    underwater: [0x103450, 0x22617a, 0x18465e, 0x548e9b, 0x74dbd5]
  };
  function forRound(round) {
    if (round >= 13) return themes[1 + (round - 13) % 5];
    return themes[Math.floor(Math.max(0, round - 1) / 2) % themes.length];
  }
  function specialTitle(round, biome) {
    if (round < 16 || round % 4 !== 0 || biome === 'underwater') return null;
    return ['JUMP / CLIME CHALLENGE', 'SPRINT ROUND', 'OBSTACLE FINALE'][Math.floor(round / 4 - 4) % 3];
  }
  function initialize(scene) {
    scene.vines = [];
    scene.vents = [];
    scene.airStations = [];
    scene.attachedVine = null;
    scene.vineCooldown = 0;
    scene.vineLaunchTimer = 0;
    scene.jumpCharge = false;
    scene.air = 6.5;
    scene.airCapacity = 6.5;
    scene.wasAtAirStation = false;
    document.getElementById('touch-down').classList.toggle('hidden',
      scene.biome !== 'jungle' && scene.biome !== 'underwater');
    document.getElementById('touch-jump').innerHTML =
      scene.biome === 'underwater' ? 'SWIM UP' : 'JUMP /<br>CLIME';
  }
  function backdrop(scene) {
    const [sky, far, dark, mid, light] = colors[scene.biome];
    const bg = scene.add.graphics().setScrollFactor(0.08).setDepth(-20);
    bg.fillGradientStyle(sky, sky, far, far, 1);
    bg.fillRect(0, 0, 14000, 720);
    const scenery = scene.add.graphics().setScrollFactor(0.28).setDepth(-19);
    for (let x = -60; x < 10000; x += 72) {
      const h = 75 + ((x * 31 + 9000) % 125);
      if (scene.biome === 'jungle') {
        scenery.fillStyle(dark, 1);
        scenery.fillRect(x + 24, 470 - h, 15, h + 180);
        scenery.fillRect(x, 455 - h, 68, 30);
        scenery.fillStyle(mid, 1);
        scenery.fillRect(x + 7, 449 - h, 48, 12);
      } else if (scene.biome === 'snow' || scene.biome === 'lava') {
        const peak = 460 - h;
        scenery.fillStyle(dark, 1);
        scenery.fillTriangle(x - 70, 520, x + 32, peak, x + 125, 520);
        scenery.fillStyle(light, 1);
        scenery.fillTriangle(x + 5, peak + 52, x + 32, peak, x + 60, peak + 52);
      } else if (scene.biome === 'sky') {
        scenery.fillStyle(light, 0.72);
        scenery.fillRect(x, 150 + h % 110, 65, 12);
        scenery.fillRect(x + 12, 140 + h % 110, 35, 12);
        scenery.fillStyle(dark, 0.75);
        scenery.fillTriangle(x - 20, 545, x + 35, 470 - h / 3, x + 90, 545);
      } else {
        scenery.fillStyle(dark, 0.8);
        scenery.fillRect(x + 20, 490 - h, 12, h + 160);
        scenery.fillStyle(mid, 1);
        scenery.fillRect(x + 5, 480 - h, 10, h + 80);
        scenery.fillStyle(light, 0.65);
        scenery.fillCircle(x + 48, 170 + h, 4);
        scenery.fillCircle(x + 53, 151 + h, 6);
      }
    }
    const near = scene.add.graphics().setScrollFactor(0.48).setDepth(-18);
    near.fillStyle(dark, 0.85);
    near.fillRect(0, 555, 10000, 165);
    for (let x = 0; x < 10000; x += 48) {
      const height = 12 + (x * 7 % 55);
      near.fillStyle(mid, 0.8);
      near.fillRect(x, 555 - height, 19, height);
      near.fillStyle(light, 0.65);
      near.fillRect(x, 551 - height, 19, 5);
    }
  }
  function decorate(scene) {
    if (scene.biome === 'industrial') return;
    const [, , , mid, light] = colors[scene.biome];
    const trim = scene.add.graphics().setDepth(2);
    scene.staticPlatforms.getChildren().forEach(tile => {
      tile.setTint(mid);
      const w = tile.displayWidth, h = tile.displayHeight;
      trim.fillStyle(light, 0.95);
      trim.fillRect(tile.x - w / 2, tile.y - h / 2, w, Math.min(5, h));
    });
  }
  function build(scene, round, helpers) {
    const { addTriangle, addMegaThruster, addCourseSign, addMovingFerry, buildFinishSection } = helpers;
    const tier = Math.min(1, (round - 2) / 11);
    const rng = createRoundRNG(round);
    if (round >= 16 && round % 4 === 0 && scene.biome !== 'underwater') {
      const kind = Math.floor(round / 4 - 4) % 3;
      return buildSpecial(scene, kind, helpers);
    }
    if (scene.biome === 'underwater') {
      let x = 650;
      for (let i = 0; i < 5; i++) {
        const y = i % 2 ? 490 : 350;
        addAirStation(scene, x, y);
        if (i === 1 || i === 3) addMegaThruster(x + 100, y, i === 1 ? 1 : 2);
        else addTriangle(x + 100, y);
        for (let j = 1; j <= 5; j++) {
          const tx = x + j * 165;
          const ty = Math.round(420 + Math.sin(j * 1.7 + i) * 90);
          addTriangle(tx, ty);
        }
        scene.createPlatform(x + 300, 550, 96, 64);
        scene.createPlatform(x + 650, 235, 96, 32);
        x += Math.round(1050 + tier * 150);
      }
      return buildFinishSection(x - 500);
    }
    let end = 504, lastY = 500;
    for (let i = 0; i < 8; i++) {
      let gap = Math.round(90 + tier * 65 + rng() * 24);
      let y = Math.round(460 + Math.sin(i * 1.7 + round) * (15 + 12 * tier));
      let width = i % 3 === 2 ? 192 : Math.round((160 - tier * 48) / 32) * 32;
      if (scene.biome === 'jungle' && i % 3 !== 2) gap = Math.round(270 + 30 * tier);
      if (scene.biome === 'sky' && i % 2 === 1) gap = Math.round(265 + 25 * tier);
      const x = end + gap;
      scene.createPlatform(x, y, width, i % 3 === 2 ? 160 : 32);
      if ((scene.biome === 'jungle' || (round >= 13 && i === 3)) && i % 3 !== 2) {
        addVine(scene, end + gap * 0.38, 275 + 20 * (i % 2), y);
        addVine(scene, end + gap * 0.75, 335 + 15 * (i % 2), y);
      }
      if (scene.biome === 'sky' && gap > 250) {
        const tri = addTriangle(end + 115, lastY - 92);
        tri.jumpCharge = true;
        tri.setTint(0x67e8f9);
        scene.add.text(tri.x, tri.y - 28, '+JUMP', {
          fontFamily: 'monospace', fontSize: '11px', color: '#67e8f9',
          stroke: '#090d16', strokeThickness: 3
        }).setOrigin(0.5);
      }
      if ((scene.biome === 'lava' || (round >= 13 && i === 4)) && i % 3 === 1) addVent(scene, x + 35, y);
      if (scene.biome === 'sky' && i % 3 === 2) {
        addMovingFerry(x + 25, x + width - 25, y - 80, i);
      }
      if (i === 1 || i === 5) addMegaThruster(x + width - 38, y - 43, i === 1 ? 1 : 2);
      else addTriangle(x + width * 0.65, y - 43);
      if (i === 0) addCourseSign(x + width / 2, y - 105, names[scene.biome], '#fde047');
      end = x + width;
      lastY = y;
    }
    return buildFinishSection(end + 95);
  }
  function buildSpecial(scene, kind, helpers) {
    const { addTriangle, addMegaThruster, addCourseSign, addMovingFerry,
      addClimbRope, createTreadmill, buildFinishSection } = helpers;
    const titles = ['JUMP / CLIME CHALLENGE', 'SPRINT ROUND', 'OBSTACLE FINALE'];
    addCourseSign(435, 380, titles[kind], '#fde047');
    let end = 504;
    if (kind === 0) {
      document.getElementById('touch-down').classList.remove('hidden');
    }
    for (let i = 0; i < 6; i++) {
      const x = end + 75;
      if (kind === 0) {
        scene.createPlatform(x, 490, 192, 160);
        scene.createPlatform(x + 80, 300, 128, 32);
        addClimbRope(x + 64, 300, 490);
        if (i === 1 || i === 4) addMegaThruster(x + 155, 257, i === 1 ? 1 : 2);
        else addTriangle(x + 155, 257);
        end = x + 208;
      } else if (kind === 1) {
        createTreadmill(x, 470, 8, -75);
        if (i === 1 || i === 4) addMegaThruster(x + 210, 427, i === 1 ? 1 : 2);
        else addTriangle(x + 180, 427);
        end = x + 256;
      } else {
        scene.createPlatform(x, 470, 160, 160);
        if (i % 3 === 0) {
          addVine(scene, end + 38, 300, 470);
          document.getElementById('touch-down').classList.remove('hidden');
        } else if (i % 3 === 1) {
          addMovingFerry(x + 20, x + 140, 390, i);
        } else {
          addVent(scene, x + 35, 470);
        }
        if (i === 1 || i === 4) addMegaThruster(x + 120, 427, i === 1 ? 1 : 2);
        else addTriangle(x + 110, 427);
        end = x + 160;
      }
    }
    return buildFinishSection(end + 85);
  }
  function addVine(scene, x, length, deckY) {
    const y = deckY - 22 - length;
    const gfx = scene.add.graphics().setDepth(8);
    scene.vines.push({ x, y, length, gfx, phase: x * 0.017, angle: 0, angularSpeed: 0 });
    document.getElementById('touch-down').classList.remove('hidden');
  }
  function addVent(scene, x, y) {
    scene.vents.push({ x, y, gfx: scene.add.graphics().setDepth(9), phase: x * 0.01, cooldown: 0 });
  }
  function addAirStation(scene, x, y) {
    const g = scene.add.graphics().setDepth(6);
    g.fillStyle(0x0f2940, 1);
    g.fillRoundedRect(x - 20, y - 27, 40, 54, 8);
    g.fillStyle(0x38bdf8, 1);
    g.fillRoundedRect(x - 15, y - 22, 30, 44, 6);
    g.fillStyle(0xa5f3fc, 1);
    g.fillRect(x - 9, y - 15, 5, 25);
    scene.add.text(x, y - 40, 'AIR', {
      fontFamily: 'monospace', fontSize: '14px', color: '#a5f3fc',
      stroke: '#0f2940', strokeThickness: 4
    }).setOrigin(0.5).setDepth(7);
    scene.airStations.push({ x, y });
  }
  function createHUD(scene) {
    if (scene.biome === 'sky') {
      scene.chargeText = scene.add.text(22, 94, '', {
        fontFamily: '"Press Start 2P", monospace', fontSize: '9px', color: '#67e8f9',
        backgroundColor: '#090d16', padding: { x: 8, y: 6 }
      });
      scene.hudContainer.add(scene.chargeText);
    }
    if (scene.biome !== 'underwater') return;
    const bg = scene.add.graphics();
    bg.fillStyle(0x090d16, 0.9);
    bg.fillRoundedRect(10, 89, 430, 38, 6);
    scene.hudContainer.add(bg);
    scene.airText = scene.add.text(22, 99, '', {
      fontFamily: '"Press Start 2P", monospace', fontSize: '10px', color: '#a5f3fc'
    });
    scene.hudContainer.add(scene.airText);
    scene.airBar = scene.add.graphics();
    scene.hudContainer.add(scene.airBar);
    scene.airDirection = scene.add.text(22, 132, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#a5f3fc',
      backgroundColor: '#090d16', padding: { x: 6, y: 3 }
    });
    scene.hudContainer.add(scene.airDirection);
  }
  function update(scene, dt) {
    scene.vineCooldown = Math.max(0, scene.vineCooldown - dt);
    scene.vineLaunchTimer = Math.max(0, scene.vineLaunchTimer - dt);
    if (scene.player.body.blocked.down && !scene.attachedVine) scene.jumpCharge = false;
    if (scene.chargeText) scene.chargeText.setText(scene.jumpCharge ? 'EXTRA JUMP READY' : 'CYAN TRIANGLE: EXTRA JUMP');
    scene.vines.forEach(v => {
      const t = scene.elapsedTime * 1.9 + v.phase;
      v.angle = Math.sin(t) * 0.8;
      v.angularSpeed = Math.cos(t) * 1.9 * 0.8;
      const ex = v.x + Math.sin(v.angle) * v.length;
      const ey = v.y + Math.cos(v.angle) * v.length;
      const g = v.gfx;
      g.clear();
      g.lineStyle(7, 0x355b31, 1);
      g.strokeLineShape(new Phaser.Geom.Line(v.x, v.y, ex, ey));
      g.lineStyle(3, 0x9abe58, 1);
      g.strokeLineShape(new Phaser.Geom.Line(v.x - 2, v.y, ex - 2, ey));
      g.fillStyle(0x78a84b, 1);
      for (let k = 1; k <= 5; k++) {
        const f = k / 6;
        g.fillRect(v.x + (ex - v.x) * f + (k % 2 ? 2 : -9), v.y + (ey - v.y) * f, 8, 5);
      }
    });
    scene.vents.forEach(v => {
      v.cooldown = Math.max(0, v.cooldown - dt);
      const phase = (scene.elapsedTime + v.phase) % 3.6;
      const active = phase > 2.8, warning = phase > 2.2;
      const g = v.gfx;
      g.clear();
      g.fillStyle(0x572e26, 1);
      g.fillRect(v.x - 18, v.y - 7, 36, 7);
      g.fillStyle(warning ? 0xfacc15 : 0xf97316, 1);
      g.fillRect(v.x - 12, v.y - 9, 24, 4);
      if (active) {
        g.fillStyle(0xf97316, 0.95);
        g.fillTriangle(v.x - 13, v.y - 8, v.x + 13, v.y - 8, v.x, v.y - 65);
        g.fillStyle(0xfacc15, 1);
        g.fillTriangle(v.x - 6, v.y - 8, v.x + 6, v.y - 8, v.x, v.y - 40);
        if (!v.cooldown && Math.abs(scene.player.x - v.x) < 20 &&
            scene.player.y > v.y - 75 && scene.player.y < v.y + 10) {
          scene.player.setVelocityY(-400);
          v.cooldown = 1;
        }
      }
    });
    if (scene.biome === 'underwater') {
      scene.air = Math.max(0, scene.air - dt);
      const atStation = scene.airStations.some(s =>
        Phaser.Math.Distance.Between(scene.player.x, scene.player.y, s.x, s.y) < 40);
      if (atStation && !scene.wasAtAirStation && scene.air < scene.airCapacity - 0.3) {
        scene.spawnPopupText(scene.player.x, scene.player.y - 34, 'AIR FULL!', '#a5f3fc');
      }
      if (atStation) {
        scene.air = scene.airCapacity;
      }
      scene.wasAtAirStation = atStation;
      const next = scene.airStations.find(s => s.x > scene.player.x + 40);
      scene.airDirection.setText(next
        ? 'NEXT AIR → ' + Math.round(next.x - scene.player.x) + ' px'
        : 'SWIM TO FINISH →');
      if (scene.air <= 0) scene.triggerWaterWipeout();
      const low = scene.air <= 2.2;
      scene.airText.setText('AIR ' + scene.air.toFixed(1) + 's');
      scene.airText.setColor(low ? '#fb7185' : '#a5f3fc');
      scene.airBar.clear();
      scene.airBar.fillStyle(0x1e293b, 1);
      scene.airBar.fillRect(145, 101, 260, 12);
      scene.airBar.fillStyle(low ? 0xfb7185 : 0x38bdf8, 1);
      scene.airBar.fillRect(145, 101, 260 * scene.air / scene.airCapacity, 12);
    }
  }
  function move(scene, input, dt) {
    const p = scene.player;
    if (scene.biome === 'underwater') {
      p.body.setAllowGravity(false);
      const speed = scene.air <= 2.2 ? 145 : (scene.boostTimer > 0 ? 340 : 270);
      const dx = Number(input.right) - Number(input.left);
      const dy = Number(input.down) - Number(input.up);
      const norm = dx && dy ? Math.SQRT1_2 : 1;
      p.setVelocity(dx * speed * norm, dy * speed * norm);
      if (dx) p.setFlipX(dx < 0);
      p.setTexture(input.up || input.down || dx ? 'player_run1' : 'player_idle');
      return true;
    }
    if (scene.attachedVine) {
      const grip = scene.attachedVine, v = grip.vine;
      if (input.jumpJustPressed) {
        scene.attachedVine = null;
        scene.vineCooldown = 0.35;
        scene.vineLaunchTimer = 0.35;
        p.body.setAllowGravity(true);
        const tangent = Math.cos(v.angle) * v.angularSpeed * grip.length;
        const direction = Number(input.right) - Number(input.left);
        p.setVelocity(Phaser.Math.Clamp(tangent + direction * 150, -410, 410), -360);
        scene.jumpBufferTimer = 0;
        return true;
      }
      grip.length = Phaser.Math.Clamp(grip.length + (Number(input.down) - Number(input.up)) * 150 * dt,
        v.length * 0.28, v.length);
      const x = v.x + Math.sin(v.angle) * grip.length;
      const y = v.y + Math.cos(v.angle) * grip.length + 18;
      p.body.reset(x, y);
      p.body.setAllowGravity(false);
      p.setTexture('player_climb');
      return true;
    }
    if (scene.vineCooldown <= 0 && (input.up || input.jumpJustPressed)) {
      for (const v of scene.vines) {
        const sx = Math.sin(v.angle), sy = Math.cos(v.angle);
        const length = Phaser.Math.Clamp((p.x - v.x) * sx + (p.y - 18 - v.y) * sy,
          v.length * 0.28, v.length);
        const distance = Phaser.Math.Distance.Between(p.x, p.y - 18, v.x + sx * length, v.y + sy * length);
        if (distance < 33) {
          scene.attachedVine = { vine: v, length };
          p.body.setAllowGravity(false);
          p.setVelocity(0, 0);
          scene.jumpBufferTimer = 0;
          return true;
        }
      }
    }
    return false;
  }
  return { forRound, specialTitle, names, initialize, backdrop, decorate, build, createHUD, update, move };
})();
