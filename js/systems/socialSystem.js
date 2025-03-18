export class SocialSystem {
  constructor(game) {
    this.game = game;
    this.activeInteractions = [];
    this.interactionTimer = 0;
  }
  
  startInteraction(character1, character2) {
    // Check if either character is already in an interaction
    if (character1.currentInteraction || character2.currentInteraction) {
      return null;
    }
    
    // Create a new interaction
    const interaction = {
      id: `${character1.id}-${character2.id}-${Date.now()}`,
      characters: [character1, character2],
      startTime: Date.now(),
      duration: this.calculateInteractionDuration(character1, character2),
      timer: 0,
      relationshipChanges: [],
      getOtherCharacter: (characterId) => {
        return interaction.characters.find(c => c.id !== characterId);
      }
    };
    
    // Set both characters to interacting state
    character1.currentState = 'interacting';
    character2.currentState = 'interacting';
    character1.currentInteraction = interaction;
    character2.currentInteraction = interaction;
    
    // Move characters close to each other
    const midX = (character1.x + character2.x) / 2;
    character1.targetX = midX - 20;
    character2.targetX = midX + 20;
    
    // Show interaction indicator
    character1.graphics.showInteractingState(true);
    character2.graphics.showInteractingState(true);
    
    // Add visual connection between characters
    this.createInteractionVisual(character1, character2, interaction);
    
    // Add to active interactions
    this.activeInteractions.push(interaction);
    
    return interaction;
  }
  
  createInteractionVisual(character1, character2, interaction) {
    // Create a visual connection between interacting characters
    const visual = new PIXI.Graphics();
    interaction.visual = visual;
    this.game.ship.container.addChild(visual);
    
    // Update visual in animation frame
    const updateVisual = () => {
      if (!interaction.visual) return;
      
      // Get current positions
      const x1 = character1.x;
      const y1 = character1.y - 40; // Above head
      const x2 = character2.x;
      const y2 = character2.y - 40;
      
      // Draw connection
      visual.clear();
      
      // Get relationship values for color
      const rel1 = character1.relationships[character2.id] || 0;
      const rel2 = character2.relationships[character1.id] || 0;
      const avgRel = (rel1 + rel2) / 2;
      
      // Color based on relationship
      let color;
      if (avgRel > 30) color = 0x4CAF50; // Green for positive
      else if (avgRel < -30) color = 0xF44336; // Red for negative
      else color = 0xFFC107; // Yellow for neutral
      
      visual.lineStyle(2, color, 0.6);
      visual.moveTo(x1, y1);
      
      // Curved connection with social bubbles
      const midX = (x1 + x2) / 2;
      const midY = Math.min(y1, y2) - 20;
      visual.bezierCurveTo(midX, midY, midX, midY, x2, y2);
      
      // Add floating emojis/symbols based on relationship
      if (Math.random() < 0.05) { // Occasionally show emojis
        const emoji = new PIXI.Text(avgRel > 20 ? "❤️" : avgRel < -20 ? "💢" : "💬", {
          fontSize: 16
        });
        emoji.x = midX;
        emoji.y = midY;
        emoji.anchor.set(0.5);
        this.game.ship.container.addChild(emoji);
        
        // Animate and remove after a moment
        gsap.to(emoji, {
          y: midY - 20,
          alpha: 0,
          duration: 2,
          onComplete: () => emoji.destroy()
        });
      }
    };
    
    const updateId = this.game.app.ticker.add(updateVisual);
    
    // Store the ticker ID for cleanup
    interaction.visualUpdateId = updateId;
  }
  
  endInteraction(interaction) {
    const [char1, char2] = interaction.characters;
    
    // Reset character states
    char1.currentState = 'idle';
    char2.currentState = 'idle';
    char1.currentInteraction = null;
    char2.currentInteraction = null;
    char1.stateTimer = 0;
    char2.stateTimer = 0;
    
    // Hide interaction indicators
    char1.graphics.showInteractingState(false);
    char2.graphics.showInteractingState(false);
    
    // Remove visual connection
    if (interaction.visual) {
      interaction.visual.destroy();
      interaction.visual = null;
    }
    
    // Remove the ticker update
    if (interaction.visualUpdateId !== undefined) {
      this.game.app.ticker.remove(interaction.visualUpdateId);
    }
    
    // Remove from active interactions
    const index = this.activeInteractions.findIndex(i => i.id === interaction.id);
    if (index !== -1) {
      this.activeInteractions.splice(index, 1);
    }
    
    // Apply final relationship changes
    this.applyInteractionResults(interaction);
  }
  
  calculateInteractionDuration(character1, character2) {
    // Base duration
    let duration = 5;
    
    // Influenced by sociability of both characters
    duration += (character1.personality.sociability + character2.personality.sociability) / 2;
    
    // Current relationship also affects duration
    const relationship = character1.relationships[character2.id] || 0;
    if (relationship > 0) {
      duration += relationship / 20; // Longer for positive relationships
    } else {
      duration -= Math.abs(relationship) / 40; // Shorter for negative ones
    }
    
    // Ensure minimum duration
    return Math.max(3, duration);
  }
  
  calculateInteractionEffect(character1, character2, timeElapsed, totalDuration) {
    // Base compatibility from character traits
    const compatibility = this.calculateCompatibility(character1, character2);
    
    // Current relationship affects interaction quality
    const currentRelationship = character1.relationships[character2.id] || 0;
    
    // Calculate change - more impact at the beginning of an interaction
    const progressFactor = 1 - (timeElapsed / totalDuration);
    const baseChange = compatibility * 0.2 * progressFactor;
    
    // Relationship changes more easily if characters already like each other
    const relationshipFactor = (currentRelationship > 0) ? 1.2 : 0.8;
    
    return baseChange * relationshipFactor;
  }
  
  calculateCompatibility(character1, character2) {
    const traits1 = character1.personality;
    const traits2 = character2.personality;
    
    // Calculate differences in personality traits
    let totalDifference = 0;
    let traitCount = 0;
    
    for (const trait in traits1) {
      if (traits2[trait] !== undefined) {
        let difference = Math.abs(traits1[trait] - traits2[trait]);
        
        // Some traits are better when similar, others when different
        if (['empathy', 'adaptability'].includes(trait)) {
          // Similarity is good for these traits
          totalDifference += difference;
        } else {
          // Some difference is good for these traits (but not too much)
          totalDifference += Math.abs(difference - 3);
        }
        
        traitCount++;
      }
    }
    
    // Average difference (lower is better)
    const avgDifference = totalDifference / traitCount;
    
    // Convert to compatibility score (0-1 range, higher is better)
    return 1 - (avgDifference / 10);
  }
  
  applyInteractionResults(interaction) {
    const [char1, char2] = interaction.characters;
    
    // Apply accumulated relationship changes
    interaction.relationshipChanges.forEach(change => {
      const { from, to, value } = change;
      from.modifyRelationship(to.id, value);
    });
    
    // Update emotional states based on interaction
    const relationshipAfter1 = char1.relationships[char2.id] || 0;
    const relationshipAfter2 = char2.relationships[char1.id] || 0;
    
    char1.getEmotionalStateChange('social', 10);
    char2.getEmotionalStateChange('social', 10);
    
    if (relationshipAfter1 > 0) {
      char1.getEmotionalStateChange('happiness', 5);
    } else if (relationshipAfter1 < -30) {
      char1.getEmotionalStateChange('happiness', -5);
    }
    
    if (relationshipAfter2 > 0) {
      char2.getEmotionalStateChange('happiness', 5);
    } else if (relationshipAfter2 < -30) {
      char2.getEmotionalStateChange('happiness', -5);
    }
  }
  
  update(delta) {
    // Process ongoing interactions
    this.interactionTimer += delta;
    
    // Update every second
    if (this.interactionTimer >= 1) {
      this.updateInteractions(this.interactionTimer);
      this.interactionTimer = 0;
    }
  }
  
  updateInteractions(deltaTime) {
    // Make a copy of the array because we might modify it during iteration
    const interactions = [...this.activeInteractions];
    
    interactions.forEach(interaction => {
      interaction.timer += deltaTime;
      
      if (interaction.timer >= interaction.duration) {
        // Interaction is complete
        this.endInteraction(interaction);
      } else {
        // Continue interaction, update relationships gradually
        const [char1, char2] = interaction.characters;
        const progress = interaction.timer / interaction.duration;
        
        // Calculate effects in both directions
        const effect12 = this.calculateInteractionEffect(char1, char2, interaction.timer, interaction.duration);
        const effect21 = this.calculateInteractionEffect(char2, char1, interaction.timer, interaction.duration);
        
        // Store relationship changes to apply at the end
        interaction.relationshipChanges.push(
          { from: char1, to: char2, value: effect12 },
          { from: char2, to: char1, value: effect21 }
        );
      }
    });
  }
}