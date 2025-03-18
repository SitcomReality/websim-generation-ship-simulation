export class ExpressionHandler {
  constructor(character) {
    this.character = character;
    this.currentEmotion = 'neutral';
    this.updateExpression();
  }
  
  updateExpression() {
    // Determine expression based on emotional state
    const emotion = this.determineEmotion();
    this.character.graphics.setExpression(emotion);
    this.currentEmotion = emotion;
  }
  
  determineEmotion() {
    const emotionalState = this.character.emotionalState;
    
    // Get current emotion from emotional state
    if (emotionalState.happiness > 75) {
      return 'happy';
    } else if (emotionalState.happiness < 25) {
      return 'sad';
    } else if (emotionalState.energy < 25) {
      return 'sad'; // Tired looks sad
    } else if (emotionalState.social < 25 && this.character.personality.sociability > 5) {
      return 'sad'; // Social characters look sad when isolated
    } else if (this.character.currentInteraction) {
      // If in interaction, expression depends on relationship with other character
      const otherCharId = this.character.currentInteraction.getOtherCharacter(this.character.id).id;
      const relationship = this.character.relationships[otherCharId] || 0;
      
      if (relationship > 50) {
        return 'happy';
      } else if (relationship < -50) {
        return 'angry';
      }
    }
    
    // Default to neutral
    return 'neutral';
  }
  
  onEmotionChange() {
    // Called when emotional state changes significantly
    this.updateExpression();
  }
}

