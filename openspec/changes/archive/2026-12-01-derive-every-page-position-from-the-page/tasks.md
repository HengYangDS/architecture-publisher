## 1. The frame

- [x] 1.1 State the page's foot in the tokens by distances above the page's bottom edge and derive the frame from the
      page and the edition (`frameOf` in `src/house.mjs`); done when `tests/house-frame.test.mjs` passes, keeps every
      position of the house's page, and fails before the frame exists
      (`build/runtime/work/page-20261202/run/red-missing`; it and every `run/` below are ignored and local to one
      checkout) and where the key (`run/red-key-fixed`), the rule and the foot (`run/red-foot-fixed`), the body's
      height (`run/red-body-fixed`) or its width (`run/red-width-fixed`) is written for the 1600 by 900 point page. `tests/house-frame.test.mjs` passes; it fails before the frame exists (`build/runtime/work/page-20261202/run/red-missing`, 2026-12-02) and where the key (`run/red-key-fixed`), the rule and the foot (`run/red-foot-fixed`), the body's height (`run/red-body-fixed`) or its width (`run/red-width-fixed`) is written for the 1600 by 900 point page.
- [x] 1.2 Derive the area in which the overview's text is checked from the page's size (`liveAreaOf` in
      `src/overview/checks.mjs`); done when the same test passes and fails where the area's bottom is 892 points
      (`run/red-bottom-fixed`). The same test fails where the area's bottom is 892 points (`run/red-bottom-fixed`).
- [x] 1.3 Read the frame's lines where they are drawn: the part notes' band (`src/poster/compose/notes.mjs`), and in
      the class the edition's foot, the plate's key, title block and figure, the closing facts, the overview's lowest
      block and the colophon page; derive the cover's bands and byline from the page's right and bottom edges; done
      when `tests/one-source-tokens.test.mjs` passes with the frame's key, rule and foot among the values it refuses
      written again, no file of `src/` reads `edition.bodyBottom`, `edition.key`, `edition.rule` or `edition.foot`,
      and `tests/house-frame.test.mjs` passes and fails on dev's class, which writes the 1600 by 900 page's positions
      (`run/red-typst-numbers`), and where a line of the class's frame reads another token (`run/red-typst-rule`). `tests/one-source-tokens.test.mjs` passes with `frame.key`, `frame.rule` and `frame.foot` among the values it refuses written again; no file of `src/` reads the former tokens; `tests/house-frame.test.mjs` fails on dev's class (`run/red-typst-numbers`) and where a line of the class's frame reads another token (`run/red-typst-rule`).

## 2. No output change

- [x] 2.1 Compose the 82 published plates on dev and on the Change; done when every plate has the same digest, draws
      the same and draws as many layouts on both (`run/c82`). On dev f4edc309, of the 82 plates none differs in digest or drawing, and each draws as many layouts (`run/c82`, 2026-12-02).
- [x] 2.2 Typeset the twelve published editions on dev and on the Change; done when every page image is the same. The twelve editions typeset with dev's code at 34f807a5 and with the Change: all 94 page images are the same, byte for byte (`build/runtime/work/page-20261202/run/works` against `release-0-25-0/run-34f807a5/works`, 2026-12-02).

## 3. Documents and verification

- [x] 3.1 Document the frame's tokens and their derivation in the development reference; done when
      `npm run check:docs` passes. `npm run check:docs` passes with the development reference.
- [x] 3.2 Add the Changelog's entry under the unreleased version's `Changed`; done when it stands there. The Changelog's entry stands under the unreleased version.
- [x] 3.3 Run every affected light test, the heavy tests that reach the Change in the holder's heavy pre-run, and
      `npm run check:static`; done when all pass, among them `tests/overview.test.mjs`, which pins the overview's
      image, and `tests/edition-key-line.test.mjs`, `tests/edition-index.test.mjs` and
      `tests/edition-contents.test.mjs`, which read the frame. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
- [x] 3.4 Measure the branches of the Change's lines under c8 with the light tests that reach them; done when every
      branch on them is taken (`run/c8-2`). c8 over the light tests that reach the Change takes every branch arm on its lines (`run/c8-2`, 2026-12-02).
- [x] 3.5 Move `portrait-edition` before `page-figures` in the product contract's queue, with its dated paragraph;
      done when `tests/evolution-queue.test.mjs` passes on a dev that holds `compositions` ticked. `tests/evolution-queue.test.mjs` passes with `portrait-edition` before `page-figures`.
