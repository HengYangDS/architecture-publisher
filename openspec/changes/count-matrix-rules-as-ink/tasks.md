## 1. The measure

- [x] 1.1 Count a matrix's rules as strokes within its grid; done when the light test finds one stroke a rule, each
      across the whole grid and twice its weight across, and finds that the rules divide the largest blank rectangle
      and leave the blank band as it is. `tests/poster-matrix.test.mjs` finds one stroke a rule across the whole grid, twice its weight across, and finds that the rules divide the largest blank rectangle and leave the blank band as it is.
- [x] 1.2 Keep every other plate; done when the published works' census changes only the 11 matrix plates' measures
      and no plate misses a gate it passed. The census of the published works changes only the 11 matrix plates' measures; 36 of 76 pass the blank gate and no plate misses a gate it passed (`compositions/matrix-ink-change/report.md`, 2026-11-29).

## 2. Documents, record and checks

- [x] 2.1 Describe the measure in the compositions reference and record the committee on the research page; done when
      `npm run check:docs` and `npm run check:generated` pass. `npm run check:docs` and `npm run check:generated` pass with the compositions reference and `docs/research/matrix-choice.md`.
- [x] 2.2 Record the change in the Changelog; done when its entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 2.3 Run the checks; done when every affected test, the heavy tests and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
