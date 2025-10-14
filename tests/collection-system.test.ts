/**
 * OpenOrdinals Collection System Tests
 * Comprehensive test suite for collection management and attributes handling
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { CollectionManager, createCollectionManager } from '../src/collection-manager';
import { AttributesHandler, createAttributesHandler } from '../src/attributes-handler';
import { MetadataManager, createMetadataManager } from '../src/metadata-core';

describe('CollectionManager', () => {
  let collectionManager: CollectionManager;
  let metadataManager: MetadataManager;

  beforeEach(() => {
    metadataManager = createMetadataManager();
    collectionManager = createCollectionManager(metadataManager);
  });

  describe('collection management', () => {
    it('should create a new collection', () => {
      const collectionId = collectionManager.createCollection('Test Collection', 'A test collection');
      
      expect(collectionId).toBeDefined();
      expect(collectionId).toMatch(/^collection_\d+_[a-z0-9]+$/);
    });

    it('should get collection by ID', () => {
      const collectionId = collectionManager.createCollection('Test Collection');
      const collection = collectionManager.getCollection(collectionId);
      
      expect(collection).toBeDefined();
      expect(collection?.name).toBe('Test Collection');
      expect(collection?.totalCount).toBe(0);
    });

    it('should update collection information', () => {
      const collectionId = collectionManager.createCollection('Test Collection');
      const success = collectionManager.updateCollection(collectionId, {
        description: 'Updated description',
        url: 'https://example.com'
      });
      
      expect(success).toBe(true);
      
      const collection = collectionManager.getCollection(collectionId);
      expect(collection?.description).toBe('Updated description');
      expect(collection?.url).toBe('https://example.com');
    });

    it('should delete collection', () => {
      const collectionId = collectionManager.createCollection('Test Collection');
      const deleted = collectionManager.deleteCollection(collectionId);
      
      expect(deleted).toBe(true);
      expect(collectionManager.getCollection(collectionId)).toBeUndefined();
    });

    it('should get all collections', () => {
      const id1 = collectionManager.createCollection('Collection 1');
      const id2 = collectionManager.createCollection('Collection 2');
      
      const collections = collectionManager.getAllCollections();
      expect(collections).toHaveLength(2);
      expect(collections.map(c => c.id)).toContain(id1);
      expect(collections.map(c => c.id)).toContain(id2);
    });
  });

  describe('collection items', () => {
    let collectionId: string;

    beforeEach(() => {
      collectionId = collectionManager.createCollection('Test Collection');
    });

    it('should add item to collection', () => {
      const itemId = collectionManager.addCollectionItem(collectionId, {
        name: 'Test Item',
        attributes: { color: ['red'], size: ['large'] }
      });
      
      expect(itemId).toBeDefined();
      expect(itemId).toMatch(/^item_\d+_[a-z0-9]+$/);
    });

    it('should get collection items', () => {
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 1',
        attributes: { color: ['red'] }
      });
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 2',
        attributes: { color: ['blue'] }
      });
      
      const items = collectionManager.getCollectionItems(collectionId);
      expect(items).toHaveLength(2);
      expect(items[0].name).toBe('Item 1');
      expect(items[1].name).toBe('Item 2');
    });

    it('should get collection item by ID', () => {
      const itemId = collectionManager.addCollectionItem(collectionId, {
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      
      const item = collectionManager.getCollectionItem(collectionId, itemId);
      expect(item).toBeDefined();
      expect(item?.name).toBe('Test Item');
      expect(item?.attributes.color).toEqual(['red']);
    });

    it('should update collection item', () => {
      const itemId = collectionManager.addCollectionItem(collectionId, {
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      
      const success = collectionManager.updateCollectionItem(collectionId, itemId, {
        name: 'Updated Item',
        attributes: { color: ['blue'], size: ['large'] }
      });
      
      expect(success).toBe(true);
      
      const item = collectionManager.getCollectionItem(collectionId, itemId);
      expect(item?.name).toBe('Updated Item');
      expect(item?.attributes.color).toEqual(['blue']);
      expect(item?.attributes.size).toEqual(['large']);
    });

    it('should remove item from collection', () => {
      const itemId = collectionManager.addCollectionItem(collectionId, {
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      
      const removed = collectionManager.removeCollectionItem(collectionId, itemId);
      expect(removed).toBe(true);
      
      const item = collectionManager.getCollectionItem(collectionId, itemId);
      expect(item).toBeUndefined();
    });

    it('should update collection count when adding/removing items', () => {
      const itemId1 = collectionManager.addCollectionItem(collectionId, {
        name: 'Item 1',
        attributes: { color: ['red'] }
      });
      
      let collection = collectionManager.getCollection(collectionId);
      expect(collection?.totalCount).toBe(1);
      
      const itemId2 = collectionManager.addCollectionItem(collectionId, {
        name: 'Item 2',
        attributes: { color: ['blue'] }
      });
      
      collection = collectionManager.getCollection(collectionId);
      expect(collection?.totalCount).toBe(2);
      
      collectionManager.removeCollectionItem(collectionId, itemId1);
      
      collection = collectionManager.getCollection(collectionId);
      expect(collection?.totalCount).toBe(1);
    });
  });

  describe('collection search', () => {
    let collectionId: string;

    beforeEach(() => {
      collectionId = collectionManager.createCollection('Test Collection');
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Red Item',
        attributes: { color: ['red'], size: ['large'] }
      });
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Blue Item',
        attributes: { color: ['blue'], size: ['small'] }
      });
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Green Item',
        attributes: { color: ['green'], size: ['medium'] }
      });
    });

    it('should search items by name', () => {
      const results = collectionManager.searchCollectionItems(collectionId, {
        name: 'Red'
      });
      
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Red Item');
    });

    it('should search items by attributes', () => {
      const results = collectionManager.searchCollectionItems(collectionId, {
        attributes: { color: ['red'] }
      });
      
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Red Item');
    });

    it('should apply pagination', () => {
      const results = collectionManager.searchCollectionItems(collectionId, {
        limit: 2,
        offset: 1
      });
      
      expect(results).toHaveLength(2);
    });
  });

  describe('collection statistics', () => {
    let collectionId: string;

    beforeEach(() => {
      collectionId = collectionManager.createCollection('Test Collection');
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 1',
        attributes: { color: ['red'], size: ['large'] }
      });
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 2',
        attributes: { color: ['blue'], size: ['small'] }
      });
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 3',
        attributes: { color: ['red'], size: ['medium'] }
      });
    });

    it('should get collection statistics', () => {
      const stats = collectionManager.getCollectionStats(collectionId);
      
      expect(stats).toBeDefined();
      expect(stats?.totalItems).toBe(3);
      expect(stats?.uniqueAttributes.color).toBe(3);
      expect(stats?.uniqueAttributes.size).toBe(3);
      expect(stats?.attributeValues.color).toContain('red');
      expect(stats?.attributeValues.color).toContain('blue');
    });

    it('should get collection attributes', () => {
      const attributes = collectionManager.getCollectionAttributes(collectionId);
      
      expect(attributes).toBeDefined();
      expect(attributes?.color).toContain('red');
      expect(attributes?.color).toContain('blue');
      expect(attributes?.size).toContain('large');
      expect(attributes?.size).toContain('small');
      expect(attributes?.size).toContain('medium');
    });
  });

  describe('collection validation', () => {
    it('should validate collection integrity', () => {
      const collectionId = collectionManager.createCollection('Test Collection');
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 1',
        attributes: { color: ['red'] }
      });
      
      const validation = collectionManager.validateCollectionIntegrity(collectionId);
      expect(validation.valid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });

    it('should detect integrity issues', () => {
      const collectionId = collectionManager.createCollection('Test Collection');
      
      // Manually add items to create inconsistency
      const items = collectionManager.getCollectionItems(collectionId);
      items.push({
        id: 'duplicate_id',
        name: 'Item 1',
        attributes: { color: ['red'] }
      });
      items.push({
        id: 'duplicate_id', // Duplicate ID
        name: 'Item 2',
        attributes: { color: ['blue'] }
      });
      
      const validation = collectionManager.validateCollectionIntegrity(collectionId);
      expect(validation.valid).toBe(false);
      expect(validation.issues).toContain('Duplicate item IDs found');
    });
  });

  describe('collection export/import', () => {
    it('should export collection as metadata', () => {
      const collectionId = collectionManager.createCollection('Test Collection', 'A test collection');
      
      collectionManager.addCollectionItem(collectionId, {
        name: 'Item 1',
        attributes: { color: ['red'] }
      });
      
      const metadata = collectionManager.exportCollectionAsMetadata(collectionId);
      
      expect(metadata).toBeDefined();
      expect(metadata.collection?.name).toBe('Test Collection');
      expect(metadata.collection?.description).toBe('A test collection');
    });

    it('should import collection from metadata', () => {
      const metadata = {
        id: 'test_metadata',
        collection: {
          name: 'Imported Collection',
          description: 'An imported collection',
          totalCount: 0
        }
      };
      
      const collectionId = collectionManager.importCollectionFromMetadata(metadata);
      
      expect(collectionId).toBeDefined();
      const collection = collectionManager.getCollection(collectionId);
      expect(collection?.name).toBe('Imported Collection');
      expect(collection?.description).toBe('An imported collection');
    });
  });
});

describe('AttributesHandler', () => {
  let attributesHandler: AttributesHandler;

  beforeEach(() => {
    attributesHandler = createAttributesHandler();
  });

  describe('basic operations', () => {
    it('should set item attributes', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toEqual(['red']);
      expect(attributes?.size).toEqual(['large']);
    });

    it('should update specific attribute', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'] });
      attributesHandler.updateItemAttribute('item1', 'color', ['blue', 'green']);
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toEqual(['blue', 'green']);
    });

    it('should remove attribute from item', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      attributesHandler.removeItemAttribute('item1', 'color');
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toBeUndefined();
      expect(attributes?.size).toEqual(['large']);
    });
  });

  describe('attribute values', () => {
    beforeEach(() => {
      attributesHandler.setItemAttributes('item1', { color: ['red'] });
    });

    it('should add value to existing attribute', () => {
      attributesHandler.addAttributeValue('item1', 'color', 'blue');
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toContain('red');
      expect(attributes?.color).toContain('blue');
    });

    it('should not add duplicate values', () => {
      attributesHandler.addAttributeValue('item1', 'color', 'red');
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toEqual(['red']);
    });

    it('should remove value from attribute', () => {
      attributesHandler.addAttributeValue('item1', 'color', 'blue');
      attributesHandler.removeAttributeValue('item1', 'color', 'red');
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes?.color).toEqual(['blue']);
    });
  });

  describe('attribute merging', () => {
    it('should merge attributes from multiple items', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      attributesHandler.setItemAttributes('item2', { color: ['blue'], material: ['wood'] });
      
      const merged = attributesHandler.mergeAttributes(['item1', 'item2']);
      
      expect(merged.color).toContain('red');
      expect(merged.color).toContain('blue');
      expect(merged.size).toEqual(['large']);
      expect(merged.material).toEqual(['wood']);
    });

    it('should handle duplicate values in merge', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'] });
      attributesHandler.setItemAttributes('item2', { color: ['red', 'blue'] });
      
      const merged = attributesHandler.mergeAttributes(['item1', 'item2']);
      expect(merged.color).toEqual(['red', 'blue']);
    });
  });

  describe('attribute filtering', () => {
    beforeEach(() => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      attributesHandler.setItemAttributes('item2', { color: ['blue'], size: ['small'] });
      attributesHandler.setItemAttributes('item3', { color: ['green'], size: ['large'] });
    });

    it('should filter by equals operator', () => {
      const results = attributesHandler.filterItemsByAttributes([
        { key: 'color', operator: 'equals', value: 'red' }
      ]);
      
      expect(results).toEqual(['item1']);
    });

    it('should filter by contains operator', () => {
      const results = attributesHandler.filterItemsByAttributes([
        { key: 'color', operator: 'contains', value: 'bl' }
      ]);
      
      expect(results).toEqual(['item2']);
    });

    it('should filter by in operator', () => {
      const results = attributesHandler.filterItemsByAttributes([
        { key: 'color', operator: 'in', values: ['red', 'blue'] }
      ]);
      
      expect(results).toContain('item1');
      expect(results).toContain('item2');
      expect(results).not.toContain('item3');
    });

    it('should filter by exists operator', () => {
      const results = attributesHandler.filterItemsByAttributes([
        { key: 'material', operator: 'exists' }
      ]);
      
      expect(results).toHaveLength(0);
    });

    it('should filter by not_exists operator', () => {
      const results = attributesHandler.filterItemsByAttributes([
        { key: 'material', operator: 'not_exists' }
      ]);
      
      expect(results).toHaveLength(3);
    });
  });

  describe('attribute search', () => {
    beforeEach(() => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      attributesHandler.setItemAttributes('item2', { color: ['blue'], size: ['small'] });
      attributesHandler.setItemAttributes('item3', { color: ['green'], size: ['medium'] });
    });

    it('should search with filters', () => {
      const results = attributesHandler.searchItems({
        filters: [{ key: 'color', operator: 'equals', value: 'red' }]
      });
      
      expect(results).toEqual(['item1']);
    });

    it('should apply sorting', () => {
      const results = attributesHandler.searchItems({
        sortBy: 'color',
        sortOrder: 'asc'
      });
      
      expect(results[0]).toBe('item2'); // blue
      expect(results[1]).toBe('item3'); // green
      expect(results[2]).toBe('item1'); // red
    });

    it('should apply pagination', () => {
      const results = attributesHandler.searchItems({
        limit: 2,
        offset: 1
      });
      
      expect(results).toHaveLength(2);
    });
  });

  describe('attribute statistics', () => {
    beforeEach(() => {
      attributesHandler.setItemAttributes('item1', { color: ['red'], size: ['large'] });
      attributesHandler.setItemAttributes('item2', { color: ['blue'], size: ['small'] });
      attributesHandler.setItemAttributes('item3', { color: ['red'], size: ['medium'] });
    });

    it('should get attribute statistics', () => {
      const stats = attributesHandler.getAttributeStats();
      
      expect(stats.totalAttributes).toBe(3);
      expect(stats.uniqueKeys).toContain('color');
      expect(stats.uniqueKeys).toContain('size');
      expect(stats.keyCounts.color).toBe(3);
      expect(stats.keyCounts.size).toBe(3);
      expect(stats.valueCounts.color.red).toBe(2);
      expect(stats.valueCounts.color.blue).toBe(1);
    });

    it('should get unique values for key', () => {
      const values = attributesHandler.getUniqueValuesForKey('color');
      
      expect(values).toContain('red');
      expect(values).toContain('blue');
      expect(values).not.toContain('green');
    });

    it('should get items with specific attribute', () => {
      const items = attributesHandler.getItemsWithAttribute('color');
      
      expect(items).toHaveLength(3);
      expect(items).toContain('item1');
      expect(items).toContain('item2');
      expect(items).toContain('item3');
    });
  });

  describe('attribute validation', () => {
    it('should validate correct attributes', () => {
      const attributes = { color: ['red', 'blue'], size: ['large'] };
      const validation = attributesHandler.validateAttributes(attributes);
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect validation errors', () => {
      const attributes = { 
        color: ['red', 'blue'], 
        size: 'large', // Should be array
        invalid: [null, undefined] // Invalid values
      };
      const validation = attributesHandler.validateAttributes(attributes);
      
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe('cleanup operations', () => {
    it('should clear all attributes', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'] });
      attributesHandler.clearAllAttributes();
      
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes).toBeUndefined();
    });

    it('should remove item attributes', () => {
      attributesHandler.setItemAttributes('item1', { color: ['red'] });
      const removed = attributesHandler.removeItemAttributes('item1');
      
      expect(removed).toBe(true);
      const attributes = attributesHandler.getItemAttributes('item1');
      expect(attributes).toBeUndefined();
    });
  });
});
