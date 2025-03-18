export class InteractionSystem {
  constructor(game) {
    this.game = game;
  }
  
  setupCharacterInteraction() {
    // Add click/tap handlers to all current and future characters
    this.game.app.ticker.add(() => {
      this.game.characterManager.characters.forEach(character => {
        // Ensure each character has a click event handler
        if (!character.container._eventsCount || !character.container._events.click) {
          character.container.on('click', () => this.onCharacterClick(character));
        }
      });
    });
  }
  
  onCharacterClick(character) {
    // Show character info
    this.game.uiManager.showCharacterInfo(character);
  }
}

