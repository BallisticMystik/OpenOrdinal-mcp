#!/usr/bin/env bash
set -euo pipefail

echo "🔄 Starting Open Ordinal MCP (backend) and opening frontend..."

# Kill anything listening on 3001 (linux/mac)
if command -v lsof >/dev/null 2>&1; then
  if lsof -ti:3001 >/dev/null 2>&1; then
    echo "🧹 Freeing port 3001"
    kill -9 $(lsof -ti:3001) || true
  fi
fi

# Start backend in background
( bun index.ts >/dev/null 2>&1 & echo $! > .mcp_server.pid ) &

echo "🟢 Backend: http://localhost:3001"

# Open browser
if [[ "$OSTYPE" == "darwin"* ]]; then
  open "http://localhost:3001"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:3001" >/dev/null 2>&1 || true
fi

echo "✅ Started."
