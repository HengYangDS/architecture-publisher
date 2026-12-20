## MODIFIED Requirements

### Requirement: Question-led page

Every page SHALL be titled with the model's question and open with its summary as the conclusion and its scope,
limits and attribution as the page scope, each ended as a sentence. Each view of a generated page SHALL be one panel,
in the plan's order, titled with its question, or its title when its question is the model's own, holding its native
architecture diagram. The page SHALL NOT print digests, verification records or complete source lists; they stay in
the delivery's data.

#### Scenario: Four views

- **WHEN** a model declares four views
- **THEN** the page has four view panels in that order, each with its question as its title and its diagram
- **AND** no panel lists a SHA-256 digest

#### Scenario: An overview that asks the model's question

- **WHEN** an overview's question is the model's question
- **THEN** its panel is titled with the overview's title and the question appears once on the page

#### Scenario: A guide page

- **WHEN** a model names a guide whose draft is titled with the author's own heading
- **THEN** the page is titled with the model's question and opens with the model's summary as the conclusion
- **AND** the author's heading is the title of a panel

### Requirement: Panels beside the conclusion

A generated page of two to four views SHALL list beside its conclusion each view's title, numbered in the list and
linked to its panel, because the list is Archify's reasons and Archify holds at most four; a page of more views lists
none. A guide page SHALL list beside its conclusion the reasons its author wrote. In every page the view panels keep
the plan's order.

#### Scenario: The panels beside the conclusion

- **WHEN** a model declares three views
- **THEN** the conclusion is followed by the three views' titles, numbered 1 to 3, each a link to its view's panel

#### Scenario: More panels than the conclusion holds

- **WHEN** a model declares five views
- **THEN** the conclusion stands alone
- **AND** the page has five view panels in that order

#### Scenario: A guide's reasons

- **WHEN** a model names a guide whose draft lists two reasons
- **THEN** the conclusion is followed by those two reasons, each a link to the block the author named

### Requirement: The guide as the page

When a model names a guide, the page SHALL be the guide under the model's spine: its heading, introduction,
reasons, sources and panels as the author wrote them, with the files its `@diagram source=`, `@chart data=` and
`@image path=` arguments name, staged from the draft's directory. A named file that is a link, lies outside that
directory or is missing SHALL be refused, and so SHALL a draft whose `@meta` names a repository or revision other
than the model's.

#### Scenario: A guide with a sequence

- **WHEN** a model names a guide whose draft draws a sequence and cites a repository file
- **THEN** the page is that guide under the spine, delivered as `<model id>.html`

#### Scenario: A draft for another revision

- **WHEN** a guide's `@meta` names a revision other than the model's
- **THEN** the build refuses with `guide_repository_mismatch` and writes nothing

#### Scenario: The author's words as written

- **WHEN** a guide is delivered
- **THEN** its panels, reasons and sources are the author's
- **AND** its introduction stands in the panel titled with the author's heading

## ADDED Requirements

### Requirement: The guide's writing checks

Archify's writing checks SHALL hold the author's draft to strict at the showcase quality and to warnings at the
standard quality. The page composed with the spine SHALL be delivered with those checks off, since the spine's words
are the model's. The page's `@meta` SHALL name the model's language and, when the model names a repository URL and
revision, that pin.

#### Scenario: A long sentence at showcase

- **WHEN** a guide's draft holds a sentence longer than Archify's strict check allows and the quality is showcase
- **THEN** the build refuses with `page_refused`, naming the check

#### Scenario: The pin on a guide page

- **WHEN** a guide's draft names no repository and the model names its repository URL and revision
- **THEN** the page's sources link to files at the model's revision

### Requirement: The page's overview

When the model states an overview, the page SHALL open after its conclusion with it: the claim as the title of the
overview panel, its lead and course text, the course's steps as steps, and its lines, parallel stretches, spurs and
passes. Each block the statement states after the course SHALL be a panel in the statement's order, titled with the
block's title. A step or block that names a view SHALL carry that view's plate number as a link to the view's
address.

#### Scenario: A page of a work with an overview

- **WHEN** a model states an overview whose course and three blocks name views
- **THEN** the page has an overview panel titled with the claim and three block panels in the statement's order
- **AND** each plate number on them is a link to that view's address

#### Scenario: A model without an overview

- **WHEN** a model states no overview
- **THEN** the page has no overview panel

### Requirement: The page's index

Every page SHALL carry an index panel that gives each view and each part a stable address. A view's row SHALL hold
its heading and, where the plates of the same build number it, its plate number as a link to the view's address. A
part's row SHALL hold its label, its kind and the plate numbers of the views that draw it, each a link.

#### Scenario: The addresses

- **WHEN** a page is delivered
- **THEN** each view's address and each part's address is the id of an element on the page

#### Scenario: A page built without the plates

- **WHEN** the build's media hold the page and not the plates
- **THEN** the index rows and the overview hold no plate number

#### Scenario: A guide's view addresses

- **WHEN** the page is the work's guide
- **THEN** each view's address is its row in the index panel

### Requirement: The page checked against the model

After Archify writes the page, the publisher SHALL read it and check that its title is the model's question, its
description the model's summary, its overview panel titled with the stated claim, every view and part address
present, each plate number a link to its view's address, and, where sources were verified at the model's revision,
that revision shown. A page that fails a check SHALL be refused with `page_model_mismatch`, naming each failed check.

#### Scenario: A page that matches

- **WHEN** the delivered page carries the model's title, summary, overview, addresses and links
- **THEN** the build delivers it

#### Scenario: A page that does not match

- **WHEN** the delivered page's title differs from the model's question
- **THEN** the build refuses with `page_model_mismatch`, naming the title
