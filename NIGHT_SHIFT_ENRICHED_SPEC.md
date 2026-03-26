# Night Shift Enriched Spec — 2026-03-26

## Original Spec

Project: BJJ Knowledge Graph — Interactive technique graph for Gi and No-Gi Brazilian Jiu-Jitsu

### Project Location
~/projects/bjj-knowledge-graph/

### Stack
- TypeScript + Bun
- D3.js for interactive force-directed graph
- Vite for dev server and bundling
- Single page app (index.html + bundled JS)
- Biome for linting

### Architecture
```
bjj-knowledge-graph/
├── data/
│   ├── positions.json
│   ├── techniques-gi.json
│   ├── techniques-nogi.json
│   ├── techniques-common.json
│   └── transitions.json
├── research/
├── src/
│   ├── index.html
│   ├── main.ts
│   ├── graph.ts
│   ├── data-loader.ts
│   ├── ui/
│   │   ├── sidebar.ts
│   │   ├── filters.ts
│   │   └── search.ts
│   └── styles.css
├── package.json
├── tsconfig.json
├── vite.config.ts
└── CLAUDE.md
```

### Phases

#### Phase 1 — Deep Research
Research BJJ techniques from multiple sources.

**Gi legends:**
- Mendes Brothers (Gui & Rafa) — berimbolo, DLR guard, kiss of the dragon, back takes
- Roger Gracie — cross collar choke, mount game, closed guard attacks
- Marcelo Garcia — X-guard, butterfly guard, guillotine, north-south choke
- Leandro Lo — spider guard, toreando passing, de la riva
- Buchecha — over-under pass, pressure passing, single leg X
- Caio Terra — half guard, deep half, 50/50
- Keenan Cornelius — worm guard, squid guard, lapel guard system

**No-Gi legends:**
- John Danaher system — leg lock system, back attack system, front headlock system, guard passing system
- Gordon Ryan — systematic passing, body lock passing, mount attacks
- Craig Jones — z-guard, leg locks from bottom
- Lachlan Giles — half guard, leg locks, K-guard
- Nicky Ryan — front headlock, darce choke

**Research goals:**
- Map ALL major positions (at least 25-30 positions)
- Map ALL techniques from each position (submissions, sweeps, escapes, guard passes)
- Map transitions between positions
- Map counters and re-counters (if-then attack trees)
- Tag each technique: gi-only, nogi-only, or universal
- Difficulty rating: beginner, intermediate, advanced
- Style tag: offensive, defensive, transitional
- Focus on OFFENSIVE chains (user is an attacker)

#### Phase 2 — Data Model & JSON Construction
Build comprehensive JSON data files with full technique metadata.

#### Phase 3 — Frontend v1 (Interactive Graph)
D3.js force-directed graph with sidebar, filters, search, dark theme.

#### Phase 4 — Frontend Polish (Puppeteer QA iterations)
Zoom, pan, minimap, search autocomplete, flow mode, attack chain visualization.
Add hierarchical layout view with toggle between force-directed and hierarchical.

#### Phase 5 — Content Enrichment
Counter chains, decision trees, personal notes (localStorage).

## Clarifications from Pre-flight

### Scope
- Full project from scratch — repo GitHub privé with PR at the end
- NO compromises — both data completeness AND UI polish at 100%
- User has plenty of time (full night shift, many iterations)
- Personal notes system with localStorage included

### Tech decisions
- **Dev server**: Vite (HMR, TypeScript native bundling)
- **Graph views**: TWO layouts with toggle — force-directed (organic) AND hierarchical (structured: standing → clinch → ground)
- **Package manager**: bun
- **Linter**: Biome
- **Graph library**: D3.js

### User profile
- Advanced BJJ practitioner (3+ years, blue/purple belt level)
- Knows most techniques — include ALL difficulty levels including advanced
- Primarily offensive/attacking style
- Trains mostly in Gi but wants both Gi and No-Gi coverage
- Include complex systems: berimbolo flows, Danaher leg lock system, lapel guard systems

### Priorities (NO tradeoffs)
1. Deep, complete technique research (every position, every technique, every counter)
2. Beautiful, polished interactive frontend with two graph views
3. Offensive attack chains and decision trees
4. Personal notes system
5. Clean GitHub PR

### Testing
- Puppeteer QA for visual/functional testing (at least 3 iterations)
- Static validation: build + lint

### Do NOT
- Mention Claude/AI anywhere in code, commits, or PR
- Write .md files in French (English only for all .md)
- Compromise on either data or UI quality
