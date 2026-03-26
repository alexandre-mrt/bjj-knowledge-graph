## Night Shift Plan — 2026-03-26 (Phase 2)

### Objective
Improve graph physics, interactions, and visuals. Add YouTube video links with timestamps for every technique. Polish with Puppeteer QA.

### Architecture
- Split graph.ts into modules: graph-physics.ts, graph-interactions.ts, graph-visuals.ts
- Add videoUrl field to technique JSON data
- Embedded YouTube iframe in sidebar + new tab option

### Tasks (ordered by dependency)
1. [T1] research-physics — D3 force simulation best practices, cluster layouts, beautiful graph examples
2. [T2] research-videos-gi — Find YouTube URLs with timestamps for gi techniques
3. [T3] research-videos-nogi — Find YouTube URLs with timestamps for no-gi techniques
4. [T4] research-videos-common — Find YouTube URLs with timestamps for common techniques
5. [T5] graph-physics — Refactor + improve simulation (cluster forces, collision, alpha, velocity)
6. [T6] graph-interactions — Hover, click zoom, double-click neighborhood, drag, selection, multi-select
7. [T7] graph-visuals — Curved edges, thickness, particles, pulse, clusters, labels
8. [T8] data-videos — Update JSON with videoUrl fields
9. [T9] video-ui — Iframe player + new tab + thumbnail in sidebar
10. [T10] context-menu — Right-click menu on nodes
11. [T11] qa — Puppeteer QA (3+ cycles)
12. [T12] audit — Code review + security
13. [T13] pr — Push + PR

### Pre-made decisions
- Split graph.ts into sub-modules (too large at 658 lines)
- Embedded YouTube player (iframe) with fallback to new tab
- Subtle particle animations (not flashy)
- Dimmed (not hidden) nodes for neighborhood focus
- Cluster backgrounds as subtle colored regions
