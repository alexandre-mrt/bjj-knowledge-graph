## Night Shift Plan — 2026-03-26

### Objective
Build a comprehensive BJJ Knowledge Graph with interactive dual-view visualization (force-directed + hierarchical). Complete technique database covering Gi and No-Gi with offensive focus. Polished dark-theme frontend with search, filters, flow mode, and personal notes.

### Architecture
- **Stack**: TypeScript + Vite + D3.js + Bun + Biome
- **Data**: JSON files for positions, techniques (gi/nogi/common), transitions
- **Frontend**: SPA with D3.js graph, sidebar, filters, search, flow mode
- **Two graph layouts**: force-directed (organic) + hierarchical (standing → clinch → ground) with toggle
- **Theme**: dark, BJJ mat inspired
- **Storage**: localStorage for personal notes

### Tasks (ordered by dependency)
1. [T1] research-gi — Deep research on Gi techniques from legends — can_parallel: yes — agent_type: research — has_ui: no
2. [T2] research-nogi — Deep research on No-Gi techniques from legends — can_parallel: yes — agent_type: research — has_ui: no
3. [T3] research-positions — Positions taxonomy & transitions map — can_parallel: yes — agent_type: research — has_ui: no
4. [T4] data-json — Build comprehensive JSON data files — can_parallel: no (T1,T2,T3) — agent_type: code — has_ui: no
5. [T5] scaffolding — Vite + TS + D3.js + Biome project setup — can_parallel: yes — agent_type: code — has_ui: no
6. [T6] graph-engine — D3.js force-directed + hierarchical layouts — can_parallel: no (T4,T5) — agent_type: code — has_ui: yes
7. [T7] sidebar — Technique detail panel — can_parallel: no (T6) — agent_type: code — has_ui: yes
8. [T8] filters — Gi/No-Gi/Both + type filters — can_parallel: no (T6) — agent_type: code — has_ui: yes
9. [T9] search — Autocomplete search bar — can_parallel: no (T6) — agent_type: code — has_ui: yes
10. [T10] flow-mode — Attack chain click-through — can_parallel: no (T6) — agent_type: code — has_ui: yes
11. [T11] dark-theme — Styling, legend, minimap, responsive — can_parallel: no (T6) — agent_type: code — has_ui: yes
12. [T12] notes — Personal notes localStorage — can_parallel: no (T7) — agent_type: code — has_ui: yes
13. [T13] content-enrichment — Counters, decision trees, attack flows — can_parallel: no (T4) — agent_type: code — has_ui: no
14. [T14] frontend-polish — Puppeteer QA iterations — can_parallel: no (T6-T12) — agent_type: qa — has_ui: yes
15. [T15] audit-loops — Security + code review + readability — can_parallel: no (all) — agent_type: audit — has_ui: no
16. [T16] github-pr — Repo creation + PR — can_parallel: no (T15) — agent_type: config — has_ui: no

### Pre-made decisions
- Vite over plain bun serve (HMR, better DX)
- D3.js for graph (most flexible for custom layouts)
- Two layout modes: force-directed (organic exploration) + hierarchical (structured learning)
- Dark theme with charcoal/mat-inspired palette
- JSON data files (not a database — keeps it simple and portable)
- localStorage for notes (no backend needed)
