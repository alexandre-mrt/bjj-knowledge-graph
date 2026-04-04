# Sprint Contracts — 2026-04-04

## T4: Bottom Sheet

### Acceptance Criteria
- [ ] Draggable bottom sheet appears when a position/technique is selected on mobile
- [ ] 3 snap points: peek (80px visible), half (50% viewport), full (90% viewport)
- [ ] Smooth touch drag with momentum/velocity-based snapping
- [ ] Backdrop overlay when sheet is half/full (tap backdrop to collapse)
- [ ] Sheet content: position name, description, technique list, learning toggles
- [ ] Swipe down from peek to dismiss completely
- [ ] No interference with page scrolling when sheet is collapsed
- [ ] Content inside sheet scrolls independently when at full snap

## T5: Bottom Navigation Bar

### Acceptance Criteria
- [ ] Fixed at bottom of screen on mobile (<768px)
- [ ] 4 tabs: Cards (grid icon), List (list icon), Tree (tree icon), Learn (book icon)
- [ ] Active tab highlighted with color + indicator
- [ ] Tab switch triggers view change (same data, different layout)
- [ ] Safe-area padding on iPhone (notch/home indicator)
- [ ] Hidden on desktop
- [ ] Search icon triggers search overlay (not a tab — icon in top right or integrated in nav)

## T6: Card View Mobile

### Acceptance Criteria
- [ ] Full-width cards on mobile (no grid)
- [ ] Horizontal scrollable category tabs at top (Standing, Top, Bottom, Leg Lock, Transitional)
- [ ] Tap card shows position summary + technique count
- [ ] Tap card opens bottom sheet with full details
- [ ] Cards show: position name, category color, technique count, dominance indicator
- [ ] Smooth scroll, no jank
- [ ] Gi/No-Gi filter accessible via horizontal chips below category tabs

## T7: List View Mobile

### Acceptance Criteria
- [ ] Positions grouped by category with collapsible headers
- [ ] Tap header to expand/collapse technique list
- [ ] Sticky search bar at top
- [ ] Horizontal scrollable filter chips (Gi/No-Gi, technique type)
- [ ] Each technique row: name, type badge, difficulty indicator
- [ ] Tap technique opens bottom sheet with details
- [ ] Smooth expand/collapse animations

## T8: Mobile Search Overlay

### Acceptance Criteria
- [ ] Full-screen overlay triggered by search icon
- [ ] Large search input with clear button (X)
- [ ] Results appear as you type (debounced 200ms)
- [ ] Shows positions AND techniques in results
- [ ] Each result: name, type badge, category tag
- [ ] Tap result opens bottom sheet with details
- [ ] Recent searches stored in localStorage (max 10)
- [ ] Close overlay with back button or X

## T9: Learning Panel Mobile

### Acceptance Criteria
- [ ] Dedicated "Learn" tab in bottom nav
- [ ] Progress summary at top: overall %, per-category bars
- [ ] "Suggested next" section: horizontal scrollable technique cards
- [ ] Each suggestion card: technique name, from position, difficulty, type
- [ ] Tap suggestion opens bottom sheet with details
- [ ] Mark as learned: tap checkbox in bottom sheet detail view
- [ ] Progress persists in localStorage (existing learning-store.ts)

## T12: PWA Service Worker

### Acceptance Criteria
- [ ] App installable (Add to Home Screen prompt on supported browsers)
- [ ] Manifest with correct name, icons, theme
- [ ] All JSON data files cached for offline use
- [ ] App shell (HTML, CSS, JS) cached
- [ ] Works fully offline after first visit
- [ ] Update notification when new version available
