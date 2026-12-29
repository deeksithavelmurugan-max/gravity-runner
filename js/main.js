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
    victoryTitle: document.getElementById('victoryTitle'),
    victoryScore: document.getElementById('victoryScore'),
    victoryBest: document.getElementById('victoryBest'),
    finalScore: document.getElementById('finalScore'),
    finalBest: document.getElementById('finalBest'),
    lvl1Card: document.getElementById('lvl1Card'),
    lvl2Card: document.getElementById('lvl2Card'),
    lvl3Card: document.getElementById('lvl3Card'),
    lvl1Status: document.getElementById('lvl1Status'),
    lvl2Status: document.getElementById('lvl2Status'),
    lvl3Status: document.getElementById('lvl3Status'),
    resumeBtn: document.getElementById('resumeBtn'),
    pauseMenuBtn: document.getElementById('pauseMenuBtn'),
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    completeReplayBtn: document.getElementById('completeReplayBtn'),
    completeMenuBtn: document.getElementById('completeMenuBtn'),
    victoryNextBtn: document.getElementById('victoryNextBtn'),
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

  ui.lvl1Card.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('training');
  });

  ui.lvl2Card.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!ui.lvl2Card.disabled) game.start('endless');
  });

  ui.lvl3Card.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!ui.lvl3Card.disabled) game.start('level3');
  });

  ui.resumeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.togglePause();
  });

  ui.pauseMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.showMenu();
  });

  ui.completeReplayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('training');
  });

  ui.completeMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.showMenu();
  });

  ui.victoryNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('level3');
  });

  ui.victoryReplayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start(game.mode);
  });

  ui.victoryMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.showMenu();
  });

  ui.restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start(game.mode);
  });

  ui.nextLevelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.start('endless');
  });
});
