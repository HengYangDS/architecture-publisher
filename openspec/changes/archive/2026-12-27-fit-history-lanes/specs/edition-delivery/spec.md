## MODIFIED Requirements

### Requirement: The releases the history page lists

The page SHALL list one release per commit, highest version, oldest first, on a shared linear date axis at its date
in its family's lane, grouped by series above twelve families. Commits and files draw as a stem on a declared scale
(linear, or sqrt or log1p with name and ticks when the max exceeds ten times the median); same-day releases sit side
by side. The first release is cumulative and outside the incremental scale. The list gives name, date, commits and
files.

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
- **THEN** each such family has one lane, labelled once at the axis's left with its name and count

#### Scenario: Many families group by series

- **WHEN** the releases' names give more than twelve families
- **THEN** each lane is the release's series, the family name before its first point or the whole family when it
  has none, and the answer counts the lanes drawn

#### Scenario: What a release brought

- **WHEN** a release follows the release before by two commits changing three files
- **THEN** its row shows two commits and three files, and its stem is as tall as its count on the page's declared
  scale

### Requirement: The history page's rows fit

The history page SHALL be refused with `plates_history_page_too_long` when its title, question, answer or lead
passes the body, the axis's scale name, ticks or family labels do not fit their band, or a row's release name,
date, commits words or files words do not fit the list's columns. A lane SHALL stand at least 15 points high.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a release name, its date or its counts leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a release name, its date or its words leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: More lanes than the band holds

- **WHEN** the lanes exceed the twelve the 180-point band holds at 15 points a lane
- **THEN** the build refuses with `plates_history_page_too_long` and no lane stands below 15 points
