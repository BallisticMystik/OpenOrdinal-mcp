# OpenOrdinals API Alignment

## Overview
This document outlines how our sprite data structure aligns with the OpenOrdinals API specification from Context7.

## Key Differences

### OpenOrdinals API Structure
The OpenOrdinals API uses a grid-based sprite sheet approach:

```typescript
interface ISprite {
  rows: number;           // Number of rows in sprite sheet
  cells: number;          // Number of cells per row
  offset?: { x: number; y: number; };  // Grid offset
  padding?: { x: number; y: number; };  // Cell padding
  sourceExport: () => Promise<Export>;  // Data export function
  actions: SpriteAnimation[];           // Animation definitions
}

interface SpriteAnimation {
  name: string;
  frames: {
    t: number;        // timestamp
    spriteNo: number; // sprite number in grid
  }[];
  loop?: boolean;
}
```

### Our Current Structure
Our system uses individual sprite poses:

```typescript
interface SpriteData {
  id: string;
  pose: SpritePose;      // IDLE, ATTACK, BLOCK, etc.
  url: string;
  width: number;
  height: number;
  state: SpriteLoadState;
  cached: boolean;
}
```

## Alignment Strategy

### 1. Dual Support
We now support both formats:
- **OpenOrdinals API format**: For grid-based sprite sheets with animations
- **Legacy format**: For individual sprite poses (backward compatibility)

### 2. Conversion Utilities
We provide conversion functions between formats:

```typescript
// Convert OpenOrdinals ISprite to our SpriteData format
function convertISpriteToSpriteData(sprite: ISprite, pose: SpritePose): SpriteData

// Convert our SpriteData to OpenOrdinals format
function convertSpriteDataToISprite(spriteData: SpriteData): ISprite
```

### 3. Grid-Based Animation Support
The OpenOrdinals API supports:
- **SpriteType.GridByCell**: Each cell is a separate sprite
- **SpriteType.GridByRow**: Each row represents a different pose
- **SpriteType.Single**: Single sprite image

### 4. Animation Frame Mapping
OpenOrdinals uses timestamp-based animation frames:
```typescript
frames: [
  { t: 0, spriteNo: 0 },    // Frame 0 at timestamp 0
  { t: 100, spriteNo: 1 },  // Frame 1 at timestamp 100ms
  { t: 200, spriteNo: 2 }   // Frame 2 at timestamp 200ms
]
```

## Implementation Benefits

1. **Standards Compliance**: Aligns with OpenOrdinals API specification
2. **Animation Support**: Full animation frame support with timestamps
3. **Grid-Based Sprites**: Efficient sprite sheet handling
4. **Backward Compatibility**: Existing code continues to work
5. **Export Flexibility**: Support for DataURL, BLOB, and inscription ID exports

## Usage Examples

### OpenOrdinals API Format
```typescript
const sprite: ISprite = {
  rows: 4,
  cells: 3,
  offset: { x: 0, y: 0 },
  padding: { x: 2, y: 2 },
  sourceExport: async () => ({
    data: 'data:image/png;base64,...',
    type: 'dataURL'
  }),
  actions: [{
    name: 'walk',
    frames: [
      { t: 0, spriteNo: 0 },
      { t: 100, spriteNo: 1 },
      { t: 200, spriteNo: 2 }
    ],
    loop: true
  }]
};
```

### Legacy Format (Still Supported)
```typescript
const spriteData: SpriteData = {
  id: 'viking-idle',
  pose: SpritePose.IDLE,
  url: 'https://ordinals.com/content/...',
  width: 32,
  height: 32,
  state: SpriteLoadState.LOADED,
  cached: true
};
```

## Migration Path

1. **Immediate**: Both formats work side-by-side
2. **Gradual**: Convert existing sprites to OpenOrdinals format
3. **Future**: Full OpenOrdinals API compliance with animation support
