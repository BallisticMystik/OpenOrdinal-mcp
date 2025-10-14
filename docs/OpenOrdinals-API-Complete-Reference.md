# OpenOrdinals API Complete Reference

## Overview

This document provides a comprehensive reference for the complete OpenOrdinals API integration implemented in our MCP server. The integration includes all core OpenOrdinals API functions and extends them with additional utility functions for comprehensive ordinal data management.

## Architecture

The OpenOrdinals API integration is organized into six main modules:

1. **Core API** (`core.ts`) - Basic ordinal operations and blockchain data
2. **Asset Manager** (`assets.ts`) - Asset management and validation
3. **Trait Manager** (`traits.ts`) - Trait management and analysis
4. **Composition Manager** (`compositions.ts`) - Composition management and export
5. **Variant Manager** (`variants.ts`) - Variant management and display
6. **Collection Manager** (`collections.ts`) - Collection management and metadata

## Core API Functions

### Basic Operations
- `setId(id: string)` - Set ordinal ID
- `getId()` - Get current ordinal ID
- `setType(type: string)` - Set ordinal type
- `getType()` - Get current ordinal type
- `setMetadata(metadata: Record<string, any>)` - Set ordinal metadata
- `getMetadata()` - Get ordinal metadata

### Blockchain Data
- `getBlockHeight()` - Get block height for current ordinal
- `getBlockHash()` - Get block hash for current ordinal
- `getBlockTime()` - Get block timestamp for current ordinal
- `getSatAt(sat: number)` - Get SAT information at specific position
- `getInscription(inscriptionId: string)` - Get inscription data
- `getParentsPage(page?: number, limit?: number)` - Get parent ordinals
- `getChildrenPage(page?: number, limit?: number)` - Get child ordinals
- `getOOMD()` - Get Open Ordinal Metadata Protocol data
- `getStatus()` - Get API status

### Extensions Support
- `isOrdinalAPIExtensionsAvailable()` - Check if extensions are available
- `getOrdinalApiFromIFrame(iframe: HTMLIFrameElement)` - Get API from iframe

## Asset Manager Functions

### Asset Operations
- `addAsset(asset: Asset)` - Add new asset
- `removeAsset(id: string)` - Remove asset by ID
- `getAsset(id: string)` - Get asset by ID
- `getAssets()` - Get all assets
- `clearAssets()` - Clear all assets

### Asset Analysis
- `getAssetStats()` - Get asset statistics by type
- `validateAsset(asset: Asset)` - Validate single asset
- `validateAllAssets()` - Validate all assets

### Asset Utilities
- `getAssetCount()` - Get total asset count
- `getAssetsByType(type: string)` - Get assets filtered by type
- `getAssetTypes()` - Get all asset types
- `getStatus()` - Get asset manager status

## Trait Manager Functions

### Trait Operations
- `addTrait(trait: Trait)` - Add new trait
- `removeTrait(id: string)` - Remove trait by ID
- `getTrait(id: string)` - Get trait by ID
- `getTraits()` - Get all traits
- `clearTraits()` - Clear all traits

### Trait Analysis
- `getCategories()` - Get all trait categories
- `getRarities()` - Get all trait rarities
- `getRarityDistribution()` - Get rarity distribution
- `getCategoryDistribution()` - Get category distribution
- `getTraitCount()` - Get total trait count
- `getTraitsByCategory(category: string)` - Get traits by category
- `getTraitsByRarity(rarity: string)` - Get traits by rarity

### Trait Validation
- `validateTrait(trait: Trait)` - Validate single trait
- `validateAllTraits()` - Validate all traits

## Composition Manager Functions

### Composition Operations
- `addComposition(composition: Composition)` - Add new composition
- `removeComposition(id: string)` - Remove composition by ID
- `getComposition(id: string)` - Get composition by ID
- `getCompositions()` - Get all compositions
- `clearCompositions()` - Clear all compositions

### Composition Export
- `exportComposition(id: string)` - Export composition as string
- `exportAllCompositions()` - Export all compositions
- `exportCompositionsByType(type: string)` - Export compositions by type

### Composition Analysis
- `getTypeDistribution()` - Get composition type distribution
- `getCompositionCount()` - Get total composition count
- `getCompositionsByType(type: string)` - Get compositions by type
- `getCompositionTypes()` - Get all composition types

### Composition Validation
- `validateComposition(composition: Composition)` - Validate single composition
- `validateAllCompositions()` - Validate all compositions

## Variant Manager Functions

### Variant Operations
- `addVariant(variant: Variant)` - Add new variant
- `removeVariant(id: string)` - Remove variant by ID
- `getVariant(id: string)` - Get variant by ID
- `getVariants()` - Get all variants
- `clearVariants()` - Clear all variants

### Variant Display
- `setDisplayedVariant(id: string)` - Set displayed variant
- `getDisplayedVariant()` - Get currently displayed variant

### Variant Export
- `exportVariant(id: string)` - Export variant as string
- `exportAllVariants()` - Export all variants
- `exportVariantsByType(type: string)` - Export variants by type

### Variant Analysis
- `getTypeDistribution()` - Get variant type distribution
- `getVariantCount()` - Get total variant count
- `getVariantsByType(type: string)` - Get variants by type
- `getVariantTypes()` - Get all variant types

### Variant Validation
- `validateVariant(variant: Variant)` - Validate single variant
- `validateAllVariants()` - Validate all variants

## Collection Manager Functions

### Collection Operations
- `addCollection(collection: Collection)` - Add new collection
- `removeCollection(id: string)` - Remove collection by ID
- `getCollection(id: string)` - Get collection by ID
- `getCollections()` - Get all collections
- `clearCollections()` - Clear all collections

### Collection Analysis
- `getProtocolDistribution()` - Get protocol distribution
- `getTotalItems()` - Get total items across all collections
- `getCollectionCount()` - Get total collection count
- `getCollectionsByProtocol(protocol: string)` - Get collections by protocol
- `getProtocols()` - Get all protocols

### Collection Validation
- `validateCollection(collection: Collection)` - Validate single collection
- `validateAllCollections()` - Validate all collections

## Data Types

### Asset
```typescript
interface Asset {
  id: string;
  type: string;
  data: any;
  metadata?: Record<string, any>;
}
```

### Trait
```typescript
interface Trait {
  id: string;
  name: string;
  value: string;
  category?: string;
  rarity?: string;
  metadata?: Record<string, any>;
}
```

### Composition
```typescript
interface Composition {
  id: string;
  type: string;
  data: any;
  metadata?: Record<string, any>;
}
```

### Variant
```typescript
interface Variant {
  id: string;
  type: string;
  data: any;
  metadata?: Record<string, any>;
}
```

### Collection
```typescript
interface Collection {
  id: string;
  name: string;
  description?: string;
  protocol?: string;
  totalCount?: number;
  metadata?: Record<string, any>;
}
```

## MCP Server Integration

All OpenOrdinals API functions are exposed through the MCP server with the following tool names:

### Core Tools
- `set_ordinal_id` - Set ordinal ID
- `get_ordinal_id` - Get ordinal ID
- `set_ordinal_type` - Set ordinal type
- `get_ordinal_type` - Get ordinal type
- `set_ordinal_metadata` - Set ordinal metadata
- `get_ordinal_metadata` - Get ordinal metadata
- `get_block_height` - Get block height
- `get_block_hash` - Get block hash
- `get_block_time` - Get block time
- `get_sat_at` - Get SAT information
- `get_inscription_data` - Get inscription data
- `get_parent_ordinals` - Get parent ordinals
- `get_child_ordinals` - Get child ordinals
- `get_oomd` - Get OOMD data
- `get_openordinals_status` - Get API status

### Asset Tools
- `add_asset` - Add asset
- `remove_asset` - Remove asset
- `get_asset` - Get asset
- `get_all_assets` - Get all assets
- `clear_assets` - Clear all assets

### Trait Tools
- `add_trait` - Add trait
- `remove_trait` - Remove trait
- `get_trait` - Get trait
- `get_all_traits` - Get all traits
- `clear_traits` - Clear all traits

### Composition Tools
- `add_composition` - Add composition
- `remove_composition` - Remove composition
- `get_composition` - Get composition
- `get_all_compositions` - Get all compositions
- `export_composition` - Export composition
- `clear_compositions` - Clear all compositions

### Variant Tools
- `add_variant` - Add variant
- `remove_variant` - Remove variant
- `get_variant` - Get variant
- `get_all_variants` - Get all variants
- `set_displayed_variant` - Set displayed variant
- `get_displayed_variant` - Get displayed variant
- `export_variant` - Export variant
- `clear_variants` - Clear all variants

### Collection Tools
- `add_collection` - Add collection
- `remove_collection` - Remove collection
- `get_collection` - Get collection
- `get_all_collections` - Get all collections
- `clear_collections` - Clear all collections

## Usage Examples

### Basic Usage
```typescript
// Set up ordinal
await openOrdinalsAPI.core.setId('inscription_id_here');
await openOrdinalsAPI.core.setType('collection');

// Add assets
await openOrdinalsAPI.assets.addAsset({
  id: 'asset_1',
  type: 'image',
  data: 'base64_data_here'
});

// Add traits
await openOrdinalsAPI.traits.addTrait({
  id: 'trait_1',
  name: 'Background',
  value: 'Forest',
  category: 'Environment',
  rarity: 'Common'
});

// Add compositions
await openOrdinalsAPI.compositions.addComposition({
  id: 'comp_1',
  type: 'sprite',
  data: { frames: [], animations: [] }
});

// Add variants
await openOrdinalsAPI.variants.addVariant({
  id: 'variant_1',
  type: 'character',
  data: { pose: 'idle', animation: 'walk' }
});

// Add collections
await openOrdinalsAPI.collections.addCollection({
  id: 'collection_1',
  name: 'Tiny Vikings',
  description: 'A collection of Viking warriors',
  protocol: 'ordinals',
  totalCount: 10000
});
```

### Data Analysis
```typescript
// Get asset statistics
const assetStats = openOrdinalsAPI.assets.getAssetStats();

// Get trait distribution
const rarityDist = openOrdinalsAPI.traits.getRarityDistribution();
const categoryDist = openOrdinalsAPI.traits.getCategoryDistribution();

// Get composition types
const compTypes = openOrdinalsAPI.compositions.getCompositionTypes();

// Get variant types
const variantTypes = openOrdinalsAPI.variants.getVariantTypes();

// Get collection protocols
const protocols = openOrdinalsAPI.collections.getProtocols();
```

### Export Operations
```typescript
// Export all compositions
const exportedComps = await openOrdinalsAPI.compositions.exportAllCompositions();

// Export variants by type
const characterVariants = await openOrdinalsAPI.variants.exportVariantsByType('character');

// Export specific composition
const compData = await openOrdinalsAPI.compositions.exportComposition('comp_1');
```

### Validation
```typescript
// Validate all data
const validation = openOrdinalsAPI.validateAll();

// Check specific manager
const assetValidation = openOrdinalsAPI.assets.validateAllAssets();
const traitValidation = openOrdinalsAPI.traits.validateAllTraits();
```

## Error Handling

All functions include comprehensive error handling:

- **Validation errors** - Invalid data format or missing required fields
- **Not found errors** - Attempting to access non-existent resources
- **Type errors** - Incorrect data types for parameters
- **Network errors** - API communication failures
- **Permission errors** - Insufficient access rights

## Performance Considerations

- **Memory management** - All managers use Map-based storage for efficient lookups
- **Lazy loading** - Data is loaded only when needed
- **Caching** - Frequently accessed data is cached
- **Batch operations** - Multiple operations can be performed efficiently
- **Validation** - Data validation is performed on-demand

## Integration with Tiny Vikings

The OpenOrdinals API is specifically designed to work with Tiny Vikings data:

- **Trait management** - Handles all Tiny Vikings trait categories (Rune, Skin, Tool, Beard, Outfit, Eyewear, Headwear, Background)
- **Asset management** - Manages sprite assets and animations
- **Composition management** - Handles character compositions and poses
- **Variant management** - Manages different character variants
- **Collection management** - Manages the Tiny Vikings collection metadata

## Future Enhancements

- **Real-time updates** - WebSocket support for live data updates
- **Advanced analytics** - Statistical analysis and reporting
- **Data persistence** - Database integration for data storage
- **API versioning** - Support for multiple API versions
- **Performance monitoring** - Metrics and performance tracking
