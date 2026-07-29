# Daymark popup design QA

- Source visual truth: `docs/reference/approved-daymark-direction.png`
- Implementation: `docs/reference/popup-time-fuse-live.jpg`
- Combined comparison: `docs/reference/popup-time-fuse-comparison.png`
- Source pixels: 404 × 519 at captured density; includes surrounding Chrome frame.
- Implementation pixels: 360 × 520 at 360 × 520 CSS px, device scale 1.
- Normalization: implementation compared to the source popup’s approximately 360 px content region; source was height-contained without stretching.
- State: dark popup, default schedule, no tasks, live focus/day countdowns. Clock values differ only by capture time.

## Full-view comparison

The approved hierarchy, typography, palette, padding, control placement, and vertical rhythm remain intact. The new fuse occupies the original progress-line region plus a compact legend; no controls moved off-screen and measured scroll size remains exactly 360 × 520.

## Focused progress-region comparison

The original solid bars communicated elapsed proportion but required interpretation. The replacement preserves cyan/amber semantics while separating dim spent segments from bright remaining segments. A live ember marks the present boundary. Captions state percent spent, percent remaining, and exact compact time left. Focused comparison was required because these 9 px captions are not fully judgeable from the full view alone.

## Required fidelity surfaces

- Fonts and typography: existing Rajdhani clock and IBM Plex Mono UI retained; legend raised to 9 px for legibility.
- Spacing and layout: original 360 × 520 frame, 28 px side padding, readout rhythm, task area, and footer preserved; no overflow.
- Colors and tokens: existing navy, warm white, cyan focus, amber day, and muted gray tokens retained.
- Image quality and assets: no image assets were introduced or substituted; the fuse is functional UI state.
- Copy and content: adds plain live labels: `spent`, `still yours`, and compact time left.

## Comparison history

1. First capture: legend rendered at 8 px, a P2 readability issue.
2. Fix: increased legend to 9 px and recaptured at the same viewport and empty-task state.
3. Post-fix evidence: `popup-time-fuse-comparison.png`; captions remain compact and readable with no overflow.

## Verification

- Countdown changed from `05:21:21` to `05:21:20` after 1.1 seconds.
- Ember boundary advanced from `33.0503%` to `33.0538%` in the same interval.
- Ember animation computed as `ember-pulse`.
- Reduced-motion emulation matched and reduced animation duration to `0.01ms`.
- Browser console warnings/errors: none.
- Layout: `clientWidth = scrollWidth = 360`; `clientHeight = scrollHeight = 520`.
- Typecheck, 5 unit tests, production build, and ZIP integrity passed.

## Findings

No remaining P0, P1, or P2 findings.

## Follow-up polish

No blocking polish. Exact percentage captions intentionally update less often than the second-by-second ember and clock to avoid visual noise.

final result: passed
