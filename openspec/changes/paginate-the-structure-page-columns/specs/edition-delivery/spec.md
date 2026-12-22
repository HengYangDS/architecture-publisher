## MODIFIED Requirements

### Requirement: The repository's structure page

The plates SHALL set the repository's structure after the plates and before the index, on one or more pages headed
by its title and a lead and bookmarked, and it SHALL be no row of the contents. Its columns SHALL continue on
further pages under the same head, each page carrying the rows, the legend and the foot. The page's words SHALL be
set in the model's language.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the index, and the contents lists
  no row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

#### Scenario: Many parts take further pages

- **WHEN** the parts that own files stand in more columns than one page holds at the least width
- **THEN** the columns continue on a further page under the same head, carrying the rows and the legend, before the
  index

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when its rows do not fit the
body at their least pitch, its rows' left column leaves less than the least width for one part column, a part's
name takes more than two lines or a piece of it the class does not break is wider than its column, a part's
totals, number of directories or the numbers beside its bars do not fit their column, or its legend passes the
body's width.

#### Scenario: Too many directories

- **WHEN** the directories a model's parts own files in are too many for the body at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one part column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in its column, or an unbreakable piece of it is wider than its
  column
- **THEN** the build refuses with `plates_structure_page_too_long`
