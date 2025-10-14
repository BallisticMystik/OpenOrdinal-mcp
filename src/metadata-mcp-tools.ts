/**
 * OpenOrdinals Metadata MCP Tools
 * MCP tool definitions and handlers for all metadata protocols
 */

import { ToolDefinition } from '@modelcontextprotocol/sdk/types';
import { MetadataManager, createMetadataManager } from './metadata-core';
import { CollectionManager, createCollectionManager } from './collection-manager';
import { AttributesHandler, createAttributesHandler } from './attributes-handler';
import { MediaProtocolsManager, createMediaProtocolsManager } from './media-protocols';
import { PublishingProtocolsManager, createPublishingProtocolsManager } from './publishing-protocols';
import { TechnicalProtocolsManager, createTechnicalProtocolsManager } from './technical-protocols';

/**
 * Metadata MCP Tools Manager
 * Manages all metadata-related MCP tools and handlers
 */
export class MetadataMCPToolsManager {
  private metadataManager: MetadataManager;
  private collectionManager: CollectionManager;
  private attributesHandler: AttributesHandler;
  private mediaManager: MediaProtocolsManager;
  private publishingManager: PublishingProtocolsManager;
  private technicalManager: TechnicalProtocolsManager;

  constructor() {
    this.metadataManager = createMetadataManager();
    this.collectionManager = createCollectionManager(this.metadataManager);
    this.attributesHandler = createAttributesHandler();
    this.mediaManager = createMediaProtocolsManager(this.metadataManager);
    this.publishingManager = createPublishingProtocolsManager(this.metadataManager);
    this.technicalManager = createTechnicalProtocolsManager(this.metadataManager);
  }

  /**
   * Get all metadata MCP tools
   */
  getMetadataMCPTools(): ToolDefinition[] {
    return [
      // Core Metadata Tools
      {
        name: "create_metadata",
        description: "Create new metadata with specified protocol",
        inputSchema: {
          type: "object",
          properties: {
            protocol: { type: "string", description: "Metadata protocol (artist, release, track, book, etc.)" },
            data: { type: "object", description: "Metadata data object" },
            validate: { type: "boolean", description: "Whether to validate metadata", default: true },
            namespace: { type: "string", description: "Optional namespace for metadata" }
          },
          required: ["protocol", "data"]
        }
      },
      {
        name: "get_metadata",
        description: "Retrieve metadata by inscription ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "Metadata ID" }
          },
          required: ["id"]
        }
      },
      {
        name: "update_metadata",
        description: "Update metadata property",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "Metadata ID" },
            property: { type: "string", description: "Property path (e.g., 'artist.name')" },
            value: { description: "New value for the property" }
          },
          required: ["id", "property", "value"]
        }
      },
      {
        name: "validate_metadata",
        description: "Validate metadata against protocol schema",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "Metadata ID" },
            protocol: { type: "string", description: "Protocol to validate against" }
          },
          required: ["id", "protocol"]
        }
      },
      {
        name: "search_metadata",
        description: "Search metadata by criteria",
        inputSchema: {
          type: "object",
          properties: {
            protocol: { type: "string", description: "Filter by protocol" },
            query: { type: "string", description: "Text search query" },
            filters: { type: "object", description: "Additional filters" },
            limit: { type: "number", description: "Maximum results", default: 100 },
            offset: { type: "number", description: "Results offset", default: 0 }
          }
        }
      },
      {
        name: "export_metadata",
        description: "Export metadata in specified format",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "Metadata ID" },
            format: { type: "string", enum: ["json", "xml", "yaml"], description: "Export format" },
            includeLinked: { type: "boolean", description: "Include linked references", default: false },
            pretty: { type: "boolean", description: "Pretty format output", default: true }
          },
          required: ["id", "format"]
        }
      },

      // Collection Management Tools
      {
        name: "create_collection",
        description: "Create a new collection",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Collection name" },
            description: { type: "string", description: "Collection description" },
            url: { type: "string", description: "Collection URL" }
          },
          required: ["name"]
        }
      },
      {
        name: "add_collection_item",
        description: "Add item to collection",
        inputSchema: {
          type: "object",
          properties: {
            collectionId: { type: "string", description: "Collection ID" },
            name: { type: "string", description: "Item name" },
            attributes: { type: "object", description: "Item attributes" }
          },
          required: ["collectionId", "name", "attributes"]
        }
      },
      {
        name: "search_collection_items",
        description: "Search collection items",
        inputSchema: {
          type: "object",
          properties: {
            collectionId: { type: "string", description: "Collection ID" },
            name: { type: "string", description: "Filter by name" },
            attributes: { type: "object", description: "Filter by attributes" },
            limit: { type: "number", description: "Maximum results", default: 100 },
            offset: { type: "number", description: "Results offset", default: 0 }
          },
          required: ["collectionId"]
        }
      },
      {
        name: "get_collection_stats",
        description: "Get collection statistics",
        inputSchema: {
          type: "object",
          properties: {
            collectionId: { type: "string", description: "Collection ID" }
          },
          required: ["collectionId"]
        }
      },

      // Media Protocol Tools
      {
        name: "create_artist",
        description: "Create artist metadata",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Artist name" },
            description: { type: "string", description: "Artist description" }
          },
          required: ["name"]
        }
      },
      {
        name: "create_release",
        description: "Create release metadata",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Release title" },
            type: { type: "string", description: "Release type (album, single, etc.)" },
            artists: { type: "array", items: { type: "string" }, description: "Artist IDs" },
            cover: { type: "object", description: "Cover art link" }
          },
          required: ["title", "type"]
        }
      },
      {
        name: "create_track",
        description: "Create track metadata",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Track title" },
            artists: { type: "array", items: { type: "string" }, description: "Artist IDs" },
            releases: { type: "array", items: { type: "string" }, description: "Release IDs" }
          },
          required: ["title"]
        }
      },
      {
        name: "link_track_to_release",
        description: "Link track to release",
        inputSchema: {
          type: "object",
          properties: {
            trackId: { type: "string", description: "Track ID" },
            releaseId: { type: "string", description: "Release ID" }
          },
          required: ["trackId", "releaseId"]
        }
      },
      {
        name: "get_media_hierarchy",
        description: "Get media hierarchy for artist",
        inputSchema: {
          type: "object",
          properties: {
            artistId: { type: "string", description: "Artist ID" }
          },
          required: ["artistId"]
        }
      },

      // Publishing Protocol Tools
      {
        name: "create_author",
        description: "Create author metadata",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Author name" },
            description: { type: "string", description: "Author description" }
          },
          required: ["name"]
        }
      },
      {
        name: "create_book",
        description: "Create book metadata",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Book title" },
            authors: { type: "array", items: { type: "string" }, description: "Author IDs" },
            publisher: { type: "string", description: "Publisher ID" },
            isbn: { type: "string", description: "ISBN" },
            language: { type: "string", description: "Language" },
            edition: { type: "number", description: "Edition number" }
          },
          required: ["title"]
        }
      },
      {
        name: "create_chapter",
        description: "Create chapter metadata",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Chapter title" },
            order: { type: "number", description: "Chapter order" },
            description: { type: "string", description: "Chapter description" }
          },
          required: ["title"]
        }
      },
      {
        name: "link_chapter_to_book",
        description: "Link chapter to book",
        inputSchema: {
          type: "object",
          properties: {
            chapterId: { type: "string", description: "Chapter ID" },
            bookId: { type: "string", description: "Book ID" }
          },
          required: ["chapterId", "bookId"]
        }
      },
      {
        name: "get_publishing_hierarchy",
        description: "Get publishing hierarchy for author",
        inputSchema: {
          type: "object",
          properties: {
            authorId: { type: "string", description: "Author ID" }
          },
          required: ["authorId"]
        }
      },

      // Technical Protocol Tools
      {
        name: "create_module",
        description: "Create module metadata",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Module name" },
            version: { type: "string", description: "Module version" },
            description: { type: "string", description: "Module description" }
          },
          required: ["name"]
        }
      },
      {
        name: "create_stitch",
        description: "Create stitch metadata",
        inputSchema: {
          type: "object",
          properties: {
            parts: { type: "array", items: { type: "string" }, description: "Part IDs" },
            contentType: { type: "string", description: "Content MIME type" }
          }
        }
      },
      {
        name: "add_part_to_stitch",
        description: "Add part to stitch",
        inputSchema: {
          type: "object",
          properties: {
            stitchId: { type: "string", description: "Stitch ID" },
            partId: { type: "string", description: "Part ID" }
          },
          required: ["stitchId", "partId"]
        }
      },
      {
        name: "create_torrent",
        description: "Create torrent metadata",
        inputSchema: {
          type: "object",
          properties: {
            infoHash: { type: "string", description: "Torrent info hash" },
            name: { type: "string", description: "Torrent name" }
          },
          required: ["infoHash"]
        }
      },

      // Advanced Tools
      {
        name: "get_metadata_stats",
        description: "Get comprehensive metadata statistics",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "validate_all_metadata",
        description: "Validate all metadata for consistency",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "export_all_metadata",
        description: "Export all metadata in specified format",
        inputSchema: {
          type: "object",
          properties: {
            format: { type: "string", enum: ["json", "xml", "yaml"], description: "Export format" },
            includeLinked: { type: "boolean", description: "Include linked references", default: false }
          },
          required: ["format"]
        }
      }
    ];
  }

  /**
   * Handle MCP tool execution
   */
  async handleMetadataTool(toolName: string, args: any): Promise<any> {
    try {
      switch (toolName) {
        // Core Metadata Tools
        case 'create_metadata':
          return this.metadataManager.createMetadata(args);
        
        case 'get_metadata':
          return this.metadataManager.getMetadata(args.id);
        
        case 'update_metadata':
          return this.metadataManager.setMetadataProperty(args.id, args.property, args.value);
        
        case 'validate_metadata':
          return this.metadataManager.validateMetadata(
            this.metadataManager.getMetadata(args.id)!, 
            args.protocol
          );
        
        case 'search_metadata':
          return this.metadataManager.searchMetadata(args);
        
        case 'export_metadata':
          return this.metadataManager.exportMetadata(args.id, args);

        // Collection Management Tools
        case 'create_collection':
          return { id: this.collectionManager.createCollection(args.name, args.description, args.url) };
        
        case 'add_collection_item':
          return { id: this.collectionManager.addCollectionItem(args.collectionId, args) };
        
        case 'search_collection_items':
          return this.collectionManager.searchCollectionItems(args.collectionId, args);
        
        case 'get_collection_stats':
          return this.collectionManager.getCollectionStats(args.collectionId);

        // Media Protocol Tools
        case 'create_artist':
          return { id: this.mediaManager.createArtist(args.name, args.description) };
        
        case 'create_release':
          return { id: this.mediaManager.createRelease(args.title, args.type, args.artists, args.cover) };
        
        case 'create_track':
          return { id: this.mediaManager.createTrack(args.title, args.artists, args.releases) };
        
        case 'link_track_to_release':
          return { success: this.mediaManager.linkTrackToRelease(args.trackId, args.releaseId) };
        
        case 'get_media_hierarchy':
          return this.mediaManager.getMediaHierarchy(args.artistId);

        // Publishing Protocol Tools
        case 'create_author':
          return { id: this.publishingManager.createAuthor(args.name, args.description) };
        
        case 'create_book':
          return { id: this.publishingManager.createBook(args.title, args.authors, args.publisher, args.isbn, args.language, args.edition) };
        
        case 'create_chapter':
          return { id: this.publishingManager.createChapter(args.title, args.order, args.description) };
        
        case 'link_chapter_to_book':
          return { success: this.publishingManager.linkChapterToBook(args.chapterId, args.bookId) };
        
        case 'get_publishing_hierarchy':
          return this.publishingManager.getPublishingHierarchy(args.authorId);

        // Technical Protocol Tools
        case 'create_module':
          return { id: this.technicalManager.createModule(args.name, args.version, args.description) };
        
        case 'create_stitch':
          return { id: this.technicalManager.createStitch(args.parts, args.contentType) };
        
        case 'add_part_to_stitch':
          return { success: this.technicalManager.addPartToStitch(args.stitchId, args.partId) };
        
        case 'create_torrent':
          return { id: this.technicalManager.createTorrent(args.infoHash, args.name) };

        // Advanced Tools
        case 'get_metadata_stats':
          return {
            core: this.metadataManager.getAllMetadataIds().length,
            collections: this.collectionManager.getAllCollections().length,
            media: this.mediaManager.getMediaStats(),
            publishing: this.publishingManager.getPublishingStats(),
            technical: this.technicalManager.getTechnicalStats()
          };
        
        case 'validate_all_metadata':
          const allIds = this.metadataManager.getAllMetadataIds();
          const validationResults = allIds.map(id => {
            const metadata = this.metadataManager.getMetadata(id);
            if (!metadata) return { id, valid: false, error: 'Metadata not found' };
            
            // Try to determine protocol and validate
            const protocols = ['artist', 'release', 'track', 'book', 'chapter', 'module', 'stitch', 'torrent'];
            for (const protocol of protocols) {
              if (metadata[protocol]) {
                const validation = this.metadataManager.validateMetadata(metadata, protocol);
                return { id, protocol, valid: validation.valid, errors: validation.errors };
              }
            }
            return { id, valid: true, message: 'No specific protocol found' };
          });
          return validationResults;
        
        case 'export_all_metadata':
          const allMetadata = this.metadataManager.getAllMetadataIds().map(id => 
            this.metadataManager.getMetadata(id)
          ).filter(Boolean);
          
          if (args.format === 'json') {
            return JSON.stringify(allMetadata, null, args.pretty ? 2 : 0);
          }
          return allMetadata;

        default:
          throw new Error(`Unknown metadata tool: ${toolName}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}

/**
 * Factory function to create MetadataMCPToolsManager
 */
export function createMetadataMCPToolsManager(): MetadataMCPToolsManager {
  return new MetadataMCPToolsManager();
}

/**
 * Export MCP tools array for direct use
 */
export function getMetadataMCPTools(): ToolDefinition[] {
  const manager = createMetadataMCPToolsManager();
  return manager.getMetadataMCPTools();
}
