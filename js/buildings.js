import { getState } from './gameState.js';

function placeBuildings(width, height) {
  const state = getState();
  const realm = document.getElementById('realm');
  
  // Clear any existing buildings
  state.buildings = [];
  
  // Define the number of each building type
  const buildingCounts = {
    church: 3,
    library: 2,
    pub: 4,
    park: 2,
    home: 8
  };
  
  // Place buildings of each type
  Object.entries(buildingCounts).forEach(([type, count]) => {
    for (let i = 0; i < count; i++) {
      // Ensure buildings aren't too close to the edges
      const margin = 50;
      const x = margin + Math.random() * (width - margin * 2);
      const y = margin + Math.random() * (height - margin * 2);
      
      const building = document.createElement('div');
      building.className = `building ${type}`;
      building.style.left = `${x}px`;
      building.style.top = `${y}px`;
      
      realm.appendChild(building);
      
      // Special properties for different building types
      let enlightenmentFactor = 0;
      if (type === 'library') {
        enlightenmentFactor = 0.2; // Libraries increase enlightenment
      } else if (type === 'church') {
        enlightenmentFactor = -0.1; // Churches reduce enlightenment
      }
      
      state.buildings.push({
        element: building,
        x,
        y,
        type,
        enlightenmentFactor
      });
    }
  });
}

export { placeBuildings };