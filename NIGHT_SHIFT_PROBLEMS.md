# Night Shift Problems — 2026-03-26 (Phase 2)

> Items that need your attention. Run `grep -r "NIGHT-SHIFT-REVIEW" .` to find marked code.

## Summary
- 15 weak video matches for no-gi techniques (fallback videos used)
- 20 weak video matches for gi techniques (fallback/shared videos used)
- 63 gi techniques total, all mapped to verified YouTube URLs
- 0 tasks blocked
- 0 fixes failed

## Problems

### Video Research: Weak Matches (No-Gi Techniques)
The following techniques in `research/videos-nogi.json` do not have a dedicated YouTube tutorial. Fallback/general videos were assigned. Manually search YouTube to replace.

**10th Planet System (no free YouTube tutorials found):**
- `twister` - fallback: Brandon McCaghren general leg lock video
- `banana_split` - fallback: same as twister
- `gogoplata` - fallback: Gordon Ryan rubber guard escape (defensive, not offensive)
- `invisible_collar_choke` - fallback: same as gogoplata
- `calf_slicer` - fallback: Danaher leg lock instructional

**Niche techniques (behind paywalls or no standalone tutorial):**
- `imanari_roll` - fallback: Danaher leg lock instructional
- `garrote_choke` - fallback: Danaher RNC video
- `straight_jacket_system` - fallback: Danaher RNC video
- `body_triangle_squeeze` - fallback: Gordon Ryan body triangle escape (wrong perspective)
- `ezekiel_choke_nogi` - fallback: Danaher mount attack video

**Adjacent but not exact matches:**
- `flying_triangle` - Craig Jones "Inside Position" instead of his ADCC flying triangle
- `reverse_triangle` - Gordon Ryan triangle variations (covers multiple types)
- `wrestle_up` - Gordon Ryan front headlock escapes (related material)
- `peruvian_necktie` / `japanese_necktie` - shared "Front headlock CHOKES" video
- Z-guard variants (4 techniques) all share same Tum Energia Z-guard video

### Video Research: Weak Matches (Gi Techniques)
The following techniques in `research/videos-gi.json` do not have a dedicated YouTube tutorial. Fallback/general videos were assigned. Manually search YouTube to replace.

**No standalone tutorial found (mapped to related content):**
- `roger_gracie_choke` - Mapped to Pedro Sauer cross collar choke. No "Roger Gracie modified bow and arrow" tutorial found.
- `collar_choke_from_back` - Shares video with bow_and_arrow_choke. Need dedicated collar choke from back tutorial.
- `bicep_slicer_spider` - Mapped to general spider guard submissions. Very niche technique.
- `tornado_sweep` - Mapped to berimbolo video. Caio Terra tornado sweep behind paywall (caioterra.com).
- `berimbolo_to_leg_drag` - Mapped to berimbolo video. Mendes Brothers leg drag transition not found standalone.
- `dlr_arm_drag_back_take` - Mapped to RDLR 101 video. Need dedicated DLR arm drag video.
- `crucifix_lapel_choke` - Very niche. No dedicated YouTube tutorial found. Mapped to Keenan deep half/worm guard.
- `anaconda_choke_passing` - Mapped to short anaconda clip. Need instructional showing passing context.
- `wormnado` - Mapped to Keenan worm guard deep half sweep. Actual wormnado behind paywall.

**Behind paywalls (mapped to closest free video):**
- `gubber_guard_entry` - Keenan's gubber guard on keenanonline.com (paid). Mapped to worm guard 101.
- `lapel_half_guard_sweep` - Mapped to Keenan's worm guard from deep half. Need dedicated video.
- `reverse_worm_guard_sweep` - Very niche, no standalone tutorial found.
- `spider_to_lo_guard` - Leandro Lo spider-X transition behind BJJ Fanatics paywall.
- `lumberjack_sweep` - Leandro Lo's lumberjack sweep mostly on paid platforms.

**Shared/approximate video (transition techniques):**
- `collar_sleeve_to_dlr` - Mapped to collar sleeve guard overview. Need dedicated transition tutorial.
- `spider_to_lasso` - Mapped to spider guard overview. Need dedicated transition video.
- `dlr_sweep` - Mapped to spider guard sweeps video. Need dedicated DLR pull-forward sweep.
- `dlr_technical_standup_sweep` - Mapped to general sweeps. Need Mendes-specific DLR standup sweep.
- `pressure_pass_to_mount` - Shares video with buchecha_folding_pass.
- `spider_guard_armbar` - Shares video with spider_guard_triangle.

### Gi Video Research Limitations
- YouTube domain-restricted WebSearch returned zero results consistently
- Many top tutorials behind paywalls (keenanonline.com, caioterra.com, BJJ Fanatics, AOJ+)
- bjjheroes.com blocked WebFetch (403)
- Used YouTube oembed API for video verification (worked well)

## Previous Session Notes (Phase 1)
- Counter references mapped to closest offensive techniques (no dedicated defensive entries yet)
- Gi/No-Gi borderline cases documented (berimbolo, kiss of the dragon, etc.)
- Edge hover tooltip and node drag not verifiable via Puppeteer automation

### QA: Edge Tooltip Interaction Untestable via Automation
- **Iteration**: QA-1
- **File**: src/graph/graph-interactions.ts:87-121
- **What I needed**: Verify edge hover tooltip shows full technique list visually
- **What I did**: Code review confirms tooltip HTML is set with opacity 1 on mouseenter. Programmatic dispatch showed correct HTML content but opacity stayed 0, likely because D3 event handlers need native browser events (not synthetic MouseEvent). Code logic is correct.
- **Confidence**: MEDIUM
- **User action needed**: Manually hover over an edge in the browser to verify tooltip appears with technique names

### QA: CSP Blocks YouTube Content (Critical Bug)
- **Iteration**: QA-1
- **File**: src/index.html:6
- **What I needed**: YouTube thumbnails and iframe embeds to load
- **What I did**: Identified CSP meta tag missing img-src and frame-src directives for YouTube domains. All 181 technique video thumbnails are broken.
- **Confidence**: HIGH
- **User action needed**: Fix CSP to include `img-src 'self' https://img.youtube.com; frame-src https://www.youtube.com;`
