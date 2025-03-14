let state;

function initState() {
  state = {
    stability: 100,
    believers: 0,
    seekers: [],
    illusions: [],
    buildings: [],
    enlightenedCount: 0,
    gameOver: false,
    tickRate: 60,
    seekerSpawnRate: 3000,
    lastSeekerSpawn: 0,
    messages: [
      "The unbelievers grow in number. Create more illusions!",
      "Someone is spreading knowledge of the true reality. Suppress it!",
      "Your power depends on the believers. Distract the seekers!",
      "The veil between realities grows thin. Strengthen your illusions!",
      "The divine spark within some seekers grows brighter. Act quickly!"
    ]
  };
  
  return state;
}

function getState() {
  return state;
}

function saveScore(score) {
  let scores = JSON.parse(localStorage.getItem('highScores')) || [];
  scores.push(score);
  scores.sort((a, b) => b - a); // Sort high to low
  scores = scores.slice(0, 5); // Keep only top 5
  localStorage.setItem('highScores', JSON.stringify(scores));
}

export { initState, getState, saveScore };