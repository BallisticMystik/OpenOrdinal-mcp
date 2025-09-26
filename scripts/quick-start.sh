#!/bin/bash

echo "🚀 Quick Start: Open Ordinal MCP Server"
echo "========================================"
echo ""

# Run setup
echo "📦 Setting up project..."
./scripts/setup.sh

if [ $? -ne 0 ]; then
    echo "❌ Setup failed. Please check the errors above."
    exit 1
fi

echo ""
echo "🔨 Building project..."
./scripts/build.sh

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi

echo ""
echo "🧪 Running tests..."
./scripts/test.sh

if [ $? -ne 0 ]; then
    echo "❌ Tests failed. Please check the errors above."
    exit 1
fi

echo ""
echo "🎉 Quick start complete!"
echo ""
echo "🎯 Your Open Ordinal MCP Server is ready!"
echo ""
echo "📚 Next steps:"
echo "1. Check docs/ for documentation"
echo "2. Check examples/ for usage examples"
echo "3. Run ./scripts/dev.sh to start development"
echo "4. Run ./scripts/build.sh to build for production"
echo ""
echo "🚀 Happy coding with Open Ordinal MCP Server!"
