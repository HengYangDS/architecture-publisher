## MODIFIED Requirements

### Requirement: One view, one page

A view SHALL stand on one page. Where the figure and the page's material cannot both stand at the figure's natural
height in the band the words leave, the page SHALL give up material in the order the composition brief declares, and
SHALL not continue any part's entry on a second page. The last step of that order leaves each part's first detail and
a line that names the page range of the parts' chapter.

#### Scenario: A page of long details

- **WHEN** a view's parts hold more details than four times the page's entry area
- **THEN** its page holds the figure, the answer and each part's first details
- **AND** a line names the parts' chapter's page range and links to it
- **AND** the work holds no page that continues the view's entries

## ADDED Requirements

### Requirement: The line back names its step

Where the overview's course names the view, the view's question SHALL carry a line back to the overview naming the
step. A step that names only a part SHALL NOT leave the line without words.

#### Scenario: A step that names a part

- **WHEN** an overview's course holds a step `{"id": "s1", "view": "one", "part": "ledger"}` and the part `ledger`
  is labelled `Ledger`
- **THEN** the page of the view `one` carries the line back to the overview naming `Ledger`

#### Scenario: A step that names a label

- **WHEN** a course's step gives its own label
- **THEN** the line back names that label
