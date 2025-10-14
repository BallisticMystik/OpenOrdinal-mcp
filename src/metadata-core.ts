/**
 * OpenOrdinals Metadata Core Functions
 * Core functionality for metadata management and validation
 */

import { 
  Metadata, 
  MetadataValidationResult, 
  MetadataOptions, 
  MetadataSearchOptions,
  MetadataExportOptions,
  Common,
  Bootstrap,
  Organization,
  Collection,
  Attributes,
  Artist,
  Release,
  Track,
  Media,
  Publisher,
  Author,
  Book,
  Chapter,
  Module,
  Stitch,
  Torrent
} from './metadata-types';

/**
 * Core Metadata Manager Class
 * Handles all metadata operations and validation
 */
export class MetadataManager {
  private metadataStore: Map<string, Metadata> = new Map();
  private validationRules: Map<string, any> = new Map();

  constructor() {
    this.initializeValidationRules();
  }

  /**
   * Create new metadata with specified protocol
   */
  createMetadata(options: MetadataOptions): Metadata {
    const { protocol, data, validate = true, namespace } = options;
    
    const metadata: Metadata = {
      id: this.generateId(),
      ...data
    };

    if (namespace) {
      metadata[namespace] = { [protocol]: data };
    } else {
      metadata[protocol] = data;
    }

    if (validate) {
      const validation = this.validateMetadata(metadata, protocol, namespace);
      if (!validation.valid) {
        throw new Error(`Metadata validation failed: ${validation.errors.join(', ')}`);
      }
    }

    this.metadataStore.set(metadata.id!, metadata);
    return metadata;
  }

  /**
   * Get metadata by ID
   */
  getMetadata(id: string): Metadata | undefined {
    return this.metadataStore.get(id);
  }

  /**
   * Update metadata property
   */
  setMetadataProperty(id: string, property: string, value: any): boolean {
    const metadata = this.metadataStore.get(id);
    if (!metadata) return false;

    // Handle nested property setting (e.g., 'artist.description')
    if (property.includes('.')) {
      const parts = property.split('.');
      let current: any = metadata;
      
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }
      
      current[parts[parts.length - 1]] = value;
    } else {
      metadata[property] = value;
    }

    this.metadataStore.set(id, metadata);
    return true;
  }

  /**
   * Merge metadata objects
   */
  mergeMetadata(targetId: string, sourceId: string): boolean {
    const target = this.metadataStore.get(targetId);
    const source = this.metadataStore.get(sourceId);
    
    if (!target || !source) return false;

    const merged = { ...target, ...source };
    this.metadataStore.set(targetId, merged);
    return true;
  }

  /**
   * Validate metadata against protocol schema
   */
  validateMetadata(metadata: Metadata, protocol: string, namespace?: string): MetadataValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Get the protocol data (handle namespaced metadata)
    let protocolData: any;
    if (namespace) {
      if (!metadata[namespace] || !metadata[namespace][protocol]) {
        errors.push(`Protocol '${protocol}' not found in namespace '${namespace}'`);
        return { valid: false, errors, warnings };
      }
      protocolData = metadata[namespace][protocol];
    } else {
      if (!metadata[protocol]) {
        errors.push(`Protocol '${protocol}' not found in metadata`);
        return { valid: false, errors, warnings };
      }
      protocolData = metadata[protocol];
    }

    // Get validation rules for protocol
    const rules = this.validationRules.get(protocol);
    if (rules) {
      const validation = this.validateAgainstRules(protocolData, rules);
      errors.push(...validation.errors);
      warnings.push(...validation.warnings);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Search metadata by criteria
   */
  searchMetadata(options: MetadataSearchOptions): Metadata[] {
    const { protocol, query, filters, limit = 100, offset = 0 } = options;
    let results: Metadata[] = Array.from(this.metadataStore.values());

    // Filter by protocol
    if (protocol) {
      results = results.filter(metadata => metadata[protocol]);
    }

    // Apply text search
    if (query) {
      results = results.filter(metadata => 
        JSON.stringify(metadata).toLowerCase().includes(query.toLowerCase())
      );
    }

    // Apply filters
    if (filters) {
      results = results.filter(metadata => {
        return Object.entries(filters).every(([key, value]) => {
          const metadataValue = this.getNestedValue(metadata, key);
          return metadataValue === value;
        });
      });
    }

    // Apply pagination
    return results.slice(offset, offset + limit);
  }

  /**
   * Export metadata in specified format
   */
  exportMetadata(id: string, options: MetadataExportOptions): string {
    const metadata = this.metadataStore.get(id);
    if (!metadata) {
      throw new Error(`Metadata with ID ${id} not found`);
    }

    const { format, includeLinked = false, pretty = false } = options;
    
    let exportData = metadata;
    if (!includeLinked) {
      exportData = this.removeLinkedReferences(metadata);
    }

    switch (format) {
      case 'json':
        return JSON.stringify(exportData, null, pretty ? 2 : 0);
      case 'xml':
        return this.convertToXML(exportData);
      case 'yaml':
        return this.convertToYAML(exportData);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Get all metadata IDs
   */
  getAllMetadataIds(): string[] {
    return Array.from(this.metadataStore.keys());
  }

  /**
   * Delete metadata by ID
   */
  deleteMetadata(id: string): boolean {
    return this.metadataStore.delete(id);
  }

  /**
   * Clear all metadata
   */
  clearAllMetadata(): void {
    this.metadataStore.clear();
  }

  // Private helper methods
  private generateId(): string {
    return `metadata_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeValidationRules(): void {
    // Common validation rules for each protocol
    this.validationRules.set('artist', {
      name: { required: true, type: 'string' }
    });
    
    this.validationRules.set('release', {
      title: { required: true, type: 'string' },
      type: { required: true, type: 'string' }
    });
    
    this.validationRules.set('track', {
      title: { required: true, type: 'string' }
    });
    
    this.validationRules.set('book', {
      title: { required: true, type: 'string' }
    });
    
    this.validationRules.set('collection', {
      name: { required: true, type: 'string' }
    });
  }

  private validateAgainstRules(data: any, rules: any): { errors: string[], warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const [field, rule] of Object.entries(rules)) {
      const value = data[field];
      
      if (rule.required && (value === undefined || value === null)) {
        errors.push(`Required field '${field}' is missing`);
      }
      
      if (value !== undefined && rule.type && typeof value !== rule.type) {
        errors.push(`Field '${field}' must be of type ${rule.type}, got ${typeof value}`);
      }
    }

    return { errors, warnings };
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private removeLinkedReferences(metadata: Metadata): any {
    const cleaned = JSON.parse(JSON.stringify(metadata));
    // Remove linked references (objects with @id property)
    this.removeLinkedFromObject(cleaned);
    return cleaned;
  }

  private removeLinkedFromObject(obj: any): void {
    if (typeof obj !== 'object' || obj === null) return;
    
    for (const key in obj) {
      if (obj[key] && typeof obj[key] === 'object') {
        if (obj[key]['@id']) {
          delete obj[key];
        } else {
          this.removeLinkedFromObject(obj[key]);
        }
      }
    }
  }

  private convertToXML(data: any): string {
    // Simple XML conversion - in production, use a proper XML library
    return `<metadata>${JSON.stringify(data)}</metadata>`;
  }

  private convertToYAML(data: any): string {
    // Simple YAML conversion - in production, use a proper YAML library
    return JSON.stringify(data, null, 2);
  }
}

/**
 * Factory function to create MetadataManager instance
 */
export function createMetadataManager(): MetadataManager {
  return new MetadataManager();
}

/**
 * Utility functions for metadata operations
 */
export class MetadataUtils {
  /**
   * Check if metadata has static flag
   */
  static isStatic(metadata: Metadata): boolean {
    return metadata.static === true;
  }

  /**
   * Set static flag on metadata
   */
  static setStatic(metadata: Metadata, isStatic: boolean = true): Metadata {
    return { ...metadata, static: isStatic };
  }

  /**
   * Get metadata ID
   */
  static getMetadataId(metadata: Metadata): string | undefined {
    return metadata.id;
  }

  /**
   * Set metadata ID
   */
  static setMetadataId(metadata: Metadata, id: string): Metadata {
    return { ...metadata, id };
  }

  /**
   * Validate metadata structure
   */
  static validateStructure(metadata: Metadata): boolean {
    return typeof metadata === 'object' && metadata !== null;
  }

  /**
   * Create namespaced metadata
   */
  static createNamespaced(protocol: string, data: any, namespace?: string): Metadata {
    const metadata: Metadata = {
      id: `metadata_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    if (namespace) {
      metadata[namespace] = { [protocol]: data };
    } else {
      metadata[protocol] = data;
    }

    return metadata;
  }

  /**
   * Extract protocol data from metadata
   */
  static extractProtocol(metadata: Metadata, protocol: string): any {
    return metadata[protocol];
  }

  /**
   * Check if metadata contains protocol
   */
  static hasProtocol(metadata: Metadata, protocol: string): boolean {
    return metadata[protocol] !== undefined;
  }
}
