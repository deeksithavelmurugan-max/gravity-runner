document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const gameContainer = document.getElementById('gameContainer');

  const ui = {
    levelValue: document.getElementById('levelValue'),
    scoreValue: document.getElementById('scoreValue'),
    timeValue: document.getElementById('timeValue'),
    gravityValue: document.getElementById('gravityValue'),
    bestValue: document.getElementById('bestValue'),
    startOverlay: document.getElementById('startOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    levelCompleteOverlay: document.getElementById('levelCompleteOverlay'),
    victoryOverlay: document.getElementById('victoryOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),
    completeScore: document.getElementById('completeScore'),
    victoryScore: document.getElementById('victoryScore'),
    victoryBest: document.getElementById('victoryBest'),
    finalScore: document.getElementById('finalScore'),
    finalBest: document.getElementById('finalBest'),
    startBtn: document.getElementById('startBtn'),
    level2Btn: document.getElementById('level2Btn'),
    level3Btn: document.getElementById('level3Btn'),
    resumeBtn: document.getElementById('resumeBtn'),
    pauseMenuBtn: document.getElementById('pauseMenuBtn'),
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    victoryReplayBtn: document.getElementById('victoryReplayBtn'),
    victoryMenuBtn: document.getElementById('victoryMenuBtn'),
    restartBtn: document.getElementById('restartBtn'),
    muteBtn: document.getElementById('muteBtn'),
  };

  const audio = new AudioManager();
  ui.muteBtn.textContent = audio.muted ? '🔇' : '🔊';
  ui.muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const muted = audio.toggleMute();
    ui.muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  const input = new InputHandler(gameContainer);
  const game = new Game(canvas, ui, input, audio);

  window.addEventListener('resize', () => {
    game.resizeCanvas();
    game.render();
  });

  ui.startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('training');
  });

  ui.level2Btn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('endless');
  });

  ui.level3Btn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('level3');
  });

  ui.resumeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.togglePause();
  });

  ui.pauseMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.showMenu();
  });

  ui.victoryReplayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('training');
  });

  ui.victoryMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.showMenu();
  });

  ui.restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('training');
  });

  ui.nextLevelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('endless');
  });
});
