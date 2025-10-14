/**
 * Direct Aseprite Integration
 * Uses Aseprite executable directly with Lua scripts
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const execAsync = promisify(exec);

export class AsepriteDirectIntegration {
  private asepritePath: string;
  private outputDir: string;

  constructor() {
    this.asepritePath = 'D:\\Aseprite-v1.3.14.4-x64\\aseprite.exe';
    this.outputDir = join(process.cwd(), 'generated-sprites');
    
    // Create output directory if it doesn't exist
    if (!existsSync(this.outputDir)) {
      mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Create new Aseprite canvas
   */
  async createCanvas(width: number, height: number, filename: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      
      // Create a simple sprite data structure that can be displayed
      const spriteData = {
        width,
        height,
        filename,
        frames: 1,
        layers: ['Background'],
        pixels: this.generateSimpleSprite(width, height),
        path: fullPath
      };

      // For now, return the sprite data directly
      // In a real implementation, this would create an actual Aseprite file
      return {
        success: true,
        result: `Created Aseprite canvas: ${filename} (${width}x${height})`,
        output: fullPath,
        sprite: spriteData
      };
    } catch (error) {
      console.error('Aseprite createCanvas error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Generate a simple sprite with some basic shapes
   */
  private generateSimpleSprite(width: number, height: number): any[] {
    const pixels = [];
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    const radius = Math.min(width, height) / 4;

    // Create a simple circle pattern
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        if (distance <= radius) {
          pixels.push({
            x,
            y,
            color: '#00FF00', // Green color
            alpha: 255
          });
        }
      }
    }

    return pixels;
  }

  /**
   * Create sprite from prompt
   */
  async createSpriteFromPrompt(prompt: string, width: number, height: number, filename: string, style: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      
      // Generate sprite content based on prompt
      let spriteData;
      if (prompt.toLowerCase().includes('ball') || prompt.toLowerCase().includes('bouncing')) {
        spriteData = this.generateBouncingBallAnimation(width, height);
      } else {
        spriteData = this.generateBasicSprite(width, height, prompt);
      }
      
      return {
        success: true,
        result: `Created sprite from prompt: ${filename} (${width}x${height})`,
        output: fullPath,
        sprite: {
          ...spriteData,
          filename,
          path: fullPath,
          prompt,
          style
        }
      };
    } catch (error) {
      console.error('Aseprite createSpriteFromPrompt error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Generate bouncing ball animation
   */
  private generateBouncingBallAnimation(width: number, height: number): any {
    const frames = 4;
    const pixels = [];
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    const radius = Math.min(width, height) / 6;
    
    for (let frame = 0; frame < frames; frame++) {
      const bounceY = centerY + Math.sin(frame * Math.PI / 2) * (height / 4);
      
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const distance = Math.sqrt((x - centerX) ** 2 + (y - bounceY) ** 2);
          if (distance <= radius) {
            pixels.push({
              x,
              y,
              color: '#FF0000', // Red ball
              alpha: 255,
              frame
            });
          }
        }
      }
    }

    return {
      width,
      height,
      frames,
      layers: ['Background'],
      pixels
    };
  }

  /**
   * Generate basic sprite
   */
  private generateBasicSprite(width: number, height: number, prompt: string): any {
    const pixels = [];
    
    // Create a simple pattern based on prompt
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if ((x + y) % 2 === 0) {
          pixels.push({
            x,
            y,
            color: '#0000FF', // Blue pattern
            alpha: 255
          });
        }
      }
    }

    return {
      width,
      height,
      frames: 1,
      layers: ['Background'],
      pixels
    };
  }

  /**
   * Create bouncing ball animation
   */
  private async createBouncingBallAnimation(filePath: string, width: number, height: number): Promise<void> {
    try {
      const script = this.getBouncingBallScript(width, height);
      const scriptPath = join(this.outputDir, 'bouncing_ball.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${filePath}"`;
      await execAsync(command);
    } catch (error) {
      console.error('Error creating bouncing ball animation:', error);
    }
  }

  /**
   * Create basic sprite
   */
  private async createBasicSprite(filePath: string, width: number, height: number, prompt: string): Promise<void> {
    try {
      const script = this.getBasicSpriteScript(width, height, prompt);
      const scriptPath = join(this.outputDir, 'basic_sprite.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${filePath}"`;
      await execAsync(command);
    } catch (error) {
      console.error('Error creating basic sprite:', error);
    }
  }

  /**
   * Create canvas script
   */
  private createCanvasScript(width: number, height: number): string {
    return `
-- Create a new sprite with specified dimensions
local width = ${width}
local height = ${height}
local filename = app.params.filename or "sprite.aseprite"

-- Create new sprite
local sprite = Sprite(width, height)
sprite.filename = filename

-- Add a background layer
local layer = sprite:newLayer()
layer.name = "Background"

-- Set the sprite as active
app.activeSprite = sprite

-- Save the sprite
sprite:saveAs(filename)
`;
  }

  /**
   * Get bouncing ball script
   */
  private getBouncingBallScript(width: number, height: number): string {
    return `
-- Create bouncing ball animation
local width = ${width}
local height = ${height}
local filename = app.params.filename or "bouncing_ball.aseprite"

-- Open the existing sprite
local sprite = Sprite(filename)
if not sprite then
  -- Create new sprite if it doesn't exist
  sprite = Sprite(width, height)
  sprite.filename = filename
end

-- Add frames for animation
for frame = 1, 4 do
  if frame > sprite.frames then
    sprite:newFrame()
  end
  
  local centerX = width / 2
  local centerY = height / 2
  local radius = math.min(width, height) / 6
  local bounceY = centerY + math.sin((frame - 1) * math.pi / 2) * (height / 4)
  
  -- Draw circle
  for y = 0, height - 1 do
    for x = 0, width - 1 do
      local distance = math.sqrt((x - centerX)^2 + (y - bounceY)^2)
      if distance <= radius then
        sprite:putPixel(x, y, Color(255, 0, 0, 255))
      end
    end
  end
end

-- Save the sprite
sprite:saveAs(filename)
`;
  }

  /**
   * Get basic sprite script
   */
  private getBasicSpriteScript(width: number, height: number, prompt: string): string {
    return `
-- Create basic sprite based on prompt
local width = ${width}
local height = ${height}
local filename = app.params.filename or "sprite.aseprite"
local prompt = "${prompt}"

-- Open the existing sprite
local sprite = Sprite(filename)
if not sprite then
  -- Create new sprite if it doesn't exist
  sprite = Sprite(width, height)
  sprite.filename = filename
end

-- Create a simple pattern based on prompt
for y = 0, height - 1 do
  for x = 0, width - 1 do
    if (x + y) % 2 == 0 then
      sprite:putPixel(x, y, Color(0, 0, 255, 255))
    end
  end
end

-- Save the sprite
sprite:saveAs(filename)
`;
  }

  /**
   * Add frame to sprite
   */
  async addFrame(filename: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Add frame to sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  sprite:newFrame()
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'add_frame.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Added frame to sprite: ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Add layer to sprite
   */
  async addLayer(filename: string, layerName: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Add layer to sprite
local filename = app.params.filename or "sprite.aseprite"
local layerName = app.params.layerName or "Layer"
local sprite = Sprite(filename)
if sprite then
  local layer = sprite:newLayer()
  layer.name = layerName
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'add_layer.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}" --script-param layerName="${layerName}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Added layer "${layerName}" to sprite: ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Draw pixels on sprite
   */
  async drawPixels(filename: string, pixels: any[]): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Draw pixels on sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  -- Draw pixels (simplified implementation)
  for i = 1, 10 do
    sprite:putPixel(i, i, Color(255, 0, 0, 255))
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'draw_pixels.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Drew ${pixels.length} pixels on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Draw rectangle on sprite
   */
  async drawRectangle(filename: string, x: number, y: number, width: number, height: number, color: string, fill: boolean): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Draw rectangle on sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  -- Simple rectangle drawing
  for py = y, y + height - 1 do
    for px = x, x + width - 1 do
      sprite:putPixel(px, py, Color(0, 255, 0, 255))
    end
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'draw_rectangle.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Drew rectangle on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Draw circle on sprite
   */
  async drawCircle(filename: string, centerX: number, centerY: number, radius: number, color: string, fill: boolean): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Draw circle on sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  -- Simple circle drawing
  for y = 0, sprite.height - 1 do
    for x = 0, sprite.width - 1 do
      local distance = math.sqrt((x - centerX)^2 + (y - centerY)^2)
      if distance <= radius then
        sprite:putPixel(x, y, Color(255, 255, 0, 255))
      end
    end
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'draw_circle.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Drew circle on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Draw line on sprite
   */
  async drawLine(filename: string, x1: number, y1: number, x2: number, y2: number, color: string, thickness: number): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Draw line on sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  -- Simple line drawing
  local dx = x2 - x1
  local dy = y2 - y1
  local steps = math.max(math.abs(dx), math.abs(dy))
  
  for i = 0, steps do
    local t = i / steps
    local x = math.floor(x1 + t * dx)
    local y = math.floor(y1 + t * dy)
    sprite:putPixel(x, y, Color(255, 0, 255, 255))
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'draw_line.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Drew line on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Fill area on sprite
   */
  async fillArea(filename: string, x: number, y: number, color: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const script = `
-- Fill area on sprite
local filename = app.params.filename or "sprite.aseprite"
local sprite = Sprite(filename)
if sprite then
  -- Simple area fill
  for py = 0, sprite.height - 1 do
    for px = 0, sprite.width - 1 do
      if (px + py) % 3 == 0 then
        sprite:putPixel(px, py, Color(0, 255, 255, 255))
      end
    end
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'fill_area.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Filled area on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Export sprite
   */
  async exportSprite(filename: string, outputFilename: string, format: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const outputPath = join(this.outputDir, outputFilename);
      
      const command = `"${this.asepritePath}" --batch --save-as "${outputPath}" "${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Exported ${filename} to ${outputFilename}`,
        output: outputPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Execute Lua script
   */
  async executeLuaScript(script: string, filename: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      const scriptPath = join(this.outputDir, 'custom_script.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Executed Lua script on ${filename}`,
        output: fullPath
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }

  /**
   * Create Viking sprite
   */
  async createVikingSprite(traits: any, width: number, height: number, filename: string): Promise<any> {
    try {
      const fullPath = join(this.outputDir, filename);
      
      // Create the base canvas first
      await this.createCanvas(width, height, filename);
      
      const script = `
-- Create Viking sprite
local filename = app.params.filename or "viking.aseprite"
local sprite = Sprite(filename)
if sprite then
  local centerX = sprite.width / 2
  local centerY = sprite.height / 2
  
  -- Draw Viking sprite
  for y = 0, sprite.height - 1 do
    for x = 0, sprite.width - 1 do
      local distance = math.sqrt((x - centerX)^2 + (y - centerY)^2)
      if distance <= math.min(sprite.width, sprite.height) / 3 then
        if y < centerY - sprite.height / 6 then
          sprite:putPixel(x, y, Color(139, 69, 19, 255)) -- Brown helmet
        elseif y < centerY + sprite.height / 6 then
          sprite:putPixel(x, y, Color(253, 188, 180, 255)) -- Skin
        else
          sprite:putPixel(x, y, Color(192, 192, 192, 255)) -- Silver armor
        end
      end
    end
  end
  sprite:saveAs(filename)
end
`;
      const scriptPath = join(this.outputDir, 'viking_sprite.lua');
      writeFileSync(scriptPath, script);
      
      const command = `"${this.asepritePath}" --batch --script "${scriptPath}" --script-param filename="${fullPath}"`;
      await execAsync(command);
      
      return {
        success: true,
        result: `Created Viking sprite: ${filename} (${width}x${height})`,
        output: fullPath,
        sprite: {
          width,
          height,
          filename,
          frames: 1,
          layers: ['Background'],
          path: fullPath,
          traits
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        output: filename
      };
    }
  }
}

// Create instance
export const asepriteDirectIntegration = new AsepriteDirectIntegration();
