document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const gameContainer = document.getElementById('gameContainer');

  const ui = {
    scoreValue: document.getElementById('scoreValue'),
    bestValue: document.getElementById('bestValue'),
    speedValue: document.getElementById('speedValue'),
    startOverlay: document.getElementById('startOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),
    finalScore: document.getElementById('finalScore'),
    finalBest: document.getElementById('finalBest'),
    startBtn: document.getElementById('startBtn'),
    restartBtn: document.getElementById('restartBtn'),
  };

  const input = new InputHandler(gameContainer);
  const game = new Game(canvas, ui, input);

  window.addEventListener('resize', () => {
    game.resizeCanvas();
    game.render();
  });

  ui.startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start();
  });

  ui.restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start();
  });
});
