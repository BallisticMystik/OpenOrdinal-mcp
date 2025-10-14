/**
 * OpenOrdinals Collection Manager
 * Handles collection metadata and item management
 */

import { Collection, Attributes, Metadata, MetadataManager } from './metadata-core';
import { MetadataOptions } from './metadata-types';

export interface CollectionItem {
  id: string;
  name: string;
  attributes: Attributes;
  metadata?: Metadata;
}

export interface CollectionSearchOptions {
  name?: string;
  attributes?: { [key: string]: any };
  limit?: number;
  offset?: number;
}

export interface CollectionStats {
  totalItems: number;
  uniqueAttributes: { [key: string]: number };
  attributeValues: { [key: string]: (string | number)[] };
}

/**
 * Collection Manager Class
 * Manages collections and their items
 */
export class CollectionManager {
  private metadataManager: MetadataManager;
  private collections: Map<string, Collection> = new Map();
  private collectionItems: Map<string, CollectionItem[]> = new Map();

  constructor(metadataManager: MetadataManager) {
    this.metadataManager = metadataManager;
  }

  /**
   * Create a new collection
   */
  createCollection(name: string, description?: string, url?: string): string {
    const collectionId = `collection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const collection: Collection = {
      name,
      description,
      url,
      totalCount: 0
    };

    this.collections.set(collectionId, collection);
    this.collectionItems.set(collectionId, []);
    
    return collectionId;
  }

  /**
   * Get collection by ID
   */
  getCollection(collectionId: string): Collection | undefined {
    return this.collections.get(collectionId);
  }

  /**
   * Update collection information
   */
  updateCollection(collectionId: string, updates: Partial<Collection>): boolean {
    const collection = this.collections.get(collectionId);
    if (!collection) return false;

    const updated = { ...collection, ...updates };
    this.collections.set(collectionId, updated);
    return true;
  }

  /**
   * Delete collection
   */
  deleteCollection(collectionId: string): boolean {
    const deleted = this.collections.delete(collectionId);
    this.collectionItems.delete(collectionId);
    return deleted;
  }

  /**
   * Add item to collection
   */
  addCollectionItem(collectionId: string, itemData: Omit<CollectionItem, 'id'>): string {
    const collection = this.collections.get(collectionId);
    if (!collection) {
      throw new Error(`Collection ${collectionId} not found`);
    }

    const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const item: CollectionItem = {
      id: itemId,
      ...itemData
    };

    const items = this.collectionItems.get(collectionId) || [];
    items.push(item);
    this.collectionItems.set(collectionId, items);

    // Update collection count
    collection.totalCount = items.length;
    this.collections.set(collectionId, collection);

    return itemId;
  }

  /**
   * Get collection items
   */
  getCollectionItems(collectionId: string): CollectionItem[] {
    return this.collectionItems.get(collectionId) || [];
  }

  /**
   * Get collection item by ID
   */
  getCollectionItem(collectionId: string, itemId: string): CollectionItem | undefined {
    const items = this.collectionItems.get(collectionId) || [];
    return items.find(item => item.id === itemId);
  }

  /**
   * Update collection item
   */
  updateCollectionItem(collectionId: string, itemId: string, updates: Partial<CollectionItem>): boolean {
    const items = this.collectionItems.get(collectionId);
    if (!items) return false;

    const itemIndex = items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return false;

    items[itemIndex] = { ...items[itemIndex], ...updates };
    this.collectionItems.set(collectionId, items);
    return true;
  }

  /**
   * Remove item from collection
   */
  removeCollectionItem(collectionId: string, itemId: string): boolean {
    const items = this.collectionItems.get(collectionId);
    if (!items) return false;

    const itemIndex = items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return false;

    items.splice(itemIndex, 1);
    this.collectionItems.set(collectionId, items);

    // Update collection count
    const collection = this.collections.get(collectionId);
    if (collection) {
      collection.totalCount = items.length;
      this.collections.set(collectionId, collection);
    }

    return true;
  }

  /**
   * Search collection items
   */
  searchCollectionItems(collectionId: string, options: CollectionSearchOptions): CollectionItem[] {
    let items = this.collectionItems.get(collectionId) || [];

    // Filter by name
    if (options.name) {
      items = items.filter(item => 
        item.name.toLowerCase().includes(options.name!.toLowerCase())
      );
    }

    // Filter by attributes
    if (options.attributes) {
      items = items.filter(item => {
        return Object.entries(options.attributes!).every(([key, value]) => {
          const itemValue = item.attributes[key];
          if (Array.isArray(value)) {
            // If filter value is array, check if any item values match
            return Array.isArray(itemValue) 
              ? itemValue.some(v => value.includes(v))
              : value.includes(itemValue);
          } else {
            // If filter value is single value, check if item contains it
            return Array.isArray(itemValue) 
              ? itemValue.includes(value)
              : itemValue === value;
          }
        });
      });
    }

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return items.slice(offset, offset + limit);
  }

  /**
   * Get collection statistics
   */
  getCollectionStats(collectionId: string): CollectionStats | undefined {
    const items = this.collectionItems.get(collectionId);
    if (!items) return undefined;

    const uniqueAttributes: { [key: string]: number } = {};
    const attributeValues: { [key: string]: (string | number)[] } = {};

    items.forEach(item => {
      Object.entries(item.attributes).forEach(([key, values]) => {
        if (!uniqueAttributes[key]) {
          uniqueAttributes[key] = 0;
          attributeValues[key] = [];
        }
        
        uniqueAttributes[key]++;
        
        if (Array.isArray(values)) {
          values.forEach(value => {
            if (!attributeValues[key].includes(value)) {
              attributeValues[key].push(value);
            }
          });
        } else {
          if (!attributeValues[key].includes(values)) {
            attributeValues[key].push(values);
          }
        }
      });
    });

    return {
      totalItems: items.length,
      uniqueAttributes,
      attributeValues
    };
  }

  /**
   * Get all collections
   */
  getAllCollections(): { id: string; collection: Collection }[] {
    return Array.from(this.collections.entries()).map(([id, collection]) => ({
      id,
      collection
    }));
  }

  /**
   * Get collection attributes summary
   */
  getCollectionAttributes(collectionId: string): { [key: string]: (string | number)[] } | undefined {
    const stats = this.getCollectionStats(collectionId);
    return stats?.attributeValues;
  }

  /**
   * Validate collection integrity
   */
  validateCollectionIntegrity(collectionId: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];
    const collection = this.collections.get(collectionId);
    const items = this.collectionItems.get(collectionId) || [];

    if (!collection) {
      issues.push('Collection not found');
      return { valid: false, issues };
    }

    // Check if total count matches actual items
    if (collection.totalCount !== items.length) {
      issues.push(`Total count mismatch: expected ${items.length}, got ${collection.totalCount}`);
    }

    // Check for duplicate item IDs
    const itemIds = items.map(item => item.id);
    const uniqueIds = new Set(itemIds);
    if (itemIds.length !== uniqueIds.size) {
      issues.push('Duplicate item IDs found');
    }

    // Check for items with missing required attributes
    items.forEach((item, index) => {
      if (!item.name) {
        issues.push(`Item at index ${index} missing name`);
      }
      if (!item.attributes || Object.keys(item.attributes).length === 0) {
        issues.push(`Item at index ${index} missing attributes`);
      }
    });

    return {
      valid: issues.length === 0,
      issues
    };
  }

  /**
   * Export collection as metadata
   */
  exportCollectionAsMetadata(collectionId: string): Metadata {
    const collection = this.collections.get(collectionId);
    const items = this.collectionItems.get(collectionId) || [];

    if (!collection) {
      throw new Error(`Collection ${collectionId} not found`);
    }

    // Create collection metadata
    const collectionMetadata: Metadata = {
      id: `collection_${collectionId}`,
      collection: {
        ...collection,
        allAttributes: this.getCollectionAttributes(collectionId)
      }
    };

    return collectionMetadata;
  }

  /**
   * Import collection from metadata
   */
  importCollectionFromMetadata(metadata: Metadata): string {
    if (!metadata.collection) {
      throw new Error('Metadata does not contain collection information');
    }

    const collectionId = this.createCollection(
      metadata.collection.name,
      metadata.collection.description,
      metadata.collection.url
    );

    // Update collection with additional data
    if (metadata.collection.totalCount !== undefined) {
      this.updateCollection(collectionId, { totalCount: metadata.collection.totalCount });
    }

    return collectionId;
  }
}

/**
 * Factory function to create CollectionManager
 */
export function createCollectionManager(metadataManager: MetadataManager): CollectionManager {
  return new CollectionManager(metadataManager);
}
