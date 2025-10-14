/**
 * OpenOrdinals API Utilities
 * Conversion functions between OpenOrdinals API format and our legacy format
 */

import { 
  SpritePose, 
  SpriteLoadState, 
  SpriteType,
  type SpriteData, 
  type ISprite, 
  type SpriteAnimation, 
  type Export 
} from '../types/SpriteLoader.js';

/**
 * Convert OpenOrdinals ISprite to our legacy SpriteData format
 */
export function convertISpriteToSpriteData(
  sprite: ISprite, 
  pose: SpritePose, 
  assetId: string
): SpriteData {
  return {
    id: assetId,
    pose: pose,
    url: '', // Will be populated when sourceExport is called
    width: 32, // Default width, should be calculated from grid
    height: 32, // Default height, should be calculated from grid
    state: SpriteLoadState.LOADING,
    cached: false
  };
}

/**
 * Convert our legacy SpriteData to OpenOrdinals ISprite format
 */
export function convertSpriteDataToISprite(
  spriteData: SpriteData,
  rows: number = 1,
  cells: number = 1
): ISprite {
  return {
    rows: rows,
    cells: cells,
    offset: { x: 0, y: 0 },
    padding: { x: 0, y: 0 },
    sourceExport: async (): Promise<Export> => ({
      data: spriteData.url,
      type: 'dataURL'
    }),
    actions: []
  };
}

/**
 * Create a sprite animation from pose sequence
 */
export function createSpriteAnimation(
  name: string,
  poses: SpritePose[],
  frameDuration: number = 100,
  loop: boolean = true
): SpriteAnimation {
  const frames = poses.map((pose, index) => ({
    t: index * frameDuration,
    spriteNo: index
  }));

  return {
    name,
    frames,
    loop
  };
}

/**
 * Calculate sprite dimensions from grid
 */
export function calculateSpriteDimensions(
  rows: number,
  cells: number,
  totalWidth: number = 96,
  totalHeight: number = 128
): { width: number; height: number } {
  return {
    width: Math.floor(totalWidth / cells),
    height: Math.floor(totalHeight / rows)
  };
}

/**
 * Get sprite position in grid
 */
export function getSpritePosition(
  spriteNo: number,
  cells: number
): { row: number; cell: number } {
  return {
    row: Math.floor(spriteNo / cells),
    cell: spriteNo % cells
  };
}

/**
 * Create a complete ISprite from animation data
 */
export function createAnimatedSprite(
  rows: number,
  cells: number,
  sourceExport: () => Promise<Export>,
  animations: SpriteAnimation[],
  offset?: { x: number; y: number },
  padding?: { x: number; y: number }
): ISprite {
  return {
    rows,
    cells,
    offset: offset || { x: 0, y: 0 },
    padding: padding || { x: 0, y: 0 },
    sourceExport,
    actions: animations
  };
}

/**
 * Validate ISprite structure
 */
export function validateISprite(sprite: ISprite): boolean {
  return (
    typeof sprite.rows === 'number' &&
    typeof sprite.cells === 'number' &&
    typeof sprite.sourceExport === 'function' &&
    Array.isArray(sprite.actions) &&
    sprite.rows > 0 &&
    sprite.cells > 0
  );
}

/**
 * Get animation frame at specific timestamp
 */
export function getAnimationFrameAtTime(
  animation: SpriteAnimation,
  timestamp: number
): number {
  if (animation.frames.length === 0) return 0;
  
  // Find the frame at or before the timestamp
  let frameIndex = 0;
  for (let i = 0; i < animation.frames.length; i++) {
    if (animation.frames[i].t <= timestamp) {
      frameIndex = i;
    } else {
      break;
    }
  }
  
  return animation.frames[frameIndex].spriteNo;
}

/**
 * Calculate total animation duration
 */
export function getAnimationDuration(animation: SpriteAnimation): number {
  if (animation.frames.length === 0) return 0;
  
  const lastFrame = animation.frames[animation.frames.length - 1];
  return lastFrame.t;
}
