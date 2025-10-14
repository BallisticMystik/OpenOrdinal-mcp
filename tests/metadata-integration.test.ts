/**
 * OpenOrdinals Metadata Integration Tests
 * Comprehensive test suite for complete metadata system integration
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MetadataMCPToolsManager, createMetadataMCPToolsManager } from '../src/metadata-mcp-tools';

describe('Metadata System Integration', () => {
  let manager: MetadataMCPToolsManager;

  beforeEach(() => {
    manager = createMetadataMCPToolsManager();
  });

  describe('complete metadata workflow', () => {
    it('should handle complete artist-to-release-to-track workflow', async () => {
      // Create artist
      const artistResult = await manager.handleMetadataTool('create_artist', {
        name: 'Test Artist',
        description: 'A test artist for integration testing'
      });
      expect(artistResult.id).toBeDefined();

      // Create release
      const releaseResult = await manager.handleMetadataTool('create_release', {
        title: 'Test Album',
        type: 'album',
        artists: [artistResult.id]
      });
      expect(releaseResult.id).toBeDefined();

      // Create track
      const trackResult = await manager.handleMetadataTool('create_track', {
        title: 'Test Track',
        artists: [artistResult.id],
        releases: [releaseResult.id]
      });
      expect(trackResult.id).toBeDefined();

      // Link track to release
      const linkResult = await manager.handleMetadataTool('link_track_to_release', {
        trackId: trackResult.id,
        releaseId: releaseResult.id
      });
      expect(linkResult.success).toBe(true);

      // Get media hierarchy
      const hierarchyResult = await manager.handleMetadataTool('get_media_hierarchy', {
        artistId: artistResult.id
      });
      expect(hierarchyResult).toBeDefined();
      expect(hierarchyResult.artist.name).toBe('Test Artist');
      expect(hierarchyResult.releases).toHaveLength(1);
      expect(hierarchyResult.releases[0].title).toBe('Test Album');
      expect(hierarchyResult.releases[0].tracks).toHaveLength(1);
      expect(hierarchyResult.releases[0].tracks[0].title).toBe('Test Track');
    });

    it('should handle complete author-to-book-to-chapter workflow', async () => {
      // Create author
      const authorResult = await manager.handleMetadataTool('create_author', {
        name: 'Test Author',
        description: 'A test author for integration testing'
      });
      expect(authorResult.id).toBeDefined();

      // Create book
      const bookResult = await manager.handleMetadataTool('create_book', {
        title: 'Test Book',
        authors: [authorResult.id],
        isbn: '978-1234567890',
        language: 'en'
      });
      expect(bookResult.id).toBeDefined();

      // Create chapter
      const chapterResult = await manager.handleMetadataTool('create_chapter', {
        title: 'Test Chapter',
        order: 1,
        description: 'First chapter'
      });
      expect(chapterResult.id).toBeDefined();

      // Link chapter to book
      const linkResult = await manager.handleMetadataTool('link_chapter_to_book', {
        chapterId: chapterResult.id,
        bookId: bookResult.id
      });
      expect(linkResult.success).toBe(true);

      // Get publishing hierarchy
      const hierarchyResult = await manager.handleMetadataTool('get_publishing_hierarchy', {
        authorId: authorResult.id
      });
      expect(hierarchyResult).toBeDefined();
      expect(hierarchyResult.author.name).toBe('Test Author');
      expect(hierarchyResult.books).toHaveLength(1);
      expect(hierarchyResult.books[0].title).toBe('Test Book');
      expect(hierarchyResult.books[0].chapters).toHaveLength(1);
      expect(hierarchyResult.books[0].chapters[0].title).toBe('Test Chapter');
    });

    it('should handle complete collection workflow', async () => {
      // Create collection
      const collectionResult = await manager.handleMetadataTool('create_collection', {
        name: 'Test Collection',
        description: 'A test collection for integration testing'
      });
      expect(collectionResult.id).toBeDefined();

      // Add items to collection
      const item1Result = await manager.handleMetadataTool('add_collection_item', {
        collectionId: collectionResult.id,
        name: 'Item 1',
        attributes: { color: ['red'], size: ['large'] }
      });
      expect(item1Result.id).toBeDefined();

      const item2Result = await manager.handleMetadataTool('add_collection_item', {
        collectionId: collectionResult.id,
        name: 'Item 2',
        attributes: { color: ['blue'], size: ['small'] }
      });
      expect(item2Result.id).toBeDefined();

      // Search collection items
      const searchResult = await manager.handleMetadataTool('search_collection_items', {
        collectionId: collectionResult.id,
        name: 'Item 1'
      });
      expect(searchResult).toHaveLength(1);
      expect(searchResult[0].name).toBe('Item 1');

      // Get collection stats
      const statsResult = await manager.handleMetadataTool('get_collection_stats', {
        collectionId: collectionResult.id
      });
      expect(statsResult.totalItems).toBe(2);
      expect(statsResult.uniqueAttributes.color).toBe(2);
      expect(statsResult.uniqueAttributes.size).toBe(2);
    });

    it('should handle complete technical workflow', async () => {
      // Create module
      const moduleResult = await manager.handleMetadataTool('create_module', {
        name: 'Test Module',
        version: '1.0.0',
        description: 'A test module for integration testing'
      });
      expect(moduleResult.id).toBeDefined();

      // Create stitch
      const stitchResult = await manager.handleMetadataTool('create_stitch', {
        parts: ['part1', 'part2'],
        contentType: 'image/png'
      });
      expect(stitchResult.id).toBeDefined();

      // Add part to stitch
      const addPartResult = await manager.handleMetadataTool('add_part_to_stitch', {
        stitchId: stitchResult.id,
        partId: 'part3'
      });
      expect(addPartResult.success).toBe(true);

      // Create torrent
      const torrentResult = await manager.handleMetadataTool('create_torrent', {
        infoHash: 'abc123def456',
        name: 'Test Torrent'
      });
      expect(torrentResult.id).toBeDefined();
    });
  });

  describe('advanced metadata features', () => {
    beforeEach(async () => {
      // Create test data for advanced features
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Artist 1' }
      });
      
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Artist 2' }
      });
      
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'book',
        data: { title: 'Book 1', language: 'en' }
      });
      
      await manager.handleMetadataTool('create_metadata', {
        protocol: 'book',
        data: { title: 'Book 2', language: 'es' }
      });
    });

    it('should handle metadata search across protocols', async () => {
      // Search by protocol
      const artistResults = await manager.handleMetadataTool('search_metadata', {
        protocol: 'artist'
      });
      expect(artistResults).toHaveLength(2);

      // Search by query
      const queryResults = await manager.handleMetadataTool('search_metadata', {
        query: 'Artist 1'
      });
      expect(queryResults.length).toBeGreaterThan(0);

      // Search with filters
      const filterResults = await manager.handleMetadataTool('search_metadata', {
        protocol: 'book',
        filters: { language: 'en' }
      });
      expect(filterResults).toHaveLength(1);
    });

    it('should handle metadata validation', async () => {
      // Create valid metadata
      const validResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Valid Artist' }
      });

      // Validate metadata
      const validationResult = await manager.handleMetadataTool('validate_metadata', {
        id: validResult.id,
        protocol: 'artist'
      });
      expect(validationResult.valid).toBe(true);
    });

    it('should handle metadata export', async () => {
      // Create metadata
      const metadataResult = await manager.handleMetadataTool('create_metadata', {
        protocol: 'artist',
        data: { name: 'Export Artist' }
      });

      // Export as JSON
      const exportResult = await manager.handleMetadataTool('export_metadata', {
        id: metadataResult.id,
        format: 'json'
      });
      expect(exportResult).toContain('Export Artist');
      expect(() => JSON.parse(exportResult)).not.toThrow();
    });

    it('should handle comprehensive metadata statistics', async () => {
      const statsResult = await manager.handleMetadataTool('get_metadata_stats', {});
      
      expect(statsResult).toBeDefined();
      expect(statsResult.core).toBeGreaterThan(0);
      expect(statsResult.collections).toBeDefined();
      expect(statsResult.media).toBeDefined();
      expect(statsResult.publishing).toBeDefined();
      expect(statsResult.technical).toBeDefined();
    });

    it('should handle metadata validation across all types', async () => {
      const validationResult = await manager.handleMetadataTool('validate_all_metadata', {});
      
      expect(validationResult).toBeDefined();
      expect(Array.isArray(validationResult)).toBe(true);
      
      // Check that all metadata is valid
      const invalidResults = validationResult.filter(result => !result.valid);
      expect(invalidResults.length).toBe(0);
    });

    it('should handle bulk metadata export', async () => {
      const exportResult = await manager.handleMetadataTool('export_all_metadata', {
        format: 'json'
      });
      
      expect(exportResult).toBeDefined();
      expect(() => JSON.parse(exportResult)).not.toThrow();
      
      const parsed = JSON.parse(exportResult);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBeGreaterThan(0);
    });
  });

  describe('error handling and edge cases', () => {
    it('should handle invalid tool names gracefully', async () => {
      const result = await manager.handleMetadataTool('invalid_tool', {});
      expect(result.success).toBe(false);
      expect(result.error).toContain('Unknown metadata tool');
    });

    it('should handle missing required parameters', async () => {
      const result = await manager.handleMetadataTool('create_metadata', {
        // Missing required protocol
        data: { name: 'Test' }
      });
      
      // Should either succeed with invalid metadata or fail gracefully
      expect(result).toBeDefined();
      if (result.success === false) {
        expect(result.error).toBeDefined();
      } else {
        expect(result.id).toBeDefined();
      }
    });

    it('should handle non-existent metadata retrieval', async () => {
      const result = await manager.handleMetadataTool('get_metadata', {
        id: 'non-existent-id'
      });
      expect(result).toBeUndefined();
    });

    it('should handle invalid collection operations', async () => {
      const result = await manager.handleMetadataTool('add_collection_item', {
        collectionId: 'non-existent',
        name: 'Test Item',
        attributes: { color: ['red'] }
      });
      expect(result.success).toBe(false);
    });
  });

  describe('performance and scalability', () => {
    it('should handle multiple concurrent operations', async () => {
      const operations = [];
      
      // Create multiple metadata items concurrently
      for (let i = 0; i < 10; i++) {
        operations.push(
          manager.handleMetadataTool('create_metadata', {
            protocol: 'artist',
            data: { name: `Artist ${i}` }
          })
        );
      }
      
      const results = await Promise.all(operations);
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.id).toBeDefined();
      });
    });

    it('should handle large search operations', async () => {
      // Create many metadata items
      for (let i = 0; i < 50; i++) {
        await manager.handleMetadataTool('create_metadata', {
          protocol: 'artist',
          data: { name: `Artist ${i}` }
        });
      }
      
      // Search with pagination
      const searchResult = await manager.handleMetadataTool('search_metadata', {
        protocol: 'artist',
        limit: 10,
        offset: 0
      });
      expect(searchResult).toHaveLength(10);
    });
  });
});
