# Tasks

## 1. The data and the words

- [ ] 1.1 `src/sources/change.mjs` (new): find the earlier pin (the newest release reachable from the pin whose
      commit is not the pin's), resolve each component's owned files at both pins through `ownershipAt`, and
      classify them kept, altered, added or removed with the bytes of each pin.
- [ ] 1.2 `src/plates/change.mjs` (new) and `src/plates/change-words.mjs` (new): build the record from the change
      alone, or null without a checkout or an earlier release; words in en, zh-CN, zh-TW, es and ko.
- [ ] 1.3 `platesRecord` gains `change`; `build.mjs` reads the change at the checkout when the plates are
      printed and passes it to the record; `src/plates/words.mjs` carries the change words in each language.

## 2. The page

- [ ] 2.1 `house.typ`: `_change-page(c)` sets the rows through `_list` and `_halves` as the index's do, with the
      name, bytes at the two pins and the four counts, and `plates()` sets the page after the history page and
      before the index, bookmarked `<archpub-change>`.
- [ ] 2.2 `plates_change_page_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title or lead, part name, bytes words or counts words that leave the body or the half.

## 3. The record of the change

- [ ] 3.1 `docs/reference/design.md`, `docs/reference/operations.md` and `CHANGELOG.md` describe the page and
      the refusal.

## 4. Checks

- [ ] 4.1 `tests/facts-change.test.mjs`, `tests/plates-change.test.mjs` and `tests/plates-change-fit.test.mjs`
      (new, with `tests/fixtures/change.mjs`): the two pins, the files and bytes, the record, the five languages,
      the page's place, pagination, the refusals and no page without a checkout or an earlier release; no
      existing page-count pin changes where no earlier release is reachable.
- [ ] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
