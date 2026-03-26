# Night Shift Enriched Spec — 2026-03-26 (Phase 3: Projections/Takedowns)

## Objective
Add a complete Projections/Takedowns section to the BJJ Knowledge Graph with the same depth and quality as the existing ground game sections.

## What to Build

### Research (deep dive)
- Judo throws: te-waza, koshi-waza, ashi-waza, sutemi-waza (~25 throws)
- Wrestling takedowns: single leg variants, double leg, ankle pick, fireman's carry, duck under, snap down, russian tie series (~20 techniques)
- BJJ-specific: guard pull, collar drag, arm drag standing, Imanari roll (~10 techniques)
- No-Gi/ADCC style: body lock, snap down series, 2-on-1 (~10 techniques)
- Famous practitioners: Travis Stevens, Jordan Burroughs, Buchecha, Andre Galvao, Marcelo Garcia, Nicky Ryan

### New Positions (8)
over_under_clinch, double_underhooks, collar_tie, russian_tie, body_lock_standing, front_headlock_standing, back_clinch, guard_pull_transition

### New Techniques (60-80)
- Tag gi_nogi: judo = mostly gi, wrestling = mostly no-gi, some universal
- Difficulty, famous_for, counters, attack_chains, video_url for each
- YouTube videos for every technique

### Transitions
- standing_neutral → clinch positions
- clinch → takedown → ground positions
- Failed takedowns → scrambles → guards
- Takedown defense → counters

### Frontend
- New nodes/edges render in the graph as a standing/takedown cluster
- All existing features work (filters, search, flow mode, notes, video player)

## Constraints
- Continue on branch feat/night-shift-phase2-2026-03-26
- Bun + Biome
- No Claude/AI mentions
- English .md files
- Deploy to Vercel at the end
