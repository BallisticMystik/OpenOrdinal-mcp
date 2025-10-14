/**
 * OpenOrdinals Technical Protocols Tests
 * Comprehensive test suite for technical protocols functionality
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { TechnicalProtocolsManager, createTechnicalProtocolsManager } from '../src/technical-protocols';
import { MetadataManager, createMetadataManager } from '../src/metadata-core';

describe('TechnicalProtocolsManager', () => {
  let technicalManager: TechnicalProtocolsManager;
  let metadataManager: MetadataManager;

  beforeEach(() => {
    metadataManager = createMetadataManager();
    technicalManager = createTechnicalProtocolsManager(metadataManager);
  });

  describe('module management', () => {
    it('should create module metadata', () => {
      const moduleId = technicalManager.createModule('Test Module', '1.0.0', 'A test module');
      
      expect(moduleId).toBeDefined();
      expect(moduleId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get module by ID', () => {
      const moduleId = technicalManager.createModule('Test Module', '1.0.0');
      const module = technicalManager.getModule(moduleId);
      
      expect(module).toBeDefined();
      expect(module?.name).toBe('Test Module');
      expect(module?.version).toBe('1.0.0');
    });

    it('should update module information', () => {
      const moduleId = technicalManager.createModule('Test Module');
      const success = technicalManager.updateModule(moduleId, {
        version: '2.0.0',
        description: 'Updated module'
      });
      
      expect(success).toBe(true);
      
      const module = technicalManager.getModule(moduleId);
      expect(module?.version).toBe('2.0.0');
      expect(module?.description).toBe('Updated module');
    });

    it('should return undefined for non-existent module', () => {
      const module = technicalManager.getModule('non-existent-id');
      expect(module).toBeUndefined();
    });
  });

  describe('stitch management', () => {
    it('should create stitch metadata', () => {
      const stitchId = technicalManager.createStitch(['part1', 'part2'], 'image/png');
      
      expect(stitchId).toBeDefined();
      expect(stitchId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get stitch by ID', () => {
      const stitchId = technicalManager.createStitch(['part1', 'part2'], 'image/png');
      const stitch = technicalManager.getStitch(stitchId);
      
      expect(stitch).toBeDefined();
      expect(stitch?.parts).toEqual(['part1', 'part2']);
      expect(stitch?.contentType).toBe('image/png');
    });

    it('should update stitch information', () => {
      const stitchId = technicalManager.createStitch(['part1'], 'image/png');
      const success = technicalManager.updateStitch(stitchId, {
        contentType: 'video/mp4'
      });
      
      expect(success).toBe(true);
      
      const stitch = technicalManager.getStitch(stitchId);
      expect(stitch?.contentType).toBe('video/mp4');
    });

    it('should add part to stitch', () => {
      const stitchId = technicalManager.createStitch(['part1'], 'image/png');
      const success = technicalManager.addPartToStitch(stitchId, 'part2');
      
      expect(success).toBe(true);
      
      const stitch = technicalManager.getStitch(stitchId);
      expect(stitch?.parts).toContain('part1');
      expect(stitch?.parts).toContain('part2');
    });

    it('should not add duplicate parts', () => {
      const stitchId = technicalManager.createStitch(['part1'], 'image/png');
      technicalManager.addPartToStitch(stitchId, 'part1');
      
      const stitch = technicalManager.getStitch(stitchId);
      expect(stitch?.parts).toEqual(['part1']);
    });

    it('should remove part from stitch', () => {
      const stitchId = technicalManager.createStitch(['part1', 'part2'], 'image/png');
      const success = technicalManager.removePartFromStitch(stitchId, 'part1');
      
      expect(success).toBe(true);
      
      const stitch = technicalManager.getStitch(stitchId);
      expect(stitch?.parts).toEqual(['part2']);
    });

    it('should return false for non-existent stitch', () => {
      const success = technicalManager.addPartToStitch('non-existent', 'part1');
      expect(success).toBe(false);
    });
  });

  describe('torrent management', () => {
    it('should create torrent metadata', () => {
      const torrentId = technicalManager.createTorrent('abc123def456', 'Test Torrent');
      
      expect(torrentId).toBeDefined();
      expect(torrentId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get torrent by ID', () => {
      const torrentId = technicalManager.createTorrent('abc123def456', 'Test Torrent');
      const torrent = technicalManager.getTorrent(torrentId);
      
      expect(torrent).toBeDefined();
      expect(torrent?.infoHash).toBe('abc123def456');
      expect(torrent?.name).toBe('Test Torrent');
    });

    it('should update torrent information', () => {
      const torrentId = technicalManager.createTorrent('abc123def456', 'Test Torrent');
      const success = technicalManager.updateTorrent(torrentId, {
        name: 'Updated Torrent'
      });
      
      expect(success).toBe(true);
      
      const torrent = technicalManager.getTorrent(torrentId);
      expect(torrent?.name).toBe('Updated Torrent');
    });

    it('should return undefined for non-existent torrent', () => {
      const torrent = technicalManager.getTorrent('non-existent-id');
      expect(torrent).toBeUndefined();
    });
  });

  describe('technical search', () => {
    beforeEach(() => {
      technicalManager.createModule('Module 1', '1.0.0');
      technicalManager.createModule('Module 2', '2.0.0');
      technicalManager.createStitch(['part1'], 'image/png');
      technicalManager.createStitch(['part2'], 'video/mp4');
      technicalManager.createTorrent('hash1', 'Torrent 1');
      technicalManager.createTorrent('hash2', 'Torrent 2');
    });

    it('should search by protocol', () => {
      const results = technicalManager.searchTechnical({ protocol: 'module' });
      expect(results).toHaveLength(2);
    });

    it('should search by module name', () => {
      const results = technicalManager.searchTechnical({ moduleName: 'Module 1' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by module version', () => {
      const results = technicalManager.searchTechnical({ moduleVersion: '1.0.0' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by stitch content type', () => {
      const results = technicalManager.searchTechnical({ stitchContentType: 'image/png' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by torrent info hash', () => {
      const results = technicalManager.searchTechnical({ torrentInfoHash: 'hash1' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by torrent name', () => {
      const results = technicalManager.searchTechnical({ torrentName: 'Torrent 1' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should apply pagination', () => {
      const results = technicalManager.searchTechnical({ limit: 2, offset: 0 });
      expect(results).toHaveLength(2);
    });
  });

  describe('technical statistics', () => {
    beforeEach(() => {
      technicalManager.createModule('Module 1', '1.0.0');
      technicalManager.createModule('Module 2', '2.0.0');
      technicalManager.createStitch(['part1'], 'image/png');
      technicalManager.createStitch(['part2'], 'video/mp4');
      technicalManager.createTorrent('hash1', 'Torrent 1');
    });

    it('should get technical statistics', () => {
      const stats = technicalManager.getTechnicalStats();
      
      expect(stats.totalModules).toBe(2);
      expect(stats.totalStitches).toBe(2);
      expect(stats.totalTorrents).toBe(1);
      expect(stats.modulesByVersion['1.0.0']).toBe(1);
      expect(stats.modulesByVersion['2.0.0']).toBe(1);
      expect(stats.stitchesByType['image/png']).toBe(1);
      expect(stats.stitchesByType['video/mp4']).toBe(1);
    });
  });

  describe('filtering operations', () => {
    beforeEach(() => {
      technicalManager.createModule('Module 1', '1.0.0');
      technicalManager.createModule('Module 2', '2.0.0');
      technicalManager.createStitch(['part1'], 'image/png');
      technicalManager.createStitch(['part2'], 'video/mp4');
      technicalManager.createTorrent('hash1', 'Torrent 1');
      technicalManager.createTorrent('hash2', 'Torrent 2');
    });

    it('should get modules by version', () => {
      const modules = technicalManager.getModulesByVersion('1.0.0');
      
      expect(modules).toHaveLength(1);
      expect(modules[0].name).toBe('Module 1');
    });

    it('should get stitches by content type', () => {
      const stitches = technicalManager.getStitchesByContentType('image/png');
      
      expect(stitches).toHaveLength(1);
      expect(stitches[0].parts).toEqual(['part1']);
    });

    it('should get torrents by info hash', () => {
      const torrents = technicalManager.getTorrentsByInfoHash('hash1');
      
      expect(torrents).toHaveLength(1);
      expect(torrents[0].name).toBe('Torrent 1');
    });
  });

  describe('technical validation', () => {
    it('should validate correct module metadata', () => {
      const validation = technicalManager.validateTechnicalMetadata('module', {
        name: 'Test Module',
        version: '1.0.0'
      });
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect module validation errors', () => {
      const validation = technicalManager.validateTechnicalMetadata('module', {
        // Missing required name
        version: '1.0.0'
      });
      
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Module name is required');
    });

    it('should validate correct stitch metadata', () => {
      const validation = technicalManager.validateTechnicalMetadata('stitch', {
        parts: ['part1', 'part2'],
        contentType: 'image/png'
      });
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect stitch validation errors', () => {
      const validation = technicalManager.validateTechnicalMetadata('stitch', {
        parts: 'not-an-array', // Should be array
        contentType: 'image/png'
      });
      
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Stitch parts must be an array');
    });

    it('should validate correct torrent metadata', () => {
      const validation = technicalManager.validateTechnicalMetadata('torrent', {
        infoHash: 'abc123def456',
        name: 'Test Torrent'
      });
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect torrent validation errors', () => {
      const validation = technicalManager.validateTechnicalMetadata('torrent', {
        // Missing required infoHash
        name: 'Test Torrent'
      });
      
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Torrent info hash is required');
    });

    it('should detect unknown technical type', () => {
      const validation = technicalManager.validateTechnicalMetadata('unknown', {});
      
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Unknown technical type: unknown');
    });
  });

  describe('technical export', () => {
    it('should export technical metadata as JSON', () => {
      const moduleId = technicalManager.createModule('Test Module', '1.0.0');
      const exported = technicalManager.exportTechnicalMetadata(moduleId, 'json');
      
      expect(exported).toContain('Test Module');
      expect(() => JSON.parse(exported)).not.toThrow();
    });

    it('should export technical metadata as YAML', () => {
      const moduleId = technicalManager.createModule('Test Module', '1.0.0');
      const exported = technicalManager.exportTechnicalMetadata(moduleId, 'yaml');
      
      expect(exported).toContain('Test Module');
    });

    it('should throw error for non-existent metadata', () => {
      expect(() => {
        technicalManager.exportTechnicalMetadata('non-existent', 'json');
      }).toThrow('Technical metadata with ID non-existent not found');
    });
  });

  describe('bulk operations', () => {
    beforeEach(() => {
      technicalManager.createModule('Module 1', '1.0.0');
      technicalManager.createModule('Module 2', '2.0.0');
      technicalManager.createStitch(['part1'], 'image/png');
      technicalManager.createTorrent('hash1', 'Torrent 1');
    });

    it('should get all technical metadata by type', () => {
      const modules = technicalManager.getAllTechnicalByType('module');
      const stitches = technicalManager.getAllTechnicalByType('stitch');
      const torrents = technicalManager.getAllTechnicalByType('torrent');
      
      expect(modules).toHaveLength(2);
      expect(stitches).toHaveLength(1);
      expect(torrents).toHaveLength(1);
    });

    it('should clear all technical metadata', () => {
      technicalManager.clearAllTechnical();
      
      const modules = technicalManager.getAllTechnicalByType('module');
      const stitches = technicalManager.getAllTechnicalByType('stitch');
      const torrents = technicalManager.getAllTechnicalByType('torrent');
      
      expect(modules).toHaveLength(0);
      expect(stitches).toHaveLength(0);
      expect(torrents).toHaveLength(0);
    });
  });
});
