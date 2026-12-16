## MODIFIED Requirements

### Requirement: A guide is read for every medium

A build or a check of a model that names a guide SHALL read the guide's draft and the files it names whichever media
it delivers, since the reader file carries the draft and the data its citations, and SHALL refuse a guide that is
absent with `guide_missing`. With a checkout it SHALL refuse a citation of the guide whose file or lines the pin does
not hold. Only a build or a check that delivers the page SHALL have Archify validate the guide.

#### Scenario: An absent guide and the plates alone

- **WHEN** a model names a guide that does not exist and is built or checked with `--media plates`
- **THEN** the command refuses with `guide_missing`, and a build writes nothing

#### Scenario: A guide and the plates alone

- **WHEN** a model with a guide is built with `--media plates`
- **THEN** the reader file ends with the guide's draft, and Archify does not run

#### Scenario: A guide's citation of a file absent at the pin

- **WHEN** a `@source` of a guide's draft, or a node of one of its diagrams, cites a path that is no file at the
  model's revision
- **THEN** a build or a check with `--repo` refuses with `guide_file_missing` for `--media plates`, `--media page`
  and both, names the guide, the place of the citation and the path, and a build writes nothing
- **AND** without `--repo` the model builds, and the path's row of evidence is `unverified`

#### Scenario: A guide's citation of lines its file does not hold

- **WHEN** a `@source` of a guide's draft, or a node of one of its diagrams, cites a range whose last line lies past
  the end of its file at the model's revision, whose first line is 0, or that runs backward
- **THEN** a build or a check with `--repo` refuses with `guide_range_missing` for `--media plates`, `--media page`
  and both, names the guide, the place of the citation, the path, the range and the file's line count, and a build
  writes nothing
