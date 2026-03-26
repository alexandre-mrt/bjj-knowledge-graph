# Night Shift Problems — 2026-03-26

> Items that need your attention. Run `grep -r "NIGHT-SHIFT-REVIEW" .` to find marked code.

## Summary
- 6 decisions documented
- 0 tasks blocked
- 0 fixes failed
- 6 assumptions made

## Decisions Made

### Counter References
Counter fields originally referenced abstract defensive concepts (e.g., "boot_leg_defense", "sprawl_defense") that don't exist as standalone techniques. These were mapped to the closest existing offensive technique IDs that represent the counter scenario. For example:
- "sprawl_defense" -> "guillotine_standing" (sprawling opens the guillotine)
- "boot_leg_defense" -> "straight_ankle_lock" (straightening the leg opens ankle lock)
- "crossface_half_guard_defense" -> "half_guard_to_deep_half" (going deep half avoids crossface)

A future improvement: add ~20-30 explicit defensive techniques as first-class entries.

### Gi/No-Gi Classification Borderline Cases
- Berimbolo: classified as gi_only (relies on belt/pants grips in competition)
- Kiss of the Dragon: classified as gi_only (same reasoning)
- Electric chair sweep: classified as gi_only (placed in Caio Terra's gi context despite 10th Planet origin)
- Sumi gaeshi: classified as nogi_only (Nicky Ryan's butterfly technique)

### Saddle vs Inside Sankaku
Both included as separate positions per the taxonomy. Saddle = crossed feet, inside sankaku = triangled leg configuration.

### Squid Guard Position (New)
Keenan's squid guard is a separate position (near-leg entanglement) vs worm guard (far-leg). The research clearly distinguishes them. However, no `squid_guard` position node exists in positions.json. The squid guard techniques were mapped to `worm_guard` position since they share the lapel guard ecosystem. A dedicated `squid_guard` position could be added for finer granularity.

### Ring Worm Guard (New)
Ring worm guard (grip variation of worm guard) was not added as a separate technique because the research only describes it as a "single grip change" from standard worm guard. Could be added later if more detailed mechanics become available.

### Gubber Guard Position (New)
Gubber guard (gi rubber guard from closed guard) is treated as a transition within closed_guard rather than its own position. The gubber_guard_entry technique maps closed_guard -> closed_guard. A dedicated position node could be added for more granularity.

## Data Enrichment Stats (2026-03-26 Session)
- 26 new techniques added (10 gi, 9 nogi, 7 common)
- 9 new transitions added
- Attack chains enriched for 100+ existing techniques
- Counters improved for 60+ techniques
- All IDs validated: no orphan positions, no broken references
- Total: 181 techniques, 130 transitions, 40 positions

## Potential Improvements
1. Add dedicated defensive technique entries (guard retention, grip stripping, escape sequences)
2. Add more takedown techniques (judo throws, wrestling chains)
3. Add collar-sleeve guard as a distinct position (currently folded into open_guard)
4. Add dogfight as a distinct position (currently mapped to scramble)
5. Add crab ride as a distinct position
6. Expand transitions.json with more passing chains and guard recovery paths
7. Add squid_guard as its own position node in positions.json
8. Make north_south_choke universal (works in gi too, just classified nogi because research source was Marcelo Garcia nogi context)
9. Consider adding `lo_guard` as a distinct position (spider-X hybrid) separate from x_guard

## QA Evaluation Issues (2026-03-26)

### UNCERTAINTY: Edge hover tooltip via Puppeteer
- **Iteration**: QA-1
- **File**: src/graph.ts:276-288
- **What I needed**: Visual confirmation that edge hover shows tooltip
- **What I did**: Verified code exists (mouseenter/mouseleave handlers on linkElements). Could not reproduce hover on thin SVG lines through Puppeteer automation. Manual browser testing recommended.
- **Confidence**: MEDIUM (code exists and looks correct)
- **User action needed**: Manually hover an edge in the browser to confirm tooltip appears

### UNCERTAINTY: Node drag via Puppeteer
- **Iteration**: QA-1
- **File**: src/graph.ts:345-362
- **What I needed**: Visual confirmation that node drag works
- **What I did**: Verified D3 drag behavior code exists with start/drag/end handlers. Could not simulate drag through Puppeteer.
- **Confidence**: MEDIUM (code exists and looks correct)
- **User action needed**: Manually drag a node in the browser to confirm repositioning works
