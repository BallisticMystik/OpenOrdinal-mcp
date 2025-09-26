#!/bin/bash

echo "🔧 Starting Open Ordinal MCP Server in development mode..."
echo "Press Ctrl+C to stop"
echo ""

# Check if index.ts exists
if [ ! -f "index.ts" ]; then
    echo "❌ index.ts not found. Please run ./scripts/setup.sh first."
    exit 1
fi

# Start development server with watch mode
bun --watch index.ts
