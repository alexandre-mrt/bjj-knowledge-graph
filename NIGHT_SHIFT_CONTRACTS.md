# Sprint Contracts

## T7: View Switcher + List View

### Acceptance Criteria
1. Toolbar shows view switcher buttons: Graph | List | Tree | Cards
2. Clicking "List" replaces the graph with a sortable table of all techniques
3. Table columns: Technique Name, Position, Type, Difficulty, Gi/NoGi
4. Clicking a column header sorts the table by that column
5. Existing filters (gi/nogi toggle, technique type checkboxes) apply to the list view
6. Clicking a technique row opens the sidebar with details
7. Clicking "Graph" switches back to the force-directed graph (no data loss)

### How to Test
- URL: http://localhost:5173
- Steps: toolbar → click "List" → verify table renders → sort by columns → apply gi filter → click technique → verify sidebar
- Edge cases: switch views rapidly, apply filters then switch view

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5

## T8: Tree View

### Acceptance Criteria
1. Clicking "Tree" shows a hierarchical tree of positions → technique types → techniques
2. Tree is collapsible (click category to expand/collapse)
3. Root nodes are position categories (Standing, Top, Bottom, Leg Lock, Transitional)
4. Second level: individual positions
5. Third level: technique types (Submission, Sweep, Escape, Pass, Takedown)
6. Leaf nodes: individual techniques with name and difficulty
7. Filters apply to tree view

### How to Test
- URL: http://localhost:5173
- Steps: toolbar → click "Tree" → expand categories → verify hierarchy → collapse/expand

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5

## T9: Card Gallery View

### Acceptance Criteria
1. Clicking "Cards" shows technique cards in a responsive grid
2. Cards grouped by position with position name as header
3. Each card shows: technique name, type badge, difficulty badge, gi/nogi tags
4. Cards have hover effect and clicking opens sidebar
5. Filters apply to card view (hide non-matching cards)
6. Responsive: 4 cols on desktop, 2 on tablet, 1 on mobile

### How to Test
- URL: http://localhost:5173
- Steps: toolbar → click "Cards" → verify grid → hover cards → click card → verify sidebar

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5

## T11: Learning UI

### Acceptance Criteria
1. Each technique (in sidebar or any view) has a "Mark as Learned" toggle
2. Learned techniques show a visual indicator (checkmark, different color)
3. A progress panel shows % mastery per position category (pie/bar chart)
4. A "Suggested Next" panel shows 3-5 recommended techniques to learn
5. Suggestions include reasoning ("You've mastered X, try Y next because...")
6. Progress persists on page reload (localStorage)
7. Progress panel accessible from toolbar or sidebar

### How to Test
- URL: http://localhost:5173
- Steps: mark 5 techniques as learned → check progress panel → verify suggestions update → reload page → verify persistence

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5

## T12: Supabase Auth + Sync

### Acceptance Criteria
1. Optional "Sign In" button in toolbar
2. GitHub OAuth or email/password login via Supabase Auth
3. After login, localStorage data syncs to Supabase
4. Cross-device: login on another device shows same progress
5. Logout returns to anonymous mode (localStorage only)
6. No forced login — app works fully without auth

### How to Test
- URL: http://localhost:5173
- Steps: use app anonymously → mark techniques → sign in → verify sync → sign out → verify local data retained

### Pass Threshold
- All acceptance criteria met
- Weighted QA score >= 4.0/5
