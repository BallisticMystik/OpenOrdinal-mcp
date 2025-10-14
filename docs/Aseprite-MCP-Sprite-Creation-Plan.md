# Aseprite MCP Sprite Creation & Preview Plan

## 🎯 **Enhanced Integration: Aseprite MCP + Sprite Player**

### **✅ Core Concept**
Use the **Aseprite MCP server** to create Tiny Vikings sprites programmatically and preview them in a **real-time sprite player** for immediate feedback and iteration.

## 🎨 **Sprite Creation Pipeline**

### **Phase 1: Aseprite MCP Integration**

#### **1.1 Enhanced Aseprite Tools**
```typescript
// New MCP tools for sprite creation
const asepriteCreationTools = [
  'create_viking_sprite',           // Create Tiny Vikings sprite
  'generate_character_animation',   // Generate character animations
  'create_trait_sprite',           // Create trait-based sprites
  'batch_generate_vikings',        // Batch generate multiple Vikings
  'preview_sprite_in_aseprite',     // Preview in Aseprite
  'export_sprite_sequence',         // Export animation sequence
  'create_sprite_sheet',           // Create sprite sheets
  'optimize_sprite_for_web'        // Optimize for web delivery
];
```

#### **1.2 Tiny Vikings Sprite Generation**
```typescript
// Aseprite MCP integration for Tiny Vikings
class TinyVikingsSpriteCreator {
  async createVikingSprite(traits: TinyVikingsTrait[]): Promise<AsepriteSpriteData> {
    // 1. Analyze traits
    // 2. Create base sprite in Aseprite
    // 3. Apply trait modifications
    // 4. Generate animation frames
    // 5. Export sprite data
  }
  
  async generateCharacterAnimation(character: VikingCharacter): Promise<SpriteAnimation> {
    // 1. Create idle animation
    // 2. Create walk animation
    // 3. Create attack animation
    // 4. Create special animations
    // 5. Export animation sequence
  }
}
```

### **Phase 2: Real-Time Sprite Player**

#### **2.1 Sprite Player Component**
```typescript
// Real-time sprite player for preview
class SpritePlayer {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private currentSprite: ISprite;
  private animationFrame: number = 0;
  private isPlaying: boolean = false;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d')!;
  }
  
  async loadSprite(spriteData: AsepriteSpriteData): Promise<void> {
    // Load sprite data from Aseprite MCP
    this.currentSprite = await this.convertFromAseprite(spriteData);
    this.render();
  }
  
  playAnimation(animationName: string): void {
    // Play specific animation
    this.isPlaying = true;
    this.animate();
  }
  
  pauseAnimation(): void {
    // Pause current animation
    this.isPlaying = false;
  }
  
  private animate(): void {
    if (!this.isPlaying) return;
    
    // Render current frame
    this.renderFrame(this.animationFrame);
    
    // Advance to next frame
    this.animationFrame++;
    if (this.animationFrame >= this.currentSprite.actions[0].frames.length) {
      this.animationFrame = 0;
    }
    
    // Continue animation
    requestAnimationFrame(() => this.animate());
  }
}
```

#### **2.2 Preview Interface**
```html
<!-- Sprite preview interface -->
<div class="sprite-preview-container">
  <canvas id="sprite-canvas" width="256" height="256"></canvas>
  <div class="controls">
    <button id="play-btn">Play</button>
    <button id="pause-btn">Pause</button>
    <button id="reset-btn">Reset</button>
    <select id="animation-select">
      <option value="idle">Idle</option>
      <option value="walk">Walk</option>
      <option value="attack">Attack</option>
    </select>
  </div>
  <div class="sprite-info">
    <div>Frames: <span id="frame-count">0</span></div>
    <div>Current Frame: <span id="current-frame">0</span></div>
    <div>Animation: <span id="current-animation">None</span></div>
  </div>
</div>
```

### **Phase 3: MCP Integration Workflow**

#### **3.1 Sprite Creation Workflow**
```typescript
// Complete workflow for sprite creation and preview
class SpriteCreationWorkflow {
  async createAndPreviewViking(traits: TinyVikingsTrait[]): Promise<void> {
    // Step 1: Create sprite using Aseprite MCP
    const spriteData = await this.createVikingSprite(traits);
    
    // Step 2: Generate animations
    const animations = await this.generateAnimations(spriteData);
    
    // Step 3: Load in sprite player
    await this.spritePlayer.loadSprite(spriteData);
    
    // Step 4: Preview animations
    this.spritePlayer.playAnimation('idle');
    
    // Step 5: Allow user interaction
    this.setupPreviewControls();
  }
  
  private async createVikingSprite(traits: TinyVikingsTrait[]): Promise<AsepriteSpriteData> {
    // Use Aseprite MCP to create sprite
    const result = await this.mcpClient.callTool('create_viking_sprite', {
      traits: traits,
      width: 32,
      height: 32,
      frames: 4
    });
    
    return result.spriteData;
  }
}
```

#### **3.2 Real-Time Preview System**
```typescript
// Real-time preview with MCP integration
class RealTimeSpritePreview {
  private mcpClient: MCPClient;
  private spritePlayer: SpritePlayer;
  
  async previewSpriteFromTraits(traits: TinyVikingsTrait[]): Promise<void> {
    // 1. Create sprite using Aseprite MCP
    const spriteData = await this.mcpClient.callTool('create_viking_sprite', {
      traits: traits,
      outputPath: './temp/viking-sprite.aseprite'
    });
    
    // 2. Generate preview in Aseprite
    await this.mcpClient.callTool('preview_sprite_in_aseprite', {
      spritePath: spriteData.outputPath
    });
    
    // 3. Load in web player
    await this.spritePlayer.loadSprite(spriteData);
    
    // 4. Start preview
    this.spritePlayer.playAnimation('idle');
  }
}
```

## 🎮 **Enhanced MCP Server Tools**

### **New Aseprite Creation Tools**
```typescript
// Enhanced MCP server with sprite creation tools
const enhancedAsepriteTools = [
  // Sprite Creation
  {
    name: "create_viking_sprite",
    description: "Create a Tiny Vikings sprite based on traits",
    inputSchema: {
      type: "object",
      properties: {
        traits: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              value: { type: "string" },
              category: { type: "string" }
            }
          }
        },
        width: { type: "number", default: 32 },
        height: { type: "number", default: 32 },
        frames: { type: "number", default: 4 }
      },
      required: ["traits"]
    }
  },
  
  // Animation Generation
  {
    name: "generate_character_animation",
    description: "Generate character animations",
    inputSchema: {
      type: "object",
      properties: {
        spritePath: { type: "string" },
        animationType: { 
          type: "string", 
          enum: ["idle", "walk", "attack", "block", "jump"] 
        },
        frameCount: { type: "number", default: 4 },
        duration: { type: "number", default: 1000 }
      },
      required: ["spritePath", "animationType"]
    }
  },
  
  // Preview Tools
  {
    name: "preview_sprite_in_aseprite",
    description: "Open sprite in Aseprite for preview",
    inputSchema: {
      type: "object",
      properties: {
        spritePath: { type: "string" }
      },
      required: ["spritePath"]
    }
  },
  
  // Batch Processing
  {
    name: "batch_generate_vikings",
    description: "Generate multiple Viking sprites",
    inputSchema: {
      type: "object",
      properties: {
        count: { type: "number", default: 10 },
        traitCategories: { type: "array", items: { type: "string" } }
      }
    }
  }
];
```

## 🎯 **Implementation Workflow**

### **Step 1: Create Sprite with Aseprite MCP**
```typescript
// Use MCP to create sprite
const spriteResult = await mcpClient.callTool('create_viking_sprite', {
  traits: [
    { name: 'Skin', value: 'Classic', category: 'Skin' },
    { name: 'Tool', value: 'Plasma Pike', category: 'Tool' },
    { name: 'Beard', value: 'Skadi\'s Huntress (Brown)', category: 'Beard' }
  ],
  width: 32,
  height: 32,
  frames: 4
});
```

### **Step 2: Generate Animations**
```typescript
// Generate character animations
const idleAnimation = await mcpClient.callTool('generate_character_animation', {
  spritePath: spriteResult.outputPath,
  animationType: 'idle',
  frameCount: 4,
  duration: 1000
});

const walkAnimation = await mcpClient.callTool('generate_character_animation', {
  spritePath: spriteResult.outputPath,
  animationType: 'walk',
  frameCount: 8,
  duration: 800
});
```

### **Step 3: Preview in Aseprite**
```typescript
// Open in Aseprite for preview
await mcpClient.callTool('preview_sprite_in_aseprite', {
  spritePath: spriteResult.outputPath
});
```

### **Step 4: Load in Web Player**
```typescript
// Load in web sprite player
const spritePlayer = new SpritePlayer(canvas);
await spritePlayer.loadSprite(spriteResult.spriteData);
spritePlayer.playAnimation('idle');
```

## 🚀 **Advanced Features**

### **Real-Time Iteration**
```typescript
// Real-time sprite modification
class RealTimeSpriteEditor {
  async modifySprite(trait: TinyVikingsTrait): Promise<void> {
    // 1. Modify sprite using Aseprite MCP
    const modifiedSprite = await this.mcpClient.callTool('modify_sprite_trait', {
      spritePath: this.currentSpritePath,
      trait: trait
    });
    
    // 2. Reload in player
    await this.spritePlayer.loadSprite(modifiedSprite);
    
    // 3. Continue preview
    this.spritePlayer.playAnimation('idle');
  }
}
```

### **Batch Preview System**
```typescript
// Preview multiple sprites
class BatchSpritePreview {
  async previewCollection(collectionId: string): Promise<void> {
    // 1. Generate multiple sprites
    const sprites = await this.mcpClient.callTool('batch_generate_vikings', {
      count: 10,
      traitCategories: ['Skin', 'Tool', 'Beard']
    });
    
    // 2. Load in grid preview
    this.loadSpriteGrid(sprites);
    
    // 3. Allow selection and preview
    this.setupGridControls();
  }
}
```

## 🎉 **Expected Results**

### **✅ User Experience**
- **Real-time sprite creation** using Aseprite MCP
- **Immediate preview** in web player
- **Interactive controls** for animation playback
- **Aseprite integration** for professional editing
- **Batch processing** for multiple characters

### **✅ Technical Benefits**
- **Professional quality** sprites using Aseprite
- **Real-time feedback** for iteration
- **Scalable workflow** for large collections
- **Quality control** with Aseprite tools
- **Export capabilities** for various formats

## 📋 **Implementation Timeline**

### **Week 1: Aseprite MCP Integration**
- ✅ Enhanced MCP tools
- ✅ Sprite creation workflow
- ✅ Aseprite preview integration

### **Week 2: Sprite Player Development**
- 🔄 Web-based sprite player
- 🔄 Animation controls
- 🔄 Real-time preview

### **Week 3: Workflow Integration**
- 🔄 Complete creation pipeline
- 🔄 Batch processing
- 🔄 Quality optimization

### **Week 4: Advanced Features**
- 🔄 Real-time iteration
- 🔄 Batch preview system
- 🔄 Export capabilities

## 🎯 **Conclusion**

This **Aseprite MCP + Sprite Player** approach provides:

- **Professional sprite creation** using Aseprite MCP
- **Real-time preview** in web player
- **Interactive workflow** for iteration
- **Quality control** with Aseprite tools
- **Scalable processing** for large collections

**Result**: A **world-class sprite creation and preview platform** that combines the power of Aseprite with real-time web preview capabilities! 🎨✨
