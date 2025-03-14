import { initState, getState, saveScore } from './gameState.js';
import { initUI, showWelcomeScreen, showGameScreen, showGameOverScreen, showInfoScreen } from './ui.js';
import { spawnSeeker, updateSeekers } from './seekers.js';
import { createIllusion, createIllusionAt } from './illusions.js';
import { placeBuildings } from './buildings.js';
import { loadHighScores, displayHighScores } from './storage.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize UI
  initUI();
  
  // Load and display high scores
  displayHighScores();
  
  // Event listeners for welcome and game over screens
  document.getElementById('start-game').addEventListener('click', startGame);
  document.getElementById('return-to-welcome').addEventListener('click', showWelcomeScreen);
  document.getElementById('info-button').addEventListener('click', showInfoScreen);
  document.getElementById('return-from-info').addEventListener('click', showWelcomeScreen);
  
  // Game actions
  document.getElementById('create-illusion').addEventListener('click', createIllusion);
  document.getElementById('suppress-knowledge').addEventListener('click', suppressKnowledge);
  document.getElementById('distract-seekers').addEventListener('click', distractSeekers);
  
  // Click on realm to create illusion
  document.getElementById('realm').addEventListener('click', (e) => {
    const state = getState();
    if (state.gameOver) return;
    
    const realm = document.getElementById('realm');
    const rect = realm.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    createIllusionAt(x, y);
  });
});

function startGame() {
  const state = initState();
  const realm = document.getElementById('realm');
  
  // Clear any previous game elements
  realm.innerHTML = '';
  
  // Place buildings in the realm
  placeBuildings(realm.clientWidth, realm.clientHeight);
  
  // Show game screen
  showGameScreen();
  
  // Start the game loop
  gameLoop();
}

function suppressKnowledge() {
  const state = getState();
  if (state.gameOver) return;
  
  let enlightenedConverted = 0;
  
  state.seekers.forEach(seeker => {
    if (seeker.enlightened) {
      seeker.enlightened = false;
      seeker.element.classList.remove('enlightened');
      seeker.element.classList.add('converted');
      enlightenedConverted++;
      state.believers++;
      state.enlightenedCount--;
    }
  });
  
  if (enlightenedConverted > 0) {
    state.stability += Math.min(enlightenedConverted * 5, 100 - state.stability);
    updateMessage(`You've suppressed knowledge in ${enlightenedConverted} enlightened seekers!`);
  } else {
    updateMessage("No enlightened seekers found to suppress knowledge.");
  }
}

function distractSeekers() {
  const state = getState();
  if (state.gameOver) return;
  
  const convertCount = Math.floor(Math.random() * 5) + 3;
  let converted = 0;
  
  // Find non-converted seekers
  const nonConverted = state.seekers.filter(s => !s.converted && !s.enlightened);
  
  // Shuffle array to randomize which seekers get converted
  const shuffled = nonConverted.sort(() => 0.5 - Math.random());
  
  // Convert up to convertCount seekers
  shuffled.slice(0, convertCount).forEach(seeker => {
    seeker.converted = true;
    seeker.element.classList.add('converted');
    converted++;
    state.believers++;
  });
  
  if (converted > 0) {
    state.stability += Math.min(converted * 2, 100 - state.stability);
    updateMessage(`You've distracted ${converted} seekers and turned them into believers!`);
  } else {
    updateMessage("No seekers were susceptible to distraction at this time.");
  }
}

function updateMessage(msg) {
  const state = getState();
  const messageElement = document.getElementById('message');
  messageElement.textContent = msg;
  
  // Sometimes show random message
  if (Math.random() < 0.2) {
    setTimeout(() => {
      messageElement.textContent = state.messages[Math.floor(Math.random() * state.messages.length)];
    }, 3000);
  }
}

function endGame(victory) {
  const state = getState();
  state.gameOver = true;
  
  // Save score
  saveScore(state.believers);
  
  let message;
  if (victory) {
    message = "Victory! Your divine illusion remains intact. The seekers will never find the truth!";
  } else {
    message = "Your realm has collapsed! Too many seekers found gnosis and your illusion has been shattered!";
  }
  
  // Show game over screen
  showGameOverScreen(message, state.believers, victory);
  
  // Update high scores display
  displayHighScores();
}

// Game loop
function gameLoop() {
  const state = getState();
  
  if (!state.gameOver) {
    updateSeekers();
    
    // Check game over condition
    if (state.stability <= 0) {
      endGame(false);
    } else if (state.believers >= 100) {
      endGame(true);
    } else {
      requestAnimationFrame(gameLoop);
    }
  }
}