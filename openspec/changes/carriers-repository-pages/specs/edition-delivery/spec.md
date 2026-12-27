## MODIFIED Requirements

### Requirement: Contents

The contents SHALL list the plates, one row a plate (number, title, question, linked, no page number). After the plates it SHALL list the repository section's four questions as rows 「仓库 1」 to 「仓库 4」 (title, question, linked, no page number). Where the model states an overview the first page's left half opens with the overview's entry; below it scope, limits and a reading note, the note naming the repository section.

#### Scenario: The overview's entry

- **WHEN** a model with an overview statement and six views is built
- **THEN** the contents hold six plate rows, the four repository rows and the overview's entry, and each links to
  its page

#### Scenario: A row names no page

- **WHEN** the contents are set
- **THEN** a plate row holds its plate's number, title and question and no other number, and a repository row holds
  its section number, title and question and no other number

#### Scenario: The overview's entry is no plate

- **WHEN** the contents of a model with an overview statement are set
- **THEN** the entry's head is the overview's name in the capitals that head the scope, and it prints no number

#### Scenario: The repository rows follow the plates

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the four repository rows follow the last plate's row, in the order the repository pages stand, and each
  links to its page

### Requirement: Contents pages

A page of contents SHALL have two halves. The first page SHALL set its rows in the right half, and a further page
in both, the left first. A half SHALL take at most ten rows. Every page of contents SHALL have the plates' foot,
and where the contents take more than one page each SHALL say how many plates the plates have and how many
repository questions the section has.

#### Scenario: Eleven plates

- **WHEN** a model with eleven views is built
- **THEN** its contents take two pages: ten rows in the first page's right half and the eleventh in the second
  page's left half
- **AND** both pages say that the plates have 11 plates

#### Scenario: The repository rows carry on a further page

- **WHEN** the plate rows fill a half and the four repository rows do not fit beside them
- **THEN** the repository rows continue on a further contents page, each still linking to its page

#### Scenario: Twenty-eight plates

- **WHEN** a model with twenty-eight views is built
- **THEN** its contents take two pages of ten, ten and eight rows for the plates, and the repository rows follow
- **AND** both pages say that the plates have 28 plates

### Requirement: The repository's structure page

The plates SHALL set the repository's structure as 「仓库 1/4」, the first page of the repository section after the plates and before the opened part page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents. It SHALL draw the two registers the rows and columns requirements state, continuing on further pages with 「仓库 1/4 续」 and their range. A matrix is used only when the whole grid fits one page and its density is at least 0.20, never split across pages.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the opened part page, and the
  contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

#### Scenario: A continuation names its range

- **WHEN** the parts register takes more than one page
- **THEN** each further page carries «仓库 1/4 续», the range of parts it covers and the repeated headers

#### Scenario: A sparse grid uses no matrix

- **WHEN** the density of the part × directory grid is below 0.20
- **THEN** the page uses the two registers and draws no matrix

#### Scenario: A matrix never spans pages

- **WHEN** the whole grid fits one page and its density is at least 0.20
- **THEN** the page draws the matrix on that page alone

#### Scenario: Many parts take further pages

- **WHEN** the parts register holds more rows than one page holds at its least pitch
- **THEN** the parts continue on further pages under the same head, each carrying its range and repeated headers,
  before the index

#### Scenario: A band with no cell takes no page

- **WHEN** a matrix form's band of rows and band of columns share no cell
- **THEN** no page is set for the pair, unless the row band holds no cell at all, whose rows take one page

#### Scenario: Many directories take further pages

- **WHEN** the shared-directories register holds more rows than one page holds at its least pitch
- **THEN** the register's rows continue on further pages under the same head, before the index

### Requirement: The rows of the repository's structure page

The page SHALL draw a shared-directories register and a parts register. The first lists each directory holding files of two or more parts, by part count then path, with path, bytes, part count and each part's bytes. The second draws one row per part owning files, grouped under its primary directory's parent with the group head printed once, by name inside a group; a row names each directory by its shortest unique suffix with its bytes, and a band repeats its ancestor chain in its head.

#### Scenario: A directory shared by two parts

- **WHEN** two parts place files directly in one directory
- **THEN** the directory's row in the shared-directories register states the two parts and each part's bytes there

#### Scenario: A part in several directories

- **WHEN** a part places files directly in three directories
- **THEN** its row states a bar segment for each directory, its total bytes and file count, and a line naming each
  directory's shortest unique suffix with its bytes

#### Scenario: A private directory

- **WHEN** a directory holds files of one part alone
- **THEN** it has no row in the shared-directories register and stands in its part's row

#### Scenario: A band keeps its ancestors

- **WHEN** the parts register continues onto a further page
- **THEN** the band head states the ancestor chain from the repository root for the rows below it

#### Scenario: The repository's root

- **WHEN** a part places files directly in the repository's root
- **THEN** its row names `/` with its bytes

#### Scenario: An ancestor that forks

- **WHEN** two holding directories lie under one ancestor and under no other
- **THEN** the ancestor's chain stands in the band head above the rows of the directories below it

#### Scenario: One branch through unshown ancestors

- **WHEN** a holding directory's ancestors lead to no other holding directory
- **THEN** its row is labelled with its shortest unique suffix, and the common prefix stands once in the register's
  head

### Requirement: The columns of the repository's structure page

In the parts register a row's bar SHALL draw the part's bytes by directory as stacked segments on one zero-based linear scale for the page, the primary directory's segment first and darkest; the row states total bytes and files. The shared-directories register states the directory, its bytes, its part count and each part's bytes. A matrix row stands for a part and a column for a directory.

#### Scenario: A part's stacked bar

- **WHEN** a part places 2,048 bytes in one directory and 512 in another
- **THEN** its bar shows two segments on the page's one scale, the larger directory's segment first and darkest,
  and its line states each directory's suffix and bytes

#### Scenario: A part in two directories

- **WHEN** a part places files directly in two directories
- **THEN** each directory has a segment on one scale with its number in KB, and the directory holding the most
  bytes is darkest

#### Scenario: A part's totals

- **WHEN** a part owns twelve files in seven directories
- **THEN** its row states its total bytes and its count of files

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when the body leaves no room
for one row at its least pitch, a part's name takes more than two lines in the room its row leaves, an unbreakable
piece of a name, a directory path or a number is wider than its column, a row's numbers or directory line pass the
body at the least text size, or the legend passes the body's width. A continuation SHALL cover at least six rows
unless it is the last page.

#### Scenario: Too many rows

- **WHEN** the body leaves no room for one row at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A name or a path too long

- **WHEN** a part's name takes more than two lines, or an unbreakable piece of a name, path or number is wider than
  its column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: No orphan continuation

- **WHEN** a continuation would carry fewer than six rows and is not the last page
- **THEN** the page before takes the rows back or the build refuses

#### Scenario: Too many directories

- **WHEN** the body leaves no room for one row at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one row's bar
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in the room its row leaves, or an unbreakable piece of it is
  wider than that room
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The legend of the repository's structure page

The page SHALL set a legend under its registers, in the model's language, naming each mark the page draws: a bar
segment and its number in KB (1000 bytes), the darkest segment as the primary directory, the parts' shared
directory count only when a directory is shared, and the matrix's cell only when the matrix form is drawn.

#### Scenario: A legend for the marks drawn

- **WHEN** a directory is shared by two parts and the registers are drawn
- **THEN** the legend names the segment, its KB, the darkest segment and the shared-directory count, and names no
  matrix cell

#### Scenario: No shared directory

- **WHEN** no directory holds files of two parts
- **THEN** the legend names no shared-directory count

### Requirement: The column width of the repository's structure page

In the parts register, a part's row SHALL set its name in at least the house's text size and its directory line in
at least the house's small size; when the row's content does not fit the body's width, the directory line SHALL
wrap to a further line inside the row and the row's height SHALL grow, never shrinking a size. The bar's track
SHALL take the width the row leaves after its name and totals at their measured widths.

#### Scenario: A row wraps instead of shrinking

- **WHEN** a part's directory line passes the body's width
- **THEN** the line wraps inside the row and no text is set below the house's small size

#### Scenario: A name that needs two lines widens the columns

- **WHEN** a part's name takes more than two lines at the least row width
- **THEN** the row is wide enough to hold the name in two lines, and no text is set below the house's text size

### Requirement: An important part opened

The plates SHALL set one page opening one part as the second page of the repository section, after the
repository's structure page and before the history in time page, headed by its title, its question and a
one-sentence answer, bookmarked, and listed as the second repository row of the contents. Its section label SHALL
read «仓库 2/4». The page's words SHALL be set in the model's language. The rule that chose the part SHALL stand in
a note below the answer, not as the lead.

#### Scenario: The page stands after the repository's structure page and before the history

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the opened part page follows the repository's structure page and precedes the history in time page, and
  the contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no opened part page

#### Scenario: The page answers its question

- **WHEN** the opened part page is drawn
- **THEN** its question and an answer made of the part's files, bytes and relations stand under the title, and a
  note names the rule that chose the part

#### Scenario: The page stands after the plates and before the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the opened part page follows the repository's structure page and precedes the history in time page and
  the index, and the contents lists a row for it

### Requirement: The relations of the opened part

The page SHALL draw one column for each relation touching the opened part that cites at least one of its files, in model order, headed by the other part's name, its label and an arrow (→ leaves, ← arrives), with a dot in each cited file's row, at least 7 points across. A relation citing none of the part's files, or joining two other parts, has no column.

#### Scenario: A relation citing the file

- **WHEN** a relation of the part cites one of its files
- **THEN** a dot stands in that file's row in the relation's column, at least 7 points across

#### Scenario: A relation citing no file of the part

- **WHEN** a relation of the part cites none of its files
- **THEN** the page draws no column for it

#### Scenario: A relation between two other parts

- **WHEN** a relation starts and ends at other parts though it cites a file of the opened part
- **THEN** the page draws no column for it

### Requirement: The history in time page

The plates SHALL set the history page as 「仓库 3/4」, after the opened part page and before the change page, headed by title, question and answer, bookmarked and listed in the contents. It SHALL draw one shared linear date axis with a lane per release family above a precise release list; continuations carry 「仓库 3/4 续」, the axis, headers and range.

#### Scenario: The page stands after the opened part page and before the index

- **WHEN** a model is built with a checkout that holds a release tag reachable from the pin
- **THEN** the history page follows the opened part page and precedes the change page, and the contents lists a row
  for it

#### Scenario: No checkout or no release, no page

- **WHEN** a model is built without a checkout, or no tag is reachable from the pin
- **THEN** the plates have no history page

#### Scenario: A long history takes more pages

- **WHEN** the releases reachable from the pin fill more than one page
- **THEN** the rows continue on a further page that repeats the head, the axis, the headers and the range

### Requirement: The releases the history page lists

The page SHALL list one release per commit, highest version, oldest first by commit time then name, each on a shared linear date axis at its date in its family's lane. Its incremental commits and files draw as a stem on a declared scale (linear, or sqrt or log1p with name and ticks when the max exceeds ten times the median); same-day releases sit side by side. The first release is cumulative, marked and outside the incremental scale. The list gives name, date, commits and files with headers.

#### Scenario: Releases are one per commit, oldest first

- **WHEN** the pin has three tags reachable, two of them on one commit, and an unreachable tag
- **THEN** the page lists two releases, the higher version on the shared commit, oldest first, and not the
  unreachable tag

#### Scenario: A release on another line counts from its common ancestor

- **WHEN** a release follows the release before on another line, with or without a common ancestor
- **THEN** its commits and files count from the common ancestor, or from its own start with none

#### Scenario: The first release is cumulative

- **WHEN** the first release's count starts at the repository's first commit
- **THEN** it is marked cumulative, excluded from the incremental scale and stated with its rule, and its value stays
  in the list

#### Scenario: A heavy tail is drawn on a declared scale

- **WHEN** the largest incremental commit count exceeds ten times the median
- **THEN** the stems use a declared square-root or log1p scale with its name and ticks printed, and exact counts
  stand in the list

#### Scenario: Two releases on one day

- **WHEN** two releases share a commit date
- **THEN** their stems stand side by side within that day's slot on the axis

#### Scenario: The family lanes

- **WHEN** the releases' names share a prefix without their trailing numbers
- **THEN** each such family has one lane, labelled once at the axis's left with its count and date span

#### Scenario: What a release brought

- **WHEN** a release follows the release before by two commits changing three files
- **THEN** its row shows two commits and three files, and its stem is as tall as its count on the page's declared
  scale

### Requirement: The history page's rows fit

The history page SHALL be refused with `plates_history_page_too_long` when its title, question, answer or lead
passes the body, the axis's scale name, ticks or family labels do not fit their band, or a row's release name,
date, commits words or files words do not fit the list's columns.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a release name, its date or its counts leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a release name, its date or its words leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

### Requirement: The change between two pins page

The plates SHALL set the change page as 「仓库 4/4」, after the history page and before the index, headed by title, question and answer, bookmarked and listed in the contents. Parts with a change stand first, ordered by changed files, byte difference and model order; unchanged parts stand after as one summary naming them. The page closes the account: whole-tree changed files equal owned plus unowned grouped by top-level directory.

#### Scenario: The page stands after the history page and before the index

- **WHEN** a model is built with a checkout that holds an earlier release reachable from the pin
- **THEN** the change page follows the history in time page and precedes the index, and the contents lists a row
  for it

#### Scenario: No checkout or no earlier release, no page

- **WHEN** a model is built without a checkout, or no release other than the pin's own is reachable from the pin
- **THEN** the plates have no change page

#### Scenario: Changed parts stand first

- **WHEN** thirty-eight parts own files and four of them changed
- **THEN** the four changed parts stand first, ordered by changed files, byte difference and model order, and the
  unchanged parts stand after them as one summary naming them

#### Scenario: The account closes

- **WHEN** the whole tree changed fifty-three files, five of them owned by parts
- **THEN** the page states 53 = 5 + 48 and names the unowned files' top-level directories

#### Scenario: A long change takes more pages

- **WHEN** the changed parts fill more than one page
- **THEN** the rows continue on a further page under the same head, each page carrying the foot

### Requirement: The two pins and the files the change page compares

The page SHALL compare the pin's commit with the newest release reachable from it whose commit is not the pin's. A part's owned file at both pins with one blob is kept, with another altered, only at the pin added, only at the earlier one removed. A changed part's row states name, bytes at both pins with the signed difference (bytes as `+N B` below 1,000) and the four counts; unchanged parts have no row.

#### Scenario: The release before the pin is the earlier pin

- **WHEN** the pin is tagged as a release with an earlier release reachable, or the pin is untagged with a release
  reachable
- **THEN** the earlier pin is that release, and the page names both pins

#### Scenario: Kept, altered, added and removed files

- **WHEN** a part owns two files kept, one altered, one added since the earlier pin and one removed
- **THEN** its row shows those four counts, its bytes at both pins and the signed difference

#### Scenario: A small difference is not rounded away

- **WHEN** a changed part's bytes differ by 17 bytes
- **THEN** its difference reads `+17 B` and not `+0 KB`

#### Scenario: A part that owns no file at the earlier pin

- **WHEN** a claim of a part matches no file at the earlier pin
- **THEN** the part's files there are none and none of them is counted removed, and nothing is refused

### Requirement: The change page's rows fit

The change page SHALL be refused with `plates_change_page_too_long` when its title, question, answer or lead passes
the body, or a row's part name, bytes words, difference or counts words do not fit its columns, or the summary
sentence passes the body.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a part name, its bytes words, its difference or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a part name, its bytes words or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`
