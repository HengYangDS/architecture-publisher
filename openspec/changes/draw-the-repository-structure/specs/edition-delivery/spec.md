## ADDED Requirements

### Requirement: The repository's structure page

The plates SHALL set one page of the repository's structure after the plates and before the index, headed by its
title and a lead and bookmarked, and it SHALL be no row of the contents. The page's words SHALL be set in the
model's language.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the index, and the contents lists
  no row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

### Requirement: The rows of the repository's structure page

From the files each part owns at the pin, the page SHALL draw a row for each directory that holds them and each
ancestor that forks to two or more of them; each row SHALL be labelled from its nearest shown ancestor and
indented by the shown ancestors above it. The repository's root is a row only when it holds files directly,
labelled `/`.

#### Scenario: A directory shared by two parts

- **WHEN** two parts place files directly in one directory
- **THEN** that directory's row states at its right how many parts do

#### Scenario: An ancestor that forks

- **WHEN** two holding directories lie under one ancestor and under no other
- **THEN** the ancestor is a group row above them, and the directories below it are indented

#### Scenario: One branch through unshown ancestors

- **WHEN** a holding directory's ancestors lead to no other holding directory
- **THEN** its row is labelled with the path from its nearest shown ancestor, through the unshown ones

### Requirement: The columns of the repository's structure page

The page SHALL draw a column for each part that owns files, ordered by the row of its largest directory: a bar
for the bytes a part places directly in a directory on one scale, the part's largest directory dark, a line
joining its topmost and bottommost directory, and the count of parts in a directory more than one part places
files in. Under each part's name the column SHALL state its total bytes and number of files, and the number of
directories it stands in.

#### Scenario: A part in two directories

- **WHEN** a part places files directly in two directories
- **THEN** each directory has a bar on one scale with its number in KB, and the directory holding the most bytes
  is dark

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when its rows do not fit the
body at their least pitch, its columns leave less than the least width for a bar and its number, a part's name
takes more than two lines or a piece of it the class does not break is wider than its column, a part's totals,
number of directories or the numbers beside its bars do not fit their column, or its legend passes the body's
width.

#### Scenario: Too many directories

- **WHEN** the directories a model's parts own files in are too many for the body at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the parts that own files leave less than the least width for a column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in its column, or an unbreakable piece of it is wider than its
  column
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The legend of the repository's structure page

The page SHALL set a legend under its rows, in the model's language, naming each mark the page draws: the bar and
its number in KB (1000 bytes), the dark bar only when some bar is drawn, the line only when a part stands in two
or more directories, and the count of parts only when a row is shared.

#### Scenario: A legend for the marks drawn

- **WHEN** a directory is shared by two parts
- **THEN** the legend names the count of parts

#### Scenario: No shared directory

- **WHEN** no directory holds files of two parts
- **THEN** the legend names no count

## MODIFIED Requirements

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: a title page of the work's name,
question and summary over a byline of its release, editors, licence and publisher; the contents; the reading
page; the overview, when the model states one; one plate per view; the repository's structure page, when the
build has a checkout whose parts own files; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files
- **THEN** its PDF holds twelve pages
- **AND** the overview's entry and each of the six contents rows link to their pages
