# BJJ Knowledge Graph

Brazilian jiu-jitsu is a graph. You are always *in a position*, and every technique is an edge that
moves you to another one. Instructionals and note apps flatten that into lists, which is exactly the
part that gets lost. So I built the graph.

**Live: https://bjj-knowledge-graph.vercel.app**

![Force-directed graph view: position nodes coloured by category, edges coloured by technique type](docs/screenshot.png)

## What's in it

Everything is hand-curated JSON in [`data/`](data/), compiled from the research notes in
[`research/`](research/) (one file per athlete/system: Danaher, Gordon Ryan, Marcelo Garcia, Roger
Gracie, the Mendes brothers, Lachlan Giles, plus judo/wrestling takedown notes).

| | count |
|---|---|
| Positions (graph nodes) | 49 |
| Techniques | 366 |
| Transitions (graph edges) | 214 |
| Techniques with a YouTube link | 351 / 366 |

Techniques break down as 121 submissions, 91 takedowns, 61 positional transitions, 48 sweeps,
23 guard passes and 22 escapes — and as 162 universal, 105 no-gi only, 99 gi only. Positions cover
standing/clinch (11), top (13), bottom/guard (18), leg-lock entanglements (5) and transitional (2).

## The data model

This is the part worth reading. Three entities, and the interesting choice is what becomes a node.

**Positions are the nodes.** They are the only stable states of a match, so they are the only things
that get a circle. Node radius scales with how many techniques start there; colour is the category.

```json
{
  "id": "standing_neutral",
  "name": "Standing Neutral",
  "description": "Both players standing with no grips established...",
  "category": "standing",          // standing | top | bottom | leg_lock | transitional
  "gi_nogi": "universal",          // universal | gi_only | nogi_only
  "dominance": "neutral"
}
```

**Techniques are the payload, not the nodes.** A technique is a directed move with a `from_position`
and an optional `to_position` — optional because a submission *ends* the match rather than leading
anywhere, so `to_position: null` is the signal for "terminal move".

```json
{
  "id": "rnc",
  "name": "Rear Naked Choke",
  "type": "submission",            // submission | sweep | escape | pass | takedown | transition
  "from_position": "back_control_hooks",
  "to_position": null,             // null => terminal (the match is over)
  "gi_nogi": "universal",
  "difficulty": "beginner",
  "style": "offensive",
  "famous_for": "Marcelo Garcia",
  "counters": ["back_escape_to_guard"],
  "attack_chains": ["mandible_strangle", "armbar_from_back"],
  "video_url": "https://www.youtube.com/watch?v=l8-JI7NND3E"
}
```

**Transitions are the edges.** An edge is not one technique — it is the *bundle* of every technique
that gets you from A to B, which is why `technique_ids` is an array, and the arrow is coloured by the
bundle's `primary_type`. Not every technique can be an edge: the 121 submissions are terminal
(`to_position: null`), which leaves 245 that actually move you somewhere. The 214 transitions
reference 211 of those 245, and the references concentrate into the 153 edges that carry at least one
technique — 120 carry exactly one, 33 bundle several, and the largest bundle holds 23. That last
number is the whole point: rendering one arrow per technique would put 23 parallel edges between two
nodes, and the graph turns to spaghetti.

```json
{
  "id": "t_standing_to_single_leg",
  "from_position": "standing_neutral",
  "to_position": "single_leg",
  "technique_ids": ["single_leg_finish_to_side_control"],
  "primary_type": "takedown",
  "gi_nogi": "universal",
  "bidirectional": false
}
```

**The second graph.** `counters` and `attack_chains` reference other *technique* ids, so the dataset
also contains a technique-level graph layered on top of the position-level one. Flow Mode walks it:
pick a technique, and the app highlights the positions and edges its attack chain runs through
(depth 1), which is much closer to how a system like Danaher's actually reads. All 1047 of these
cross-references resolve to a real technique, and `bun run validate` is what keeps that true — the
app resolves them with `Array.find`, so a dangling id fails *silently* (dead text in the sidebar,
skipped by Flow Mode) rather than loudly. CI fails the build instead.

The JSON is snake_case; `src/data-loader.ts` is the only place that knows that, and maps it to the
camelCase domain types in `src/types.ts`.

## Views

- **Graph** — D3 force-directed (`forceManyBody` / `forceLink` / `forceCollide`, plus a custom
  `forceCluster` that pulls each position towards its category's centre), with a hierarchy layout
  toggle, minimap, hover chain highlighting, and draggable nodes. The simulation stops on convergence
  and freezes on hover, which is what killed the jitter.
- **Cards** — techniques grouped by position, as a responsive gallery.
- **List** — sortable table, for when you just want to find one thing.
- **Tree** — collapsible hierarchy (category → position → type → technique).
- **Progress** — tick off what you can actually do; the app tracks coverage per category and per
  technique type and suggests what to learn next from the positions you already know.

Cross-cutting: gi / no-gi / both filter, technique-type filter pills, substring search over positions
and techniques, per-technique notes, and a YouTube link on techniques that have one.

Mobile gets its own shell rather than a squeezed desktop one: bottom nav, draggable bottom sheet for
position detail, full-screen search overlay, touch gestures. It is a PWA (`vite-plugin-pwa`, Workbox),
so the whole dataset is precached and it works offline on the mat where there is no signal.

Progress is stored in `localStorage`. Cloud sync across devices is optional: it activates only if
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are set (schema in `supabase/migrations/`), and every
auth/sync affordance stays hidden when they are not.

## Run it

```bash
bun install
bun run dev       # vite dev server
bun run build     # typechecked separately: bunx tsc --noEmit
bun run lint      # biome check --write .
bun run validate  # dataset referential integrity (also runs in CI)
```

Stack: TypeScript, D3 v7, Vite, Biome, vite-plugin-pwa, optional Supabase. No framework.

## Honest limitations

- **No automated tests.** CI runs Biome, `tsc --noEmit`, `bun run validate` and the production build
  — that is all it proves. No unit tests, and nothing exercises the UI.
- **`validate` checks references, not values.** It proves every id resolves (and that no id is
  duplicated), which is the failure mode that used to bite: five `counters` / `attack_chains` ids
  pointed at techniques that did not exist and silently resolved to nothing. It does *not* validate
  field types or enum values — a `difficulty` of `"banana"` would sail through.
- **The data is opinionated, not authoritative.** 366 techniques is a decent map of the modern game,
  not a complete one — it leans towards the systems in `research/`. `difficulty` and the prerequisite
  ordering used by the Progress view are hand-assigned heuristics, not a real curriculum.
- **The edge data is incomplete.** 61 of the 214 transitions have an empty `technique_ids` — they
  assert that a path from A to B exists, but no technique is attached to it yet. They still render as
  arrows, so the graph looks more complete than the data underneath it is. Side control → knee-on-
  belly is one of them: the edge is drawn, but the dataset holds no technique that *enters*
  knee-on-belly, only four that leave it. A further 34 non-terminal techniques are referenced by no
  transition at all, so they never appear on an edge.
- 15 of 366 techniques have no video link.
- Techniques are not nodes, so you cannot pathfind "shortest route from closed guard to a heel hook"
  at technique granularity — only position granularity.

MIT.
