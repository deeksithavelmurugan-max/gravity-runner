class Game {
  constructor(canvas, ui, input, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;
    this.input = input;
    this.audio = audio;

    this.player = new Player();
    this.world = new World();

    this.state = 'idle'; // 'idle' | 'dying' | 'playing' | 'gameover'
    this.mode = 'training'; // 'training' | 'endless'
    this.score = 0;
    this.bonusScore = 0;
    this.flipCombo = 0;
    this.flipComboTimer = 0;
    this.timeRemaining = 60;
    this.deathTimer = 0;
    this.bestScore = Number(localStorage.getItem('gravityRunnerBest') || 0);
    this.progress = this.loadProgress();
    this.speed = CONFIG.BASE_SPEED;
    this.lastTime = 0;
    this.rafId = null;

    this.ui.bestValue.textContent = this.bestScore;
    this.updateLevelCards();
    this.resizeCanvas();
    this.render();
    this.startLoop();
  }

  loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem('gravityRunnerProgress'));
      if (saved && saved.unlocked && saved.completed) return saved;
    } catch {}
    return {
      unlocked: { 1: true, 2: false, 3: false },
      completed: { 1: false, 2: false, 3: false },
    };
  }

  saveProgress() {
    localStorage.setItem('gravityRunnerProgress', JSON.stringify(this.progress));
    this.updateLevelCards();
  }

  updateLevelCards() {
    const cards = [
      { num: 1, el: this.ui.lvl1Card, status: this.ui.lvl1Status },
      { num: 2, el: this.ui.lvl2Card, status: this.ui.lvl2Status },
      { num: 3, el: this.ui.lvl3Card, status: this.ui.lvl3Status },
    ];
    for (const c of cards) {
      if (!c.el || !c.status) continue;
      const unlocked = Boolean(this.progress.unlocked[c.num]);
      const completed = Boolean(this.progress.completed[c.num]);
      c.el.disabled = !unlocked;
      c.el.classList.toggle('completed', completed);
      c.status.textContent = completed ? 'COMPLETED ✓' : unlocked ? 'UNLOCKED' : '🔒 LOCKED';
    }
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

  start(mode = 'training') {
    const levelNum = mode === 'level3' ? 3 : mode === 'endless' ? 2 : 1;
    if (!this.progress.unlocked[levelNum]) {
      return;
    }

    this.input.clear();
    this.mode = mode;
    this.player.reset();
    if (mode === 'training') {
      this.world.loadTrainingStage();
      this.player.x = 90;
      this.player.maxX = CONFIG.WIDTH - 48 - this.player.width;
      this.speed = 0;
      this.timeRemaining = 0;
    } else if (mode === 'level3') {
      this.world.loadLevel3Intro();
      this.player.x = 90;
      this.player.maxX = CONFIG.WIDTH - 48 - this.player.width;
      this.speed = 0;
      this.timeRemaining = 45;
    } else {
      this.world.loadLevel2Intro();
      this.player.x = 90;
      this.player.maxX = CONFIG.WIDTH - 48 - this.player.width;
      this.speed = 0;
      this.timeRemaining = 60;
    }
    this.score = 0;
    this.bonusScore = 0;
    this.flipCombo = 0;
    this.flipComboTimer = 0;
    this.state = 'playing';

    this.updateHUD();
    this.hideAllOverlays();
    if (this.canvas) this.canvas.focus({ preventScroll: true });

    if (this.audio) this.audio.startMusic();
    this.startLoop();
  }

  completeLevel1() {
    if (this.state !== 'playing') return;
    this.state = 'complete';
    this.player.alive = false;
    if (this.audio) this.audio.playLevelComplete();

    const g = this.world.goal;
    this.world.spawnGravityFlipEffect(g.x + g.width / 2, g.y + g.height / 2, '#22d3ee');
    this.world.spawnParticles(g.x + g.width / 2, g.y + g.height / 2, CONFIG.COLORS.orb, 18);

    this.bonusScore += 200;
    this.score = this.bonusScore;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('gravityRunnerBest', String(this.bestScore));
    }

    this.progress.completed[1] = true;
    this.progress.unlocked[2] = true;
    this.saveProgress();

    this.ui.scoreValue.textContent = this.score;
    this.ui.bestValue.textContent = this.bestScore;
    this.ui.completeScore.textContent = this.score;
    this.ui.levelCompleteOverlay.classList.add('visible');
  }

  hideAllOverlays() {
    this.ui.startOverlay.classList.remove('visible');
    this.ui.pauseOverlay.classList.remove('visible');
    this.ui.levelCompleteOverlay.classList.remove('visible');
    this.ui.victoryOverlay.classList.remove('visible');
    this.ui.gameOverOverlay.classList.remove('visible');
  }

  showMenu() {
    this.input.clear();
    this.state = 'idle';
    this.mode = 'training';
    this.score = 0;
    this.bonusScore = 0;
    this.timeRemaining = 60;
    this.player.reset();
    this.world.reset();
    if (this.audio) this.audio.stopMusic();
    this.updateHUD();
    this.hideAllOverlays();
    this.ui.startOverlay.classList.add('visible');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.ui.pauseOverlay.classList.add('visible');
      if (this.audio) this.audio.stopMusic();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.ui.pauseOverlay.classList.remove('visible');
      if (this.audio) this.audio.startMusic();
    }
  }

  showVictory() {
    if (this.state !== 'playing') return;
    this.state = 'victory';
    this.player.alive = false;
    if (this.audio) this.audio.playLevelComplete();

    this.bonusScore += 500;
    this.score = Math.floor(this.world.scrollOffset / 18) + this.bonusScore;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('gravityRunnerBest', String(this.bestScore));
    }

    if (this.mode === 'level3') {
      this.progress.completed[3] = true;
      this.ui.victoryTitle.textContent = 'FINAL VICTORY!';
      this.ui.victoryNextBtn.style.display = 'none';
    } else {
      this.progress.completed[2] = true;
      this.progress.unlocked[3] = true;
      this.ui.victoryTitle.textContent = 'LEVEL 2 COMPLETE!';
      this.ui.victoryNextBtn.style.display = 'inline-block';
    }
    this.saveProgress();

    this.ui.bestValue.textContent = this.bestScore;
    this.ui.victoryScore.textContent = this.score;
    this.ui.victoryBest.textContent = this.bestScore;
    this.hideAllOverlays();
    this.ui.victoryOverlay.classList.add('visible');
  }

  processInput() {
    this.player.setMoveInput(this.input.getMoveAxis());

    const actions = this.input.consumeActions();
    for (const action of actions) {
      if (action === 'pause') {
        this.togglePause();
      } else if (action === 'primary') {
        if (this.state === 'idle' || this.state === 'gameover' || this.state === 'victory') {
          this.start(this.mode);
        } else if (this.state === 'complete') {
          this.start('endless');
        } else if (this.state === 'playing') {
          this.flipGravity();
        }
      } else if (action === 'flip' && this.state === 'playing') {
        this.flipGravity();
      } else if (action === 'restart' && (this.state === 'playing' || this.state === 'paused' || this.state === 'gameover' || this.state === 'victory')) {
        this.start(this.mode);
      }
    }
  }

  flipGravity() {
    if (this.state !== 'playing') return;
    if (!this.player.flipGravity()) return;

    // Gravity switch sequence combo bonus
    if (this.flipComboTimer > 0) {
      this.flipCombo = Math.min(5, this.flipCombo + 1);
      this.bonusScore += this.flipCombo * 10;
    } else {
      this.flipCombo = 1;
    }
    this.flipComboTimer = 2.5;

    const color = this.player.gravityDir === 1 ? CONFIG.COLORS.player : CONFIG.COLORS.playerFlipped;
    if (this.audio) this.audio.playFlip(this.player.gravityDir === 1);
    this.world.spawnGravityFlipEffect(
      this.player.x + this.player.width / 2,
      this.player.y + this.player.height / 2,
      color
    );
  }

  endRun() {
    if (this.state !== 'playing') return;
    this.state = 'dying';
    this.deathTimer = 0.4;
    this.player.alive = false;
    if (this.audio) this.audio.playDeath();

    const cx = this.player.x + this.player.width / 2;
    const cy = this.player.y + this.player.height / 2;
    this.world.spawnGravityFlipEffect(cx, cy, CONFIG.COLORS.spike);
    this.world.spawnParticles(cx, cy, CONFIG.COLORS.orb, 16);

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('gravityRunnerBest', String(this.bestScore));
    }

    this.ui.bestValue.textContent = this.bestScore;
    this.ui.finalScore.textContent = this.score;
    this.ui.finalBest.textContent = this.bestScore;
  }

  resolvePlatformCollisions() {
    const p = this.player;
    const pLeft = p.x + 4;
    const pRight = p.x + p.width - 4;
    const prevTop = p.prevY;
    const prevBottom = p.prevY + p.height;
    const currTop = p.y;
    const currBottom = p.y + p.height;

    p.grounded = false;

    for (const seg of this.world.segments) {
      if (seg.disappearing && seg.active === false) continue;
      const overlapsX = pRight > seg.x && pLeft < seg.x + seg.width;
      if (!overlapsX) continue;

      if (seg.surface === 'floor') {
        // Normal gravity: swept landing on top of floor segment
        if (
          p.gravityDir === 1 &&
          p.vy >= 0 &&
          prevBottom <= CONFIG.FLOOR_Y + 8 &&
          currBottom >= CONFIG.FLOOR_Y
        ) {
          p.y = CONFIG.FLOOR_Y - p.height;
          p.vy = 0;
          p.grounded = true;
          p.isFalling = false;
        }
      } else if (seg.surface === 'ceiling') {
        // Reversed gravity: swept landing on underside of ceiling segment
        if (
          p.gravityDir === -1 &&
          p.vy <= 0 &&
          prevTop >= CONFIG.CEILING_Y - 8 &&
          currTop <= CONFIG.CEILING_Y
        ) {
          p.y = CONFIG.CEILING_Y;
          p.vy = 0;
          p.grounded = true;
          p.isFalling = false;
        }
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

    // Dangerous platform sections
    for (const hz of this.world.hazardZones) {
      const hTop = hz.surface === 'floor' ? CONFIG.FLOOR_Y - 8 : CONFIG.CEILING_Y;
      const hBottom = hz.surface === 'floor' ? CONFIG.FLOOR_Y + 2 : CONFIG.CEILING_Y + 8;

      if (bounds.right > hz.x + 2 && bounds.left < hz.x + hz.width - 2 && bounds.bottom > hTop && bounds.top < hBottom) {
        this.endRun();
        return;
      }
    }

    // Laser barriers
    for (const laser of this.world.lasers) {
      if (
        bounds.right > laser.x + 2 &&
        bounds.left < laser.x + laser.width - 2 &&
        bounds.bottom > laser.y1 &&
        bounds.top < laser.y2
      ) {
        this.endRun();
        return;
      }
    }

    // Moving blockers
    for (const mb of this.world.movingBlockers) {
      if (
        bounds.right > mb.x + 2 &&
        bounds.left < mb.x + mb.width - 2 &&
        bounds.bottom > mb.y + 2 &&
        bounds.top < mb.y + mb.height - 2
      ) {
        this.endRun();
        return;
      }
    }

    // Level goal portal (all levels)
    if (this.world.goal) {
      const g = this.world.goal;
      if (
        bounds.right > g.x &&
        bounds.left < g.x + g.width &&
        bounds.bottom > g.y &&
        bounds.top < g.y + g.height
      ) {
        if (this.mode === 'training') {
          this.completeLevel1();
        } else {
          this.showVictory();
        }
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
        if (this.audio) this.audio.playOrb();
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

  updateHUD() {
    this.ui.levelValue.textContent =
      this.mode === 'training' ? 'LVL 1' : this.mode === 'level3' ? 'LVL 3' : 'LVL 2';
    this.ui.scoreValue.textContent = this.score;
    this.ui.timeValue.textContent =
      this.mode === 'training' ? '∞' : `${Math.max(0, this.timeRemaining).toFixed(1)}s`;
    this.ui.timeValue.className = `hud-value ${
      this.mode !== 'training' && this.timeRemaining <= 10 ? 'hud-time-low' : ''
    }`;

    const isDown = this.player.gravityDir === 1;
    this.ui.gravityValue.textContent = isDown ? '↓ DOWN' : '↑ UP';
    this.ui.gravityValue.className = `hud-value ${isDown ? 'hud-grav-down' : 'hud-grav-up'}`;
  }

  rewardAvoidedObstacles() {
    const pLeft = this.player.x;
    const check = (items, getRight) => {
      for (const item of items) {
        if (!item.passed && getRight(item) < pLeft) {
          item.passed = true;
          this.bonusScore += 15;
        }
      }
    };
    check(this.world.spikes, (s) => s.x + s.size);
    check(this.world.hazardZones, (h) => h.x + h.width);
    check(this.world.lasers, (l) => l.x + l.width);
    check(this.world.movingBlockers, (m) => m.x + m.width);
  }

  update(dt) {
    if (this.state === 'dying') {
      this.world.update(dt, 0);
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) {
        this.state = 'gameover';
        this.ui.gameOverOverlay.classList.add('visible');
      }
      return;
    }

    if (this.state !== 'playing') {
      this.world.update(dt, this.state === 'idle' ? 120 : 0);
      return;
    }

    if (this.flipComboTimer > 0) {
      this.flipComboTimer = Math.max(0, this.flipComboTimer - dt);
      if (this.flipComboTimer === 0) this.flipCombo = 0;
    }

    if (this.mode === 'training') {
      this.world.update(dt, 0);
      this.player.update(dt, 0);
      this.rewardAvoidedObstacles();
      this.score = this.bonusScore;
      this.updateHUD();
      return;
    }

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.endRun();
      return;
    }

    // Manual player movement only (no automatic world scrolling)
    this.world.update(dt, 0);
    this.player.update(dt, 0);
    this.rewardAvoidedObstacles();

    this.score = Math.floor(Math.max(0, this.player.x - 90) / 4) + this.bonusScore;
    this.updateHUD();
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
