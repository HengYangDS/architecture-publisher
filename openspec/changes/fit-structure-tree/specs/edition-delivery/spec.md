## MODIFIED Requirements

### Requirement: The boxes of the structure page

The page SHALL draw the directories of the files the parts own at the pin as a tree of boxes: a box a directory, a chain of single directories with no part's file of its own one box named by the joined path, its chips the labels of the parts owning a file anywhere under it, sorted by label. Siblings stand ordered by label.

#### Scenario: A directory shared by two parts

- **WHEN** two parts own files under one directory below the root
- **THEN** one box stands for it with both parts' labels as chips

#### Scenario: A part in several directories

- **WHEN** a part owns files in three directories
- **THEN** its label stands as a chip in each of those boxes and in every ancestor box

#### Scenario: A private directory

- **WHEN** a directory holds files of one part alone, with no other directory inside
- **THEN** its box holds that one part's chip

#### Scenario: The repository's root

- **WHEN** a part owns a file at the repository's root
- **THEN** its label stands as a chip of the root box

#### Scenario: A chain of single directories

- **WHEN** a directory holds no part's file itself and has one directory inside it
- **THEN** the two are one box named by the joined path, and the parts below stand as its chips

#### Scenario: No size is drawn

- **WHEN** the page is drawn
- **THEN** no box states bytes, files or a scale

### Requirement: The structure page's boxes fit

The repository's structure page SHALL draw the boxes to the deepest level of the tree whose whole tree fits the body's height, never fewer than the root and its children; a box at that level states the parts under it as its chips. The page SHALL be refused with `plates_structure_page_too_long` when its title, question, answer or legend passes the body, a box's name or a part's chip is wider than its column, or the root and its children do not fit the body's height.

#### Scenario: A title or legend wider than the body

- **WHEN** the page's title, question, answer or a legend sentence passes the body's width
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A tree deeper than the body holds

- **WHEN** the whole tree does not fit the body's height but a shallower level of it does
- **THEN** the page draws the deepest level that fits, without the boxes below it

#### Scenario: A tree too tall

- **WHEN** even the root and its children do not fit the body's height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A directory name too wide

- **WHEN** an unbreakable piece of a box's directory name or a part's chip is wider than its column
- **THEN** the build refuses with `plates_structure_page_too_long`

## ADDED Requirements

### Requirement: The arrangement of the structure page's boxes

The page SHALL arrange a box's children in the draft's composition: the child with the most boxes under it, the earlier label on a tie, stands in the main area taking the remaining width with its siblings stacked in a column at the left, while that child's requirement fits; otherwise the children stand in equal columns of at most three to a row.

#### Scenario: A child with boxes under it takes the main area

- **WHEN** a box's children include one that has boxes under it beside children that have none
- **THEN** that child stands in the main area at the right, and the others stack in a column at the left

#### Scenario: Equal columns at most three to a row

- **WHEN** a box lays its children out in equal columns
- **THEN** at most three stand in one row, in label order
