/**
 * OpenOrdinals API Integration Test Runner
 * Simple test runner to validate all OpenOrdinals API functions
 */

import { openOrdinalsAPI } from './src/openordinals-api/index.js';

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

// Test runner
async function runOpenOrdinalsIntegrationTests() {
  console.log('🚀 Starting OpenOrdinals API Integration Tests...\n');

  let testsPassed = 0;
  let testsFailed = 0;

  function test(name, testFn) {
    try {
      testFn();
      console.log(`✅ ${name}`);
      testsPassed++;
    } catch (error) {
      console.log(`❌ ${name}: ${error.message}`);
      testsFailed++;
    }
  }

  function asyncTest(name, testFn) {
    return test(name, async () => {
      await testFn();
    });
  }

  // Clear all data before testing
  openOrdinalsAPI.assets.clearAssets();
  openOrdinalsAPI.traits.clearTraits();
  openOrdinalsAPI.compositions.clearCompositions();
  openOrdinalsAPI.variants.clearVariants();
  openOrdinalsAPI.collections.clearCollections();

  // Core API Tests
  console.log('📋 Testing Core API Functions...');
  test('Set and get ordinal ID', () => {
    openOrdinalsAPI.core.setId(TINY_VIKINGS_TEST_DATA.inscriptionId);
    if (openOrdinalsAPI.core.getId() !== TINY_VIKINGS_TEST_DATA.inscriptionId) {
      throw new Error('ID not set correctly');
    }
  });

  test('Set and get ordinal type', () => {
    openOrdinalsAPI.core.setType('collection');
    if (openOrdinalsAPI.core.getType() !== 'collection') {
      throw new Error('Type not set correctly');
    }
  });

  test('Set and get metadata', () => {
    const metadata = { name: 'Test Collection', version: '1.0' };
    openOrdinalsAPI.core.setMetadata(metadata);
    if (JSON.stringify(openOrdinalsAPI.core.getMetadata()) !== JSON.stringify(metadata)) {
      throw new Error('Metadata not set correctly');
    }
  });

  test('Get API status', () => {
    const status = openOrdinalsAPI.core.getStatus();
    if (!status.id || !status.type || !status.metadata) {
      throw new Error('Status missing required properties');
    }
  });

  // Asset Manager Tests
  console.log('\n📦 Testing Asset Manager Functions...');
  test('Add and retrieve assets', () => {
    const asset = TINY_VIKINGS_TEST_DATA.assets[0];
    openOrdinalsAPI.assets.addAsset(asset);
    const retrieved = openOrdinalsAPI.assets.getAsset(asset.id);
    if (JSON.stringify(retrieved) !== JSON.stringify(asset)) {
      throw new Error('Asset not retrieved correctly');
    }
  });

  test('Get all assets', () => {
    TINY_VIKINGS_TEST_DATA.assets.forEach(asset => {
      openOrdinalsAPI.assets.addAsset(asset);
    });
    const allAssets = openOrdinalsAPI.assets.getAssets();
    if (allAssets.length !== TINY_VIKINGS_TEST_DATA.assets.length) {
      throw new Error('Asset count mismatch');
    }
  });

  test('Get asset statistics', () => {
    const stats = openOrdinalsAPI.assets.getAssetStats();
    if (!stats.sprite || !stats.animation || !stats.sound) {
      throw new Error('Asset statistics incomplete');
    }
  });

  test('Validate assets', () => {
    const validation = openOrdinalsAPI.assets.validateAllAssets();
    if (validation.valid.length !== TINY_VIKINGS_TEST_DATA.assets.length) {
      throw new Error('Asset validation failed');
    }
  });

  // Trait Manager Tests
  console.log('\n🎭 Testing Trait Manager Functions...');
  test('Add and retrieve traits', () => {
    const trait = TINY_VIKINGS_TEST_DATA.traits[0];
    openOrdinalsAPI.traits.addTrait(trait);
    const retrieved = openOrdinalsAPI.traits.getTrait(trait.id);
    if (JSON.stringify(retrieved) !== JSON.stringify(trait)) {
      throw new Error('Trait not retrieved correctly');
    }
  });

  test('Get all traits', () => {
    TINY_VIKINGS_TEST_DATA.traits.forEach(trait => {
      openOrdinalsAPI.traits.addTrait(trait);
    });
    const allTraits = openOrdinalsAPI.traits.getTraits();
    if (allTraits.length !== TINY_VIKINGS_TEST_DATA.traits.length) {
      throw new Error('Trait count mismatch');
    }
  });

  test('Get trait categories', () => {
    const categories = openOrdinalsAPI.traits.getCategories();
    if (!categories.includes('Rune') || !categories.includes('Skin') || !categories.includes('Tool')) {
      throw new Error('Trait categories incomplete');
    }
  });

  test('Get trait rarities', () => {
    const rarities = openOrdinalsAPI.traits.getRarities();
    if (!rarities.includes('Common')) {
      throw new Error('Trait rarities incomplete');
    }
  });

  test('Get rarity distribution', () => {
    const distribution = openOrdinalsAPI.traits.getRarityDistribution();
    if (distribution.Common !== TINY_VIKINGS_TEST_DATA.traits.length) {
      throw new Error('Rarity distribution incorrect');
    }
  });

  test('Get category distribution', () => {
    const distribution = openOrdinalsAPI.traits.getCategoryDistribution();
    if (!distribution.Rune || !distribution.Skin || !distribution.Tool) {
      throw new Error('Category distribution incomplete');
    }
  });

  // Composition Manager Tests
  console.log('\n🎨 Testing Composition Manager Functions...');
  test('Add and retrieve compositions', () => {
    const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
    openOrdinalsAPI.compositions.addComposition(composition);
    const retrieved = openOrdinalsAPI.compositions.getComposition(composition.id);
    if (JSON.stringify(retrieved) !== JSON.stringify(composition)) {
      throw new Error('Composition not retrieved correctly');
    }
  });

  test('Get all compositions', () => {
    TINY_VIKINGS_TEST_DATA.compositions.forEach(composition => {
      openOrdinalsAPI.compositions.addComposition(composition);
    });
    const allCompositions = openOrdinalsAPI.compositions.getCompositions();
    if (allCompositions.length !== TINY_VIKINGS_TEST_DATA.compositions.length) {
      throw new Error('Composition count mismatch');
    }
  });

  await asyncTest('Export compositions', async () => {
    const composition = TINY_VIKINGS_TEST_DATA.compositions[0];
    openOrdinalsAPI.compositions.addComposition(composition);
    const exported = await openOrdinalsAPI.compositions.exportComposition(composition.id);
    if (typeof exported !== 'string' || !exported.includes(composition.id)) {
      throw new Error('Composition export failed');
    }
  });

  test('Get type distribution', () => {
    const distribution = openOrdinalsAPI.compositions.getTypeDistribution();
    if (!distribution.character || !distribution.battle) {
      throw new Error('Composition type distribution incomplete');
    }
  });

  // Variant Manager Tests
  console.log('\n🔄 Testing Variant Manager Functions...');
  test('Add and retrieve variants', () => {
    const variant = TINY_VIKINGS_TEST_DATA.variants[0];
    openOrdinalsAPI.variants.addVariant(variant);
    const retrieved = openOrdinalsAPI.variants.getVariant(variant.id);
    if (JSON.stringify(retrieved) !== JSON.stringify(variant)) {
      throw new Error('Variant not retrieved correctly');
    }
  });

  test('Get all variants', () => {
    TINY_VIKINGS_TEST_DATA.variants.forEach(variant => {
      openOrdinalsAPI.variants.addVariant(variant);
    });
    const allVariants = openOrdinalsAPI.variants.getVariants();
    if (allVariants.length !== TINY_VIKINGS_TEST_DATA.variants.length) {
      throw new Error('Variant count mismatch');
    }
  });

  test('Set and get displayed variant', () => {
    const variant = TINY_VIKINGS_TEST_DATA.variants[0];
    openOrdinalsAPI.variants.addVariant(variant);
    openOrdinalsAPI.variants.setDisplayedVariant(variant.id);
    const displayed = openOrdinalsAPI.variants.getDisplayedVariant();
    if (JSON.stringify(displayed) !== JSON.stringify(variant)) {
      throw new Error('Displayed variant not set correctly');
    }
  });

  await asyncTest('Export variants', async () => {
    const variant = TINY_VIKINGS_TEST_DATA.variants[0];
    openOrdinalsAPI.variants.addVariant(variant);
    const exported = await openOrdinalsAPI.variants.exportVariant(variant.id);
    if (typeof exported !== 'string' || !exported.includes(variant.id)) {
      throw new Error('Variant export failed');
    }
  });

  // Collection Manager Tests
  console.log('\n📚 Testing Collection Manager Functions...');
  test('Add and retrieve collections', () => {
    const collection = TINY_VIKINGS_TEST_DATA.collection;
    openOrdinalsAPI.collections.addCollection(collection);
    const retrieved = openOrdinalsAPI.collections.getCollection(collection.id);
    if (JSON.stringify(retrieved) !== JSON.stringify(collection)) {
      throw new Error('Collection not retrieved correctly');
    }
  });

  test('Get all collections', () => {
    const allCollections = openOrdinalsAPI.collections.getCollections();
    if (allCollections.length !== 1) {
      throw new Error('Collection count mismatch');
    }
  });

  test('Get protocol distribution', () => {
    const distribution = openOrdinalsAPI.collections.getProtocolDistribution();
    if (distribution.ordinals !== 1) {
      throw new Error('Protocol distribution incorrect');
    }
  });

  test('Get total items', () => {
    const totalItems = openOrdinalsAPI.collections.getTotalItems();
    if (totalItems !== TINY_VIKINGS_TEST_DATA.collection.totalCount) {
      throw new Error('Total items count incorrect');
    }
  });

  // Complete Integration Test
  console.log('\n🔗 Testing Complete Integration...');
  await asyncTest('Complete Tiny Vikings workflow', async () => {
    // Test validation
    const validation = openOrdinalsAPI.validateAll();
    if (validation.collections.valid.length !== 1) {
      throw new Error('Collection validation failed');
    }
    if (validation.traits.valid.length !== TINY_VIKINGS_TEST_DATA.traits.length) {
      throw new Error('Trait validation failed');
    }
    if (validation.assets.valid.length !== TINY_VIKINGS_TEST_DATA.assets.length) {
      throw new Error('Asset validation failed');
    }
    if (validation.compositions.valid.length !== TINY_VIKINGS_TEST_DATA.compositions.length) {
      throw new Error('Composition validation failed');
    }
    if (validation.variants.valid.length !== TINY_VIKINGS_TEST_DATA.variants.length) {
      throw new Error('Variant validation failed');
    }

    // Test export functionality
    const exportedCompositions = await openOrdinalsAPI.compositions.exportAllCompositions();
    if (Object.keys(exportedCompositions).length !== TINY_VIKINGS_TEST_DATA.compositions.length) {
      throw new Error('Composition export failed');
    }

    const exportedVariants = await openOrdinalsAPI.variants.exportAllVariants();
    if (Object.keys(exportedVariants).length !== TINY_VIKINGS_TEST_DATA.variants.length) {
      throw new Error('Variant export failed');
    }
  });

  test('Get comprehensive status', () => {
    const status = openOrdinalsAPI.getStatus();
    if (!status.core || !status.assets || !status.traits || !status.compositions || !status.variants || !status.collections) {
      throw new Error('Status incomplete');
    }
  });

  // Summary
  console.log('\n📊 Test Results:');
  console.log(`✅ Tests Passed: ${testsPassed}`);
  console.log(`❌ Tests Failed: ${testsFailed}`);
  console.log(`📈 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);

  if (testsFailed === 0) {
    console.log('\n🎉 All OpenOrdinals API integration tests passed!');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the implementation.');
  }

  return { testsPassed, testsFailed };
}

// Run the tests
runOpenOrdinalsIntegrationTests().catch(console.error);
