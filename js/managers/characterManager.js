import { Character } from '../entities/character.js';
import { config } from '../../config.js';
import { generateRandomName } from '../utils/nameGenerator.js';
import { generatePersonality } from '../utils/personalityGenerator.js';

export class CharacterManager {
  constructor(game) {
    this.game = game;
    this.characters = [];
    this.characterContainer = new PIXI.Container();
    this.game.ship.container.addChild(this.characterContainer);
  }
  
  createCharacter() {
    if (this.characters.length >= config.maxCharacters) return null;
    
    // Generate random character traits
    const name = generateRandomName();
    const personality = generatePersonality();
    
    // Create a new character
    const character = new Character({
      game: this.game,
      name,
      personality,
      x: Math.random() * this.game.ship.width * 0.8 + this.game.ship.width * 0.1,
      y: Math.random() * this.game.ship.height * 0.6 + this.game.ship.height * 0.2,
      level: Math.floor(Math.random() * config.shipLevels)
    });
    
    // Add to our collection
    this.characters.push(character);
    this.characterContainer.addChild(character.container);
    
    // Initialize relationships with other characters
    this.initializeRelationships(character);
    
    return character;
  }
  
  removeCharacter(characterId) {
    const index = this.characters.findIndex(c => c.id === characterId);
    if (index !== -1) {
      const character = this.characters[index];
      this.characterContainer.removeChild(character.container);
      character.destroy();
      this.characters.splice(index, 1);
    }
  }
  
  getCharacterById(id) {
    return this.characters.find(c => c.id === id);
  }
  
  initializeRelationships(character) {
    // For each existing character, create a relationship
    this.characters.forEach(existingChar => {
      if (existingChar.id !== character.id) {
        // Initial relationship values are based on personality compatibility
        const compatibility = this.calculateCompatibility(character.personality, existingChar.personality);
        const initialValue = Math.floor(compatibility * 50); // Scale to 0-50 range
        
        // Set up the relationship in both directions
        character.relationships[existingChar.id] = initialValue;
        existingChar.relationships[character.id] = initialValue;
      }
    });
  }
  
  calculateCompatibility(personality1, personality2) {
    // A simple algorithm to determine how compatible two personalities are
    let compatibility = 0;
    let totalTraits = 0;
    
    for (const trait in personality1) {
      if (personality2[trait]) {
        // Similarity in some traits increases compatibility
        const difference = Math.abs(personality1[trait] - personality2[trait]);
        
        // Some traits benefit from similarity, others from differences
        if (['empathy', 'adaptability'].includes(trait)) {
          compatibility += 1 - (difference / 10); // Higher when similar
        } else {
          compatibility += 0.5 + (difference / 20); // Higher when somewhat different
        }
        totalTraits++;
      }
    }
    
    return compatibility / totalTraits; // Normalized to 0-1
  }
  
  update(delta) {
    this.characters.forEach(character => {
      character.update(delta);
    });
  }
}

