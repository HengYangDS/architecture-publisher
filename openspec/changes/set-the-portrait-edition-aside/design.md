## Context

See [proposal.md](proposal.md). The booklet came in with `add-the-portrait-booklet` and
`fix-the-keys-the-booklet-class-reads` (2026-12-11) and `choose-the-longest-strip-length-that-fits` (2026-12-12),
released in 0.26.0 to 0.27.0. It rests on the committee of 2026-11-18 (`docs/research/edition-carriers-committee-2026-11-18.md`),
which named three carriers, and on `docs/research/portrait-page-form.md` for its page. Its code is the booklet's own
directory (`src/booklet/`, about 1,680 lines with its Typst class), the narrow frame its figures are drawn in
(`src/poster/compose/portrait-figure.mjs` and `matrix-narrow.mjs`, and the `portrait` input of `src/poster/plate.mjs`),
its medium in the build, the manifest, the delivery's file table and the command line, seven refusal codes, and seven
test files with a fixture, about 2,000 lines. Measured on 2026-12-13 at `21c5149d`: the booklet's own files are 6.2% of
the source's lines and 5.4% of the tests'.

## Goals / Non-Goals

**Goals:**

- The product makes two media, the plates and the page, and its documents, schema and refusals say so.
- Every plate, image, figure and page a build delivers keeps its bytes.

**Non-Goals:**

- A new portrait edition. One that the owner finds of its own value would be designed from the landscape edition as
  it then stands, as a further medium beside the plates and the page.
- The deliveries already built with a booklet: they stay where their owner keeps them, verified by their release.

## Decisions

1. **The booklet leaves the source; it is not kept dormant.**
   - Rests on: the owner's words of 2026-12-13 (the portrait edition slows the work), and the shared modules it
     reaches: the plate's layout, the house's tokens and the overview's typesetting.
   - Considered: keeping `--media booklet` as it is and adding nothing to it. Every change to those shared modules
     would still have to keep its seven test files passing, which is the cost the owner named.
   - Chosen because: removing it costs one Change; keeping it costs a share of every later one. The tag `v0.27.0`
     holds it whole.
   - Applies to: `src/booklet/`, the narrow frame, the medium's surface and its tests.
2. **Only what the booklet alone reaches is removed.** A branch, option or token is removed when no plate, figure or
   page reaches it once the booklet is gone, which the suite's coverage and `knip` show; what a landscape plate
   also reads stays. The plates' reading panel read its edge, inset and lift from the booklet's `book.answer`; the
   three values move to `plates.panel` unchanged.
3. **The delivery format keeps version 10.** The booklet joined version 10 as a member a manifest may hold, and leaves
   it the same way: a manifest without a booklet is what every build without `--media booklet` already wrote.
4. **Proof of unchanged bytes.** The twelve works' plates and pages, built with the lane and with 0.27.0 from the
   same publications revision, compare equal file by file; their manifests differ only in the publisher's version and
   in the digest of the house class (`plates.house`, `overview.house`), which stages the house tokens the Change
   edits.
5. **The queue.** `landscape-and-page` joins before `page-figures` and names this Change; `portrait-edition` leaves
   the list; `palettes-and-styles` moves to follow `page-figures`, since the owner put the landscape edition's styles
   first. The order of the rest is kept.

## Risks / Trade-offs

- A narrow-frame option the landscape layout also takes could be removed with the booklet → the comparison of the
  twelve works' bytes (decision 4) refuses the Change.
- An author who built with `--media booklet` is refused → the changelog names the change, and 0.27.0 still builds a
  booklet by name with Mise.

## Review

One reviewer that had not seen the Change read the whole of it on 2026-12-13 and found no change to a plate or the
page. Its four findings are answered:

- `omits` and `factsFor` in `src/poster/strip.mjs` were set only by the booklet's figures: the figure, the lines and
  the matrix read `measuredOf` again, as before the booklet, and the three line tests drop the `counts` it added.
- `platesOf`'s `refused` callback had no caller once the booklet's composer left: removed with its sentence.
- `docs/reference/design.md` named the release the ladder leaves in before it is cut: it now names 0.27.0, the last
  release that holds it, alone.
- Decision 4's manifests also differ in the house class's digest, which the comparison confirmed: the decision says so.
