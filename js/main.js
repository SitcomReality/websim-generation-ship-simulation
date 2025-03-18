import * as PIXI from 'pixi.js';
import { config } from '../config.js';
import { Ship } from './entities/ship.js';
import { CharacterManager } from './managers/characterManager.js';
import { InteractionSystem } from './systems/interactionSystem.js';
import { TimeManager } from './managers/timeManager.js';
import { UIManager } from './managers/uiManager.js';
import { SocialSystem } from './systems/socialSystem.js';

class Game {
  constructor() {
    this.app = new PIXI.Application({
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x0a0a1a,
      resolution: window.devicePixelRatio || 1,
      antialias: true,
      autoDensity: true,
    });
    
    document.getElementById('game-container').appendChild(this.app.view);
    
    // Set up managers and systems
    this.timeManager = new TimeManager(this);
    this.uiManager = new UIManager(this);
    
    // Initialize the ship
    this.ship = new Ship(this);
    this.app.stage.addChild(this.ship.container);
    
    // Initialize character manager
    this.characterManager = new CharacterManager(this);
    
    // Initialize systems
    this.interactionSystem = new InteractionSystem(this);
    this.socialSystem = new SocialSystem(this);
    
    // Add resize handler
    window.addEventListener('resize', this.resize.bind(this));
    this.resize();
    
    // Start the game loop
    this.app.ticker.add(this.update.bind(this));
    
    // Initial setup
    this.initialize();
    
    // For debugging
    window.addEventListener('keydown', (e) => {
      if (e.key === 'c') {
        this.characterManager.createCharacter();
        console.log('New character created');
      }
    });
  }
  
  initialize() {
    // Create initial characters
    for (let i = 0; i < config.initialCharacters; i++) {
      this.characterManager.createCharacter();
    }
    
    // Set up UI event listeners
    this.uiManager.setupEventListeners();
  }
  
  update(delta) {
    // Update game state based on delta time and game speed
    const adjustedDelta = delta * this.timeManager.gameSpeed;
    
    if (this.timeManager.paused) return;
    
    // Update all systems
    this.characterManager.update(adjustedDelta);
    this.socialSystem.update(adjustedDelta);
    this.ship.update(adjustedDelta);
    
    // Update UI elements
    this.uiManager.update();
  }
  
  resize() {
    // Resize the renderer
    this.app.renderer.resize(window.innerWidth, window.innerHeight);
    
    // Resize the ship and reposition entities
    this.ship.resize(window.innerWidth, window.innerHeight);
  }
}

// Start the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  window.game = game; // For debugging
});