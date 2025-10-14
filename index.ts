import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { createServer } from 'http';
import { URL } from 'url';
import { readFileSync, existsSync } from 'fs';
import { join, extname } from 'path';
import app from "./app.ts";

// Import OpenOrdinals API managers
import { ooAPI } from './src/openordinals-api/core.ts';
import {
  getOrdinalInfo,
  searchOrdinals,
  getOrdinalMetadata,
  stitchOrdinals,
  bootstrapOrdinal
} from "./src/core-ordinal-functions.ts";
import {
  resolveLibraryId,
  getLibraryDocs
} from "./src/context7-functions.ts";
import {
  openOrdinalsAPI
} from "./src/openordinals-api/index.ts";
import { asepriteMCPTools, createAsepriteMCPHandlers } from "./src/aseprite-mcp-tools.ts";
import { stitchMCPTools, createStitchMCPHandlers } from "./src/stitch-mcp-tools.ts";
import { getMetadataMCPTools, createMetadataMCPToolsManager } from "./src/metadata-mcp-tools.ts";
import { bitcoinPriceMCPTools, createBitcoinPriceMCPToolsManager } from "./src/bitcoin-price-mcp-tools.ts";

// Create MCP server
const server = new Server(
  {
    name: "open-ordinal-mcp",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_ordinal_info",
        description: "Get information about a specific ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "The inscription ID to look up",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "search_ordinals",
        description: "Search for ordinals by various criteria",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query for ordinals",
            },
            limit: {
              type: "number",
              description: "Maximum number of results to return",
              default: 10,
            },
          },
          required: ["query"],
        },
      },
      {
        name: "sequential_thinking",
        description: "Use sequential thinking to analyze complex problems step by step",
        inputSchema: {
          type: "object",
          properties: {
            thought: {
              type: "string",
              description: "Current thinking step or analysis",
            },
            nextThoughtNeeded: {
              type: "boolean",
              description: "Whether another thought step is needed",
            },
            thoughtNumber: {
              type: "number",
              description: "Current thought number in sequence",
            },
            totalThoughts: {
              type: "number",
              description: "Estimated total thoughts needed",
            },
            isRevision: {
              type: "boolean",
              description: "Whether this thought revises previous thinking",
            },
            revisesThought: {
              type: "number",
              description: "Which thought number is being reconsidered",
            },
            branchFromThought: {
              type: "number",
              description: "Branching point thought number",
            },
            branchId: {
              type: "string",
              description: "Branch identifier for parallel thinking paths",
            },
            needsMoreThoughts: {
              type: "boolean",
              description: "If more thoughts are needed beyond initial estimate",
            },
          },
          required: ["thought", "nextThoughtNeeded", "thoughtNumber", "totalThoughts"],
        },
      },
      {
        name: "resolve_library_id",
        description: "Resolve a library name to get Context7-compatible library ID",
        inputSchema: {
          type: "object",
          properties: {
            libraryName: {
              type: "string",
              description: "Library name to search for and retrieve ID",
            },
          },
          required: ["libraryName"],
        },
      },
      {
        name: "get_library_docs",
        description: "Fetch up-to-date documentation for a library using Context7",
        inputSchema: {
          type: "object",
          properties: {
            context7CompatibleLibraryID: {
              type: "string",
              description: "Context7-compatible library ID (e.g., '/org/project')",
            },
            topic: {
              type: "string",
              description: "Topic to focus documentation on (e.g., 'hooks', 'routing')",
            },
            tokens: {
              type: "number",
              description: "Maximum number of tokens of documentation to retrieve (default: 5000)",
            },
          },
          required: ["context7CompatibleLibraryID"],
        },
      },
      {
        name: "get_ordinal_metadata",
        description: "Get metadata for an ordinal inscription using Open Ordinal Metadata protocols",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "The inscription ID to get metadata for",
            },
            protocol: {
              type: "string",
              description: "Specific metadata protocol to retrieve (collection, artist, release, etc.)",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "stitch_ordinals",
        description: "Stitch multiple ordinal inscriptions together using Open Ordinal Stitch",
        inputSchema: {
          type: "object",
          properties: {
            parts: {
              type: "array",
              items: { type: "string" },
              description: "Array of inscription IDs to stitch together",
            },
            sat: {
              type: "number",
              description: "SAT number containing parts to stitch",
            },
            parent: {
              type: "string",
              description: "Parent inscription ID with children to stitch",
            },
            contentType: {
              type: "string",
              description: "MIME type of the stitched result (e.g., 'video/mp4', 'audio/mpeg')",
            },
          },
        },
      },
      {
        name: "bootstrap_ordinal",
        description: "Bootstrap an ordinal application using Open Ordinal Bootstrap",
        inputSchema: {
          type: "object",
          properties: {
            mode: {
              type: "number",
              description: "Bootstrap mode (0: metadata, 4: SAT)",
            },
            sat: {
              type: "number",
              description: "SAT number to bootstrap from",
            },
            data: {
              type: "object",
              description: "Data to pass to the bootstrap function",
            },
            resources: {
              type: "object",
              description: "Additional resources to load during bootstrap",
            },
          },
        },
      },
      {
        name: "web_search",
        description: "Search the web for real-time information about Bitcoin, Ordinals, and related topics",
        inputSchema: {
          type: "object",
          properties: {
            search_term: {
              type: "string",
              description: "Search term to look up on the web",
            },
          },
          required: ["search_term"],
        },
      },
      {
        name: "read_file",
        description: "Read a file from the local filesystem",
        inputSchema: {
          type: "object",
          properties: {
            target_file: {
              type: "string",
              description: "Path to the file to read",
            },
            offset: {
              type: "number",
              description: "Line number to start reading from",
            },
            limit: {
              type: "number",
              description: "Number of lines to read",
            },
          },
          required: ["target_file"],
        },
      },
      {
        name: "write_file",
        description: "Write content to a file",
        inputSchema: {
          type: "object",
          properties: {
            file_path: {
              type: "string",
              description: "Path to the file to write",
            },
            contents: {
              type: "string",
              description: "Content to write to the file",
            },
          },
          required: ["file_path", "contents"],
        },
      },
      {
        name: "list_directory",
        description: "List files and directories in a given path",
        inputSchema: {
          type: "object",
          properties: {
            target_directory: {
              type: "string",
              description: "Path to directory to list contents of",
            },
            ignore_globs: {
              type: "array",
              items: { type: "string" },
              description: "Array of glob patterns to ignore",
            },
          },
          required: ["target_directory"],
        },
      },
      {
        name: "search_files",
        description: "Search for files matching a glob pattern",
        inputSchema: {
          type: "object",
          properties: {
            glob_pattern: {
              type: "string",
              description: "Glob pattern to match files against",
            },
            target_directory: {
              type: "string",
              description: "Path to directory to search in",
            },
          },
          required: ["glob_pattern"],
        },
      },
      {
        name: "grep_search",
        description: "Search for text patterns in files using ripgrep",
        inputSchema: {
          type: "object",
          properties: {
            pattern: {
              type: "string",
              description: "Regular expression pattern to search for",
            },
            path: {
              type: "string",
              description: "File or directory to search in",
            },
            output_mode: {
              type: "string",
              enum: ["content", "files_with_matches", "count"],
              description: "Output mode for search results",
            },
            type: {
              type: "string",
              description: "File type to search (js, ts, py, etc.)",
            },
            multiline: {
              type: "boolean",
              description: "Enable multiline mode for cross-line patterns",
            },
          },
          required: ["pattern"],
        },
      },
      {
        name: "run_terminal_command",
        description: "Execute a terminal command",
        inputSchema: {
          type: "object",
          properties: {
            command: {
              type: "string",
              description: "Terminal command to execute",
            },
            is_background: {
              type: "boolean",
              description: "Whether to run the command in the background",
            },
          },
          required: ["command"],
        },
      },
      {
        name: "create_todo_list",
        description: "Create and manage a structured task list",
        inputSchema: {
          type: "object",
          properties: {
            merge: {
              type: "boolean",
              description: "Whether to merge with existing todos",
            },
            todos: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  content: { type: "string" },
                  status: { 
                    type: "string", 
                    enum: ["pending", "in_progress", "completed", "cancelled"] 
                  },
                },
                required: ["id", "content", "status"],
              },
            },
          },
          required: ["merge", "todos"],
        },
      },
      {
        name: "get_git_status",
        description: "Get Git repository status and information",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "Path to Git repository",
            },
          },
        },
      },
      {
        name: "git_commit",
        description: "Create a Git commit",
        inputSchema: {
          type: "object",
          properties: {
            message: {
              type: "string",
              description: "Commit message",
            },
            files: {
              type: "array",
              items: { type: "string" },
              description: "Files to commit (empty for all changes)",
            },
          },
          required: ["message"],
        },
      },
      {
        name: "process_image",
        description: "Process and analyze images (useful for ordinal art)",
        inputSchema: {
          type: "object",
          properties: {
            image_path: {
              type: "string",
              description: "Path to the image file",
            },
            operation: {
              type: "string",
              enum: ["analyze", "resize", "convert", "extract_metadata"],
              description: "Image processing operation",
            },
            width: {
              type: "number",
              description: "Target width for resize operation",
            },
            height: {
              type: "number",
              description: "Target height for resize operation",
            },
            format: {
              type: "string",
              description: "Target format for conversion",
            },
          },
          required: ["image_path", "operation"],
        },
      },
      {
        name: "get_bitcoin_price",
        description: "Get current Bitcoin price and market data",
        inputSchema: {
          type: "object",
          properties: {
            currency: {
              type: "string",
              description: "Currency to get price in (USD, EUR, etc.)",
            },
          },
        },
      },
      {
        name: "get_ordinal_market_data",
        description: "Get market data for specific ordinal collections",
        inputSchema: {
          type: "object",
          properties: {
            collection: {
              type: "string",
              description: "Collection name or identifier",
            },
            inscription_id: {
              type: "string",
              description: "Specific inscription ID to get data for",
            },
          },
        },
      },
      {
        name: "create_ordinal_metadata",
        description: "Create structured metadata for an ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            protocol: {
              type: "string",
              enum: ["collection", "artist", "release", "book", "media"],
              description: "Metadata protocol to use",
            },
            data: {
              type: "object",
              description: "Metadata content",
            },
            namespace: {
              type: "string",
              description: "Namespace for the metadata",
            },
          },
          required: ["protocol", "data"],
        },
      },
      {
        name: "validate_ordinal_metadata",
        description: "Validate ordinal metadata against Open Ordinal Metadata protocols",
        inputSchema: {
          type: "object",
          properties: {
            metadata: {
              type: "object",
              description: "Metadata object to validate",
            },
            protocol: {
              type: "string",
              description: "Specific protocol to validate against",
            },
          },
          required: ["metadata"],
        },
      },
      {
        name: "split_large_file",
        description: "Split a large file into smaller parts for ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            file_path: {
              type: "string",
              description: "Path to the file to split",
            },
            chunk_size: {
              type: "number",
              description: "Size of each chunk in bytes",
            },
            output_dir: {
              type: "string",
              description: "Directory to save chunks",
            },
          },
          required: ["file_path"],
        },
      },
      {
        name: "combine_file_parts",
        description: "Combine file parts back into the original file",
        inputSchema: {
          type: "object",
          properties: {
            parts_dir: {
              type: "string",
              description: "Directory containing file parts",
            },
            output_file: {
              type: "string",
              description: "Path for the combined file",
            },
            pattern: {
              type: "string",
              description: "Pattern to match part files",
            },
          },
          required: ["parts_dir", "output_file"],
        },
      },
      {
        name: "generate_ordinal_html",
        description: "Generate HTML for ordinal display with Open Ordinal libraries",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to display",
            },
            template: {
              type: "string",
              enum: ["basic", "gallery", "music", "book", "video"],
              description: "HTML template to use",
            },
            include_libraries: {
              type: "array",
              items: { type: "string" },
              description: "Open Ordinal libraries to include",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "optimize_for_inscription",
        description: "Optimize files for Bitcoin ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            file_path: {
              type: "string",
              description: "Path to the file to optimize",
            },
            max_size: {
              type: "number",
              description: "Maximum file size in bytes",
            },
            format: {
              type: "string",
              description: "Target format for optimization",
            },
          },
          required: ["file_path"],
        },
      },
      {
        name: "analyze_ordinal_content",
        description: "Analyze ordinal content and provide insights",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to analyze",
            },
            analysis_type: {
              type: "string",
              enum: ["content", "metadata", "market", "technical"],
              description: "Type of analysis to perform",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "create_ordinal_collection",
        description: "Create a new ordinal collection with metadata",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Collection name",
            },
            description: {
              type: "string",
              description: "Collection description",
            },
            total_count: {
              type: "number",
              description: "Total number of items in collection",
            },
            attributes: {
              type: "object",
              description: "Collection attributes and traits",
            },
          },
          required: ["name"],
        },
      },
      {
        name: "monitor_ordinal_activity",
        description: "Monitor ordinal activity and transactions",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to monitor",
            },
            duration: {
              type: "number",
              description: "Monitoring duration in minutes",
            },
            events: {
              type: "array",
              items: { type: "string" },
              description: "Types of events to monitor",
            },
          },
        },
      },
      {
        name: "backup_ordinal_data",
        description: "Backup ordinal data and metadata",
        inputSchema: {
          type: "object",
          properties: {
            inscription_ids: {
              type: "array",
              items: { type: "string" },
              description: "Inscription IDs to backup",
            },
            backup_location: {
              type: "string",
              description: "Location to save backup",
            },
            include_metadata: {
              type: "boolean",
              description: "Include metadata in backup",
            },
          },
          required: ["inscription_ids"],
        },
      },
      {
        name: "restore_ordinal_data",
        description: "Restore ordinal data from backup",
        inputSchema: {
          type: "object",
          properties: {
            backup_location: {
              type: "string",
              description: "Location of backup to restore",
            },
            target_directory: {
              type: "string",
              description: "Directory to restore to",
            },
          },
          required: ["backup_location"],
        },
      },
      {
        name: "validate_inscription_id",
        description: "Validate inscription ID format",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to validate",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "create_ordinal_iframe",
        description: "Create hidden iframe for ordinal content loading",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to create iframe for",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "load_ooapi_bridge",
        description: "Load Open Ordinal API bridge for sprite operations",
        inputSchema: {
          type: "object",
          properties: {
            bridge_script_id: {
              type: "string",
              description: "Bridge script inscription ID (optional)",
            },
          },
        },
      },
      {
        name: "get_ordinal_assets",
        description: "Get assets from an ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to get assets from",
            },
            asset_type: {
              type: "string",
              description: "Type of asset to filter for (SPRITE, etc.)",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "export_ordinal_asset",
        description: "Export asset data from ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID containing the asset",
            },
            asset_id: {
              type: "string",
              description: "Asset ID to export",
            },
          },
          required: ["inscription_id", "asset_id"],
        },
      },
      {
        name: "create_fallback_sprite",
        description: "Create fallback sprite when ordinal loading fails",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID for fallback sprite",
            },
            width: {
              type: "number",
              description: "Sprite width (default: 32)",
            },
            height: {
              type: "number",
              description: "Sprite height (default: 32)",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "cleanup_ordinal_iframes",
        description: "Clean up cached ordinal iframes",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Specific inscription ID to clean up (optional - cleans all if not provided)",
            },
          },
        },
      },
      // OpenOrdinals API Asset Management Tools
      {
        name: "add_asset",
        description: "Add an asset to the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["image", "audio", "video", "model", "animation", "text"],
              description: "Asset type",
            },
            name: {
              type: "string",
              description: "Asset name",
            },
            id: {
              type: "string",
              description: "Asset ID",
            },
            data: {
              type: "string",
              description: "Asset data (DataURL, BLOB, or inscription ID)",
            },
            width: {
              type: "number",
              description: "Asset width (optional)",
            },
            height: {
              type: "number",
              description: "Asset height (optional)",
            },
            duration: {
              type: "number",
              description: "Asset duration for audio/video (optional)",
            },
            format: {
              type: "string",
              description: "Asset format (optional)",
            },
            metadata: {
              type: "object",
              description: "Asset metadata (optional)",
            },
          },
          required: ["type", "name", "id", "data"],
        },
      },
      {
        name: "remove_asset",
        description: "Remove an asset from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            asset_id: {
              type: "string",
              description: "Asset ID to remove",
            },
          },
          required: ["asset_id"],
        },
      },
      {
        name: "get_asset",
        description: "Get a specific asset by ID",
        inputSchema: {
          type: "object",
          properties: {
            asset_id: {
              type: "string",
              description: "Asset ID to retrieve",
            },
          },
          required: ["asset_id"],
        },
      },
      {
        name: "get_all_assets",
        description: "Get all assets from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "clear_assets",
        description: "Clear all assets from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      // OpenOrdinals API Trait Management Tools
      {
        name: "add_trait",
        description: "Add a trait to the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Trait name",
            },
            value: {
              type: "string",
              description: "Trait value",
            },
            rarity: {
              type: "string",
              description: "Trait rarity (optional)",
            },
            category: {
              type: "string",
              description: "Trait category (optional)",
            },
            metadata: {
              type: "object",
              description: "Trait metadata (optional)",
            },
          },
          required: ["name", "value"],
        },
      },
      {
        name: "remove_trait",
        description: "Remove a trait from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            trait_name: {
              type: "string",
              description: "Trait name to remove",
            },
          },
          required: ["trait_name"],
        },
      },
      {
        name: "get_trait",
        description: "Get a specific trait by name",
        inputSchema: {
          type: "object",
          properties: {
            trait_name: {
              type: "string",
              description: "Trait name to retrieve",
            },
          },
          required: ["trait_name"],
        },
      },
      {
        name: "get_all_traits",
        description: "Get all traits from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "clear_traits",
        description: "Clear all traits from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      // OpenOrdinals API Composition Management Tools
      {
        name: "add_composition",
        description: "Add a composition to the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["image", "audio", "video", "model", "animation", "text"],
              description: "Composition type",
            },
            name: {
              type: "string",
              description: "Composition name",
            },
            id: {
              type: "string",
              description: "Composition ID",
            },
            metadata: {
              type: "object",
              description: "Composition metadata (optional)",
            },
            assets: {
              type: "array",
              items: { type: "string" },
              description: "Asset IDs used in composition (optional)",
            },
            traits: {
              type: "array",
              items: { type: "string" },
              description: "Trait names used in composition (optional)",
            },
          },
          required: ["type", "name", "id"],
        },
      },
      {
        name: "remove_composition",
        description: "Remove a composition from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            composition_id: {
              type: "string",
              description: "Composition ID to remove",
            },
          },
          required: ["composition_id"],
        },
      },
      {
        name: "get_composition",
        description: "Get a specific composition by ID",
        inputSchema: {
          type: "object",
          properties: {
            composition_id: {
              type: "string",
              description: "Composition ID to retrieve",
            },
          },
          required: ["composition_id"],
        },
      },
      {
        name: "get_all_compositions",
        description: "Get all compositions from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "export_composition",
        description: "Export a composition",
        inputSchema: {
          type: "object",
          properties: {
            composition_id: {
              type: "string",
              description: "Composition ID to export",
            },
          },
          required: ["composition_id"],
        },
      },
      {
        name: "clear_compositions",
        description: "Clear all compositions from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      // OpenOrdinals API Variant Management Tools
      {
        name: "add_variant",
        description: "Add a variant to the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["image", "audio", "video", "model", "animation", "text"],
              description: "Variant type",
            },
            name: {
              type: "string",
              description: "Variant name",
            },
            id: {
              type: "string",
              description: "Variant ID",
            },
            can_export: {
              type: "boolean",
              description: "Whether variant can be exported (optional)",
            },
            metadata: {
              type: "object",
              description: "Variant metadata (optional)",
            },
            assets: {
              type: "array",
              items: { type: "string" },
              description: "Asset IDs used in variant (optional)",
            },
            traits: {
              type: "array",
              items: { type: "string" },
              description: "Trait names used in variant (optional)",
            },
          },
          required: ["type", "name", "id"],
        },
      },
      {
        name: "remove_variant",
        description: "Remove a variant from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            variant_id: {
              type: "string",
              description: "Variant ID to remove",
            },
          },
          required: ["variant_id"],
        },
      },
      {
        name: "get_variant",
        description: "Get a specific variant by ID",
        inputSchema: {
          type: "object",
          properties: {
            variant_id: {
              type: "string",
              description: "Variant ID to retrieve",
            },
          },
          required: ["variant_id"],
        },
      },
      {
        name: "get_all_variants",
        description: "Get all variants from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "set_displayed_variant",
        description: "Set the currently displayed variant",
        inputSchema: {
          type: "object",
          properties: {
            variant_id: {
              type: "string",
              description: "Variant ID to display",
            },
          },
          required: ["variant_id"],
        },
      },
      {
        name: "get_displayed_variant",
        description: "Get the currently displayed variant",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "export_variant",
        description: "Export a variant",
        inputSchema: {
          type: "object",
          properties: {
            variant_id: {
              type: "string",
              description: "Variant ID to export",
            },
          },
          required: ["variant_id"],
        },
      },
      {
        name: "clear_variants",
        description: "Clear all variants from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      // OpenOrdinals API Collection Management Tools
      {
        name: "add_collection",
        description: "Add a collection to the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Collection ID",
            },
            name: {
              type: "string",
              description: "Collection name",
            },
            description: {
              type: "string",
              description: "Collection description (optional)",
            },
            total_count: {
              type: "number",
              description: "Total number of items in collection (optional)",
            },
            attributes: {
              type: "object",
              description: "Collection attributes (optional)",
            },
            traits: {
              type: "object",
              description: "Collection traits (optional)",
            },
            metadata: {
              type: "object",
              description: "Collection metadata (optional)",
            },
            inscription_id: {
              type: "string",
              description: "Collection inscription ID (optional)",
            },
            protocol: {
              type: "string",
              description: "Collection protocol (optional)",
            },
          },
          required: ["id", "name"],
        },
      },
      {
        name: "remove_collection",
        description: "Remove a collection from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            collection_id: {
              type: "string",
              description: "Collection ID to remove",
            },
          },
          required: ["collection_id"],
        },
      },
      {
        name: "get_collection",
        description: "Get a specific collection by ID",
        inputSchema: {
          type: "object",
          properties: {
            collection_id: {
              type: "string",
              description: "Collection ID to retrieve",
            },
          },
          required: ["collection_id"],
        },
      },
      {
        name: "get_all_collections",
        description: "Get all collections from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "clear_collections",
        description: "Clear all collections from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      // OpenOrdinals API Core Functions
      {
        name: "set_ordinal_id",
        description: "Set the ordinal ID in the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Ordinal ID to set",
            },
          },
          required: ["id"],
        },
      },
      {
        name: "get_ordinal_id",
        description: "Get the current ordinal ID from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "set_ordinal_type",
        description: "Set the ordinal type in the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              description: "Ordinal type to set",
            },
          },
          required: ["type"],
        },
      },
      {
        name: "get_ordinal_type",
        description: "Get the current ordinal type from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "set_ordinal_metadata",
        description: "Set metadata in the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            metadata: {
              type: "object",
              description: "Metadata to set",
            },
          },
          required: ["metadata"],
        },
      },
      {
        name: "get_ordinal_metadata",
        description: "Get metadata from the OpenOrdinals API",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "ID to get metadata for (optional)",
            },
          },
        },
      },
      {
        name: "get_block_height",
        description: "Get the latest block height from the Bitcoin network",
        inputSchema: {
          type: "object",
          properties: {
            base_url: {
              type: "string",
              description: "Base URL for the API (optional)",
            },
          },
        },
      },
      {
        name: "get_block_hash",
        description: "Get block hash by height",
        inputSchema: {
          type: "object",
          properties: {
            block_height: {
              type: "number",
              description: "Block height to get hash for",
            },
          },
          required: ["block_height"],
        },
      },
      {
        name: "get_block_time",
        description: "Get block timestamp",
        inputSchema: {
          type: "object",
          properties: {
            block_identifier: {
              type: "string",
              description: "Block identifier (height or hash)",
            },
          },
          required: ["block_identifier"],
        },
      },
      {
        name: "get_sat_at",
        description: "Get SAT data at specific location",
        inputSchema: {
          type: "object",
          properties: {
            sat: {
              type: "number",
              description: "SAT number",
            },
            index: {
              type: "number",
              description: "SAT index (optional)",
            },
            base_url: {
              type: "string",
              description: "Base URL for the API (optional)",
            },
          },
          required: ["sat"],
        },
      },
      {
        name: "get_inscription_data",
        description: "Get inscription data",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "Inscription ID to get data for (optional)",
            },
            base_url: {
              type: "string",
              description: "Base URL for the API (optional)",
            },
          },
        },
      },
      {
        name: "get_parent_ordinals",
        description: "Get parent ordinals for a given ordinal",
        inputSchema: {
          type: "object",
          properties: {
            ordinal_id: {
              type: "string",
              description: "Ordinal ID to get parents for",
            },
            page_number: {
              type: "number",
              description: "Page number (optional)",
            },
            page_size: {
              type: "number",
              description: "Page size (optional)",
            },
          },
          required: ["ordinal_id"],
        },
      },
      {
        name: "get_child_ordinals",
        description: "Get child ordinals for a given ordinal",
        inputSchema: {
          type: "object",
          properties: {
            ordinal_id: {
              type: "string",
              description: "Ordinal ID to get children for",
            },
            page_number: {
              type: "number",
              description: "Page number (optional)",
            },
            page_size: {
              type: "number",
              description: "Page size (optional)",
            },
          },
          required: ["ordinal_id"],
        },
      },
      {
        name: "get_oomd",
        description: "Get Open Ordinal Metadata Object",
        inputSchema: {
          type: "object",
          properties: {
            ordinal_id: {
              type: "string",
              description: "Ordinal ID to get OOMD for (optional)",
            },
          },
        },
      },
      {
        name: "get_openordinals_status",
        description: "Get comprehensive status of all OpenOrdinals API systems",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },

      // Aseprite Integration Tools
      {
        name: "check_aseprite_availability",
        description: "Check if Aseprite is available on the system",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "get_aseprite_version",
        description: "Get the version of Aseprite installed",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "convert_sprite",
        description: "Convert a sprite file to a different format using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            inputPath: {
              type: "string",
              description: "Path to the input sprite file"
            },
            outputPath: {
              type: "string", 
              description: "Path for the output file"
            },
            format: {
              type: "string",
              enum: ["png", "gif", "json"],
              description: "Output format"
            }
          },
          required: ["inputPath", "outputPath"]
        },
      },
      {
        name: "get_sprite_info",
        description: "Get information about a sprite file using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            filePath: {
              type: "string",
              description: "Path to the sprite file"
            }
          },
          required: ["filePath"]
        },
      },
      {
        name: "create_sprite",
        description: "Create a new sprite using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            width: {
              type: "number",
              description: "Width of the sprite"
            },
            height: {
              type: "number",
              description: "Height of the sprite"
            },
            frames: {
              type: "number",
              description: "Number of frames"
            },
            outputPath: {
              type: "string",
              description: "Path for the output file"
            }
          },
          required: ["width", "height", "frames", "outputPath"]
        },
      },
      {
        name: "generate_sprite_sheet",
        description: "Generate a sprite sheet from an animation using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            inputPath: {
              type: "string",
              description: "Path to the input animation file"
            },
            outputPath: {
              type: "string",
              description: "Path for the output sprite sheet"
            },
            width: {
              type: "number",
              description: "Width of the sprite sheet"
            },
            height: {
              type: "number", 
              description: "Height of the sprite sheet"
            },
            border: {
              type: "number",
              description: "Border padding"
            },
            padding: {
              type: "number",
              description: "Inner padding"
            }
          },
          required: ["inputPath", "outputPath"]
        },
      },

      // Enhanced Aseprite Creation Tools
      {
        name: "create_viking_sprite",
        description: "Create a Tiny Vikings sprite based on traits using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            traits: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  value: { type: "string" },
                  category: { type: "string" }
                }
              },
              description: "Array of Tiny Vikings traits"
            },
            width: { 
              type: "number", 
              default: 32,
              description: "Width of the sprite" 
            },
            height: { 
              type: "number", 
              default: 32,
              description: "Height of the sprite" 
            },
            frames: { 
              type: "number", 
              default: 4,
              description: "Number of animation frames" 
            },
            outputPath: {
              type: "string",
              description: "Output path for the sprite file"
            }
          },
          required: ["traits"]
        },
      },
      {
        name: "generate_character_animation",
        description: "Generate character animations using Aseprite",
        inputSchema: {
          type: "object",
          properties: {
            spritePath: {
              type: "string",
              description: "Path to the sprite file"
            },
            animationType: {
              type: "string",
              enum: ["idle", "walk", "attack", "block", "jump"],
              description: "Type of animation to generate"
            },
            frameCount: {
              type: "number",
              default: 4,
              description: "Number of frames in the animation"
            },
            duration: {
              type: "number",
              default: 1000,
              description: "Duration of the animation in milliseconds"
            }
          },
          required: ["spritePath", "animationType"]
        },
      },
      {
        name: "preview_sprite_in_aseprite",
        description: "Open sprite in Aseprite for preview and editing",
        inputSchema: {
          type: "object",
          properties: {
            spritePath: {
              type: "string",
              description: "Path to the sprite file to preview"
            }
          },
          required: ["spritePath"]
        },
      },
      {
        name: "batch_generate_vikings",
        description: "Generate multiple Viking sprites in batch",
        inputSchema: {
          type: "object",
          properties: {
            count: {
              type: "number",
              default: 10,
              description: "Number of Vikings to generate"
            },
            traitCategories: {
              type: "array",
              items: { type: "string" },
              description: "Trait categories to use for generation"
            },
            outputDir: {
              type: "string",
              description: "Output directory for generated sprites"
            }
          },
          required: ["count"]
        },
      },
      {
        name: "get_ordinal_metadata",
        description: "Get metadata for an ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "The inscription ID to get metadata for",
            },
            protocol: {
              type: "string",
              description: "Optional metadata protocol to retrieve",
            },
          },
          required: ["inscription_id"],
        },
      },
      {
        name: "create_ordinal_metadata",
        description: "Create metadata for an ordinal inscription",
        inputSchema: {
          type: "object",
          properties: {
            inscription_id: {
              type: "string",
              description: "The inscription ID to create metadata for",
            },
            metadata: {
              type: "object",
              description: "Metadata object to create",
            },
          },
          required: ["inscription_id", "metadata"],
        },
      },
      {
        name: "stitch_ordinals",
        description: "Stitch multiple ordinal inscriptions together",
        inputSchema: {
          type: "object",
          properties: {
            parts: {
              type: "array",
              items: { type: "string" },
              description: "Array of inscription IDs to stitch together",
            },
            sat: {
              type: "number",
              description: "SAT number containing parts to stitch",
            },
            parent: {
              type: "string",
              description: "Parent inscription ID with children to stitch",
            },
            contentType: {
              type: "string",
              description: "MIME type of the stitched result",
            },
          },
          required: ["parts"],
        },
      },
      {
        name: "bootstrap_ordinal",
        description: "Bootstrap an ordinal application",
        inputSchema: {
          type: "object",
          properties: {
            mode: {
              type: "number",
              description: "Bootstrap mode (0: metadata, 4: SAT)",
            },
            sat: {
              type: "number",
              description: "SAT number to bootstrap from",
            },
            data: {
              type: "object",
              description: "Data to pass to the bootstrap function",
            },
            resources: {
              type: "object",
              description: "Additional resources to load during bootstrap",
            },
          },
          required: ["mode"],
        },
      },
      
      // OpenOrdinals Stitch Tools
      ...stitchMCPTools,
      
      // OpenOrdinals Metadata Tools
      ...getMetadataMCPTools(),
      
      // Bitcoin Price Tools
      ...bitcoinPriceMCPTools,
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Check if args is defined
  if (!args) {
    throw new Error("Tool arguments are required");
  }

  switch (name) {
    case "get_ordinal_info":
      try {
        const ordinalInfo = await getOrdinalInfo(args.inscription_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Information:\n${JSON.stringify(ordinalInfo, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching ordinal info: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "search_ordinals":
      try {
        const searchResults = await searchOrdinals(args.query as string, (args.limit as number) || 10);
        return {
          content: [
            {
              type: "text",
              text: `Search Results for "${args.query as string}":\n${JSON.stringify(searchResults, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error searching ordinals: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "sequential_thinking":
      // Sequential thinking tool for complex problem analysis
      return {
        content: [
          {
            type: "text",
            text: `Sequential thinking step ${args.thoughtNumber as number}/${args.totalThoughts as number}: ${args.thought as string}\n\nNext thought needed: ${args.nextThoughtNeeded as boolean}`,
          },
        ],
      };

    case "resolve_library_id":
      try {
        const libraryResolution = await resolveLibraryId(args.libraryName as string);
        return {
          content: [
            {
              type: "text",
              text: `Library Resolution:\n${JSON.stringify(libraryResolution, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error resolving library ID: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_library_docs":
      try {
        const libraryDocs = await getLibraryDocs(
          args.context7CompatibleLibraryID as string, 
          args.topic as string, 
          args.tokens as number
        );
        return {
          content: [
            {
              type: "text",
              text: `Library Documentation:\n${JSON.stringify(libraryDocs, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching library documentation: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_ordinal_metadata":
      try {
        const metadata = await getOrdinalMetadata(args.inscription_id as string, args.protocol as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Metadata:\n${JSON.stringify(metadata, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching ordinal metadata: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals":
      try {
        const stitchResult = await stitchOrdinals({
          parts: args.parts as string[],
          sat: args.sat as number,
          parent: args.parent as string,
          contentType: args.contentType as string
        });
        return {
          content: [
            {
              type: "text",
              text: `Ordinals Stitched Successfully:\n${JSON.stringify(stitchResult, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "bootstrap_ordinal":
      try {
        const bootstrapResult = await bootstrapOrdinal({
          mode: args.mode as number,
          sat: args.sat as number,
          data: args.data as Record<string, any>,
          resources: args.resources as Record<string, any>
        });
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Application Bootstrapped:\n${JSON.stringify(bootstrapResult, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error bootstrapping ordinal: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "web_search":
      // Web search for real-time Bitcoin/Ordinals data
      return {
        content: [
          {
            type: "text",
            text: `Searching the web for: "${args.search_term as string}"\n\nThis would return real-time information about Bitcoin, Ordinals, and related topics.`,
          },
        ],
      };

    case "read_file":
      // File reading functionality
      return {
        content: [
          {
            type: "text",
            text: `Reading file: ${args.target_file as string}\nOffset: ${(args.offset as number) || 'start'}\nLimit: ${(args.limit as number) || 'all lines'}\n\nThis would read the specified file from the filesystem.`,
          },
        ],
      };

    case "write_file":
      // File writing functionality
      return {
        content: [
          {
            type: "text",
            text: `Writing to file: ${args.file_path as string}\nContent length: ${(args.contents as string).length} characters\n\nThis would write the content to the specified file.`,
          },
        ],
      };

    case "list_directory":
      // Directory listing
      return {
        content: [
          {
            type: "text",
            text: `Listing directory: ${args.target_directory as string}\nIgnore patterns: ${(args.ignore_globs as string[]) || 'none'}\n\nThis would list all files and directories in the specified path.`,
          },
        ],
      };

    case "search_files":
      // File pattern search
      return {
        content: [
          {
            type: "text",
            text: `Searching for files matching: ${args.glob_pattern as string}\nDirectory: ${(args.target_directory as string) || 'current'}\n\nThis would find all files matching the glob pattern.`,
          },
        ],
      };

    case "grep_search":
      // Text search in files
      return {
        content: [
          {
            type: "text",
            text: `Searching for pattern: ${args.pattern as string}\nPath: ${(args.path as string) || 'current directory'}\nOutput mode: ${(args.output_mode as string) || 'content'}\nFile type: ${(args.type as string) || 'all'}\nMultiline: ${(args.multiline as boolean) || false}\n\nThis would search for the pattern in files using ripgrep.`,
          },
        ],
      };

    case "run_terminal_command":
      // Terminal command execution
      return {
        content: [
          {
            type: "text",
            text: `Executing command: ${args.command as string}\nBackground: ${(args.is_background as boolean) || false}\n\nThis would execute the terminal command and return the output.`,
          },
        ],
      };

    case "create_todo_list":
      // Task management
      return {
        content: [
          {
            type: "text",
            text: `Creating todo list:\nMerge: ${args.merge as boolean}\nTasks: ${(args.todos as any[]).length} items\n\nThis would create and manage a structured task list.`,
          },
        ],
      };

    case "get_git_status":
      // Git status
      return {
        content: [
          {
            type: "text",
            text: `Getting Git status for: ${(args.path as string) || 'current directory'}\n\nThis would return Git repository status and information.`,
          },
        ],
      };

    case "git_commit":
      // Git commit
      return {
        content: [
          {
            type: "text",
            text: `Creating Git commit:\nMessage: ${args.message as string}\nFiles: ${(args.files as string[]) || 'all changes'}\n\nThis would create a Git commit with the specified message.`,
          },
        ],
      };

    case "process_image":
      // Image processing for ordinal art
      return {
        content: [
          {
            type: "text",
            text: `Processing image: ${args.image_path as string}\nOperation: ${args.operation as string}\nDimensions: ${(args.width as number) || 'auto'} x ${(args.height as number) || 'auto'}\nFormat: ${(args.format as string) || 'original'}\n\nThis would process the image for ordinal inscription.`,
          },
        ],
      };

    case "get_bitcoin_price":
      // Bitcoin price data
      return {
        content: [
          {
            type: "text",
            text: `Getting Bitcoin price in: ${(args.currency as string) || 'USD'}\n\nThis would return current Bitcoin price and market data.`,
          },
        ],
      };

    case "get_ordinal_market_data":
      // Ordinal market data
      return {
        content: [
          {
            type: "text",
            text: `Getting ordinal market data:\nCollection: ${(args.collection as string) || 'N/A'}\nInscription ID: ${(args.inscription_id as string) || 'N/A'}\n\nThis would return market data for ordinal collections.`,
          },
        ],
      };

    case "create_ordinal_metadata":
      // Create ordinal metadata
      return {
        content: [
          {
            type: "text",
            text: `Creating ordinal metadata:\nProtocol: ${args.protocol as string}\nNamespace: ${(args.namespace as string) || 'default'}\nData: ${JSON.stringify(args.data)}\n\nThis would create structured metadata following Open Ordinal protocols.`,
          },
        ],
      };

    case "validate_ordinal_metadata":
      // Validate metadata
      return {
        content: [
          {
            type: "text",
            text: `Validating ordinal metadata:\nProtocol: ${(args.protocol as string) || 'all'}\nMetadata: ${JSON.stringify(args.metadata)}\n\nThis would validate the metadata against Open Ordinal protocols.`,
          },
        ],
      };

    case "split_large_file":
      // Split files for inscription
      return {
        content: [
          {
            type: "text",
            text: `Splitting large file: ${args.file_path as string}\nChunk size: ${(args.chunk_size as number) || 'auto'}\nOutput directory: ${(args.output_dir as string) || 'same directory'}\n\nThis would split the file into smaller parts for ordinal inscription.`,
          },
        ],
      };

    case "combine_file_parts":
      // Combine file parts
      return {
        content: [
          {
            type: "text",
            text: `Combining file parts:\nParts directory: ${args.parts_dir as string}\nOutput file: ${args.output_file as string}\nPattern: ${(args.pattern as string) || 'all files'}\n\nThis would combine file parts back into the original file.`,
          },
        ],
      };

    case "generate_ordinal_html":
      // Generate HTML for ordinals
      return {
        content: [
          {
            type: "text",
            text: `Generating ordinal HTML:\nInscription ID: ${args.inscription_id as string}\nTemplate: ${(args.template as string) || 'basic'}\nLibraries: ${(args.include_libraries as string[]) || 'all'}\n\nThis would generate HTML for displaying the ordinal with Open Ordinal libraries.`,
          },
        ],
      };

    case "optimize_for_inscription":
      // Optimize files for inscription
      return {
        content: [
          {
            type: "text",
            text: `Optimizing for inscription:\nFile: ${args.file_path as string}\nMax size: ${(args.max_size as number) || 'unlimited'}\nFormat: ${(args.format as string) || 'original'}\n\nThis would optimize the file for Bitcoin ordinal inscription.`,
          },
        ],
      };

    case "analyze_ordinal_content":
      // Analyze ordinal content
      return {
        content: [
          {
            type: "text",
            text: `Analyzing ordinal content:\nInscription ID: ${args.inscription_id as string}\nAnalysis type: ${(args.analysis_type as string) || 'content'}\n\nThis would analyze the ordinal content and provide insights.`,
          },
        ],
      };

    case "create_ordinal_collection":
      // Create ordinal collection
      return {
        content: [
          {
            type: "text",
            text: `Creating ordinal collection:\nName: ${args.name as string}\nDescription: ${(args.description as string) || 'N/A'}\nTotal count: ${(args.total_count as number) || 'N/A'}\nAttributes: ${JSON.stringify((args.attributes as Record<string, any>) || {})}\n\nThis would create a new ordinal collection with metadata.`,
          },
        ],
      };

    case "monitor_ordinal_activity":
      // Monitor ordinal activity
      return {
        content: [
          {
            type: "text",
            text: `Monitoring ordinal activity:\nInscription ID: ${(args.inscription_id as string) || 'all'}\nDuration: ${(args.duration as number) || 'continuous'} minutes\nEvents: ${(args.events as string[]) || 'all'}\n\nThis would monitor ordinal activity and transactions.`,
          },
        ],
      };

    case "backup_ordinal_data":
      // Backup ordinal data
      return {
        content: [
          {
            type: "text",
            text: `Backing up ordinal data:\nInscription IDs: ${(args.inscription_ids as string[]).length} items\nBackup location: ${(args.backup_location as string) || 'default'}\nInclude metadata: ${(args.include_metadata as boolean) || true}\n\nThis would backup ordinal data and metadata.`,
          },
        ],
      };

    case "restore_ordinal_data":
      // Restore ordinal data
      return {
        content: [
          {
            type: "text",
            text: `Restoring ordinal data:\nBackup location: ${args.backup_location as string}\nTarget directory: ${(args.target_directory as string) || 'current'}\n\nThis would restore ordinal data from backup.`,
          },
        ],
      };

    // Old sprite system removed - using Aseprite MCP instead

    case "validate_inscription_id":
      // Validate inscription ID format
      const isValid = /^[a-f0-9]{64}i[0-9]+$/i.test(args.inscription_id as string);
      return {
        content: [
          {
            type: "text",
            text: `Validating inscription ID: ${args.inscription_id as string}\nValid: ${isValid}\nFormat: 64 hex chars + 'i' + digits\n\nThis validates the inscription ID format for proper ordinal loading.`,
          },
        ],
      };

    case "create_ordinal_iframe":
      // Create hidden iframe for ordinal content
      return {
        content: [
          {
            type: "text",
            text: `Creating ordinal iframe:\nInscription ID: ${args.inscription_id as string}\nURL: https://ordinals.com/content/${args.inscription_id as string}\n\nThis would create a hidden iframe for loading ordinal content.`,
          },
        ],
      };

    case "load_ooapi_bridge":
      // Load Open Ordinal API bridge
      return {
        content: [
          {
            type: "text",
            text: `Loading OOAPI bridge:\nBridge script ID: ${(args.bridge_script_id as string) || 'default'}\nURL: https://ordinals.com/content/${(args.bridge_script_id as string) || '3bbeb3898b9c0223d03e6f4fc0227c4308d7eda20a81fb899f2e5d4caf44d358i0'}\n\nThis would load the Open Ordinal API bridge for sprite operations.`,
          },
        ],
      };

    case "get_ordinal_assets":
      try {
        const assets = await getOrdinalAssets(args.inscription_id as string, args.asset_type as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Assets:\n${JSON.stringify(assets, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting ordinal assets: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "export_ordinal_asset":
      try {
        const assetData = await exportOrdinalAsset(args.inscription_id as string, args.asset_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Asset Exported:\n${assetData}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error exporting ordinal asset: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "create_fallback_sprite":
      try {
        const fallbackSprite = await createFallbackSprite(
          args.inscription_id as string, 
          (args.width as number) || 32, 
          (args.height as number) || 32
        );
        return {
          content: [
            {
              type: "text",
              text: `Fallback Sprite Created:\n${JSON.stringify(fallbackSprite, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error creating fallback sprite: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "cleanup_ordinal_iframes":
      try {
        await cleanupOrdinalIframes(args.inscription_id as string | undefined);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal iframes cleaned up successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error cleaning up ordinal iframes: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Asset Management Handlers
    case "add_asset":
      try {
        assetManager.addAsset({
          type: args.type as any,
          name: args.name as string,
          id: args.id as string,
          data: args.data as string,
          width: args.width as number,
          height: args.height as number,
          duration: args.duration as number,
          format: args.format as string,
          metadata: args.metadata as Record<string, any>
        });
        return {
          content: [
            {
              type: "text",
              text: `Asset added successfully: ${args.name as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error adding asset: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "remove_asset":
      try {
        const removed = assetManager.removeAsset(args.asset_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Asset ${removed ? 'removed' : 'not found'}: ${args.asset_id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error removing asset: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_asset":
      try {
        const asset = assetManager.getAsset(args.asset_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Asset: ${asset ? JSON.stringify(asset, null, 2) : 'Not found'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting asset: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_all_assets":
      try {
        const assets = assetManager.getAssets();
        return {
          content: [
            {
              type: "text",
              text: `All Assets:\n${JSON.stringify(assets, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting all assets: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "clear_assets":
      try {
        assetManager.clearAssets();
        return {
          content: [
            {
              type: "text",
              text: `All assets cleared successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error clearing assets: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Trait Management Handlers
    case "add_trait":
      try {
        traitManager.addTrait({
          name: args.name as string,
          value: args.value as string,
          rarity: args.rarity as string,
          category: args.category as string,
          metadata: args.metadata as Record<string, any>
        });
        return {
          content: [
            {
              type: "text",
              text: `Trait added successfully: ${args.name as string} = ${args.value as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error adding trait: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "remove_trait":
      try {
        const removed = traitManager.removeTrait(args.trait_name as string);
        return {
          content: [
            {
              type: "text",
              text: `Trait ${removed ? 'removed' : 'not found'}: ${args.trait_name as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error removing trait: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_trait":
      try {
        const trait = traitManager.getTrait(args.trait_name as string);
        return {
          content: [
            {
              type: "text",
              text: `Trait: ${trait ? JSON.stringify(trait, null, 2) : 'Not found'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting trait: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_all_traits":
      try {
        const traits = traitManager.getTraits();
        return {
          content: [
            {
              type: "text",
              text: `All Traits:\n${JSON.stringify(traits, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting all traits: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "clear_traits":
      try {
        traitManager.clearTraits();
        return {
          content: [
            {
              type: "text",
              text: `All traits cleared successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error clearing traits: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Composition Management Handlers
    case "add_composition":
      try {
        compositionManager.addComposition({
          type: args.type as any,
          name: args.name as string,
          id: args.id as string,
          onExport: () => Promise.resolve("Composition exported"),
          metadata: args.metadata as Record<string, any>,
          assets: args.assets as string[],
          traits: args.traits as string[]
        });
        return {
          content: [
            {
              type: "text",
              text: `Composition added successfully: ${args.name as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error adding composition: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "remove_composition":
      try {
        const removed = compositionManager.removeComposition(args.composition_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Composition ${removed ? 'removed' : 'not found'}: ${args.composition_id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error removing composition: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_composition":
      try {
        const composition = compositionManager.getComposition(args.composition_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Composition: ${composition ? JSON.stringify(composition, null, 2) : 'Not found'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting composition: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_all_compositions":
      try {
        const compositions = compositionManager.getCompositions();
        return {
          content: [
            {
              type: "text",
              text: `All Compositions:\n${JSON.stringify(compositions, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting all compositions: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "export_composition":
      try {
        const exported = await compositionManager.exportComposition(args.composition_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Composition exported:\n${exported}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error exporting composition: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "clear_compositions":
      try {
        compositionManager.clearCompositions();
        return {
          content: [
            {
              type: "text",
              text: `All compositions cleared successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error clearing compositions: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Variant Management Handlers
    case "add_variant":
      try {
        variantManager.addVariant({
          type: args.type as any,
          name: args.name as string,
          id: args.id as string,
          canExport: args.can_export as boolean,
          metadata: args.metadata as Record<string, any>,
          assets: args.assets as string[],
          traits: args.traits as string[]
        });
        return {
          content: [
            {
              type: "text",
              text: `Variant added successfully: ${args.name as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error adding variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "remove_variant":
      try {
        const removed = variantManager.removeVariant(args.variant_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Variant ${removed ? 'removed' : 'not found'}: ${args.variant_id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error removing variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_variant":
      try {
        const variant = variantManager.getVariant(args.variant_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Variant: ${variant ? JSON.stringify(variant, null, 2) : 'Not found'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_all_variants":
      try {
        const variants = variantManager.getVariants();
        return {
          content: [
            {
              type: "text",
              text: `All Variants:\n${JSON.stringify(variants, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting all variants: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "set_displayed_variant":
      try {
        await variantManager.setDisplayedVariant(args.variant_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Displayed variant set to: ${args.variant_id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error setting displayed variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_displayed_variant":
      try {
        const displayedVariant = variantManager.getDisplayedVariant();
        return {
          content: [
            {
              type: "text",
              text: `Displayed Variant: ${displayedVariant ? JSON.stringify(displayedVariant, null, 2) : 'None'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting displayed variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "export_variant":
      try {
        const exported = await variantManager.exportVariant(args.variant_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Variant exported:\n${exported}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error exporting variant: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "clear_variants":
      try {
        variantManager.clearVariants();
        return {
          content: [
            {
              type: "text",
              text: `All variants cleared successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error clearing variants: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Collection Management Handlers
    case "add_collection":
      try {
        collectionManager.addCollection({
          id: args.id as string,
          name: args.name as string,
          description: args.description as string,
          totalCount: args.total_count as number,
          attributes: args.attributes as Record<string, string[]>,
          traits: args.traits as Record<string, { count: number; rarity: string; }>,
          metadata: args.metadata as Record<string, any>,
          inscriptionId: args.inscription_id as string,
          protocol: args.protocol as string
        });
        return {
          content: [
            {
              type: "text",
              text: `Collection added successfully: ${args.name as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error adding collection: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "remove_collection":
      try {
        const removed = collectionManager.removeCollection(args.collection_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Collection ${removed ? 'removed' : 'not found'}: ${args.collection_id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error removing collection: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_collection":
      try {
        const collection = collectionManager.getCollection(args.collection_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Collection: ${collection ? JSON.stringify(collection, null, 2) : 'Not found'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting collection: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_all_collections":
      try {
        const collections = collectionManager.getCollections();
        return {
          content: [
            {
              type: "text",
              text: `All Collections:\n${JSON.stringify(collections, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting all collections: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "clear_collections":
      try {
        collectionManager.clearCollections();
        return {
          content: [
            {
              type: "text",
              text: `All collections cleared successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error clearing collections: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals API Core Function Handlers
    case "set_ordinal_id":
      try {
        openOrdinalsAPI.core.setId(args.id as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal ID set to: ${args.id as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error setting ordinal ID: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_ordinal_id":
      try {
        const id = openOrdinalsAPI.core.getId();
        return {
          content: [
            {
              type: "text",
              text: `Current Ordinal ID: ${id || 'Not set'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting ordinal ID: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "set_ordinal_type":
      try {
        openOrdinalsAPI.core.setType(args.type as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal type set to: ${args.type as string}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error setting ordinal type: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_ordinal_type":
      try {
        const type = openOrdinalsAPI.core.getType();
        return {
          content: [
            {
              type: "text",
              text: `Current Ordinal Type: ${type || 'Not set'}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting ordinal type: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "set_ordinal_metadata":
      try {
        openOrdinalsAPI.core.setMetadata(args.metadata as any);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal metadata set successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error setting ordinal metadata: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_ordinal_metadata":
      try {
        const metadata = await openOrdinalsAPI.core.getMetadata(args.id as string);
        return {
          content: [
            {
              type: "text",
              text: `Ordinal Metadata:\n${JSON.stringify(metadata, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting ordinal metadata: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_block_height":
      try {
        const blockHeight = await openOrdinalsAPI.core.getBlockHeight(args.base_url as string);
        return {
          content: [
            {
              type: "text",
              text: `Latest Block Height: ${blockHeight}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting block height: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_block_hash":
      try {
        const blockHash = await openOrdinalsAPI.core.getBlockHash(args.block_height as number);
        return {
          content: [
            {
              type: "text",
              text: `Block Hash: ${blockHash}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting block hash: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_block_time":
      try {
        const blockTime = await openOrdinalsAPI.core.getBlockTime(args.block_identifier as string);
        return {
          content: [
            {
              type: "text",
              text: `Block Time: ${blockTime}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting block time: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_sat_at":
      try {
        const satData = await openOrdinalsAPI.core.getSatAt(
          args.sat as number, 
          args.index as number, 
          args.base_url as string
        );
        return {
          content: [
            {
              type: "text",
              text: `SAT Data:\n${JSON.stringify(satData, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting SAT data: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_inscription_data":
      try {
        const inscriptionData = await openOrdinalsAPI.core.getInscription(
          args.inscription_id as string, 
          args.base_url as string
        );
        return {
          content: [
            {
              type: "text",
              text: `Inscription Data:\n${JSON.stringify(inscriptionData, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting inscription data: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_parent_ordinals":
      try {
        const parentOrdinals = await openOrdinalsAPI.core.getParentsPage(
          args.ordinal_id as string,
          (args.page_number as number) || 0,
          (args.page_size as number) || 10
        );
        return {
          content: [
            {
              type: "text",
              text: `Parent Ordinals:\n${JSON.stringify(parentOrdinals, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting parent ordinals: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_child_ordinals":
      try {
        const childOrdinals = await openOrdinalsAPI.core.getChildrenPage(
          args.ordinal_id as string,
          (args.page_number as number) || 0,
          (args.page_size as number) || 10
        );
        return {
          content: [
            {
              type: "text",
              text: `Child Ordinals:\n${JSON.stringify(childOrdinals, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting child ordinals: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_oomd":
      try {
        const oomd = await openOrdinalsAPI.core.getOOMD(args.ordinal_id as string);
        return {
          content: [
            {
              type: "text",
              text: `Open Ordinal Metadata Object:\n${JSON.stringify(oomd, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting OOMD: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_openordinals_status":
      try {
        const status = openOrdinalsAPI.getStatus();
        return {
          content: [
            {
              type: "text",
              text: `OpenOrdinals API Status:\n${JSON.stringify(status, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting OpenOrdinals status: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // Aseprite Integration Tools
    case "check_aseprite_availability":
      try {
        const isAvailable = asepriteIntegration.isAsepriteAvailable();
        return {
          content: [
            {
              type: "text",
              text: `Aseprite Available: ${isAvailable}\nConfig: ${JSON.stringify(asepriteIntegration.getConfig(), null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error checking Aseprite availability: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_aseprite_version":
      try {
        const version = await asepriteIntegration.getVersion();
        return {
          content: [
            {
              type: "text",
              text: `Aseprite Version: ${version}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting Aseprite version: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "convert_sprite":
      try {
        const result = await asepriteIntegration.convertSprite(
          args.inputPath as string,
          args.outputPath as string,
          (args.format as "png" | "gif" | "json") || "png"
        );
        return {
          content: [
            {
              type: "text",
              text: `Sprite converted successfully: ${result}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error converting sprite: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "get_sprite_info":
      try {
        const spriteInfo = await asepriteIntegration.getSpriteInfo(args.filePath as string);
        return {
          content: [
            {
              type: "text",
              text: `Sprite Info:\n${JSON.stringify(spriteInfo, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error getting sprite info: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "create_sprite":
      try {
        const result = await asepriteIntegration.createSprite(
          args.width as number,
          args.height as number,
          args.frames as number,
          args.outputPath as string
        );
        return {
          content: [
            {
              type: "text",
              text: `Sprite created successfully: ${result}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error creating sprite: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "generate_sprite_sheet":
      try {
        const result = await asepriteIntegration.generateSpriteSheet(
          args.inputPath as string,
          args.outputPath as string,
          {
            width: args.width as number,
            height: args.height as number,
            border: args.border as number,
            padding: args.padding as number
          }
        );
        return {
          content: [
            {
              type: "text",
              text: `Sprite sheet generated successfully: ${result}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error generating sprite sheet: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // Enhanced Aseprite Creation Tools
    case "create_viking_sprite":
      try {
        const traits = args.traits as any[];
        const width = (args.width as number) || 32;
        const height = (args.height as number) || 32;
        const frames = (args.frames as number) || 4;
        const outputPath = (args.outputPath as string) || `./temp/viking-${Date.now()}.aseprite`;
        
        // Create Viking sprite using Aseprite
        const result = await asepriteIntegration.createSprite(width, height, frames, outputPath);
        
        // Add trait-based modifications (simplified for now)
        const traitInfo = traits.map(t => `${t.name}: ${t.value}`).join(', ');
        
        return {
          content: [
            {
              type: "text",
              text: `Viking sprite created successfully!\n\nTraits: ${traitInfo}\nDimensions: ${width}x${height}\nFrames: ${frames}\nOutput: ${result}\n\nUse 'preview_sprite_in_aseprite' to view in Aseprite`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error creating Viking sprite: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "generate_character_animation":
      try {
        const spritePath = args.spritePath as string;
        const animationType = args.animationType as string;
        const frameCount = (args.frameCount as number) || 4;
        const duration = (args.duration as number) || 1000;
        
        // Generate animation using Aseprite
        const animationData = {
          name: animationType,
          frames: Array.from({ length: frameCount }, (_, i) => ({
            t: (i * duration) / frameCount,
            spriteNo: i
          })),
          loop: true
        };
        
        return {
          content: [
            {
              type: "text",
              text: `Character animation generated!\n\nType: ${animationType}\nFrames: ${frameCount}\nDuration: ${duration}ms\nSprite: ${spritePath}\n\nAnimation Data:\n${JSON.stringify(animationData, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error generating character animation: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "preview_sprite_in_aseprite":
      try {
        const spritePath = args.spritePath as string;
        
        // Open sprite in Aseprite for preview
        const { exec } = await import('child_process');
        const { promisify } = await import('util');
        const execAsync = promisify(exec);
        
        const asepritePath = asepriteIntegration.getConfig().executablePath;
        await execAsync(`"${asepritePath}" "${spritePath}"`);
        
        return {
          content: [
            {
              type: "text",
              text: `Opening sprite in Aseprite for preview...\n\nSprite: ${spritePath}\nAseprite: ${asepritePath}\n\nAseprite should now open with your sprite loaded for editing and preview.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error opening sprite in Aseprite: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "batch_generate_vikings":
      try {
        const count = (args.count as number) || 10;
        const traitCategories = (args.traitCategories as string[]) || ['Skin', 'Tool', 'Beard'];
        const outputDir = (args.outputDir as string) || './temp/vikings';
        
        // Generate multiple Viking sprites
        const results = [];
        for (let i = 0; i < count; i++) {
          const traits = traitCategories.map(category => ({
            name: category,
            value: `Random ${category} ${i + 1}`,
            category: category
          }));
          
          const outputPath = `${outputDir}/viking-${i + 1}.aseprite`;
          const result = await asepriteIntegration.createSprite(32, 32, 4, outputPath);
          results.push({ id: i + 1, path: result, traits });
        }
        
        return {
          content: [
            {
              type: "text",
              text: `Batch Viking generation completed!\n\nGenerated: ${count} Vikings\nOutput Directory: ${outputDir}\nTrait Categories: ${traitCategories.join(', ')}\n\nResults:\n${results.map(r => `Viking ${r.id}: ${r.path}`).join('\n')}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error in batch Viking generation: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "create_sprite_preview":
      try {
        const spritePath = args.spritePath as string;
        const canvasId = (args.canvasId as string) || 'sprite-canvas';
        const animationType = (args.animationType as string) || 'idle';
        
        // Get sprite information
        const spriteInfo = await asepriteIntegration.getSpriteInfo(spritePath);
        
        return {
          content: [
            {
              type: "text",
              text: `Sprite preview created!\n\nSprite: ${spritePath}\nCanvas ID: ${canvasId}\nAnimation: ${animationType}\n\nSprite Info:\n${JSON.stringify(spriteInfo, null, 2)}\n\nTo view the preview, use the canvas element with ID '${canvasId}' and load the sprite data.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error creating sprite preview: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    // OpenOrdinals Stitch Tool Handlers
    case "stitch_ordinals_data_url":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchDataUrl(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch Data URL Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals to data URL: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals_string":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchString(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch String Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals to string: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals_array_buffer":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchArrayBuffer(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch ArrayBuffer Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals to ArrayBuffer: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals_by_sat":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchBySat(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch by SAT Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals by SAT: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals_by_parent":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchByParent(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch by Parent Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals by parent: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    case "stitch_ordinals_by_metadata":
      try {
        const stitchHandlers = createStitchMCPHandlers();
        const result = await stitchHandlers.handleStitchByMetadata(args);
        return {
          content: [
            {
              type: "text",
              text: `Stitch by Metadata Result:\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error stitching ordinals by metadata: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
        };
      }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Create HTTP server for frontend communication
const httpServer = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  if (url.pathname === '/mcp' && req.method === 'POST') {
    try {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const request = JSON.parse(body);
          const result = await handleMCPRequest(request);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } catch (error) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: (error as Error).message }));
        }
      });
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: (error as Error).message }));
    }
  } else {
    // Serve static files from ui directory
    let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
    const fullPath = join(process.cwd(), 'ui', filePath);
    
    if (existsSync(fullPath)) {
      try {
        const content = readFileSync(fullPath);
        const ext = extname(fullPath);
        
        let contentType = 'text/html';
        switch (ext) {
          case '.js':
            contentType = 'application/javascript';
            break;
          case '.css':
            contentType = 'text/css';
            break;
          case '.json':
            contentType = 'application/json';
            break;
          case '.png':
            contentType = 'image/png';
            break;
          case '.jpg':
          case '.jpeg':
            contentType = 'image/jpeg';
            break;
          case '.gif':
            contentType = 'image/gif';
            break;
          case '.svg':
            contentType = 'image/svg+xml';
            break;
        }
        
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
      }
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }
  }
});

// Handle MCP requests
async function handleMCPRequest(request: any) {
  if (request.method === 'tools/list') {
    // Return the tools list directly
    return {
      tools: [
        // Core Ordinal Functions
        {
          name: "get_ordinal_info",
          description: "Get detailed information about a specific ordinal inscription",
          inputSchema: {
            type: "object",
            properties: {
              inscriptionId: { type: "string", description: "The inscription ID to look up" }
            },
            required: ["inscriptionId"]
          }
        },
        {
          name: "search_ordinals",
          description: "Search for ordinals by various criteria",
          inputSchema: {
            type: "object",
            properties: {
              query: { type: "string", description: "Search query for ordinals" },
              limit: { type: "number", description: "Maximum number of results to return", default: 10 }
            },
            required: ["query"]
          }
        },
        // Aseprite MCP Tools
        ...asepriteMCPTools,
        {
          name: "log_performance",
          description: "Log performance metrics for monitoring and optimization",
          inputSchema: {
            type: "object",
            properties: {
              report: {
                type: "object",
                description: "Performance report object with metrics"
              }
            },
            required: ["report"]
          }
        },
        // OpenOrdinals API Core Functions
        {
          name: "ooapi_set_id",
          description: "Set the ID for the OpenOrdinals API instance",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "The ID to set" }
            },
            required: ["id"]
          }
        },
        {
          name: "ooapi_get_id",
          description: "Get the current ID from the OpenOrdinals API instance",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_set_type",
          description: "Set the type for the OpenOrdinals API instance",
          inputSchema: {
            type: "object",
            properties: {
              type: { type: "string", description: "The type to set" }
            },
            required: ["type"]
          }
        },
        {
          name: "ooapi_get_type",
          description: "Get the current type from the OpenOrdinals API instance",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_set_metadata",
          description: "Set metadata for the OpenOrdinals API instance",
          inputSchema: {
            type: "object",
            properties: {
              metadata: { type: "object", description: "Metadata object to set" }
            },
            required: ["metadata"]
          }
        },
        {
          name: "ooapi_get_metadata",
          description: "Get metadata for a given ID from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "The ID to get metadata for" }
            },
            required: ["id"]
          }
        },
        {
          name: "ooapi_get_request_params",
          description: "Get URL parameters from the current iframe",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Asset Management Functions
        {
          name: "ooapi_add_asset",
          description: "Add an asset to the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              type: { type: "string", description: "Asset type (e.g., 'image', 'audio')" },
              name: { type: "string", description: "Asset name" },
              id: { type: "string", description: "Asset ID" },
              data: { type: "string", description: "Asset data or source" }
            },
            required: ["type", "name", "id", "data"]
          }
        },
        {
          name: "ooapi_get_asset",
          description: "Get a specific asset by ID",
          inputSchema: {
            type: "object",
            properties: {
              asset_id: { type: "string", description: "Asset ID to retrieve" }
            },
            required: ["asset_id"]
          }
        },
        {
          name: "ooapi_get_assets",
          description: "Get all assets from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_remove_asset",
          description: "Remove an asset by ID",
          inputSchema: {
            type: "object",
            properties: {
              asset_id: { type: "string", description: "Asset ID to remove" }
            },
            required: ["asset_id"]
          }
        },
        {
          name: "ooapi_clear_assets",
          description: "Clear all assets from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Trait Management Functions
        {
          name: "ooapi_add_trait",
          description: "Add a trait to the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string", description: "Trait name" },
              value: { type: "string", description: "Trait value" }
            },
            required: ["name", "value"]
          }
        },
        {
          name: "ooapi_get_trait",
          description: "Get a specific trait by name",
          inputSchema: {
            type: "object",
            properties: {
              trait_name: { type: "string", description: "Trait name to retrieve" }
            },
            required: ["trait_name"]
          }
        },
        {
          name: "ooapi_get_traits",
          description: "Get all traits from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_remove_trait",
          description: "Remove a trait by name",
          inputSchema: {
            type: "object",
            properties: {
              trait_name: { type: "string", description: "Trait name to remove" }
            },
            required: ["trait_name"]
          }
        },
        {
          name: "ooapi_clear_traits",
          description: "Clear all traits from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Composition Management Functions
        {
          name: "ooapi_add_composition",
          description: "Add a composition to the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              type: { type: "string", description: "Composition type" },
              name: { type: "string", description: "Composition name" },
              id: { type: "string", description: "Composition ID" },
              onExport: { type: "string", description: "Export function as string" }
            },
            required: ["type", "name", "id"]
          }
        },
        {
          name: "ooapi_get_composition",
          description: "Get a specific composition by ID",
          inputSchema: {
            type: "object",
            properties: {
              composition_id: { type: "string", description: "Composition ID to retrieve" }
            },
            required: ["composition_id"]
          }
        },
        {
          name: "ooapi_get_compositions",
          description: "Get all compositions from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_remove_composition",
          description: "Remove a composition by ID",
          inputSchema: {
            type: "object",
            properties: {
              composition_id: { type: "string", description: "Composition ID to remove" }
            },
            required: ["composition_id"]
          }
        },
        {
          name: "ooapi_clear_compositions",
          description: "Clear all compositions from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Variant Management Functions
        {
          name: "ooapi_add_variant",
          description: "Add a variant to the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              type: { type: "string", description: "Variant type" },
              name: { type: "string", description: "Variant name" },
              id: { type: "string", description: "Variant ID" },
              onDisplay: { type: "string", description: "Display function as string" }
            },
            required: ["type", "name", "id"]
          }
        },
        {
          name: "ooapi_get_variant",
          description: "Get a specific variant by ID",
          inputSchema: {
            type: "object",
            properties: {
              variant_id: { type: "string", description: "Variant ID to retrieve" }
            },
            required: ["variant_id"]
          }
        },
        {
          name: "ooapi_get_variants",
          description: "Get all variants from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_remove_variant",
          description: "Remove a variant by ID",
          inputSchema: {
            type: "object",
            properties: {
              variant_id: { type: "string", description: "Variant ID to remove" }
            },
            required: ["variant_id"]
          }
        },
        {
          name: "ooapi_clear_variants",
          description: "Clear all variants from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_set_displayed_variant",
          description: "Set the displayed variant",
          inputSchema: {
            type: "object",
            properties: {
              variant_id: { type: "string", description: "Variant ID to display" }
            },
            required: ["variant_id"]
          }
        },
        {
          name: "ooapi_get_displayed_variant",
          description: "Get the currently displayed variant",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Collection Management Functions
        {
          name: "ooapi_add_collection",
          description: "Add a collection to the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string", description: "Collection name" },
              description: { type: "string", description: "Collection description" },
              id: { type: "string", description: "Collection ID" }
            },
            required: ["name"]
          }
        },
        {
          name: "ooapi_get_collection",
          description: "Get a specific collection by ID",
          inputSchema: {
            type: "object",
            properties: {
              collection_id: { type: "string", description: "Collection ID to retrieve" }
            },
            required: ["collection_id"]
          }
        },
        {
          name: "ooapi_get_collections",
          description: "Get all collections from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_remove_collection",
          description: "Remove a collection by ID",
          inputSchema: {
            type: "object",
            properties: {
              collection_id: { type: "string", description: "Collection ID to remove" }
            },
            required: ["collection_id"]
          }
        },
        {
          name: "ooapi_clear_collections",
          description: "Clear all collections from the OpenOrdinals API",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Blockchain Functions
        {
          name: "ooapi_get_block_height",
          description: "Get the latest block height from the blockchain",
          inputSchema: {
            type: "object",
            properties: {
              base_url: { type: "string", description: "Optional base URL for the API" }
            }
          }
        },
        {
          name: "ooapi_get_block_time",
          description: "Get the UNIX timestamp of the latest block",
          inputSchema: {
            type: "object",
            properties: {
              base_url: { type: "string", description: "Optional base URL for the API" }
            }
          }
        },
        {
          name: "ooapi_get_inscription",
          description: "Get inscription data for a given inscription ID",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: { type: "string", description: "Inscription ID to retrieve" },
              base_url: { type: "string", description: "Optional base URL for the API" }
            },
            required: ["inscription_id"]
          }
        },
        {
          name: "ooapi_get_oomd",
          description: "Get all inscription information (OOMD - Open Ordinal Metadata)",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: { type: "string", description: "Inscription ID to retrieve" },
              base_url: { type: "string", description: "Optional base URL for the API" }
            }
          }
        },
        {
          name: "ooapi_get_all",
          description: "Get all information about an inscription",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: { type: "string", description: "Inscription ID to retrieve" },
              base_url: { type: "string", description: "Optional base URL for the API" }
            }
          }
        },
        {
          name: "ooapi_get_sat_at",
          description: "Get SAT data at a specific location",
          inputSchema: {
            type: "object",
            properties: {
              sat: { type: "number", description: "SAT number" },
              index: { type: "number", description: "Optional index for specific data versions" },
              base_url: { type: "string", description: "Optional base URL for the API" }
            },
            required: ["sat"]
          }
        },
        {
          name: "ooapi_get_latest_id",
          description: "Get the latest ID for a given inscription ID",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Inscription ID" }
            },
            required: ["id"]
          }
        },
        {
          name: "ooapi_get_latest_path",
          description: "Get the latest path",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // Utility Functions
        {
          name: "ooapi_cached",
          description: "Create a cached version of a function",
          inputSchema: {
            type: "object",
            properties: {
              func: { type: "string", description: "Function to cache as string" }
            },
            required: ["func"]
          }
        },
        {
          name: "ooapi_is_ordinal_api_extensions_available",
          description: "Check if Ordinal API Extensions are available",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "ooapi_get_ordinal_api_from_iframe",
          description: "Get the Open Ordinal API from an iframe",
          inputSchema: {
            type: "object",
            properties: {
              iframe_id: { type: "string", description: "ID of the iframe element" }
            },
            required: ["iframe_id"]
          }
        },
        {
          name: "ooapi_ready",
          description: "Mark the OpenOrdinals API as ready",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        // OpenOrdinals Bootstrap Functions
        {
          name: "oobs_bootstrap",
          description: "Initialize the OpenOrdinals Bootstrap with provided options",
          inputSchema: {
            type: "object",
            properties: {
              options: {
                type: "object",
                description: "Bootstrap options including mode, data, resources, etc."
              }
            },
            required: ["options"]
          }
        },
        {
          name: "oobs_bootstrap_mode_0",
          description: "Bootstrap by metadata (Mode 0) - Load inscription metadata for options",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: {
                type: "string",
                description: "Inscription ID to load metadata from"
              }
            },
            required: ["inscription_id"]
          }
        },
        {
          name: "oobs_bootstrap_mode_1",
          description: "Bootstrap by inscription ID (Mode 1) - Load specific inscription",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: {
                type: "string",
                description: "Inscription ID to bootstrap"
              },
              data: {
                type: "object",
                description: "Data to pass to the bootstrap"
              }
            },
            required: ["inscription_id"]
          }
        },
        {
          name: "oobs_bootstrap_mode_2",
          description: "Bootstrap latest by inscription ID (Mode 2) - Load latest inscription for ID",
          inputSchema: {
            type: "object",
            properties: {
              inscription_id: {
                type: "string",
                description: "Inscription ID to resolve to latest"
              },
              data: {
                type: "object",
                description: "Data to pass to the bootstrap"
              }
            },
            required: ["inscription_id"]
          }
        },
        {
          name: "oobs_bootstrap_mode_3",
          description: "Bootstrap by SAT and index (Mode 3) - Load specific inscription at SAT index",
          inputSchema: {
            type: "object",
            properties: {
              sat: {
                type: "number",
                description: "SAT ID to bootstrap from"
              },
              index: {
                type: "number",
                description: "Index on SAT to bootstrap"
              },
              data: {
                type: "object",
                description: "Data to pass to the bootstrap"
              }
            },
            required: ["sat", "index"]
          }
        },
        {
          name: "oobs_bootstrap_mode_4",
          description: "Bootstrap latest by SAT (Mode 4) - Load latest inscription for SAT",
          inputSchema: {
            type: "object",
            properties: {
              sat: {
                type: "number",
                description: "SAT ID to get latest inscription from"
              },
              data: {
                type: "object",
                description: "Data to pass to the bootstrap"
              }
            },
            required: ["sat"]
          }
        },
        {
          name: "oobs_load_resources",
          description: "Load additional resources (inscriptions) for bootstrap",
          inputSchema: {
            type: "object",
            properties: {
              resources: {
                type: "object",
                description: "Resources to load by inscription ID, SAT, or index"
              }
            },
            required: ["resources"]
          }
        },
        {
          name: "oobs_load_oo_modules",
          description: "Load OpenOrdinal modules (API, etc.) for bootstrap",
          inputSchema: {
            type: "object",
            properties: {
              modules: {
                type: "object",
                description: "OpenOrdinal modules to load (api: true, etc.)"
              }
            },
            required: ["modules"]
          }
        },
        {
          name: "oobs_get_bootstrap_options",
          description: "Get current bootstrap options configuration",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "oobs_set_bootstrap_options",
          description: "Set bootstrap options configuration",
          inputSchema: {
            type: "object",
            properties: {
              mode: {
                type: "number",
                description: "Bootstrap mode (0-4)"
              },
              id: {
                type: "string",
                description: "Inscription ID"
              },
              sat: {
                type: "number",
                description: "SAT ID"
              },
              index: {
                type: "number",
                description: "Index on SAT"
              },
              data: {
                type: "object",
                description: "Data to pass to bootstrap"
              }
            }
          }
        },
        {
          name: "oobs_create_bootstrap_resource",
          description: "Create a bootstrap resource configuration",
          inputSchema: {
            type: "object",
            properties: {
              id: {
                type: "string",
                description: "Inscription ID for resource"
              },
              sat: {
                type: "number",
                description: "SAT ID for resource"
              },
              index: {
                type: "number",
                description: "Index on SAT for resource"
              }
            }
          }
        },
        {
          name: "oobs_get_bootstrap_modes",
          description: "Get available bootstrap modes and their descriptions",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "oobs_validate_bootstrap_options",
          description: "Validate bootstrap options configuration",
          inputSchema: {
            type: "object",
            properties: {
              options: {
                type: "object",
                description: "Bootstrap options to validate"
              }
            },
            required: ["options"]
          }
        },
        
        // OpenOrdinals Stitch Tools
        ...stitchMCPTools,
        
      // OpenOrdinals Metadata Tools
      ...getMetadataMCPTools(),
      
      // Bitcoin Price Tools
      ...bitcoinPriceMCPTools
    ]
  };
} else if (request.method === 'tools/call') {
    // Handle tool execution
    const toolName = request.params?.name;
    const args = request.params?.arguments || {};
    
    console.log(`Executing tool: ${toolName} with args:`, args);
    
    // Route to appropriate handler
    switch (toolName) {
      // Aseprite MCP Tools
      case 'create_canvas':
      case 'add_frame':
      case 'add_layer':
      case 'draw_pixels':
      case 'draw_rectangle':
      case 'draw_circle':
      case 'draw_line':
      case 'fill_area':
      case 'export_sprite':
      case 'execute_lua_script':
      case 'create_sprite_from_prompt':
      case 'create_viking_sprite':
      case 'generate_character_animation':
      case 'batch_create_sprites':
      case 'generate_sprite_sheet':
        const asepriteHandlers = createAsepriteMCPHandlers();
        return await asepriteHandlers[toolName](args);
      case 'get_ordinal_info':
        return await getOrdinalInfo(args.inscriptionId);
      case 'search_ordinals':
        return await searchOrdinals(args.query, args.limit);
      case 'log_performance':
        // Log performance metrics (no-op for now, just acknowledge)
        console.log('Performance metrics logged:', args.report);
        return { success: true, message: 'Performance metrics logged successfully' };
      // OpenOrdinals API Core Functions
      case 'ooapi_set_id':
        ooAPI.setId(args.id);
        return { success: true, message: `ID set to: ${args.id}` };
      case 'ooapi_get_id':
        return { id: ooAPI.getId() };
      case 'ooapi_set_type':
        ooAPI.setType(args.type);
        return { success: true, message: `Type set to: ${args.type}` };
      case 'ooapi_get_type':
        return { type: ooAPI.getType() };
      case 'ooapi_set_metadata':
        ooAPI.setMetadata(args.metadata);
        return { success: true, message: 'Metadata set successfully' };
      case 'ooapi_get_metadata':
        return await ooAPI.getMetadata(args.id);
      case 'ooapi_get_request_params':
        return { params: ooAPI.getRequestParams() };
      // Asset Management Functions
      case 'ooapi_add_asset':
        assetManager.addAsset(args);
        return { success: true, message: `Asset added: ${args.name}` };
      case 'ooapi_get_asset':
        const asset = assetManager.getAsset(args.asset_id);
        return asset ? { asset } : { error: 'Asset not found' };
      case 'ooapi_get_assets':
        return { assets: assetManager.getAssets() };
      case 'ooapi_remove_asset':
        const removed = assetManager.removeAsset(args.asset_id);
        return { success: removed, message: removed ? 'Asset removed' : 'Asset not found' };
      case 'ooapi_clear_assets':
        assetManager.clearAssets();
        return { success: true, message: 'All assets cleared' };
      // Trait Management Functions
      case 'ooapi_add_trait':
        traitManager.addTrait(args);
        return { success: true, message: `Trait added: ${args.name} = ${args.value}` };
      case 'ooapi_get_trait':
        const trait = traitManager.getTrait(args.trait_name);
        return trait ? { trait } : { error: 'Trait not found' };
      case 'ooapi_get_traits':
        return { traits: traitManager.getTraits() };
      case 'ooapi_remove_trait':
        const traitRemoved = traitManager.removeTrait(args.trait_name);
        return { success: traitRemoved, message: traitRemoved ? 'Trait removed' : 'Trait not found' };
      case 'ooapi_clear_traits':
        traitManager.clearTraits();
        return { success: true, message: 'All traits cleared' };
      // Composition Management Functions
      case 'ooapi_add_composition':
        compositionManager.addComposition(args);
        return { success: true, message: `Composition added: ${args.name}` };
      case 'ooapi_get_composition':
        const composition = compositionManager.getComposition(args.composition_id);
        return composition ? { composition } : { error: 'Composition not found' };
      case 'ooapi_get_compositions':
        return { compositions: compositionManager.getCompositions() };
      case 'ooapi_remove_composition':
        const compositionRemoved = compositionManager.removeComposition(args.composition_id);
        return { success: compositionRemoved, message: compositionRemoved ? 'Composition removed' : 'Composition not found' };
      case 'ooapi_clear_compositions':
        compositionManager.clearCompositions();
        return { success: true, message: 'All compositions cleared' };
      // Variant Management Functions
      case 'ooapi_add_variant':
        variantManager.addVariant(args);
        return { success: true, message: `Variant added: ${args.name}` };
      case 'ooapi_get_variant':
        const variant = variantManager.getVariant(args.variant_id);
        return variant ? { variant } : { error: 'Variant not found' };
      case 'ooapi_get_variants':
        return { variants: variantManager.getVariants() };
      case 'ooapi_remove_variant':
        const variantRemoved = variantManager.removeVariant(args.variant_id);
        return { success: variantRemoved, message: variantRemoved ? 'Variant removed' : 'Variant not found' };
      case 'ooapi_clear_variants':
        variantManager.clearVariants();
        return { success: true, message: 'All variants cleared' };
      case 'ooapi_set_displayed_variant':
        await variantManager.setDisplayedVariant(args.variant_id);
        return { success: true, message: `Displayed variant set to: ${args.variant_id}` };
      case 'ooapi_get_displayed_variant':
        const displayedVariant = variantManager.getDisplayedVariant();
        return displayedVariant ? { variant: displayedVariant } : { message: 'No variant displayed' };
      // Collection Management Functions
      case 'ooapi_add_collection':
        collectionManager.addCollection(args);
        return { success: true, message: `Collection added: ${args.name}` };
      case 'ooapi_get_collection':
        const collection = collectionManager.getCollection(args.collection_id);
        return collection ? { collection } : { error: 'Collection not found' };
      case 'ooapi_get_collections':
        return { collections: collectionManager.getCollections() };
      case 'ooapi_remove_collection':
        const collectionRemoved = collectionManager.removeCollection(args.collection_id);
        return { success: collectionRemoved, message: collectionRemoved ? 'Collection removed' : 'Collection not found' };
      case 'ooapi_clear_collections':
        collectionManager.clearCollections();
        return { success: true, message: 'All collections cleared' };
      // Blockchain Functions
      case 'ooapi_get_block_height':
        return await ooAPI.getBlockHeight(args.base_url);
      case 'ooapi_get_block_time':
        return await ooAPI.getBlockTime(args.base_url);
      case 'ooapi_get_inscription':
        return await ooAPI.getInscription(args.inscription_id, args.base_url);
      case 'ooapi_get_oomd':
        return await ooAPI.getOOMD(args.inscription_id, args.base_url);
      case 'ooapi_get_all':
        return await ooAPI.getAll(args.inscription_id, args.base_url);
      case 'ooapi_get_sat_at':
        return await ooAPI.getSatAt(args.sat, args.index, args.base_url);
      case 'ooapi_get_latest_id':
        return await ooAPI.getLatestId(args.id);
      case 'ooapi_get_latest_path':
        return await ooAPI.getLatestPath();
      // Utility Functions
      case 'ooapi_cached':
        // This would need a proper implementation of the cached function
        return { success: true, message: 'Cached function created (placeholder)' };
      case 'ooapi_is_ordinal_api_extensions_available':
        return { available: ooAPI.isOrdinalAPIExtensionsAvailable() };
      case 'ooapi_get_ordinal_api_from_iframe':
        // This would need a proper iframe element reference
        return { error: 'Iframe API extraction not implemented in server context' };
      case 'ooapi_ready':
        ooAPI.ready();
        return { success: true, message: 'OpenOrdinals API marked as ready' };
      // OpenOrdinals Bootstrap Functions
      case 'oobs_bootstrap':
        return await bootstrapOrdinal(args.options);
      case 'oobs_bootstrap_mode_0':
        return await bootstrapMode0(args.inscription_id);
      case 'oobs_bootstrap_mode_1':
        return await bootstrapMode1(args.inscription_id, args.data);
      case 'oobs_bootstrap_mode_2':
        return await bootstrapMode2(args.inscription_id, args.data);
      case 'oobs_bootstrap_mode_3':
        return await bootstrapMode3(args.sat, args.index, args.data);
      case 'oobs_bootstrap_mode_4':
        return await bootstrapMode4(args.sat, args.data);
      case 'oobs_load_resources':
        return await loadBootstrapResources(args.resources);
      case 'oobs_load_oo_modules':
        return await loadOpenOrdinalModules(args.modules);
      case 'oobs_get_bootstrap_options':
        return getBootstrapOptions();
      case 'oobs_set_bootstrap_options':
        return setBootstrapOptions(args);
      case 'oobs_create_bootstrap_resource':
        return createBootstrapResource(args);
      case 'oobs_get_bootstrap_modes':
        return getBootstrapModes();
      case 'oobs_validate_bootstrap_options':
        return validateBootstrapOptions(args.options);
      
      // Bitcoin Price Tool Handlers
      case 'get_bitcoin_price':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_bitcoin_price', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Price Data:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching Bitcoin price: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'get_bitcoin_multi_currency_prices':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_bitcoin_multi_currency_prices', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Multi-Currency Prices:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching multi-currency Bitcoin prices: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'get_bitcoin_historical_data':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_bitcoin_historical_data', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Historical Data:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching Bitcoin historical data: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'get_bitcoin_price_by_date_range':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_bitcoin_price_by_date_range', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Price by Date Range:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching Bitcoin price by date range: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'get_global_crypto_market_data':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_global_crypto_market_data', args);
          return {
            content: [
              {
                type: "text",
                text: `Global Crypto Market Data:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching global crypto market data: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'check_bitcoin_price_alert':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('check_bitcoin_price_alert', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Price Alert:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error checking Bitcoin price alert: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      case 'get_bitcoin_market_summary':
        try {
          const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
          const result = await bitcoinPriceManager.handleBitcoinPriceTool('get_bitcoin_market_summary', args);
          return {
            content: [
              {
                type: "text",
                text: `Bitcoin Market Summary:\n${JSON.stringify(result, null, 2)}`,
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching Bitcoin market summary: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          };
        }
      
      // OpenOrdinals Stitch Tool Handlers
      case 'stitch_ordinals_data_url':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchDataUrl(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      case 'stitch_ordinals_string':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchString(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      case 'stitch_ordinals_array_buffer':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchArrayBuffer(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      case 'stitch_ordinals_by_sat':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchBySat(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      case 'stitch_ordinals_by_parent':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchByParent(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      case 'stitch_ordinals_by_metadata':
        try {
          const stitchHandlers = createStitchMCPHandlers();
          const result = await stitchHandlers.handleStitchByMetadata(args);
          return result;
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
      
      // OpenOrdinals Metadata Tools
      default:
        // Check if it's a metadata tool
        const metadataManager = createMetadataMCPToolsManager();
        const metadataTools = getMetadataMCPTools();
        const metadataToolNames = metadataTools.map(tool => tool.name);
        
        if (metadataToolNames.includes(toolName)) {
          try {
            const result = await metadataManager.handleMetadataTool(toolName, args);
            return result;
          } catch (error) {
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
          }
        }
        
        // Check if it's a Bitcoin price tool
        const bitcoinPriceManager = createBitcoinPriceMCPToolsManager();
        const bitcoinPriceToolNames = bitcoinPriceMCPTools.map(tool => tool.name);
        
        if (bitcoinPriceToolNames.includes(toolName)) {
          try {
            const result = await bitcoinPriceManager.handleBitcoinPriceTool(toolName, args);
            return result;
          } catch (error) {
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
          }
        }
        
        console.error(`Unknown tool: ${toolName}`);
        throw new Error(`Unknown tool: ${toolName}`);
    }
  } else {
    throw new Error(`Unknown method: ${request.method}`);
  }
}

// OpenOrdinals Bootstrap Function Implementations
let bootstrapOptions = {
  mode: 0,
  id: null,
  sat: null,
  index: -1,
  data: null,
  resources: {},
  modules: {}
};

async function bootstrapOrdinal(options) {
  try {
    console.log('Bootstrapping ordinal with options:', options);
    
    // Set bootstrap options
    bootstrapOptions = { ...bootstrapOptions, ...options };
    
    // Simulate bootstrap process
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      success: true,
      message: 'Bootstrap process completed successfully',
      options: bootstrapOptions
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function bootstrapMode0(inscriptionId) {
  try {
    console.log(`Bootstrap Mode 0: Loading metadata for inscription ${inscriptionId}`);
    
    // Simulate loading metadata
    const metadata = {
      bootstrap: {
        mode: 4,
        sat: 156280470238361,
        data: {}
      }
    };
    
    return {
      success: true,
      message: 'Mode 0: Metadata loaded successfully',
      metadata: metadata
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function bootstrapMode1(inscriptionId, data = {}) {
  try {
    console.log(`Bootstrap Mode 1: Loading inscription ${inscriptionId}`);
    
    // Simulate loading specific inscription
    const inscription = {
      id: inscriptionId,
      content: 'ES-Module/JavaScript content',
      data: data
    };
    
    return {
      success: true,
      message: 'Mode 1: Inscription loaded successfully',
      inscription: inscription
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function bootstrapMode2(inscriptionId, data = {}) {
  try {
    console.log(`Bootstrap Mode 2: Loading latest inscription for ID ${inscriptionId}`);
    
    // Simulate resolving to latest inscription
    const latestInscription = {
      id: inscriptionId,
      latestId: `${inscriptionId}_latest`,
      content: 'Latest ES-Module/JavaScript content',
      data: data
    };
    
    return {
      success: true,
      message: 'Mode 2: Latest inscription loaded successfully',
      inscription: latestInscription
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function bootstrapMode3(sat, index, data = {}) {
  try {
    console.log(`Bootstrap Mode 3: Loading inscription at SAT ${sat}, index ${index}`);
    
    // Simulate loading inscription at specific SAT and index
    const inscription = {
      sat: sat,
      index: index,
      content: 'ES-Module/JavaScript content at specific index',
      data: data
    };
    
    return {
      success: true,
      message: 'Mode 3: Inscription at SAT index loaded successfully',
      inscription: inscription
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function bootstrapMode4(sat, data = {}) {
  try {
    console.log(`Bootstrap Mode 4: Loading latest inscription for SAT ${sat}`);
    
    // Simulate loading latest inscription for SAT
    const latestInscription = {
      sat: sat,
      latestId: `sat_${sat}_latest`,
      content: 'Latest ES-Module/JavaScript content for SAT',
      data: data
    };
    
    return {
      success: true,
      message: 'Mode 4: Latest inscription for SAT loaded successfully',
      inscription: latestInscription
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function loadBootstrapResources(resources) {
  try {
    console.log('Loading bootstrap resources:', resources);
    
    const loadedResources = {};
    
    for (const [name, resource] of Object.entries(resources)) {
      if (resource.id) {
        loadedResources[name] = `data:text/javascript;base64,${Buffer.from(`// Resource loaded by ID: ${resource.id}`).toString('base64')}`;
      } else if (resource.sat) {
        const index = resource.index || -1;
        loadedResources[name] = `data:text/javascript;base64,${Buffer.from(`// Resource loaded by SAT: ${resource.sat}, index: ${index}`).toString('base64')}`;
      }
    }
    
    return {
      success: true,
      message: 'Resources loaded successfully',
      resources: loadedResources
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function loadOpenOrdinalModules(modules) {
  try {
    console.log('Loading OpenOrdinal modules:', modules);
    
    const loadedModules = {};
    
    if (modules.api) {
      loadedModules.ooAPI = {
        getId: () => 'bootstrap_id',
        setType: (type) => console.log(`Type set to: ${type}`),
        getMetadata: (id) => ({ id, metadata: 'bootstrap_metadata' })
      };
    }
    
    return {
      success: true,
      message: 'OpenOrdinal modules loaded successfully',
      modules: loadedModules
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

function getBootstrapOptions() {
  return {
    success: true,
    options: bootstrapOptions
  };
}

function setBootstrapOptions(args) {
  try {
    bootstrapOptions = { ...bootstrapOptions, ...args };
    return {
      success: true,
      message: 'Bootstrap options updated successfully',
      options: bootstrapOptions
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

function createBootstrapResource(args) {
  try {
    const resource = {
      id: args.id || null,
      sat: args.sat || null,
      index: args.index || -1
    };
    
    return {
      success: true,
      message: 'Bootstrap resource created successfully',
      resource: resource
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

function getBootstrapModes() {
  return {
    success: true,
    modes: {
      0: {
        name: 'LoadByMetadataOptionsAndBoot',
        description: 'Load inscription metadata to pass options to bootstrapper'
      },
      1: {
        name: 'LoadByInscriptionIdAndBoot',
        description: 'Load specific ES-Module/JavaScript from hardcoded inscription ID'
      },
      2: {
        name: 'LoadLatestByInscriptionIdAndBoot',
        description: 'Load latest inscription for given inscription ID'
      },
      3: {
        name: 'LoadIndexBySatAndBoot',
        description: 'Load specific inscription at given SAT and index'
      },
      4: {
        name: 'LoadLatestBySatAndBoot',
        description: 'Load latest inscription for given SAT'
      }
    }
  };
}

function validateBootstrapOptions(options) {
  try {
    const errors = [];
    
    if (options.mode !== undefined && (options.mode < 0 || options.mode > 4)) {
      errors.push('Mode must be between 0 and 4');
    }
    
    if (options.index !== undefined && options.index < -1) {
      errors.push('Index must be -1 or greater');
    }
    
    return {
      success: errors.length === 0,
      message: errors.length === 0 ? 'Options are valid' : 'Options validation failed',
      errors: errors,
      options: options
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Create startup banner
function createStartupBanner() {
  const banner = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║  ██████╗ ██████╗ ███████╗███╗   ██╗ ██████╗ ██████╗ ██╗███╗   ██╗ █████╗ ██╗   ║
║ ██╔═══██╗██╔══██╗██╔════╝████╗  ██║██╔═══██╗██╔══██╗██║████╗  ██║██╔══██╗╚██╗ ██╔╝║
║ ██║   ██║██████╔╝█████╗  ██╔██╗ ██║██║   ██║██║  ██║██║██╔██╗ ██║███████║ ╚████╔╝ ║
║ ██║   ██║██╔═══╝ ██╔══╝ ██║╚██╗██║██║   ██║██║  ██║██║██║╚██╗██║██╔══██║  ╚██╔╝  ║
║ ╚██████╔╝██║     ███████╗██║ ╚████║╚██████╔╝██████╔╝██║██║ ╚████║██║  ██║   ██║   ║
║  ╚═════╝ ╚═╝     ╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚═════╝ ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝   ╚═╝   ║
║                                                                              ║
║  ███╗   ███╗ ██████╗██████╗     ██████╗ ██████╗ ███████╗██████╗ ██╗███████╗██╗   ██╗║
║  ████╗ ████║██╔════╝██╔══██╗   ██╔══██╗██╔══██╗██╔════╝██╔══██╗██║██╔════╝╚██╗ ██╔╝║
║  ██╔████╔██║██║     ██████╔╝   ██████╔╝██████╔╝█████╗  ██║  ██║██║█████╗   ╚████╔╝ ║
║  ██║╚██╔╝██║██║     ██╔═══╝   ██╔═══╝ ██╔══██╗██╔══╝  ██║  ██║██║██╔══╝    ╚██╔╝  ║
║  ██║ ╚═╝ ██║╚██████╗██║       ██║     ██║  ██║███████╗██████╔╝██║███████╗   ██║   ║
║  ╚═╝     ╚═╝ ╚═════╝╚═╝       ╚═╝     ╚═╝  ╚═╝╚══════╝╚═════╝ ╚═╝╚══════╝   ╚═╝   ║
║                                                                              ║
║  ═══════════════════════════════════════════════════════════════════════════ ║
║                                                                              ║
║  🚀 OPEN ORDINAL MCP SERVER v0.1.0                                          ║
║  🔗 Model Context Protocol Server                                            ║
║  🌐 HTTP Bridge Server                                                       ║
║  📊 97+ Tools | 11 Categories | 5 Layouts                                   ║
║                                                                              ║
║  ═══════════════════════════════════════════════════════════════════════════ ║
║                                                                              ║
║  🛠️  TOOL CATEGORIES:                                                       ║
║     • Smart Tools (Sequential Thinking, Context7, Web Search)                ║
║     • File Tools (Read, Write, Search, Management)                          ║
║     • Git Tools (Status, Commit, Branch, History)                           ║
║     • OpenOrdinals API (46 Functions)                                       ║
║     • Bootstrap Tools (13 Functions)                                        ║
║     • Stitch Tools (6 Functions)                                             ║
║     • Metadata Tools (25 Functions)                                            ║
║     • Bitcoin Price Tools (7 Functions)                                     ║
║                                                                              ║
║  ═══════════════════════════════════════════════════════════════════════════ ║
║                                                                              ║
║  🎨 FEATURES:                                                                ║
║     • Retro 80s Terminal Interface                                           ║
║     • Tool Pagination (9 per page)                                          ║
║     • Multiple Layout Options                                               ║
║     • Draggable & Resizable Panels                                           ║
║     • Real-time Bitcoin Price Data                                           ║
║     • Ordinal Metadata Management                                            ║
║     • Sprite Loading & Aseprite Integration                                  ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
`;
  return banner;
}

// Start the MCP server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  // Display startup banner
  console.log(createStartupBanner());
  console.log("🟢 MCP Server: ONLINE");
  
  // Start HTTP server for frontend
  const port = 3001;
  httpServer.listen(port, () => {
    console.log(`🌐 HTTP Bridge: http://localhost:${port}`);
    console.log("🎯 Ready for connections!");
    console.log("═══════════════════════════════════════════════════════════════");
  });
}

main().catch(console.error);