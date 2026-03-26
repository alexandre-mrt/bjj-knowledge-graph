# BJJ Knowledge Graph

## Overview
Interactive Brazilian Jiu-Jitsu technique knowledge graph with dual-view visualization (force-directed + hierarchical). Covers both Gi and No-Gi with technique data from legendary practitioners.

## Stack
- TypeScript + Vite + D3.js
- Bun (package manager)
- Biome (linter/formatter)

## Structure
- `data/` — JSON technique/position data
- `src/` — TypeScript source (graph engine, UI components)
- `research/` — Raw research notes

## Dev Commands
- `bun install` — install dependencies
- `bun run dev` — start dev server (Vite)
- `bun run build` — production build
- `bun run lint` — lint + format (Biome)

## Data Model
- Positions: nodes in the graph (guard, mount, side control, etc.)
- Techniques: actions from positions (submissions, sweeps, escapes, passes)
- Transitions: edges connecting positions via techniques
