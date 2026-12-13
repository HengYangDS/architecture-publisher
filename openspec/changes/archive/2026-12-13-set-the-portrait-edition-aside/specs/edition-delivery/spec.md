## MODIFIED Requirements

### Requirement: Media

`archpub build` and `archpub check` SHALL accept `--media` with any of `plates` and `page`, by default both;
`--png` with widths from 1 to 6000 px, by default 3840; and `--quality` with `showcase` or `standard`. A build SHALL
compose only the media it delivers, and SHALL refuse an option outside these values before reading the model.

#### Scenario: The plates alone

- **WHEN** a model is built with `--media plates`
- **THEN** the delivery holds the plates, its images and its figures alone and no `<model id>.html`
- **AND** its manifest records no page and no Archify supply

#### Scenario: The booklet beside the default media

- **WHEN** a build names `--media plates,page,booklet`, the portrait booklet the product made from 0.26.0 to 0.27.0
- **THEN** it refuses with `build_media_invalid` and writes nothing, as for any other medium the product does not
  make

#### Scenario: An unknown medium

- **WHEN** a build names `--media posters`
- **THEN** it refuses with `build_media_invalid` and writes nothing
