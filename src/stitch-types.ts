/**
 * OpenOrdinals Stitch - Core Type Definitions
 * Based on Context7 documentation analysis
 */

/**
 * StitchOptions interface for configuring stitch operations
 */
export interface StitchOptions {
  /** Array of inscription IDs to stitch together */
  parts?: string[];
  /** SAT number where parts are located */
  sat?: number;
  /** Parent inscription ID that contains child parts */
  parent?: string;
  /** Content type of the stitched result (e.g., 'video/mp4', 'image/png') */
  contentType?: string;
  /** Additional metadata for stitching configuration */
  metadata?: StitchMetadata;
}

/**
 * Stitch metadata configuration
 */
export interface StitchMetadata {
  /** Array of inscription IDs representing parts */
  parts: string[];
  /** Content type of the stitched result */
  contentType: string;
  /** Optional ordering information */
  order?: number[];
  /** Optional size constraints */
  maxSize?: number;
}

/**
 * Stitch result interface
 */
export interface StitchResult {
  /** Success status */
  success: boolean;
  /** Result data (varies by output format) */
  data?: string | ArrayBuffer;
  /** Error message if failed */
  error?: string;
  /** Metadata about the stitched result */
  metadata?: {
    contentType: string;
    size: number;
    partsCount: number;
  };
}

/**
 * Core stitching function signatures
 */
export interface StitchCore {
  /**
   * Stitch ordinals into a data URL
   * @param options Stitching configuration
   * @returns Promise resolving to data URL string or undefined
   */
  stitchAsDataUrl(options: StitchOptions): Promise<string | undefined>;

  /**
   * Stitch ordinals into a string
   * @param options Stitching configuration  
   * @returns Promise resolving to string or undefined
   */
  stitchAsString(options: StitchOptions): Promise<string | undefined>;

  /**
   * Stitch ordinals into an ArrayBuffer
   * @param options Stitching configuration
   * @returns Promise resolving to ArrayBuffer or undefined
   */
  stitchAsArrayBuffer(options: StitchOptions): Promise<ArrayBuffer | undefined>;
}

/**
 * MCP Tool input schemas for stitching operations
 */
export interface StitchToolInputs {
  stitchDataUrl: {
    inscription_id: string;
    parts?: string[];
    sat?: number;
    parent?: string;
    contentType?: string;
  };
  stitchString: {
    inscription_id: string;
    parts?: string[];
    sat?: number;
    parent?: string;
    contentType?: string;
  };
  stitchArrayBuffer: {
    inscription_id: string;
    parts?: string[];
    sat?: number;
    parent?: string;
    contentType?: string;
  };
  stitchBySat: {
    sat: number;
    contentType: string;
  };
  stitchByParent: {
    parent: string;
    contentType: string;
  };
  stitchByMetadata: {
    inscription_id: string;
  };
}

/**
 * Error types for stitching operations
 */
export enum StitchErrorType {
  INVALID_INPUT = 'INVALID_INPUT',
  INSCRIPTION_NOT_FOUND = 'INSCRIPTION_NOT_FOUND',
  INVALID_CONTENT_TYPE = 'INVALID_CONTENT_TYPE',
  STITCH_FAILED = 'STITCH_FAILED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  PARSE_ERROR = 'PARSE_ERROR'
}

/**
 * Stitch error interface
 */
export interface StitchError {
  type: StitchErrorType;
  message: string;
  details?: any;
}
