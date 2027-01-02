---
subject: architecture-publisher:research-portrait-page-form
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
  supersedes: "the portrait page's form of 2026-12-03 (ASKS 143, 146, 148–150) where stated below"
---

# The portrait page's own form

**Composition brief of 2026-12-04.** On 2026-12-04 the portrait booklet was given its own composition rather than
inheriting the landscape edition's: the landscape, the portrait and the HTML carriers serve different settings and
are not conceived by one approach. Of the three options put, the second was chosen. This brief is that
composition: the portrait page, its bands, its figure, its words and its foot. The landscape edition and the page
keep their forms; nothing here reads them.

Amended 2027-01-02: the portrait edition was set aside on 2026-12-13 and the booklet left the product in 0.28.0
(2026-12-14; 0.27.0 is the last release that makes it, queue item `landscape-and-page`). The product's media are
the landscape edition and the page. This brief stays as the record of the composition the booklet was given.

## The reader and the carrier's job

One person, a tablet held upright or a laptop, one page a screen, reading top to bottom with nothing beside the page.
Three jobs: read one view (what this part of the system does); look one part up (what it is, where it lives, which
files); carry the book away (which release, which date, how many pages). The landscape edition is a page for a
projector or a single sheet and must stand alone away from its book; the page on the web is a continuous, searched
surface. The booklet is a book that can be flipped: the same model and the same drawing rules, a different page.

## What is measured (2026-12-04, the product's own composer and the accepted samples)

1. A figure's printed height is the height its content grows to; it is not an input. One card is 120 pt at every frame
   width from 240 to 772; two cards without a relation are 120 pt in one row and 267 pt stacked; two cards with one
   relation are 283 pt; the ETHOS sample's dense views are 427–506 pt. `stretch` deepens the lanes between rows; it
   does not make one card taller, and no step of type makes a one-card view taller than 120 pt.
2. The accepted class scales a figure down and never up (`s = min(target / nat-h, block-width / nat-w)` with
   `nat-w` equal to the block width), so the figure is printed at its tight size. On a light page that is 120 pt in a
   frame of 507.
3. The Change's requirement "the figure SHALL take … no less than 280 points" cannot be met by the drawing on a light
   page. The accepted pages met it with paper. The requirement, not the composer, is what was wrong.

## The page: five bands, set as a book sets a page

| Band      | Extent                   | Holds                                                                      | Rule                                                            |
| --------- | ------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Head      | 0–88                     | the work's name at the inner edge, the folio at the outer edge, a hairline | says where the reader is                                        |
| Statement | from 88                  | the view's number, title, question, answer                                 | measured; its height is the page's first claim on the sheet     |
| Figure    | the drawing's own height | the view's figure, flush under the answer, one gap above and below         | stands at its own size; never stretched, never centred in slack |
| Reference | after the figure         | the label, then the entries of every part the view holds, two columns      | measured; trimmed in a declared order                           |
| Foot      | 72 at the page's bottom  | the release and date at the left, the section and its place at the right   | says which book and where in it                                 |

The order of laying out is the order of measuring: the statement is set and measured, the reference band is set and
measured, the room the two leave is the figure's limit, and only then is the figure composed. A page whose figure
cannot stand in that room at its natural height drops material (below) until it can; what was dropped is written into
the page's record. The drawing is never enlarged to fill room.

The page runs top to bottom: the answer, the figure at its own height, the rule, the entries. A page is not stretched
to fill a page (the holder, 2026-12-05): the paper a light page does not use stands above the foot, where it reads as
a margin, and no band is held open to carry it. Nothing is padded to reach the bottom, and nothing is centred across
the room the words leave.

## Vertical grid

Every vertical position is snapped to a 2 pt grid. Every role's pitch is already a multiple of 2 (44, 34, 32, 30, 26,
24, 22, 20, 16), so the grid costs nothing and makes the baselines of the statement, the entries and the foot line up
across the page and from page to page.

## The figure: rows unless the model asks otherwise

The booklet's adapter asks `composePortraitFigure` for the form the view declares, and for rows where it declares
none: a page sets its figure as a book sets a figure, and the matrix is drawn where the model asks for it, not
wherever the shape rule would (the holder, 2026-12-05: the matrix is overused). A view drawn in rows is recorded as
rows, and the record names the form actually drawn.

The figure's measure follows its volume: a dense view is composed at the block's full width; a light one at the
largest of the declared widths whose drawing still fills the room the words leave, so that a page of two parts
shows two legible cards rather than two cards adrift in a full measure. The widths tried are declared in the house
(`book.figures.measures`, 772 down to 340 by 108), the first that fills the band taken, the full width when none
does.

Each card carries a number, a disc centred on its top-left corner (`book.figures.disc`, radius 8 pt), so it covers
neither the card's kind strip nor its name, and the entry of
that part carries the same number in its gutter. The number is the index between the figure and the words; it is not
decoration and it is not a rank.

## The entries: three forms, chosen by measurement

A part's entry is its number, its name at the name role (semibold, 15/22), its kind (soft), and its details. The
name stands a step above its details, and no entry sets the two at one size; the details stand well below the answer,
so the reference band does not draw the eye from the statement and the figure (the holder, 2026-12-05). The details
take one of three forms, the first that fits the width it is given:

1. **A term grid**: a term column as wide as the page's widest term (at most six characters), the values in a column
   beside it, one term a row, no rules. The parts' chapter already sets this form; the view page reuses it.
2. **One line**: a part with a single detail sets it as one line, term and value together.
3. **A paragraph**: where the grid would not fit the band, the details run as one justified paragraph with the terms
   set apart, and its continuation lines hang at the value column.

The page uses one form and one term width in both its columns; the record names the form and the width taken. The
page sets the details of every part its figure draws, a part an earlier page drew included, and prints no source
path and no line pointing at another page's entry for the same part (the holder, 2026-12-05).

## Head and foot

The head keeps the book's convention: the work's name inward, the folio outward. The foot carries what a head cannot:
the release and date at the left, the section and the page's place in it at the right («视图 03/11», «部件 17–21»).
One fact is printed once: the folio is in the head and not in the foot, the release is in the foot and not in the head.

## Sizes

Answer 20/30, and 18/28 on a page that must drop details (the token `answerSmall`). The title stays 34/44, the
question 17/26, the entry names 15/22, the details 13/20 in the reading form and 12/18 where the page trims, the
detail terms 12/18, the running line 11/16, the foot 11/16, the entry numbers 12/16. The answer was 24/34 in the accepted pages; at 20/30 it keeps the page's chief sentence readable at an arm's
length and returns 20 to 30 pt to the figure band.

## Material, in the order a page gives it up

A view page sets, for each part the view holds: its details; then, where they do not fit, only its first details and
the hint line naming the parts' chapter's pages. The same order is read backwards when the page has room
to spare (files appear only where the details left the band room for them). One order, measured once, in both
directions; the record keeps what the page kept.

## What this brief gives up, and what it buys

Given up: the 280–400–560 floor and ceiling; the landscape's form inherited per view; the demand that every page be
full. Bought: a light page that reads as a page (a figure flush under its words, every part the view holds set
below it), a dense page with a declared rule for what it drops, a figure and entries that point at each other by
number, a page whose bottom is anchored by a foot. The risk is a light page that still looks sparse: one-part views carry little to
say, and the brief does not pad them. The samples are the acceptance.

## Tests the brief asks for

- A light view's page: the figure stands flush under the answer at its own height, the reference band follows it,
  and the paper the page does not use stands above the foot.
- A dense view's page: the material dropped is the tail of the declared order, and the record names it.
- Numbers: a card's number equals its entry's number on the same page, in reading order.
- Forms: a view that declares no form is drawn in rows, a declared matrix is drawn as one, and the record names the
  form drawn.
- Grid: every vertical position the class places is a multiple of 2.
- Foot: every page sets the release and date at the left and the section at the right; the head sets the folio.
- Entries: the term column is the page's widest term, capped at six characters, the same in both columns.
