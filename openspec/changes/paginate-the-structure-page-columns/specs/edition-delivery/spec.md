## MODIFIED Requirements

### Requirement: The repository's structure page

The plates SHALL set the repository's structure after the plates and before the index, on one or more pages headed
by its title and a lead and bookmarked, and it SHALL be no row of the contents. Its rows and columns SHALL
continue on further pages under the same head, each page carrying its band of rows, its band of columns, the
legend and the foot. The page's words SHALL be set in the model's language.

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

#### Scenario: A band with no cell takes no page

- **WHEN** a band of rows and a band of columns share no cell
- **THEN** no page is set for the pair, unless the row band holds no cell at all, whose rows take one page

#### Scenario: Many directories take further pages

- **WHEN** the directories stand in more rows than one page holds at the least pitch
- **THEN** the rows continue on further pages under the same head, each carrying its columns and the legend,
  before the index

### Requirement: The columns of the repository's structure page

The page SHALL draw a column for each part that owns files, ordered by the row of its largest directory: a bar
for the bytes a part places directly in a directory on one scale, its largest directory dark, a line joining its
topmost and bottommost directory within the page's row band, and the count of parts in a directory more than one
part places files in. Under each name the column states its total bytes, files and directories, and a part's
column repeats on each page of its column band.

#### Scenario: A part in two directories

- **WHEN** a part places files directly in two directories
- **THEN** each directory has a bar on one scale with its number in KB, and the directory holding the most bytes
  is dark

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when the body leaves no
room for one row at its least pitch or one column at the least width, a part's name takes more than two lines in
the room the rows leave or an unbreakable piece is wider than that room, totals, directory count or numbers are
wider than that room, or the legend passes the body's width.

#### Scenario: Too many directories

- **WHEN** the body leaves no room for one row at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one part column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in the room the rows leave, or an unbreakable piece of it is
  wider than that room
- **THEN** the build refuses with `plates_structure_page_too_long`

## ADDED Requirements

### Requirement: The column width of the repository's structure page

The page SHALL size its part columns by the narrowest width, at least the least column width, that holds every
part's name in two lines and its totals, directory count and numbers; the columns a page holds SHALL follow from
that width and share the room equally.

#### Scenario: A name that needs two lines widens the columns

- **WHEN** a part's name takes more than two lines at the least column width
- **THEN** every column on the page is wide enough to hold the name in two lines, and the columns a page holds
  follow from that width
