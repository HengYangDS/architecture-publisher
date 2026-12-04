# Spec Delta

## Purpose

The portrait booklet is the product's carrier for one reader at a tablet held upright or a laptop: one page a
screen, read top to bottom, a figure-led page whose words say what the figure cannot.

## ADDED Requirements

### Requirement: The booklet's pages

The booklet SHALL set every page at 900 × 1273 points, in the order: a cover of the work's name, question and
summary with the byline; the contents with the booklet's one key; the overview; one page a view; and the parts as
back matter by kind.

#### Scenario: Every view begins a page

- **WHEN** a work of eleven views is delivered as a booklet
- **THEN** the views stand on eleven consecutive pages, each beginning at its own view's head
- **AND** the parts follow them, and the contents row of each view links to its page

### Requirement: The words of a view page

A view page SHALL set, from the top: the view's number, its title and its question; the figure; the answer at the
house's display role, justified across the block; a rule; the label of the parts this page first shows and the
line naming where the other parts' entries stand; and each such part as its name, its kind and its details in one
justified paragraph, in two columns of equal width.

#### Scenario: A part's details stand under the rule

- **WHEN** a view page's figure first shows eight parts, each with details
- **THEN** each part's name, kind and details stand below the rule, in either column
- **AND** the details are one paragraph whose terms are set apart from their values

### Requirement: One view, one page

A view SHALL stand on one page. Where the figure and every part's details cannot fit the page at the entry role
with the figure at its least height, the page SHALL carry each part's first details and a line that names the page
range of the parts' chapter, and SHALL not continue any part's entry on a second page.

#### Scenario: A page of long details

- **WHEN** a view's first-shown parts hold more details than four times the page's entry area
- **THEN** its page holds the figure, the answer and each part's first details
- **AND** a line names the parts' chapter's page range and links to it
- **AND** the work holds no page that continues the view's entries

### Requirement: The figure gives way to the words

A view page's figure SHALL take the height its head and words leave, no less than 280 and no more than 400
points, or 560 when the page first shows at most two parts, and SHALL keep the form the landscape edition draws
for that view.

#### Scenario: A dense view

- **WHEN** a view page first shows nine parts with details
- **THEN** its figure is no taller than 400 points

#### Scenario: A light view

- **WHEN** a view page first shows two parts
- **THEN** its figure may be drawn up to 560 points tall

### Requirement: The booklet's own words and links

Every word the booklet prints beyond the work's own SHALL come from the edition's words table, and its links
SHALL join the contents rows to their pages, the running line to the contents, a view's cards to their entries,
the hint lines to the pages or parts they name, and the parts' names to their pages.

#### Scenario: A Chinese edition's labels

- **WHEN** a work is delivered as a booklet in zh-CN
- **THEN** the parts' label and the hint lines are set in the words table's Chinese
- **AND** each hint line's page range opens the page it names

### Requirement: The booklet in a delivery

A build asked for the `booklet` medium SHALL write `<model id>-booklet.pdf` into the delivery beside the other
media's files, deterministically: the same model and settings SHALL produce the same bytes.

#### Scenario: The booklet alone

- **WHEN** a model is built with `--media booklet`
- **THEN** the delivery holds the booklet PDF and the manifest records it
- **AND** it holds no print edition, page or images

### Requirement: Other media unchanged

A build that does not ask for the booklet SHALL deliver every file byte for byte as before this capability.

#### Scenario: A rebuild without the booklet

- **WHEN** a work built before the booklet existed is built again with the default media
- **THEN** every file of the delivery keeps the digest it had
