#!/bin/bash
# Deploy TapeStream to Vercel
# Requires: vercel CLI installed (`npm i -g vercel`)

set -e

echo "🎬 Deploying TapeStream to Vercel..."
echo ""

# Check if vercel is installed
if ! command -v vercel &> /dev/null; then
  echo "❌ Vercel CLI not found. Install with: npm i -g vercel"
  echo "Then run this script again."
  exit 1
fi

# Deploy to production
echo "🚀 Deploying... (this may take a minute)"
vercel --prod

echo ""
echo "✅ Deployed!"
echo ""
echo "💡 Next steps:"
echo "   - Update your AGENT-SERVICES.md link to point here"
echo "   - Add custom domain in Vercel dashboard if desired"
echo "   - Run 'tape-stream/launch.sh' for local development"
