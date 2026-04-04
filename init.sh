#!/bin/bash
# Night Shift init script — BJJ Knowledge Graph Mobile
set -e

echo "=== BJJ Knowledge Graph — Init ==="

# Install dependencies
echo "Installing dependencies..."
bun install

# Build
echo "Building..."
bun run build

# Lint
echo "Linting..."
bunx biome check --write .

echo "=== Init complete ==="
