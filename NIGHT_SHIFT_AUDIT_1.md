# Audit Loop 1 Results — 2026-04-04

## Security Review — Overall: LOW risk
- No critical vulnerabilities
- **MEDIUM**: Video URL href without protocol validation (main.ts:306, sidebar.ts:201) — add `isSafeUrl()` check
- **LOW**: Style attribute color interpolation (safe today, hardcoded constants)
- **LOW**: CSP `style-src 'unsafe-inline'` (acceptable for client-side app)
- **LOW**: localStorage parsed without length limits (search-overlay.ts:267)
- **LOW**: Double-escaping with escapeHtml on textContent (mobile-list-view.ts:442)
- **LOW**: Service worker skipWaiting+clientsClaim narrow stale window

## Code Quality Review — Overall: RED (blocking issues)
### Critical (blocking)
- **MERGE CONFLICTS** in main.ts (lines 14-71, 213-571) and mobile.css (lines 1-182) — `<<<<<<<` markers present
- **Duplicate import** of `./mobile.css` (main.ts lines 1 and 12)
- **Event delegation broken**: search-overlay.ts:212 `once: true` pattern fragile
- **Memory leak**: learning-mobile.ts:69 `onChange(render)` never unsubscribed

### High
- No cleanup/destroy for bottom-sheet global listeners (bottom-sheet.ts:342-365)
- Possible infinite recursion in conflicted initDesktopApp (main.ts:89-116)
- Module-level mutable state race in mobile-list-view.ts:48-53
- Full DOM rebuild on every filter change (flicker on mobile)

### Medium
- CATEGORY_ORDER/TECHNIQUE_TYPES duplicated 6+ times across files
- Identical filter/sort logic in card-view and list-view
- "Tree" tab renders identical to "list" (no differentiation)
- `.replace("_", " ")` only replaces first underscore (search-overlay.ts:410)
- No debounce on window resize in bottom-sheet.ts:360

### Low
- gestures.ts is dead code (never imported)
- Duplicate SVG constants (CLOSE_SVG = SMALL_CLOSE_SVG)
- Files >400 lines (card-view 428, list-view 451)

## Readability Review — Score: 6.5/10
### High
- gestures.ts: entire module dead code
- bottom-sheet.ts: 15 module-level mutable variables
- search-overlay.ts: duplicate SVG constants
- mobile-card-view.ts: buildView takes 9 parameters
- `#9ca3af` hardcoded 20+ times across codebase
- CATEGORY_ORDER duplicated 6+ times

### Medium
- bottom-sheet onPointerDown: 5 nesting levels
- bottom-sheet onPointerMove: stale dragging class on early return
- learning-mobile: memory leak via onChange without cleanup
- Inline styles in main.ts HTML building (unmaintainable)
- "tree" tab = "list" tab (dead feature)

## Dependencies & Best Practices — Mixed
### Critical
- **MERGE CONFLICT in mobile.css** (unresolved)

### High (Accessibility)
- Missing :focus-visible (6 selectors have outline:none)
- No semantic HTML (<nav>, <main>, <aside>)
- No tab order management
- No skip links

### Medium
- Outdated packages (Biome 1.9→2.4, TS 5.9→6.0, Vite 6→8)
- Service worker maxEntries=10 too low
- No offline fallback page
- Mixing 100vh and 100dvh inconsistently

### Low
- PWA manifest missing screenshots, scope, shortcuts
- D3 imports everything (could save 20-30KB with submodules)

## Night-QA — INCOMPLETE
- Puppeteer MCP couldn't set mobile viewport (800px default = desktop detection)
- Could not test mobile UI functionality
- Desktop view loaded correctly

## Action Items for T15 (Fix Phase)
1. **CRITICAL**: Resolve merge conflicts in main.ts and mobile.css
2. **CRITICAL**: Fix memory leak in learning-mobile.ts (unsubscribe onChange)
3. **CRITICAL**: Fix search-overlay event delegation (remove once:true pattern)
4. **HIGH**: Extract shared constants (CATEGORY_ORDER, TECHNIQUE_TYPES, FALLBACK_COLOR) to types.ts
5. **HIGH**: Add :focus-visible styles for accessibility
6. **HIGH**: Move bottom-sheet HTML building out of main.ts
7. **MEDIUM**: Add isSafeUrl() for video URL validation
8. **MEDIUM**: Add debounce to bottom-sheet resize listener
9. **MEDIUM**: Fix .replace("_", " ") → .replace(/_/g, " ")
10. **LOW**: Remove dead code (gestures.ts unused, duplicate SVGs)
