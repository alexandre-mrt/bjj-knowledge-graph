# Night Shift Enriched Spec — 2026-03-26 (Phase 2)

## Original Spec
BJJ Knowledge Graph Phase 2: Graph Physics, Interactions & Video Integration

### Stack
- TypeScript + Vite + D3.js v7
- Bun (package manager), Biome (linter)

### What to Improve

#### 1. Research Graph Physics Best Practices
- D3.js force simulation tuning (charge, link distance, collision, velocity decay)
- Force-directed graph aesthetics (spacing, edge bundling, label readability)
- Interactive UX patterns (hover, selection, transitions)
- Node overlap and label collision prevention
- Cluster-based layouts (category grouping)
- Smooth physics (damping, centering, gravity wells)

#### 2. Graph Physics & Interactions
**Physics:** cluster forces, collision detection, link distance proportional to strength, velocity decay, alpha decay tuning
**Interactions:** hover glow + size increase + connected edges highlight, edge hover shows technique list, click = zoom + pan + sidebar, double-click = neighborhood focus (dimmed), smooth layout toggle, precise drag, selection state persistence, shift+click multi-select
**Visuals:** edge thickness by technique count, curved edges (bidirectional), subtle animated particles on edges, node pulse on hover, dynamic label placement, cluster background shapes, better arrows

#### 3. YouTube Video Integration
Find real YouTube videos with timestamps for EVERY technique. Add videoUrl field. UI: embedded iframe player in sidebar + open in new tab option. Show video thumbnail.

#### 4. Puppeteer QA (3+ iterations)

## Clarifications from Pre-flight

### Videos
- Both: embedded iframe player in sidebar AND option to open in YouTube new tab
- Prioritize quality instructionals from known coaches
- Timestamp to exact technique demonstration when possible

### Zoom/Neighborhood
- Double-click on node: dimmed opacity for non-connected nodes (NOT hidden)
- Camera stays at current zoom, just visual dimming

### Edge Particles
- Subtle and elegant: small dots moving gently, visible but discreet
- Direction: sweep = bottom to top, pass = top to bottom, submission = stays at position

### Priorities (NO tradeoffs)
- Graph physics must FEEL smooth, responsive, beautiful
- Videos for every technique (181 techniques)
- All interactions polished
- 3+ QA iterations

### Do NOT
- Mention Claude/AI anywhere
- Break existing features (filters, search, flow mode, notes)
- Write .md files in French
