import { getState } from './gameState.js';

function spawnSeeker() {
  const state = getState();
  if (state.gameOver) return;
  
  const realm = document.getElementById('realm');
  const seeker = document.createElement('div');
  seeker.className = 'seeker';
  
  // Position randomly on the edge
  const edge = Math.floor(Math.random() * 4);
  let x, y;
  
  if (edge === 0) { // Top
    x = Math.random() * realm.clientWidth;
    y = 0;
  } else if (edge === 1) { // Right
    x = realm.clientWidth;
    y = Math.random() * realm.clientHeight;
  } else if (edge === 2) { // Bottom
    x = Math.random() * realm.clientWidth;
    y = realm.clientHeight;
  } else { // Left
    x = 0;
    y = Math.random() * realm.clientHeight;
  }
  
  seeker.style.left = `${x}px`;
  seeker.style.top = `${y}px`;
  realm.appendChild(seeker);
  
  const seekerObj = {
    element: seeker,
    x,
    y,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    converted: false,
    enlightened: false,
    enlightenmentProgress: 0,
    targetBuilding: null,
    targetTime: 0
  };
  
  state.seekers.push(seekerObj);
}

function updateSeekers() {
  const state = getState();
  const now = Date.now();
  
  // Spawn new seekers
  if (now - state.lastSeekerSpawn > state.seekerSpawnRate) {
    spawnSeeker();
    state.lastSeekerSpawn = now;
    
    // Make seekers spawn faster as game progresses
    state.seekerSpawnRate = Math.max(1000, state.seekerSpawnRate - 50);
  }
  
  // Update seeker positions and check for enlightenment
  const realm = document.getElementById('realm');
  state.seekers.forEach(seeker => {
    // Decide if seeker should go to a building
    if (!seeker.targetBuilding || now > seeker.targetTime) {
      if (Math.random() < 0.01 && state.buildings.length > 0) {
        // Set a new building target
        seeker.targetBuilding = state.buildings[Math.floor(Math.random() * state.buildings.length)];
        // Set a time for how long they should stay interested in this building
        seeker.targetTime = now + (Math.random() * 10000 + 5000); // 5-15 seconds
      } else {
        seeker.targetBuilding = null;
      }
    }
    
    // Update direction based on target building or random wandering
    if (seeker.targetBuilding) {
      // Move towards building
      const dx = seeker.targetBuilding.x - seeker.x;
      const dy = seeker.targetBuilding.y - seeker.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 5) { // If not very close to the building
        seeker.vx = (dx / distance) * 0.7;
        seeker.vy = (dy / distance) * 0.7;
      } else {
        // Arrived at building, wander slightly
        seeker.vx = (Math.random() - 0.5) * 0.3;
        seeker.vy = (Math.random() - 0.5) * 0.3;
      }
    } else {
      // Update position with small random adjustments
      seeker.vx += (Math.random() - 0.5) * 0.2;
      seeker.vy += (Math.random() - 0.5) * 0.2;
      
      // Normalize velocity to keep speed consistent
      const speed = 1;
      const magnitude = Math.sqrt(seeker.vx * seeker.vx + seeker.vy * seeker.vy);
      if (magnitude > 0) {
        seeker.vx = (seeker.vx / magnitude) * speed;
        seeker.vy = (seeker.vy / magnitude) * speed;
      }
    }
    
    // Apply velocity
    seeker.x += seeker.vx;
    seeker.y += seeker.vy;
    
    // Keep within bounds
    if (seeker.x < 0) seeker.x = 0;
    if (seeker.x > realm.clientWidth) seeker.x = realm.clientWidth;
    if (seeker.y < 0) seeker.y = 0;
    if (seeker.y > realm.clientHeight) seeker.y = realm.clientHeight;
    
    seeker.element.style.left = `${seeker.x}px`;
    seeker.element.style.top = `${seeker.y}px`;
    
    // Check for illusion influence
    let underInfluence = false;
    state.illusions.forEach(illusion => {
      const dx = seeker.x - illusion.x;
      const dy = seeker.y - illusion.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < illusion.radius) {
        underInfluence = true;
        // Steer towards illusion
        seeker.vx += dx / distance * 0.05;
        seeker.vy += dy / distance * 0.05;
        
        if (!seeker.converted && !seeker.enlightened) {
          // Chance to convert
          if (Math.random() < 0.01) {
            seeker.converted = true;
            seeker.element.classList.add('converted');
            state.believers++;
          }
        }
      }
    });
    
    // Enlightenment mechanics
    if (!underInfluence && !seeker.converted) {
      seeker.enlightenmentProgress += 0.005;
      
      if (seeker.enlightenmentProgress >= 1 && !seeker.enlightened) {
        seeker.enlightened = true;
        seeker.element.classList.add('enlightened');
        state.enlightenedCount++;
        state.stability -= 5;
        document.getElementById('message').textContent = "A seeker has gained gnosis and threatens your realm!";
      }
    } else if (seeker.enlightenmentProgress > 0 && !seeker.enlightened) {
      // Lose enlightenment progress when under influence
      seeker.enlightenmentProgress = Math.max(0, seeker.enlightenmentProgress - 0.01);
    }
  });
  
  // Remove expired illusions
  state.illusions = state.illusions.filter(illusion => {
    if (now - illusion.created > illusion.lifetime) {
      realm.removeChild(illusion.element);
      return false;
    }
    return true;
  });
  
  // Stability decay over time
  if (state.seekers.length > 0 && state.enlightenedCount > 0) {
    state.stability -= 0.01 * state.enlightenedCount;
  }
  
  // Update UI
  const stabilityValue = document.getElementById('stability-value');
  const believersValue = document.getElementById('believers-value');
  stabilityValue.textContent = Math.max(0, Math.floor(state.stability));
  believersValue.textContent = state.believers;
}

export { spawnSeeker, updateSeekers };