class InputHandler {
  constructor(targetElement) {
    this.targetElement = targetElement;
    this.actions = [];
    this.keys = new Set();
    this.bindEvents();
  }

  bindEvents() {
    this.targetElement.addEventListener('pointerdown', () => {
      this.actions.push('flip');
    });

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        this.keys.add(e.code);
      } else if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW'].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) {
          this.actions.push('primary');
        }
      } else if (e.code === 'KeyR' && !e.repeat) {
        this.actions.push('restart');
      } else if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
        this.actions.push('pause');
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  getMoveAxis() {
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  consumeActions() {
    if (this.actions.length === 0) return [];
    const pending = this.actions;
    this.actions = [];
    return pending;
  }

  clear() {
    this.actions = [];
  }
}
