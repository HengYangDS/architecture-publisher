## ADDED Requirements

### Requirement: The change between two pins page

The plates SHALL set one change page after the history in time page and before the index, headed by its title and
a lead and bookmarked, and it SHALL be no row of the contents. Its rows SHALL be a list that takes the pages it
needs, as the index's do, each page carrying the head; its words SHALL be set in the model's language.

#### Scenario: The page stands after the history page and before the index

- **WHEN** a model is built with a checkout that holds an earlier release reachable from the pin
- **THEN** the change page follows the history in time page and precedes the index, and the contents lists no row
  for it

#### Scenario: No checkout or no earlier release, no page

- **WHEN** a model is built without a checkout, or no release other than the pin's own is reachable from the pin
- **THEN** the plates have no change page

#### Scenario: A long change takes more pages

- **WHEN** the parts that own a file at either pin fill more than one page
- **THEN** the rows continue on a further page under the same head, each page carrying the foot

### Requirement: The two pins and the files the change page compares

The change page SHALL compare the pin's commit with the newest release reachable from it whose commit is not the
pin's. At each pin the model's claims SHALL resolve to each part's owned files: a file at both pins with one blob is
kept, with another altered, only at the pin added, only at the earlier pin removed. A row SHALL state the part's
name, its bytes at both pins in KB (1000 bytes) with an arrow, and the four counts in the page's words, in model
order.

#### Scenario: The release before the pin is the earlier pin

- **WHEN** the pin is tagged as a release with an earlier release reachable, or the pin is untagged with a release
  reachable
- **THEN** the earlier pin is that release, and the lead names both pins

#### Scenario: Kept, altered, added and removed files

- **WHEN** a part owns two files kept, one altered, one added since the earlier pin and one removed
- **THEN** its row shows those four counts and its bytes at both pins

#### Scenario: A part that owns no file at the earlier pin

- **WHEN** a claim of a part matches no file at the earlier pin
- **THEN** the part's files there are none and none of them is counted removed, and nothing is refused

### Requirement: The change page's rows fit

The change page SHALL be refused with `plates_change_page_too_long` when its title or lead passes the body, or a
row's part name, bytes words or counts words do not fit the half.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title or its lead in the model's language passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a part name, its bytes words or its counts words leave no room in the half beside the other columns
- **THEN** the build refuses with `plates_change_page_too_long`

## MODIFIED Requirements

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: the title page; the contents; the reading
page; the overview, when the model states one; one plate per view; the repository's structure page and the opened
part page, when a checkout holds parts with files; the history in time page and the change between two pins page,
when a release is reachable from the pin; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files and no
  release tag
- **THEN** its PDF holds thirteen pages
- **AND** the overview's entry and each of the six contents rows link to their pages
