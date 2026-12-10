# Proposal

## Why

The product delivers the print edition, the interactive page and the data. A reader who holds a tablet upright
or reads at a laptop has no carrier made for that reading: the print edition is a landscape page for a room, and
the page is a web view. The owner fixed the portrait booklet's form and words over 2026-12-03 and 12-04 (ASKS
139–150) and accepted the sample pages on 12-04 09:5x; the design now exists only as a prototype in a work
directory, outside every product path, test and delivery.

## What Changes

- A new medium, `booklet`, that `archpub build` and `archpub check` accept in `--media` beside `edition` and
  `page`; it stays out of the default so that an existing delivery's bytes and manifest do not change.
- The delivery gains `<model id>-booklet.pdf`, typeset by the bundled Typst with the booklet class: 900 × 1272 pt
  pages (1:√2), a cover, the contents with the booklet's one key, the overview, one page a view, and the parts as
  back matter.
- The words of a view page as the owner accepted them: the view number, title and question; the figure; the
  answer at its display role; a rule; the parts the figure first shows with their details as justified
  paragraphs in two measured columns; a view is one page, and where every detail cannot fit, each part carries
  its first details and a line points into the parts' chapter.
- The booklet's figures are composed for the tall frame from the same composition rules as the landscape's,
  keeping the landscape's forms; the figure gives way to the words (400 → 280 pt; taller when a page first shows
  at most two parts).
- The booklet's sizes live in the house's `book` tokens; its printed words live in the locale table; links and
  the PDF outline as the sample shows them.
- No existing medium, delivered byte, manifest field or requirement changes; the print edition, the page and the
  data stay as they are.

Out of scope: publishing the booklet, the web carrier, and the two forms the owner refused (a view's figure drawn
as the matrix when the landscape draws tiers; a reference block continued onto a second page).

## Capabilities

### New Capabilities

- `portrait-booklet`: the portrait booklet as a carrier — its page form, the words of its pages, its figures for
  the tall frame, its delivery file and its links.

### Modified Capabilities

- `edition-delivery`: the Media requirement names the media a build accepts; it gains `booklet` without changing
  the default or any other media's output.
- `architecture-model`: a model's palette and page style are top-level fields, `palette` and `style`, and `edition`
  is gone; the model's version is 4, and `archpub migrate` moves a version 3 model's `edition.palette` to `palette`.
  A palette states four dye steps, one per age band.

## Impact

New: `src/booklet/` (the record, the class and the tall-frame figure composition), a Typst class under the
house's renderer, the booklet's words, `src/type.mjs` for the type ladder, and the `book` token group in
`src/house.json`. Changed: the command line's media option and the build's medium dispatch, the delivery writer,
the manifest's media records, the model's schema and its readers (`palette.mjs`, `style.mjs`, `load.mjs`, the
importer's version 3 migration), the house's `edition` token group renamed `plates`, tests and the product
contract's Outputs section. No dependency changes.

Queue: `portrait-edition`.
