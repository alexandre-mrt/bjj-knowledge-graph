## Night Shift Plan — 2026-04-04

### Objective
Create a fully mobile-optimized version of the BJJ Knowledge Graph. Add responsive design, bottom sheet navigation, bottom nav bar, PWA support, and deploy to the same Vercel project. Desktop must remain 100% intact.

### Architecture
- Mobile detection via matchMedia (<768px) + touch capability
- D3 Graph hidden on mobile, Card view as default
- Bottom sheet replaces sidebar for position/technique details
- Bottom nav bar with 4 tabs: Cards, List, Tree, Learn
- Full-screen search overlay on mobile
- PWA with service worker for offline usage
- All new mobile components in src/ui/mobile/ directory
- Mobile-specific CSS in src/mobile.css (imported in main)
- No new frameworks — vanilla TS only

### Task List

#### Wave 1 — Scaffolding (T1, T2, T3 — parallel)
- T1: CLAUDE.md + git branch + .gitignore + init.sh
- T2: Mobile detection utility — viewport width, touch detection, matchMedia listener, reactive state
- T3: PWA manifest + icons — manifest.json, 192x192 + 512x512 SVG icons, meta tags in index.html

#### Wave 2 — Core Components (T4-T9 — parallel, all depend on T2)
- T4: Bottom sheet — draggable overlay, 3 snap points (peek 80px, half 50vh, full 90vh), touch gesture handler, backdrop, CSS transitions
- T5: Bottom nav bar — fixed bottom, 4 tabs with icons + labels, active state indicator, safe-area padding
- T6: Card view mobile — full-width cards, horizontal category tabs at top, tap-to-expand with technique list, smooth animations
- T7: List view mobile — grouped by position, collapsible sections, sticky search bar, horizontal scrollable filter chips
- T8: Search overlay — full-screen modal, search input with clear button, recent searches (localStorage), autocomplete results, large touch targets
- T9: Learning panel mobile — progress bars by category, suggested techniques as horizontal scroll cards, mark-as-learned with tap

#### Wave 3 — Integration (T10-T13 — partial parallel)
- T10: CSS overhaul — mobile-first media queries, safe-area-inset, 100dvh, min touch targets, dark theme mobile variants
- T11: Main.ts routing — mobile detection on load, default to card view, wire all mobile components, hide desktop-only elements
- T12: PWA service worker — vite-plugin-pwa, precache JSON + app shell, offline fallback
- T13: Touch gestures — horizontal swipe for category tabs, long-press for mark-as-learned

#### Wave 4 — Audit & Deploy (T14-T17 — sequential)
- T14: Audit loop 1 — 5 parallel agents (security, code, readability, research, QA)
- T15: Audit loop 2 — fix issues + re-verify
- T16: Audit loop 3 — final pass + visual screenshots
- T17: Deploy vercel --prod

### Pre-made Decisions
1. Mobile breakpoint: 768px (standard tablet/phone split)
2. Bottom sheet snap points: 80px peek, 50vh half, 90vh full
3. Card view as default mobile view (most natural for browsing positions)
4. PWA icons: generated SVG-based (BJJ-themed, dark background)
5. New mobile components in src/ui/mobile/ to keep desktop code untouched
6. Mobile CSS in separate file (src/mobile.css) imported conditionally
7. No swipe between views (bottom nav is cleaner) — swipe only for category tabs within card view
