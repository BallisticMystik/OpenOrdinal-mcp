/**
 * Aseprite MCP Integration
 * Professional sprite creation using Aseprite MCP server
 */

export interface AsepriteMCPConfig {
  serverUrl: string;
  timeout: number;
  retries: number;
}

export interface SpriteCanvas {
  width: number;
  height: number;
  filename: string;
}

export interface SpritePixel {
  x: number;
  y: number;
  color: string;
}

export interface SpriteRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fill: boolean;
}

export interface SpriteCircle {
  center_x: number;
  center_y: number;
  radius: number;
  color: string;
  fill: boolean;
}

export interface SpriteLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  thickness: number;
}

export interface SpriteExport {
  filename: string;
  output_filename: string;
  format: 'png' | 'gif' | 'jpg' | 'json';
}

export interface LuaScript {
  script: string;
  filename: string;
}

export class AsepriteMCPIntegration {
  private config: AsepriteMCPConfig;

  constructor(config: AsepriteMCPConfig) {
    this.config = config;
  }

  /**
   * Create new Aseprite canvas
   */
  async createCanvas(width: number, height: number, filename: string): Promise<string> {
    const response = await this.callAsepriteMCP('create_canvas', {
      width,
      height,
      filename
    });
    return response.message;
  }

  /**
   * Add new frame to sprite
   */
  async addFrame(filename: string): Promise<string> {
    const response = await this.callAsepriteMCP('add_frame', { filename });
    return response.message;
  }

  /**
   * Add new layer to sprite
   */
  async addLayer(filename: string, layerName: string): Promise<string> {
    const response = await this.callAsepriteMCP('add_layer', {
      filename,
      layer_name: layerName
    });
    return response.message;
  }

  /**
   * Draw individual pixels
   */
  async drawPixels(filename: string, pixels: SpritePixel[]): Promise<string> {
    const response = await this.callAsepriteMCP('draw_pixels', {
      filename,
      pixels
    });
    return response.message;
  }

  /**
   * Draw rectangle
   */
  async drawRectangle(
    filename: string,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    fill: boolean = false
  ): Promise<string> {
    const response = await this.callAsepriteMCP('draw_rectangle', {
      filename,
      x,
      y,
      width,
      height,
      color,
      fill
    });
    return response.message;
  }

  /**
   * Draw circle
   */
  async drawCircle(
    filename: string,
    center_x: number,
    center_y: number,
    radius: number,
    color: string,
    fill: boolean = false
  ): Promise<string> {
    const response = await this.callAsepriteMCP('draw_circle', {
      filename,
      center_x,
      center_y,
      radius,
      color,
      fill
    });
    return response.message;
  }

  /**
   * Draw line
   */
  async drawLine(
    filename: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    thickness: number = 1
  ): Promise<string> {
    const response = await this.callAsepriteMCP('draw_line', {
      filename,
      x1,
      y1,
      x2,
      y2,
      color,
      thickness
    });
    return response.message;
  }

  /**
   * Fill area with color
   */
  async fillArea(filename: string, x: number, y: number, color: string): Promise<string> {
    const response = await this.callAsepriteMCP('fill_area', {
      filename,
      x,
      y,
      color
    });
    return response.message;
  }

  /**
   * Export sprite
   */
  async exportSprite(
    filename: string,
    output_filename: string,
    format: 'png' | 'gif' | 'jpg' | 'json'
  ): Promise<string> {
    const response = await this.callAsepriteMCP('export_sprite', {
      filename,
      output_filename,
      format
    });
    return response.message;
  }

  /**
   * Execute Lua script
   */
  async executeLuaScript(script: string, filename: string): Promise<{ success: boolean; output: string }> {
    const response = await this.callAsepriteMCP('execute_lua_script', {
      script,
      filename
    });
    return {
      success: response.success,
      output: response.output
    };
  }

  /**
   * Create sprite from prompt (AI-powered)
   */
  async createSpriteFromPrompt(
    prompt: string,
    width: number,
    height: number,
    filename: string,
    style: 'pixel' | 'retro' | 'modern' = 'pixel'
  ): Promise<string> {
    // Generate Lua script based on prompt
    const luaScript = this.generateLuaFromPrompt(prompt, width, height, style);
    
    // Create canvas
    await this.createCanvas(width, height, filename);
    
    // Execute generated script
    const result = await this.executeLuaScript(luaScript, filename);
    
    if (result.success) {
      return `Sprite created successfully: ${filename}`;
    } else {
      throw new Error(`Failed to create sprite: ${result.output}`);
    }
  }

  /**
   * Generate Lua script from prompt
   */
  private generateLuaFromPrompt(prompt: string, width: number, height: number, style: string): string {
    // This is a simplified example - in a real implementation, you'd use AI to generate Lua
    return `
-- Generated Lua script for: ${prompt}
local spr = app.activeSprite
if not spr then return "No active sprite" end

app.transaction(function()
    local cel = app.activeCel
    local img = cel.image
    
    -- Basic shape based on prompt analysis
    local centerX = ${Math.floor(width / 2)}
    local centerY = ${Math.floor(height / 2)}
    
    -- Draw a simple character based on prompt
    for x = 0, img.width - 1 do
        for y = 0, img.height - 1 do
            local distance = math.sqrt((x - centerX)^2 + (y - centerY)^2)
            if distance < 10 then
                img:putPixel(x, y, Color(255, 200, 100, 255)) -- Skin color
            end
        end
    end
end)

spr:saveAs(spr.filename)
return "Sprite created from prompt: ${prompt}"
    `.trim();
  }

  /**
   * Create Tiny Vikings sprite
   */
  async createVikingSprite(
    traits: Array<{ name: string; value: string; category: string }>,
    width: number,
    height: number,
    filename: string
  ): Promise<string> {
    // Create base canvas
    await this.createCanvas(width, height, filename);
    
    // Generate Lua script based on traits
    const luaScript = this.generateVikingLuaScript(traits, width, height);
    
    // Execute script
    const result = await this.executeLuaScript(luaScript, filename);
    
    if (result.success) {
      return `Viking sprite created: ${filename}`;
    } else {
      throw new Error(`Failed to create Viking sprite: ${result.output}`);
    }
  }

  /**
   * Generate Viking Lua script from traits
   */
  private generateVikingLuaScript(traits: Array<{ name: string; value: string; category: string }>, width: number, height: number): string {
    return `
-- Tiny Vikings sprite generator
local spr = app.activeSprite
if not spr then return "No active sprite" end

app.transaction(function()
    local cel = app.activeCel
    local img = cel.image
    
    -- Apply traits
    ${traits.map(trait => this.generateTraitLua(trait)).join('\n    ')}
end)

spr:saveAs(spr.filename)
return "Viking sprite created with traits"
    `.trim();
  }

  /**
   * Generate Lua for specific trait
   */
  private generateTraitLua(trait: { name: string; value: string; category: string }): string {
    // Simplified trait application - in reality, you'd have complex trait logic
    switch (trait.category) {
      case 'Skin':
        return `-- Apply skin color for ${trait.value}`;
      case 'Tool':
        return `-- Draw tool: ${trait.value}`;
      case 'Beard':
        return `-- Draw beard: ${trait.value}`;
      default:
        return `-- Apply ${trait.category}: ${trait.value}`;
    }
  }

  /**
   * Call Aseprite MCP server
   */
  private async callAsepriteMCP(tool: string, args: any): Promise<any> {
    const response = await fetch(`${this.config.serverUrl}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tool,
        arguments: args
      })
    });

    if (!response.ok) {
      throw new Error(`Aseprite MCP call failed: ${response.statusText}`);
    }

    return await response.json();
  }
}

/**
 * Create Aseprite MCP integration instance
 */
export function createAsepriteMCPIntegration(config: AsepriteMCPConfig): AsepriteMCPIntegration {
  return new AsepriteMCPIntegration(config);
}
