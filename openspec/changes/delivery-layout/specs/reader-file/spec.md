## MODIFIED Requirements

### Requirement: A reader file in every delivery

Every delivery SHALL hold `data/<model id>.md`, the reader file in `data/`: a Markdown document in the model's
language, written from the data and the guide, the same bytes from two builds of one state. It SHALL hold, in
order: a title and a head; a note on its words; scope and limits; the question and summary; a section for each
planned view; the statements no view selects; what is not covered; how to check again; and last, with a guide, the
guide as prose.

#### Scenario: A delivery of the page alone

- **WHEN** a model is built with `--media page`
- **THEN** the delivery holds its reader file, with every statement and no plate named

#### Scenario: Two builds

- **WHEN** a model is built twice with the same version, checkout and date source on one platform
- **THEN** the two reader files are byte-identical

#### Scenario: The parts in order

- **WHEN** a model with two views, one statement in no view and a guide is built
- **THEN** the reader file holds the head, the note on its words, scope and limits, the question, two view
  sections, the section of statements no view selects, what is not covered, how to check again and the guide, in
  that order

### Requirement: The head

Under the title, one sentence SHALL name the work's id, its language and the publisher's version, and the head
SHALL state the pin, with the repository's name and revision, the state of the binding and, when measured, its
date and release; the file, version, size and SHA-256 of the model; the file and SHA-256 of the data; the numbers
of components, relations and groups with the three counts; the other files of the delivery; and the facts of the
plates. It SHALL state no time of writing.

#### Scenario: The data's digest

- **WHEN** a delivery is built
- **THEN** the SHA-256 the head states for the data is the digest the manifest lists for `data/<model id>.json`

#### Scenario: A build without a checkout

- **WHEN** a model that claims files is built without `--repo`
- **THEN** the head states the pin's state as unverified, in the model's language, and no date of the pin
