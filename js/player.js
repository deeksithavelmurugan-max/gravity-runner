class Player {
  constructor() {
    this.reset();
  }

  reset() {
    // Dimensions
    this.width = 30;
    this.height = 42;
    this.size = this.width; // kept for convenience

    // Position
    this.x = CONFIG.PLAYER_X;
    this.y = CONFIG.FLOOR_Y - this.height;
    this.prevY = this.y;

    // Velocity
    this.vx = 0; // player-controlled horizontal offset velocity
    this.vy = 0;

    // Horizontal movement properties
    this.maxMoveSpeed = 300;
    this.accelX = 1800;
    this.decelX = 2200;
    this.minX = 48;
    this.maxX = CONFIG.WIDTH * 0.62 - this.width;
    this.moveInput = 0;

    // Gravity & movement properties
    this.gravityDir = 1; // 1 = downward (floor), -1 = upward (ceiling)
    this.gravityForce = CONFIG.GRAVITY;
    this.maxFallSpeed = 920;
    this.flipImpulse = 120;
    this.flipCooldown = 0;
    this.flipCooldownDuration = 0.08;
    this.grounded = true;
    this.isFalling = false;

    // Animation state
    this.alive = true;
    this.runCycle = 0;
    this.visualScaleY = 1;
    this.trail = [];
  }

  flipGravity() {
    if (this.flipCooldown > 0) return false;

    this.gravityDir *= -1;
    this.flipCooldown = this.flipCooldownDuration;
    this.grounded = false;
    this.isFalling = true;

    // Reset residual vertical momentum to avoid bouncing/excessive acceleration
    this.vy = this.gravityDir * this.flipImpulse;

    // Slight nudge away from the surface to prevent immediate re-snapping/clipping
    this.y += this.gravityDir * 2;
    this.prevY = this.y;
    return true;
  }

  setMoveInput(axis) {
    this.moveInput = axis;
  }

  update(dt, worldSpeed = CONFIG.BASE_SPEED) {
    if (this.flipCooldown > 0) {
      this.flipCooldown = Math.max(0, this.flipCooldown - dt);
    }

    // Horizontal acceleration & deceleration
    if (this.moveInput !== 0) {
      this.vx += this.moveInput * this.accelX * dt;
      if (this.vx > this.maxMoveSpeed) this.vx = this.maxMoveSpeed;
      if (this.vx < -this.maxMoveSpeed) this.vx = -this.maxMoveSpeed;
    } else if (this.vx !== 0) {
      const decelStep = this.decelX * dt;
      if (Math.abs(this.vx) <= decelStep) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decelStep;
      }
    }

    this.x += this.vx * dt;
    if (this.x < this.minX) {
      this.x = this.minX;
      this.vx = 0;
    } else if (this.x > this.maxX) {
      this.x = this.maxX;
      this.vx = 0;
    }

    // Apply directional gravity with terminal velocity clamp
    this.prevY = this.y;
    this.vy += this.gravityDir * this.gravityForce * dt;
    if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;
    if (this.vy < -this.maxFallSpeed) this.vy = -this.maxFallSpeed;

    this.y += this.vy * dt;
    this.isFalling = !this.grounded && Math.sign(this.vy) === this.gravityDir;

    // Vertical boundary safety limit (allows gap fall-out detection while preventing runaway coordinates)
    const verticalLimit = 120;
    if (this.y < -verticalLimit) {
      this.y = -verticalLimit;
      this.vy = 0;
    } else if (this.y > CONFIG.HEIGHT + verticalLimit) {
      this.y = CONFIG.HEIGHT + verticalLimit;
      this.vy = 0;
    }

    // Smoothly interpolate vertical orientation for flip animation
    this.visualScaleY += (this.gravityDir - this.visualScaleY) * Math.min(1, dt * 18);

    // Advance running stride animation faster as speed increases
    if (this.grounded) {
      this.runCycle += dt * (Math.max(180, worldSpeed + this.vx * 0.4) / 28);
    } else {
      this.runCycle += dt * 4;
    }

    // Motion trail behind runner core
    this.trail.unshift({
      x: this.x + this.width * 0.5,
      y: this.y + this.height * 0.5,
      color: this.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped,
    });
    if (this.trail.length > 14) {
      this.trail.pop();
    }
  }

  getBounds() {
    return {
      left: this.x + 4,
      right: this.x + this.width - 4,
      top: this.y + 3,
      bottom: this.y + this.height - 3,
    };
  }

  draw(ctx) {
    if (!this.alive) return;
    const accent = this.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped;

    // Motion trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const point = this.trail[i];
      const alpha = (1 - i / this.trail.length) * 0.3;
      const trailSize = this.width * (1 - i / this.trail.length) * 0.72;
      ctx.fillStyle = point.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.roundRect(point.x - trailSize / 2 - i * 4, point.y - trailSize / 2, trailSize, trailSize, 6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw custom futuristic runner smoothly flipping vertically with gravity
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.scale(1, this.visualScaleY || this.gravityDir);

    const legSwing = Math.sin(this.runCycle) * 7;
    const armSwing = -legSwing * 0.7;

    // Energy jetpack thruster glow + airborne flame cone
    ctx.save();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = this.grounded ? 10 : 18;
    ctx.globalAlpha = this.grounded ? 0.55 : 0.95;
    ctx.beginPath();
    ctx.roundRect(-16, -8, 6, 12, 3);
    ctx.fill();
    if (!this.grounded) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(-16, -4);
      ctx.lineTo(-27 - Math.random() * 6, -2);
      ctx.lineTo(-16, 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Back leg
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-4 - legSwing, 19);
    ctx.stroke();

    // Front leg
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(2, 6);
    ctx.lineTo(4 + legSwing, 19);
    ctx.stroke();

    // Armored torso
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 17, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Core energy stripe on chest
    ctx.fillStyle = accent;
    ctx.fillRect(-2, -3, 6, 7);

    // Arm
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(7 + armSwing, 5);
    ctx.stroke();

    // Helmet
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(1, -14, 8, 0, Math.PI * 2);
    ctx.fill();

    // Glowing cyber visor
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(1, -17, 9, 5, 2.5);
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Crisp floating directional gravity chevron beside the player
    const arrowX = this.x - 12;
    const arrowY = this.y + this.height / 2;
    ctx.save();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    if (this.gravityDir === 1) {
      ctx.moveTo(arrowX, arrowY + 7);
      ctx.lineTo(arrowX - 5, arrowY - 3);
      ctx.lineTo(arrowX + 5, arrowY - 3);
    } else {
      ctx.moveTo(arrowX, arrowY - 7);
      ctx.lineTo(arrowX - 5, arrowY + 3);
      ctx.lineTo(arrowX + 5, arrowY + 3);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
