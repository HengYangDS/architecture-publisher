# portrait-booklet Specification

## Purpose

The portrait booklet is the product's carrier for one reader at a tablet held upright or a laptop: one page a
screen, read top to bottom, a figure-led page whose words say what the figure cannot.

## Requirements

### Requirement: The booklet's pages

The booklet SHALL set every page at 900 × 1272 points, in the order: a cover of the work's name, question and
summary with the byline; the contents with the booklet's one key; the overview; one page a view; and the parts as
back matter by kind.

#### Scenario: Every view begins a page

- **WHEN** a work of eleven views is delivered as a booklet
- **THEN** the views stand on eleven consecutive pages, each beginning at its own view's head
- **AND** the parts follow them, and the contents row of each view links to its page

### Requirement: The words of a view page

A view page SHALL set, from the top: the head; the view's number, its title and its question; the answer at the
house's answer role, justified across the block; the figure, flush under the answer; a rule; the label of the
view's parts; the entries of every part the view holds, in two columns of equal height; and the foot. Each entry
SHALL stand as the part's number, its name at the house's entry name role, its kind and its details, the name set
larger than its details.

#### Scenario: A part's details stand under the rule

- **WHEN** a view page's figure shows eight parts, two of them shown on an earlier page, each with details
- **THEN** each of the eight parts' number, name, kind and details stand below the rule, in either column
- **AND** both columns set the same form and the same term width
- **AND** the part's number is the number its card carries in the figure
- **AND** no line points to another page for a part this page draws

### Requirement: An entry lists no source files

A part's entry SHALL NOT list the part's source files: what the part is stands in its kind and its details,
and where it stands in the work by the views that show it.

#### Scenario: A part whose model names source files

- **WHEN** a view page shows a part whose model names the files it owns
- **THEN** the entry prints the part's number, name, kind and details, and no file path

### Requirement: The figure stands in the band the words leave

A view page's figure SHALL be composed for the room the statement and the entries leave, at the measure its
volume asks for among the house's declared measures, and SHALL stand at its natural height, flush under the answer:
never scaled up, never cut, never centred in the room. Where the figure and the page's material cannot both
stand, the page SHALL give up material in the order the composition brief declares, and its record SHALL name what
it gave up.

#### Scenario: A light view

- **WHEN** a view page shows one part, whose figure is 120 points tall at every measure
- **THEN** the figure stands under the answer at the page's gap, at 120 points
- **AND** the rule and the entries follow the figure at the page's gaps
- **AND** the paper the page does not use stands above the foot, and no block is padded to reach it

#### Scenario: The form of a figure

- **WHEN** a view page's figure is composed for a view that declares no composition
- **THEN** the figure is drawn in rows
- **AND** a view that declares a matrix is drawn as the narrow matrix
- **AND** the page's record names the form drawn

#### Scenario: A dense view

- **WHEN** a view page's material and its figure cannot both stand at the figure's natural height
- **THEN** the page gives up its material from the tail of the declared order
- **AND** the page's record names what it gave up

### Requirement: A view no measure holds keeps its figure

A view that no measure holds SHALL be composed in a frame the house's declared factors enlarge, and the page
SHALL draw the figure at the block's width, smaller than composed: many parts make the figure smaller, and no
page loses its figure. This is the one case in which a page draws its figure smaller than composed.

#### Scenario: A view of many parts

- **WHEN** a view's cards fit only in a frame wider than the band
- **THEN** the figure is composed in a frame enlarged by a declared factor, until every card fits
- **AND** the page draws it at the block's width, with every card

### Requirement: The head and the foot

Every booklet page SHALL set a head of the work's name inward and the folio outward, and a foot of the release and
date at the left and the section with the page's place in it at the right. No fact SHALL be printed in both.

#### Scenario: A view page's folio

- **WHEN** a view page is the third of eleven views in a work released as 0.2.0 on 2026-12-04
- **THEN** its head carries the work's name and the page's folio
- **AND** its foot carries the release and the date at the left and the view's place among the views at the right
- **AND** the folio stands in the head alone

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

### Requirement: The booklet's own words and links

Every word the booklet prints beyond the work's own SHALL come from the plates' words table, and its links
SHALL join the contents rows to their pages, the running line to the contents, a view's cards to their entries,
the trimmed hint to the pages it names, and the parts' names to their pages.

#### Scenario: A Chinese work's plates' labels

- **WHEN** a work is delivered as a booklet in zh-CN
- **THEN** the parts' label and the trimmed hint are set in the words table's Chinese
- **AND** the hint's page range opens the page it names

### Requirement: The booklet in a delivery

A build asked for the `booklet` medium SHALL write `<model id>-booklet.pdf` into the delivery beside the other
media's files, deterministically: the same model and settings SHALL produce the same bytes.

#### Scenario: The booklet alone

- **WHEN** a model is built with `--media booklet`
- **THEN** the delivery holds the booklet PDF and the manifest records it
- **AND** it holds no the plates, page or images

### Requirement: Other media unchanged

A build that does not ask for the booklet SHALL deliver every file byte for byte as before this capability.

#### Scenario: A rebuild without the booklet

- **WHEN** a work built before the booklet existed is built again with the default media
- **THEN** every file of the delivery keeps the digest it had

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
