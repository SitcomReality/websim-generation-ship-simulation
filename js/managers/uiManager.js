export class UIManager {
  constructor(game) {
    this.game = game;
    this.selectedCharacter = null;
    this.infoUpdateTimer = 0;
    
    // Cache DOM elements
    this.infoPanel = document.getElementById('info-panel');
    this.characterName = document.getElementById('character-name');
    this.characterTraits = document.getElementById('character-traits');
    this.characterRelationships = document.getElementById('character-relationships');
    this.pauseBtn = document.getElementById('pause-btn');
    this.speedBtn = document.getElementById('speed-btn');
    this.closeInfoBtn = document.getElementById('close-info');
  }
  
  setupEventListeners() {
    // Time control buttons
    this.pauseBtn.addEventListener('click', () => {
      const isPaused = this.game.timeManager.togglePause();
      this.pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    });
    
    this.speedBtn.addEventListener('click', () => {
      const speed = this.game.timeManager.changeSpeed();
      this.speedBtn.textContent = `x${speed}`;
    });
    
    // Info panel
    this.closeInfoBtn.addEventListener('click', () => {
      this.hideCharacterInfo();
    });
    
    // Set up interaction with characters
    this.game.interactionSystem.setupCharacterInteraction();
  }
  
  showCharacterInfo(character) {
    if (!character) return;
    
    this.selectedCharacter = character;
    this.characterName.textContent = character.name;
    
    // Update traits display
    this.updateCharacterTraits();
    
    // Update relationships display
    this.updateCharacterRelationships();
    
    // Show the panel
    this.infoPanel.classList.remove('hidden');
  }
  
  hideCharacterInfo() {
    this.selectedCharacter = null;
    this.infoPanel.classList.add('hidden');
  }
  
  updateCharacterTraits() {
    if (!this.selectedCharacter) return;
    
    this.characterTraits.innerHTML = '';
    const personality = this.selectedCharacter.personality;
    
    Object.entries(personality).forEach(([trait, value]) => {
      const traitElement = document.createElement('div');
      traitElement.className = 'trait';
      traitElement.textContent = `${trait.charAt(0).toUpperCase() + trait.slice(1)}: ${value}`;
      this.characterTraits.appendChild(traitElement);
    });
  }
  
  updateCharacterRelationships() {
    if (!this.selectedCharacter) return;
    
    this.characterRelationships.innerHTML = '<h4>Relationships:</h4>';
    const relationships = this.selectedCharacter.relationships;
    
    Object.entries(relationships).forEach(([charId, value]) => {
      const otherChar = this.game.characterManager.getCharacterById(charId);
      if (!otherChar) return;
      
      const relationElement = document.createElement('div');
      relationElement.className = 'relationship';
      
      // Create relationship indicator
      const indicator = document.createElement('span');
      indicator.className = 'relationship-indicator';
      if (value > 30) {
        indicator.classList.add('positive');
      } else if (value < -30) {
        indicator.classList.add('negative');
      } else {
        indicator.classList.add('neutral');
      }
      
      relationElement.appendChild(indicator);
      relationElement.innerHTML += `${otherChar.name}: ${value}`;
      this.characterRelationships.appendChild(relationElement);
    });
  }
  
  update(delta) {
    // Update the info panel if a character is selected
    if (this.selectedCharacter) {
      this.infoUpdateTimer += delta;
      if (this.infoUpdateTimer >= this.game.config.infoUpdateFrequency) {
        this.updateCharacterRelationships();
        this.infoUpdateTimer = 0;
      }
    }
  }
}

