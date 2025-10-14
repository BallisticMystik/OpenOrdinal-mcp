/**
 * OpenOrdinals API Asset Management Functions
 * Asset lifecycle management for OpenOrdinals integration
 */

export interface Asset {
  type: 'image' | 'audio' | 'video' | 'model' | 'animation' | 'text';
  name: string;
  id: string;
  data: string | Promise<string>; // DataURL, BLOB, or inscription ID
  width?: number;
  height?: number;
  duration?: number; // For audio/video
  format?: string;
  metadata?: Record<string, any>;
}

export interface AssetManager {
  // Asset Management
  addAsset(asset: Asset): void;
  removeAsset(assetId: string): boolean;
  getAsset(assetId: string): Asset | undefined;
  getAssets(): Asset[];
  clearAssets(): void;
  
  // Asset Operations
  getAssetData(assetId: string): Promise<string>;
  updateAsset(assetId: string, updates: Partial<Asset>): boolean;
  validateAsset(asset: Asset): boolean;
  
  // Asset Filtering
  getAssetsByType(type: string): Asset[];
  getAssetsByName(name: string): Asset[];
  searchAssets(query: string): Asset[];
}

export class OpenOrdinalsAssetManager implements AssetManager {
  private assets: Map<string, Asset> = new Map();
  private assetCache: Map<string, string> = new Map();

  // Asset Management
  addAsset(asset: Asset): void {
    if (!this.validateAsset(asset)) {
      throw new Error('Invalid asset data');
    }
    
    this.assets.set(asset.id, asset);
    console.log(`Added asset: ${asset.name} (${asset.type})`);
  }

  removeAsset(assetId: string): boolean {
    const removed = this.assets.delete(assetId);
    this.assetCache.delete(assetId);
    if (removed) {
      console.log(`Removed asset: ${assetId}`);
    }
    return removed;
  }

  getAsset(assetId: string): Asset | undefined {
    return this.assets.get(assetId);
  }

  getAssets(): Asset[] {
    return Array.from(this.assets.values());
  }

  clearAssets(): void {
    this.assets.clear();
    this.assetCache.clear();
    console.log('Cleared all assets');
  }

  // Asset Operations
  async getAssetData(assetId: string): Promise<string> {
    const asset = this.assets.get(assetId);
    if (!asset) {
      throw new Error(`Asset not found: ${assetId}`);
    }

    // Check cache first
    if (this.assetCache.has(assetId)) {
      return this.assetCache.get(assetId)!;
    }

    try {
      let data: string;
      
      if (typeof asset.data === 'string') {
        // If it's already a string (DataURL or inscription ID)
        if (asset.data.startsWith('data:') || asset.data.startsWith('blob:')) {
          data = asset.data;
        } else {
          // Assume it's an inscription ID, fetch the content
          const response = await fetch(`https://ordinals.com/content/${asset.data}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch asset data: ${response.statusText}`);
          }
          data = await response.text();
        }
      } else {
        // If it's a Promise, await it
        data = await asset.data;
      }

      // Cache the result
      this.assetCache.set(assetId, data);
      return data;
    } catch (error) {
      console.error(`Error fetching asset data for ${assetId}:`, error);
      throw error;
    }
  }

  updateAsset(assetId: string, updates: Partial<Asset>): boolean {
    const asset = this.assets.get(assetId);
    if (!asset) {
      return false;
    }

    const updatedAsset = { ...asset, ...updates };
    if (!this.validateAsset(updatedAsset)) {
      return false;
    }

    this.assets.set(assetId, updatedAsset);
    this.assetCache.delete(assetId); // Clear cache for updated asset
    console.log(`Updated asset: ${assetId}`);
    return true;
  }

  validateAsset(asset: Asset): boolean {
    if (!asset || typeof asset !== 'object') {
      return false;
    }

    // Required fields
    if (!asset.type || !asset.name || !asset.id) {
      return false;
    }

    // Validate type
    const validTypes = ['image', 'audio', 'video', 'model', 'animation', 'text'];
    if (!validTypes.includes(asset.type)) {
      return false;
    }

    // Validate data
    if (!asset.data) {
      return false;
    }

    // If data is a string, check if it's a valid format
    if (typeof asset.data === 'string') {
      const isValidDataURL = asset.data.startsWith('data:');
      const isValidBlob = asset.data.startsWith('blob:');
      const isValidInscriptionId = /^[a-f0-9]{64}i\d+$/.test(asset.data);
      
      if (!isValidDataURL && !isValidBlob && !isValidInscriptionId) {
        return false;
      }
    }

    return true;
  }

  // Asset Filtering
  getAssetsByType(type: string): Asset[] {
    return Array.from(this.assets.values()).filter(asset => asset.type === type);
  }

  getAssetsByName(name: string): Asset[] {
    return Array.from(this.assets.values()).filter(asset => 
      asset.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  searchAssets(query: string): Asset[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.assets.values()).filter(asset => 
      asset.name.toLowerCase().includes(lowerQuery) ||
      asset.type.toLowerCase().includes(lowerQuery) ||
      (asset.metadata && JSON.stringify(asset.metadata).toLowerCase().includes(lowerQuery))
    );
  }

  // Utility Methods
  getAssetCount(): number {
    return this.assets.size;
  }

  getAssetTypes(): string[] {
    const types = new Set(Array.from(this.assets.values()).map(asset => asset.type));
    return Array.from(types);
  }

  getAssetStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const asset of Array.from(this.assets.values())) {
      stats[asset.type] = (stats[asset.type] || 0) + 1;
    }
    return stats;
  }

  // Export/Import
  exportAssets(): Asset[] {
    return Array.from(this.assets.values());
  }

  importAssets(assets: Asset[]): void {
    for (const asset of assets) {
      if (this.validateAsset(asset)) {
        this.addAsset(asset);
      }
    }
  }

  // Cache Management
  clearCache(): void {
    this.assetCache.clear();
    console.log('Cleared asset cache');
  }

  getCacheSize(): number {
    return this.assetCache.size;
  }

  // Asset Validation
  validateAsset(asset: Asset): boolean {
    return !!(asset && asset.id && asset.type && asset.data);
  }

  validateAllAssets(): { valid: Asset[]; invalid: Asset[] } {
    const valid: Asset[] = [];
    const invalid: Asset[] = [];
    
    for (const asset of Array.from(this.assets.values())) {
      if (this.validateAsset(asset)) {
        valid.push(asset);
      } else {
        invalid.push(asset);
      }
    }
    
    return { valid, invalid };
  }
}

// Global asset manager instance
export const assetManager = new OpenOrdinalsAssetManager();

// Make available globally if in browser
if (typeof window !== 'undefined') {
  (window as any).assetManager = assetManager;
}
