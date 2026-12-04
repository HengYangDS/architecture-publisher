# Spec Delta

## MODIFIED Requirements

### Requirement: Media

`archpub build` and `archpub check` SHALL accept `--media` with any of `edition`, `page` and `booklet`, by default
`edition` and `page`; `--png` with comma-separated widths from 1 to 6000 px, by default 3840, for the edition's
images; and `--quality` with `showcase`, the default, or `standard`, for the page. A build SHALL compose only the
media it delivers, and SHALL refuse an option outside these values with `build_media_invalid`,
`build_png_invalid` or `build_quality_invalid` before reading the model.

#### Scenario: The edition alone

- **WHEN** a model is built with `--media edition`
- **THEN** the delivery holds the print edition, its images and its figures alone and no `<model id>.html` and no
  `<model id>-booklet.pdf`
- **AND** its manifest records no page, no booklet and no Archify supply

#### Scenario: The booklet beside the default media

- **WHEN** a model is built with `--media edition,page,booklet`
- **THEN** the delivery holds the print edition, the page and `<model id>-booklet.pdf`
- **AND** its manifest records the booklet among the media it delivered

#### Scenario: An unknown medium

- **WHEN** a build names `--media posters`
- **THEN** it refuses with `build_media_invalid` and writes nothing
