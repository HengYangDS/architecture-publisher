## 1. The levers

- [x] 1.1 Set a lone outside card on its side where two cards and half the nearest column relate to it and a gate is
      cleared; done when the light tests take it for such a card and refuse it with one wire, under half the column,
      for an actor and where no gate is cleared. `tests/layout-side.test.mjs` takes a side card for an external card two cards and half the column relate to, and refuses it with one wire, under half the column, for an actor and where no gate is cleared.
- [x] 1.2 Rank a tiers plate's layouts by blank under the three refusals; done when the light tests take a layout that
      clears the blank gate and refuse one whose blank rises and one that wraps a label more. `tests/plate-terms.test.mjs` takes a ranked layout that clears the blank gate and refuses one whose blank rises and one that wraps a label more.
- [x] 1.3 Keep every plate neither lever takes; done when the published works' census changes exactly the seven
      plates the decision names, 25 of 76 pass the blank gate, and no plate misses a gate it passed. The census of the published works changes exactly the seven plates the decision names; 25 of 76 pass the blank gate and no plate misses a gate it passed (`compositions/side-rank-change/report-code-2.md`, 2026-11-28).

## 2. Documents, record and checks

- [x] 2.1 Describe the levers in the references and record rounds 2 and 3 on the research page; done when
      `npm run check:docs` and `npm run check:generated` pass. `npm run check:docs` and `npm run check:generated` pass with the references and `docs/research/tiers-fill.md`.
- [x] 2.2 Record the change in the Changelog; done when its entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 2.3 Run the checks; done when every affected test, the heavy tests and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
