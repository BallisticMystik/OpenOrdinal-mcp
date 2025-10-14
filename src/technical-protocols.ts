/**
 * OpenOrdinals Technical Protocols
 * Implementation of module, stitch, and torrent metadata protocols
 */

import { 
  Module, 
  Stitch, 
  Torrent, 
  Metadata, 
  MetadataManager,
  MetadataOptions,
  Link,
  Linked
} from './metadata-core';
import { MetadataSearchOptions } from './metadata-types';

export interface TechnicalSearchOptions extends MetadataSearchOptions {
  moduleName?: string;
  moduleVersion?: string;
  stitchContentType?: string;
  torrentInfoHash?: string;
  torrentName?: string;
}

export interface TechnicalStats {
  totalModules: number;
  totalStitches: number;
  totalTorrents: number;
  modulesByVersion: { [version: string]: number };
  stitchesByType: { [contentType: string]: number };
  torrentsBySize: { [sizeRange: string]: number };
}

/**
 * Technical Protocols Manager Class
 * Handles all technical-related metadata operations
 */
export class TechnicalProtocolsManager {
  private metadataManager: MetadataManager;
  private technicalStore: Map<string, any> = new Map();

  constructor(metadataManager: MetadataManager) {
    this.metadataManager = metadataManager;
  }

  /**
   * Create module metadata
   */
  createModule(
    name: string, 
    version?: string, 
    description?: string
  ): string {
    const moduleData: Module = {
      name,
      version,
      description
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'module',
      data: moduleData
    });

    this.technicalStore.set(metadata.id!, { type: 'module', data: moduleData });
    return metadata.id!;
  }

  /**
   * Get module by ID
   */
  getModule(moduleId: string): Module | undefined {
    const stored = this.technicalStore.get(moduleId);
    return stored?.type === 'module' ? stored.data : undefined;
  }

  /**
   * Update module information
   */
  updateModule(moduleId: string, updates: Partial<Module>): boolean {
    const stored = this.technicalStore.get(moduleId);
    if (!stored || stored.type !== 'module') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.technicalStore.set(moduleId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(moduleId, 'module', updated);
    return true;
  }

  /**
   * Create stitch metadata
   */
  createStitch(
    parts?: string[], 
    contentType?: string
  ): string {
    const stitchData: Stitch = {
      parts: parts || [],
      contentType
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'stitch',
      data: stitchData
    });

    this.technicalStore.set(metadata.id!, { type: 'stitch', data: stitchData });
    return metadata.id!;
  }

  /**
   * Get stitch by ID
   */
  getStitch(stitchId: string): Stitch | undefined {
    const stored = this.technicalStore.get(stitchId);
    return stored?.type === 'stitch' ? stored.data : undefined;
  }

  /**
   * Update stitch information
   */
  updateStitch(stitchId: string, updates: Partial<Stitch>): boolean {
    const stored = this.technicalStore.get(stitchId);
    if (!stored || stored.type !== 'stitch') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.technicalStore.set(stitchId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(stitchId, 'stitch', updated);
    return true;
  }

  /**
   * Add part to stitch
   */
  addPartToStitch(stitchId: string, partId: string): boolean {
    const stitch = this.getStitch(stitchId);
    if (!stitch) return false;

    if (!stitch.parts) stitch.parts = [];
    if (!stitch.parts.includes(partId)) {
      stitch.parts.push(partId);
      this.updateStitch(stitchId, stitch);
    }
    return true;
  }

  /**
   * Remove part from stitch
   */
  removePartFromStitch(stitchId: string, partId: string): boolean {
    const stitch = this.getStitch(stitchId);
    if (!stitch || !stitch.parts) return false;

    const index = stitch.parts.indexOf(partId);
    if (index === -1) return false;

    stitch.parts.splice(index, 1);
    this.updateStitch(stitchId, stitch);
    return true;
  }

  /**
   * Create torrent metadata
   */
  createTorrent(
    infoHash: string, 
    name?: string
  ): string {
    const torrentData: Torrent = {
      infoHash,
      name
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'torrent',
      data: torrentData
    });

    this.technicalStore.set(metadata.id!, { type: 'torrent', data: torrentData });
    return metadata.id!;
  }

  /**
   * Get torrent by ID
   */
  getTorrent(torrentId: string): Torrent | undefined {
    const stored = this.technicalStore.get(torrentId);
    return stored?.type === 'torrent' ? stored.data : undefined;
  }

  /**
   * Update torrent information
   */
  updateTorrent(torrentId: string, updates: Partial<Torrent>): boolean {
    const stored = this.technicalStore.get(torrentId);
    if (!stored || stored.type !== 'torrent') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.technicalStore.set(torrentId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(torrentId, 'torrent', updated);
    return true;
  }

  /**
   * Search technical by criteria
   */
  searchTechnical(options: TechnicalSearchOptions): Metadata[] {
    const results: Metadata[] = [];

    this.technicalStore.forEach((stored, id) => {
      const metadata = this.metadataManager.getMetadata(id);
      if (!metadata) return;

      let matches = true;

      // Filter by type
      if (options.protocol) {
        if (stored.type !== options.protocol) {
          matches = false;
        }
      }

      // Filter by module name
      if (options.moduleName && matches && stored.type === 'module') {
        matches = stored.data.name.toLowerCase().includes(options.moduleName.toLowerCase());
      }

      // Filter by module version
      if (options.moduleVersion && matches && stored.type === 'module') {
        matches = stored.data.version === options.moduleVersion;
      }

      // Filter by stitch content type
      if (options.stitchContentType && matches && stored.type === 'stitch') {
        matches = stored.data.contentType === options.stitchContentType;
      }

      // Filter by torrent info hash
      if (options.torrentInfoHash && matches && stored.type === 'torrent') {
        matches = stored.data.infoHash === options.torrentInfoHash;
      }

      // Filter by torrent name
      if (options.torrentName && matches && stored.type === 'torrent') {
        matches = stored.data.name?.toLowerCase().includes(options.torrentName.toLowerCase()) || false;
      }

      if (matches) {
        results.push(metadata);
      }
    });

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return results.slice(offset, offset + limit);
  }

  /**
   * Get technical statistics
   */
  getTechnicalStats(): TechnicalStats {
    const stats: TechnicalStats = {
      totalModules: 0,
      totalStitches: 0,
      totalTorrents: 0,
      modulesByVersion: {},
      stitchesByType: {},
      torrentsBySize: {}
    };

    this.technicalStore.forEach(stored => {
      switch (stored.type) {
        case 'module':
          stats.totalModules++;
          if (stored.data.version) {
            stats.modulesByVersion[stored.data.version] = (stats.modulesByVersion[stored.data.version] || 0) + 1;
          }
          break;
        case 'stitch':
          stats.totalStitches++;
          if (stored.data.contentType) {
            stats.stitchesByType[stored.data.contentType] = (stats.stitchesByType[stored.data.contentType] || 0) + 1;
          }
          break;
        case 'torrent':
          stats.totalTorrents++;
          // Categorize by size (mock implementation)
          const sizeRange = this.getSizeRange(stored.data);
          stats.torrentsBySize[sizeRange] = (stats.torrentsBySize[sizeRange] || 0) + 1;
          break;
      }
    });

    return stats;
  }

  /**
   * Get modules by version
   */
  getModulesByVersion(version: string): Module[] {
    const modules: Module[] = [];
    
    this.technicalStore.forEach(stored => {
      if (stored.type === 'module' && stored.data.version === version) {
        modules.push(stored.data);
      }
    });

    return modules;
  }

  /**
   * Get stitches by content type
   */
  getStitchesByContentType(contentType: string): Stitch[] {
    const stitches: Stitch[] = [];
    
    this.technicalStore.forEach(stored => {
      if (stored.type === 'stitch' && stored.data.contentType === contentType) {
        stitches.push(stored.data);
      }
    });

    return stitches;
  }

  /**
   * Get torrents by info hash
   */
  getTorrentsByInfoHash(infoHash: string): Torrent[] {
    const torrents: Torrent[] = [];
    
    this.technicalStore.forEach(stored => {
      if (stored.type === 'torrent' && stored.data.infoHash === infoHash) {
        torrents.push(stored.data);
      }
    });

    return torrents;
  }

  /**
   * Validate technical metadata
   */
  validateTechnicalMetadata(type: string, data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    switch (type) {
      case 'module':
        if (!data.name) {
          errors.push('Module name is required');
        }
        if (data.version && typeof data.version !== 'string') {
          errors.push('Module version must be a string');
        }
        break;

      case 'stitch':
        if (data.parts && !Array.isArray(data.parts)) {
          errors.push('Stitch parts must be an array');
        }
        if (data.contentType && typeof data.contentType !== 'string') {
          errors.push('Stitch content type must be a string');
        }
        break;

      case 'torrent':
        if (!data.infoHash) {
          errors.push('Torrent info hash is required');
        }
        if (typeof data.infoHash !== 'string') {
          errors.push('Torrent info hash must be a string');
        }
        break;

      default:
        errors.push(`Unknown technical type: ${type}`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Export technical metadata
   */
  exportTechnicalMetadata(id: string, format: 'json' | 'yaml' = 'json'): string {
    const stored = this.technicalStore.get(id);
    if (!stored) {
      throw new Error(`Technical metadata with ID ${id} not found`);
    }

    const data = stored.data;
    
    switch (format) {
      case 'json':
        return JSON.stringify(data, null, 2);
      case 'yaml':
        // Simple YAML conversion - in production, use a proper YAML library
        return this.convertToYAML(data);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Get all technical metadata by type
   */
  getAllTechnicalByType(type: string): any[] {
    const results: any[] = [];
    
    this.technicalStore.forEach(stored => {
      if (stored.type === type) {
        results.push(stored.data);
      }
    });

    return results;
  }

  /**
   * Clear all technical metadata
   */
  clearAllTechnical(): void {
    this.technicalStore.clear();
  }

  // Private helper methods
  private getSizeRange(torrentData: Torrent): string {
    // Mock implementation - in production, this would analyze actual torrent data
    const hashLength = torrentData.infoHash.length;
    if (hashLength < 40) return 'small';
    if (hashLength < 60) return 'medium';
    return 'large';
  }

  private convertToYAML(data: any): string {
    // Simple YAML conversion - in production, use a proper YAML library
    return JSON.stringify(data, null, 2);
  }
}

/**
 * Factory function to create TechnicalProtocolsManager
 */
export function createTechnicalProtocolsManager(metadataManager: MetadataManager): TechnicalProtocolsManager {
  return new TechnicalProtocolsManager(metadataManager);
}
