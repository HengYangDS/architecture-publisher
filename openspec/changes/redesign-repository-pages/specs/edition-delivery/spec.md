## MODIFIED Requirements

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: the title page; the contents; the reading page; the overview, when the model states one; one plate per view; the repository's structure page and the opened part page, when a checkout holds parts with files; the history in time page, when the model states key nodes; the change page, when it states changes; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files, no release tag, no key nodes and no changes
- **THEN** its PDF holds thirteen pages, and the overview's entry and each of the six contents rows link to their pages

#### Scenario: Key nodes and changes add their pages

- **WHEN** a model that names two key nodes and one change is built with a checkout
- **THEN** its PDF holds the history page and the change page after the opened part page and before the index

### Requirement: Contents

The contents SHALL list the plates, one row a plate (number, title, question, linked, no page number). After the plates it SHALL list each repository section page the record holds as a row (section number, title, question, linked, no page number). Where the model states an overview the first page's left half opens with its entry; below it scope, limits and a reading note naming the repository section.

#### Scenario: The overview's entry

- **WHEN** a model with an overview statement and six views is built
- **THEN** the contents hold six plate rows, the repository rows and the overview's entry, and each links to its page

#### Scenario: A row names no page

- **WHEN** the contents are set
- **THEN** a plate row holds its plate's number, title and question and no other number, and a repository row holds its section number, title and question and no other number

#### Scenario: The overview's entry is no plate

- **WHEN** the contents of a model with an overview statement are set
- **THEN** the entry's head is the overview's name in the capitals that head the scope, and it prints no number

#### Scenario: The repository rows follow the plates

- **WHEN** a model whose parts own files is built with a checkout, and a model that states key nodes and changes
- **THEN** the repository rows follow the last plate's row, in the order the repository pages stand, and each links to its page

## ADDED Requirements

### Requirement: The opened part page opens one part

The plates SHALL set one page opening one part as the second page of the repository section, after the structure page and before the history page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents under 「仓库 2/4」. It SHALL open a component, not a group, that owns a file at the pin: the first candidate, in the order below, whose page fits the body.

#### Scenario: The page stands after the repository's structure page and before the history

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the opened part page follows the repository's structure page and precedes the history in time page, and the contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no opened part page

#### Scenario: The part the most relations touch opens

- **WHEN** one part is touched by more relations than any other part that owns a file
- **THEN** the page opens that part

#### Scenario: Ties go to the carried relations, then bytes, then the model's order

- **WHEN** two parts are touched by as many relations
- **THEN** the part more of those relations cite a file of wins, then the part holding more bytes, then the first in the model's order

#### Scenario: A crowded part gives way to the next

- **WHEN** the first candidate's page does not fit the body and a later candidate's page does
- **THEN** the page opens the later candidate

#### Scenario: A group is not opened

- **WHEN** the model declares a group over parts that own files
- **THEN** the page opens a component and not the group

### Requirement: The key nodes the history page draws

The page SHALL draw one node per key node in the model's order: its name as the author wrote it, the date of its release tag read from the checkout, and the author's sentence on the change it brought, equally spaced on their reach: first left to right, second right to left, third left to right.

#### Scenario: A node states its name, date and change

- **WHEN** a key node names release `v0.2.0`, dated 2026-12-23, with its change
- **THEN** the node prints the name, `2026-12-23` and the change beside it

#### Scenario: Nodes are equally spaced on their reach

- **WHEN** nine nodes are drawn
- **THEN** three stand on each reach, equally spaced, the second reach running right to left

#### Scenario: Each reach names its dates

- **WHEN** a reach holds nodes dated from 21 October to 4 November
- **THEN** its first and last date stand in the left margin and a direction chevron marks its travel end

#### Scenario: A release not at the pin's history

- **WHEN** a key node names a release tag not reachable from the pin
- **THEN** the build refuses with `model_history_release_unknown`

### Requirement: The cards of the change page

Each card SHALL state the change's name as the author wrote it, its title, its why, its what, and its parts' labels when it names parts; a part id naming no component is refused.

#### Scenario: A card states why and what changed

- **WHEN** a model states a change named `cli-surface` with its title, why, what and parts
- **THEN** one card states the name, the title, why, what and the parts' labels

#### Scenario: Cards stand in the stated order

- **WHEN** a model states three changes in an order
- **THEN** the cards stand in that order, two to a line from the left

#### Scenario: A part the model does not hold

- **WHEN** a change's parts names a component the model lacks
- **THEN** the build refuses with `model_changes_part_unknown`

### Requirement: The structure page draws a directory tree

The plates SHALL set the repository's structure as 「仓库 1/4」, after the plates and before the opened part page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents. It SHALL draw the parts' directories as nested boxes, a box a directory, holding the parts that own files under it as chips; no byte or file count is drawn.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the opened part page, and the contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

### Requirement: The boxes of the structure page

The page SHALL draw the directories of the files the parts own at the pin as a tree of boxes: a box a directory, a chain of single directories with no part's file of its own one box named by the joined path, its chips the labels of the parts owning a file anywhere under it, sorted by label. Siblings stand in equal columns, ordered by label.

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

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when its title, question, answer or legend passes the body, a box's name or a part's chip is wider than its column, or the tree does not fit the body's height at the least box and chip sizes.

#### Scenario: A title or legend wider than the body

- **WHEN** the page's title, question, answer or a legend sentence passes the body's width
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A tree too tall

- **WHEN** the boxes of the tree do not fit the body's height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A directory name too wide

- **WHEN** an unbreakable piece of a box's directory name or a part's chip is wider than its column
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The structure page's legend

The page SHALL set a legend in the model's language under the tree naming the box and the chip: a box is a directory, and a chip is a part that owns files under it.

#### Scenario: A legend for the marks drawn

- **WHEN** the structure page is drawn
- **THEN** its legend names the directory box and the part chip, and nothing else

### Requirement: The file groups of the opened part

The page SHALL draw one row for each file the part owns at the pin, grouped under its directory: the group's line names the directory with its trailing slash, and the row the file's name alone, with a dot at the group's right edge. Files stand in path order within each directory; directories in path order. No byte bar or age band is drawn.

#### Scenario: Each file of the part stands on its row

- **WHEN** the opened part owns files in two directories
- **THEN** each directory has a line, each file stands on its row by its name alone, and a dot marks its row

#### Scenario: No size is drawn

- **WHEN** the opened part page is drawn
- **THEN** no file states its bytes, KB or age band

### Requirement: The relation boxes of the opened part

The page SHALL draw one box for each relation touching the part that cites at least one of its files: the other part's label and beneath it the relation's label after an arrow (→ leaves, ← arrives), a curve joining the box to each file it cites. Boxes stand by the mean position of the files they cite, then model order.

#### Scenario: A relation citing the file

- **WHEN** a relation of the part cites one of its files
- **THEN** a box names the other part and the arrow with the relation's label, and a curve joins the box to that file's dot

#### Scenario: A relation citing no file of the part

- **WHEN** a relation of the part cites none of its files
- **THEN** the page draws no box for it

#### Scenario: A relation between two other parts

- **WHEN** a relation starts and ends at other parts though it cites a file of the opened part
- **THEN** the page draws no box for it

#### Scenario: Boxes ordered by the files they cite

- **WHEN** two relations cite files at different positions of the list
- **THEN** the box citing the earlier files stands above the other

### Requirement: The opened part page fits its boxes

The opened part page SHALL be refused with `plates_opened_part_too_long` when no candidate's page fits the body: its head, file groups, relation boxes, curves, names and legend within the body and their columns.

#### Scenario: What fits

- **WHEN** a candidate's title, question and answer pass the body, its file names and relation labels fit their columns, its boxes take at most two lines of label, and its legend passes the body
- **THEN** that candidate's page fits

#### Scenario: Too many files

- **WHEN** every candidate part owns more files than the body holds at the least pitch
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: Too many relations

- **WHEN** every candidate part's relations leave less than the least room for a box
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: A name or a path too long

- **WHEN** for every candidate, the part's name passes the title's line, or an unbreakable piece of a name passes its column
- **THEN** the build refuses with `plates_opened_part_too_long`

### Requirement: The opened part page's legend

The page SHALL set a legend in the model's language naming its marks: the dot marks a file the part is made of, and the box a relation that cites a file of the part, with its label and the part it reaches.

#### Scenario: A legend for the marks drawn

- **WHEN** the opened part page is drawn
- **THEN** the legend names the dot and the relation box

### Requirement: The history page's river

The plates SHALL set the history page as 「仓库 3/4」, after the opened part page and before the change page, headed by title, question and answer, bookmarked and listed in the contents. It SHALL draw the model's key nodes along one river of three level reaches joined by two symmetric semicircular turns. No key nodes, no page.

#### Scenario: The page stands after the opened part page and before the index

- **WHEN** a model that states key nodes is built with a checkout
- **THEN** the history page follows the opened part page and precedes the change page, and the contents lists a row for it

#### Scenario: No key nodes, no page

- **WHEN** a model states no key nodes, or is built without a checkout
- **THEN** the plates have no history page

### Requirement: The history page's nodes fit

The history page SHALL be refused with `plates_history_page_too_long` when its title, question or answer passes the body, a node's name, date or change passes its column, a reach's date range passes the left margin, or the legend passes the body.

#### Scenario: A title or answer wider than the body

- **WHEN** the page's title, question or answer passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A change or name too wide

- **WHEN** a node's change does not fit its column at the least size, or an unbreakable word is wider than it
- **THEN** the build refuses with `plates_history_page_too_long`

### Requirement: The change page stands

The plates SHALL set the change page as 「仓库 4/4」, after the history page and before the index, headed by title, question and answer naming the previous release, bookmarked and listed in the contents. It SHALL draw the changes the model states as cards, in the stated order. No changes or no earlier release, no page.

#### Scenario: The page stands after the history page and before the index

- **WHEN** a model that states changes is built with a checkout holding an earlier release
- **THEN** the change page follows the history page and precedes the index, and the contents lists a row for it

#### Scenario: No changes or no earlier release, no page

- **WHEN** a model states no changes, or is built without a checkout, or no release other than the pin's own is reachable from the pin
- **THEN** the plates have no change page

### Requirement: The change page's cards fit

The change page SHALL be refused with `plates_change_page_too_long` when its title, question or answer passes the body, a card's name, title, why, what or parts passes its column, or the cards do not fit the body.

#### Scenario: A title or answer wider than the body

- **WHEN** the page's title, question or answer passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: Too many cards

- **WHEN** the cards do not fit the body in two columns
- **THEN** the build refuses with `plates_change_page_too_long`

## REMOVED Requirements

### Requirement: The columns of the repository's structure page

**Reason**: the page draws a directory tree with part chips, and no byte, scale or matrix.

**Migration**: none; the page carries no byte measure.

### Requirement: The column width of the repository's structure page

**Reason**: the parts register is gone; the tree's boxes are set at their own width.

**Migration**: see the structure page's rows requirement.

### Requirement: An important part opened

**Reason**: replaced by the opened part page requirement with its files and relations.

**Migration**: the page stays; its title, question, answer, files and relations state its drawing.

### Requirement: The part the opened page names

**Reason**: the rule is stated with the opened part page requirement.

**Migration**: the page still opens the first candidate whose page fits, ranked as before.

### Requirement: The opened part's counts and details

**Reason**: the page states its counts in the answer and draws no counts line or details list.

**Migration**: the answer names the part's files and the relations citing them.

### Requirement: The releases the history page lists

**Reason**: the page draws the author's key nodes along a river, and no release list.

**Migration**: a model states its key nodes in its `history` field.

### Requirement: The two pins and the files the change page compares

**Reason**: the page draws the cards the author states, and compares no bytes or counts.

**Migration**: a model states its changes in its `changes` field.
