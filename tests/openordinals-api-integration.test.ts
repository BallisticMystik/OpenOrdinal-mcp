/**
 * OpenOrdinals API Integration Tests
 * Comprehensive test suite for all OpenOrdinals API functions
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import {
  openOrdinalsAPI,
  assetManager,
  traitManager,
  compositionManager,
  variantManager,
  collectionManager
} from '../src/openordinals-api/index.js';

// Tiny Vikings test data
const TINY_VIKINGS_TEST_DATA = {
  inscriptionId: 'f7668088d402a649885065a06a8d9e860eeabc44809d7b5804f6843f727283c7i0',
  collection: {
    id: 'tiny_vikings_collection',
    name: 'Tiny Vikings',
    description: 'A collection of 10,000 unique Viking warriors on Bitcoin',
    protocol: 'ordinals',
    totalCount: 10000
  },
  traits: [
    { id: 'rune_1', name: 'Rune', value: 'ᚤ', category: 'Rune', rarity: 'Common' },
    { id: 'skin_1', name: 'Skin', value: 'Classic', category: 'Skin', rarity: 'Common' },
    { id: 'tool_1', name: 'Tool', value: 'Plasma Pike', category: 'Tool', rarity: 'Common' },
    { id: 'beard_1', name: 'Beard', value: 'Skadi\'s Huntress (Brown)', category: 'Beard', rarity: 'Common' },
    { id: 'outfit_1', name: 'Outfit', value: 'Big Fur', category: 'Outfit', rarity: 'Common' },
    { id: 'eyewear_1', name: 'Eyewear', value: 'Blues', category: 'Eyewear', rarity: 'Common' },
    { id: 'headwear_1', name: 'Headwear', value: 'Bone and skin', category: 'Headwear', rarity: 'Common' },
    { id: 'background_1', name: 'Background', value: 'Forest', category: 'Background', rarity: 'Common' }
  ],
  assets: [
    { id: 'sprite_1', type: 'sprite', data: { width: 32, height: 32, frames: 4 } },
    { id: 'animation_1', type: 'animation', data: { name: 'idle', duration: 1000 } },
    { id: 'sound_1', type: 'sound', data: { format: 'wav', duration: 2.5 } }
  ],
  compositions: [
    { id: 'character_1', type: 'character', data: { pose: 'idle', animation: 'walk' } },
    { id: 'battle_1', type: 'battle', data: { scene: 'forest', participants: 2 } }
  ],
  variants: [
    { id: 'viking_1', type: 'character', data: { class: 'warrior', level: 1 } },
    { id: 'berserker_1', type: 'character', data: { class: 'berserker', level: 5 } }
  ]
};

describe('OpenOrdinals API Integration Tests', () => {
  beforeEach(() => {
    // Clear all data before each test
    assetManager.clearAssets();
    traitManager.clearTraits();
    compositionManager.clearCompositions();
    variantManager.clearVariants();
    collectionManager.clearCollections();
  });

  describe('Core API Functions', () => {
    it('should set and get ordinal ID', () => {
      const testId = TINY_VIKINGS_TEST_DATA.inscriptionId;
      openOrdinalsAPI.core.setId(testId);
      expect(openOrdinalsAPI.core.getId()).toBe(testId);
    });

    it('should set and get ordinal type', () => {
      const testType = 'collection';
      openOrdinalsAPI.core.setType(testType);
      expect(openOrdinalsAPI.core.getType()).toBe(testType);
    });

    it('should set and get metadata', () => {
      const metadata = { name: 'Test Collection', version: '1.0' };
      openOrdinalsAPI.core.setMetadata(metadata);
      expect(openOrdinalsAPI.core.getMetadata()).toEqual(metadata);
    });

    it('should get API status', () => {
      const status = openOrdinalsAPI.core.getStatus();
      expect(status).toHaveProperty('id');
      expect(status).toHaveProperty('type');
      expect(status).toHaveProperty('metadata');
    });
  });

  describe('Asset Manager Functions', () => {
    it('should add and retrieve assets', () => {
      const asset = TINY_VIKINGS_TEST_DATA.assets[0];
      assetManager.addAsset(asset);
      
      const retrieved = assetManager.getAsset(asset.id);
      expect(retrieved).toEqual(asset);
    });

    it('should get all assets', () => {
      TINY_VIKINGS_TEST_DATA.assets.forEach(asset => {
        assetManager.addAsset(asset);
      });

      const allAssets = assetManager.getAssets();
      expect(allAssets).toHaveLength(TINY_VIKINGS_TEST_DATA.assets.length);
    });

    it('should get asset statistics', () => {
      TINY_VIKINGS_TEST_DATA.assets.forEach(asset => {
        assetManager.addAsset(asset);
      });

      const stats = assetManager.getAssetStats();
      expect(stats).toHaveProperty('sprite');
      expect(stats).toHaveProperty('animation');
      expect(stats).toHaveProperty('sound');
    });

    it('should validate assets', () => {
      const asset = TINY_VIKINGS_TEST_DATA.assets[0];
      assetManager.addAsset(asset);

      const validation = assetManager.validateAllAssets();
      expect(validation.valid).toHaveLength(1);
      expect(validation.invalid).toHaveLength(0);
    });

    it('should remove assets', () => {
      const asset = TINY_VIKINGS_TEST_DATA.assets[0];
      assetManager.addAsset(asset);
      assetManager.removeAsset(asset.id);

      expect(() => assetManager.getAsset(asset.id)).toThrow();
    });

    it('should clear all assets', () => {
      TINY_VIKINGS_TEST_DATA.assets.forEach(asset => {
        assetManager.addAsset(asset);
      });

      assetManager.clearAssets();
      expect(assetManager.getAssets()).toHaveLength(0);
    });
  });

  describe('Trait Manager Functions', () => {
    it('should add and retrieve traits', () => {
      const trait = TINY_VIKINGS_TEST_DATA.traits[0];
      traitManager.addTrait(trait);

      const retrieved = traitManager.getTrait(trait.id);
      expect(retrieved).toEqual(trait);
    });

    it('should get all traits', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      const allTraits = traitManager.getTraits();
      expect(allTraits).toHaveLength(TINY_VIKINGS_TEST_DATA.traits.length);
    });

    it('should get trait categories', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      const categories = traitManager.getCategories();
      expect(categories).toContain('Rune');
      expect(categories).toContain('Skin');
      expect(categories).toContain('Tool');
    });

    it('should get trait rarities', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      const rarities = traitManager.getRarities();
      expect(rarities).toContain('Common');
    });

    it('should get rarity distribution', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      const distribution = traitManager.getRarityDistribution();
      expect(distribution).toHaveProperty('Common');
      expect(distribution.Common).toBe(TINY_VIKINGS_TEST_DATA.traits.length);
    });

    it('should get category distribution', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      const distribution = traitManager.getCategoryDistribution();
      expect(distribution).toHaveProperty('Rune');
      expect(distribution).toHaveProperty('Skin');
      expect(distribution).toHaveProperty('Tool');
    });

    it('should validate traits', () => {
      const trait = TINY_VIKINGS_TEST_DATA.traits[0];
      traitManager.addTrait(trait);

      const validation = traitManager.validateAllTraits();
      expect(validation.valid).toHaveLength(1);
      expect(validation.invalid).toHaveLength(0);
    });

    it('should remove traits', () => {
      const trait = TINY_VIKINGS_TEST_DATA.traits[0];
      traitManager.addTrait(trait);
      traitManager.removeTrait(trait.id);

      expect(() => traitManager.getTrait(trait.id)).toThrow();
    });

    it('should clear all traits', () => {
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        traitManager.addTrait(trait);
      });

      traitManager.clearTraits();
      expect(traitManager.getTraits()).toHaveLength(0);
    });
  });

  describe('Composition Manager Functions', () => {
    it('should add and retrieve compositions', () => {
      const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
      compositionManager.addComposition(composition);

      const retrieved = compositionManager.getComposition(composition.id);
      expect(retrieved).toEqual(composition);
    });

    it('should get all compositions', () => {
      TINY_VIKINGS_TEST_DATA.compositions.forEach(composition => {
        compositionManager.addComposition(composition);
      });

      const allCompositions = compositionManager.getCompositions();
      expect(allCompositions).toHaveLength(TINY_VIKINGS_TEST_DATA.compositions.length);
    });

    it('should export compositions', async () => {
      const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
      compositionManager.addComposition(composition);

      const exported = await compositionManager.exportComposition(composition.id);
      expect(typeof exported).toBe('string');
      expect(exported).toContain(composition.id);
    });

    it('should get type distribution', () => {
      TINY_VIKINGS_TEST_DATA.compositions.forEach(composition => {
        compositionManager.addComposition(composition);
      });

      const distribution = compositionManager.getTypeDistribution();
      expect(distribution).toHaveProperty('character');
      expect(distribution).toHaveProperty('battle');
    });

    it('should validate compositions', () => {
      const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
      compositionManager.addComposition(composition);

      const validation = compositionManager.validateAllCompositions();
      expect(validation.valid).toHaveLength(1);
      expect(validation.invalid).toHaveLength(0);
    });

    it('should remove compositions', () => {
      const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
      compositionManager.addComposition(composition);
      compositionManager.removeComposition(composition.id);

      expect(() => compositionManager.getComposition(composition.id)).toThrow();
    });

    it('should clear all compositions', () => {
      TINY_VIKINGS_TEST_DATA.compositions.forEach(composition => {
        compositionManager.addComposition(composition);
      });

      compositionManager.clearCompositions();
      expect(compositionManager.getCompositions()).toHaveLength(0);
    });
  });

  describe('Variant Manager Functions', () => {
    it('should add and retrieve variants', () => {
      const variant = TINY_VIKINGS_TEST_DATA.variants[0];
      variantManager.addVariant(variant);

      const retrieved = variantManager.getVariant(variant.id);
      expect(retrieved).toEqual(variant);
    });

    it('should get all variants', () => {
      TINY_VIKINGS_TEST_DATA.variants.forEach(variant => {
        variantManager.addVariant(variant);
      });

      const allVariants = variantManager.getVariants();
      expect(allVariants).toHaveLength(TINY_VIKINGS_TEST_DATA.variants.length);
    });

    it('should set and get displayed variant', () => {
      const variant = TINY_VIKINGS_TEST_DATA.variants[0];
      variantManager.addVariant(variant);
      variantManager.setDisplayedVariant(variant.id);

      const displayed = variantManager.getDisplayedVariant();
      expect(displayed).toEqual(variant);
    });

    it('should export variants', async () => {
      const variant = TINY_VIKINGS_TEST_DATA.variants[0];
      variantManager.addVariant(variant);

      const exported = await variantManager.exportVariant(variant.id);
      expect(typeof exported).toBe('string');
      expect(exported).toContain(variant.id);
    });

    it('should get type distribution', () => {
      TINY_VIKINGS_TEST_DATA.variants.forEach(variant => {
        variantManager.addVariant(variant);
      });

      const distribution = variantManager.getTypeDistribution();
      expect(distribution).toHaveProperty('character');
    });

    it('should validate variants', () => {
      const variant = TINY_VIKINGS_TEST_DATA.variants[0];
      variantManager.addVariant(variant);

      const validation = variantManager.validateAllVariants();
      expect(validation.valid).toHaveLength(1);
      expect(validation.invalid).toHaveLength(0);
    });

    it('should remove variants', () => {
      const variant = TINY_VIKINGS_TEST_DATA.variants[0];
      variantManager.addVariant(variant);
      variantManager.removeVariant(variant.id);

      expect(() => variantManager.getVariant(variant.id)).toThrow();
    });

    it('should clear all variants', () => {
      TINY_VIKINGS_TEST_DATA.variants.forEach(variant => {
        variantManager.addVariant(variant);
      });

      variantManager.clearVariants();
      expect(variantManager.getVariants()).toHaveLength(0);
    });
  });

  describe('Collection Manager Functions', () => {
    it('should add and retrieve collections', () => {
      const collection = TINY_VIKINGS_TEST_DATA.collection;
      collectionManager.addCollection(collection);

      const retrieved = collectionManager.getCollection(collection.id);
      expect(retrieved).toEqual(collection);
    });

    it('should get all collections', () => {
      collectionManager.addCollection(TINY_VIKINGS_TEST_DATA.collection);

      const allCollections = collectionManager.getCollections();
      expect(allCollections).toHaveLength(1);
    });

    it('should get protocol distribution', () => {
      collectionManager.addCollection(TINY_VIKINGS_TEST_DATA.collection);

      const distribution = collectionManager.getProtocolDistribution();
      expect(distribution).toHaveProperty('ordinals');
      expect(distribution.ordinals).toBe(1);
    });

    it('should get total items', () => {
      collectionManager.addCollection(TINY_VIKINGS_TEST_DATA.collection);

      const totalItems = collectionManager.getTotalItems();
      expect(totalItems).toBe(TINY_VIKINGS_TEST_DATA.collection.totalCount);
    });

    it('should validate collections', () => {
      const collection = TINY_VIKINGS_TEST_DATA.collection;
      collectionManager.addCollection(collection);

      const validation = collectionManager.validateAllCollections();
      expect(validation.valid).toHaveLength(1);
      expect(validation.invalid).toHaveLength(0);
    });

    it('should remove collections', () => {
      const collection = TINY_VIKINGS_TEST_DATA.collection;
      collectionManager.addCollection(collection);
      collectionManager.removeCollection(collection.id);

      expect(() => collectionManager.getCollection(collection.id)).toThrow();
    });

    it('should clear all collections', () => {
      collectionManager.addCollection(TINY_VIKINGS_TEST_DATA.collection);
      collectionManager.clearCollections();

      expect(collectionManager.getCollections()).toHaveLength(0);
    });
  });

  describe('Complete API Integration', () => {
    it('should handle complete Tiny Vikings workflow', async () => {
      // Set up core data
      openOrdinalsAPI.core.setId(TINY_VIKINGS_TEST_DATA.inscriptionId);
      openOrdinalsAPI.core.setType('collection');
      openOrdinalsAPI.core.setMetadata({ name: 'Tiny Vikings', version: '1.0' });

      // Add collection
      openOrdinalsAPI.collections.addCollection(TINY_VIKINGS_TEST_DATA.collection);

      // Add traits
      TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
        openOrdinalsAPI.traits.addTrait(trait);
      });

      // Add assets
      TINY_VIKINGS_TEST_DATA.assets.forEach(asset => {
        openOrdinalsAPI.assets.addAsset(asset);
      });

      // Add compositions
      TINY_VIKINGS_TEST_DATA.compositions.forEach(composition => {
        openOrdinalsAPI.compositions.addComposition(composition);
      });

      // Add variants
      TINY_VIKINGS_TEST_DATA.variants.forEach(variant => {
        openOrdinalsAPI.variants.addVariant(variant);
      });

      // Verify data integrity
      expect(openOrdinalsAPI.core.getId()).toBe(TINY_VIKINGS_TEST_DATA.inscriptionId);
      expect(openOrdinalsAPI.collections.getCollections()).toHaveLength(1);
      expect(openOrdinalsAPI.traits.getTraits()).toHaveLength(TINY_VIKINGS_TEST_DATA.traits.length);
      expect(openOrdinalsAPI.assets.getAssets()).toHaveLength(TINY_VIKINGS_TEST_DATA.assets.length);
      expect(openOrdinalsAPI.compositions.getCompositions()).toHaveLength(TINY_VIKINGS_TEST_DATA.compositions.length);
      expect(openOrdinalsAPI.variants.getVariants()).toHaveLength(TINY_VIKINGS_TEST_DATA.variants.length);

      // Test validation
      const validation = openOrdinalsAPI.validateAll();
      expect(validation.collections.valid).toHaveLength(1);
      expect(validation.traits.valid).toHaveLength(TINY_VIKINGS_TEST_DATA.traits.length);
      expect(validation.assets.valid).toHaveLength(TINY_VIKINGS_TEST_DATA.assets.length);
      expect(validation.compositions.valid).toHaveLength(TINY_VIKINGS_TEST_DATA.compositions.length);
      expect(validation.variants.valid).toHaveLength(TINY_VIKINGS_TEST_DATA.variants.length);

      // Test export functionality
      const exportedCompositions = await openOrdinalsAPI.compositions.exportAllCompositions();
      expect(Object.keys(exportedCompositions)).toHaveLength(TINY_VIKINGS_TEST_DATA.compositions.length);

      const exportedVariants = await openOrdinalsAPI.variants.exportAllVariants();
      expect(Object.keys(exportedVariants)).toHaveLength(TINY_VIKINGS_TEST_DATA.variants.length);
    });

    it('should handle error cases gracefully', () => {
      // Test invalid asset
      expect(() => assetManager.addAsset({} as any)).toThrow();

      // Test invalid trait
      expect(() => traitManager.addTrait({} as any)).toThrow();

      // Test invalid composition
      expect(() => compositionManager.addComposition({} as any)).toThrow();

      // Test invalid variant
      expect(() => variantManager.addVariant({} as any)).toThrow();

      // Test invalid collection
      expect(() => collectionManager.addCollection({} as any)).toThrow();
    });

    it('should provide comprehensive status information', () => {
      const status = openOrdinalsAPI.getStatus();
      
      expect(status).toHaveProperty('core');
      expect(status).toHaveProperty('assets');
      expect(status).toHaveProperty('traits');
      expect(status).toHaveProperty('compositions');
      expect(status).toHaveProperty('variants');
      expect(status).toHaveProperty('collections');

      expect(status.core).toHaveProperty('id');
      expect(status.core).toHaveProperty('type');
      expect(status.core).toHaveProperty('metadata');

      expect(status.assets).toHaveProperty('count');
      expect(status.traits).toHaveProperty('count');
      expect(status.compositions).toHaveProperty('count');
      expect(status.variants).toHaveProperty('count');
      expect(status.collections).toHaveProperty('count');
    });
  });
});
