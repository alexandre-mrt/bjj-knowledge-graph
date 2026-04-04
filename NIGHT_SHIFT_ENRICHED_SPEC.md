# Night Shift Enriched Spec — 2026-04-04

## Original spec

Create a fully mobile-optimized version of the BJJ Knowledge Graph app. The app currently works on desktop with D3.js graph, list, tree, and card views. On mobile, the D3 graph is unusable and the UI is not responsive. Make it phone-friendly with the best possible UX for learning BJJ on a phone.

### Current State
- Vanilla TypeScript + D3.js + Vite, deployed on Vercel (prj_DJaKNZQyjaug7EvrZ8gfhSmo2jfc)
- 4 views: Graph (D3 force), List, Tree, Cards
- Sidebar: 380px fixed, overlaps on mobile
- Card view has some responsive CSS but incomplete
- Touch: pinch zoom works on graph, but UX is poor on small screens
- Data: 40+ positions, 400+ techniques, 200+ transitions in JSON files
- Learning engine with localStorage progress tracking
- Supabase optional for cloud sync
- Build: Vite 6, bun, biome
- 32 TypeScript files in src/, 1913 lines CSS

## Clarifications from pre-flight

### Scope
- **Deployment**: Same Vercel project — responsive design auto-activates on small screens
- **D3 Graph on mobile**: Completely hidden. Only Card, List, Tree views + Learning on mobile
- **PWA level**: Full — manifest + service worker + offline JSON caching + install prompt + icons
- **Priority**: Everything is must-have (bottom sheet, cards, list, search, learning, PWA, swipe)
- **Desktop**: Must remain 100% intact — all mobile changes are additive

### Tech decisions
- Stay vanilla TypeScript + D3.js (no React/Vue/framework additions)
- Mobile detection: viewport width (<768px) + matchMedia listener
- Bottom sheet: custom vanilla TS implementation with touch gesture handling
- Service worker: vite-plugin-pwa (Workbox under the hood) for automatic precaching
- CSS: mobile-first media queries, 100dvh, safe-area-inset-*, touch targets 44px min

### Testing
- Build must pass (bun run build)
- Lint must pass (bunx biome check --write .)
- Visual verification on mobile viewports (375px, 390px, 412px)
- Functional QA via Playwright/puppeteer on mobile viewport
- All desktop functionality preserved

### Do NOT
- Don't add React, Vue, or any UI framework
- Don't break existing desktop layout/interactions
- Don't modify the data files (positions.json, techniques-*.json, transitions.json)
- Don't change the Supabase schema
- Don't remove the D3 graph — just hide it on mobile

## Mobile Architecture

### Layout (mobile <768px)
```
+---------------------------+
|     Status Bar (safe)      |
+---------------------------+
|  Category Tabs (scroll)    |  <-- horizontal scrollable tabs
+---------------------------+
|                            |
|    Main Content Area       |  <-- Card/List/Tree view
|    (scrollable)            |
|                            |
|                            |
+---------------------------+
| +-- Bottom Sheet --------+ |  <-- draggable, snap: peek/half/full
| | Position details        | |
| | Techniques list         | |
| | Learning progress       | |
| +------------------------+ |
+---------------------------+
| Cards  List  Tree  Learn   |  <-- Bottom nav (4 tabs)
+---------------------------+
```

### Layout (desktop >=768px) — UNCHANGED
```
+------------------------------------------+
|  Toolbar (search, filters, view toggle)   |
+------------------------------+-----------+
|                               |  Sidebar  |
|   Graph / List / Tree / Cards |  380px    |
|   (main content)              |  Details  |
|                               |           |
+------------------------------+-----------+
```

### Component mapping (mobile vs desktop)
| Desktop Component | Mobile Replacement |
|---|---|
| Top toolbar | Bottom navigation bar |
| Sidebar (380px) | Bottom sheet (draggable) |
| View toggle buttons | Bottom nav tabs |
| Search input | Full-screen search overlay |
| Filter dropdowns | Horizontal scrollable chips |
| D3 Graph view | Hidden (card view default) |
| Learning panel | Dedicated tab in bottom nav |

### PWA Requirements
- `manifest.json`: name, short_name, icons (192x192, 512x512), theme_color, background_color, display: standalone
- Service worker: precache all JSON data files + app shell (HTML, CSS, JS)
- Offline fallback: app works fully offline with cached data
- iOS: apple-mobile-web-app-capable, apple-touch-icon, viewport-fit=cover
- Safe areas: env(safe-area-inset-top/bottom/left/right) on all edge elements

### Touch Interactions
- Swipe left/right on category tabs to switch categories
- Drag bottom sheet up/down with snap points
- Tap card to expand techniques
- Long press technique to mark as learned
- All touch targets minimum 44x44px
