# OpenOrdinals Metadata System Documentation

## Overview

The OpenOrdinals Metadata System provides comprehensive metadata management for Bitcoin Ordinals, supporting multiple protocols and advanced features like namespacing, search, and export capabilities.

## Architecture

### Core Components

1. **MetadataManager** (`src/metadata-core.ts`)
   - Central metadata storage and management
   - Protocol validation and structure management
   - Search and export functionality

2. **CollectionManager** (`src/collection-manager.ts`)
   - Collection creation and management
   - Item organization and categorization
   - Search and filtering capabilities

3. **AttributesHandler** (`src/attributes-handler.ts`)
   - Attribute management for metadata
   - Value validation and type checking
   - Attribute search and filtering

4. **Protocol Managers**
   - **MediaProtocolsManager** (`src/media-protocols.ts`): Artist, Release, Track, Media
   - **PublishingProtocolsManager** (`src/publishing-protocols.ts`): Author, Book, Chapter, Publisher
   - **TechnicalProtocolsManager** (`src/technical-protocols.ts`): Module, Stitch, Torrent

## Supported Protocols

### Common Protocols
- **Common**: Basic metadata structure
- **Static**: Static content metadata
- **Bootstrap**: Dynamic ordinal initialization

### Media Protocols
- **Artist**: Artist information and profiles
- **Release**: Music/art releases and albums
- **Track**: Individual tracks and compositions
- **Media**: Media file information

### Publishing Protocols
- **Author**: Author profiles and information
- **Book**: Book metadata and structure
- **Chapter**: Chapter information and content
- **Publisher**: Publisher information

### Technical Protocols
- **Module**: Code modules and libraries
- **Stitch**: Ordinal stitching information
- **Torrent**: Torrent and distribution metadata

## MCP Tools

### Core Metadata Tools
- `create_metadata`: Create new metadata entries
- `get_metadata`: Retrieve metadata by ID
- `update_metadata`: Update existing metadata
- `delete_metadata`: Remove metadata entries
- `list_metadata`: List all metadata entries
- `search_metadata`: Search metadata by criteria
- `validate_metadata`: Validate metadata structure
- `export_metadata`: Export metadata to various formats

### Collection Management Tools
- `create_collection`: Create new collections
- `get_collection`: Retrieve collection information
- `update_collection`: Update collection details
- `delete_collection`: Remove collections
- `list_collections`: List all collections
- `add_collection_item`: Add items to collections
- `remove_collection_item`: Remove items from collections
- `search_collection_items`: Search within collections

### Media Protocol Tools
- `create_artist`: Create artist profiles
- `get_artist`: Retrieve artist information
- `create_release`: Create music/art releases
- `get_release`: Retrieve release information
- `create_track`: Create track metadata
- `get_track`: Retrieve track information
- `link_track_to_release`: Link tracks to releases
- `link_track_to_artist`: Link tracks to artists

### Publishing Protocol Tools
- `create_author`: Create author profiles
- `get_author`: Retrieve author information
- `create_book`: Create book metadata
- `get_book`: Retrieve book information
- `create_chapter`: Create chapter metadata
- `get_chapter`: Retrieve chapter information
- `link_chapter_to_book`: Link chapters to books
- `link_book_to_author`: Link books to authors

### Technical Protocol Tools
- `create_module`: Create module metadata
- `get_module`: Retrieve module information
- `create_stitch`: Create stitch metadata
- `get_stitch`: Retrieve stitch information
- `create_torrent`: Create torrent metadata
- `get_torrent`: Retrieve torrent information

### Advanced Tools
- `export_all_metadata`: Export all metadata
- `get_metadata_statistics`: Get system statistics
- `validate_all_metadata`: Validate all metadata
- `search_metadata_advanced`: Advanced search capabilities
- `bulk_metadata_operations`: Bulk operations

## Usage Examples

### Creating Artist Metadata
```javascript
// Create an artist
const artistId = await mcpClient.executeTool('create_artist', {
  name: 'Bitcoin Artist',
  description: 'Digital artist specializing in Bitcoin Ordinals',
  website: 'https://bitcoinartist.com',
  social: {
    twitter: '@bitcoinartist',
    instagram: 'bitcoinartist'
  }
});

// Create a release
const releaseId = await mcpClient.executeTool('create_release', {
  title: 'Digital Dreams',
  artist: artistId,
  releaseDate: '2024-01-01',
  genre: 'Digital Art',
  description: 'A collection of digital art pieces'
});

// Create a track
const trackId = await mcpClient.executeTool('create_track', {
  title: 'Genesis Block',
  artist: artistId,
  release: releaseId,
  duration: 180,
  description: 'The first piece in the collection'
});
```

### Collection Management
```javascript
// Create a collection
const collectionId = await mcpClient.executeTool('create_collection', {
  name: 'Bitcoin Art Collection',
  description: 'Curated collection of Bitcoin-themed art',
  category: 'Digital Art',
  tags: ['bitcoin', 'ordinals', 'digital-art']
});

// Add items to collection
await mcpClient.executeTool('add_collection_item', {
  collectionId: collectionId,
  itemId: trackId,
  itemType: 'track',
  attributes: {
    rarity: 'rare',
    theme: 'bitcoin'
  }
});
```

### Advanced Search
```javascript
// Search across all metadata
const results = await mcpClient.executeTool('search_metadata_advanced', {
  query: 'bitcoin',
  protocols: ['artist', 'release', 'track'],
  filters: {
    dateRange: {
      start: '2024-01-01',
      end: '2024-12-31'
    },
    tags: ['digital-art']
  }
});
```

## Advanced Features

### Namespacing
Metadata can be organized in namespaces for better organization:
```javascript
const metadata = await mcpClient.executeTool('create_metadata', {
  protocol: 'artist',
  namespace: 'music',
  data: {
    name: 'Artist Name',
    genre: 'Electronic'
  }
});
```

### Validation
All metadata is validated against protocol schemas:
```javascript
const validation = await mcpClient.executeTool('validate_metadata', {
  id: metadataId,
  protocol: 'artist'
});
```

### Export Capabilities
Export metadata in various formats:
```javascript
// Export to JSON
const jsonExport = await mcpClient.executeTool('export_metadata', {
  id: metadataId,
  format: 'json'
});

// Export all metadata
const fullExport = await mcpClient.executeTool('export_all_metadata', {
  format: 'json',
  includeCollections: true
});
```

## Performance Considerations

- **Caching**: Metadata is cached for fast retrieval
- **Indexing**: Search operations use indexed fields
- **Bulk Operations**: Support for bulk metadata operations
- **Concurrent Access**: Thread-safe operations for concurrent usage

## Error Handling

The system provides comprehensive error handling:
- **Validation Errors**: Detailed validation error messages
- **Not Found Errors**: Clear messages for missing metadata
- **Permission Errors**: Access control validation
- **System Errors**: Graceful handling of system failures

## Testing

Comprehensive test coverage includes:
- **Unit Tests**: Individual component testing
- **Integration Tests**: End-to-end workflow testing
- **Performance Tests**: Load and stress testing
- **Error Tests**: Error condition testing

## Future Enhancements

- **Real-time Updates**: WebSocket-based real-time metadata updates
- **Version Control**: Metadata versioning and history
- **Collaboration**: Multi-user metadata editing
- **Analytics**: Metadata usage analytics and insights
