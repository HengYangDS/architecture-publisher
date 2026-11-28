---
subject: architecture-publisher:compositions
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Compositions reference

The [operations reference](operations.md#layout-and-media) lays a view out in rows and sets its plate; this page says
how the plate's composition is chosen and drawn: in tiers with its fill, or as a matrix, a radial figure or a spine.

## Tiers and their fill

A plate in tiers fills the blank its rows leave, from the model ([why and how](../research/tiers-fill.md)). A lone card
of the figure's first or last row whose category may span the figure (the [categories](model.md#kinds) table says
which), and to which at least half the cards of the row beside it relate, is drawn as a band across the figure in the
card's tokens, its text at its column's width at its left; each relation from that row enters it straight at its other
end's column. A card outside the system alone in the figure's first or last column, with no other card within a column
of it, whose category may span the figure, and to which enough of the figure's cards and of its nearest column relate
([the numbers](../research/tiers-fill.md#the-side-card-and-the-ranked-layout)), stands on its side: it spans the
figure's height, and each wire to it ends at its edge; no wire may run through it. Beside a chosen figure that misses a
balance gate, the publisher draws the same figure with each row of two or more cards spread between its insets; a figure
with a card on its side keeps its rows. A band or a card on its side is kept only where its figure and its plate wire no
worse than drawn plain, and no fill may bring an outside card inside the system's boundary.

The plate takes the justified figure, its cards on their side and a ranked layout each on one set of terms, read on the
plate as it would be published: with it, the plate passes a balance gate it misses without it, misses none it passes
without it, and wires no worse. A plate any of whose figures took a card on its side is planned again with every card
upright, and keeps its cards on their side only where the plate it would publish stands one and takes that plate over
the upright one. A plate that still misses a gate is planned ranked: among the compositions that wire as well as the
best, the blank-rectangle gate passed before the larger type step. The ranked layout is weighed against the plate so far
decided, and is refused besides where it leaves a larger blank rectangle, sets the cards' names smaller, sets any
relation's label on more lines or stands a card on its side that the other does not. Cards on their side and a ranked
layout are the tiers figure's: the composition is chosen on the plate with neither, every card upright and unranked, and
a plate drawn as a matrix, a radial figure or a spine takes its box. The composition records `bands`, the bands drawn
plain as `unbanded`, `sides`, the cards drawn upright instead as `unsided`, `ranked: true` and `justified: true`, each
only where it applies.

## The matrix, the radial figure and the spine

A view drawn as a matrix, a radial figure or a spine ([when](model.md#views)) keeps the box its figure in tiers takes
beside its reading, so the plate's width, reading and summary are those of tiers. In a matrix each part has a row and
a column, in the order its relations flow, sources first and the parts of a cycle together; a cell holds the label of
the relations from one part to another, tinted in their line's colour, and the number of files they cite where the
edition counts them. A label that every mark of a row or a column shares is said once at its head, the boundary is a
bracket over the inside rows and columns, and the empty corner reads "from ↓ to →" in the edition's language. The
matrix takes the largest type step at which it fits; it draws no line, so it has no crossing, route or bend, and its
balance counts its heads, its filled cells at their tint and its words as mass and its rules as strokes, as a wire
counts, so an empty cell is not blank; not its diagonal or brackets. Its
composition records `kind: "matrix"` and, as `tiers.routes`, the route defects of the full-width tiers figure that
chose it, with its bands where it keeps them. Its key draws the boundary as a bracket and a planned or retired status
as a cell edged in its dash, as the matrix draws them.

A radial figure ([why](../research/radial.md)) sets the part related to the most others in the middle and the others
round it, a part outside the repository beyond the boundary; a centre outside it is not drawn. Its lines run straight
at any slant, each label on its own line and as far from other lines as the route measure's label clearance. It takes
the largest step it is drawn at, recording `kind: "radial"`, its `centre` and, as `tiers.step`, its tiers figure's
step. Where the rule's radial figure cannot be drawn or would set smaller type, the plate falls to the matrix's rule
and records `refused` with `kind: "radial"` and `why`: `parts`, `cards`, `boundary`, `lines`, `labels` or `type`.

A spine ([why](../research/spine.md)) folds the view's main path into two or three rows read left to right and back, the
line turning down at the frame's side under an arrowhead; every other part stands above or below the station it relates
to most, a part outside beyond the boundary or in a row of its own, and one related to no station above or below the
rows. Lines run across and down: a branch's with one bend at most, a relation between stations not next to each other
down, with one bend or as a Z, or, for one at most, over or under its row. No card comes nearer the frame than the
grid's row padding. Each relation from a station to the next takes the table's heavy weight, dye and arrowhead, as one
into the hub does, and the key names that line the main path; every other line is plain. Of the steps from its tiers
figure's up where the rule takes it, and of all where its view names it, it takes the figure with the fewest crossings,
then route defects, then gates missed, then the largest step, recording `kind: "spine"`, its `stations`, the cards in
each of its `rows` and, as `tiers.step`, its tiers figure's step. Where none is drawn, or the rule's would set smaller
type, the plate records `refused` with `kind: "spine"` and a `why` from the radial figure's list, `parts` meaning a
main path too short to fold; a spine the rule took falls to the matrix's rule.
