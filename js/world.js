class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.scrollOffset = 0;
    this.segments = [];
    this.spikes = [];
    this.lasers = [];
    this.hazardZones = [];
    this.movingBlockers = [];
    this.orbs = [];
    this.particles = [];
    this.shockwaves = [];
    this.flipFlash = { alpha: 0, color: CONFIG.COLORS.player };
    this.goal = null;
    this.level = 1;
    this.nextSpawnX = 0;

    // Deterministic starfield for futuristic atmosphere
    this.stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 97) % CONFIG.WIDTH,
      y: CONFIG.CEILING_Y + 20 + ((i * 53) % (CONFIG.FLOOR_Y - CONFIG.CEILING_Y - 40)),
      size: 1 + (i % 3),
      speed: 0.08 + (i % 4) * 0.03,
      alpha: 0.25 + (i % 5) * 0.14,
    }));

    // Safe starting runway on both floor and ceiling
    this.segments.push({ x: 0, width: 960, surface: 'floor' });
    this.segments.push({ x: 0, width: 960, surface: 'ceiling' });
    this.nextFloorX = 960;
    this.nextCeilingX = 960;
    this.lastFloorHadGap = false;
    this.lastCeilingHadGap = false;
  }

  spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 3 + Math.random() * 4,
        color,
      });
    }
  }

  spawnGravityFlipEffect(x, y, color) {
    this.spawnParticles(x, y, color, 14);
    this.shockwaves.push({
      x,
      y,
      radius: 10,
      maxRadius: 68,
      life: 0.35,
      maxLife: 0.35,
      color,
    });
    this.flipFlash = { alpha: 0.22, color };
  }

  loadTrainingStage() {
    this.reset();
    this.segments = [
      // Alternating floor sections with approachable gaps
      { x: 0, width: 220, surface: 'floor' },
      { x: 350, width: 200, surface: 'floor' },
      { x: 700, width: 260, surface: 'floor' },
      // Alternating ceiling sections covering every floor gap safely
      { x: 160, width: 250, surface: 'ceiling' },
      { x: 500, width: 260, surface: 'ceiling' },
    ];
    this.spikes = [
      { x: 430, surface: 'floor', size: 26 },
      { x: 615, surface: 'ceiling', size: 26 },
    ];
    this.orbs = [
      { x: 150, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 285, y: CONFIG.CEILING_Y + 52, r: 9 },
      { x: 495, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 685, y: CONFIG.CEILING_Y + 52, r: 9 },
    ];
    this.goal = { x: 875, y: CONFIG.FLOOR_Y - 84, width: 36, height: 84 };
  }

  loadLevel2Intro() {
    this.reset();
    this.segments = [
      // Floor sequence with tighter pads
      { x: 0, width: 320, surface: 'floor' },
      { x: 480, width: 170, surface: 'floor' },
      { x: 820, width: 200, surface: 'floor' },
      { x: 1180, width: 220, surface: 'floor' },
      // Ceiling sequence covering gaps with tighter transitions
      { x: 260, width: 270, surface: 'ceiling' },
      { x: 620, width: 240, surface: 'ceiling' },
      { x: 990, width: 250, surface: 'ceiling' },
    ];
    this.spikes = [
      { x: 390, surface: 'ceiling', size: 26 },
      { x: 560, surface: 'floor', size: 26 },
      { x: 920, surface: 'floor', size: 26 },
    ];
    this.hazardZones = [
      { x: 690, width: 90, surface: 'ceiling' },
      { x: 1240, width: 90, surface: 'floor' },
    ];
    this.lasers = [
      // Alternating laser gates requiring precise floor/ceiling switches (always leaves safe lane opposite)
      { x: 640, y1: CONFIG.FLOOR_Y - 120, y2: CONFIG.FLOOR_Y, width: 10 },
      { x: 1090, y1: CONFIG.CEILING_Y, y2: CONFIG.CEILING_Y + 125, width: 10 },
    ];
    this.movingBlockers = [
      {
        axis: 'y',
        x: 750,
        y: CONFIG.CEILING_Y + 70,
        width: 28,
        height: 64,
        speed: 205,
        dir: 1,
        minY: CONFIG.CEILING_Y + 14,
        maxY: CONFIG.FLOOR_Y - 78,
      },
      {
        axis: 'x',
        x: 1110,
        anchorX: 1110,
        offsetX: 0,
        minOffset: -60,
        maxOffset: 60,
        y: CONFIG.CEILING_Y + (CONFIG.FLOOR_Y - CONFIG.CEILING_Y) * 0.5 - 15,
        width: 68,
        height: 30,
        speed: 175,
        dir: -1,
      },
    ];
    this.orbs = [
      { x: 210, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 330, y: CONFIG.CEILING_Y + 52, r: 9 },
      { x: 540, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 750, y: CONFIG.CEILING_Y + 52, r: 9 },
    ];
    this.goal = { x: 890, y: CONFIG.FLOOR_Y - 84, width: 36, height: 84 };
    this.nextFloorX = 1400;
    this.nextCeilingX = 1240;
    this.lastFloorHadGap = false;
    this.lastCeilingHadGap = false;
  }

  loadLevel3Intro() {
    this.reset();
    this.level = 3;
    this.segments = [
      // Safe entry runway
      { x: 0, width: 280, surface: 'floor' },
      { x: 220, width: 240, surface: 'ceiling', disappearing: true, phase: 0, period: 3.2 },
      { x: 460, width: 190, surface: 'floor' },
      { x: 640, width: 220, surface: 'ceiling', disappearing: true, phase: 1.4, period: 3.0 },
      { x: 860, width: 210, surface: 'floor', disappearing: true, phase: 0.7, period: 3.0 },
      { x: 1050, width: 260, surface: 'ceiling' },
      { x: 1220, width: 220, surface: 'floor' },
    ];
    this.spikes = [
      { x: 520, surface: 'floor', size: 26 },
      { x: 1130, surface: 'ceiling', size: 26 },
      { x: 1320, surface: 'floor', size: 26 },
    ];
    this.hazardZones = [
      { x: 700, width: 84, surface: 'ceiling' },
      { x: 920, width: 84, surface: 'floor' },
    ];
    this.lasers = [
      { x: 400, y1: CONFIG.FLOOR_Y - 135, y2: CONFIG.FLOOR_Y, width: 10 },
      { x: 820, y1: CONFIG.CEILING_Y, y2: CONFIG.CEILING_Y + 135, width: 10 },
      { x: 1200, y1: CONFIG.FLOOR_Y - 130, y2: CONFIG.FLOOR_Y, width: 10 },
    ];
    this.movingBlockers = [
      {
        axis: 'y',
        x: 610,
        y: CONFIG.CEILING_Y + 60,
        width: 26,
        height: 62,
        speed: 265,
        dir: 1,
        minY: CONFIG.CEILING_Y + 12,
        maxY: CONFIG.FLOOR_Y - 76,
      },
      {
        axis: 'x',
        x: 980,
        anchorX: 980,
        offsetX: 0,
        minOffset: -70,
        maxOffset: 70,
        y: CONFIG.CEILING_Y + (CONFIG.FLOOR_Y - CONFIG.CEILING_Y) * 0.5 - 15,
        width: 68,
        height: 28,
        speed: 230,
        dir: -1,
      },
    ];
    this.orbs = [
      { x: 200, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 340, y: CONFIG.CEILING_Y + 52, r: 9 },
      { x: 560, y: CONFIG.FLOOR_Y - 52, r: 9 },
      { x: 760, y: CONFIG.CEILING_Y + 52, r: 9 },
    ];
    this.goal = { x: 890, y: CONFIG.FLOOR_Y - 84, width: 36, height: 84 };
    this.nextFloorX = 1440;
    this.nextCeilingX = 1310;
    this.lastFloorHadGap = false;
    this.lastCeilingHadGap = false;
  }

  ensureSegments() {
    while (this.nextFloorX < CONFIG.WIDTH + 400) {
      const allowGap = !this.lastCeilingHadGap && !this.lastFloorHadGap;
      const gap = allowGap && Math.random() < 0.45 ? 140 + Math.random() * 110 : 0;
      const width = 220 + Math.random() * 240;
      const startX = this.nextFloorX + gap;
      this.segments.push({ x: startX, width, surface: 'floor' });
      this.lastFloorHadGap = gap > 0;

      if (gap === 0 && width > 280) {
        const roll = Math.random();
        if (roll < 0.35) {
          this.spikes.push({ x: startX + width * 0.5, surface: 'floor', size: 28 });
        } else if (roll < 0.55) {
          this.hazardZones.push({ x: startX + width * 0.32, width: 88, surface: 'floor' });
        } else if (roll < 0.72) {
          this.lasers.push({ x: startX + width * 0.55, y1: CONFIG.FLOOR_Y - 120, y2: CONFIG.FLOOR_Y, width: 10 });
        } else if (roll < 0.9) {
          const isVertical = Math.random() < 0.55;
          if (isVertical) {
            this.movingBlockers.push({
              axis: 'y',
              x: startX + width * 0.55,
              y: CONFIG.CEILING_Y + 80,
              width: 28,
              height: 64,
              speed: 165 + Math.random() * 85,
              dir: Math.random() < 0.5 ? 1 : -1,
              minY: CONFIG.CEILING_Y + 14,
              maxY: CONFIG.FLOOR_Y - 78,
            });
          } else {
            this.movingBlockers.push({
              axis: 'x',
              x: startX + width * 0.5,
              anchorX: startX + width * 0.5,
              offsetX: 0,
              minOffset: -65,
              maxOffset: 65,
              y: CONFIG.CEILING_Y + (CONFIG.FLOOR_Y - CONFIG.CEILING_Y) * 0.5 - 16,
              width: 68,
              height: 30,
              speed: 140 + Math.random() * 75,
              dir: Math.random() < 0.5 ? 1 : -1,
            });
          }
        }
      }
      if (Math.random() < 0.55) {
        this.orbs.push({ x: startX + width * 0.4, y: CONFIG.FLOOR_Y - 58, r: 9 });
      }

      this.nextFloorX = startX + width;
    }

    while (this.nextCeilingX < CONFIG.WIDTH + 400) {
      const allowGap = !this.lastFloorHadGap && !this.lastCeilingHadGap;
      const gap = allowGap && Math.random() < 0.45 ? 140 + Math.random() * 110 : 0;
      const width = 220 + Math.random() * 240;
      const startX = this.nextCeilingX + gap;
      this.segments.push({ x: startX, width, surface: 'ceiling' });
      this.lastCeilingHadGap = gap > 0;

      if (gap === 0 && width > 280) {
        const roll = Math.random();
        if (roll < 0.35) {
          this.spikes.push({ x: startX + width * 0.5, surface: 'ceiling', size: 28 });
        } else if (roll < 0.55) {
          this.hazardZones.push({ x: startX + width * 0.36, width: 88, surface: 'ceiling' });
        } else if (roll < 0.72) {
          this.lasers.push({ x: startX + width * 0.45, y1: CONFIG.CEILING_Y, y2: CONFIG.CEILING_Y + 120, width: 10 });
        }
      }
      if (Math.random() < 0.55) {
        this.orbs.push({ x: startX + width * 0.6, y: CONFIG.CEILING_Y + 58, r: 9 });
      }

      this.nextCeilingX = startX + width;
    }
  }

  update(dt, speed) {
    this.scrollOffset += speed * dt;
    this.nextFloorX -= speed * dt;
    this.nextCeilingX -= speed * dt;

    for (const seg of this.segments) {
      seg.x -= speed * dt;
      if (seg.disappearing) {
        seg.phase = ((seg.phase || 0) + dt) % (seg.period || 3.2);
        const ratio = seg.phase / (seg.period || 3.2);
        // Active for 70% of cycle (warning blink in last 20%), gone for 30%
        seg.active = ratio < 0.7;
        seg.warning = ratio >= 0.5 && ratio < 0.7;
      } else {
        seg.active = true;
        seg.warning = false;
      }
    }
    for (const spike of this.spikes) spike.x -= speed * dt;
    for (const laser of this.lasers) laser.x -= speed * dt;
    for (const hz of this.hazardZones) hz.x -= speed * dt;
    for (const orb of this.orbs) orb.x -= speed * dt;

    for (const mb of this.movingBlockers) {
      if (mb.axis === 'y') {
        mb.x -= speed * dt;
        mb.y += mb.dir * mb.speed * dt;
        if (mb.y <= mb.minY) {
          mb.y = mb.minY;
          mb.dir = 1;
        } else if (mb.y >= mb.maxY) {
          mb.y = mb.maxY;
          mb.dir = -1;
        }
      } else {
        mb.anchorX -= speed * dt;
        mb.offsetX += mb.dir * mb.speed * dt;
        if (mb.offsetX <= mb.minOffset) {
          mb.offsetX = mb.minOffset;
          mb.dir = 1;
        } else if (mb.offsetX >= mb.maxOffset) {
          mb.offsetX = mb.maxOffset;
          mb.dir = -1;
        }
        mb.x = mb.anchorX + mb.offsetX;
      }
    }

    this.segments = this.segments.filter((s) => s.x + s.width > -50);
    this.spikes = this.spikes.filter((s) => s.x + s.size > -50);
    this.lasers = this.lasers.filter((l) => l.x + l.width > -50);
    this.hazardZones = this.hazardZones.filter((h) => h.x + h.width > -50);
    this.movingBlockers = this.movingBlockers.filter((mb) => mb.x + mb.width > -120);
    this.orbs = this.orbs.filter((o) => o.x + o.r > -50);

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const sw of this.shockwaves) {
      sw.life -= dt;
      const progress = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.radius = 10 + (sw.maxRadius - 10) * progress;
    }
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);

    if (this.flipFlash.alpha > 0) {
      this.flipFlash.alpha = Math.max(0, this.flipFlash.alpha - dt * 0.9);
    }

    if (!this.goal) {
      this.ensureSegments();
    }
  }

  drawBackground(ctx) {
    // Deep futuristic sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
    bg.addColorStop(0, CONFIG.COLORS.skyTop);
    bg.addColorStop(0.5, CONFIG.COLORS.skyMid);
    bg.addColorStop(1, CONFIG.COLORS.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Subtle ambient horizon band
    const horizon = ctx.createLinearGradient(0, CONFIG.HEIGHT * 0.3, 0, CONFIG.HEIGHT * 0.7);
    horizon.addColorStop(0, 'rgba(34, 211, 238, 0)');
    horizon.addColorStop(0.5, CONFIG.COLORS.horizonGlow);
    horizon.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, CONFIG.HEIGHT * 0.25, CONFIG.WIDTH, CONFIG.HEIGHT * 0.5);

    // Parallax starfield / data motes
    for (const star of this.stars) {
      const sx = ((star.x - this.scrollOffset * star.speed) % CONFIG.WIDTH + CONFIG.WIDTH) % CONFIG.WIDTH;
      ctx.fillStyle = CONFIG.COLORS.star;
      ctx.globalAlpha = star.alpha;
      ctx.fillRect(sx, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;

    // Far skyline silhouettes (slow parallax)
    const farSpan = 120;
    const farOffset = -(this.scrollOffset * 0.14) % farSpan;
    ctx.fillStyle = CONFIG.COLORS.skylineFar;
    for (let i = -1; i < Math.ceil(CONFIG.WIDTH / farSpan) + 2; i++) {
      const bx = farOffset + i * farSpan;
      const seed = Math.abs(Math.floor(this.scrollOffset * 0.14 / farSpan) + i);
      const bh = 90 + (seed * 37) % 130;
      const bw = 64 + (seed * 19) % 44;
      const by = CONFIG.FLOOR_Y - bh;
      ctx.fillRect(bx, by, bw, bh);

      // Lit window strips
      ctx.fillStyle = seed % 2 === 0 ? CONFIG.COLORS.windowCyan : CONFIG.COLORS.windowViolet;
      for (let wy = by + 16; wy < CONFIG.FLOOR_Y - 24; wy += 22) {
        ctx.fillRect(bx + 10, wy, bw - 20, 3);
      }
      ctx.fillStyle = CONFIG.COLORS.skylineFar;
    }

    // Mid-ground structural pillars (medium parallax)
    const pillarSpan = 260;
    const pillarOffset = -(this.scrollOffset * 0.28) % pillarSpan;
    for (let x = pillarOffset - pillarSpan; x < CONFIG.WIDTH + pillarSpan; x += pillarSpan) {
      ctx.fillStyle = CONFIG.COLORS.skylineMid;
      ctx.fillRect(x, CONFIG.CEILING_Y, 26, CONFIG.FLOOR_Y - CONFIG.CEILING_Y);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(x + 12, CONFIG.CEILING_Y, 2, CONFIG.FLOOR_Y - CONFIG.CEILING_Y);
    }

    // Subtle parallax tech grid
    ctx.strokeStyle = CONFIG.COLORS.grid;
    ctx.lineWidth = 1;
    const gridSize = 48;
    const offsetX = -(this.scrollOffset * 0.42) % gridSize;
    for (let x = offsetX; x < CONFIG.WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONFIG.HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CONFIG.HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.WIDTH, y);
      ctx.stroke();
    }
  }

  drawPlatforms(ctx) {
    for (const seg of this.segments) {
      if (seg.disappearing && seg.active === false) {
        // Faint dashed outline where disappearing platform will return
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 2;
        const y = seg.surface === 'floor' ? CONFIG.FLOOR_Y : 0;
        ctx.strokeRect(seg.x, y + 2, seg.width, CONFIG.PLATFORM_THICKNESS - 4);
        ctx.restore();
        continue;
      }

      const isFloor = seg.surface === 'floor';
      const y = isFloor ? CONFIG.FLOOR_Y : 0;
      const edgeColor = seg.warning
        ? '#f43f5e'
        : isFloor
        ? CONFIG.COLORS.platformEdge
        : CONFIG.COLORS.platformEdgeAlt;

      if (seg.warning) {
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(performance.now() * 0.02));
      }

      // Base body
      ctx.fillStyle = CONFIG.COLORS.platform;
      ctx.fillRect(seg.x, y, seg.width, CONFIG.PLATFORM_THICKNESS);

      // Recessed metallic panels & vertical ribs
      ctx.fillStyle = CONFIG.COLORS.platformPanel;
      for (let px = seg.x + 14; px < seg.x + seg.width - 24; px += 64) {
        const panelW = Math.min(44, seg.x + seg.width - 14 - px);
        if (panelW > 8) {
          const panelY = isFloor ? y + 14 : y + 10;
          ctx.fillRect(px, panelY, panelW, CONFIG.PLATFORM_THICKNESS - 24);
          ctx.fillStyle = CONFIG.COLORS.platformRib;
          ctx.fillRect(px + panelW - 2, y + 6, 2, CONFIG.PLATFORM_THICKNESS - 12);
          ctx.fillStyle = CONFIG.COLORS.platformPanel;
        }
      }

      // Soft neon edge glow into the corridor
      const glow = isFloor
        ? ctx.createLinearGradient(0, CONFIG.FLOOR_Y - 14, 0, CONFIG.FLOOR_Y)
        : ctx.createLinearGradient(0, CONFIG.CEILING_Y, 0, CONFIG.CEILING_Y + 14);
      glow.addColorStop(0, isFloor ? 'rgba(34, 211, 238, 0)' : 'rgba(168, 85, 247, 0.25)');
      glow.addColorStop(1, isFloor ? 'rgba(34, 211, 238, 0.25)' : 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(seg.x, isFloor ? CONFIG.FLOOR_Y - 14 : CONFIG.CEILING_Y, seg.width, 14);

      // Crisp glowing neon rail
      ctx.save();
      ctx.shadowColor = edgeColor;
      ctx.shadowBlur = 10;
      ctx.fillStyle = edgeColor;
      const edgeY = isFloor ? CONFIG.FLOOR_Y : CONFIG.CEILING_Y - 4;
      ctx.fillRect(seg.x, edgeY, seg.width, 4);
      ctx.restore();
      if (seg.warning) {
        ctx.restore();
      }
    }
  }

  draw(ctx) {
    this.drawBackground(ctx);
    this.drawPlatforms(ctx);

    // Dangerous electrified platform sections
    for (const hz of this.hazardZones) {
      const hy = hz.surface === 'floor' ? CONFIG.FLOOR_Y - 6 : CONFIG.CEILING_Y;
      ctx.save();
      ctx.shadowColor = CONFIG.COLORS.spikeGlow;
      ctx.shadowBlur = 10;
      ctx.fillStyle = CONFIG.COLORS.spike;
      ctx.fillRect(hz.x, hy, hz.width, 6);
      ctx.fillStyle = '#fde047';
      for (let sx = hz.x + 6; sx < hz.x + hz.width - 8; sx += 16) {
        ctx.fillRect(sx, hy + 1, 7, 4);
      }
      ctx.restore();
    }

    // Vertical laser barriers with subtle pulsing beam
    const blink = 0.72 + Math.sin(this.scrollOffset * 0.04) * 0.28;
    for (const laser of this.lasers) {
      ctx.save();
      ctx.shadowColor = CONFIG.COLORS.spikeGlow;
      ctx.shadowBlur = 14 * blink;
      ctx.globalAlpha = blink;
      ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
      ctx.fillRect(laser.x, laser.y1, laser.width, laser.y2 - laser.y1);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(laser.x + 3, laser.y1, laser.width - 6, laser.y2 - laser.y1);
      ctx.globalAlpha = 1;
      // Emitter caps
      ctx.fillStyle = '#475569';
      ctx.fillRect(laser.x - 4, laser.y1 - 4, laser.width + 8, 8);
      ctx.fillRect(laser.x - 4, laser.y2 - 4, laser.width + 8, 8);
      ctx.restore();
    }

    // Moving blockers (vertical & horizontal patrolling barriers)
    for (const mb of this.movingBlockers) {
      ctx.save();
      ctx.shadowColor = 'rgba(249, 115, 22, 0.55)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(mb.x, mb.y, mb.width, mb.height, 6);
      ctx.fill();
      ctx.stroke();

      // Inner warning core
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(mb.x + 6, mb.y + 6, mb.width - 12, mb.height - 12);
      ctx.restore();
    }

    // Spikes with glow and base plate
    for (const spike of this.spikes) {
      ctx.save();
      ctx.shadowColor = CONFIG.COLORS.spikeGlow;
      ctx.shadowBlur = 12;
      ctx.fillStyle = CONFIG.COLORS.spike;
      ctx.beginPath();
      if (spike.surface === 'floor') {
        ctx.moveTo(spike.x, CONFIG.FLOOR_Y);
        ctx.lineTo(spike.x + spike.size / 2, CONFIG.FLOOR_Y - spike.size);
        ctx.lineTo(spike.x + spike.size, CONFIG.FLOOR_Y);
      } else {
        ctx.moveTo(spike.x, CONFIG.CEILING_Y);
        ctx.lineTo(spike.x + spike.size / 2, CONFIG.CEILING_Y + spike.size);
        ctx.lineTo(spike.x + spike.size, CONFIG.CEILING_Y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Energy orbs with pulsing outer ring
    const pulse = 1 + Math.sin(this.scrollOffset * 0.015) * 0.18;
    for (const orb of this.orbs) {
      ctx.save();
      ctx.strokeStyle = CONFIG.COLORS.orbGlow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 1.45 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowColor = CONFIG.COLORS.orb;
      ctx.shadowBlur = 14;
      ctx.fillStyle = CONFIG.COLORS.orb;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shockwave rings on gravity flip
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle energy flash overlay on gravity flip
    if (this.flipFlash.alpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flipFlash.alpha;
      ctx.fillStyle = this.flipFlash.color;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
      ctx.restore();
    }

    // Training stage goal portal
    if (this.goal) {
      const g = this.goal;
      const gPulse = 0.7 + Math.sin(performance.now() * 0.008) * 0.3;
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 18 * gPulse;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(g.x, g.y, g.width, g.height, 10);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOAL', g.x + g.width / 2, g.y - 10);
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    this.drawWarnings(ctx);
  }

  drawWarnings(ctx) {
    const lookAhead = 340;
    const pulse = 0.45 + 0.55 * Math.abs(Math.sin(performance.now() * 0.01));

    const drawMarker = (y, color) => {
      const mx = CONFIG.WIDTH - 24;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;

      // Warning triangle pointing left (incoming)
      ctx.beginPath();
      ctx.moveTo(mx - 12, y);
      ctx.lineTo(mx + 8, y - 10);
      ctx.lineTo(mx + 8, y + 10);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', mx + 2, y + 0.5);
      ctx.restore();
    };

    for (const spike of this.spikes) {
      if (spike.x > CONFIG.WIDTH - 8 && spike.x < CONFIG.WIDTH + lookAhead) {
        const y = spike.surface === 'floor' ? CONFIG.FLOOR_Y - 22 : CONFIG.CEILING_Y + 22;
        drawMarker(y, CONFIG.COLORS.spike);
      }
    }

    for (const hz of this.hazardZones) {
      if (hz.x > CONFIG.WIDTH - 8 && hz.x < CONFIG.WIDTH + lookAhead) {
        const y = hz.surface === 'floor' ? CONFIG.FLOOR_Y - 18 : CONFIG.CEILING_Y + 18;
        drawMarker(y, '#facc15');
      }
    }

    for (const laser of this.lasers) {
      if (laser.x > CONFIG.WIDTH - 8 && laser.x < CONFIG.WIDTH + lookAhead) {
        drawMarker((laser.y1 + laser.y2) / 2, CONFIG.COLORS.spike);
      }
    }

    for (const mb of this.movingBlockers) {
      if (mb.x > CONFIG.WIDTH - 8 && mb.x < CONFIG.WIDTH + lookAhead) {
        drawMarker(mb.y + mb.height / 2, '#f97316');
      }
    }
  }
}
