# Sprint Contracts

## T6: Graph Engine — Dual Layout Visualization

### Acceptance Criteria
1. Force-directed graph renders with positions as nodes and transitions as edges
2. Hierarchical layout renders positions in structured tiers (standing → clinch → ground top → ground bottom)
3. Toggle button switches between force-directed and hierarchical views with smooth animation
4. Nodes are sized proportionally to the number of techniques from that position
5. Edges show technique names on hover
6. Color coding: red = submission, blue = sweep, green = escape, yellow = pass, purple = takedown
7. Graph is zoomable and pannable via mouse/trackpad
8. Dragging nodes repositions them (force-directed mode)

### How to Test
- URL: http://localhost:5173
- Steps: open page → see force-directed graph → toggle to hierarchical → toggle back → zoom in/out → drag a node → hover edges
- Edge cases: empty data, single position, many overlapping edges

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T7: Sidebar — Technique Detail Panel

### Acceptance Criteria
1. Clicking a position node opens sidebar with all techniques from that position
2. Sidebar shows: position name, description, category (top/bottom/neutral)
3. Techniques grouped by type (submissions, sweeps, escapes, passes)
4. Each technique shows: name, description, difficulty badge, gi/nogi tag, famous_for attribution
5. Clicking a technique shows its counters and attack chain follow-ups
6. Sidebar is closeable via X button or clicking outside
7. Smooth slide-in animation

### How to Test
- URL: http://localhost:5173
- Steps: click a position node → sidebar opens → browse techniques → click a technique → see details → close sidebar
- Edge cases: position with no techniques, technique with no counters

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T8: Filters — Gi/No-Gi/Both + Type Filters

### Acceptance Criteria
1. Three-way toggle: Gi Only / No-Gi Only / Both (default: Both)
2. Gi-only mode hides no-gi techniques and dims edges that are no-gi-only
3. No-gi mode hides gi techniques and dims gi-only edges
4. Both mode shows all, with intersection techniques highlighted (glow effect)
5. Type filter checkboxes: Submission, Sweep, Escape, Pass, Takedown, Transition
6. Unchecking a type hides those edges from the graph
7. Filters animate smoothly (edges fade in/out)
8. Active filter state visible in UI

### How to Test
- URL: http://localhost:5173
- Steps: toggle Gi → verify only gi techniques show → toggle No-Gi → verify → toggle Both → check glow → uncheck Submission → verify red edges gone
- Edge cases: all filters unchecked, rapid toggling

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T9: Search — Autocomplete Search Bar

### Acceptance Criteria
1. Search bar at top of page with placeholder "Search techniques or positions..."
2. Typing shows autocomplete dropdown with matching techniques and positions
3. Selecting a result highlights the corresponding node/edge on the graph
4. Camera pans to the selected node
5. Search matches on technique name, position name, and famous_for
6. Keyboard navigation: up/down arrows + enter to select
7. Escape or click outside closes dropdown
8. Clear button resets search and highlights

### How to Test
- URL: http://localhost:5173
- Steps: type "arm" → see armbar, arm triangle, etc. → select armbar → node highlights → clear search → type "Danaher" → see Danaher-associated techniques
- Edge cases: no results, single character, special characters

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T10: Flow Mode — Attack Chain Visualization

### Acceptance Criteria
1. "Flow Mode" toggle button in toolbar
2. In flow mode, clicking a technique highlights its full attack chain (sequence of follow-up techniques)
3. Chain path highlighted with animated dashed line
4. Non-chain elements dimmed
5. Step-by-step navigation: next/previous buttons to walk through the chain
6. Chain info panel shows: current step, total steps, technique name at each step
7. Exit flow mode returns to normal view
8. Example chains work: closed guard → hip bump sweep → mount → cross collar choke

### How to Test
- URL: http://localhost:5173
- Steps: enable flow mode → click a technique with an attack chain → see highlighted path → step through → exit flow mode
- Edge cases: technique with no chain, circular references, very long chains

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T11: Dark Theme + Styling

### Acceptance Criteria
1. Dark charcoal background (#1a1a2e or similar) inspired by BJJ mat colors
2. Consistent color palette across all UI elements
3. Legend panel showing color coding for technique types
4. Minimap in bottom-right corner showing full graph overview
5. Responsive layout (works on 1920x1080 down to 1024x768)
6. Typography: clean, readable sans-serif font
7. Hover states, focus indicators, smooth transitions throughout
8. No visual glitches or overlapping elements

### How to Test
- URL: http://localhost:5173
- Steps: check overall look → verify legend → check minimap → resize browser → verify responsive behavior → check all hover states
- Edge cases: very small screen, very large screen

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T12: Personal Notes — localStorage

### Acceptance Criteria
1. Each technique in the sidebar has an "Add note" button
2. Clicking opens a text area for writing personal notes
3. Notes auto-save to localStorage on blur/typing pause
4. Saved notes display below technique details with timestamp
5. Notes are editable and deletable
6. Notes persist across page reloads
7. Visual indicator on techniques that have notes (small icon/badge)

### How to Test
- URL: http://localhost:5173
- Steps: click position → click technique → add note → type text → blur → reload page → verify note persists → edit note → delete note
- Edge cases: very long note, special characters in note, clearing localStorage

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T14: Frontend Polish — Full App QA

### Acceptance Criteria
1. All features work together without conflicts
2. Graph renders cleanly with all data loaded
3. Switching between Gi/No-Gi while in flow mode works correctly
4. Search + filter combination works (search within filtered view)
5. No console errors or warnings
6. Load time under 3 seconds
7. Smooth 60fps animations
8. All interactive elements have appropriate cursor styles

### How to Test
- URL: http://localhost:5173
- Steps: full walkthrough of all features in sequence → stress test with rapid interactions → check console for errors
- Edge cases: rapid filter toggling while searching, flow mode + filter changes, sidebar + search interaction

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
- Zero critical issues
