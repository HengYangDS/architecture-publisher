## MODIFIED Requirements

### Requirement: Edition page frame

Every page after the title page SHALL share one frame on the 1600 by 900 point
page: a head of a label at the margin, a title at 124 points and a lead line; a
body from 112 to 826 points; and a foot of a rule at 866 points, the work's
title, release, revision and date linked to the contents, and the folio, in
whose place a plate's page sets its title block. A title wider than its line
SHALL be refused with `edition_title_too_long`.

#### Scenario: A foot that returns to the contents

- **WHEN** a reader follows the foot of any plate
- **THEN** it opens the contents page

### Requirement: Plate reading

Where a plate's figure leaves part of the body's width and its parts' notes do
not stand beside it, the plate SHALL set its view's reading beside the figure,
40 points from it: the view's summary, and then, when they fit and the plate
sets no notes, under the publisher's heading for where each part lives, each
shown component's label with its claimed paths as the model declares them, in
reading order. The heading SHALL be in the model's language.

#### Scenario: A summary beside a narrow figure

- **WHEN** a view with a summary is set on a plate whose figure takes 65
  percent of the body
- **THEN** the summary can be extracted as text from that plate's page
- **AND** each shown component that claims files is listed with its paths, unless the plate sets notes

#### Scenario: Notes under the figure

- **WHEN** a plate's notes stand under its figure, with its parts' paths or without them
- **THEN** its reading beside the figure sets the summary and no list of paths, the paths standing in the notes that
  carry them and in the index

### Requirement: One date a page

Every page of the edition SHALL state the commit and its date once: a plate's
page in its title block, the overview in its foot, the cover in its byline. The
key of a page SHALL state none.

#### Scenario: One date a page

- **WHEN** a plate's page is typeset from a pin with a commit date
- **THEN** the date stands in the page's title block and nowhere in its key

#### Scenario: The cover and the overview

- **WHEN** an edition with an overview is typeset from a pin
- **THEN** the cover states the date in its byline alone, and the overview states the commit and its date in its foot alone

## ADDED Requirements

### Requirement: A plate's title block

A plate's page SHALL set, under the foot's rule on the foot's baseline, a title block of the work's title and release,
the plate's number among how many and its title, the commit's date, the commit, the editors, the language and the
license, each a label in the edition's language and its value, a field the work does not state left out; the work's
title SHALL link to the contents. A title block wider than the body SHALL be refused with
`edition_title_block_too_long`.

#### Scenario: A plate's fields

- **WHEN** the second of six plates of an English edition at release v0.13.0 is typeset
- **THEN** its title block reads the work's title with v0.13.0, the plate as 02 of 06 with its title, and the
  commit's date, the commit, the editors, the language and the license, each after its label, the commit and the
  editors labelled as the colophon and the title page label them

#### Scenario: A Chinese edition

- **WHEN** a plate of a Chinese edition is typeset
- **THEN** its title block's labels are the edition's Chinese words

### Requirement: A plate's locator

A plate's title block SHALL end with a locator: every part that a plate draws once, as a small square under the
number of the first plate that draws it, the plate's own number set apart and the squares of the parts it draws
inked.

#### Scenario: Parts met before

- **WHEN** the second plate draws two parts the first plate draws and one it draws first
- **THEN** its locator inks two squares under the first plate's number and one under its own

### Requirement: Notes as the engine set them

The edition SHALL set a plate's notes on the lines and baselines the engine broke them into, each note's number in a
disc of the size of its card's, and beside the figure the view's summary at their head, justified where that takes no
more lines than the engine's. A line of a note wider than its column SHALL be refused with `edition_text_wider`.

#### Scenario: A note's number

- **WHEN** a plate sets the note of the part whose card carries the disc 3
- **THEN** the note's first line stands beside a disc of the same size with the number 3
