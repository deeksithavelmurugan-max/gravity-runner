class Game {
  constructor(canvas, ui, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;
    this.input = input;

    this.player = new Player();
    this.world = new World();

    this.state = 'idle'; // 'idle' | 'playing' | 'gameover'
    this.score = 0;
    this.bonusScore = 0;
    this.bestScore = Number(localStorage.getItem('gravityRunnerBest') || 0);
    this.speed = CONFIG.BASE_SPEED;
    this.lastTime = 0;
    this.rafId = null;

    this.ui.bestValue.textContent = this.bestScore;
    this.resizeCanvas();
    this.render();
    this.startLoop();
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingWidth = Math.round(CONFIG.WIDTH * dpr);
    const backingHeight = Math.round(CONFIG.HEIGHT * dpr);

    if (this.canvas.width !== backingWidth || this.canvas.height !== backingHeight) {
      this.canvas.width = backingWidth;
      this.canvas.height = backingHeight;
    }

    // Keep all drawing in consistent logical coordinates (CONFIG.WIDTH x CONFIG.HEIGHT)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    this.input.clear();
    this.player.reset();
    this.world.reset();
    this.score = 0;
    this.bonusScore = 0;
    this.speed = CONFIG.BASE_SPEED;
    this.state = 'playing';

    this.ui.startOverlay.classList.remove('visible');
    this.ui.gameOverOverlay.classList.remove('visible');

    this.startLoop();
  }

  processInput() {
    this.player.setMoveInput(this.input.getMoveAxis());

    const actions = this.input.consumeActions();
    for (const action of actions) {
      if (action === 'primary') {
        if (this.state === 'idle' || this.state === 'gameover') {
          this.start();
        } else if (this.state === 'playing') {
          this.flipGravity();
        }
      } else if (action === 'flip' && this.state === 'playing') {
        this.flipGravity();
      } else if (action === 'restart' && this.state !== 'idle') {
        this.start();
      }
    }
  }

  flipGravity() {
    if (this.state !== 'playing') return;
    this.player.flipGravity();
    const color = this.player.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped;
    this.world.spawnGravityFlipEffect(
      this.player.x + this.player.width / 2,
      this.player.y + this.player.height / 2,
      color
    );
  }

  endRun() {
    this.state = 'gameover';
    this.world.spawnParticles(
      this.player.x + this.player.size / 2,
      this.player.y + this.player.size / 2,
      CONFIG.COLORS.spike,
      20
    );

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('gravityRunnerBest', String(this.bestScore));
    }

    this.ui.bestValue.textContent = this.bestScore;
    this.ui.finalScore.textContent = this.score;
    this.ui.finalBest.textContent = this.bestScore;
    this.ui.gameOverOverlay.classList.add('visible');
  }

  resolvePlatformCollisions() {
    const p = this.player;
    const center = p.x + p.width * 0.5;
    p.grounded = false;

    for (const seg of this.world.segments) {
      const overlapsX = center >= seg.x && center <= seg.x + seg.width;
      if (!overlapsX) continue;

      if (seg.surface === 'floor' && p.gravityDir === 1 && p.y + p.height >= CONFIG.FLOOR_Y && p.y < CONFIG.FLOOR_Y + 24) {
        p.y = CONFIG.FLOOR_Y - p.height;
        p.vy = 0;
        p.grounded = true;
      }
      if (seg.surface === 'ceiling' && p.gravityDir === -1 && p.y <= CONFIG.CEILING_Y && p.y + p.height > CONFIG.CEILING_Y - 24) {
        p.y = CONFIG.CEILING_Y;
        p.vy = 0;
        p.grounded = true;
      }
    }
  }

  checkHazardsAndOrbs() {
    const bounds = this.player.getBounds();

    // Fell into a gap
    if (this.player.y > CONFIG.HEIGHT + 40 || this.player.y + this.player.height < -40) {
      this.endRun();
      return;
    }

    // Spikes
    for (const spike of this.world.spikes) {
      const sLeft = spike.x + 5;
      const sRight = spike.x + spike.size - 5;
      const sTop = spike.surface === 'floor' ? CONFIG.FLOOR_Y - spike.size + 6 : CONFIG.CEILING_Y;
      const sBottom = spike.surface === 'floor' ? CONFIG.FLOOR_Y : CONFIG.CEILING_Y + spike.size - 6;

      if (bounds.right > sLeft && bounds.left < sRight && bounds.bottom > sTop && bounds.top < sBottom) {
        this.endRun();
        return;
      }
    }

    // Orbs
    this.world.orbs = this.world.orbs.filter((orb) => {
      const dx = (bounds.left + bounds.right) / 2 - orb.x;
      const dy = (bounds.top + bounds.bottom) / 2 - orb.y;
      const dist = Math.hypot(dx, dy);
      if (dist < orb.r + 18) {
        this.bonusScore += 25;
        this.world.spawnParticles(orb.x, orb.y, CONFIG.COLORS.orb, 10);
        return false;
      }
      return true;
    });
  }

  detectCollisions() {
    if (this.state !== 'playing') return;
    this.resolvePlatformCollisions();
    this.checkHazardsAndOrbs();
  }

  update(dt) {
    if (this.state !== 'playing') {
      this.world.update(dt, this.state === 'idle' ? 120 : 0);
      return;
    }

    this.speed = Math.min(CONFIG.MAX_SPEED, this.speed + CONFIG.SPEED_RAMP * dt);
    this.world.update(dt, this.speed);
    this.player.update(dt, this.speed);

    this.score = Math.floor(this.world.scrollOffset / 18) + this.bonusScore;
    this.ui.scoreValue.textContent = this.score;
    this.ui.speedValue.textContent = `${(this.speed / CONFIG.BASE_SPEED).toFixed(1)}x`;
  }

  render() {
    this.world.draw(this.ctx);
    this.player.draw(this.ctx);
  }

  loop(timestamp) {
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTime) / 1000));
    this.lastTime = timestamp;

    this.processInput();
    this.update(dt);
    this.detectCollisions();
    this.render();

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}
