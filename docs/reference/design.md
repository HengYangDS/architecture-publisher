---
subject: architecture-publisher:design
role: reference
state: canonical
relations:
  governed_by: product-contract.md
---

# The design system

Every page this product sets — a landscape plate, the figure on an HTML page — is built from one set of tokens
and one inventory of elements. The values live in `src/house.json`; this page states the rules they follow and the
elements they serve, so that a medium chooses _which token_ and never _what number_.

## The three layers

1. **Tokens** (`src/house.json`): the page, the type sizes and the text's pitch, the strokes and weights, the
   colours and the faces. Every value a page prints is a token, or derived from one.
2. **Elements** (`src/house.json`, the renderers): what a page may be made of. Each element is defined once in
   meaning and tokens, and expresses itself — or declares that it has no expression — in each of the two forms.
3. **Composition** (per medium: `src/plates`, `src/map`): the page frame, the token each role takes, and the order
   of elements on a page. A change here never changes a token.

A renderer _places_. It may not hold a size, a gap, a stroke width or a colour: it reads a role. A number in a
renderer is a defect, and `tests/one-source-tokens.test.mjs` refuses one.

## The tokens

**Page.** A plate is 1600 × 900 with a margin of 48. Text stands on a pitch of 16, and every line box of a figure
is a whole number of 4 px baseline steps.

**Type.** A plate's words take four sizes: title 34, head 18, text 12.5 and small 11. A figure's type comes from its
own scale, 14 to 48 (`src/poster/tokens.mjs`), in steps, its cards and gaps scaled with its text. The figures of a work
in rows share one of the three steps the grid states (`plates.grid.steps`), the largest at which every view stands; a
composition an author names may take a larger one. No step reaches the plate's heading.

The type ladder the portrait booklet set its roles on (anchor 16, ratio 1.2) left the product with the booklet;
0.27.0 is the last release that holds it, should the plates' type be revised onto a ladder.

**Strokes.** A card's border, an icon's stroke and a matrix's cell rules and diagonal are named
strokes; the rules, hairlines, rings and the cover's bar are named weights. A dash is stated with its line row, in
the plate's drawing space.

**Colour.** A palette states a ground, an ink, four dye steps ordered from newest to oldest, and an accent that
defaults to the oldest dye. The house derives every other role from them (`src/model/palette.mjs`): `paper`,
`ink`, `green`, `mid`, `soft`, `rule` and `ochre` for the page, and `card`, `cardStroke`, `outside`,
`outsideStroke`, `outsideMark`, `boundary`, `retired`, `tint` and `shadow` for the figure. A renderer names a
role; `src/house.json` states the house's values and its eight built-in palettes, and a work's own palette states
its colours in its style file.

**Faces.** Four faces are supplied: a sans, a serif, a display serif and a Chinese sans. No serif Chinese is
supplied, so a Chinese plates' serif and display fall back to the sans and its hierarchy rests on size, weight
and colour alone; this is a supply gap, not a design choice.

## The elements

Each row is one element: what it means, and how each form expresses it. `—` means the form has no expression for
it, and that is a decision, not an omission.

| Element     | Means                                                                 | Landscape plate                          | HTML                   |
| ----------- | --------------------------------------------------------------------- | ---------------------------------------- | ---------------------- |
| mark        | an ordered step, or a part's node                                     | a numbered disc on the spine             | a badge                |
| card        | one component                                                         | a card: name, strip, kind; and a note    | a card                 |
| strip       | a part's size                                                         | a bar in its card                        | a bar                  |
| relation    | one part acts on another                                              | a line                                   | an edge                |
| emphasis    | many relations lead into one                                          | double the relation's weight, an arrow   | a heavier edge         |
| boundary    | the edge of the described repository                                  | a dashed region                          | a region               |
| state       | planned or retired                                                    | dashed or dotted, as its line row states | as its line row states |
| panel       | a passage set as one                                                  | a padded figure                          | a callout              |
| rule        | a division                                                            | a hairline or a rule                     | a hairline or a rule   |
| key         | how to read the page                                                  | a key line                               | a legend               |
| figure band | the drawing's box                                                     | the page's region, one for every figure  | full width             |
| course      | an ordered run of steps with parallel stations, a return and a record | —                                        | the summary page       |

`lines.md` writes out the rows of `state`, `relation`, `emphasis`, `boundary` and `citations` from the `lines`
section of `src/house.json`.

## Composition

- **Landscape plate.** One view a page, 1600 × 900; every figure takes the region its page gives, 75% of the body
  where the page style states none of its own, and the words stand beside it. The
  [grid](compositions.md#the-figure-and-its-region) that divides the region is one for every style.
- **The reading page.** One page after the contents and before the overview teaches the plates' marks once: one
  part of the work drawn as a plate draws a part, at the largest type step and enlarged, with each of its regions
  named in the paper beside it, and the number that leads to its note; the kinds the plates show, each with its icon, label and count; and groups of
  rows side by side — a part, its strip where the plates draw strips, lines and grounds — whose samples are the edition's own legend entries and
  whose sentences are the plates' words in the model's language. A row stands only where a plate of the edition
  draws its mark; a sentence longer than two lines is refused with `plates_reading_page_too_long`.
- **The repository's structure page.** One page after the plates, the first of the repository section: the
  directories that hold the parts' files at the pin as a tree of boxes. A box is a directory; its chips are the
  labels of the parts that own a file anywhere under it, sorted by label, and a chain of single directories with
  no part's file of its own is one box named by the joined path. Siblings stand ordered by label. No byte, file
  count or scale is drawn. The page draws the boxes to the deepest level of the tree whose whole tree fits the
  body's height, never fewer than the root and its children. A legend under the tree names the box and the chip in
  the model's language. Without a checkout, or with no part owning a file, the page is absent; a title, question,
  answer or legend past the body, a box's name or a chip wider than its column, or a root and children that do
  not fit the body's height is refused with `plates_structure_page_too_long`.
- **The opened part page.** One page after the structure page opens one part: the first component in the order
  of the relations touching it (ties: the relations that cite a file of it, then bytes, then the model's order)
  whose page fits the body; groups are never opened. Its title names the part and that it is opened, its lead the
  rule. In the left column the files the part owns stand grouped under their directory (the directory with its
  trailing slash), each file its name alone with a dot at the group's right edge, in path order. In the right
  column a box stands for each relation that touches the part and cites at least one of its files: the other
  part's label, and beneath it the relation's label after → when it leaves the part or ← when it arrives; boxes
  stand by the mean position of the files they cite, then the model's order, and a curve joins each box to each
  file it cites. No bytes or age bands are drawn. A legend names the marks drawn in the model's language.
  Without a checkout, or with no component owning a file, the page is absent; when no candidate's page fits the
  body — its title, question, answer, file rows, relation boxes or legend — the build refuses with
  `plates_opened_part_too_long`.
- **The history in time page.** One page after the opened part page, when the model states key nodes and the
  checkout holds the release tag of each: one node per key node, in the model's order, along one river of three
  level reaches (two when the model states six key nodes or fewer) joined by two symmetric semicircular turns;
  the first reach runs left to right, the second right to left, the third left to right. Each node prints its
  name as the author wrote it, the commit date of its release tag read from the checkout, and the author's
  sentence on the change it brought, equally spaced on its reach; each reach prints its first and last date in
  the left margin and a direction chevron at its travel end. A release not reachable from the pin is refused with
  `model_history_release_unknown`; no key nodes, or no checkout, gives no page; a title, question, answer, node
  column, date range or legend past the body is refused with `plates_history_page_too_long`.
- **The change between two pins page.** One page after the history page, when the model states changes and the
  checkout holds a release before the pin: the author's changes as cards in the stated order, two to a line from
  the left, each stating its name, title, why, what and the labels of the parts it names; the answer names the
  previous release read from the checkout. A part id naming no component is refused with
  `model_changes_part_unknown`; no changes, no checkout, or no earlier release gives no page; a page that does
  not fit the body is refused with `plates_change_page_too_long`.
- **HTML.** The figure and the prose are composed by the map module and placed by the supplied renderer; this
  product chooses the element and its words, not the renderer's type.
- **Text, in every form.** A passage set as text is justified to both margins. A revision prints as its first seven
  characters, as the cover prints its pin, so a full hash never runs inside a sentence and no line is left with too
  few gaps to share its slack; the model and the data file a delivery carries keep the full value.

## What follows from this

- A medium's role table names tokens. Adding a role means choosing a token that already exists.
- A new element is added to the inventory first, with its tokens and its two expressions, then drawn.
- Where the forms disagree on a value, the token is the owner of the disagreement: either both values are real or
  one of the forms is wrong.
