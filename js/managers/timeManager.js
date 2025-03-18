import { config } from '../../config.js';

export class TimeManager {
  constructor(game) {
    this.game = game;
    this.gameSpeed = 1;
    this.paused = false;
    this.elapsedTime = 0;
    this.dayTime = 0; // Time within current day (0-1)
    this.day = 1;
  }
  
  update(delta) {
    if (this.paused) return;
    
    const adjustedDelta = delta * this.gameSpeed;
    this.elapsedTime += adjustedDelta;
    
    // Update day time
    this.dayTime += adjustedDelta / (config.dayLengthInSeconds * 60);
    
    // Check for day change
    if (this.dayTime >= 1) {
      this.dayTime = 0;
      this.day++;
      this.onDayChange();
    }
  }
  
  onDayChange() {
    // Trigger events that happen at the start of a new day
    console.log(`Day ${this.day} has begun`);
    // Could trigger resource calculations, character status updates, etc.
  }
  
  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }
  
  changeSpeed() {
    // Cycle through speeds: 1x, 2x, 3x
    this.gameSpeed = this.gameSpeed >= 3 ? 1 : this.gameSpeed + 1;
    return this.gameSpeed;
  }
  
  getFormattedGameTime() {
    const hours = Math.floor(this.dayTime * 24);
    const minutes = Math.floor((this.dayTime * 24 * 60) % 60);
    return `Day ${this.day} - ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
}

