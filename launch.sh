#!/bin/bash
# TapeStream — local launcher
# Starts a simple HTTP server and opens browser

PORT=3000

echo "📼 Starting TapeStream server on port $PORT..."
echo "📍 Open http://localhost:$PORT in your browser"
echo "Press Ctrl+C to stop"
echo ""

# Try Python 3 first, then fallback
if command -v python3 &> /dev/null; then
  python3 -m http.server $PORT
elif command -v python &> /dev/null; then
  python -m SimpleHTTPServer $PORT
else
  echo "Python not found – please install Python 3 or use 'npx serve'"
  exit 1
fi
