# Open Ordinal MCP Server Documentation

This MCP server provides comprehensive tools for working with Bitcoin Ordinals using the Open Ordinals ecosystem.

## Libraries Included

1. **Open Ordinal Metadata** - Metadata management and protocols
2. **Open Ordinal API** - Core API for ordinal data access
3. **Open Ordinal Bootstrap** - Application bootstrapping and initialization
4. **Open Ordinal Stitch** - Stitching multiple inscriptions together

## Quick Start

```bash
# Install dependencies
bun install

# Start the MCP server
bun start

# Development mode with auto-reload
bun run dev
```

## Available Tools

- `get_ordinal_info` - Get information about a specific ordinal inscription
- `search_ordinals` - Search for ordinals by various criteria
- `get_metadata` - Retrieve metadata for an ordinal
- `stitch_ordinals` - Stitch multiple ordinal inscriptions together
- `bootstrap_ordinal` - Bootstrap an ordinal application

## Documentation

- [Open Ordinal Metadata](./metadata.md)
- [Open Ordinal API](./api.md)
- [Open Ordinal Bootstrap](./bootstrap.md)
- [Open Ordinal Stitch](./stitch.md)
