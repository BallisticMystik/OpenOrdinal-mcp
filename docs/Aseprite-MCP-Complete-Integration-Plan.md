# 🎨 Aseprite MCP Complete Integration Plan

## 🎯 **Executive Summary**

Rebuild the entire sprite creation system using the **Aseprite MCP server** to provide professional sprite creation capabilities with prompt-to-sprite functionality, real-time preview, and comprehensive sprite management.

## 📋 **Current System Analysis**

### **Files to Remove (Old System)**
- `src/aseprite-integration.ts` - Old Aseprite integration
- `src/sprite-loader-functions.ts` - Old sprite loading
- `SpriteLoader.ts` - Old sprite loader
- `types/SpriteLoader.ts` - Old type definitions
- `tests/sprite-loader-integration.test.ts` - Old tests
- `test-aseprite-integration.js` - Old test file

### **Files to Keep (Core System)**
- `index.ts` - MCP server (update with new Aseprite MCP tools)
- `ui/index.html` - Frontend interface (update with new tools)
- `ui/scripts.js` - Frontend logic (update with new tools)
- `ui/styles.css` - Styling (add sprite viewer styles)

## 🚀 **New Aseprite MCP Integration Architecture**

### **1. Aseprite MCP Tools (Based on Documentation)**

#### **Core Canvas Operations**
```typescript
const asepriteMCPTools = [
  // Canvas Management
  'create_canvas',           // Create new Aseprite file
  'add_frame',              // Add animation frame
  'add_layer',              // Add new layer
  
  // Drawing Operations
  'draw_pixels',            // Draw individual pixels
  'draw_rectangle',         // Draw rectangles (filled/outline)
  'draw_circle',            // Draw circles (filled/outline)
  'draw_line',              // Draw lines with thickness
  'fill_area',              // Fill area with color
  
  // Export & Processing
  'export_sprite',          // Export to PNG/GIF/other formats
  'execute_lua_script',     // Execute custom Lua scripts
];
```

#### **Advanced Sprite Creation Tools**
```typescript
const advancedSpriteTools = [
  // Prompt-to-Sprite System
  'create_sprite_from_prompt',    // AI-powered sprite creation
  'generate_character_sprite',    // Character generation
  'create_animation_sequence',    // Animation creation
  
  // Tiny Vikings Integration
  'create_viking_sprite',         // Tiny Vikings sprite creation
  'apply_trait_modifications',    // Apply trait-based changes
  'generate_character_animations', // Character animation sets
  
  // Batch Operations
  'batch_create_sprites',         // Batch sprite creation
  'generate_sprite_sheet',        // Sprite sheet generation
  'optimize_sprites_for_web',     // Web optimization
];
```

### **2. Sprite Viewer Component**

#### **Real-Time Sprite Display**
```typescript
class SpriteViewer {
  // Canvas-based sprite display
  // Animation playback controls
  // Zoom and pan functionality
  // Export options
  // Layer management
}
```

#### **Animation Controls**
```typescript
interface AnimationControls {
  play: () => void;
  pause: () => void;
  stop: () => void;
  nextFrame: () => void;
  prevFrame: () => void;
  setFrameRate: (fps: number) => void;
  setLoop: (loop: boolean) => void;
}
```

### **3. Prompt-to-Sprite System**

#### **AI-Powered Sprite Creation**
```typescript
interface PromptToSprite {
  prompt: string;           // User description
  style: 'pixel' | 'retro' | 'modern';
  size: { width: number; height: number };
  frames: number;          // Animation frames
  output: string;          // Output filename
}
```

#### **Implementation Flow**
1. **Parse Prompt** - Extract requirements from user input
2. **Generate Lua Script** - Create Aseprite Lua script based on prompt
3. **Execute in Aseprite** - Run script via Aseprite MCP
4. **Export Results** - Export created sprite
5. **Display in Viewer** - Show result in sprite viewer

## 🛠️ **Implementation Steps**

### **Phase 1: Remove Old System**
1. Delete old sprite files
2. Remove old Aseprite integration
3. Clean up references in MCP server
4. Update frontend to remove old tools

### **Phase 2: Implement Aseprite MCP Tools**
1. Add all Aseprite MCP tools to MCP server
2. Create tool definitions with proper parameters
3. Implement handlers for each tool
4. Add error handling and validation

### **Phase 3: Create Sprite Viewer**
1. Build HTML5 Canvas-based viewer
2. Implement animation controls
3. Add zoom/pan functionality
4. Create export options

### **Phase 4: Prompt-to-Sprite System**
1. Implement prompt parsing
2. Create Lua script generation
3. Integrate with Aseprite MCP
4. Add result display

### **Phase 5: Frontend Integration**
1. Add new tool buttons to interface
2. Create sprite viewer modal
3. Implement prompt input system
4. Add sprite management features

## 🎨 **User Interface Design**

### **New Tool Categories**
```html
<!-- ASEPRITE MCP TOOLS -->
<div class="category aseprite-mcp-tools">
  <h3 class="category-title">🎨 ASEPRITE MCP TOOLS</h3>
  <div class="tool-grid">
    <!-- Canvas Operations -->
    <button class="tool-btn" data-tool="create_canvas">Create Canvas</button>
    <button class="tool-btn" data-tool="add_frame">Add Frame</button>
    <button class="tool-btn" data-tool="add_layer">Add Layer</button>
    
    <!-- Drawing Tools -->
    <button class="tool-btn" data-tool="draw_pixels">Draw Pixels</button>
    <button class="tool-btn" data-tool="draw_rectangle">Draw Rectangle</button>
    <button class="tool-btn" data-tool="draw_circle">Draw Circle</button>
    <button class="tool-btn" data-tool="draw_line">Draw Line</button>
    <button class="tool-btn" data-tool="fill_area">Fill Area</button>
    
    <!-- Export & Scripts -->
    <button class="tool-btn" data-tool="export_sprite">Export Sprite</button>
    <button class="tool-btn" data-tool="execute_lua_script">Execute Lua</button>
  </div>
</div>

<!-- PROMPT-TO-SPRITE TOOLS -->
<div class="category prompt-sprite-tools">
  <h3 class="category-title">🤖 PROMPT-TO-SPRITE</h3>
  <div class="tool-grid">
    <button class="tool-btn" data-tool="create_sprite_from_prompt">AI Sprite Creation</button>
    <button class="tool-btn" data-tool="generate_character_sprite">Character Generator</button>
    <button class="tool-btn" data-tool="create_animation_sequence">Animation Creator</button>
    <button class="tool-btn" data-tool="create_viking_sprite">Tiny Vikings Creator</button>
    <button class="tool-btn" data-tool="batch_create_sprites">Batch Creator</button>
    <button class="tool-btn" data-tool="generate_sprite_sheet">Sprite Sheet Generator</button>
  </div>
</div>
```

### **Sprite Viewer Modal**
```html
<div class="sprite-viewer-modal" id="spriteViewerModal">
  <div class="viewer-header">
    <h3>Sprite Viewer</h3>
    <button class="close-btn" onclick="mcpApp.closeSpriteViewer()">&times;</button>
  </div>
  <div class="viewer-content">
    <div class="sprite-canvas-container">
      <canvas id="spriteCanvas" width="512" height="512"></canvas>
    </div>
    <div class="animation-controls">
      <button onclick="mcpApp.playAnimation()">Play</button>
      <button onclick="mcpApp.pauseAnimation()">Pause</button>
      <button onclick="mcpApp.stopAnimation()">Stop</button>
      <input type="range" id="frameSlider" min="0" max="100" value="0">
      <span id="frameInfo">Frame 1 of 4</span>
    </div>
    <div class="viewer-options">
      <button onclick="mcpApp.zoomIn()">Zoom In</button>
      <button onclick="mcpApp.zoomOut()">Zoom Out</button>
      <button onclick="mcpApp.exportSprite()">Export</button>
    </div>
  </div>
</div>
```

## 🔧 **Technical Implementation**

### **Aseprite MCP Server Integration**
```typescript
// New Aseprite MCP tools in index.ts
const asepriteMCPTools = [
  {
    name: 'create_canvas',
    description: 'Create new Aseprite canvas',
    inputSchema: {
      type: 'object',
      properties: {
        width: { type: 'number', description: 'Canvas width' },
        height: { type: 'number', description: 'Canvas height' },
        filename: { type: 'string', description: 'Output filename' }
      },
      required: ['width', 'height', 'filename']
    }
  },
  // ... more tools
];
```

### **Sprite Viewer Implementation**
```typescript
class SpriteViewer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private currentSprite: SpriteData | null = null;
  private animationFrame: number = 0;
  private isPlaying: boolean = false;
  
  async loadSprite(filename: string) {
    // Load sprite data from Aseprite MCP
    // Display in canvas
    // Setup animation controls
  }
  
  playAnimation() {
    // Start animation loop
  }
  
  exportSprite(format: 'png' | 'gif' | 'json') {
    // Export sprite in specified format
  }
}
```

## 🎯 **Expected Outcomes**

### **Professional Sprite Creation**
- Full Aseprite MCP integration
- Prompt-to-sprite AI generation
- Real-time sprite preview
- Animation creation and playback
- Batch sprite processing

### **Enhanced User Experience**
- Intuitive tool interface
- Real-time sprite viewer
- Animation controls
- Export options
- Professional workflow

### **Tiny Vikings Integration**
- Trait-based sprite generation
- Character animation sets
- Batch viking creation
- Professional sprite processing

## 📋 **Success Metrics**
- ✅ All Aseprite MCP tools functional
- ✅ Prompt-to-sprite system working
- ✅ Real-time sprite viewer operational
- ✅ Animation playback smooth
- ✅ Export functionality complete
- ✅ Tiny Vikings integration working
- ✅ User interface intuitive and responsive

This plan provides a complete rebuild of the sprite system using professional Aseprite MCP tools with modern web-based sprite viewing and AI-powered sprite creation capabilities.
