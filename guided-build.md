# 🚀 Open Ordinal MCP Server - Guided Build Mode

Welcome to the **Guided Build Mode**! This will walk you through setting up your Open Ordinal MCP Server step by step, with automated scripts to make everything easy.

## 🎯 What You'll Build

By the end of this guide, you'll have:
- ✅ A fully functional Open Ordinal MCP Server
- ✅ 38+ powerful tools for ordinal development
- ✅ Game sprite loading capabilities
- ✅ Complete documentation
- ✅ Ready-to-use examples

## 📋 Prerequisites

Before we start, make sure you have:
- **Node.js** (version 18 or higher)
- **Bun** (recommended) or npm
- **Git** (for version control)
- **A code editor** (VS Code recommended)

## 🚀 Step 1: Project Setup

### 1.1 Create Project Directory
```bash
mkdir open-ordinal-mcp-server
cd open-ordinal-mcp-server
```

### 1.2 Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: Open Ordinal MCP Server"
```

### 1.3 Create Project Structure
```bash
mkdir docs
mkdir examples
mkdir types
```

## 🛠️ Step 2: Install Dependencies

### 2.1 Initialize Package
```bash
bun init
```

### 2.2 Install MCP Dependencies
```bash
bun add @modelcontextprotocol/sdk
```

### 2.3 Install Development Dependencies
```bash
bun add -d @types/bun typescript
```

## 📝 Step 3: Create Core Files

### 3.1 Package.json Configuration
```json
{
  "name": "open-ordinal-mcp",
  "module": "index.ts",
  "type": "module",
  "scripts": {
    "start": "bun index.ts",
    "dev": "bun --watch index.ts",
    "build": "bun build index.ts --outdir dist",
    "test": "bun test"
  },
  "devDependencies": {
    "@types/bun": "latest"
  },
  "peerDependencies": {
    "typescript": "^5.0.0"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^0.5.0"
  }
}
```

### 3.2 TypeScript Configuration
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "strict": true,
    "skipLibCheck": true
  }
}
```

## 🎮 Step 4: Create Sprite Loader Types

### 4.1 Create Types Directory
```bash
mkdir types
```

### 4.2 Create SpriteLoader Types
```typescript
// types/SpriteLoader.ts
export enum SpritePose {
  IDLE = 'idle',
  ATTACK = 'attack',
  BLOCK = 'block'
}

export enum SpriteLoadState {
  LOADING = 'loading',
  LOADED = 'loaded',
  ERROR = 'error',
  FALLBACK = 'fallback'
}

export interface SpriteData {
  id: string;
  pose: SpritePose;
  url: string;
  width: number;
  height: number;
  state: SpriteLoadState;
  cached: boolean;
}

export interface SpriteSet {
  unitId: string;
  ordinalId: string;
  sprites: Map<SpritePose, SpriteData>;
  isComplete: boolean;
  loadStartTime: number;
  loadEndTime: number;
  totalLoadTime: number;
}
```

## 🔧 Step 5: Create MCP Server

### 5.1 Main Server File
```typescript
// index.ts
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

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
      // ... (all other tools from the main implementation)
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "get_ordinal_info":
      return {
        content: [
          {
            type: "text",
            text: `Getting info for ordinal: ${args.inscription_id}`,
          },
        ],
      };
    // ... (all other tool handlers)
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Start the MCP server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("Open Ordinal MCP server started");
}

main().catch(console.error);
```

## 📚 Step 6: Create Documentation

### 6.1 Create Documentation Files
```bash
# Create all documentation files
touch docs/README.md
touch docs/commands.md
touch docs/quick-reference.md
touch docs/user-guide.md
touch docs/explainer.md
touch docs/metadata.md
touch docs/api.md
touch docs/bootstrap.md
touch docs/stitch.md
```

### 6.2 Copy Documentation Content
Copy the content from the existing documentation files into the new files.

## 🧪 Step 7: Create Examples

### 7.1 Basic Usage Example
```typescript
// examples/basic-usage.ts
import { OrdinalSpriteLoader } from '../SpriteLoader.js';

async function basicExample() {
  const loader = new OrdinalSpriteLoader();
  
  try {
    // Load a sprite from an ordinal
    const spriteSet = await loader.loadSpriteSet(
      '12345i0', // inscription ID
      'warrior_001' // unit ID
    );
    
    console.log('Sprite loaded:', spriteSet);
  } catch (error) {
    console.error('Failed to load sprite:', error);
  }
}

basicExample();
```

### 7.2 MCP Server Example
```typescript
// examples/mcp-server-example.ts
// This shows how to use the MCP server with different tools

async function mcpExample() {
  // Example of using the MCP server tools
  const tools = [
    'get_ordinal_info',
    'search_ordinals',
    'load_ordinal_sprite',
    'create_ordinal_metadata'
  ];
  
  console.log('Available tools:', tools);
}
```

## 🚀 Step 8: Create Build Scripts

### 8.1 Build Script
```bash
#!/bin/bash
# scripts/build.sh

echo "🚀 Building Open Ordinal MCP Server..."

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build TypeScript
echo "🔨 Building TypeScript..."
bun build index.ts --outdir dist

# Copy documentation
echo "📚 Copying documentation..."
cp -r docs dist/

# Copy examples
echo "🎮 Copying examples..."
cp -r examples dist/

echo "✅ Build complete!"
echo "📁 Output directory: dist/"
```

### 8.2 Development Script
```bash
#!/bin/bash
# scripts/dev.sh

echo "🔧 Starting development mode..."

# Watch for changes and restart
bun --watch index.ts
```

### 8.3 Test Script
```bash
#!/bin/bash
# scripts/test.sh

echo "🧪 Running tests..."

# Run basic functionality tests
bun test

echo "✅ Tests complete!"
```

## 🎯 Step 9: Create Setup Script

### 9.1 Complete Setup Script
```bash
#!/bin/bash
# scripts/setup.sh

echo "🚀 Setting up Open Ordinal MCP Server..."

# Check prerequisites
echo "🔍 Checking prerequisites..."

# Check for Bun
if ! command -v bun &> /dev/null; then
    echo "❌ Bun not found. Please install Bun first."
    echo "   Visit: https://bun.sh"
    exit 1
fi

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    echo "   Visit: https://nodejs.org"
    exit 1
fi

echo "✅ Prerequisites check passed!"

# Create project structure
echo "📁 Creating project structure..."
mkdir -p docs examples types scripts

# Initialize package.json
echo "📦 Initializing package.json..."
bun init -y

# Install dependencies
echo "📦 Installing dependencies..."
bun add @modelcontextprotocol/sdk
bun add -d @types/bun typescript

# Create configuration files
echo "⚙️ Creating configuration files..."

# Create tsconfig.json
cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "strict": true,
    "skipLibCheck": true
  }
}
EOF

# Create .gitignore
cat > .gitignore << EOF
node_modules/
dist/
*.log
.DS_Store
.env
EOF

# Make scripts executable
chmod +x scripts/*.sh

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Run: ./scripts/build.sh"
echo "2. Run: ./scripts/dev.sh"
echo "3. Check docs/ for documentation"
echo "4. Check examples/ for usage examples"
```

## 🎮 Step 10: Create Quick Start Guide

### 10.1 Quick Start Script
```bash
#!/bin/bash
# scripts/quick-start.sh

echo "🚀 Quick Start: Open Ordinal MCP Server"
echo ""

# Run setup
echo "📦 Setting up project..."
./scripts/setup.sh

# Build project
echo "🔨 Building project..."
./scripts/build.sh

# Start development server
echo "🎮 Starting development server..."
echo "Press Ctrl+C to stop"
./scripts/dev.sh
```

## 📋 Step 11: Create README

### 11.1 Project README
```markdown
# 🚀 Open Ordinal MCP Server

A powerful toolkit for Bitcoin Ordinal development with 38+ tools for everything from basic ordinal lookups to advanced game development.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd open-ordinal-mcp-server

# Run the guided setup
./scripts/setup.sh

# Start development
./scripts/dev.sh
```

## 🛠️ Available Scripts

- `./scripts/setup.sh` - Complete project setup
- `./scripts/build.sh` - Build the project
- `./scripts/dev.sh` - Start development mode
- `./scripts/test.sh` - Run tests
- `./scripts/quick-start.sh` - Complete quick start

## 📚 Documentation

- [User Guide](docs/user-guide.md) - Complete user guide
- [Commands](docs/commands.md) - Technical command reference
- [Quick Reference](docs/quick-reference.md) - Quick lookup tables
- [Explainer](docs/explainer.md) - What is this and why use it

## 🎮 Examples

- [Basic Usage](examples/basic-usage.ts) - Simple examples
- [MCP Server](examples/mcp-server-example.ts) - MCP server usage

## 🔧 Development

```bash
# Install dependencies
bun install

# Start development
bun run dev

# Build for production
bun run build
```

## 📞 Support

Check the documentation in the `docs/` folder for detailed information about all available tools and features.
```

## 🎯 Step 12: Final Verification

### 12.1 Verification Script
```bash
#!/bin/bash
# scripts/verify.sh

echo "🔍 Verifying Open Ordinal MCP Server setup..."

# Check if all files exist
required_files=(
  "index.ts"
  "SpriteLoader.ts"
  "package.json"
  "tsconfig.json"
  "docs/README.md"
  "docs/user-guide.md"
  "docs/commands.md"
  "examples/basic-usage.ts"
)

for file in "${required_files[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file exists"
  else
    echo "❌ $file missing"
  fi
done

# Check if scripts are executable
scripts=(
  "scripts/setup.sh"
  "scripts/build.sh"
  "scripts/dev.sh"
  "scripts/test.sh"
  "scripts/quick-start.sh"
  "scripts/verify.sh"
)

for script in "${scripts[@]}"; do
  if [ -x "$script" ]; then
    echo "✅ $script is executable"
  else
    echo "❌ $script is not executable"
  fi
done

echo "🎯 Verification complete!"
```

## 🎉 Congratulations!

You now have a complete Open Ordinal MCP Server with:

- ✅ **Guided setup process**
- ✅ **Automated build scripts**
- ✅ **Complete documentation**
- ✅ **Working examples**
- ✅ **Development tools**
- ✅ **38+ powerful tools**

## 🚀 Next Steps

1. **Run the setup**: `./scripts/setup.sh`
2. **Start developing**: `./scripts/dev.sh`
3. **Read the docs**: Check `docs/` folder
4. **Try examples**: Check `examples/` folder
5. **Build your project**: Use the MCP server tools!

## 📞 Need Help?

- Check the documentation in `docs/`
- Look at examples in `examples/`
- Run `./scripts/verify.sh` to check your setup
- Use the guided build mode for step-by-step help

**Happy coding with Open Ordinal MCP Server! 🚀🎮**
