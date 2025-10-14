/**
 * OpenOrdinals API Trait Management Functions
 * Trait system for OpenOrdinals integration
 */

export interface Trait {
  name: string;
  value: string | number;
  rarity?: string;
  category?: string;
  metadata?: Record<string, any>;
}

export interface TraitManager {
  // Trait Management
  addTrait(trait: Trait): void;
  removeTrait(traitName: string): boolean;
  getTrait(traitName: string): Trait | undefined;
  getTraits(): Trait[];
  clearTraits(): void;
  
  // Trait Operations
  updateTrait(traitName: string, updates: Partial<Trait>): boolean;
  validateTrait(trait: Trait): boolean;
  
  // Trait Filtering
  getTraitsByCategory(category: string): Trait[];
  getTraitsByRarity(rarity: string): Trait[];
  searchTraits(query: string): Trait[];
  
  // Trait Statistics
  getTraitStats(): Record<string, any>;
  getRarityDistribution(): Record<string, number>;
  getCategoryDistribution(): Record<string, number>;
}

export class OpenOrdinalsTraitManager implements TraitManager {
  private traits: Map<string, Trait> = new Map();

  // Trait Management
  addTrait(trait: Trait): void {
    if (!this.validateTrait(trait)) {
      throw new Error('Invalid trait data');
    }
    
    this.traits.set(trait.name, trait);
    console.log(`Added trait: ${trait.name} = ${trait.value}`);
  }

  removeTrait(traitName: string): boolean {
    const removed = this.traits.delete(traitName);
    if (removed) {
      console.log(`Removed trait: ${traitName}`);
    }
    return removed;
  }

  getTrait(traitName: string): Trait | undefined {
    return this.traits.get(traitName);
  }

  getTraits(): Trait[] {
    return Array.from(this.traits.values());
  }

  clearTraits(): void {
    this.traits.clear();
    console.log('Cleared all traits');
  }

  // Trait Operations
  updateTrait(traitName: string, updates: Partial<Trait>): boolean {
    const trait = this.traits.get(traitName);
    if (!trait) {
      return false;
    }

    const updatedTrait = { ...trait, ...updates };
    if (!this.validateTrait(updatedTrait)) {
      return false;
    }

    this.traits.set(traitName, updatedTrait);
    console.log(`Updated trait: ${traitName}`);
    return true;
  }

  validateTrait(trait: Trait): boolean {
    if (!trait || typeof trait !== 'object') {
      return false;
    }

    // Required fields
    if (!trait.name || trait.value === undefined || trait.value === null) {
      return false;
    }

    // Validate value type
    if (typeof trait.value !== 'string' && typeof trait.value !== 'number') {
      return false;
    }

    return true;
  }

  // Trait Filtering
  getTraitsByCategory(category: string): Trait[] {
    return Array.from(this.traits.values()).filter(trait => trait.category === category);
  }

  getTraitsByRarity(rarity: string): Trait[] {
    return Array.from(this.traits.values()).filter(trait => trait.rarity === rarity);
  }

  searchTraits(query: string): Trait[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.traits.values()).filter(trait => 
      trait.name.toLowerCase().includes(lowerQuery) ||
      trait.value.toString().toLowerCase().includes(lowerQuery) ||
      (trait.category && trait.category.toLowerCase().includes(lowerQuery)) ||
      (trait.rarity && trait.rarity.toLowerCase().includes(lowerQuery))
    );
  }

  // Trait Statistics
  getTraitStats(): Record<string, any> {
    const traits = Array.from(this.traits.values());
    const totalTraits = traits.length;
    
    const categories = new Set(traits.map(t => t.category).filter(Boolean));
    const rarities = new Set(traits.map(t => t.rarity).filter(Boolean));
    
    return {
      totalTraits,
      categories: Array.from(categories),
      rarities: Array.from(rarities),
      categoryDistribution: this.getCategoryDistribution(),
      rarityDistribution: this.getRarityDistribution()
    };
  }

  getRarityDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const trait of Array.from(this.traits.values())) {
      if (trait.rarity) {
        distribution[trait.rarity] = (distribution[trait.rarity] || 0) + 1;
      }
    }
    return distribution;
  }

  getCategoryDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const trait of Array.from(this.traits.values())) {
      if (trait.category) {
        distribution[trait.category] = (distribution[trait.category] || 0) + 1;
      }
    }
    return distribution;
  }

  // Utility Methods
  getTraitCount(): number {
    return this.traits.size;
  }

  getCategories(): string[] {
    const categories = new Set(Array.from(this.traits.values()).map(t => t.category).filter(Boolean) as string[]);
    return Array.from(categories);
  }

  getRarities(): string[] {
    const rarities = new Set(Array.from(this.traits.values()).map(t => t.rarity).filter(Boolean) as string[]);
    return Array.from(rarities);
  }

  // Export/Import
  exportTraits(): Trait[] {
    return Array.from(this.traits.values());
  }

  importTraits(traits: Trait[]): void {
    for (const trait of traits) {
      if (this.validateTrait(trait)) {
        this.addTrait(trait);
      }
    }
  }

  // Batch Operations
  addTraits(traits: Trait[]): void {
    for (const trait of traits) {
      this.addTrait(trait);
    }
  }

  removeTraits(traitNames: string[]): number {
    let removedCount = 0;
    for (const name of traitNames) {
      if (this.removeTrait(name)) {
        removedCount++;
      }
    }
    return removedCount;
  }

  // Advanced Filtering
  getTraitsByValue(value: string | number): Trait[] {
    return Array.from(this.traits.values()).filter(trait => trait.value === value);
  }

  getTraitsByMetadata(key: string, value: any): Trait[] {
    return Array.from(this.traits.values()).filter(trait => 
      trait.metadata && trait.metadata[key] === value
    );
  }

  // Trait Validation
  validateAllTraits(): { valid: Trait[]; invalid: Trait[] } {
    const valid: Trait[] = [];
    const invalid: Trait[] = [];
    
    for (const trait of Array.from(this.traits.values())) {
      if (this.validateTrait(trait)) {
        valid.push(trait);
      } else {
        invalid.push(trait);
      }
    }
    
    return { valid, invalid };
  }
}

// Global trait manager instance
export const traitManager = new OpenOrdinalsTraitManager();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).traitManager = traitManager;
}
