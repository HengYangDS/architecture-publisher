# Design

## Context

See proposal.md — Why. The product typesets the print edition from `src/edition/` with the house class under
`renderers/house/`, composes plates from the shared composition rules, and stages everything through
`src/build.mjs` into a delivery with a manifest. The house's tokens (`src/house.json`) own every measure the
class prints; `src/locales.json` and `src/locale.mjs` own every word the publisher sets itself. A prototype of
the booklet (record builder, Typst class, tall-frame figure composition) stands in
`build/runtime/work/portrait-design-20261202/v6/` and its samples were accepted by the owner on 2026-12-04.

## Goals / Non-Goals

**Goals:** one more carrier with its own reader, page and words, delivered from the same model and the same
engine; every size in one token group; every printed word in the words table; the existing media byte for byte
unchanged.

**Non-Goals:** the landscape edition's or the page's look; publication of the booklet; a second progress or
acceptance path — the delivery's existing manifest and checks own those.

## Decisions

- **A sibling module, `src/booklet/`, not a mode of `src/edition/`.** The carriers differ in reader, page form
  and words; one module would carry two page systems and two word sets behind a switch. The booklet reuses the
  model normalizer, the composition rules and the delivery writer through their existing interfaces.
- **Every size in the house's `book` group.** The prototype's accepted sizes were values in the class; they move
  to `src/house.json` `book.sizes` (title 34/44, question 17/26, answer 24/34, answerSmall 22/32, entry 15/24,
  entryLabel 14/20, viewNumber 12/16, beside the existing cover, reading, caption, table, detail, running). The
  class reads them once; no page sets a number by hand. Alternative — a booklet-only token file — rejected: the
  house already owns the portrait page frame (`book.page`), and two token owners would drift.
- **The page's adaptation is measured, not authored.** The class measures the head, the answer and each entry at
  its column width, and picks the first way that leaves the figure at least 280 pt: every detail at the entry
  role; then the first n details of each part, n falling; then the first detail at the small roles. A view is one
  page; the remainder is a sentence with the parts' chapter's page range. Alternatives considered: a second page
  (refused by the owner, ASKS 150); names without details on dense pages (the words would have no work, ASKS
  148–149); fixed truncation by character count (cuts mid-sentence).
- **Figures from the same composition rules, composed per page.** `src/booklet/figures.mjs` calls the existing
  engine with the frame the page leaves, three cards a row at most, lanes at the sides, and the landscape's own
  choice of form; the result is staged as one PNG per view with each card's box, as the landscape stages plates.
  Alternative — cutting the landscape's plate figure — refused by the owner (ASKS 143, 146).
- **The medium stays out of the default.** `--media` accepts `booklet`; the default remains `edition,page`, so an
  existing delivery's bytes, manifest and checks do not move. Alternative — deliver the booklet by default —
  rejected: every existing consumer's manifest would change in one release.
- **One class file, staged.** `renderers/house/booklet.typ` is the class; the build stages it with the record and
  the house tokens beside the figures, as the edition stages its class. No second template copy.

## Risks / Trade-offs

- A dense page's figure falls to 280 pt and its card text with it → the sample pages are the acceptance; a
  composition change that enlarges card type is the composition item's, not this Change's.
- Composition time per work grows by one figure pass and one Typst run → measured in the tests; the booklet is
  opt-in.
- Chinese justification gaps near the limit → the build measures the built pages (`spread-lines`) in a test over
  the two sample works and fails over 0.20 em.
- Two token owners could drift → the class reads `book` once; a test refuses a booklet page whose sizes differ
  from the tokens.

## Migration Plan

The prototype's files are adapted, not copied: the record builder joins `src/booklet/record.mjs`, the class
`renderers/house/booklet.typ`, the figure composition `src/booklet/figures.mjs`. The work directory's prototype
stays as captured evidence and is retired through its own item once the product delivers the same pages
(byte comparison of the accepted samples is the acceptance). Rollback: remove the medium from `--media` and the
delivery writer — no other medium's bytes change.

## Open Questions

None that change the specs or the approach. Publication of the booklet and its gallery stay the owner's later
decision.
