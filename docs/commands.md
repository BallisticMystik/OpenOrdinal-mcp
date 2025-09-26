# Open Ordinal MCP Server - Command Reference

## 🧠 CORE INTELLIGENCE TOOLS

### Sequential Thinking
```json
{
  "name": "sequential_thinking",
  "arguments": {
    "thought": "Current thinking step or analysis",
    "nextThoughtNeeded": true,
    "thoughtNumber": 1,
    "totalThoughts": 5,
    "isRevision": false,
    "revisesThought": null,
    "branchFromThought": null,
    "branchId": null,
    "needsMoreThoughts": false
  }
}
```

### Context7 Library Resolution
```json
{
  "name": "resolve_library_id",
  "arguments": {
    "libraryName": "bitcoin"
  }
}
```

### Context7 Documentation
```json
{
  "name": "get_library_docs",
  "arguments": {
    "context7CompatibleLibraryID": "/bitcoin/bitcoin",
    "topic": "transactions",
    "tokens": 5000
  }
}
```

### Web Search
```json
{
  "name": "web_search",
  "arguments": {
    "search_term": "Bitcoin ordinals latest news"
  }
}
```

## 🗂️ FILE SYSTEM TOOLS

### Read File
```json
{
  "name": "read_file",
  "arguments": {
    "target_file": "path/to/file.txt",
    "offset": 10,
    "limit": 50
  }
}
```

### Write File
```json
{
  "name": "write_file",
  "arguments": {
    "file_path": "path/to/output.txt",
    "contents": "File content here"
  }
}
```

### List Directory
```json
{
  "name": "list_directory",
  "arguments": {
    "target_directory": "path/to/directory",
    "ignore_globs": ["*.tmp", "node_modules"]
  }
}
```

### Search Files
```json
{
  "name": "search_files",
  "arguments": {
    "glob_pattern": "*.ts",
    "target_directory": "src/"
  }
}
```

### Grep Search
```json
{
  "name": "grep_search",
  "arguments": {
    "pattern": "function.*ordinal",
    "path": "src/",
    "output_mode": "content",
    "type": "ts",
    "multiline": false
  }
}
```

## ⚡ DEVELOPMENT TOOLS

### Terminal Command
```json
{
  "name": "run_terminal_command",
  "arguments": {
    "command": "bun install",
    "is_background": false
  }
}
```

### Create Todo List
```json
{
  "name": "create_todo_list",
  "arguments": {
    "merge": false,
    "todos": [
      {
        "id": "1",
        "content": "Implement ordinal metadata",
        "status": "pending"
      }
    ]
  }
}
```

### Git Status
```json
{
  "name": "get_git_status",
  "arguments": {
    "path": "."
  }
}
```

### Git Commit
```json
{
  "name": "git_commit",
  "arguments": {
    "message": "Add ordinal MCP server",
    "files": ["index.ts", "package.json"]
  }
}
```

### Process Image
```json
{
  "name": "process_image",
  "arguments": {
    "image_path": "artwork.png",
    "operation": "resize",
    "width": 512,
    "height": 512,
    "format": "png"
  }
}
```

## 🪙 BITCOIN & ORDINALS

### Get Bitcoin Price
```json
{
  "name": "get_bitcoin_price",
  "arguments": {
    "currency": "USD"
  }
}
```

### Get Ordinal Market Data
```json
{
  "name": "get_ordinal_market_data",
  "arguments": {
    "collection": "Bitcoin Frogs",
    "inscription_id": "12345i0"
  }
}
```

### Get Ordinal Info
```json
{
  "name": "get_ordinal_info",
  "arguments": {
    "inscription_id": "12345i0"
  }
}
```

### Search Ordinals
```json
{
  "name": "search_ordinals",
  "arguments": {
    "query": "Bitcoin Frogs",
    "limit": 10
  }
}
```

## 🔧 OPEN ORDINALS LIBRARIES

### Get Ordinal Metadata
```json
{
  "name": "get_ordinal_metadata",
  "arguments": {
    "inscription_id": "12345i0",
    "protocol": "collection"
  }
}
```

### Create Ordinal Metadata
```json
{
  "name": "create_ordinal_metadata",
  "arguments": {
    "protocol": "collection",
    "data": {
      "name": "My Collection",
      "description": "A collection of ordinals",
      "totalCount": 100
    },
    "namespace": "myapp"
  }
}
```

### Validate Ordinal Metadata
```json
{
  "name": "validate_ordinal_metadata",
  "arguments": {
    "metadata": {
      "collection": {
        "name": "Test Collection"
      }
    },
    "protocol": "collection"
  }
}
```

### Stitch Ordinals
```json
{
  "name": "stitch_ordinals",
  "arguments": {
    "parts": ["part1i0", "part2i0", "part3i0"],
    "contentType": "video/mp4"
  }
}
```

### Stitch by SAT
```json
{
  "name": "stitch_ordinals",
  "arguments": {
    "sat": 123456789,
    "contentType": "image/png"
  }
}
```

### Stitch by Parent
```json
{
  "name": "stitch_ordinals",
  "arguments": {
    "parent": "parenti0",
    "contentType": "audio/mpeg"
  }
}
```

### Bootstrap Ordinal
```json
{
  "name": "bootstrap_ordinal",
  "arguments": {
    "mode": 4,
    "sat": 123456789,
    "data": {
      "title": "My Ordinal App",
      "version": "1.0.0"
    },
    "resources": {
      "config": {
        "inscriptionId": "configi0"
      }
    }
  }
}
```

## 🛠️ ADVANCED ORDINAL FEATURES

### Split Large File
```json
{
  "name": "split_large_file",
  "arguments": {
    "file_path": "large_video.mp4",
    "chunk_size": 1000000,
    "output_dir": "chunks/"
  }
}
```

### Combine File Parts
```json
{
  "name": "combine_file_parts",
  "arguments": {
    "parts_dir": "chunks/",
    "output_file": "restored_video.mp4",
    "pattern": "*.part"
  }
}
```

### Generate Ordinal HTML
```json
{
  "name": "generate_ordinal_html",
  "arguments": {
    "inscription_id": "12345i0",
    "template": "gallery",
    "include_libraries": ["metadata", "api", "bootstrap"]
  }
}
```

### Optimize for Inscription
```json
{
  "name": "optimize_for_inscription",
  "arguments": {
    "file_path": "artwork.png",
    "max_size": 1000000,
    "format": "webp"
  }
}
```

### Analyze Ordinal Content
```json
{
  "name": "analyze_ordinal_content",
  "arguments": {
    "inscription_id": "12345i0",
    "analysis_type": "content"
  }
}
```

### Create Ordinal Collection
```json
{
  "name": "create_ordinal_collection",
  "arguments": {
    "name": "My Ordinal Collection",
    "description": "A collection of unique ordinals",
    "total_count": 1000,
    "attributes": {
      "Background": ["Blue", "Red", "Green"],
      "Style": ["Classic", "Modern", "Vintage"]
    }
  }
}
```

### Monitor Ordinal Activity
```json
{
  "name": "monitor_ordinal_activity",
  "arguments": {
    "inscription_id": "12345i0",
    "duration": 60,
    "events": ["transfer", "sale", "bid"]
  }
}
```

### Backup Ordinal Data
```json
{
  "name": "backup_ordinal_data",
  "arguments": {
    "inscription_ids": ["12345i0", "67890i0"],
    "backup_location": "backups/",
    "include_metadata": true
  }
}
```

### Restore Ordinal Data
```json
{
  "name": "restore_ordinal_data",
  "arguments": {
    "backup_location": "backups/ordinal_backup.zip",
    "target_directory": "restored/"
  }
}
```

## 🎮 GAME SPRITE TOOLS

### Load Ordinal Sprite
```json
{
  "name": "load_ordinal_sprite",
  "arguments": {
    "inscription_id": "12345i0",
    "unit_id": "warrior_001",
    "max_retries": 0,
    "retry_delay": 250,
    "timeout": 10000
  }
}
```

### Validate Inscription ID
```json
{
  "name": "validate_inscription_id",
  "arguments": {
    "inscription_id": "12345i0"
  }
}
```

### Create Ordinal Iframe
```json
{
  "name": "create_ordinal_iframe",
  "arguments": {
    "inscription_id": "12345i0"
  }
}
```

### Load OOAPI Bridge
```json
{
  "name": "load_ooapi_bridge",
  "arguments": {
    "bridge_script_id": "3bbeb3898b9c0223d03e6f4fc0227c4308d7eda20a81fb899f2e5d4caf44d358i0"
  }
}
```

### Get Ordinal Assets
```json
{
  "name": "get_ordinal_assets",
  "arguments": {
    "inscription_id": "12345i0",
    "asset_type": "SPRITE"
  }
}
```

### Export Ordinal Asset
```json
{
  "name": "export_ordinal_asset",
  "arguments": {
    "inscription_id": "12345i0",
    "asset_id": "sprite_001"
  }
}
```

### Create Fallback Sprite
```json
{
  "name": "create_fallback_sprite",
  "arguments": {
    "inscription_id": "12345i0",
    "width": 32,
    "height": 32
  }
}
```

### Cleanup Ordinal Iframes
```json
{
  "name": "cleanup_ordinal_iframes",
  "arguments": {
    "inscription_id": "12345i0"
  }
}
```

## 🎯 QUICK REFERENCE

### Most Common Commands

**Get started with ordinals:**
```json
{"name": "get_ordinal_info", "arguments": {"inscription_id": "12345i0"}}
```

**Search for ordinals:**
```json
{"name": "search_ordinals", "arguments": {"query": "Bitcoin Frogs", "limit": 10}}
```

**Create metadata:**
```json
{"name": "create_ordinal_metadata", "arguments": {"protocol": "collection", "data": {"name": "My Collection"}}}
```

**Stitch ordinals:**
```json
{"name": "stitch_ordinals", "arguments": {"parts": ["part1i0", "part2i0"], "contentType": "video/mp4"}}
```

**Bootstrap app:**
```json
{"name": "bootstrap_ordinal", "arguments": {"mode": 4, "sat": 123456789}}
```

**File operations:**
```json
{"name": "read_file", "arguments": {"target_file": "config.json"}}
{"name": "write_file", "arguments": {"file_path": "output.txt", "contents": "Hello World"}}
```

**Development:**
```json
{"name": "run_terminal_command", "arguments": {"command": "bun install"}}
{"name": "git_commit", "arguments": {"message": "Add new feature"}}
```

## 🔥 BEAST MODE COMBINATIONS

### Complete Ordinal Workflow
1. **Search** for ordinals: `search_ordinals`
2. **Get info** about specific ordinal: `get_ordinal_info`
3. **Create metadata** for collection: `create_ordinal_metadata`
4. **Stitch** multiple ordinals: `stitch_ordinals`
5. **Generate HTML** for display: `generate_ordinal_html`
6. **Bootstrap** the application: `bootstrap_ordinal`

### Development Workflow
1. **Read** project files: `read_file`
2. **Search** for code patterns: `grep_search`
3. **Create** todo list: `create_todo_list`
4. **Run** commands: `run_terminal_command`
5. **Commit** changes: `git_commit`

### Analysis Workflow
1. **Get Bitcoin price**: `get_bitcoin_price`
2. **Get market data**: `get_ordinal_market_data`
3. **Analyze content**: `analyze_ordinal_content`
4. **Monitor activity**: `monitor_ordinal_activity`

## 📚 TOOL CATEGORIES

- **🧠 Intelligence**: `sequential_thinking`, `resolve_library_id`, `get_library_docs`, `web_search`
- **🗂️ Files**: `read_file`, `write_file`, `list_directory`, `search_files`, `grep_search`
- **⚡ Development**: `run_terminal_command`, `create_todo_list`, `get_git_status`, `git_commit`, `process_image`
- **🪙 Bitcoin**: `get_bitcoin_price`, `get_ordinal_market_data`, `get_ordinal_info`, `search_ordinals`
- **🔧 Open Ordinals**: `get_ordinal_metadata`, `create_ordinal_metadata`, `validate_ordinal_metadata`, `stitch_ordinals`, `bootstrap_ordinal`
- **🛠️ Advanced**: `split_large_file`, `combine_file_parts`, `generate_ordinal_html`, `optimize_for_inscription`, `analyze_ordinal_content`, `create_ordinal_collection`, `monitor_ordinal_activity`, `backup_ordinal_data`, `restore_ordinal_data`

**Total Tools: 30+ BEAST MODE TOOLS! 🔥**
