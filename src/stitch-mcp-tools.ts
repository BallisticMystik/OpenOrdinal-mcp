/**
 * OpenOrdinals Stitch - MCP Tool Definitions
 * Complete tool schemas for stitching operations
 */

import { OpenOrdinalStitch, createStitchInstance } from './stitch-core';

/**
 * MCP Tool definitions for stitching operations
 */
export const stitchMCPTools = [
  {
    name: "stitch_ordinals_data_url",
    description: "Stitch multiple ordinal inscriptions into a data URL for media playback",
    inputSchema: {
      type: "object",
      properties: {
        inscription_id: {
          type: "string",
          description: "Main inscription ID for metadata-based stitching"
        },
        parts: {
          type: "array",
          items: { type: "string" },
          description: "Array of inscription IDs to stitch together"
        },
        sat: {
          type: "number",
          description: "SAT number where parts are located"
        },
        parent: {
          type: "string",
          description: "Parent inscription ID that contains child parts"
        },
        contentType: {
          type: "string",
          description: "Content type of the stitched result (e.g., 'video/mp4', 'image/png')"
        }
      },
      required: []
    }
  },
  {
    name: "stitch_ordinals_string",
    description: "Stitch multiple ordinal inscriptions into a string format",
    inputSchema: {
      type: "object",
      properties: {
        inscription_id: {
          type: "string",
          description: "Main inscription ID for metadata-based stitching"
        },
        parts: {
          type: "array",
          items: { type: "string" },
          description: "Array of inscription IDs to stitch together"
        },
        sat: {
          type: "number",
          description: "SAT number where parts are located"
        },
        parent: {
          type: "string",
          description: "Parent inscription ID that contains child parts"
        },
        contentType: {
          type: "string",
          description: "Content type of the stitched result (e.g., 'text/plain', 'application/json')"
        }
      },
      required: []
    }
  },
  {
    name: "stitch_ordinals_array_buffer",
    description: "Stitch multiple ordinal inscriptions into an ArrayBuffer format",
    inputSchema: {
      type: "object",
      properties: {
        inscription_id: {
          type: "string",
          description: "Main inscription ID for metadata-based stitching"
        },
        parts: {
          type: "array",
          items: { type: "string" },
          description: "Array of inscription IDs to stitch together"
        },
        sat: {
          type: "number",
          description: "SAT number where parts are located"
        },
        parent: {
          type: "string",
          description: "Parent inscription ID that contains child parts"
        },
        contentType: {
          type: "string",
          description: "Content type of the stitched result (e.g., 'application/octet-stream')"
        }
      },
      required: []
    }
  },
  {
    name: "stitch_ordinals_by_sat",
    description: "Stitch ordinal inscriptions by SAT number",
    inputSchema: {
      type: "object",
      properties: {
        sat: {
          type: "number",
          description: "SAT number where parts are located"
        },
        contentType: {
          type: "string",
          description: "Content type of the stitched result"
        }
      },
      required: ["sat", "contentType"]
    }
  },
  {
    name: "stitch_ordinals_by_parent",
    description: "Stitch ordinal inscriptions by parent inscription ID",
    inputSchema: {
      type: "object",
      properties: {
        parent: {
          type: "string",
          description: "Parent inscription ID that contains child parts"
        },
        contentType: {
          type: "string",
          description: "Content type of the stitched result"
        }
      },
      required: ["parent", "contentType"]
    }
  },
  {
    name: "stitch_ordinals_by_metadata",
    description: "Stitch ordinal inscriptions using metadata configuration",
    inputSchema: {
      type: "object",
      properties: {
        inscription_id: {
          type: "string",
          description: "Inscription ID containing metadata configuration"
        }
      },
      required: ["inscription_id"]
    }
  }
];

/**
 * MCP Tool handlers for stitching operations
 */
export class StitchMCPHandlers {
  private stitch: OpenOrdinalStitch;

  constructor() {
    this.stitch = createStitchInstance();
  }

  /**
   * Handle stitch_ordinals_data_url tool
   */
  async handleStitchDataUrl(args: any): Promise<any> {
    try {
      const options = this.buildStitchOptions(args);
      const result = await this.stitch.stitchAsDataUrl(options);
      
      if (!result) {
        return {
          success: false,
          error: "Failed to stitch ordinals into data URL"
        };
      }

      return {
        success: true,
        dataUrl: result,
        metadata: {
          contentType: options.contentType || 'application/octet-stream',
          method: this.getStitchMethod(options)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Handle stitch_ordinals_string tool
   */
  async handleStitchString(args: any): Promise<any> {
    try {
      const options = this.buildStitchOptions(args);
      const result = await this.stitch.stitchAsString(options);
      
      if (!result) {
        return {
          success: false,
          error: "Failed to stitch ordinals into string"
        };
      }

      return {
        success: true,
        data: result,
        metadata: {
          contentType: options.contentType || 'text/plain',
          method: this.getStitchMethod(options)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Handle stitch_ordinals_array_buffer tool
   */
  async handleStitchArrayBuffer(args: any): Promise<any> {
    try {
      const options = this.buildStitchOptions(args);
      const result = await this.stitch.stitchAsArrayBuffer(options);
      
      if (!result) {
        return {
          success: false,
          error: "Failed to stitch ordinals into ArrayBuffer"
        };
      }

      // Convert ArrayBuffer to base64 for JSON serialization
      const base64 = this.arrayBufferToBase64(result);
      
      return {
        success: true,
        data: base64,
        metadata: {
          contentType: options.contentType || 'application/octet-stream',
          method: this.getStitchMethod(options),
          size: result.byteLength
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Handle stitch_ordinals_by_sat tool
   */
  async handleStitchBySat(args: any): Promise<any> {
    try {
      const options = {
        sat: args.sat,
        contentType: args.contentType
      };
      
      const result = await this.stitch.stitchAsDataUrl(options);
      
      if (!result) {
        return {
          success: false,
          error: `Failed to stitch ordinals from SAT ${args.sat}`
        };
      }

      return {
        success: true,
        dataUrl: result,
        metadata: {
          sat: args.sat,
          contentType: args.contentType,
          method: 'sat'
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Handle stitch_ordinals_by_parent tool
   */
  async handleStitchByParent(args: any): Promise<any> {
    try {
      const options = {
        parent: args.parent,
        contentType: args.contentType
      };
      
      const result = await this.stitch.stitchAsDataUrl(options);
      
      if (!result) {
        return {
          success: false,
          error: `Failed to stitch ordinals from parent ${args.parent}`
        };
      }

      return {
        success: true,
        dataUrl: result,
        metadata: {
          parent: args.parent,
          contentType: args.contentType,
          method: 'parent'
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Handle stitch_ordinals_by_metadata tool
   */
  async handleStitchByMetadata(args: any): Promise<any> {
    try {
      // First, fetch the metadata from the inscription
      const metadataResponse = await fetch(`https://api.openordinals.org/inscription/${args.inscription_id}/metadata`);
      
      if (!metadataResponse.ok) {
        return {
          success: false,
          error: `Failed to fetch metadata for inscription ${args.inscription_id}`
        };
      }

      const metadata = await metadataResponse.json();
      
      if (!metadata.stitch || !metadata.stitch.parts) {
        return {
          success: false,
          error: "Inscription does not contain valid stitch metadata"
        };
      }

      const options = {
        parts: metadata.stitch.parts,
        contentType: metadata.stitch.contentType
      };
      
      const result = await this.stitch.stitchAsDataUrl(options);
      
      if (!result) {
        return {
          success: false,
          error: "Failed to stitch ordinals using metadata"
        };
      }

      return {
        success: true,
        dataUrl: result,
        metadata: {
          inscriptionId: args.inscription_id,
          contentType: metadata.stitch.contentType,
          partsCount: metadata.stitch.parts.length,
          method: 'metadata'
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Build stitch options from MCP arguments
   */
  private buildStitchOptions(args: any): any {
    const options: any = {};

    if (args.parts) {
      options.parts = args.parts;
    }
    if (args.sat) {
      options.sat = args.sat;
    }
    if (args.parent) {
      options.parent = args.parent;
    }
    if (args.contentType) {
      options.contentType = args.contentType;
    }
    if (args.inscription_id) {
      options.inscription_id = args.inscription_id;
    }

    return options;
  }

  /**
   * Get the stitching method used
   */
  private getStitchMethod(options: any): string {
    if (options.parts) return 'parts';
    if (options.sat) return 'sat';
    if (options.parent) return 'parent';
    if (options.metadata) return 'metadata';
    return 'unknown';
  }

  /**
   * Convert ArrayBuffer to base64 string
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}

/**
 * Create MCP handlers instance
 */
export function createStitchMCPHandlers(): StitchMCPHandlers {
  return new StitchMCPHandlers();
}
