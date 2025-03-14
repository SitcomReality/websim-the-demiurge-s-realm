function initUI() {
  // Initialize UI elements
  updateUI();
}

function updateUI() {
  const state = getState();
  const stabilityValue = document.getElementById('stability-value');
  const believersValue = document.getElementById('believers-value');
  
  if (state) {
    stabilityValue.textContent = Math.max(0, Math.floor(state.stability));
    believersValue.textContent = state.believers;
  }
}

function showWelcomeScreen() {
  document.getElementById('welcome-screen').classList.remove('hidden');
  document.getElementById('game-container').classList.add('hidden');
  document.getElementById('game-over-screen').classList.add('hidden');
  document.getElementById('info-screen').classList.add('hidden');
}

function showGameScreen() {
  document.getElementById('welcome-screen').classList.add('hidden');
  document.getElementById('game-container').classList.remove('hidden');
  document.getElementById('game-over-screen').classList.add('hidden');
  document.getElementById('info-screen').classList.add('hidden');
  
  // Set initial message
  document.getElementById('message').textContent = "You are the Demiurge. Prevent the seekers from finding gnosis!";
}

function showGameOverScreen(message, score, victory) {
  document.getElementById('welcome-screen').classList.add('hidden');
  document.getElementById('game-container').classList.add('hidden');
  document.getElementById('game-over-screen').classList.remove('hidden');
  document.getElementById('info-screen').classList.add('hidden');
  
  document.getElementById('game-over-title').textContent = victory ? "Victory!" : "Game Over";
  document.getElementById('game-over-message').textContent = message;
  document.getElementById('final-score').textContent = score;
}

function showInfoScreen() {
  document.getElementById('welcome-screen').classList.add('hidden');
  document.getElementById('game-container').classList.add('hidden');
  document.getElementById('game-over-screen').classList.add('hidden');
  document.getElementById('info-screen').classList.remove('hidden');
}

function getState() {
  return window.state || null;
}

export { initUI, updateUI, showWelcomeScreen, showGameScreen, showGameOverScreen, showInfoScreen };