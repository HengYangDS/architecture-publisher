---
subject: architecture-publisher:design-methodology
role: reference
state: canonical
relations:
  governed_by: product-contract.md
---

# The design methodology of the edition's pages

This reference is the methodology for designing a page of the edition from
its question to its printed image. It is distilled from the house figure
language, the diagram-design skill's type references, the dataviz skill,
chart-grammar literature (Bertin; Mackinlay's expressiveness and
effectiveness principles), difference-map research (Archambault, Purchase
and Pinaud, GD 2010), and the chart catalogues of Apache ECharts and
commercial BI tools. It governs every page in every style and language.

## 道 — the principles

1. **A page answers one question.** The question is written first; the
   answer sentence is the page's conclusion and is drawn from the figure's
   own data, never from a second source.
2. **A figure is an argument, not decoration.** Every mark stands for one
   datum with one source: the model, the measured diff, or the model
   author's written note. Nothing is drawn that has no source; on the four repository pages no
   byte count, file count or scale enters the figure.
3. **Form follows the data's own shape.** The data's type (hierarchy,
   relation, time, change) picks the mark system before any styling.
   Expressiveness first: show exactly the data's distinctions; then
   effectiveness: rank encodings by how accurately a reader perceives them
   (position > length > area > colour).
4. **One focal point, a bounded encoding.** The budget is the skill's:
   about eight components, ten relationships, eight ledger entries. A
   second channel (colour, weight, pattern) repeats identity only where it
   helps the reader tell elements apart, never as ornament. Colour is the
   last and weakest channel; greyscale must still read.
5. **Style is skin; structure is bone.** The six styles choose the region a
   figure stands in, the faces, the paper, the ink and the look of the page.
   The question, the answer, the figure's parts, relations and encodings stay
   the same, and the grid that sets its cards is stated once for all styles:
   in every style and language a card's row and column follow from the view,
   the region and the type step, never from a name or a label.
6. **The page is fixed and must be filled.** A page is one plate of fixed
   size; the figure is composed to fill its body. When data overflows, the
   drawing degrades by folding (fewer levels, grouping) and never by
   shrinking text; when it still cannot fit, the page refuses with a named
   reason.
7. **Faithfulness before beauty.** A label is the name as written; an
   absence is left absent; an uncertain reading is marked as such.

## 法 — the rules

### Choosing the form

| Data's shape               | Form                                         | When it fits                                | Reference                                 |
| -------------------------- | -------------------------------------------- | ------------------------------------------- | ----------------------------------------- |
| Hierarchy, no quantity     | nested boxes / tree                          | one parent per child, trace parent to child | diagram-design `type-nested`, `type-tree` |
| Hierarchy with quantity    | treemap, sunburst, icicle                    | nesting and a measure to compare            | `type-treemap`; dataviz form heuristic    |
| Containment by rank        | ranked layers, dependency graph, arc diagram | a node with several parents                 | `type-dependency`                         |
| Flow between ranks         | Sankey                                       | quantities move between stages              | `type-sankey`                             |
| Change between two anchors | delta map: before, changes, after            | added, removed and modified elements        | `type-architecture-delta`                 |
| Time                       | track, lane, ribbon                          | ordered milestones                          | `type-timeline`, `type-git-graph`         |

### The encoding vocabulary

- **Containment** carries hierarchy: a box inside a box is a child.
- **Stroke weight** carries importance: a hub's line is twice as heavy.
- **Line pattern** carries state: planned is dashed, retired is dotted, a
  boundary is dash-dotted.
- **Marks** carry change: added is `+` with a solid outline, removed is
  `−` with a dashed outline, modified is `Δ` or an inset rule stating the
  old value → the new value.
- **Labels** carry names, in the reader's language, as written.
- **Colour** repeats the marks' meaning (added green, removed red,
  modified amber) and is never the only carrier.

### Composition

- The body is filled: a main area for the child with the most boxes under
  it, a side column (or up to three equal columns) for its siblings, drawn
  to the deepest level the body's height holds.
- Reserved zones — title, answer, legend, footer — are measured before the
  figure is placed; nothing is drawn under them.
- The legend stands above the footer and never overlaps it.
- The anchors of a change page are the newest release tag before the
  pinned commit and the pinned commit itself; with no earlier release
  there is no change page.

### Checks before a draft is shown

Every page passes, in the sketch and again in the built image:

1. The question, the answer sentence and every drawn item trace to one
   source.
2. Every label is as written; nothing is truncated, wrapped into overlap
   or drawn over another mark.
3. The figure reads in greyscale, in every style, in both languages.
4. The page is filled without overlap; reserved zones are clear.
5. Unusual input (deep tree, many siblings, one child, no change) either
   draws correctly or refuses with a named reason.

## 术 — the techniques

- **Fit by measurement.** Typeset the figure, measure its height, and pick
  the deepest level whose height fits the body (allow 0.5 pt). The house
  layout is `box-of(node, width, depth, limit)` in `src/overview/house.typ`;
  splitting picks the main child by subtree box count within the depth
  limit and only when the main area still fits its requirement.
- **Squarified treemap** (Bruls et al., 2000) for area comparison: sort
  descending, lay each row against the shorter side so aspect ratios stay
  near 1.
- **Ranked rows** for dependency graphs: depth is the row, forward edges
  point down, at most one back-edge routed outside the stack.
- **Redundant change encoding** (colour + mark + outline pattern) as the
  difference-map literature found most readable; the ledger states each
  change in words with its old and new value.
- **Draft first.** An HTML sketch at the plate's aspect (1600×900),
  screenshotted, is the design shown before any code.
- **Words as data.** The model author writes `history` and `changes`;
  templates only assemble the answer sentence from those words.
- **Text edges.** Chips use normal text edges with explicit leading and
  spacing; baseline edges collapse line height when a chip wraps.

## 用 — the tools

- **Typesetting**: Typst house class `src/overview/house.typ`; page
  modules under `src/plates/`; word modules `src/plates/*-words.mjs`.
- **Data**: the model (`model.json`), its `history` and `changes` fields,
  and `src/sources/change.mjs` for the measured per-part diff between the
  two anchors.
- **Checks**: `tests/plates-*.test.mjs` through `tests/fixtures/plates-typeset.mjs`
  (`typst eval`, `query(<archpub-tree-box>)`); `ethos prove`.
- **Drafts**: HTML in `build/design-drafts/`, rendered by
  `playwright screenshot --viewport-size="1600,900"`.
- **Builds**: the CLI `build publications/<work>/<locale>/model.json`
  into a new directory; each page's image at the width `--png` names,
  3840 px by default, and each plate's figure alone as PNG and SVG.
- **Skills and sources**: `cathrynlavery--diagram-design` type
  references; `dataviz`; `tt-a1i--archify`; Apache ECharts chart types;
  ApexCharts' hierarchy guide; the difference-map paper.

## 流程 — from design to presentation

1. **State the question** the page must answer and the one-sentence answer.
2. **Name the data and its source**; mark what the model author writes.
3. **Pick the form** from the table in 法; record the rejected alternatives.
4. **Fix the encodings and the composition** from the vocabulary in 法.
5. **Draw the HTML draft** and screenshot it; show it for review.
6. **Align on the design**; only after approval implement.
7. **Implement in Typst** with tests for fit, refusal and unusual input.
8. **Rebuild the works and show the built pages**; then, on the
   acceptance, publish.
