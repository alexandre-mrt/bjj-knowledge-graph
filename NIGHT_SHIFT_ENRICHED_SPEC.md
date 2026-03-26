# Night Shift Enriched Spec — 2026-03-26

## Original spec

### T1: Research & add more techniques for all positions
- Audit current data files to find positions with few/no techniques
- Research and add missing techniques (submissions, sweeps, escapes, transitions) for underrepresented positions
- Update `data/positions.json`, `data/techniques-*.json`, `data/transitions.json`
- Ensure all new techniques have proper metadata (difficulty, gi/nogi, famous_for, counters, attack_chains)

### T2: Alternative presentation views beyond the force-directed graph
- Add a list/table view with sortable columns (position, type, difficulty, gi/nogi)
- Add a tree view showing technique hierarchies per position
- Add a card gallery view showing technique cards grouped by position
- Add view switcher in toolbar (Graph | List | Tree | Cards)
- All views should respect existing filters (gi/nogi, technique types)

### T3: Learning path suggestion system
- User marks techniques as "learned" (checkbox/toggle)
- Based on learned techniques, suggest what to learn next using prerequisites logic
- Progress tracker showing % mastery per position category
- Store learning state in Supabase

### T4: Supabase backend integration
- Set up Supabase project from scratch
- Schema: users, learned_techniques, learning_goals, user_preferences
- Auth with email/password or GitHub OAuth
- API layer to sync learning progress

## Clarifications from pre-flight

- **Supabase**: Create from scratch using CLI (`supabase init` + `supabase link`). CLI not installed yet — install first.
- **Views**: Full-page switch. One view at a time (Graph | List | Tree | Cards) via toolbar switcher.
- **Auth**: localStorage first (anonymous mode). Login optional for cross-device sync. No mandatory auth.
- **Priorities**: ALL tasks are must-haves. Multi-night if needed.
- **Research**: WebSearch for all technique research, like existing data was built.
- **Technique gaps**: 3 positions with ZERO techniques (Crucifix, S-Mount, Scramble). 30 positions with ≤5 techniques.

## Data inventory
- 48 positions, 251 techniques, 172 transitions
- Empty positions: crucifix, s_mount, scramble
- Severely underrepresented (1 technique): back_clinch, back_control_body_triangle, bottom_turtle, single_leg, double_leg, high_mount, double_underhooks, outside_ashi, saddle, front_headlock_standing
- Underrepresented (2-3): north_south, standard_ashi, inside_sankaku, rubber_guard, top_closed_guard, open_guard, lasso_guard, reverse_de_la_riva

## Tech stack
- TypeScript 5 + Vite 6 + D3 7 + vanilla DOM
- bun (package manager), Biome (linter)
- Deploy: Vercel
- No routing, no framework — all vanilla
