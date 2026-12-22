## ADDED Requirements

### Requirement: The history in time page

The plates SHALL set one history page after the opened part page and before the index, headed by its title and a
lead and bookmarked, and it SHALL be no row of the contents. Its rows SHALL be a list that takes the pages it
needs, as the index's do, each page carrying the head; its words SHALL be set in the model's language.

#### Scenario: The page stands after the opened part page and before the index

- **WHEN** a model is built with a checkout that holds a release tag reachable from the pin
- **THEN** the history page follows the opened part page and precedes the index, and the contents lists no row for
  it

#### Scenario: No checkout or no release, no page

- **WHEN** a model is built without a checkout, or no tag is reachable from the pin
- **THEN** the plates have no history page

#### Scenario: A long history takes more pages

- **WHEN** the releases reachable from the pin fill more than one page
- **THEN** the rows continue on a further page under the same head, each page carrying the foot

### Requirement: The releases the history page lists

The page SHALL list the tags reachable from the pin's commit, one release per commit named by the highest version
among its tags, oldest first by commit time then by name. Each row SHALL state the release's name and its commit
date, a bar of the commits it brings since the release before on one scale for the page with the count in the
page's words, and the files those commits changed.

#### Scenario: Releases are one per commit, oldest first

- **WHEN** the pin has three tags reachable, two of them on one commit, and an unreachable tag
- **THEN** the page lists two releases, the higher version on the shared commit, oldest first, and not the
  unreachable tag

#### Scenario: A release on another line counts from its common ancestor

- **WHEN** a release follows the release before on another line, with or without a common ancestor
- **THEN** its commits and files count from the common ancestor, or from its own start with none

#### Scenario: What a release brought

- **WHEN** a release follows the release before by two commits changing three files
- **THEN** its row shows two commits and three files, and its bar is as long as its count on the page's scale

### Requirement: The history page's rows fit

The history page SHALL be refused with `plates_history_page_too_long` when its title or lead passes the body, or a
row's release name, date, commits words or files words do not fit the half's columns.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title or its lead in the model's language passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a release name, its date or its words leave no room in the half beside the other columns
- **THEN** the build refuses with `plates_history_page_too_long`

## MODIFIED Requirements

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: the title page of the work's name, question
and summary over its byline; the contents; the reading page; the overview, when the model states one; one plate per
view; the repository's structure page and the opened part page, when a checkout holds parts with files; the history
in time page, when a release tag is reachable from the pin; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files and no
  release tag
- **THEN** its PDF holds thirteen pages
- **AND** the overview's entry and each of the six contents rows link to their pages
