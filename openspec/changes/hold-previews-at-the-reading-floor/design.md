# Design

## Context

Archify's reader crops a preview to its drawing with 6 px around it and sets its figure at least as wide as its
smallest text needs to reach 10.875 px, three quarters of the 14.5 px body text. Beside the steps it splits the
panel's spare width evenly between the figure and the 320 px step column; stacked above them it lets the figure
grow to the panel. Either way it caps the figure at 1.25 times the drawing's native width. Primary component labels
are 11 units, so beside the steps their size is `11 × (890 + need) / (2 × native)`, where `need` is the readable width
of the smallest text. With a 9-unit sublabel that is 13.29 px or more; with the 9.2-unit sublabel Archify draws on
the Big Bank tiered view's 840-wide candidate it is 13.22 px.

## Goals / Non-Goals

**Goals:**

- Predict the preview's label size from Archify's own measure of the diagram's smallest text and the reader's rule.
- Never choose a candidate whose preview draws primary labels below the 13.25 px floor when one meets it.

**Non-Goals:**

- Changing the reading floor or Archify's bundled supply.
- Changing how the reader lays out a preview.

## Decisions

1. **Smallest text from Archify's verdict.** `composition.desktopReadability.minimumSourceTextPx` reports the
   smallest node text size. A diagram with boundaries also carries a boundary label, which Archify prefers at 9
   units, so the model keeps `min(measured, 9)` when boundaries exist and the previous fallback when no measure is
   reported.
2. **A predicted label size beside the floor.** `previewLabelPx` follows the reader's figure width: `need =
ceil(native × 10.875 / smallest) + 2`; beside the steps the figure is `min((890 + need) / 2, widest)`; stacked
   it is `min(1246, widest)`; `widest = max(need, ceil(native × 1.25))`; a preview never draws wider than 1.25 ×
   native. On the Big Bank tiered candidate (native 731, smallest 9.2) it predicts 13.2195 px against the browser's
   13.21946 px, and on the 960-wide candidate (native 700, smallest 9.4) 13.3729 px against 13.3727 px.
3. **The floor ranks first.** A candidate whose preview falls below the floor violates a SHALL of the contract, so
   it ranks after every candidate that meets it, ahead of route defects.

## Risks / Trade-offs

- A diagram whose preview is wider than the cap draws its labels at 13.75 px, so the floor mostly decides between
  lesser route defects when the candidates are close in width. Where every candidate falls below the floor the
  choice still takes the best-ranked one, as before.
