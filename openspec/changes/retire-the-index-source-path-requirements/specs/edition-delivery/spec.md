## RENAMED Requirements

- FROM: `### Requirement: Links to cited files`
- TO: `### Requirement: Card titles link to the index`

## MODIFIED Requirements

### Requirement: Card titles link to the index

Each card title on a plate SHALL link to its component's paragraph in the index. No page of the plates SHALL state
a source path or link to one at the pinned revision.

#### Scenario: A browsable repository

- **WHEN** a model declares
  `browse: "https://github.com/o/r/blob/{revision}/{path}"` and a component owns
  `src/a.mjs`
- **THEN** that component's card title links to its paragraph in the index, and neither the paragraph nor any other
  page links to `https://github.com/o/r/blob/<revision>/src/a.mjs`

#### Scenario: A GitHub address without a template

- **WHEN** a model declares `url: "https://github.com/o/r.git"` and no `browse`,
  and a component owns `src/a.mjs`
- **THEN** its paragraph in the index states no path and no page links to one at the pinned revision

### Requirement: Index

The plates SHALL end with an index: every component once, in the order of the names, as a short paragraph. Its
first line SHALL hold the name, the kind and the numbers of the plates that draw it, each a link to its plate and
set as a plate's number is set in the contents, in lines of equal length where more stand than beside the name.
Under it SHALL stand the details the model states and the relations each way, the other part's name a link to its
paragraph; no entry states a source path.

#### Scenario: A part and its plates

- **WHEN** a component is drawn on plates 02 and 05 of the plates
- **THEN** the index holds its name once, followed by 02 and 05, each a link to that plate

#### Scenario: A part on many plates

- **WHEN** a component is drawn on seventeen plates and six numbers stand beside its name
- **THEN** its numbers stand in three lines of six, six and five

#### Scenario: A part's paragraph

- **WHEN** a component of a kind states two details, calls another component and claims a folder and a file
- **THEN** its paragraph holds the kind, both details, the call with the other's name a link to the other's
  paragraph, and no path

### Requirement: Index pages

The index SHALL set its paragraphs in two columns, one in each half of the page, each whole in one column. A
longer index SHALL take a further page with its title and foot. A paragraph taller than a page's body SHALL be
refused with `plates_index_too_long`.

#### Scenario: An index of two pages

- **WHEN** the plates' index holds forty-two parts with nothing but their names and plates
- **THEN** forty stand on its first page and two at the top of the left column of a second page, which has its
  title and foot
- **AND** the page count includes both
