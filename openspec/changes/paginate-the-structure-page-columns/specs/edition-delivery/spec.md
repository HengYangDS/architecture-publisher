## MODIFIED Requirements

### Requirement: The repository's structure page

The plates SHALL set the repository's structure after the plates and before the index, on one or more pages headed
by its title and a lead and bookmarked, and it SHALL be no row of the contents. Its rows and its columns SHALL
continue on further pages under the same head: each page carries its band of rows, its band of columns, the legend
and the foot, and the pages run over the row bands first and the column bands within each. The page's words SHALL
be set in the model's language.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the index, and the contents lists
  no row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

#### Scenario: Many parts take further pages

- **WHEN** the parts that own files stand in more columns than one page holds at their column width
- **THEN** the columns continue on further pages under the same head, each carrying its rows and the legend,
  before the index

#### Scenario: Many directories take further pages

- **WHEN** the directories stand in more rows than one page holds at the least pitch
- **THEN** the rows continue on further pages under the same head, each carrying its columns and the legend,
  before the index

### Requirement: The repository's structure page fits

Each part column SHALL be the narrowest width, at least the least column width, that holds every part's name in
two lines and its totals, directory count and numbers; the columns a page holds follow from that width. The page
SHALL be refused with `plates_structure_page_too_long` when the body leaves no room for one row or one column, a
name or an unbreakable piece is wider than the body, totals or numbers are wider than the body, or the legend
passes the body's width.

#### Scenario: Too many directories

- **WHEN** the body leaves no room for one row at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one part column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in the body's width, or an unbreakable piece of it is wider than
  the body
- **THEN** the build refuses with `plates_structure_page_too_long`
