class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.PLAYER_X;
    this.size = CONFIG.PLAYER_SIZE;
    this.y = CONFIG.FLOOR_Y - this.size;
    this.vy = 0;
    this.gravityDir = 1; // 1 = down, -1 = up
    this.grounded = true;
    this.trail = [];
  }

  flipGravity() {
    this.gravityDir *= -1;
    this.grounded = false;
    this.vy = this.gravityDir * 140;
  }

  update(dt) {
    this.vy += this.gravityDir * CONFIG.GRAVITY * dt;
    this.y += this.vy * dt;

    this.trail.unshift({
      x: this.x + this.size * 0.5,
      y: this.y + this.size * 0.5,
      color: this.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped,
    });
    if (this.trail.length > 14) {
      this.trail.pop();
    }
  }

  getBounds() {
    return {
      left: this.x + 3,
      right: this.x + this.size - 3,
      top: this.y + 3,
      bottom: this.y + this.size - 3,
    };
  }

  draw(ctx) {
    // Motion trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const point = this.trail[i];
      const alpha = (1 - i / this.trail.length) * 0.35;
      const size = this.size * (1 - i / this.trail.length) * 0.8;
      ctx.fillStyle = point.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.roundRect(point.x - size / 2 - i * 4, point.y - size / 2, size, size, 6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Runner body
    const color = this.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.size, this.size, 8);
    ctx.fill();
    ctx.restore();

    // Glowing eye/visor showing gravity direction
    ctx.fillStyle = '#0f172a';
    const eyeY = this.gravityDir === 1 ? this.y + 18 : this.y + 8;
    ctx.beginPath();
    ctx.roundRect(this.x + 14, eyeY, 14, 7, 3);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(this.x + 21, eyeY + 2, 4, 3);
  }
}
