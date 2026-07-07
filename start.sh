#!/bin/bash
# ─────────────────────────────────────
#  Fluid Canvas — Start Local Server
# ─────────────────────────────────────

echo ""
echo "  ╔══════════════════════════════════╗"
echo "  ║       ✦ Fluid Canvas ✦          ║"
echo "  ║   Your spatial knowledge space   ║"
echo "  ╚══════════════════════════════════╝"
echo ""

cd "$(dirname "$0")"

# Check for Node.js
if ! command -v node &> /dev/null; then
  echo "  ✗ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "  ✓ Node.js $(node -v)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "  → Installing dependencies..."
  npm install
fi

# Build if needed
if [ ! -f "dist/index.cjs" ]; then
  echo "  → Building..."
  npm run build
fi

# Initialize database
npx drizzle-kit push 2>/dev/null

echo ""
echo "  ┌──────────────────────────────────────┐"
echo "  │  Canvas:  http://localhost:5000       │"
echo "  │  Data:    ./data.db (SQLite)          │"
echo "  └──────────────────────────────────────┘"
echo ""

# Open browser
if [[ "$OSTYPE" == "darwin"* ]]; then
  open "http://localhost:5000" &
elif command -v xdg-open &> /dev/null; then
  xdg-open "http://localhost:5000" &
fi

echo "  Press Ctrl+C to stop."
echo ""

NODE_ENV=production node dist/index.cjs
