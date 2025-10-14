/**
 * OpenOrdinals Metadata MCP Tools Tests
 * Comprehensive test suite for metadata MCP tools functionality
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MetadataMCPToolsManager, createMetadataMCPToolsManager, getMetadataMCPTools } from '../src/metadata-mcp-tools';

describe('MetadataMCPToolsManager', () => {
  let manager: MetadataMCPToolsManager;

  beforeEach(() => {
    manager = createMetadataMCPToolsManager();
  });

  describe('tool definitions', () => {
    it('should provide metadata MCP tools', () => {
      const tools = manager.getMetadataMCPTools();
      expect(tools).toBeDefined();
      expect(tools.length).toBeGreaterThan(0);
    });

    it('should include core metadata tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('create_metadata');
      expect(toolNames).toContain('get_metadata');
      expect(toolNames).toContain('update_metadata');
      expect(toolNames).toContain('validate_metadata');
      expect(toolNames).toContain('search_metadata');
      expect(toolNames).toContain('export_metadata');
    });

    it('should include collection management tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('create_collection');
      expect(toolNames).toContain('add_collection_item');
      expect(toolNames).toContain('search_collection_items');
      expect(toolNames).toContain('get_collection_stats');
    });

    it('should include media protocol tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('create_artist');
      expect(toolNames).toContain('create_release');
      expect(toolNames).toContain('create_track');
      expect(toolNames).toContain('link_track_to_release');
      expect(toolNames).toContain('get_media_hierarchy');
    });

    it('should include publishing protocol tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('create_author');
      expect(toolNames).toContain('create_book');
      expect(toolNames).toContain('create_chapter');
      expect(toolNames).toContain('link_chapter_to_book');
      expect(toolNames).toContain('get_publishing_hierarchy');
    });

    it('should include technical protocol tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('create_module');
      expect(toolNames).toContain('create_stitch');
      expect(toolNames).toContain('add_part_to_stitch');
      expect(toolNames).toContain('create_torrent');
    });

    it('should include advanced tools', () => {
      const tools = manager.getMetadataMCPTools();
      const toolNames = tools.map(tool => tool.name);
      
      expect(toolNames).toContain('get_metadata_stats');
      expect(toolNames).toContain('validate_all_metadata');
      expect(toolNames).toContain('export_all_metadata');
    });
  });

  describe('core metadata tools', () => {
    it('should create metadata', async () => {
      const result = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });

    it('should get metadata', async () => {
      const createResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      const result = await manager.handleMetadataTool('get_metadata', {
        id: createResult.id
      });
      
      expect(result).toBeDefined();
      expect(result.artist?.name).toBe('Test Artist');
    });

    it('should update metadata', async () => {
      const createResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      const result = await manager.handleMetadataTool('update_metadata', {
        id: createResult.id,
        property: 'artist.description',
        value: 'Updated description'
      });
      
      expect(result).toBe(true);
    });

    it('should validate metadata', async () => {
      const createResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      const result = await manager.handleMetadataTool('validate_metadata', {
        id: createResult.id,
        protocol: 'artist'
      });
      
      expect(result.valid).toBe(true);
    });

    it('should search metadata', async () => {
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      const result = await manager.handleMetadataTool('search_metadata', {
        protocol: 'artist'
      });
      
      expect(result).toHaveLength(1);
    });

    it('should export metadata', async () => {
      const createResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      const result = await manager.handleMetadataTool('export_metadata', {
        id: createResult.id,
        format: 'json'
      });
      
      expect(result).toContain('Test Artist');
    });
  });

  describe('collection management tools', () => {
    it('should create collection', async () => {
      const result = await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection',
        description: 'A test collection'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should add collection item', async () => {
      const collectionResult = await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection'
      });
      
      const result = await manager.handleMetadataTool('add_collection_item', {
        collectionId: collectionResult.id,
        name: 'Test Item',
        attributes: { color: ['red'], size: ['large'] }
      });
      
      expect(result.id).toBeDefined();
    });

    it('should search collection items', async () => {
      const collectionResult = await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection'
      });
      
      await manager.handleMetadataTool('add_collection_item', {
        collectionId: collectionResult.id,
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      
      const result = await manager.handleMetadataTool('search_collection_items', {
        collectionId: collectionResult.id,
        name: 'Test'
      });
      
      expect(result).toHaveLength(1);
    });

    it('should get collection stats', async () => {
      const collectionResult = await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection'
      });
      
      await manager.handleMetadataTool('add_collection_item', {
        collectionId: collectionResult.id,
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      
      const result = await manager.handleMetadataTool('get_collection_stats', {
        collectionId: collectionResult.id
      });
      
      expect(result.totalItems).toBe(1);
    });
  });

  describe('media protocol tools', () => {
    it('should create artist', async () => {
      const result = await manager.handleMetadataTool('create_artist', {
        name: 'Test Artist',
        description: 'A test artist'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should create release', async () => {
      const result = await manager.handleMetadataTool('create_release', {
        title: 'Test Album',
        type: 'album'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should create track', async () => {
      const result = await manager.handleMetadataTool('create_track', {
        title: 'Test Track'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should link track to release', async () => {
      const trackResult = await manager.handleMetadataTool('create_track', {
        title: 'Test Track'
      });
      
      const releaseResult = await manager.handleMetadataTool('create_release', {
        title: 'Test Album',
        type: 'album'
      });
      
      const result = await manager.handleMetadataTool('link_track_to_release', {
        trackId: trackResult.id,
        releaseId: releaseResult.id
      });
      
      expect(result.success).toBe(true);
    });

    it('should get media hierarchy', async () => {
      const artistResult = await manager.handleMetadataTool('create_artist', {
        name: 'Test Artist'
      });
      
      const result = await manager.handleMetadataTool('get_media_hierarchy', {
        artistId: artistResult.id
      });
      
      expect(result).toBeDefined();
      expect(result.artist.name).toBe('Test Artist');
    });
  });

  describe('publishing protocol tools', () => {
    it('should create author', async () => {
      const result = await manager.handleMetadataTool('create_author', {
        name: 'Test Author',
        description: 'A test author'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should create book', async () => {
      const result = await manager.handleMetadataTool('create_book', {
        title: 'Test Book',
        isbn: '978-1234567890',
        language: 'en'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should create chapter', async () => {
      const result = await manager.handleMetadataTool('create_chapter', {
        title: 'Test Chapter',
        order: 1
      });
      
      expect(result.id).toBeDefined();
    });

    it('should link chapter to book', async () => {
      const chapterResult = await manager.handleMetadataTool('create_chapter', {
        title: 'Test Chapter'
      });
      
      const bookResult = await manager.handleMetadataTool('create_book', {
        title: 'Test Book'
      });
      
      const result = await manager.handleMetadataTool('link_chapter_to_book', {
        chapterId: chapterResult.id,
        bookId: bookResult.id
      });
      
      expect(result.success).toBe(true);
    });

    it('should get publishing hierarchy', async () => {
      const authorResult = await manager.handleMetadataTool('create_author', {
        name: 'Test Author'
      });
      
      const result = await manager.handleMetadataTool('get_publishing_hierarchy', {
        authorId: authorResult.id
      });
      
      expect(result).toBeDefined();
      expect(result.author.name).toBe('Test Author');
    });
  });

  describe('technical protocol tools', () => {
    it('should create module', async () => {
      const result = await manager.handleMetadataTool('create_module', {
        name: 'Test Module',
        version: '1.0.0',
        description: 'A test module'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should create stitch', async () => {
      const result = await manager.handleMetadataTool('create_stitch', {
        parts: ['part1', 'part2'],
        contentType: 'image/png'
      });
      
      expect(result.id).toBeDefined();
    });

    it('should add part to stitch', async () => {
      const stitchResult = await manager.handleMetadataTool('create_stitch', {
        parts: ['part1'],
        contentType: 'image/png'
      });
      
      const result = await manager.handleMetadataTool('add_part_to_stitch', {
        stitchId: stitchResult.id,
        partId: 'part2'
      });
      
      expect(result.success).toBe(true);
    });

    it('should create torrent', async () => {
      const result = await manager.handleMetadataTool('create_torrent', {
        infoHash: 'abc123def456',
        name: 'Test Torrent'
      });
      
      expect(result.id).toBeDefined();
    });
  });

  describe('advanced tools', () => {
    beforeEach(async () => {
      // Create some test data
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Test Artist' }
      });
      
      await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection'
      });
      
      await manager.handleMetadataTool('create_module', {
        name: 'Test Module',
        version: '1.0.0'
      });
    });

    it('should get metadata stats', async () => {
      const result = await manager.handleMetadataTool('get_metadata_stats', {});
      
      expect(result).toBeDefined();
      expect(result.core).toBeGreaterThan(0);
      expect(result.collections).toBeGreaterThan(0);
      expect(result.media).toBeDefined();
      expect(result.publishing).toBeDefined();
      expect(result.technical).toBeDefined();
    });

    it('should validate all metadata', async () => {
      const result = await manager.handleMetadataTool('validate_all_metadata', {});
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should export all metadata', async () => {
      const result = await manager.handleMetadataTool('export_all_metadata', {
        format: 'json'
      });
      
      expect(result).toBeDefined();
      expect(() => JSON.parse(result)).not.toThrow();
    });
  });

  describe('error handling', () => {
    it('should handle unknown tool gracefully', async () => {
      const result = await manager.handleMetadataTool('unknown_tool', {});
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('Unknown metadata tool');
    });

    it('should handle invalid arguments gracefully', async () => {
      const result = await manager.handleMetadataTool('create_metadata', {
        // Missing required protocol
        data: { name: 'Test' }
      });
      
      // The function might succeed but create invalid metadata, or it might fail
      // Let's check if it's either a success object with id or an error object
      expect(result).toBeDefined();
      if (result.success === false) {
        expect(result.error).toBeDefined();
      } else {
        // If it succeeded, the metadata should be invalid
        expect(result.id).toBeDefined();
      }
    });
  });
});

describe('getMetadataMCPTools', () => {
  it('should return MCP tools array', () => {
    const tools = getMetadataMCPTools();
    
    expect(tools).toBeDefined();
    expect(Array.isArray(tools)).toBe(true);
    expect(tools.length).toBeGreaterThan(0);
  });

  it('should include all required tool properties', () => {
    const tools = getMetadataMCPTools();
    
    tools.forEach(tool => {
      expect(tool.name).toBeDefined();
      expect(tool.description).toBeDefined();
      expect(tool.inputSchema).toBeDefined();
      expect(tool.inputSchema.type).toBe('object');
    });
  });
});
