document.addEventListener('DOMContentLoaded', () => {
  // Game state
  const state = {
    stability: 100,
    believers: 0,
    seekers: [],
    illusions: [],
    distractions: [],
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

  // DOM elements
  const realm = document.getElementById('realm');
  const stabilityValue = document.getElementById('stability-value');
  const believersValue = document.getElementById('believers-value');
  const messageElement = document.getElementById('message');
  const createIllusionBtn = document.getElementById('create-illusion');
  const suppressKnowledgeBtn = document.getElementById('suppress-knowledge');
  const distractSeekersBtn = document.getElementById('distract-seekers');

  // Event listeners
  createIllusionBtn.addEventListener('click', createIllusion);
  suppressKnowledgeBtn.addEventListener('click', suppressKnowledge);
  distractSeekersBtn.addEventListener('click', distractSeekers);
  realm.addEventListener('click', (e) => {
    if (state.gameOver) return;
    
    const rect = realm.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    createIllusionAt(x, y);
  });

  // Game functions
  function createIllusion() {
    if (state.gameOver) return;
    
    const x = Math.random() * realm.clientWidth;
    const y = Math.random() * realm.clientHeight;
    
    createIllusionAt(x, y);
  }
  
  function createIllusionAt(x, y) {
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
    updateMessage("A new illusion has been cast. It will influence nearby seekers.");
  }
  
  function suppressKnowledge() {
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
    
    updateUI();
  }
  
  function distractSeekers() {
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
    
    updateUI();
  }
  
  function spawnSeeker() {
    if (state.gameOver) return;
    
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
      enlightenmentProgress: 0
    };
    
    state.seekers.push(seekerObj);
  }
  
  function updateSeekers() {
    const now = Date.now();
    
    // Spawn new seekers
    if (now - state.lastSeekerSpawn > state.seekerSpawnRate) {
      spawnSeeker();
      state.lastSeekerSpawn = now;
      
      // Make seekers spawn faster as game progresses
      state.seekerSpawnRate = Math.max(1000, state.seekerSpawnRate - 50);
    }
    
    // Update seeker positions and check for enlightenment
    state.seekers.forEach(seeker => {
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
              updateUI();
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
          updateMessage("A seeker has gained gnosis and threatens your realm!");
          updateUI();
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
    
    // Check game over condition
    if (state.stability <= 0) {
      endGame(false);
    } else if (state.believers >= 100) {
      endGame(true);
    }
    
    updateUI();
  }
  
  function updateUI() {
    stabilityValue.textContent = Math.max(0, Math.floor(state.stability));
    believersValue.textContent = state.believers;
  }
  
  function updateMessage(msg) {
    messageElement.textContent = msg;
    
    // Sometimes show random message
    if (Math.random() < 0.2) {
      setTimeout(() => {
        messageElement.textContent = state.messages[Math.floor(Math.random() * state.messages.length)];
      }, 3000);
    }
  }
  
  function endGame(victory) {
    state.gameOver = true;
    
    if (victory) {
      messageElement.textContent = "Victory! Your divine illusion remains intact. The seekers will never find the truth!";
    } else {
      messageElement.textContent = "Your realm has collapsed! Too many seekers found gnosis and your illusion has been shattered!";
    }
    
    // Disable buttons
    createIllusionBtn.disabled = true;
    suppressKnowledgeBtn.disabled = true;
    distractSeekersBtn.disabled = true;
  }
  
  // Game loop
  function gameLoop() {
    if (!state.gameOver) {
      updateSeekers();
    }
    requestAnimationFrame(gameLoop);
  }
  
  // Start the game
  updateUI();
  updateMessage("You are the Demiurge. Prevent the seekers from finding gnosis!");
  gameLoop();
});

