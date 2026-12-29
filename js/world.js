class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.scrollOffset = 0;
    this.segments = [];
    this.spikes = [];
    this.orbs = [];
    this.particles = [];
    this.nextSpawnX = 0;

    // Safe starting runway on both floor and ceiling
    this.segments.push({ x: 0, width: 1100, surface: 'floor' });
    this.segments.push({ x: 0, width: 1100, surface: 'ceiling' });
    this.nextFloorX = 1100;
    this.nextCeilingX = 1100;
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

  ensureSegments() {
    while (this.nextFloorX < CONFIG.WIDTH + 400) {
      const gap = Math.random() < 0.35 ? 110 + Math.random() * 90 : 0;
      const width = 220 + Math.random() * 260;
      const startX = this.nextFloorX + gap;
      this.segments.push({ x: startX, width, surface: 'floor' });

      if (gap === 0 && width > 280 && Math.random() < 0.45) {
        const spikeX = startX + width * 0.5;
        this.spikes.push({ x: spikeX, surface: 'floor', size: 28 });
      }
      if (Math.random() < 0.55) {
        this.orbs.push({ x: startX + width * 0.4, y: CONFIG.FLOOR_Y - 58, r: 9 });
      }

      this.nextFloorX = startX + width;
    }

    while (this.nextCeilingX < CONFIG.WIDTH + 400) {
      const gap = Math.random() < 0.35 ? 110 + Math.random() * 90 : 0;
      const width = 220 + Math.random() * 260;
      const startX = this.nextCeilingX + gap;
      this.segments.push({ x: startX, width, surface: 'ceiling' });

      if (gap === 0 && width > 280 && Math.random() < 0.45) {
        const spikeX = startX + width * 0.5;
        this.spikes.push({ x: spikeX, surface: 'ceiling', size: 28 });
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

    for (const seg of this.segments) seg.x -= speed * dt;
    for (const spike of this.spikes) spike.x -= speed * dt;
    for (const orb of this.orbs) orb.x -= speed * dt;

    this.segments = this.segments.filter((s) => s.x + s.width > -50);
    this.spikes = this.spikes.filter((s) => s.x + s.size > -50);
    this.orbs = this.orbs.filter((o) => o.x + o.r > -50);

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    this.ensureSegments();
  }

  draw(ctx) {
    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
    bg.addColorStop(0, CONFIG.COLORS.skyTop);
    bg.addColorStop(1, CONFIG.COLORS.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Subtle parallax grid
    ctx.strokeStyle = CONFIG.COLORS.grid;
    ctx.lineWidth = 1;
    const gridSize = 48;
    const offsetX = -(this.scrollOffset * 0.4) % gridSize;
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

    // Platforms
    for (const seg of this.segments) {
      const y = seg.surface === 'floor' ? CONFIG.FLOOR_Y : 0;
      ctx.fillStyle = CONFIG.COLORS.platform;
      ctx.fillRect(seg.x, y, seg.width, CONFIG.PLATFORM_THICKNESS);

      ctx.fillStyle = CONFIG.COLORS.platformEdge;
      const edgeY = seg.surface === 'floor' ? CONFIG.FLOOR_Y : CONFIG.CEILING_Y - 4;
      ctx.fillRect(seg.x, edgeY, seg.width, 4);
    }

    // Spikes
    ctx.fillStyle = CONFIG.COLORS.spike;
    for (const spike of this.spikes) {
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
    }

    // Energy orbs
    for (const orb of this.orbs) {
      ctx.save();
      ctx.shadowColor = CONFIG.COLORS.orb;
      ctx.shadowBlur = 12;
      ctx.fillStyle = CONFIG.COLORS.orb;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
}
