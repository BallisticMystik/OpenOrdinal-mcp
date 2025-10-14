/**
 * OpenOrdinals Stitch - Core Implementation
 * Based on Context7 documentation analysis
 */

import { StitchOptions, StitchResult, StitchError, StitchErrorType } from './stitch-types';

/**
 * Core stitching implementation class
 */
export class OpenOrdinalStitch {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string = 'https://api.openordinals.org', timeout: number = 30000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  /**
   * Stitch ordinals into a data URL
   * @param options Stitching configuration
   * @returns Promise resolving to data URL string or undefined
   */
  async stitchAsDataUrl(options: StitchOptions): Promise<string | undefined> {
    try {
      const result = await this.performStitch(options);
      if (!result.success || !result.data) {
        return undefined;
      }

      // Convert result to data URL
      const contentType = options.contentType || 'application/octet-stream';
      const base64Data = typeof result.data === 'string' 
        ? result.data 
        : this.arrayBufferToBase64(result.data as ArrayBuffer);
      
      return `data:${contentType};base64,${base64Data}`;
    } catch (error) {
      console.error('Error in stitchAsDataUrl:', error);
      return undefined;
    }
  }

  /**
   * Stitch ordinals into a string
   * @param options Stitching configuration
   * @returns Promise resolving to string or undefined
   */
  async stitchAsString(options: StitchOptions): Promise<string | undefined> {
    try {
      const result = await this.performStitch(options);
      if (!result.success || !result.data) {
        return undefined;
      }

      // Convert result to string
      if (typeof result.data === 'string') {
        return result.data;
      } else {
        return new TextDecoder().decode(result.data as ArrayBuffer);
      }
    } catch (error) {
      console.error('Error in stitchAsString:', error);
      return undefined;
    }
  }

  /**
   * Stitch ordinals into an ArrayBuffer
   * @param options Stitching configuration
   * @returns Promise resolving to ArrayBuffer or undefined
   */
  async stitchAsArrayBuffer(options: StitchOptions): Promise<ArrayBuffer | undefined> {
    try {
      const result = await this.performStitch(options);
      if (!result.success || !result.data) {
        return undefined;
      }

      // Convert result to ArrayBuffer
      if (result.data instanceof ArrayBuffer) {
        return result.data;
      } else {
        return this.stringToArrayBuffer(result.data as string);
      }
    } catch (error) {
      console.error('Error in stitchAsArrayBuffer:', error);
      return undefined;
    }
  }

  /**
   * Core stitching logic
   * @param options Stitching configuration
   * @returns Promise resolving to stitch result
   */
  private async performStitch(options: StitchOptions): Promise<StitchResult> {
    try {
      // Validate input
      const validation = this.validateOptions(options);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // Determine stitching method
      let parts: string[];
      if (options.parts) {
        parts = options.parts;
      } else if (options.sat) {
        parts = await this.getPartsBySat(options.sat);
      } else if (options.parent) {
        parts = await this.getPartsByParent(options.parent);
      } else if (options.metadata?.parts) {
        parts = options.metadata.parts;
      } else {
        return {
          success: false,
          error: 'No valid parts source specified'
        };
      }

      // Fetch and stitch parts
      const stitchedData = await this.fetchAndStitchParts(parts, options.contentType);
      
      return {
        success: true,
        data: stitchedData,
        metadata: {
          contentType: options.contentType || 'application/octet-stream',
          size: stitchedData.length,
          partsCount: parts.length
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
   * Validate stitching options
   * @param options Stitching configuration
   * @returns Validation result
   */
  private validateOptions(options: StitchOptions): { valid: boolean; error?: string } {
    if (!options.parts && !options.sat && !options.parent && !options.metadata?.parts) {
      return { valid: false, error: 'Must specify parts, sat, parent, or metadata' };
    }

    if (options.parts && options.parts.length === 0) {
      return { valid: false, error: 'Parts array cannot be empty' };
    }

    if (options.sat && options.sat <= 0) {
      return { valid: false, error: 'SAT number must be positive' };
    }

    return { valid: true };
  }

  /**
   * Get parts by SAT number
   * @param sat SAT number
   * @returns Array of inscription IDs
   */
  private async getPartsBySat(sat: number): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/sat/${sat}/inscriptions`, {
        timeout: this.timeout
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch inscriptions for SAT ${sat}`);
      }

      const data = await response.json();
      return data.inscriptions?.map((inscription: any) => inscription.id) || [];
    } catch (error) {
      console.error('Error fetching parts by SAT:', error);
      throw error;
    }
  }

  /**
   * Get parts by parent inscription
   * @param parent Parent inscription ID
   * @returns Array of child inscription IDs
   */
  private async getPartsByParent(parent: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/inscription/${parent}/children`, {
        timeout: this.timeout
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch children for parent ${parent}`);
      }

      const data = await response.json();
      return data.children?.map((child: any) => child.id) || [];
    } catch (error) {
      console.error('Error fetching parts by parent:', error);
      throw error;
    }
  }

  /**
   * Fetch and stitch parts together
   * @param parts Array of inscription IDs
   * @param contentType Content type of the result
   * @returns Stitched data
   */
  private async fetchAndStitchParts(parts: string[], contentType?: string): Promise<string | ArrayBuffer> {
    try {
      const partData: ArrayBuffer[] = [];
      
      // Fetch all parts
      for (const partId of parts) {
        const response = await fetch(`${this.baseUrl}/inscription/${partId}/content`, {
          timeout: this.timeout
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch content for inscription ${partId}`);
        }

        const data = await response.arrayBuffer();
        partData.push(data);
      }

      // Stitch parts together
      const totalLength = partData.reduce((sum, part) => sum + part.byteLength, 0);
      const stitched = new Uint8Array(totalLength);
      let offset = 0;

      for (const part of partData) {
        stitched.set(new Uint8Array(part), offset);
        offset += part.byteLength;
      }

      // Return based on content type
      if (contentType?.startsWith('text/') || contentType === 'application/json') {
        return new TextDecoder().decode(stitched);
      } else {
        return stitched.buffer;
      }
    } catch (error) {
      console.error('Error fetching and stitching parts:', error);
      throw error;
    }
  }

  /**
   * Convert ArrayBuffer to base64 string
   * @param buffer ArrayBuffer to convert
   * @returns Base64 string
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Convert string to ArrayBuffer
   * @param str String to convert
   * @returns ArrayBuffer
   */
  private stringToArrayBuffer(str: string): ArrayBuffer {
    const encoder = new TextEncoder();
    return encoder.encode(str).buffer;
  }
}

/**
 * Create a new OpenOrdinalStitch instance
 * @param baseUrl Base URL for the API
 * @param timeout Request timeout in milliseconds
 * @returns OpenOrdinalStitch instance
 */
export function createStitchInstance(baseUrl?: string, timeout?: number): OpenOrdinalStitch {
  return new OpenOrdinalStitch(baseUrl, timeout);
}
