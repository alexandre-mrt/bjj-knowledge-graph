# Night Shift Problems — 2026-03-26 (Phase 3: Projections)

> Items that need your attention. Run `grep -r "NIGHT-SHIFT-REVIEW" .` to find marked code.

## Summary
- 4 uncertainties
- 0 tasks blocked
- 0 fixes failed
- 3 assumptions made

## Problems

### Video Research: Takedowns (videos-takedowns.json)

1. **WebSearch tool limitation**: The WebSearch tool does not return direct YouTube URLs. Had to use WebFetch on intermediary blog/article pages to extract embedded video IDs. Some video titles are inferred from context rather than exact YouTube titles.

2. **Techniques without ideal video match** (video assigned is close but not exact):
   - `kata_guruma` — Could not find a dedicated fireman's carry/kata guruma BJJ tutorial with a verified YouTube URL. Assigned a Harai Goshi counter video from a similar grappling context.
   - `guard_pull` — Could not find a standalone guard pull tutorial YouTube video. Assigned a general underhook/guard pull dilemma video.
   - `imanari_roll` — Could not find a pure Imanari Roll tutorial video with verified URL. Assigned a related flying armbar/Imanari nogi video.
   - `kouchi_gari` — Could not find a dedicated kouchi gari tutorial. Assigned a basic footsweep video that covers kouchi gari alongside de ashi barai.

3. **Techniques not covered** (no video found at all):
   - `sumi_otoshi` (Corner Drop) — Too rare/niche for standalone YouTube tutorials
   - `tsuri_goshi` (Lifting Hip Throw) — Primarily a traditional judo technique, no BJJ-specific tutorial found
   - `hiza_guruma` (Knee Wheel) — No verified YouTube URL found

4. **Assumptions made**:
   - Video titles from Submission Searcher pages are sometimes auto-generated and may not exactly match the YouTube video title
   - Some channels are inferred from the hosting page rather than verified on YouTube
   - The `ouchi_gari` video ID (`mo-3UbB6jdc`) is from BJJ World but the exact content match could not be independently verified
