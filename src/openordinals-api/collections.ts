/**
 * OpenOrdinals API Collection Management Functions
 * Collection system for OpenOrdinals integration
 */

export interface Collection {
  id: string;
  name: string;
  description?: string;
  totalCount?: number;
  attributes?: Record<string, string[]>;
  traits?: Record<string, { count: number; rarity: string; }>;
  metadata?: Record<string, any>;
  inscriptionId?: string;
  protocol?: string;
}

export interface CollectionManager {
  // Collection Management
  addCollection(collection: Collection): void;
  removeCollection(collectionId: string): boolean;
  getCollection(collectionId: string): Collection | undefined;
  getCollections(): Collection[];
  clearCollections(): void;
  
  // Collection Operations
  updateCollection(collectionId: string, updates: Partial<Collection>): boolean;
  validateCollection(collection: Collection): boolean;
  
  // Collection Filtering
  getCollectionsByName(name: string): Collection[];
  getCollectionsByProtocol(protocol: string): Collection[];
  searchCollections(query: string): Collection[];
  
  // Collection Statistics
  getCollectionStats(): Record<string, any>;
  getProtocolDistribution(): Record<string, number>;
  getTotalItems(): number;
}

export class OpenOrdinalsCollectionManager implements CollectionManager {
  private collections: Map<string, Collection> = new Map();

  // Collection Management
  addCollection(collection: Collection): void {
    if (!this.validateCollection(collection)) {
      throw new Error('Invalid collection data');
    }
    
    this.collections.set(collection.id, collection);
    console.log(`Added collection: ${collection.name} (${collection.id})`);
  }

  removeCollection(collectionId: string): boolean {
    const removed = this.collections.delete(collectionId);
    if (removed) {
      console.log(`Removed collection: ${collectionId}`);
    }
    return removed;
  }

  getCollection(collectionId: string): Collection | undefined {
    return this.collections.get(collectionId);
  }

  getCollections(): Collection[] {
    return Array.from(this.collections.values());
  }

  clearCollections(): void {
    this.collections.clear();
    console.log('Cleared all collections');
  }

  // Collection Operations
  updateCollection(collectionId: string, updates: Partial<Collection>): boolean {
    const collection = this.collections.get(collectionId);
    if (!collection) {
      return false;
    }

    const updatedCollection = { ...collection, ...updates };
    if (!this.validateCollection(updatedCollection)) {
      return false;
    }

    this.collections.set(collectionId, updatedCollection);
    console.log(`Updated collection: ${collectionId}`);
    return true;
  }

  validateCollection(collection: Collection): boolean {
    if (!collection || typeof collection !== 'object') {
      return false;
    }

    // Required fields
    if (!collection.id || !collection.name) {
      return false;
    }

    // Validate totalCount if provided
    if (collection.totalCount !== undefined && (typeof collection.totalCount !== 'number' || collection.totalCount < 0)) {
      return false;
    }

    // Validate attributes if provided
    if (collection.attributes && typeof collection.attributes !== 'object') {
      return false;
    }

    // Validate traits if provided
    if (collection.traits && typeof collection.traits !== 'object') {
      return false;
    }

    return true;
  }

  // Collection Filtering
  getCollectionsByName(name: string): Collection[] {
    return Array.from(this.collections.values()).filter(collection => 
      collection.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  getCollectionsByProtocol(protocol: string): Collection[] {
    return Array.from(this.collections.values()).filter(collection => 
      collection.protocol === protocol
    );
  }

  searchCollections(query: string): Collection[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.collections.values()).filter(collection => 
      collection.name.toLowerCase().includes(lowerQuery) ||
      (collection.description && collection.description.toLowerCase().includes(lowerQuery)) ||
      (collection.protocol && collection.protocol.toLowerCase().includes(lowerQuery)) ||
      (collection.metadata && JSON.stringify(collection.metadata).toLowerCase().includes(lowerQuery))
    );
  }

  // Collection Statistics
  getCollectionStats(): Record<string, any> {
    const collections = Array.from(this.collections.values());
    const totalCollections = collections.length;
    const totalItems = this.getTotalItems();
    
    const protocols = new Set(collections.map(c => c.protocol).filter(Boolean));
    
    return {
      totalCollections,
      totalItems,
      protocols: Array.from(protocols),
      protocolDistribution: this.getProtocolDistribution(),
      averageItemsPerCollection: totalCollections > 0 ? totalItems / totalCollections : 0
    };
  }

  getProtocolDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const collection of Array.from(this.collections.values())) {
      if (collection.protocol) {
        distribution[collection.protocol] = (distribution[collection.protocol] || 0) + 1;
      }
    }
    return distribution;
  }

  getTotalItems(): number {
    let total = 0;
    for (const collection of Array.from(this.collections.values())) {
      if (collection.totalCount) {
        total += collection.totalCount;
      }
    }
    return total;
  }

  // Utility Methods
  getCollectionCount(): number {
    return this.collections.size;
  }

  getProtocols(): string[] {
    const protocols = new Set(Array.from(this.collections.values()).map(c => c.protocol).filter(Boolean) as string[]);
    return Array.from(protocols);
  }

  // Export/Import
  exportCollections(): Collection[] {
    return Array.from(this.collections.values());
  }

  importCollections(collections: Collection[]): void {
    for (const collection of collections) {
      if (this.validateCollection(collection)) {
        this.addCollection(collection);
      }
    }
  }

  // Batch Operations
  addCollections(collections: Collection[]): void {
    for (const collection of collections) {
      this.addCollection(collection);
    }
  }

  removeCollections(collectionIds: string[]): number {
    let removedCount = 0;
    for (const id of collectionIds) {
      if (this.removeCollection(id)) {
        removedCount++;
      }
    }
    return removedCount;
  }

  // Advanced Operations
  getCollectionsWithTraits(): Collection[] {
    return Array.from(this.collections.values()).filter(collection => 
      collection.traits && Object.keys(collection.traits).length > 0
    );
  }

  getCollectionsWithAttributes(): Collection[] {
    return Array.from(this.collections.values()).filter(collection => 
      collection.attributes && Object.keys(collection.attributes).length > 0
    );
  }

  getCollectionsByInscriptionId(inscriptionId: string): Collection[] {
    return Array.from(this.collections.values()).filter(collection => 
      collection.inscriptionId === inscriptionId
    );
  }

  // Collection Validation
  validateAllCollections(): { valid: Collection[]; invalid: Collection[] } {
    const valid: Collection[] = [];
    const invalid: Collection[] = [];
    
    for (const collection of Array.from(this.collections.values())) {
      if (this.validateCollection(collection)) {
        valid.push(collection);
      } else {
        invalid.push(collection);
      }
    }
    
    return { valid, invalid };
  }

  // Collection Analysis
  analyzeCollection(collectionId: string): Record<string, any> {
    const collection = this.collections.get(collectionId);
    if (!collection) {
      throw new Error(`Collection not found: ${collectionId}`);
    }

    const analysis: Record<string, any> = {
      id: collection.id,
      name: collection.name,
      totalCount: collection.totalCount || 0,
      hasTraits: !!(collection.traits && Object.keys(collection.traits).length > 0),
      hasAttributes: !!(collection.attributes && Object.keys(collection.attributes).length > 0),
      traitCount: collection.traits ? Object.keys(collection.traits).length : 0,
      attributeCount: collection.attributes ? Object.keys(collection.attributes).length : 0,
      protocol: collection.protocol,
      inscriptionId: collection.inscriptionId
    };

    if (collection.traits) {
      analysis.traitCategories = Object.keys(collection.traits);
      analysis.rarityDistribution = this.getRarityDistribution(collection.traits);
    }

    if (collection.attributes) {
      analysis.attributeCategories = Object.keys(collection.attributes);
      analysis.totalAttributeValues = Object.values(collection.attributes).reduce((sum, values) => sum + values.length, 0);
    }

    return analysis;
  }

  private getRarityDistribution(traits: Record<string, { count: number; rarity: string; }>): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const trait of Object.values(traits)) {
      distribution[trait.rarity] = (distribution[trait.rarity] || 0) + 1;
    }
    return distribution;
  }

  // Collection Comparison
  compareCollections(collectionId1: string, collectionId2: string): Record<string, any> {
    const collection1 = this.collections.get(collectionId1);
    const collection2 = this.collections.get(collectionId2);

    if (!collection1 || !collection2) {
      throw new Error('One or both collections not found');
    }

    return {
      collection1: this.analyzeCollection(collectionId1),
      collection2: this.analyzeCollection(collectionId2),
      differences: {
        totalCountDiff: (collection1.totalCount || 0) - (collection2.totalCount || 0),
        traitCountDiff: (collection1.traits ? Object.keys(collection1.traits).length : 0) - 
                       (collection2.traits ? Object.keys(collection2.traits).length : 0),
        attributeCountDiff: (collection1.attributes ? Object.keys(collection1.attributes).length : 0) - 
                           (collection2.attributes ? Object.keys(collection2.attributes).length : 0)
      }
    };
  }
}

// Global collection manager instance
export const collectionManager = new OpenOrdinalsCollectionManager();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).collectionManager = collectionManager;
}
