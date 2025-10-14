#!/bin/bash

echo "🧪 Running Open Ordinal MCP Server tests..."

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Please run ./scripts/setup.sh first."
    exit 1
fi

# Check if index.ts exists
if [ ! -f "index.ts" ]; then
    echo "❌ index.ts not found. Please run ./scripts/setup.sh first."
    exit 1
fi

# Run basic syntax check
echo "🔍 Checking TypeScript syntax..."
bun build index.ts --outdir /tmp/test-build --target bun 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✅ TypeScript syntax check passed"
else
    echo "❌ TypeScript syntax check failed"
    exit 1
fi

# Check if MCP server starts without errors
echo "🔍 Testing MCP server startup..."
timeout 5s bun index.ts > /dev/null 2>&1
if [ $? -eq 0 ] || [ $? -eq 124 ]; then
    echo "✅ MCP server starts successfully"
else
    echo "❌ MCP server failed to start"
    exit 1
fi

echo "✅ All tests passed!"
echo ""
echo "🎯 Your Open Ordinal MCP Server is ready to use!"
