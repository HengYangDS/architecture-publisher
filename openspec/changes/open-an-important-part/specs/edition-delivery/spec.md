## ADDED Requirements

### Requirement: An important part opened

The plates SHALL set one page opening one part after the plates (and after the repository's structure page, where
it stands) and before the index, headed by its title and a lead and bookmarked, and it SHALL be no row of the
contents. The page's words SHALL be set in the model's language.

#### Scenario: The page stands after the plates and before the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the opened part page follows the last plate and the repository's structure page and precedes the
  index, and the contents lists no row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no opened part page

### Requirement: The part the opened page names

The page SHALL open a component, not a group, that owns a file at the pin: the first candidate, in the order the
scenarios state, whose page fits the body. The title SHALL name the part and the word that it is opened; the lead
SHALL name the rule.

#### Scenario: The part the most relations touch opens

- **WHEN** one part is touched by more relations than any other part that owns a file
- **THEN** the page opens that part

#### Scenario: Ties go to the carried relations, then bytes, then the model's order

- **WHEN** two parts are touched by as many relations
- **THEN** the part more of those relations cite a file of wins, then the part holding more bytes, then the first
  in the model's order

#### Scenario: A crowded part gives way to the next

- **WHEN** the first candidate's page does not fit the body and a later candidate's page does
- **THEN** the page opens the later candidate

#### Scenario: A group is not opened

- **WHEN** the model declares a group over parts that own files
- **THEN** the page opens a component and not the group

### Requirement: The opened part's counts and details

A line under the head SHALL state the part's kind where it has one, the number of its files, their bytes in KB of
1000 bytes and the number of relations that touch it. Each detail the part states SHALL stand with its name beside
its values; a part that states none has none.

#### Scenario: The counts and the details stand

- **WHEN** the opened part has a kind, three files and two details
- **THEN** its line states its kind, its files, their KB and its relations, and each detail stands with its name
  beside its values

### Requirement: The files of the opened part

The page SHALL draw one row for each file the part owns at the pin, in the order of the facts' paths: the path as
the model states it, a bar of the file's bytes on one scale for the page whose length is proportional to the bytes,
the bytes in KB of 1000 bytes (one decimal below 10 KB and whole from 10 KB), and the file's age band in the
edition's own band words.

#### Scenario: Each file of the part stands on its row

- **WHEN** the opened part owns files
- **THEN** each stands on a row with its path, a bar on the page's one scale, its number in KB and its age band
- **AND** the largest file's bar is 160 points long

#### Scenario: A small file keeps its decimal

- **WHEN** a file of the part holds 500 bytes
- **THEN** its number reads 0.5 and its bar is half as long as a file of 1,000 bytes

### Requirement: The relations of the opened part

The page SHALL draw one column for each relation that starts or ends at the opened part, in the model's relation
order, headed by the other part's name and the relation's label with an arrow: → when the relation starts at the
part and ← when it ends at it. A dot SHALL stand in the row of each file of the part that the relation cites; a
relation that cites none of the part's files SHALL have no dot. A relation between two other parts SHALL have no
column.

#### Scenario: A relation citing the file

- **WHEN** a relation of the part cites one of its files
- **THEN** a dot stands in that file's row in the relation's column

#### Scenario: A relation citing no file of the part

- **WHEN** a relation of the part cites none of its files
- **THEN** its column stands with no dot

#### Scenario: A relation between two other parts

- **WHEN** a relation starts and ends at other parts though it cites a file of the opened part
- **THEN** the page draws no column for it

### Requirement: The opened part page fits

The opened part page SHALL be refused with `plates_opened_part_too_long` when no candidate's page fits the body. A
candidate's page fits when its head, details, rows, columns, names, relation lines, paths, numbers, band words and
legend stay within the body and their columns, as the scenarios state.

#### Scenario: What fits

- **WHEN** a candidate's title and counts line pass the body, its details fit (a detail's label within half a point
  of its term column), its files fit at their least pitch, its columns keep at least the least width, its relation
  names take at most two lines, no unbreakable piece of a name, path or detail passes its column, and its legend's
  sentences start past their widest sample and pass the body's width
- **THEN** that candidate's page fits

#### Scenario: Too many files

- **WHEN** every candidate part owns more files than the body holds at the least pitch
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: Too many relations

- **WHEN** every candidate part's relations leave less than the least width for a column
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: A name or a path too long

- **WHEN** for every candidate, the part's name passes the title's line, or a relation's other part name takes
  more than two lines, or an unbreakable piece of a name, a path or a detail is wider than its column
- **THEN** the build refuses with `plates_opened_part_too_long`

### Requirement: The legend of the opened part page

The page SHALL set a legend under its rows, in the model's language, naming each mark the page draws: the bar and
its number in KB (1000 bytes), the age band, → only when some relation leaves the part, ← only when some relation
arrives at it, and the dot only when some relation cites a file of the part.

#### Scenario: A legend for the marks drawn

- **WHEN** a relation of the part cites one of its files and another arrives at it
- **THEN** the legend names the bar, the age band, →, ← and the dot

#### Scenario: No relation cites a file of the part

- **WHEN** no relation of the part cites one of its files
- **THEN** the legend names no dot and the page draws none

## MODIFIED Requirements

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: a title page of the work's name,
question and summary over a byline of its release, editors, licence and publisher; the contents; the reading
page; the overview, when the model states one; one plate per view; the repository's structure page, when the
build has a checkout whose parts own files; the opened part page, when the build has a checkout whose parts own
files; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files
- **THEN** its PDF holds thirteen pages
- **AND** the overview's entry and each of the six contents rows link to their pages
