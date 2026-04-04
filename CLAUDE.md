# BJJ Knowledge Graph

## Overview
Interactive BJJ technique visualization with D3.js force-directed graph, card/list/tree views, learning progress tracking, and optional Supabase cloud sync.

## Stack
- **Runtime**: Vanilla TypeScript (no framework)
- **Visualization**: D3.js 7 (force-directed graph, SVG)
- **Build**: Vite 6
- **Backend**: Supabase (optional, auth + sync)
- **Package manager**: bun
- **Linter**: Biome
- **Deployment**: Vercel (static SPA)

## Structure
```
src/
  main.ts              — Entry point, wires all modules
  types.ts             — All shared types + constants (THEME, COLORS)
  data-loader.ts       — Fetches JSON, maps snake_case to camelCase
  graph/               — D3 force graph (core, physics, visuals, interactions)
  views/               — Alternative views (list, tree, cards, view-switcher)
  ui/                  — UI components (sidebar, search, filters, legend, minimap, learning-panel, flow-mode)
  ui/mobile/           — Mobile-specific components (bottom-sheet, bottom-nav, search-overlay)
  learning/            — Learning engine (store, engine, prerequisites)
  supabase/            — Auth, sync, client
  utils/               — Utilities (mobile detection)
data/                  — JSON data files (positions, techniques, transitions)
```

## Commands
- `bun run dev` — Start dev server
- `bun run build` — Production build
- `bun run lint` — Biome check + fix
- `bun run preview` — Preview production build

## Key Patterns
- Views render into `#graph-container` via `view-switcher.ts`
- Sidebar shows position/technique details (desktop: right panel, mobile: bottom sheet)
- Filters emit changes via callback chain: filters.ts -> view-switcher.ts -> active view
- Data flows: JSON files -> data-loader -> GraphData -> views/graph
- Learning state in localStorage, optional Supabase cloud sync

## Mobile
- Breakpoint: 768px
- Mobile detection: `src/utils/mobile.ts` (matchMedia + touch)
- D3 graph hidden on mobile, card view as default
- Bottom sheet replaces sidebar, bottom nav replaces toolbar
