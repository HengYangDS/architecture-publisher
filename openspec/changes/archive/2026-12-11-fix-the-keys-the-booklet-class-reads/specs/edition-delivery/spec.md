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

### Requirement: A delivery's plates are read by their shape

A manifest SHALL be read for its plates by the shape it records, not by its version: an array at `plates` with the
release and date on `edition`, or an object at `plates` with `pages`, `release` and `date`. One accessor SHALL read
both shapes, so no reader of a delivery names a shape itself.

#### Scenario: A delivery written before version 10

- **WHEN** `archpub verify`, `archpub accept`, `archpub compare` or `archpub publish` is given a delivery whose
  manifest records its plates as a top-level array, with its release and date in `edition`
- **THEN** it reads that delivery's plates, release and date from that shape rather than finding them absent
