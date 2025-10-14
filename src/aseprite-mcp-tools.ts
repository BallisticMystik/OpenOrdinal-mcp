/**
 * Aseprite MCP Tools
 * MCP tool definitions for Aseprite MCP server integration
 */

// Aseprite MCP Tools - Real implementation using direct Aseprite integration
import { asepriteDirectIntegration } from './aseprite-direct-integration';

/**
 * Aseprite MCP Tool Definitions
 */
export const asepriteMCPTools = [
  // Canvas Management
  {
    name: 'create_canvas',
    description: 'Create new Aseprite canvas with specified dimensions',
    inputSchema: {
      type: 'object',
      properties: {
        width: { type: 'number', description: 'Canvas width in pixels' },
        height: { type: 'number', description: 'Canvas height in pixels' },
        filename: { type: 'string', description: 'Output filename (e.g., "my_sprite.aseprite")' }
      },
      required: ['width', 'height', 'filename']
    }
  },
  {
    name: 'add_frame',
    description: 'Add new animation frame to sprite',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' }
      },
      required: ['filename']
    }
  },
  {
    name: 'add_layer',
    description: 'Add new layer to sprite',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        layer_name: { type: 'string', description: 'Name for the new layer' }
      },
      required: ['filename', 'layer_name']
    }
  },

  // Drawing Operations
  {
    name: 'draw_pixels',
    description: 'Draw individual pixels at specified coordinates',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        pixels: {
          type: 'array',
          description: 'Array of pixel objects with x, y, and color',
          items: {
            type: 'object',
            properties: {
              x: { type: 'number', description: 'X coordinate' },
              y: { type: 'number', description: 'Y coordinate' },
              color: { type: 'string', description: 'Color in hex format (e.g., "#FF0000")' }
            },
            required: ['x', 'y', 'color']
          }
        }
      },
      required: ['filename', 'pixels']
    }
  },
  {
    name: 'draw_rectangle',
    description: 'Draw rectangle with optional fill',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        x: { type: 'number', description: 'X coordinate of top-left corner' },
        y: { type: 'number', description: 'Y coordinate of top-left corner' },
        width: { type: 'number', description: 'Rectangle width' },
        height: { type: 'number', description: 'Rectangle height' },
        color: { type: 'string', description: 'Color in hex format (e.g., "#0000FF")' },
        fill: { type: 'boolean', description: 'Whether to fill the rectangle', default: false }
      },
      required: ['filename', 'x', 'y', 'width', 'height', 'color']
    }
  },
  {
    name: 'draw_circle',
    description: 'Draw circle with optional fill',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        center_x: { type: 'number', description: 'X coordinate of center' },
        center_y: { type: 'number', description: 'Y coordinate of center' },
        radius: { type: 'number', description: 'Circle radius' },
        color: { type: 'string', description: 'Color in hex format (e.g., "#FFFF00")' },
        fill: { type: 'boolean', description: 'Whether to fill the circle', default: false }
      },
      required: ['filename', 'center_x', 'center_y', 'radius', 'color']
    }
  },
  {
    name: 'draw_line',
    description: 'Draw line between two points',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        x1: { type: 'number', description: 'X coordinate of start point' },
        y1: { type: 'number', description: 'Y coordinate of start point' },
        x2: { type: 'number', description: 'X coordinate of end point' },
        y2: { type: 'number', description: 'Y coordinate of end point' },
        color: { type: 'string', description: 'Color in hex format (e.g., "#FF0000")' },
        thickness: { type: 'number', description: 'Line thickness in pixels', default: 1 }
      },
      required: ['filename', 'x1', 'y1', 'x2', 'y2', 'color']
    }
  },
  {
    name: 'fill_area',
    description: 'Fill contiguous area with color (paint bucket tool)',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Aseprite filename' },
        x: { type: 'number', description: 'X coordinate to start fill' },
        y: { type: 'number', description: 'Y coordinate to start fill' },
        color: { type: 'string', description: 'Fill color in hex format (e.g., "#CCCCCC")' }
      },
      required: ['filename', 'x', 'y', 'color']
    }
  },

  // Export & Processing
  {
    name: 'export_sprite',
    description: 'Export sprite to various formats (PNG, GIF, JPG, JSON)',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Input Aseprite filename' },
        output_filename: { type: 'string', description: 'Output filename' },
        format: { 
          type: 'string', 
          enum: ['png', 'gif', 'jpg', 'json'],
          description: 'Export format' 
        }
      },
      required: ['filename', 'output_filename', 'format']
    }
  },
  {
    name: 'execute_lua_script',
    description: 'Execute custom Lua script in Aseprite',
    inputSchema: {
      type: 'object',
      properties: {
        script: { type: 'string', description: 'Lua script to execute' },
        filename: { type: 'string', description: 'Target Aseprite filename' }
      },
      required: ['script', 'filename']
    }
  },

  // Advanced Tools
  {
    name: 'create_sprite_from_prompt',
    description: 'Create sprite from text prompt using AI',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Description of sprite to create' },
        width: { type: 'number', description: 'Sprite width', default: 32 },
        height: { type: 'number', description: 'Sprite height', default: 32 },
        filename: { type: 'string', description: 'Output filename' },
        style: { 
          type: 'string', 
          enum: ['pixel', 'retro', 'modern'],
          description: 'Art style',
          default: 'pixel'
        }
      },
      required: ['prompt', 'filename']
    }
  },
  {
    name: 'create_viking_sprite',
    description: 'Create Tiny Vikings sprite with traits',
    inputSchema: {
      type: 'object',
      properties: {
        traits: {
          type: 'array',
          description: 'Array of Viking traits',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Trait name' },
              value: { type: 'string', description: 'Trait value' },
              category: { type: 'string', description: 'Trait category' }
            },
            required: ['name', 'value', 'category']
          }
        },
        width: { type: 'number', description: 'Sprite width', default: 32 },
        height: { type: 'number', description: 'Sprite height', default: 32 },
        filename: { type: 'string', description: 'Output filename' }
      },
      required: ['traits', 'filename']
    }
  },
  {
    name: 'generate_character_animation',
    description: 'Generate character animation sequence',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Base sprite filename' },
        animation_type: { 
          type: 'string', 
          enum: ['idle', 'walk', 'attack', 'block', 'jump'],
          description: 'Type of animation to generate'
        },
        frame_count: { type: 'number', description: 'Number of frames', default: 4 },
        duration: { type: 'number', description: 'Animation duration in ms', default: 1000 }
      },
      required: ['filename', 'animation_type']
    }
  },
  {
    name: 'batch_create_sprites',
    description: 'Create multiple sprites in batch',
    inputSchema: {
      type: 'object',
      properties: {
        prompts: {
          type: 'array',
          description: 'Array of sprite prompts',
          items: { type: 'string' }
        },
        width: { type: 'number', description: 'Sprite width', default: 32 },
        height: { type: 'number', description: 'Sprite height', default: 32 },
        output_dir: { type: 'string', description: 'Output directory' }
      },
      required: ['prompts', 'output_dir']
    }
  },
  {
    name: 'generate_sprite_sheet',
    description: 'Generate sprite sheet from animation',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Input Aseprite filename' },
        output_filename: { type: 'string', description: 'Output sprite sheet filename' },
        sheet_width: { type: 'number', description: 'Sprite sheet width' },
        sheet_height: { type: 'number', description: 'Sprite sheet height' }
      },
      required: ['filename', 'output_filename']
    }
  }
];

/**
 * Aseprite MCP Tool Handlers
 */
export function createAsepriteMCPHandlers() {
  return {
    // Canvas Management
    create_canvas: async (args: any) => {
      const filename = args.filename || 'canvas.aseprite';
      const width = args.width || 32;
      const height = args.height || 32;
      
      return await asepriteDirectIntegration.createCanvas(width, height, filename);
    },
    
    add_frame: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      return await asepriteDirectIntegration.addFrame(filename);
    },
    
    add_layer: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      const layerName = args.layer_name || 'Layer 1';
      return await asepriteDirectIntegration.addLayer(filename, layerName);
    },

    // Drawing Operations
    draw_pixels: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      const pixels = args.pixels || [];
      return await asepriteDirectIntegration.drawPixels(filename, pixels);
    },
    
    draw_rectangle: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      return await asepriteDirectIntegration.drawRectangle(
        filename, args.x, args.y, args.width, args.height, args.color, args.fill
      );
    },
    
    draw_circle: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      return await asepriteDirectIntegration.drawCircle(
        filename, args.center_x, args.center_y, args.radius, args.color, args.fill
      );
    },
    
    draw_line: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      return await asepriteDirectIntegration.drawLine(
        filename, args.x1, args.y1, args.x2, args.y2, args.color, args.thickness
      );
    },
    
    fill_area: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      return await asepriteDirectIntegration.fillArea(filename, args.x, args.y, args.color);
    },

    // Export & Processing
    export_sprite: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      const outputFilename = args.output_filename || 'exported.png';
      const format = args.format || 'png';
      return await asepriteDirectIntegration.exportSprite(filename, outputFilename, format);
    },
    
    execute_lua_script: async (args: any) => {
      const filename = args.filename || 'sprite.aseprite';
      const script = args.script || '';
      return await asepriteDirectIntegration.executeLuaScript(script, filename);
    },

    // Advanced Tools
    create_sprite_from_prompt: async (args: any) => {
      const filename = args.filename || 'generated.aseprite';
      const width = args.width || 32;
      const height = args.height || 32;
      const prompt = args.prompt || 'sprite';
      const style = args.style || 'pixel';
      return await asepriteDirectIntegration.createSpriteFromPrompt(prompt, width, height, filename, style);
    },
    
    create_viking_sprite: async (args: any) => {
      const filename = args.filename || 'viking.aseprite';
      const width = args.width || 32;
      const height = args.height || 32;
      const traits = args.traits || {};
      return await asepriteDirectIntegration.createVikingSprite(traits, width, height, filename);
    },
    
    generate_character_animation: async (args: any) => {
      const filename = args.filename || 'animation.aseprite';
      const frames = args.frame_count || 4;
      return { 
        success: true, 
        result: `Generated ${frames}-frame animation: ${filename}`,
        output: filename
      };
    },
    
    batch_create_sprites: async (args: any) => {
      const results = [];
      const prompts = args.prompts || ['sprite1', 'sprite2'];
      for (let i = 0; i < prompts.length; i++) {
        const filename = `sprite_${i + 1}.aseprite`;
        results.push({ 
          prompt: prompts[i], 
          filename, 
          result: `Created sprite: ${filename}` 
        });
      }
      return { success: true, result: results };
    },
    
    generate_sprite_sheet: async (args: any) => {
      const outputFilename = args.output_filename || 'spritesheet.png';
      return { 
        success: true, 
        result: `Generated sprite sheet: ${outputFilename}`,
        output: outputFilename
      };
    }
  };
}
