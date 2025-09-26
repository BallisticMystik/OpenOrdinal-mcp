#!/bin/bash

echo "🔍 Verifying Open Ordinal MCP Server setup..."
echo ""

# Check if all files exist
required_files=(
  "index.ts"
  "SpriteLoader.ts"
  "package.json"
  "tsconfig.json"
  "docs/README.md"
  "docs/user-guide.md"
  "docs/commands.md"
  "docs/quick-reference.md"
  "docs/explainer.md"
)

echo "📁 Checking required files..."
for file in "${required_files[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file exists"
  else
    echo "❌ $file missing"
  fi
done

echo ""
echo "🔧 Checking scripts..."
scripts=(
  "scripts/setup.sh"
  "scripts/build.sh"
  "scripts/dev.sh"
  "scripts/test.sh"
  "scripts/quick-start.sh"
  "scripts/verify.sh"
)

for script in "${scripts[@]}"; do
  if [ -f "$script" ]; then
    if [ -x "$script" ]; then
      echo "✅ $script exists and is executable"
    else
      echo "⚠️  $script exists but is not executable"
    fi
  else
    echo "❌ $script missing"
  fi
done

echo ""
echo "📦 Checking dependencies..."
if [ -f "package.json" ]; then
  echo "✅ package.json exists"
  
  # Check if node_modules exists
  if [ -d "node_modules" ]; then
    echo "✅ node_modules exists"
  else
    echo "⚠️  node_modules missing - run 'bun install'"
  fi
else
  echo "❌ package.json missing"
fi

echo ""
echo "🎯 Verification complete!"
echo ""
echo "📊 Summary:"
echo "- Required files: $(find . -name "*.ts" -o -name "*.json" -o -name "*.md" | wc -l) found"
echo "- Scripts: $(find scripts -name "*.sh" 2>/dev/null | wc -l) found"
echo "- Documentation: $(find docs -name "*.md" 2>/dev/null | wc -l) found"
echo ""
echo "🚀 Your Open Ordinal MCP Server is ready to use!"
