export const config = {
  // Game settings
  initialCharacters: 10,
  maxCharacters: 30,
  
  // Time settings
  dayLengthInSeconds: 180,
  
  // Ship settings
  shipLevels: 3,
  roomsPerLevel: 5,
  
  // Character settings
  traits: {
    intelligence: { min: 1, max: 10 },
    sociability: { min: 1, max: 10 },
    strength: { min: 1, max: 10 },
    creativity: { min: 1, max: 10 },
    empathy: { min: 1, max: 10 },
    adaptability: { min: 1, max: 10 }
  },
  
  // Relationship settings
  minRelationshipValue: -100,
  maxRelationshipValue: 100,
  relationshipChangeRate: 0.5,
  
  // Appearance settings
  characterScale: 0.8,
  eyeExpressionUpdateFrequency: 2, // seconds
  
  // UI settings
  infoUpdateFrequency: 1 // seconds
};

