---
subject: architecture-publisher:research-figure-forms
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Figure forms for the repository pages

## Question

Which chart forms and encodings, among the practices of Apache ECharts, commercial business-intelligence tools and
the installed skills, best carry the four repository pages: structure, opened part, history and change?

## Short answer

Hierarchy without quantity reads best as nested boxes or a tree; hierarchy with a measure as treemap, sunburst
or icicle; several parents as a dependency or arc diagram; flow as a Sankey. Change between two anchors reads
best as a difference map that marks added (`+`, solid outline), removed (`−`, dashed outline) and modified
(`Δ` or an old-to-new rule) with colour as a second channel.

## What was read or measured

- `cathrynlavery--diagram-design` type references (`type-architecture-delta`, `type-nested`, `type-treemap`,
  `type-dependency`, `type-tree`, `type-sankey`), read directly from the skill library on 2026-12-29.
- The `dataviz` skill and `tt-a1i--archify` descriptions; Apache ECharts chart types (graph, tree, treemap,
  sunburst, sankey, heatmap) read from the ECharts documentation and cheat sheet.
- ApexCharts' guide "Choosing a visualization for hierarchical data" (tree when no quantity; treemap, sunburst or
  icicle when nesting and quantity; icicle or treemap for precise leaf comparison).
- Archambault, Purchase and Pinaud, "Difference Map Readability for Dynamic Graphs" (GD 2010): colour difference
  maps of added, removed and persisted elements reduced errors and were preferred.
- Software-architecture diff tools (zindex, DZone "Diff'ing Software Architecture Diagrams", Visual Paradigm,
  Sparx EA baseline compare) mark added, removed and changed elements and relationships; added green, removed
  red, changed amber is the common palette.
- The house figure language, `docs/research/figure-language.md`: hub lines twice as heavy, planned dashed,
  retired dotted, the boundary dash-dotted.

## What was found

- Form follows the data's shape before style.
- Marks and outline patterns carry change; colour repeats them and never stands alone.
- The difference-map literature covers added, removed and persisted; modified is expressed by a mark or an
  inset rule that states the old value and the new value.

## What is not established

- The exact URLs of some web sources were not kept; they are named by title.
- No perceptual test has been made on this publisher's own pages.
