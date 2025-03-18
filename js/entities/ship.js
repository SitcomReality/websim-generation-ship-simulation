import * as PIXI from 'pixi.js';
import { config } from '../../config.js';

export class Ship {
  constructor(game) {
    this.game = game;
    this.container = new PIXI.Container();
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    // Setup ship structure
    this.levels = [];
    this.rooms = [];
    
    this.initialize();
  }
  
  initialize() {
    // Create the ship hull
    this.hull = this.createHull();
    this.container.addChild(this.hull);
    
    // Create levels and rooms
    this.createLevels();
  }
  
  createHull() {
    const graphics = new PIXI.Graphics();
    
    // Draw the outer hull
    graphics.beginFill(0x1a1a2e);
    graphics.drawRoundedRect(0, 0, this.width, this.height, 0);
    graphics.endFill();
    
    // Add some details to the hull
    graphics.lineStyle(2, 0x3a3a5e, 0.5);
    
    // Draw structural lines
    const levelHeight = this.height / config.shipLevels;
    for (let i = 1; i < config.shipLevels; i++) {
      graphics.moveTo(0, i * levelHeight);
      graphics.lineTo(this.width, i * levelHeight);
    }
    
    return graphics;
  }
  
  createLevels() {
    const levelHeight = this.height / config.shipLevels;
    
    for (let i = 0; i < config.shipLevels; i++) {
      const level = new PIXI.Container();
      level.y = i * levelHeight;
      
      // Create rooms for this level
      const roomWidth = this.width / config.roomsPerLevel;
      for (let j = 0; j < config.roomsPerLevel; j++) {
        const room = this.createRoom(j * roomWidth, 0, roomWidth, levelHeight, `Level${i+1}-Room${j+1}`);
        level.addChild(room);
        
        this.rooms.push({
          id: `Level${i+1}-Room${j+1}`,
          level: i,
          index: j,
          container: room,
          x: j * roomWidth,
          y: i * levelHeight,
          width: roomWidth,
          height: levelHeight,
          characters: []
        });
      }
      
      this.container.addChild(level);
      this.levels.push(level);
    }
  }
  
  createRoom(x, y, width, height, id) {
    const room = new PIXI.Container();
    room.x = x;
    room.y = y;
    
    // Room background
    const background = new PIXI.Graphics();
    background.beginFill(0x2a2a3e, 0.5);
    background.drawRect(0, 0, width, height);
    background.endFill();
    
    // Room details
    background.lineStyle(1, 0x4a4a6e, 0.7);
    background.drawRect(5, 5, width - 10, height - 10);
    
    // Room ID label for debugging
    const label = new PIXI.Text(id, {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x8888aa,
      align: 'center'
    });
    label.x = width / 2 - label.width / 2;
    label.y = 10;
    
    room.addChild(background, label);
    return room;
  }
  
  getRoomAt(x, y) {
    return this.rooms.find(room => 
      x >= room.x && x < room.x + room.width &&
      y >= room.y && y < room.y + room.height
    );
  }
  
  update(delta) {
    // Currently nothing to update in the ship, but we could add animations
    // or environmental effects here
  }
  
  resize(width, height) {
    this.width = width;
    this.height = height;
    
    // Remove old hull and create a new one
    this.container.removeChild(this.hull);
    this.hull = this.createHull();
    this.container.addChildAt(this.hull, 0);
    
    // Resize and reposition levels and rooms
    const levelHeight = height / config.shipLevels;
    
    for (let i = 0; i < this.levels.length; i++) {
      this.levels[i].y = i * levelHeight;
      
      const roomWidth = width / config.roomsPerLevel;
      const roomsInLevel = this.rooms.filter(room => room.level === i);
      
      for (let j = 0; j < roomsInLevel.length; j++) {
        const room = roomsInLevel[j];
        room.x = j * roomWidth;
        room.y = i * levelHeight;
        room.width = roomWidth;
        room.height = levelHeight;
        
        // Update the room graphics
        room.container.removeChildren();
        const newRoom = this.createRoom(0, 0, roomWidth, levelHeight, room.id);
        room.container.addChild(...newRoom.children);
        room.container.x = room.x;
      }
    }
  }
}

