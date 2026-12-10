---
subject: architecture-publisher:design
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# The design system

Every page this product sets — a landscape plate, a page of the portrait booklet, the figure on an HTML page — is
drawn on the same four ladders and built from the same inventory of elements. The values live in `src/house.json`;
this page states the rules they follow and the elements they serve, so that a medium chooses _which rung_ and never
_what number_.

## The three layers

1. **Tokens** (`src/house.json`): four ladders — space, type, stroke, colour — and the faces. A ladder states a
   ratio and an anchor; every value a page prints is a rung on one of them, or derived from a rung.
2. **Elements** (`src/house.json`, the renderers): what a page may be made of. Each element is defined once in
   meaning and tokens, and expresses itself — or declares that it has no expression — in each of the three forms.
3. **Composition** (per medium: `src/edition`, `src/booklet`, `src/map`): the page frame, the role-to-rung tables,
   and the order of elements on a page. A change here never changes a ladder.

A renderer _places_. It may not hold a size, a gap, a stroke width or a colour: it reads a role. A number in a
renderer is a defect, and `tests/one-source-tokens.test.mjs` refuses one.

## The ladders

**Space.** Anchor 8; rungs at ×1.5 — 8, 12, 18, 27, 40. A page margin is a whole number of anchors (portrait:
side 64, head 88, foot 72; landscape: margin 48). Two gaps closer than a third of their difference cannot be told
apart and are one rung. The landscape's gutter (40) and the portrait's largest gap (27) stand the same distance
apart on the page, which is why one ladder serves both.

**Type.** Anchor 16; rungs at ×1.2 — …, 11, 13, 16, 19, 23, 28, 33, 40, 48, 57, 69, 83, 99. A role is a rung,
never a size: the booklet's fifteen roles take seven of them, a figure takes one body rung and a step table, and a
pitch is not chosen but derived — the size times the leading that size asks for (1.5 below 28, 1.3 below 48, 1.08
above), rounded to the page's grid.

The landscape plate's four sizes (34, 18, 12.5, 11) are the one exception, and it is recorded rather than hidden:
they are accepted values that this change's goal holds byte for byte, and each is within a point of the rung it
will take (33, 19, 13, 11) when the plate's type is next revised. A plate's figure scale (14–48) is the same
ladder rounded to whole points for drawing; it moves when its own figures move.

**Stroke.** Anchor 0.4; rungs at ×1.4 — 0.4, 0.6, 0.8, 1.1, 1.6, 2.2, 3.0. A hairline, a rule, a line, a ring, a
border and the cover's bar are six rungs, not twenty-one values. A dash is stated with its line row, in the
plate's drawing space.

**Colour.** A scheme states a ground, an ink, a body, a meta and a rule colour, an accent and a signal, four dye
steps ordered by recency, and the figure's surface, edge, exterior, boundary, retired, tint and shadow roles. A
renderer names a role; only `src/house.json` states a value.

**Faces.** Four faces are supplied: a sans, a serif, a display serif and a Chinese sans. No serif Chinese is
supplied, so a Chinese edition's serif and display fall back to the sans and its hierarchy rests on size, weight
and colour alone; this is a supply gap, not a design choice.

## The elements

Each row is one element: what it means, and how each form expresses it. `—` means the form has no expression for
it, and that is a decision, not an omission.

| Element     | Means                                                                 | Landscape plate                          | Portrait booklet                                   | HTML                   |
| ----------- | --------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- | ---------------------- |
| mark        | an ordered step, or a part's node                                     | a numbered disc on the spine             | a numbered mark, filled where the step names parts | a badge                |
| card        | one component                                                         | a card: name, kind, details, a strip     | — (prose carries it); the key card                 | a card                 |
| strip       | a part's size                                                         | a bar in its card                        | —                                                  | a bar                  |
| relation    | one part acts on another                                              | a line                                   | a line between marks                               | an edge                |
| emphasis    | many relations lead into one                                          | double the relation's weight, an arrow   | —                                                  | a heavier edge         |
| boundary    | the edge of the described repository                                  | a dashed region                          | —                                                  | a region               |
| state       | planned or retired                                                    | dashed or dotted, as its line row states | as its line row states                             | as its line row states |
| panel       | a passage set as one                                                  | a padded figure                          | a tinted block with an accent edge                 | a callout              |
| rule        | a division                                                            | a hairline or a rule                     | a hairline or a rule                               | a hairline or a rule   |
| key         | how to read the page                                                  | a key line                               | a key card                                         | a legend               |
| figure band | the drawing's box                                                     | one band, 70% of the body                | the rest of the page above the answer              | full width             |
| course      | an ordered run of steps with parallel stations, a return and a record | —                                        | the overview page                                  | the summary page       |

`lines.md` writes out the rows of `state`, `relation`, `emphasis`, `boundary` and `citations` from the `lines`
section of `src/house.json`.

## Composition

- **Landscape plate.** One view a page, 1600 × 900; the figure takes 70% of the body and the words 30%; the band
  is computed once and the page scales the figure into it.
- **Portrait booklet.** One view a page, 900 × 1272; from the top: number, title, question, figure, answer, rule,
  parts; the grid is 2 pt and every pitch is a multiple of it.
- **HTML.** The figure and the prose are composed by the map module and placed by the supplied renderer; this
  product chooses the element and its words, not the renderer's type.
- **Text, in every form.** A passage set as text is justified to both margins. A revision prints as its first seven
  characters, as the cover prints its pin, so a full hash never runs inside a sentence and no line is left with too
  few gaps to share its slack; the model and the data file a delivery carries keep the full value.

## What follows from this

- A medium's role table is a table of rungs. Adding a role means choosing a rung that already exists.
- A new element is added to the inventory first, with its tokens and its three expressions, then drawn.
- Where the forms disagree on a value, the ladder is the owner of the disagreement: either both rungs are real or
  one of the forms is wrong.
