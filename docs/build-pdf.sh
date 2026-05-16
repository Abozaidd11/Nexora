#!/usr/bin/env bash
# Build the Nexora Commerce submission PDF.
#
# Pipeline:
#   1. (first run only) Install Node deps in this directory.
#   2. Pre-render every ```mermaid``` block to an SVG via @mermaid-js/mermaid-cli.
#   3. Convert the rewritten Markdown to PDF via `node build-pdf.js`, which uses
#      the md-to-pdf library API (not its CLI — the CLI's listr renderer hangs
#      when stdout is piped) and applies ./pdf-styles.css.
#
# Run from anywhere; the script cd's into its own directory first.
#
# Env overrides:
#   PUPPETEER_EXECUTABLE_PATH=/path/to/chromium  bash build-pdf.sh

set -euo pipefail

cd "$(dirname "$0")"

INPUT="Nexora-Commerce-Project-Submission.md"
BUILD_DIR="_build"
RENDERED_MD="${BUILD_DIR}/Nexora-rendered.md"
OUTPUT_PDF="Nexora-Commerce-Project-Submission.pdf"

printf '\n📚  Nexora Commerce — PDF build\n'
printf '────────────────────────────────────\n'

if [ ! -f "${INPUT}" ]; then
  echo "❌  Source Markdown not found: ${INPUT}"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "📦  Installing dependencies (first run only)..."
  npm install --silent
fi

# 1. Clean and recreate build directory
rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"

# 2. Pre-render Mermaid diagrams to SVG
echo "🎨  Rendering Mermaid diagrams to SVG..."
npx mmdc \
  -i "${INPUT}" \
  -o "${RENDERED_MD}" \
  -e svg \
  -t neutral \
  -b transparent

# 3. Convert rendered Markdown to PDF (via direct md-to-pdf API)
echo "📄  Generating PDF..."
node build-pdf.js

printf '\n✅  Done  →  %s/%s\n\n' "$(pwd)" "${OUTPUT_PDF}"
