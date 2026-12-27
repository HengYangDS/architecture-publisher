## MODIFIED Requirements

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when the body leaves no room for
one row, an unbreakable piece of a row or a part's name is wider than its column, or the legend passes the body. A
shared directory's count line and a part's directory line SHALL wrap within their column at the house's small size;
rows grow by their lines and paginate by measured height.

#### Scenario: Too many rows

- **WHEN** the body leaves no room for one row at its least height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A name or a path too long

- **WHEN** a part's name takes more than two lines, or an unbreakable piece of a name, path or number is wider than
  its column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: No orphan continuation

- **WHEN** a row does not fit the room left in a half
- **THEN** it moves whole to the next half, and a row taller than an empty half is refused with
  `plates_structure_page_too_long`

#### Scenario: A shared directory row that wraps

- **WHEN** a shared directory's count and parts line passes its column
- **THEN** the line wraps within the body width at the house's small size and 14-point pitch, the row grows by the
  lines it wraps, and the register continues on a further page when its measured rows leave no room

#### Scenario: Too many directories

- **WHEN** the body leaves no room for one row at its least height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one row's bar
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in the room its row leaves, or an unbreakable piece of it is
  wider than that room
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The column width of the repository's structure page

In the parts register a part's row SHALL set its name in the house's text size and its directory line in the house's
small size, never shrinking text. A directory line SHALL wrap within its half at 14-point pitch; an unbreakable
directory entry or a name and totals wider than its half SHALL be refused with `plates_structure_page_too_long`.

#### Scenario: A row wraps instead of shrinking

- **WHEN** a part's directory line passes its half's width
- **THEN** the line wraps onto further lines at the house's small size and 14-point pitch, the row grows by the lines
  it wraps, and no text is set below the house's small size

#### Scenario: An unbreakable directory entry

- **WHEN** a single directory entry of a part's directory line is wider than its half
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A name that needs two lines widens the columns

- **WHEN** a part's name and totals leave no room for its row's bar
- **THEN** the build refuses with `plates_structure_page_too_long` and no text is set below the house's text size

### Requirement: The change page's rows fit

The change page SHALL be refused with `plates_change_page_too_long` when its title, question, answer or lead passes the
body, a row does not fit its columns, or an unbreakable word of its summary sentence or account is wider than its half.
The summary sentence and account SHALL wrap within their half at the house's small size, counted by measured height.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a part name, its bytes words, its difference or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a part name, its bytes words or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A summary sentence that wraps

- **WHEN** the summary sentence or the account passes its half's width and every word fits the half
- **THEN** it wraps within its half at the house's small size and 14-point pitch, and the page's pagination counts its
  measured height

#### Scenario: A summary word wider than its half

- **WHEN** a single word of the summary sentence or the account is wider than its half
- **THEN** the build refuses with `plates_change_page_too_long`
