function loadHighScores() {
  return JSON.parse(localStorage.getItem('highScores')) || [];
}

function displayHighScores() {
  const scores = loadHighScores();
  const scoresList = document.getElementById('high-scores-list');
  
  // Clear previous scores
  scoresList.innerHTML = '';
  
  if (scores.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No scores yet. Be the first!';
    scoresList.appendChild(li);
  } else {
    scores.forEach((score, index) => {
      const li = document.createElement('li');
      li.textContent = `${index + 1}. ${score} believers`;
      scoresList.appendChild(li);
    });
  }
}

export { loadHighScores, displayHighScores };