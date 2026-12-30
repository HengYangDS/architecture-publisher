## Context

`src/poster/kerning.mjs` reads pair kerning from a house face's GPOS table, and its comment justified reading it
in the engine: "The font reader the engine measures with does not read extension lookups, where Source Sans 3 and
Source Serif 4 keep their pair adjustments, so the engine reads them here." It adds that Source Serif 4's feature
names one more lookup, which closes up the interpunct of a Catalan `l·l`, "and the engine measures that the wider."

Since the Change `supply-upgrade` the vendored reader is opentype.js 2.0.2. Both sentences were measured against
2.0.0 and 2.0.2 on the bundled faces: each version parsed the same face and
`getAdvanceWidth(text, size, {kerning: true})` was compared with `{kerning: false}`.

- Source Sans 3 Semibold, "Architecture Publisher" at 16 pt: 2.0.0 gave 154.288 pt with kerning and 154.288 pt
  without; 2.0.2 gives 153.552 pt with and 154.288 pt without.
- Source Serif 4 Regular, `l·l` at 14 pt: 2.0.0 gave 12.544 pt either way; 2.0.2 gives 12.404 pt with kerning and
  12.544 pt without. `col·lecció` at 14 pt: 59.724 pt either way in 2.0.0; 59.444 pt with and 59.724 pt without in
  2.0.2.
- The engine's own measure under 2.0.2 equals the reader's kerned width to the bit: 129.892 pt for "Architecture
  Publisher" in Source Sans 3 Regular at 14 pt, 172.746 pt in the semibold at 18 pt, and 12.404 pt for `l·l` at
  14 pt.

So the reader reads the extension lookups since 2.0.2, and its kerned width for `l·l` now equals the engine's;
what stays true is that the engine reads the pairs itself and adds them to the unkerned advances, so its measure
does not rest on the reader's kerning. The research on opentype.js and shaping is
[static architecture pictures](../../../../docs/research/static-architecture-pictures.md).

## Goals / Non-Goals

Goals: the module comment states what the engine does and what the vendored reader reads. Non-goals: changing any
code, the engine's measure or the supply.

## Decisions

- Rewrite the two false sentences, keep the paragraph on the lookups not read, and put the measured widths in the
  comment so the next reader can check them.
- Name `carriers`: a maintenance Change may not change a drawing source, and a queued Change must name the first
  item no unfinished item precedes. This Change serves none of the item's behaviour and changes none.

## Risks / Trade-offs

A comment-only Change still lands through the full proof; it changes no result a work is built from.
