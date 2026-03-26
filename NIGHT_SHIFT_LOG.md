## Night Shift Plan — 2026-03-26

### Objective
Add 100+ techniques to underrepresented positions, build 3 alternative views (list/tree/cards), implement a learning path system with progress tracking, and integrate Supabase backend for persistence.

### Architecture

Current: static JSON data → D3 graph → vanilla UI
Target: static JSON data → D3 graph + 3 new views → learning engine → Supabase sync

New modules:
- `src/views/` — list-view.ts, tree-view.ts, card-view.ts, view-switcher.ts
- `src/learning/` — learning-engine.ts, learning-store.ts, learning-ui.ts
- `src/supabase/` — client.ts, auth.ts, sync.ts
- `src/supabase/migrations/` — SQL schema

View switcher replaces content of #graph-container with the active view.

### Tasks (ordered by dependency)

1. [T1] Install Supabase CLI + init project — agent: night-coder — can_parallel: yes — has_ui: no
2. [T2] Research + add techniques for empty positions (crucifix, s-mount, scramble) — agent: research — can_parallel: yes — has_ui: no
3. [T3] Research + add techniques for 1-technique positions (10 positions) — agent: research — can_parallel: yes — has_ui: no
4. [T4] Research + add techniques for 2-3 technique positions (8 positions) — agent: research — can_parallel: yes — has_ui: no
5. [T5] Research + add techniques for 4-5 technique positions (12 positions) — agent: research — can_parallel: yes — has_ui: no
6. [T6] Supabase schema (migrations) + client setup — agent: night-coder — can_parallel: yes — has_ui: no — depends: T1
7. [T7] View switcher + List view — agent: night-coder — can_parallel: yes — has_ui: yes
8. [T8] Tree view — agent: night-coder — can_parallel: yes — has_ui: yes
9. [T9] Card gallery view — agent: night-coder — can_parallel: yes — has_ui: yes
10. [T10] Learning engine (mark learned, prerequisites, suggestions) — agent: night-coder — can_parallel: yes — has_ui: no
11. [T11] Learning UI (progress panel, suggestion panel, learned toggles) — agent: night-coder — depends: T10 — has_ui: yes
12. [T12] Supabase auth (optional login) + sync layer — agent: night-coder — depends: T6 — has_ui: yes
13. [T13] Integration: connect learning store to Supabase sync — agent: night-coder — depends: T10, T12 — has_ui: no
14. [T14] Audit loops (security + code review + QA) — agent: mixed — depends: all above

### Pre-made decisions
- View switcher: full-page swap, not split. Graph container gets cleared/rebuilt per view.
- Learning store: localStorage adapter first, Supabase adapter layered on top.
- Auth: optional. Anonymous users get localStorage. Logged-in users get cloud sync.
- Technique research: parallel batches by position group, WebSearch for each.
- No router library: simple state + DOM swap for views.
