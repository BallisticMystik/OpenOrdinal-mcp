#!/bin/bash

echo "🚀 Setting up Open Ordinal MCP Server..."
echo ""

# Check prerequisites
echo "🔍 Checking prerequisites..."

# Check for Bun
if ! command -v bun &> /dev/null; then
    echo "❌ Bun not found. Please install Bun first."
    echo "   Visit: https://bun.sh"
    exit 1
fi

# Check for Node.js (optional - Bun can handle most cases)
if ! command -v node &> /dev/null; then
    echo "⚠️  Node.js not found, but Bun can handle most cases."
    echo "   If you encounter issues, install Node.js from: https://nodejs.org"
fi

echo "✅ Prerequisites check passed!"

# Create project structure
echo "📁 Creating project structure..."
mkdir -p docs examples types scripts

# Initialize package.json if it doesn't exist
if [ ! -f "package.json" ]; then
    echo "📦 Initializing package.json..."
    bun init -y
fi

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
