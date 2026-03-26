# Sprint Contracts (Phase 2)

## T5: Graph Physics

### Acceptance Criteria
1. Graph settles smoothly within 3 seconds (no jittery oscillation)
2. Nodes of the same category cluster together visually
3. No node overlap (labels readable)
4. Link distance varies by number of techniques on the transition
5. Graph re-stabilizes smoothly after dragging a node
6. Hierarchical layout still works and transitions smoothly

### Pass Threshold
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T6: Graph Interactions

### Acceptance Criteria
1. Hover on node: glow effect + size increase + connected edges highlight
2. Hover on edge: tooltip shows full technique list (not just count)
3. Click node: smooth zoom + pan to center, sidebar opens
4. Double-click node: non-connected nodes dimmed (opacity ~0.1), click elsewhere to reset
5. Drag node: precise cursor following, connected edges animate
6. Selection state: clicked node stays highlighted with border ring
7. Shift+click: multi-select nodes, sidebar shows shared techniques

### Pass Threshold
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T7: Graph Visuals

### Acceptance Criteria
1. Bidirectional edges rendered as curves (not overlapping straight lines)
2. Edge thickness proportional to technique count
3. Subtle animated particles flow along edges (small dots, slow, elegant)
4. Node pulse animation on hover (gentle scale up/down)
5. Cluster background shapes visible (subtle colored regions per category)
6. Labels don't overlap (dynamic repositioning)
7. Improved arrow markers on directed edges

### Pass Threshold
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T9: Video UI

### Acceptance Criteria
1. Each technique card in sidebar has a "Watch" button with play icon
2. Clicking "Watch" opens embedded YouTube iframe in sidebar at correct timestamp
3. "Open in YouTube" link opens new tab at correct timestamp
4. Video thumbnail visible in technique card (YouTube thumbnail API)
5. Player closes when clicking another technique or closing sidebar
6. Techniques without video show no Watch button (graceful degradation)

### Pass Threshold
- Weighted QA score >= 4.0/5
- Zero critical issues

---

## T10: Context Menu

### Acceptance Criteria
1. Right-click on node shows context menu with options
2. Menu options: "Show techniques", "Show connections", "Start flow from here", "Focus neighborhood"
3. Each option performs the corresponding action
4. Menu closes on click outside or after selecting an option
5. Menu positioned correctly near the click point (no overflow off screen)

### Pass Threshold
- Weighted QA score >= 4.0/5
- Zero critical issues
