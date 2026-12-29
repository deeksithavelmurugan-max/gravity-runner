class InputHandler {
  constructor(targetElement) {
    this.targetElement = targetElement;
    this.actions = [];
    this.bindEvents();
  }

  bindEvents() {
    this.targetElement.addEventListener('pointerdown', () => {
      this.actions.push('flip');
    });

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW'].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) {
          this.actions.push('primary');
        }
      } else if (e.code === 'KeyR' && !e.repeat) {
        this.actions.push('restart');
      }
    });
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
