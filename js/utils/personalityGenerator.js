import { config } from '../../config.js';

export function generatePersonality() {
  const personality = {};
  
  // Generate each trait within its configured range
  for (const trait in config.traits) {
    const { min, max } = config.traits[trait];
    personality[trait] = Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  return personality;
}

