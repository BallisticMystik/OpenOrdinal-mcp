/**
 * OpenOrdinals API Complete Integration
 * Main entry point for all OpenOrdinals API functions
 */

// Core API
export { OpenOrdinalsAPICore, ooAPI } from './core.js';

// Management Systems
export { OpenOrdinalsAssetManager, assetManager } from './assets.js';
export { OpenOrdinalsTraitManager, traitManager } from './traits.js';
export { OpenOrdinalsCompositionManager, compositionManager } from './compositions.js';
export { OpenOrdinalsVariantManager, variantManager } from './variants.js';
export { OpenOrdinalsCollectionManager, collectionManager } from './collections.js';

// Import the classes for internal use
import { OpenOrdinalsAPICore } from './core.js';
import { OpenOrdinalsAssetManager } from './assets.js';
import { OpenOrdinalsTraitManager } from './traits.js';
import { OpenOrdinalsCompositionManager } from './compositions.js';
import { OpenOrdinalsVariantManager } from './variants.js';
import { OpenOrdinalsCollectionManager } from './collections.js';
import { AsepriteIntegration, asepriteIntegration } from '../aseprite-integration.js';

// Types
export type { OpenOrdinalsAPI } from './core.js';
export type { Asset } from './assets.js';
export type { Trait } from './traits.js';
export type { Composition } from './compositions.js';
export type { Variant } from './variants.js';
export type { Collection } from './collections.js';
export type { AsepriteConfig, AsepriteSpriteData, AsepriteAnimation } from '../aseprite-integration.js';

/**
 * Complete OpenOrdinals API Integration
 * Provides access to all OpenOrdinals API functions
 */
export class OpenOrdinalsAPIComplete {
  public core: OpenOrdinalsAPICore;
  public assets: OpenOrdinalsAssetManager;
  public traits: OpenOrdinalsTraitManager;
  public compositions: OpenOrdinalsCompositionManager;
  public variants: OpenOrdinalsVariantManager;
  public collections: OpenOrdinalsCollectionManager;
  public aseprite: AsepriteIntegration;

  constructor() {
    this.core = new OpenOrdinalsAPICore();
    this.assets = new OpenOrdinalsAssetManager();
    this.traits = new OpenOrdinalsTraitManager();
    this.compositions = new OpenOrdinalsCompositionManager();
    this.variants = new OpenOrdinalsVariantManager();
    this.collections = new OpenOrdinalsCollectionManager();
    this.aseprite = asepriteIntegration;
  }

  /**
   * Initialize the complete OpenOrdinals API
   */
  async initialize(): Promise<void> {
    console.log('Initializing OpenOrdinals API Complete...');
    
    // Initialize core API
    this.core.ready();
    
    console.log('OpenOrdinals API Complete initialized successfully');
  }

  /**
   * Get comprehensive API status
   */
  getStatus(): Record<string, any> {
    return {
      core: {
        ready: this.core.isReady(),
        id: this.core.getId(),
        type: this.core.getType()
      },
      assets: {
        count: this.assets.getAssetCount(),
        types: this.assets.getAssetTypes(),
        stats: this.assets.getAssetStats()
      },
      traits: {
        count: this.traits.getTraitCount(),
        categories: this.traits.getCategories(),
        rarities: this.traits.getRarities(),
        stats: this.traits.getTraitStats()
      },
      compositions: {
        count: this.compositions.getCompositionCount(),
        types: this.compositions.getTypes(),
        stats: this.compositions.getCompositionStats()
      },
      variants: {
        count: this.variants.getVariantCount(),
        types: this.variants.getTypes(),
        displayed: this.variants.getDisplayedVariantId(),
        stats: this.variants.getVariantStats()
      },
      collections: {
        count: this.collections.getCollectionCount(),
        protocols: this.collections.getProtocols(),
        totalItems: this.collections.getTotalItems(),
        stats: this.collections.getCollectionStats()
      },
      aseprite: {
        available: this.aseprite.isAsepriteAvailable(),
        config: this.aseprite.getConfig()
      }
    };
  }

  /**
   * Reset all API data
   */
  reset(): void {
    this.assets.clearAssets();
    this.traits.clearTraits();
    this.compositions.clearCompositions();
    this.variants.clearVariants();
    this.collections.clearCollections();
    console.log('OpenOrdinals API Complete reset');
  }

  /**
   * Export all API data
   */
  exportAll(): Record<string, any> {
    return {
      assets: this.assets.exportAssets(),
      traits: this.traits.exportTraits(),
      compositions: this.compositions.exportCompositions(),
      variants: this.variants.exportVariants(),
      collections: this.collections.exportCollections()
    };
  }

  /**
   * Import all API data
   */
  importAll(data: Record<string, any>): void {
    if (data.assets) {
      this.assets.importAssets(data.assets);
    }
    if (data.traits) {
      this.traits.importTraits(data.traits);
    }
    if (data.compositions) {
      this.compositions.importCompositions(data.compositions);
    }
    if (data.variants) {
      this.variants.importVariants(data.variants);
    }
    if (data.collections) {
      this.collections.importCollections(data.collections);
    }
    console.log('OpenOrdinals API Complete data imported');
  }

  /**
   * Validate all API data
   */
  validateAll(): Record<string, any> {
    return {
      assets: this.assets.validateAllAssets(),
      traits: this.traits.validateAllTraits(),
      compositions: this.compositions.validateAllCompositions(),
      variants: this.variants.validateAllVariants(),
      collections: this.collections.validateAllCollections()
    };
  }
}

// Global complete API instance
export const openOrdinalsAPI = new OpenOrdinalsAPIComplete();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).openOrdinalsAPI = openOrdinalsAPI;
  (window as any).ooAPI = openOrdinalsAPI.core;
  (window as any).assetManager = openOrdinalsAPI.assets;
  (window as any).traitManager = openOrdinalsAPI.traits;
  (window as any).compositionManager = openOrdinalsAPI.compositions;
  (window as any).variantManager = openOrdinalsAPI.variants;
  (window as any).collectionManager = openOrdinalsAPI.collections;
}

// Initialize on load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    openOrdinalsAPI.initialize();
  });
}
