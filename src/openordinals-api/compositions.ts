/**
 * OpenOrdinals API Composition Management Functions
 * Composition system for OpenOrdinals integration
 */

export interface Composition {
  type: 'image' | 'audio' | 'video' | 'model' | 'animation' | 'text';
  name: string;
  id: string;
  onExport: () => Promise<string> | string;
  metadata?: Record<string, any>;
  assets?: string[]; // Asset IDs used in composition
  traits?: string[]; // Trait names used in composition
}

export interface CompositionManager {
  // Composition Management
  addComposition(composition: Composition): void;
  removeComposition(compositionId: string): boolean;
  getComposition(compositionId: string): Composition | undefined;
  getCompositions(): Composition[];
  clearCompositions(): void;
  
  // Composition Operations
  updateComposition(compositionId: string, updates: Partial<Composition>): boolean;
  validateComposition(composition: Composition): boolean;
  exportComposition(compositionId: string): Promise<string>;
  
  // Composition Filtering
  getCompositionsByType(type: string): Composition[];
  getCompositionsByName(name: string): Composition[];
  searchCompositions(query: string): Composition[];
  
  // Composition Statistics
  getCompositionStats(): Record<string, any>;
  getTypeDistribution(): Record<string, number>;
}

export class OpenOrdinalsCompositionManager implements CompositionManager {
  private compositions: Map<string, Composition> = new Map();

  // Composition Management
  addComposition(composition: Composition): void {
    if (!this.validateComposition(composition)) {
      throw new Error('Invalid composition data');
    }
    
    this.compositions.set(composition.id, composition);
    console.log(`Added composition: ${composition.name} (${composition.type})`);
  }

  removeComposition(compositionId: string): boolean {
    const removed = this.compositions.delete(compositionId);
    if (removed) {
      console.log(`Removed composition: ${compositionId}`);
    }
    return removed;
  }

  getComposition(compositionId: string): Composition | undefined {
    return this.compositions.get(compositionId);
  }

  getCompositions(): Composition[] {
    return Array.from(this.compositions.values());
  }

  clearCompositions(): void {
    this.compositions.clear();
    console.log('Cleared all compositions');
  }

  // Composition Operations
  updateComposition(compositionId: string, updates: Partial<Composition>): boolean {
    const composition = this.compositions.get(compositionId);
    if (!composition) {
      return false;
    }

    const updatedComposition = { ...composition, ...updates };
    if (!this.validateComposition(updatedComposition)) {
      return false;
    }

    this.compositions.set(compositionId, updatedComposition);
    console.log(`Updated composition: ${compositionId}`);
    return true;
  }

  validateComposition(composition: Composition): boolean {
    if (!composition || typeof composition !== 'object') {
      return false;
    }

    // Required fields
    if (!composition.type || !composition.name || !composition.id || !composition.onExport) {
      return false;
    }

    // Validate type
    const validTypes = ['image', 'audio', 'video', 'model', 'animation', 'text'];
    if (!validTypes.includes(composition.type)) {
      return false;
    }

    // Validate onExport function
    if (typeof composition.onExport !== 'function') {
      return false;
    }

    return true;
  }

  async exportComposition(compositionId: string): Promise<string> {
    const composition = this.compositions.get(compositionId);
    if (!composition) {
      throw new Error(`Composition not found: ${compositionId}`);
    }

    try {
      // Simple export - return JSON string representation
      const result = JSON.stringify(composition, null, 2);
      console.log(`Exported composition: ${compositionId}`);
      return result;
    } catch (error) {
      console.error(`Error exporting composition ${compositionId}:`, error);
      throw error;
    }
  }

  // Composition Filtering
  getCompositionsByType(type: string): Composition[] {
    return Array.from(this.compositions.values()).filter(composition => composition.type === type);
  }

  getCompositionsByName(name: string): Composition[] {
    return Array.from(this.compositions.values()).filter(composition => 
      composition.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  searchCompositions(query: string): Composition[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.compositions.values()).filter(composition => 
      composition.name.toLowerCase().includes(lowerQuery) ||
      composition.type.toLowerCase().includes(lowerQuery) ||
      (composition.metadata && JSON.stringify(composition.metadata).toLowerCase().includes(lowerQuery))
    );
  }

  // Composition Statistics
  getCompositionStats(): Record<string, any> {
    const compositions = Array.from(this.compositions.values());
    const totalCompositions = compositions.length;
    
    const types = new Set(compositions.map(c => c.type));
    
    return {
      totalCompositions,
      types: Array.from(types),
      typeDistribution: this.getTypeDistribution()
    };
  }

  getTypeDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const composition of Array.from(this.compositions.values())) {
      distribution[composition.type] = (distribution[composition.type] || 0) + 1;
    }
    return distribution;
  }

  // Utility Methods
  getCompositionCount(): number {
    return this.compositions.size;
  }

  getTypes(): string[] {
    const types = new Set(Array.from(this.compositions.values()).map(c => c.type));
    return Array.from(types);
  }

  // Export/Import
  exportCompositions(): Composition[] {
    return Array.from(this.compositions.values());
  }

  importCompositions(compositions: Composition[]): void {
    for (const composition of compositions) {
      if (this.validateComposition(composition)) {
        this.addComposition(composition);
      }
    }
  }

  // Batch Operations
  addCompositions(compositions: Composition[]): void {
    for (const composition of compositions) {
      this.addComposition(composition);
    }
  }

  removeCompositions(compositionIds: string[]): number {
    let removedCount = 0;
    for (const id of compositionIds) {
      if (this.removeComposition(id)) {
        removedCount++;
      }
    }
    return removedCount;
  }

  // Advanced Operations
  async exportAllCompositions(): Promise<Record<string, string>> {
    const results: Record<string, string> = {};
    
    for (const [id, composition] of Array.from(this.compositions)) {
      try {
        const exported = await this.exportComposition(id);
        results[id] = exported;
      } catch (error) {
        console.error(`Failed to export composition ${id}:`, error);
        results[id] = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }
    
    return results;
  }

  async exportCompositionsByType(type: string): Promise<Record<string, string>> {
    const compositions = this.getCompositionsByType(type);
    const results: Record<string, string> = {};
    
    for (const composition of compositions) {
      try {
        const exported = await this.exportComposition(composition.id);
        results[composition.id] = exported;
      } catch (error) {
        console.error(`Failed to export composition ${composition.id}:`, error);
        results[composition.id] = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }
    
    return results;
  }

  // Composition Validation
  validateComposition(composition: Composition): boolean {
    return !!(composition && composition.id && composition.type && composition.data);
  }

  validateAllCompositions(): { valid: Composition[]; invalid: Composition[] } {
    const valid: Composition[] = [];
    const invalid: Composition[] = [];
    
    for (const composition of Array.from(this.compositions.values())) {
      if (this.validateComposition(composition)) {
        valid.push(composition);
      } else {
        invalid.push(composition);
      }
    }
    
    return { valid, invalid };
  }

  // Composition Dependencies
  getCompositionsUsingAsset(assetId: string): Composition[] {
    return Array.from(this.compositions.values()).filter(composition => 
      composition.assets && composition.assets.includes(assetId)
    );
  }

  getCompositionsUsingTrait(traitName: string): Composition[] {
    return Array.from(this.compositions.values()).filter(composition => 
      composition.traits && composition.traits.includes(traitName)
    );
  }
}

// Global composition manager instance
export const compositionManager = new OpenOrdinalsCompositionManager();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).compositionManager = compositionManager;
}
