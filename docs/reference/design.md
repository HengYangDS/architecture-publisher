---
subject: architecture-publisher:design
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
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

**Colour.** A scheme states a ground, an ink, a body, a meta and a rule colour, an accent and a signal, four dye
steps ordered by recency, and the figure's surface, edge, exterior, boundary, retired, tint and shadow roles. A
renderer names a role; only `src/house.json` states a value.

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
- **The repository's structure page.** One or more pages after the plates and before the index draw where each
  part's files stand in the repository at the pin, from the files each part owns alone: rows are the directories
  that hold them, with the forking ancestors that lead to them, indented by the shown ancestors above; columns are
  the parts that own files, ordered by the row of their largest directory. A bar is the bytes a part places
  directly in a directory, on one scale for the page, the part's largest directory dark; the number beside it is
  KB (1000 bytes, one decimal below 10 KB and whole from 10 KB); a line joins the topmost and bottommost
  directory a part places files in within a page's rows; a row more than one part places files in says how many
  parts do at its right. A legend under the rows names each mark in the model's language. The page sizes its
  part columns by the narrowest width, at least 72 points, that holds every part's name in two lines and its
  totals, directory count and numbers; the columns a page holds follow from that width and share the room
  equally. Rows and columns that do not fit continue on further pages under the same head, each carrying its band
  of rows, its band of columns and the legend, the pages running over the rows first, and a band pair with no
  cell takes no page unless its row band holds no cell at all. Without a checkout, or with no part owning a
  file, the page is absent; a body without room for one row or one column, a part's name over two lines or a
  piece of it wider than the room the rows leave, totals, directory counts or numbers beside the bars wider than
  that room, or a legend wider than the body are refused with `plates_structure_page_too_long`. A legend names the line only when a part stands in two
  or more directories and the count of parts only when a row is shared.
- **The opened part page.** One page after the repository's structure page and before the index opens one part:
  the first component in the order of the relations touching it (ties: the relations that cite a file of it, then
  bytes, then the model's order) whose page fits the body; groups are never opened. Its title names the part and
  that it is opened, its lead the rule; a line states the kind where it has one, the files, their KB (1000 bytes,
  one decimal below 10 KB and whole from 10 KB) and the relations that touch it, and each detail stands with its
  name beside its values. A row for each file the part owns, in path order, carries the path, a bar of its bytes on
  one scale for the page with the number in KB, and the file's age band in the plates' words; a column for each
  relation that starts or ends at the part, in the model's relation order, carries the other part's name and the
  relation's label with → when it leaves the part and ← when it arrives, and a dot stands in the row of each file
  the relation cites. A legend under the rows names each mark drawn in the model's language. Without a checkout, or
  with no component owning a file, the page is absent; when no candidate's page fits the body — its title, counts
  line, details, rows at their least pitch, columns, names, relation lines, paths, numbers, bands or legend — the
  build refuses with `plates_opened_part_too_long`.
- **The history in time page.** One page after the opened part page and before the index lists the releases
  reachable from the pin, oldest first: the tags reachable from the pin's commit, one release per commit named by
  the highest version among its tags. A row carries the release's name and its commit date, a bar of the commits
  it brings since the release before (the first release's being every commit reachable from it) on one scale for
  the page with the commits' words, and the files those commits changed (the first release's being the files in
  its tree) in the page's words. Rows stand in two halves and take the pages they need, as the index's do. Without
  a checkout or with no release reachable the page is absent; a title or lead past the body, or a row that does
  not fit its half, is refused with `plates_history_page_too_long`.
- **The change between two pins page.** One page after the history in time page and before the index compares the
  pin's commit with the newest release reachable from it whose commit is not the pin's (the release before the
  pin's own, or the newest release when the pin is untagged). At each pin the model's claims resolve to each
  part's owned files; a file at both pins with one blob is kept, with another altered, only at the pin added and
  only at the earlier pin removed. A row carries the part's name, its bytes at the two pins in KB (1000 bytes)
  with an arrow between them, and the counts of its files kept, altered, added and removed in the page's words,
  and rows stand in two halves and take the pages they need, as the index's do. Without a checkout, with no
  earlier release or with no part owning a file the page is absent; a title or lead past the body, or a row that
  does not fit its half, is refused with `plates_change_page_too_long`.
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
