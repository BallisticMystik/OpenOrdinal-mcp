# 🚀 Open Ordinal MCP Server - Quick Reference

## 🧠 CORE TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `sequential_thinking` | Step-by-step analysis | `thought`, `nextThoughtNeeded`, `thoughtNumber` |
| `resolve_library_id` | Get library ID | `libraryName` |
| `get_library_docs` | Fetch documentation | `context7CompatibleLibraryID`, `topic` |
| `web_search` | Real-time search | `search_term` |

## 🗂️ FILE TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `read_file` | Read files | `target_file`, `offset`, `limit` |
| `write_file` | Write files | `file_path`, `contents` |
| `list_directory` | List directories | `target_directory`, `ignore_globs` |
| `search_files` | Find files | `glob_pattern`, `target_directory` |
| `grep_search` | Search text | `pattern`, `path`, `output_mode` |

## ⚡ DEV TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `run_terminal_command` | Execute commands | `command`, `is_background` |
| `create_todo_list` | Manage tasks | `merge`, `todos` |
| `get_git_status` | Git status | `path` |
| `git_commit` | Git commit | `message`, `files` |
| `process_image` | Process images | `image_path`, `operation` |

## 🪙 BITCOIN TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `get_bitcoin_price` | Bitcoin price | `currency` |
| `get_ordinal_market_data` | Market data | `collection`, `inscription_id` |
| `get_ordinal_info` | Ordinal info | `inscription_id` |
| `search_ordinals` | Search ordinals | `query`, `limit` |

## 🔧 OPEN ORDINALS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `get_ordinal_metadata` | Get metadata | `inscription_id`, `protocol` |
| `create_ordinal_metadata` | Create metadata | `protocol`, `data` |
| `validate_ordinal_metadata` | Validate metadata | `metadata`, `protocol` |
| `stitch_ordinals` | Stitch ordinals | `parts`, `sat`, `parent`, `contentType` |
| `bootstrap_ordinal` | Bootstrap app | `mode`, `sat`, `data` |

## 🛠️ ADVANCED TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `split_large_file` | Split files | `file_path`, `chunk_size` |
| `combine_file_parts` | Combine parts | `parts_dir`, `output_file` |
| `generate_ordinal_html` | Generate HTML | `inscription_id`, `template` |
| `optimize_for_inscription` | Optimize files | `file_path`, `max_size` |
| `analyze_ordinal_content` | Analyze content | `inscription_id`, `analysis_type` |
| `create_ordinal_collection` | Create collection | `name`, `description`, `attributes` |
| `monitor_ordinal_activity` | Monitor activity | `inscription_id`, `duration` |
| `backup_ordinal_data` | Backup data | `inscription_ids`, `backup_location` |
| `restore_ordinal_data` | Restore data | `backup_location`, `target_directory` |

## 🎮 GAME SPRITE TOOLS
| Tool | Purpose | Key Arguments |
|------|---------|---------------|
| `load_ordinal_sprite` | Load sprite from ordinal | `inscription_id`, `unit_id`, `timeout` |
| `validate_inscription_id` | Validate ID format | `inscription_id` |
| `create_ordinal_iframe` | Create hidden iframe | `inscription_id` |
| `load_ooapi_bridge` | Load OOAPI bridge | `bridge_script_id` |
| `get_ordinal_assets` | Get ordinal assets | `inscription_id`, `asset_type` |
| `export_ordinal_asset` | Export asset data | `inscription_id`, `asset_id` |
| `create_fallback_sprite` | Create fallback sprite | `inscription_id`, `width`, `height` |
| `cleanup_ordinal_iframes` | Clean up iframes | `inscription_id` |

## 🎯 COMMON WORKFLOWS

### 🔍 Research Ordinals
```json
{"name": "search_ordinals", "arguments": {"query": "Bitcoin Frogs"}}
{"name": "get_ordinal_info", "arguments": {"inscription_id": "12345i0"}}
{"name": "get_ordinal_market_data", "arguments": {"collection": "Bitcoin Frogs"}}
```

### 📝 Create Collection
```json
{"name": "create_ordinal_metadata", "arguments": {"protocol": "collection", "data": {"name": "My Collection"}}}
{"name": "create_ordinal_collection", "arguments": {"name": "My Collection", "total_count": 1000}}
```

### 🎬 Stitch Media
```json
{"name": "split_large_file", "arguments": {"file_path": "video.mp4", "chunk_size": 1000000}}
{"name": "stitch_ordinals", "arguments": {"parts": ["part1i0", "part2i0"], "contentType": "video/mp4"}}
```

### 🚀 Bootstrap App
```json
{"name": "bootstrap_ordinal", "arguments": {"mode": 4, "sat": 123456789, "data": {"title": "My App"}}}
{"name": "generate_ordinal_html", "arguments": {"inscription_id": "12345i0", "template": "gallery"}}
```

### 💻 Development
```json
{"name": "read_file", "arguments": {"target_file": "package.json"}}
{"name": "run_terminal_command", "arguments": {"command": "bun install"}}
{"name": "git_commit", "arguments": {"message": "Add new feature"}}
```

### 🎮 Game Sprites
```json
{"name": "validate_inscription_id", "arguments": {"inscription_id": "12345i0"}}
{"name": "load_ordinal_sprite", "arguments": {"inscription_id": "12345i0", "unit_id": "warrior_001"}}
{"name": "get_ordinal_assets", "arguments": {"inscription_id": "12345i0", "asset_type": "SPRITE"}}
{"name": "export_ordinal_asset", "arguments": {"inscription_id": "12345i0", "asset_id": "sprite_001"}}
```

## 🔥 BEAST MODE TIPS

1. **Use Sequential Thinking** for complex ordinal problems
2. **Context7** for getting the latest library docs
3. **Web Search** for real-time Bitcoin/Ordinals data
4. **File Tools** for managing ordinal content
5. **Stitching** for combining multiple inscriptions
6. **Bootstrap** for initializing ordinal apps
7. **Analysis** for understanding ordinal content
8. **Monitoring** for tracking ordinal activity
9. **Backup/Restore** for protecting your data

## 📊 TOOL STATS
- **Total Tools**: 38+      
- **Categories**: 7
- **Intelligence Tools**: 4
- **File Tools**: 5
- **Dev Tools**: 5
- **Bitcoin Tools**: 4
- **Open Ordinals**: 5
- **Advanced Tools**: 9
- **Game Sprite Tools**: 8

**🚀 READY TO DOMINATE ORDINAL DEVELOPMENT! 🔥**
