/**
 * OpenOrdinals API Variant Management Functions
 * Variant system for OpenOrdinals integration
 */

export interface Variant {
  type: 'image' | 'audio' | 'video' | 'model' | 'animation' | 'text';
  name: string;
  id: string;
  onDisplay?: () => Promise<void> | void;
  onHide?: () => Promise<void> | void;
  canExport?: boolean;
  metadata?: Record<string, any>;
  assets?: string[]; // Asset IDs used in variant
  traits?: string[]; // Trait names used in variant
}

export interface VariantManager {
  // Variant Management
  addVariant(variant: Variant): void;
  removeVariant(variantId: string): boolean;
  getVariant(variantId: string): Variant | undefined;
  getVariants(): Variant[];
  clearVariants(): void;
  
  // Variant Operations
  updateVariant(variantId: string, updates: Partial<Variant>): boolean;
  validateVariant(variant: Variant): boolean;
  showVariant(variantId: string): Promise<void>;
  hideVariant(variantId: string): Promise<void>;
  exportVariant(variantId: string): Promise<string>;
  
  // Display Management
  setDisplayedVariant(variantId: string): Promise<void>;
  getDisplayedVariant(): Variant | undefined;
  getDisplayedVariantId(): string | undefined;
  
  // Variant Filtering
  getVariantsByType(type: string): Variant[];
  getVariantsByName(name: string): Variant[];
  searchVariants(query: string): Variant[];
  
  // Variant Statistics
  getVariantStats(): Record<string, any>;
  getTypeDistribution(): Record<string, number>;
}

export class OpenOrdinalsVariantManager implements VariantManager {
  private variants: Map<string, Variant> = new Map();
  private displayedVariantId: string | undefined;

  // Variant Management
  addVariant(variant: Variant): void {
    if (!this.validateVariant(variant)) {
      throw new Error('Invalid variant data');
    }
    
    this.variants.set(variant.id, variant);
    console.log(`Added variant: ${variant.name} (${variant.type})`);
  }

  removeVariant(variantId: string): boolean {
    const removed = this.variants.delete(variantId);
    if (removed) {
      // If this was the displayed variant, clear it
      if (this.displayedVariantId === variantId) {
        this.displayedVariantId = undefined;
      }
      console.log(`Removed variant: ${variantId}`);
    }
    return removed;
  }

  getVariant(variantId: string): Variant | undefined {
    return this.variants.get(variantId);
  }

  getVariants(): Variant[] {
    return Array.from(this.variants.values());
  }

  clearVariants(): void {
    this.variants.clear();
    this.displayedVariantId = undefined;
    console.log('Cleared all variants');
  }

  // Variant Operations
  updateVariant(variantId: string, updates: Partial<Variant>): boolean {
    const variant = this.variants.get(variantId);
    if (!variant) {
      return false;
    }

    const updatedVariant = { ...variant, ...updates };
    if (!this.validateVariant(updatedVariant)) {
      return false;
    }

    this.variants.set(variantId, updatedVariant);
    console.log(`Updated variant: ${variantId}`);
    return true;
  }

  validateVariant(variant: Variant): boolean {
    if (!variant || typeof variant !== 'object') {
      return false;
    }

    // Required fields
    if (!variant.type || !variant.name || !variant.id) {
      return false;
    }

    // Validate type
    const validTypes = ['image', 'audio', 'video', 'model', 'animation', 'text'];
    if (!validTypes.includes(variant.type)) {
      return false;
    }

    // Validate callbacks if provided
    if (variant.onDisplay && typeof variant.onDisplay !== 'function') {
      return false;
    }
    if (variant.onHide && typeof variant.onHide !== 'function') {
      return false;
    }

    return true;
  }

  async showVariant(variantId: string): Promise<void> {
    const variant = this.variants.get(variantId);
    if (!variant) {
      throw new Error(`Variant not found: ${variantId}`);
    }

    try {
      if (variant.onDisplay) {
        await variant.onDisplay();
      }
      console.log(`Showed variant: ${variantId}`);
    } catch (error) {
      console.error(`Error showing variant ${variantId}:`, error);
      throw error;
    }
  }

  async hideVariant(variantId: string): Promise<void> {
    const variant = this.variants.get(variantId);
    if (!variant) {
      throw new Error(`Variant not found: ${variantId}`);
    }

    try {
      if (variant.onHide) {
        await variant.onHide();
      }
      console.log(`Hid variant: ${variantId}`);
    } catch (error) {
      console.error(`Error hiding variant ${variantId}:`, error);
      throw error;
    }
  }

  async exportVariant(variantId: string): Promise<string> {
    const variant = this.variants.get(variantId);
    if (!variant) {
      throw new Error(`Variant not found: ${variantId}`);
    }

    if (variant.canExport === false) {
      throw new Error(`Variant ${variantId} cannot be exported`);
    }

    try {
      // This is a placeholder - actual export logic would depend on the variant type
      const exportData = {
        type: variant.type,
        name: variant.name,
        id: variant.id,
        metadata: variant.metadata,
        assets: variant.assets,
        traits: variant.traits
      };
      
      console.log(`Exported variant: ${variantId}`);
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error(`Error exporting variant ${variantId}:`, error);
      throw error;
    }
  }

  // Display Management
  async setDisplayedVariant(variantId: string): Promise<void> {
    const variant = this.variants.get(variantId);
    if (!variant) {
      throw new Error(`Variant not found: ${variantId}`);
    }

    // Hide current variant if any
    if (this.displayedVariantId && this.displayedVariantId !== variantId) {
      await this.hideVariant(this.displayedVariantId);
    }

    // Show new variant
    await this.showVariant(variantId);
    this.displayedVariantId = variantId;
    console.log(`Set displayed variant: ${variantId}`);
  }

  getDisplayedVariant(): Variant | undefined {
    if (!this.displayedVariantId) {
      return undefined;
    }
    return this.variants.get(this.displayedVariantId);
  }

  getDisplayedVariantId(): string | undefined {
    return this.displayedVariantId;
  }

  // Variant Filtering
  getVariantsByType(type: string): Variant[] {
    return Array.from(this.variants.values()).filter(variant => variant.type === type);
  }

  getVariantsByName(name: string): Variant[] {
    return Array.from(this.variants.values()).filter(variant => 
      variant.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  searchVariants(query: string): Variant[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.variants.values()).filter(variant => 
      variant.name.toLowerCase().includes(lowerQuery) ||
      variant.type.toLowerCase().includes(lowerQuery) ||
      (variant.metadata && JSON.stringify(variant.metadata).toLowerCase().includes(lowerQuery))
    );
  }

  // Variant Statistics
  getVariantStats(): Record<string, any> {
    const variants = Array.from(this.variants.values());
    const totalVariants = variants.length;
    
    const types = new Set(variants.map(v => v.type));
    const exportableVariants = variants.filter(v => v.canExport !== false);
    
    return {
      totalVariants,
      types: Array.from(types),
      exportableVariants: exportableVariants.length,
      displayedVariant: this.displayedVariantId,
      typeDistribution: this.getTypeDistribution()
    };
  }

  getTypeDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const variant of Array.from(this.variants.values())) {
      distribution[variant.type] = (distribution[variant.type] || 0) + 1;
    }
    return distribution;
  }

  // Utility Methods
  getVariantCount(): number {
    return this.variants.size;
  }

  getTypes(): string[] {
    const types = new Set(Array.from(this.variants.values()).map(v => v.type));
    return Array.from(types);
  }

  // Export/Import
  exportVariants(): Variant[] {
    return Array.from(this.variants.values());
  }

  importVariants(variants: Variant[]): void {
    for (const variant of variants) {
      if (this.validateVariant(variant)) {
        this.addVariant(variant);
      }
    }
  }

  // Batch Operations
  addVariants(variants: Variant[]): void {
    for (const variant of variants) {
      this.addVariant(variant);
    }
  }

  removeVariants(variantIds: string[]): number {
    let removedCount = 0;
    for (const id of variantIds) {
      if (this.removeVariant(id)) {
        removedCount++;
      }
    }
    return removedCount;
  }

  // Advanced Operations
  async exportAllVariants(): Promise<Record<string, string>> {
    const results: Record<string, string> = {};
    
    for (const [id, variant] of Array.from(this.variants)) {
      try {
        const exported = await this.exportVariant(id);
        results[id] = exported;
      } catch (error) {
        console.error(`Failed to export variant ${id}:`, error);
        results[id] = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }
    
    return results;
  }

  async exportVariantsByType(type: string): Promise<Record<string, string>> {
    const variants = this.getVariantsByType(type);
    const results: Record<string, string> = {};
    
    for (const variant of variants) {
      try {
        const exported = await this.exportVariant(variant.id);
        results[variant.id] = exported;
      } catch (error) {
        console.error(`Failed to export variant ${variant.id}:`, error);
        results[variant.id] = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }
    
    return results;
  }

  // Variant Validation
  validateVariant(variant: Variant): boolean {
    return !!(variant && variant.id && variant.type && variant.data);
  }

  validateAllVariants(): { valid: Variant[]; invalid: Variant[] } {
    const valid: Variant[] = [];
    const invalid: Variant[] = [];
    
    for (const variant of Array.from(this.variants.values())) {
      if (this.validateVariant(variant)) {
        valid.push(variant);
      } else {
        invalid.push(variant);
      }
    }
    
    return { valid, invalid };
  }

  // Variant Dependencies
  getVariantsUsingAsset(assetId: string): Variant[] {
    return Array.from(this.variants.values()).filter(variant => 
      variant.assets && variant.assets.includes(assetId)
    );
  }

  getVariantsUsingTrait(traitName: string): Variant[] {
    return Array.from(this.variants.values()).filter(variant => 
      variant.traits && variant.traits.includes(traitName)
    );
  }
}

// Global variant manager instance
export const variantManager = new OpenOrdinalsVariantManager();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).variantManager = variantManager;
}
