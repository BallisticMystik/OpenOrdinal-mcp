# OpenOrdinals Metadata Quick Reference

## Quick Start

### 1. Basic Metadata Creation
```javascript
// Create basic metadata
const metadataId = await mcpClient.executeTool('create_metadata', {
  protocol: 'common',
  data: {
    name: 'My Ordinal',
    description: 'A Bitcoin Ordinal',
    tags: ['bitcoin', 'ordinal']
  }
});
```

### 2. Artist and Release Workflow
```javascript
// Create artist
const artistId = await mcpClient.executeTool('create_artist', {
  name: 'Artist Name',
  description: 'Artist description'
});

// Create release
const releaseId = await mcpClient.executeTool('create_release', {
  title: 'Release Title',
  artist: artistId,
  releaseDate: '2024-01-01'
});

// Create track
const trackId = await mcpClient.executeTool('create_track', {
  title: 'Track Title',
  artist: artistId,
  release: releaseId
});
```

### 3. Collection Management
```javascript
// Create collection
const collectionId = await mcpClient.executeTool('create_collection', {
  name: 'My Collection',
  description: 'Collection description'
});

// Add item to collection
await mcpClient.executeTool('add_collection_item', {
  collectionId: collectionId,
  itemId: trackId,
  itemType: 'track'
});
```

## Common Operations

### Search Metadata
```javascript
const results = await mcpClient.executeTool('search_metadata', {
  query: 'bitcoin',
  protocol: 'artist'
});
```

### Validate Metadata
```javascript
const validation = await mcpClient.executeTool('validate_metadata', {
  id: metadataId,
  protocol: 'artist'
});
```

### Export Metadata
```javascript
const export = await mcpClient.executeTool('export_metadata', {
  id: metadataId,
  format: 'json'
});
```

## Protocol Reference

### Media Protocols
- `create_artist` / `get_artist` / `update_artist` / `delete_artist`
- `create_release` / `get_release` / `update_release` / `delete_release`
- `create_track` / `get_track` / `update_track` / `delete_track`
- `link_track_to_release` / `link_track_to_artist`

### Publishing Protocols
- `create_author` / `get_author` / `update_author` / `delete_author`
- `create_book` / `get_book` / `update_book` / `delete_book`
- `create_chapter` / `get_chapter` / `update_chapter` / `delete_chapter`
- `link_chapter_to_book` / `link_book_to_author`

### Technical Protocols
- `create_module` / `get_module` / `update_module` / `delete_module`
- `create_stitch` / `get_stitch` / `update_stitch` / `delete_stitch`
- `create_torrent` / `get_torrent` / `update_torrent` / `delete_torrent`

## Error Handling

### Common Error Responses
```javascript
// Validation error
{
  success: false,
  error: "Validation failed: Required field 'name' is missing"
}

// Not found error
{
  success: false,
  error: "Metadata not found"
}

// Success response
{
  success: true,
  id: "metadata-id",
  data: { /* metadata */ }
}
```

## Best Practices

1. **Always validate metadata** before creating
2. **Use collections** for organizing related items
3. **Link related metadata** using the linking functions
4. **Export regularly** to backup metadata
5. **Use search** instead of listing all metadata for large datasets

## Performance Tips

1. **Use specific protocols** in search queries
2. **Cache frequently accessed metadata**
3. **Use bulk operations** for multiple items
4. **Index important fields** for faster searches
