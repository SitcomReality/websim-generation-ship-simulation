export class ExpressionHandler {
  constructor(character) {
    this.character = character;
    this.currentEmotion = 'neutral';
    this.emotionIntensity = 0;
    this.updateExpression();
  }
  
  updateExpression() {
    // Determine expression based on emotional state
    const emotion = this.determineEmotion();
    this.character.graphics.setExpression(emotion);
    
    // Show emotional bubble if significant change
    if (emotion !== this.currentEmotion && this.emotionIntensity > 0.5) {
      this.showEmotionBubble(emotion);
    }
    
    this.currentEmotion = emotion;
  }
  
  showEmotionBubble(emotion) {
    const emotionSymbols = {
      'happy': '😊',
      'sad': '😢',
      'angry': '😠',
      'surprised': '😲',
      'neutral': '🙂'
    };
    
    const bubble = new PIXI.Text(emotionSymbols[emotion] || '🙂', {
      fontSize: 20
    });
    
    bubble.x = 0;
    bubble.y = -70;
    bubble.anchor.set(0.5);
    this.character.container.addChild(bubble);
    
    // Animate and remove
    gsap.to(bubble, {
      y: bubble.y - 30,
      alpha: 0,
      duration: 2,
      onComplete: () => bubble.destroy()
    });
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
    this.emotionIntensity = Math.random() + 0.3; // Random intensity between 0.3-1.3
    this.updateExpression();
  }
}