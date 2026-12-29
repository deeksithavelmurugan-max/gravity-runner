class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('gravityRunnerMuted') === 'true';
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('gravityRunnerMuted', String(this.muted));
    if (this.muted) {
      this.stopMusic();
    } else {
      this.unlock();
      this.startMusic();
    }
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.08, endFreq = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playFlip(isDown) {
    this.unlock();
    if (isDown) {
      this.playTone(520, 0.14, 'triangle', 0.11, 210);
    } else {
      this.playTone(220, 0.14, 'triangle', 0.11, 580);
    }
  }

  playOrb() {
    this.unlock();
    this.playTone(660, 0.09, 'sine', 0.09, 990);
    setTimeout(() => this.playTone(990, 0.12, 'sine', 0.07, 1320), 45);
  }

  playLand() {
    this.unlock();
    this.playTone(120, 0.06, 'sine', 0.05, 55);
  }

  playDeath() {
    this.unlock();
    this.stopMusic();
    this.playTone(240, 0.35, 'sawtooth', 0.12, 42);
    this.playTone(140, 0.4, 'square', 0.06, 30);
  }

  playLevelComplete() {
    this.unlock();
    this.stopMusic();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.1), i * 85);
    });
  }

  startMusic() {
    if (this.muted || this.musicTimer) return;
    this.unlock();
    const bassLine = [110, 110, 130.81, 98, 110, 110, 146.83, 130.81];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = bassLine[this.musicStep % bassLine.length];
      this.playTone(freq, 0.18, 'triangle', 0.032, freq * 0.96);
      this.musicStep++;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
