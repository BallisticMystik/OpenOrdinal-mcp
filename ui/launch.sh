#!/bin/bash

# Open Ordinal MCP Server - Condor CLI Launcher
# Retro 80s pixelated command-line interface

echo "🚀 Starting Open Ordinal MCP Server - Condor CLI..."
echo ""

# Check if Python is available
if command -v python3 &> /dev/null; then
    echo "🐍 Using Python 3 CLI interface..."
    python3 condor_cli.py
elif command -v python &> /dev/null; then
    echo "🐍 Using Python CLI interface..."
    python condor_cli.py
else
    echo "❌ Python not found. Using web interface instead..."
    echo "🌐 Opening web interface..."
    
    # Try to open the HTML file
    if command -v xdg-open &> /dev/null; then
        xdg-open condor-cli.html
    elif command -v open &> /dev/null; then
        open condor-cli.html
    elif command -v start &> /dev/null; then
        start condor-cli.html
    else
        echo "Please open condor-cli.html in your web browser"
    fi
fi
