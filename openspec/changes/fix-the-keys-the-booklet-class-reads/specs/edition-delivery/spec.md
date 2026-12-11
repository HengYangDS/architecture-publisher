## MODIFIED Requirements

### Requirement: Manifest records

The manifest SHALL record its format and version 10; the publisher's name and version; the model's id, title,
language, SHA-256 and size; the declared repository; the build's quality and media; the binding's state and the
number of files it recorded; the digests of the font, house, measuring and icon supplies and, when it delivers the
page, Archify's; the plan, each view naming the number of its plate; each plate's record; and every artifact's
path, size and digest.

#### Scenario: Identity fields

- **WHEN** a model is built
- **THEN** its manifest names the delivery format and version 10, the publisher's name and version and the model's
  id, title, language, digest and size

#### Scenario: A cited file's record

- **WHEN** a component owns `src/model/load.mjs` and one relation cites it
- **THEN** the manifest counts that path among the binding's files and holds no record of it
- **AND** the data's evidence table records it once, with its digest, size, last change date, the component as its
  owner and the relation's id

#### Scenario: An earlier delivery

- **WHEN** `archpub verify`, `archpub accept`, `archpub compare` or `archpub publish` is given a delivery whose
  manifest states version 7 or 8
- **THEN** it is read as that version's record, each by its own shape

## ADDED Requirements

### Requirement: A version 9 delivery keeps its plates

A manifest of version 9 SHALL be read by its own shape: its plates as a top-level array, and its release and date in
`edition`. One accessor SHALL read both shapes, so no reader of a delivery names a shape itself.

#### Scenario: A version 9 delivery

- **WHEN** `archpub verify`, `archpub accept`, `archpub compare` or `archpub publish` is given a delivery whose
  manifest states version 9, with its plates as an array and its release and date in `edition`
- **THEN** it reads that delivery's plates, release and date from that shape rather than finding them absent
