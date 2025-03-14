import { getState } from './gameState.js';

function createIllusion() {
  const state = getState();
  if (state.gameOver) return;
  
  const realm = document.getElementById('realm');
  const x = Math.random() * realm.clientWidth;
  const y = Math.random() * realm.clientHeight;
  
  createIllusionAt(x, y);
}

function createIllusionAt(x, y) {
  const state = getState();
  if (state.gameOver) return;
  
  const realm = document.getElementById('realm');
  const illusion = document.createElement('div');
  illusion.className = 'illusion';
  illusion.style.left = `${x}px`;
  illusion.style.top = `${y}px`;
  
  realm.appendChild(illusion);
  
  const illusionObj = {
    element: illusion,
    x,
    y,
    radius: 80,
    lifetime: 10000, // 10 seconds
    created: Date.now()
  };
  
  state.illusions.push(illusionObj);
  document.getElementById('message').textContent = "A new illusion has been cast. It will influence nearby seekers.";
}

export { createIllusion, createIllusionAt };

