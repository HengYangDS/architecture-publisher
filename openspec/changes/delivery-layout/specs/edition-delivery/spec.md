## MODIFIED Requirements

### Requirement: Staged build output

`archpub build` SHALL write a delivery into a new directory: the plates `<model id>.pdf`, the page
`<model id>.html` and `manifest.json` at the top; each page's image in `images/` and each plate's figure in
`figures/`; the model `data/model.json`, the data `data/<model id>.json` and the reader file `data/<model id>.md`
in `data/`; and nothing else. It SHALL stage the delivery and move it into place only after every artifact
succeeds, so a refused or failed build leaves no output.

#### Scenario: Semantic names

- **WHEN** a model `route` with a composition whose first view is `route` is built with `--png 3840,6000`
- **THEN** the delivery holds `route.pdf`, `route.html`, `manifest.json`, `data/model.json`, `data/route.json` and
  `data/route.md` at the top or in `data/`, and `images/overview.png`, `images/01-route.png`,
  `images/01-route-6000.png`, `figures/01-route.png` and `figures/01-route.svg` in `images/` and `figures/`

#### Scenario: An existing output directory

- **WHEN** the output directory already exists
- **THEN** the build refuses without changing it

#### Scenario: A failure during rendering

- **WHEN** the page fails after the plates were written to the staging area
- **THEN** the build refuses and neither the output directory nor the staging area remains

#### Scenario: A refused overview

- **WHEN** the overview is refused after the plates were composed
- **THEN** the build refuses and neither the output directory nor the staging area remains

#### Scenario: A refused projection

- **WHEN** a plate's data face differs from its view's statement set
- **THEN** the build refuses and neither the output directory nor the staging area remains

### Requirement: Manifest records

The manifest SHALL record its format and version 11; the publisher's name and version; the model's id, title,
language, SHA-256 and size; the declared repository; the build's quality and media; the binding's state and the
number of files it recorded; the digests of the font, house, measuring and icon supplies and, when it delivers the
page, Archify's; the plan, each view naming the number of its plate; each plate's record; and every artifact's
path, size and digest.

#### Scenario: Identity fields

- **WHEN** a model is built
- **THEN** its manifest names the delivery format and version 11, the publisher's name and version and the model's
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

### Requirement: Plates image names

At each `--png` width, `images/` SHALL hold one image of the overview's page
and one of each plate's page, named `overview.png` and `NN-<view>.png` at
3840 px and `overview-<width>.png` and `NN-<view>-<width>.png` at any other,
where `NN` is the plate's two-digit number from 01 in reading order.

#### Scenario: Images at two widths

- **WHEN** a model `route` with a composition and one view `route` is built
  with `--png 3840,6000`
- **THEN** `images/` holds `overview.png`, `overview-6000.png`,
  `01-route.png` and `01-route-6000.png`

#### Scenario: A plate of a view named overview

- **WHEN** a model states an overview and one view whose id is `overview`, built with `--png 3840`
- **THEN** `images/` holds the overview's page as `overview.png` and the plate's page as `01-overview.png`

### Requirement: The manifest names the model, the data and the reader file

The manifest SHALL name the model's file `data/model.json`, the data's file with the counts of what it holds, and
the reader file with its size in bytes and the number of statements it lists, and SHALL list each of the three
among its artifacts with its size and digest.

#### Scenario: The three files

- **WHEN** a model `route` is built
- **THEN** the manifest names `data/model.json`, `data/route.json` and `data/route.md`, and lists each among its
  artifacts with its size and digest
- **AND** the size it records for the reader file is the size of `data/route.md`

### Requirement: The new files are compared

`archpub compare` SHALL compare `data/model.json`, `data/<model id>.json` and `data/<model id>.md` as files of the
whole plates, and SHALL list each that differs or that one delivery alone holds.

#### Scenario: Two builds of one state

- **WHEN** one model is built twice with the same version, checkout and date source on one platform
- **THEN** the comparison reports the two deliveries identical

#### Scenario: A delivery of the release before

- **WHEN** a delivery of manifest version 8 is compared with one of version 9 built from the same model
- **THEN** the comparison lists `manifest.json` and the reader file among the files that differ, and no plate

#### Scenario: One statement changed

- **WHEN** two deliveries of version 11 are built from models that differ in one detail of one relation
- **THEN** the comparison lists `data/model.json`, the data, the reader file and `manifest.json` among the files
  that differ

### Requirement: A model id that takes a delivery's file name

`archpub build` and `archpub check` SHALL refuse with `delivery_name_taken` a model whose id is `model` or
`colophon`, naming the file that would be two things: `data/model.json` would be both the model and the data of a
model named `model`, and `colophon.pdf` both the plates and the colophon page. Any other id SHALL be accepted. The
model's own validation SHALL NOT change.

#### Scenario: A model named model

- **WHEN** a model whose id is `model` is built or checked
- **THEN** it is refused with `delivery_name_taken` naming `data/model.json`, and a build writes nothing

#### Scenario: A model named colophon

- **WHEN** a model whose id is `colophon` is checked
- **THEN** the check refuses with `delivery_name_taken`, since `colophon.pdf` is the page an acceptance writes

#### Scenario: A model named manifest

- **WHEN** a model whose id is `manifest` is built
- **THEN** the delivery holds `manifest.json` at the top and `data/manifest.json` and `data/manifest.md` in `data/`

#### Scenario: A model named models

- **WHEN** a model whose id is `models` is built
- **THEN** the delivery holds `data/models.json` beside `data/model.json`
