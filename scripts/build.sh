#!/bin/bash

echo "🚀 Building Open Ordinal MCP Server..."

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build TypeScript
echo "🔨 Building TypeScript..."
bun build index.ts --outdir dist --target bun

# Copy documentation
echo "📚 Copying documentation..."
cp -r docs dist/ 2>/dev/null || echo "No docs directory found"

# Copy examples
echo "🎮 Copying examples..."
cp -r examples dist/ 2>/dev/null || echo "No examples directory found"

# Copy scripts
echo "🔧 Copying scripts..."
cp -r scripts dist/ 2>/dev/null || echo "No scripts directory found"

# Copy package.json
echo "📦 Copying package.json..."
cp package.json dist/ 2>/dev/null || echo "No package.json found"

echo "✅ Build complete!"
echo "📁 Output directory: dist/"
echo ""
echo "🎯 To start the server:"
echo "cd dist && bun index.js"
