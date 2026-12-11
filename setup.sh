#!/usr/bin/env bash
set -euo pipefail

echo "Installing explainer-engine Node dependencies..."
(cd engine && npm install)

echo "Installing Playwright Chromium browser..."
(cd engine && npx playwright install chromium)

echo "Checking FFmpeg & Python3..."
command -v ffmpeg >/dev/null 2>&1 || echo "WARNING: ffmpeg not found. Install via: brew install ffmpeg (macOS) or sudo apt install ffmpeg (Ubuntu/Debian)."
command -v python3 >/dev/null 2>&1 || echo "WARNING: python3 not found."

echo "Setup complete! Test-render QA stills with:"
echo "  node engine/render.js templates/style3-full-3d-cutaway --scale 0.6667 --stills 2.20,9.55,14.50,14.85,16.90"
