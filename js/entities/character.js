import * as PIXI from 'pixi.js';
import { config } from '../../config.js';
import { CharacterGraphics } from '../graphics/characterGraphics.js';
import { ExpressionHandler } from '../graphics/expressionHandler.js';

export class Character {
  constructor({ game, name, personality, x, y, level }) {
    this.game = game;
    this.id = Math.random().toString(36).substr(2, 9);
    this.name = name;
    this.personality = personality;
    this.relationships = {};  // Other character IDs -> relationship value (-100 to 100)
    
    // Position and movement
    this.x = x;
    this.y = y;
    this.level = level;
    this.targetX = x;
    this.targetY = y;
    this.moveSpeed = 0.5 + (personality.adaptability / 20); // Influenced by personality
    this.direction = Math.random() < 0.5 ? -1 : 1; // Left or right
    
    // State
    this.currentState = 'idle';
    this.currentRoom = null;
    this.currentInteraction = null;
    this.emotionalState = {
      happiness: 50,
      energy: 50,
      social: 50
    };
    
    // Visual representation
    this.container = new PIXI.Container();
    this.container.x = x;
    this.container.y = y;
    this.container.interactive = true;
    this.container.buttonMode = true;
    
    // Create character graphics based on personality
    this.graphics = new CharacterGraphics(this);
    this.container.addChild(this.graphics.container);
    
    // Start blinking animation
    this.graphics.animateExpression();
    
    // Expression handler for emotional display
    this.expressionHandler = new ExpressionHandler(this);
    
    // State timers
    this.stateTimer = 0;
    this.stateDuration = this.getRandomStateDuration();
    this.expressionTimer = 0;
    
    // Find current room
    this.updateCurrentRoom();
  }
  
  update(delta) {
    // Update state timer and change state if needed
    this.stateTimer += delta;
    if (this.stateTimer >= this.stateDuration) {
      this.chooseNewState();
    }
    
    // Update expression timer
    this.expressionTimer += delta;
    if (this.expressionTimer >= config.eyeExpressionUpdateFrequency) {
      this.expressionHandler.updateExpression();
      this.expressionTimer = 0;
    }
    
    // Handle current state
    this.handleState(delta);
    
    // Update container position
    this.container.x = this.x;
    this.container.y = this.y;
    
    // Update graphics facing direction
    if (this.targetX !== this.x) {
      this.direction = this.targetX > this.x ? 1 : -1;
      this.graphics.setDirection(this.direction);
    }
  }
  
  handleState(delta) {
    switch(this.currentState) {
      case 'idle':
        // Just stand around
        break;
        
      case 'walking':
        this.moveTowardsTarget(delta);
        break;
        
      case 'interacting':
        // Handled by interaction system
        break;
    }
  }
  
  moveTowardsTarget(delta) {
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 1) {
      // We've arrived
      this.x = this.targetX;
      this.y = this.targetY;
      this.currentState = 'idle';
      this.stateTimer = 0;
      this.stateDuration = this.getRandomStateDuration();
      return;
    }
    
    // Move towards target
    this.x += (dx / distance) * this.moveSpeed * delta;
    this.y += (dy / distance) * this.moveSpeed * delta;
    
    // Update current room
    this.updateCurrentRoom();
  }
  
  chooseNewState() {
    const prevState = this.currentState;
    
    // Get random new state
    const states = ['idle', 'walking'];
    
    // Tendency to socialize based on personality
    const socializeTendency = this.personality.sociability / 10; // 0.1 to 1.0
    
    if (Math.random() < socializeTendency && !this.currentInteraction) {
      // Try to find someone to interact with
      const potentialInteractionPartner = this.findInteractionPartner();
      if (potentialInteractionPartner) {
        // Will be handled by the social system
        this.game.socialSystem.startInteraction(this, potentialInteractionPartner);
        return;
      }
    }
    
    // Choose random state excluding the previous one
    let newState;
    do {
      newState = states[Math.floor(Math.random() * states.length)];
    } while (newState === prevState && states.length > 1);
    
    this.currentState = newState;
    
    // Reset timer
    this.stateTimer = 0;
    this.stateDuration = this.getRandomStateDuration();
    
    // If walking, choose a new target position
    if (newState === 'walking') {
      this.chooseNewTarget();
    }
  }
  
  chooseNewTarget() {
    // Choose a random room on the same level
    const roomsOnLevel = this.game.ship.rooms.filter(room => room.level === this.level);
    const randomRoom = roomsOnLevel[Math.floor(Math.random() * roomsOnLevel.length)];
    
    // Choose a random position within the room
    this.targetX = randomRoom.x + Math.random() * randomRoom.width * 0.8 + randomRoom.width * 0.1;
    this.targetY = randomRoom.y + Math.random() * randomRoom.height * 0.6 + randomRoom.height * 0.2;
  }
  
  getRandomStateDuration() {
    // Base duration depends on state
    const baseDuration = this.currentState === 'idle' ? 3 : 5;
    
    // Randomize a bit
    return baseDuration + Math.random() * 5;
  }
  
  updateCurrentRoom() {
    this.currentRoom = this.game.ship.getRoomAt(this.x, this.y);
  }
  
  findInteractionPartner() {
    if (!this.currentRoom) return null;
    
    // Find characters in the same room
    const charactersInRoom = this.game.characterManager.characters.filter(c => 
      c.id !== this.id && c.currentRoom && c.currentRoom.id === this.currentRoom.id
    );
    
    if (charactersInRoom.length === 0) return null;
    
    // Simple selection: just pick the first one not already in an interaction
    return charactersInRoom.find(c => !c.currentInteraction);
  }
  
  modifyRelationship(otherCharacterId, amount) {
    if (!this.relationships[otherCharacterId]) {
      this.relationships[otherCharacterId] = 0;
    }
    
    this.relationships[otherCharacterId] = Math.max(
      config.minRelationshipValue, 
      Math.min(config.maxRelationshipValue, this.relationships[otherCharacterId] + amount)
    );
    
    return this.relationships[otherCharacterId];
  }
  
  getEmotionalStateChange(emotionName, amount) {
    if (!this.emotionalState[emotionName]) return;
    
    this.emotionalState[emotionName] = Math.max(0, Math.min(100, this.emotionalState[emotionName] + amount));
    
    // Trigger expression update
    this.expressionHandler.onEmotionChange();
  }
  
  destroy() {
    // Clean up resources
    this.graphics.destroy();
    this.container.destroy();
  }
}