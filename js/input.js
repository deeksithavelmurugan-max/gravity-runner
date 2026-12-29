class InputHandler {
  constructor(targetElement) {
    this.targetElement = targetElement;
    this.actions = [];
    this.keys = new Set();
    this.bindEvents();
  }

  bindEvents() {
    this.targetElement.addEventListener('pointerdown', () => {
      const canvas = this.targetElement.querySelector('canvas');
      if (canvas) canvas.focus({ preventScroll: true });
      this.actions.push('flip');
    });

    window.addEventListener(
      'keydown',
      (e) => {
        const isSpace = e.code === 'Space' || e.key === ' ';
        const isLeft =
          e.code === 'ArrowLeft' ||
          e.code === 'KeyA' ||
          e.key === 'ArrowLeft' ||
          e.key === 'a' ||
          e.key === 'A';
        const isRight =
          e.code === 'ArrowRight' ||
          e.code === 'KeyD' ||
          e.key === 'ArrowRight' ||
          e.key === 'd' ||
          e.key === 'D';
        const isMoveKey = isLeft || isRight;
        const isFlipKey =
          isSpace ||
          ['ArrowUp', 'ArrowDown', 'KeyW'].includes(e.code) ||
          ['ArrowUp', 'ArrowDown', 'w', 'W'].includes(e.key);

        if (isMoveKey || isFlipKey) {
          e.preventDefault();
        }

        if (isLeft) {
          this.keys.add('left');
        } else if (isRight) {
          this.keys.add('right');
        } else if (isFlipKey) {
          if (!e.repeat) {
            this.actions.push('primary');
          }
        } else if (e.code === 'KeyR' && !e.repeat) {
          this.actions.push('restart');
        } else if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
          this.actions.push('pause');
        }
      },
      { passive: false }
    );

    window.addEventListener('keyup', (e) => {
      if (
        e.code === 'ArrowLeft' ||
        e.code === 'KeyA' ||
        e.key === 'ArrowLeft' ||
        e.key === 'a' ||
        e.key === 'A'
      ) {
        this.keys.delete('left');
      }
      if (
        e.code === 'ArrowRight' ||
        e.code === 'KeyD' ||
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'D'
      ) {
        this.keys.delete('right');
      }
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  getMoveAxis() {
    const left = this.keys.has('left');
    const right = this.keys.has('right');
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
