## MODIFIED Requirements

### Requirement: One explicit model input

The publisher SHALL accept one Architecture Model file as its input, with the files the model names: its guide and
its style file. The model SHALL declare components and relations and MAY declare its language, a repository, the
files each component owns and each relation cites, kinds, groups, views, scope, limits, editors, a licence, a template
for browsing its repository and a style file. The publisher SHALL NOT infer components or relations from repository
contents.

#### Scenario: A minimal model validates

- **WHEN** a model declares only its format, version, id, title and question,
  components with an id and a label, and relations with an id, endpoints and
  a label
- **THEN** it validates with default kinds, statuses and views

#### Scenario: A minimal model builds

- **WHEN** such a model is built
- **THEN** the build succeeds, on sparse pages when its components cannot fill
  a balanced one
- **AND** every declared component and relation appears on its posters and
  the page

#### Scenario: No model is supplied

- **WHEN** a build names a repository but no model
- **THEN** the command refuses as a usage error without reading the repository

### Requirement: Kind categories and icons

A kind MAY declare in the model one of the categories `person`, `external`, `frontend`, `backend`, `database`,
`cloud`, `messagebus` and `security`, and the model's style file MAY name a Lucide icon and a design letter for it.
Components whose kind category is `person` or `external` SHALL be treated as outside the described system. An icon
name outside the bundled Lucide artwork SHALL be refused.

#### Scenario: An external kind

- **WHEN** a kind declares the category `external`
- **THEN** its components are drawn outside the system boundary

#### Scenario: An unknown icon

- **WHEN** a style file names, for a kind, an icon that the bundled artwork does not contain
- **THEN** validation refuses it at `/style/kinds/<kind>/icon`, and the message names the style file

#### Scenario: An icon stated in the model

- **WHEN** a kind in a model of the current version names `icon`
- **THEN** the check refuses it at `/kinds/<kind>/icon` with `model_field_unknown`, and `archpub migrate` moves a
  version 4 model's icons to its style file

### Requirement: Plates palette

A style file MAY name the palette as `palette`: a built-in palette's key in the house file's `palettes`, or an object
of `ground`, `ink`, a `dye` of four colours from new to old and an optional `accent`, each `#rrggbb`. Any other value
SHALL be refused at its field, listing the palettes the house holds. `archpub migrate` moves a version 3 model's
palette from `edition`, and a version 4 model's top-level one, to the style file.

#### Scenario: A named palette

- **WHEN** a model's style file sets `"palette": "persimmon"`
- **THEN** its plates are drawn in the persimmon palette

#### Scenario: An unknown palette

- **WHEN** a style file names `palette: "indgo"`
- **THEN** the check refuses the model at `/style/palette`, listing the palettes the house holds and asking whether
  `indigo` was meant

#### Scenario: A palette name too far to guess

- **WHEN** a style file names `palette: "verdant"`
- **THEN** the check refuses the model at `/style/palette` and lists the palettes the house holds, suggesting none

#### Scenario: An unknown field

- **WHEN** a style file names `palettes`
- **THEN** the check refuses the model at `/style/palettes` and suggests `palette`

#### Scenario: The retired field

- **WHEN** a model of the current version names `palette` at its top level, or an `edition` object, where version 4
  and version 3 models stated their palette
- **THEN** the check refuses the model at that field with `model_field_unknown`, and `archpub migrate` moves the
  palette of a version 3 or 4 model to its style file

#### Scenario: A version 3 palette's fourth step

- **WHEN** `archpub migrate` reads a version 3 model whose palette names three dye colours
- **THEN** the written style file's palette names a fourth, one step on along those colours' ramp and no darker than
  their ink, and the command's report names the colour it stated

### Requirement: Plates page style

A style file MAY name the page style as `house`, one of the house's page styles. A model that names no style file, or
whose style file names none, SHALL take the house's first style. The publisher SHALL refuse a name the house does not
hold with `model_style_unknown` at `/style/house`, and its message SHALL list the names the house holds.

#### Scenario: A named page style

- **WHEN** a model's style file sets `"house": "register"`
- **THEN** the model is accepted with its page style `register`

#### Scenario: A style the house does not hold

- **WHEN** a style file sets `"house": "cards"`
- **THEN** the check refuses the model at `/style/house` with `model_style_unknown`, and the message lists the names
  the house holds

#### Scenario: Plates that name no style

- **WHEN** a model's style file names a palette and no page style
- **THEN** it takes the house's first style, `register`

#### Scenario: The styles' names stated once

- **WHEN** a style joins or leaves the house's table in `src/house.json`
- **THEN** the style file's schema enumerates exactly the house's styles under `house`, in the house's order, and
  the check of generated inputs reports no drift

## ADDED Requirements

### Requirement: Style file reference

A model MAY name its style file as `style`: a relative path to a `.json` file in the model's directory or the one
above it, so that the models of a work's languages can share one file. Any other value SHALL be refused at `/style`.
The style file SHALL be read with the model and SHALL hold only `$schema`, `house`, `palette` and `kinds`; each kind
it names SHALL be one the model declares. The delivery's data SHALL record the file's path and SHA-256.

#### Scenario: Two languages share one style file

- **WHEN** the models `en/model.json` and `zh/model.json` both name `../style.json`
- **THEN** both validate and are drawn in the look that file states

#### Scenario: A path that leaves the work

- **WHEN** a model names `../../style.json` or `style.yaml`
- **THEN** validation refuses it at `/style`

#### Scenario: A kind the model does not declare

- **WHEN** a style file names an icon or a letter for the kind `services` and the model declares no such kind
- **THEN** the check refuses the model at `/style/kinds/services` and names the kinds the model declares

#### Scenario: A style file that cannot be read

- **WHEN** a model names a style file that does not exist or is not JSON
- **THEN** the check refuses the model before validating it and names the file

#### Scenario: The delivery records the style

- **WHEN** a model that names a style file is built
- **THEN** the data's `style` holds the path as the model names it and the file's SHA-256, and the delivery does not
  hold the file

### Requirement: Version 4 models migrate

`archpub migrate` SHALL convert a version 4 model to version 5 by moving its `palette`, its `style` and its kinds'
`icon` into a style file beside the written model, named `style.json`, which the written model names. A model that
stated none of them SHALL be written with no style file. When `style.json` already exists there, migration SHALL
refuse and write nothing.

#### Scenario: A model with a palette and icons

- **WHEN** a version 4 model with `"palette": "soot"` and an icon on each kind is migrated
- **THEN** the written model names `style.json`, states neither, and `style.json` holds the palette and the icons

#### Scenario: A model with no look of its own

- **WHEN** a version 4 model that names no palette, style or icon is migrated
- **THEN** the written model is version 5 with every other field unchanged, and no style file is written

#### Scenario: A style file already there

- **WHEN** `style.json` exists beside the file migration would write
- **THEN** migration refuses, names the file, and writes nothing
