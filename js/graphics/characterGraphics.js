import * as PIXI from 'pixi.js';
import { config } from '../../config.js';

export class CharacterGraphics {
  constructor(character) {
    this.character = character;
    this.container = new PIXI.Container();
    this.container.scale.set(config.characterScale);
    
    // Character colors based on personality
    this.colors = this.generateColors();
    
    // Create body parts
    this.createBody();
    this.createHead();
    this.createEyes();
    this.createMouth();
    this.createLimbs();
    
    // Setup interaction indicator
    this.interactionIndicator = this.createInteractionIndicator();
    this.container.addChild(this.interactionIndicator);
    this.interactionIndicator.visible = false;
    
    // Create name tag
    this.createNameTag();
  }
  
  generateColors() {
    const personality = this.character.personality;
    
    // Base color influenced by personality traits
    const hue = (personality.creativity * 20 + personality.sociability * 15) % 360;
    
    // Saturation influenced by emotional intensity
    const saturation = 50 + (personality.empathy + personality.adaptability) * 2;
    
    // Lightness influenced by intelligence and strength
    const lightness = 40 + (personality.intelligence / 10) * 20;
    
    // Convert HSL to RGB
    const h = hue / 360;
    const s = saturation / 100;
    const l = lightness / 100;
    
    // HSL to RGB conversion
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    
    // Convert to hex
    const toHex = x => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    const primary = parseInt(toHex(r) + toHex(g) + toHex(b), 16);
    
    // Generate secondary and accent colors
    const secondary = parseInt(toHex(r * 0.8) + toHex(g * 0.8) + toHex(b * 0.8), 16);
    const highlight = parseInt(toHex(Math.min(1, r * 1.2)) + toHex(Math.min(1, g * 1.2)) + toHex(Math.min(1, b * 1.2)), 16);
    
    return { primary, secondary, highlight };
  }
  
  createBody() {
    // Create torso
    this.bodyGraphics = new PIXI.Graphics();
    this.bodyGraphics.beginFill(this.colors.primary);
    this.bodyGraphics.drawRoundedRect(-15, -20, 30, 40, 8);
    this.bodyGraphics.endFill();
    
    // Add some details
    this.bodyGraphics.beginFill(this.colors.secondary);
    this.bodyGraphics.drawRoundedRect(-12, -10, 24, 25, 5);
    this.bodyGraphics.endFill();
    
    this.container.addChild(this.bodyGraphics);
  }
  
  createHead() {
    this.headGraphics = new PIXI.Graphics();
    
    // Draw the head shape
    this.headGraphics.beginFill(this.colors.primary);
    this.headGraphics.drawCircle(0, -30, 15);
    this.headGraphics.endFill();
    
    this.container.addChild(this.headGraphics);
  }
  
  createEyes() {
    this.eyeContainer = new PIXI.Container();
    this.eyeContainer.y = -33;
    
    // Left eye
    this.leftEye = new PIXI.Graphics();
    this.leftEye.beginFill(0xffffff);
    this.leftEye.drawEllipse(-6, 0, 5, 7);
    this.leftEye.endFill();
    
    // Left pupil
    this.leftPupil = new PIXI.Graphics();
    this.leftPupil.beginFill(0x000000);
    this.leftPupil.drawCircle(-6, 0, 2.5);
    this.leftPupil.endFill();
    
    // Right eye
    this.rightEye = new PIXI.Graphics();
    this.rightEye.beginFill(0xffffff);
    this.rightEye.drawEllipse(6, 0, 5, 7);
    this.rightEye.endFill();
    
    // Right pupil
    this.rightPupil = new PIXI.Graphics();
    this.rightPupil.beginFill(0x000000);
    this.rightPupil.drawCircle(6, 0, 2.5);
    this.rightPupil.endFill();
    
    // Brows
    this.leftBrow = new PIXI.Graphics();
    this.leftBrow.lineStyle(1.5, 0x000000);
    this.leftBrow.moveTo(-10, -6);
    this.leftBrow.lineTo(-3, -6);
    
    this.rightBrow = new PIXI.Graphics();
    this.rightBrow.lineStyle(1.5, 0x000000);
    this.rightBrow.moveTo(3, -6);
    this.rightBrow.lineTo(10, -6);
    
    this.eyeContainer.addChild(this.leftEye, this.leftPupil, this.rightEye, this.rightPupil, this.leftBrow, this.rightBrow);
    this.container.addChild(this.eyeContainer);
  }
  
  createMouth() {
    this.mouthContainer = new PIXI.Container();
    this.mouthContainer.y = -25;
    
    // Default neutral mouth
    this.mouth = new PIXI.Graphics();
    this.mouth.lineStyle(1.5, 0x000000);
    this.mouth.moveTo(-5, 0);
    this.mouth.lineTo(5, 0);
    
    this.mouthContainer.addChild(this.mouth);
    this.container.addChild(this.mouthContainer);
  }
  
  createLimbs() {
    this.limbsGraphics = new PIXI.Graphics();
    this.limbsGraphics.beginFill(this.colors.primary);
    
    // Arms
    this.limbsGraphics.drawRoundedRect(-25, -15, 10, 25, 4); // Left arm
    this.limbsGraphics.drawRoundedRect(15, -15, 10, 25, 4);  // Right arm
    
    // Legs
    this.limbsGraphics.drawRoundedRect(-15, 20, 10, 25, 4);  // Left leg
    this.limbsGraphics.drawRoundedRect(5, 20, 10, 25, 4);    // Right leg
    
    this.limbsGraphics.endFill();
    
    this.container.addChild(this.limbsGraphics);
  }
  
  createNameTag() {
    this.nameTag = new PIXI.Text(this.character.name, {
      fontFamily: 'Arial',
      fontSize: 14,
      fill: 0xffffff,
      align: 'center',
      stroke: 0x000000,
      strokeThickness: 3
    });
    
    this.nameTag.anchor.set(0.5, 0);
    this.nameTag.y = 50;
    
    this.container.addChild(this.nameTag);
  }
  
  createInteractionIndicator() {
    const indicator = new PIXI.Graphics();
    indicator.lineStyle(2, 0xFFFFFF);
    indicator.drawCircle(0, -60, 12);
    
    // Add chat bubble icon
    indicator.beginFill(0xFFFFFF);
    indicator.drawRoundedRect(-5, -65, 10, 8, 2);
    indicator.endFill();
    
    return indicator;
  }
  
  setDirection(direction) {
    // Flip the container based on direction
    this.container.scale.x = direction * Math.abs(this.container.scale.x);
  }
  
  animateExpression() {
    // Subtle eye movement to make characters feel more alive
    const blinkTime = Math.random() * 3000 + 1000;
    setTimeout(() => {
      this.leftEye.visible = false;
      this.rightEye.visible = false;
      this.leftPupil.visible = false;
      this.rightPupil.visible = false;
      
      setTimeout(() => {
        this.leftEye.visible = true;
        this.rightEye.visible = true;
        this.leftPupil.visible = true;
        this.rightPupil.visible = true;
        this.animateExpression();
      }, 150);
    }, blinkTime);
  }
  
  setExpression(emotion) {
    // Update eyes and brows
    this.updateEyesForEmotion(emotion);
    
    // Update mouth
    this.updateMouthForEmotion(emotion);
  }
  
  updateEyesForEmotion(emotion) {
    // Clear existing eye expression
    this.leftBrow.clear();
    this.rightBrow.clear();
    
    // Redraw based on emotion
    this.leftBrow.lineStyle(1.5, 0x000000);
    this.rightBrow.lineStyle(1.5, 0x000000);
    
    switch(emotion) {
      case 'happy':
        // Relaxed brows
        this.leftBrow.moveTo(-10, -6);
        this.leftBrow.lineTo(-3, -5);
        this.rightBrow.moveTo(3, -5);
        this.rightBrow.lineTo(10, -6);
        break;
        
      case 'sad':
        // Sad brows - angled upward
        this.leftBrow.moveTo(-10, -5);
        this.leftBrow.lineTo(-3, -7);
        this.rightBrow.moveTo(3, -7);
        this.rightBrow.lineTo(10, -5);
        break;
        
      case 'angry':
        // Angry brows - angled downward
        this.leftBrow.moveTo(-10, -7);
        this.leftBrow.lineTo(-3, -4);
        this.rightBrow.moveTo(3, -4);
        this.rightBrow.lineTo(10, -7);
        break;
        
      case 'surprised':
        // Raised brows
        this.leftBrow.moveTo(-10, -8);
        this.leftBrow.lineTo(-3, -8);
        this.rightBrow.moveTo(3, -8);
        this.rightBrow.lineTo(10, -8);
        
        // Wider pupils
        this.leftPupil.clear();
        this.rightPupil.clear();
        this.leftPupil.beginFill(0x000000);
        this.leftPupil.drawCircle(-6, 0, 3);
        this.leftPupil.endFill();
        this.rightPupil.beginFill(0x000000);
        this.rightPupil.drawCircle(6, 0, 3);
        this.rightPupil.endFill();
        break;
        
      default:
      case 'neutral':
        // Neutral brows
        this.leftBrow.moveTo(-10, -6);
        this.leftBrow.lineTo(-3, -6);
        this.rightBrow.moveTo(3, -6);
        this.rightBrow.lineTo(10, -6);
        
        // Reset pupils
        this.leftPupil.clear();
        this.rightPupil.clear();
        this.leftPupil.beginFill(0x000000);
        this.leftPupil.drawCircle(-6, 0, 2.5);
        this.leftPupil.endFill();
        this.rightPupil.beginFill(0x000000);
        this.rightPupil.drawCircle(6, 0, 2.5);
        this.rightPupil.endFill();
        break;
    }
  }
  
  updateMouthForEmotion(emotion) {
    // Clear existing mouth
    this.mouth.clear();
    this.mouth.lineStyle(1.5, 0x000000);
    
    switch(emotion) {
      case 'happy':
        // Smile
        this.mouth.moveTo(-5, 0);
        this.mouth.quadraticCurveTo(0, 5, 5, 0);
        break;
        
      case 'sad':
        // Frown
        this.mouth.moveTo(-5, 3);
        this.mouth.quadraticCurveTo(0, -2, 5, 3);
        break;
        
      case 'angry':
        // Tight line
        this.mouth.moveTo(-5, 2);
        this.mouth.lineTo(5, 2);
        break;
        
      case 'surprised':
        // O mouth
        this.mouth.drawCircle(0, 2, 3);
        break;
        
      default:
      case 'neutral':
        // Straight line
        this.mouth.moveTo(-5, 0);
        this.mouth.lineTo(5, 0);
        break;
    }
  }
  
  showInteractingState(isInteracting) {
    this.interactionIndicator.visible = isInteracting;
  }
  
  destroy() {
    this.container.destroy({ children: true });
  }
}