/**
 * OpenOrdinals Attributes Handler
 * Handles flexible key-value attributes for metadata items
 */

import { Attributes } from './metadata-types';

export interface AttributeFilter {
  key: string;
  operator: 'equals' | 'contains' | 'in' | 'not_in' | 'exists' | 'not_exists';
  value?: any;
  values?: any[];
}

export interface AttributeSearchOptions {
  filters?: AttributeFilter[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface AttributeStats {
  totalAttributes: number;
  uniqueKeys: string[];
  keyCounts: { [key: string]: number };
  valueCounts: { [key: string]: { [value: string]: number } };
}

/**
 * Attributes Handler Class
 * Manages and processes item attributes
 */
export class AttributesHandler {
  private attributesStore: Map<string, Attributes> = new Map();

  /**
   * Set attributes for an item
   */
  setItemAttributes(itemId: string, attributes: Attributes): void {
    this.attributesStore.set(itemId, { ...attributes });
  }

  /**
   * Get attributes for an item
   */
  getItemAttributes(itemId: string): Attributes | undefined {
    return this.attributesStore.get(itemId);
  }

  /**
   * Update specific attribute for an item
   */
  updateItemAttribute(itemId: string, key: string, value: (string | number)[]): boolean {
    const attributes = this.attributesStore.get(itemId);
    if (!attributes) return false;

    attributes[key] = value;
    this.attributesStore.set(itemId, attributes);
    return true;
  }

  /**
   * Remove attribute from an item
   */
  removeItemAttribute(itemId: string, key: string): boolean {
    const attributes = this.attributesStore.get(itemId);
    if (!attributes) return false;

    delete attributes[key];
    this.attributesStore.set(itemId, attributes);
    return true;
  }

  /**
   * Add value to existing attribute
   */
  addAttributeValue(itemId: string, key: string, value: string | number): boolean {
    const attributes = this.attributesStore.get(itemId);
    if (!attributes) return false;

    if (!attributes[key]) {
      attributes[key] = [];
    }

    if (!attributes[key].includes(value)) {
      attributes[key].push(value);
    }

    this.attributesStore.set(itemId, attributes);
    return true;
  }

  /**
   * Remove value from attribute
   */
  removeAttributeValue(itemId: string, key: string, value: string | number): boolean {
    const attributes = this.attributesStore.get(itemId);
    if (!attributes || !attributes[key]) return false;

    const index = attributes[key].indexOf(value);
    if (index === -1) return false;

    attributes[key].splice(index, 1);
    this.attributesStore.set(itemId, attributes);
    return true;
  }

  /**
   * Merge attributes from multiple items
   */
  mergeAttributes(itemIds: string[]): Attributes {
    const merged: Attributes = {};

    itemIds.forEach(itemId => {
      const attributes = this.attributesStore.get(itemId);
      if (attributes) {
        Object.entries(attributes).forEach(([key, values]) => {
          if (!merged[key]) {
            merged[key] = [];
          }
          
          if (Array.isArray(values)) {
            values.forEach(value => {
              if (!merged[key].includes(value)) {
                merged[key].push(value);
              }
            });
          } else {
            if (!merged[key].includes(values)) {
              merged[key].push(values);
            }
          }
        });
      }
    });

    return merged;
  }

  /**
   * Filter items by attributes
   */
  filterItemsByAttributes(filters: AttributeFilter[]): string[] {
    const matchingItems: string[] = [];

    this.attributesStore.forEach((attributes, itemId) => {
      let matches = true;

      for (const filter of filters) {
        if (!this.matchesFilter(attributes, filter)) {
          matches = false;
          break;
        }
      }

      if (matches) {
        matchingItems.push(itemId);
      }
    });

    return matchingItems;
  }

  /**
   * Search items by attribute criteria
   */
  searchItems(options: AttributeSearchOptions): string[] {
    let results: string[] = [];

    if (options.filters && options.filters.length > 0) {
      results = this.filterItemsByAttributes(options.filters);
    } else {
      results = Array.from(this.attributesStore.keys());
    }

    // Apply sorting
    if (options.sortBy) {
      results.sort((a, b) => {
        const attributesA = this.attributesStore.get(a);
        const attributesB = this.attributesStore.get(b);
        
        if (!attributesA || !attributesB) return 0;

        const valueA = attributesA[options.sortBy!];
        const valueB = attributesB[options.sortBy!];

        if (!valueA && !valueB) return 0;
        if (!valueA) return 1;
        if (!valueB) return -1;

        const comparison = Array.isArray(valueA) && Array.isArray(valueB) 
          ? valueA.join(',').localeCompare(valueB.join(','))
          : String(valueA).localeCompare(String(valueB));

        return options.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return results.slice(offset, offset + limit);
  }

  /**
   * Get attribute statistics
   */
  getAttributeStats(): AttributeStats {
    const uniqueKeys = new Set<string>();
    const keyCounts: { [key: string]: number } = {};
    const valueCounts: { [key: string]: { [value: string]: number } } = {};

    this.attributesStore.forEach(attributes => {
      Object.entries(attributes).forEach(([key, values]) => {
        uniqueKeys.add(key);
        keyCounts[key] = (keyCounts[key] || 0) + 1;

        if (!valueCounts[key]) {
          valueCounts[key] = {};
        }

        if (Array.isArray(values)) {
          values.forEach(value => {
            const valueStr = String(value);
            valueCounts[key][valueStr] = (valueCounts[key][valueStr] || 0) + 1;
          });
        } else {
          const valueStr = String(values);
          valueCounts[key][valueStr] = (valueCounts[key][valueStr] || 0) + 1;
        }
      });
    });

    return {
      totalAttributes: this.attributesStore.size,
      uniqueKeys: Array.from(uniqueKeys),
      keyCounts,
      valueCounts
    };
  }

  /**
   * Get all unique values for a key
   */
  getUniqueValuesForKey(key: string): (string | number)[] {
    const values = new Set<string | number>();

    this.attributesStore.forEach(attributes => {
      const keyValues = attributes[key];
      if (keyValues) {
        if (Array.isArray(keyValues)) {
          keyValues.forEach(value => values.add(value));
        } else {
          values.add(keyValues);
        }
      }
    });

    return Array.from(values);
  }

  /**
   * Get items with specific attribute key
   */
  getItemsWithAttribute(key: string): string[] {
    const items: string[] = [];

    this.attributesStore.forEach((attributes, itemId) => {
      if (attributes[key] !== undefined) {
        items.push(itemId);
      }
    });

    return items;
  }

  /**
   * Validate attributes structure
   */
  validateAttributes(attributes: Attributes): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    Object.entries(attributes).forEach(([key, values]) => {
      if (!Array.isArray(values)) {
        errors.push(`Attribute '${key}' must be an array`);
      } else {
        values.forEach((value, index) => {
          if (typeof value !== 'string' && typeof value !== 'number') {
            errors.push(`Attribute '${key}' value at index ${index} must be string or number`);
          }
        });
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Clear all attributes
   */
  clearAllAttributes(): void {
    this.attributesStore.clear();
  }

  /**
   * Remove attributes for an item
   */
  removeItemAttributes(itemId: string): boolean {
    return this.attributesStore.delete(itemId);
  }

  // Private helper methods
  private matchesFilter(attributes: Attributes, filter: AttributeFilter): boolean {
    const { key, operator, value, values } = filter;
    const attributeValues = attributes[key];

    if (!attributeValues) {
      return operator === 'not_exists';
    }

    switch (operator) {
      case 'equals':
        return Array.isArray(attributeValues) 
          ? attributeValues.includes(value)
          : attributeValues === value;

      case 'contains':
        return Array.isArray(attributeValues)
          ? attributeValues.some(v => String(v).includes(String(value)))
          : String(attributeValues).includes(String(value));

      case 'in':
        if (!Array.isArray(values)) return false;
        return Array.isArray(attributeValues)
          ? attributeValues.some(v => values.includes(v))
          : values.includes(attributeValues);

      case 'not_in':
        if (!Array.isArray(values)) return true;
        return Array.isArray(attributeValues)
          ? !attributeValues.some(v => values.includes(v))
          : !values.includes(attributeValues);

      case 'exists':
        return true;

      case 'not_exists':
        return false;

      default:
        return false;
    }
  }
}

/**
 * Factory function to create AttributesHandler
 */
export function createAttributesHandler(): AttributesHandler {
  return new AttributesHandler();
}
