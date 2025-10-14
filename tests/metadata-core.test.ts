/**
 * OpenOrdinals Metadata Core Tests
 * Comprehensive test suite for metadata core functionality
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MetadataManager, createMetadataManager, MetadataUtils } from '../src/metadata-core';
import { Metadata, MetadataOptions } from '../src/metadata-types';

describe('MetadataManager', () => {
  let manager: MetadataManager;

  beforeEach(() => {
    manager = createMetadataManager();
  });

  describe('createMetadata', () => {
    it('should create metadata with artist protocol', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist', description: 'A test artist' }
      };

      const metadata = manager.createMetadata(options);
      
      expect(metadata).toBeDefined();
      expect(metadata.id).toBeDefined();
      expect(metadata.artist).toBeDefined();
      expect(metadata.artist?.name).toBe('Test Artist');
      expect(metadata.artist?.description).toBe('A test artist');
    });

    it('should create metadata with release protocol', () => {
      const options: MetadataOptions = {
        protocol: 'release',
        data: { 
          title: 'Test Album', 
          type: 'album',
          artists: ['Test Artist']
        }
      };

      const metadata = manager.createMetadata(options);
      
      expect(metadata).toBeDefined();
      expect(metadata.id).toBeDefined();
      expect(metadata.release).toBeDefined();
      expect(metadata.release?.title).toBe('Test Album');
      expect(metadata.release?.type).toBe('album');
    });

    it('should create namespaced metadata', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' },
        namespace: 'music'
      };

      const metadata = manager.createMetadata(options);
      
      expect(metadata).toBeDefined();
      expect(metadata.music).toBeDefined();
      expect(metadata.music?.artist).toBeDefined();
      expect(metadata.music?.artist?.name).toBe('Test Artist');
    });

    it('should validate metadata on creation', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { /* missing required name field */ },
        validate: true
      };

      expect(() => manager.createMetadata(options)).toThrow('Metadata validation failed');
    });

    it('should skip validation when requested', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { /* missing required name field */ },
        validate: false
      };

      const metadata = manager.createMetadata(options);
      expect(metadata).toBeDefined();
    });
  });

  describe('getMetadata', () => {
    it('should retrieve metadata by ID', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const created = manager.createMetadata(options);
      const retrieved = manager.getMetadata(created.id!);
      
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.artist?.name).toBe('Test Artist');
    });

    it('should return undefined for non-existent ID', () => {
      const retrieved = manager.getMetadata('non-existent-id');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('setMetadataProperty', () => {
    it('should update metadata property', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const success = manager.setMetadataProperty(metadata.id!, 'artist.description', 'Updated description');
      
      expect(success).toBe(true);
      
      const updated = manager.getMetadata(metadata.id!);
      expect(updated?.artist?.description).toBe('Updated description');
    });

    it('should return false for non-existent metadata', () => {
      const success = manager.setMetadataProperty('non-existent-id', 'artist.description', 'Test');
      expect(success).toBe(false);
    });
  });

  describe('mergeMetadata', () => {
    it('should merge two metadata objects', () => {
      const options1: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const options2: MetadataOptions = {
        protocol: 'release',
        data: { title: 'Test Album', type: 'album' }
      };

      const metadata1 = manager.createMetadata(options1);
      const metadata2 = manager.createMetadata(options2);
      
      const success = manager.mergeMetadata(metadata1.id!, metadata2.id!);
      expect(success).toBe(true);
      
      const merged = manager.getMetadata(metadata1.id!);
      expect(merged?.artist?.name).toBe('Test Artist');
      expect(merged?.release?.title).toBe('Test Album');
    });

    it('should return false for non-existent metadata', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const success = manager.mergeMetadata(metadata.id!, 'non-existent-id');
      expect(success).toBe(false);
    });
  });

  describe('validateMetadata', () => {
    it('should validate correct metadata', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const validation = manager.validateMetadata(metadata, 'artist');
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect validation errors', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { /* missing required name field */ },
        validate: false
      };

      const metadata = manager.createMetadata(options);
      const validation = manager.validateMetadata(metadata, 'artist');
      
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe('searchMetadata', () => {
    beforeEach(() => {
      // Create test data
      manager.createMetadata({
        protocol: 'artist',
        data: { name: 'Artist 1', description: 'First artist' }
      });
      
      manager.createMetadata({
        protocol: 'artist',
        data: { name: 'Artist 2', description: 'Second artist' }
      });
      
      manager.createMetadata({
        protocol: 'release',
        data: { title: 'Album 1', type: 'album' }
      });
    });

    it('should search by protocol', () => {
      const results = manager.searchMetadata({ protocol: 'artist' });
      expect(results).toHaveLength(2);
    });

    it('should search by query', () => {
      const results = manager.searchMetadata({ query: 'Artist 1' });
      expect(results).toHaveLength(1);
    });

    it('should apply filters', () => {
      const results = manager.searchMetadata({ 
        filters: { 'artist.name': 'Artist 1' } 
      });
      expect(results).toHaveLength(1);
    });

    it('should apply pagination', () => {
      const results = manager.searchMetadata({ 
        limit: 1, 
        offset: 0 
      });
      expect(results).toHaveLength(1);
    });
  });

  describe('exportMetadata', () => {
    it('should export as JSON', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const exported = manager.exportMetadata(metadata.id!, { format: 'json' });
      
      expect(exported).toContain('Test Artist');
      expect(() => JSON.parse(exported)).not.toThrow();
    });

    it('should export as XML', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const exported = manager.exportMetadata(metadata.id!, { format: 'xml' });
      
      expect(exported).toContain('<metadata>');
    });

    it('should throw error for non-existent metadata', () => {
      expect(() => {
        manager.exportMetadata('non-existent-id', { format: 'json' });
      }).toThrow('Metadata with ID non-existent-id not found');
    });
  });

  describe('metadata management', () => {
    it('should get all metadata IDs', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const ids = manager.getAllMetadataIds();
      
      expect(ids).toContain(metadata.id);
    });

    it('should delete metadata', () => {
      const options: MetadataOptions = {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      };

      const metadata = manager.createMetadata(options);
      const deleted = manager.deleteMetadata(metadata.id!);
      
      expect(deleted).toBe(true);
      expect(manager.getMetadata(metadata.id!)).toBeUndefined();
    });

    it('should clear all metadata', () => {
      manager.createMetadata({
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      manager.clearAllMetadata();
      expect(manager.getAllMetadataIds()).toHaveLength(0);
    });
  });
});

describe('MetadataUtils', () => {
  describe('static flag operations', () => {
    it('should check if metadata is static', () => {
      const metadata: Metadata = { static: true };
      expect(MetadataUtils.isStatic(metadata)).toBe(true);
    });

    it('should set static flag', () => {
      const metadata: Metadata = {};
      const updated = MetadataUtils.setStatic(metadata, true);
      expect(updated.static).toBe(true);
    });
  });

  describe('ID operations', () => {
    it('should get metadata ID', () => {
      const metadata: Metadata = { id: 'test-id' };
      expect(MetadataUtils.getMetadataId(metadata)).toBe('test-id');
    });

    it('should set metadata ID', () => {
      const metadata: Metadata = {};
      const updated = MetadataUtils.setMetadataId(metadata, 'new-id');
      expect(updated.id).toBe('new-id');
    });
  });

  describe('structure validation', () => {
    it('should validate metadata structure', () => {
      const validMetadata: Metadata = { id: 'test' };
      expect(MetadataUtils.validateStructure(validMetadata)).toBe(true);
    });

    it('should reject invalid structure', () => {
      expect(MetadataUtils.validateStructure(null)).toBe(false);
      expect(MetadataUtils.validateStructure(undefined)).toBe(false);
    });
  });

  describe('namespaced metadata', () => {
    it('should create namespaced metadata', () => {
      const metadata = MetadataUtils.createNamespaced('artist', { name: 'Test' }, 'music');
      expect(metadata.music?.artist?.name).toBe('Test');
    });

    it('should extract protocol data', () => {
      const metadata: Metadata = { artist: { name: 'Test Artist' } };
      const artistData = MetadataUtils.extractProtocol(metadata, 'artist');
      expect(artistData?.name).toBe('Test Artist');
    });

    it('should check if metadata has protocol', () => {
      const metadata: Metadata = { artist: { name: 'Test Artist' } };
      expect(MetadataUtils.hasProtocol(metadata, 'artist')).toBe(true);
      expect(MetadataUtils.hasProtocol(metadata, 'release')).toBe(false);
    });
  });
});
