# architecture-model Specification

## Purpose

Accept one explicit, portable Architecture Model of any repository, authored by
an agent or a person or imported from LikeC4, and preserve its identities and
meaning in every output.

## Requirements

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

### Requirement: Complete validation before output

The publisher SHALL validate the model against its published schema and its
references before any output. It SHALL refuse unknown fields, unsupported
format versions, duplicate identifiers, empty labels, references to undeclared
components or groups, relations whose endpoints are absent and invalid file
paths, and it SHALL report every problem with its JSON path in one result.

#### Scenario: Several problems are reported together

- **WHEN** a model has a duplicate component id and a relation to an
  undeclared component
- **THEN** the build refuses with both problems and their JSON paths
- **AND** no output directory is created

#### Scenario: An unsupported format version

- **WHEN** a model declares a format version the installed publisher does not
  support
- **THEN** the build refuses and names the supported version

#### Scenario: A version 1 model

- **WHEN** a model declares version 1
- **THEN** the build refuses and names `archpub migrate`

### Requirement: Identity and meaning are preserved

The delivery's data SHALL carry, unchanged, every component's and relation's id, label, details, status and files,
each component's kind and each relation's endpoints, and every view's id, members and relations, and the manifest
SHALL bind the model by its digest. Presentation SHALL NOT rename, merge, reorder the details of or invent model
elements; relations that share one label on a bus SHALL each keep their own end at their target.

#### Scenario: Details survive into every medium

- **WHEN** a relation declares the detail `state: desired client bindings`
- **THEN** the poster prints it beside that relation
- **AND** the data's statements record it for that relation id

#### Scenario: Fan-out relations share a label

- **WHEN** four relations from one component have the same label and no details
- **THEN** the poster prints that label once on their shared bus
- **AND** the data still lists four relations with their own ids

### Requirement: Editorial decisions are optional

Kinds, statuses, groups and views SHALL be optional. When kind labels, legend
order, categories or icons are absent, the publisher SHALL derive them
deterministically: labels from kind names, order from first appearance, the
`backend` category and each category's default icon.

#### Scenario: Kinds without declarations

- **WHEN** components use three kinds that the model does not declare
- **THEN** the legend lists them in first-appearance order with their kind
  names as labels
- **AND** a rebuild assigns the same icons and color families

### Requirement: Model language

A model MAY name the language it is written in as `locale`: `en`, `zh-CN`,
`zh-TW`, `es` or `ko`, each a language Archify's page speaks; a model that
names none is English. The publisher SHALL set the words it writes itself in
that language on both media and SHALL refuse any other value with
`model_locale_unsupported`.

#### Scenario: A Chinese model

- **WHEN** a model declares `locale: zh-CN` and groups that need an overview
- **THEN** the overview's group details are named 包含 and its aggregated
  relations 关系数
- **AND** the page declares the language `zh-CN`

#### Scenario: An unsupported language

- **WHEN** a model declares `locale: fr`
- **THEN** validation refuses it at `/locale` and lists the supported languages

### Requirement: Portable model id

A model's id names its directory when a delivery is published, so validation
SHALL refuse an id that is a Windows device name, alone or before an
extension, or that ends with a dot, with `model_id_unportable`.

#### Scenario: A device name

- **WHEN** a model's id is `con`
- **THEN** validation refuses it at `/id` with `model_id_unportable`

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

### Requirement: Relations connect two components

Every relation SHALL connect two different declared components. A relation
from a component to itself SHALL be refused with its JSON path.

#### Scenario: A self relation

- **WHEN** a relation declares the same component as `from` and `to`
- **THEN** validation refuses it with its path

### Requirement: LikeC4 import

`archpub import likec4` SHALL convert a LikeC4 workspace into a valid model:
elements become components, relationships become relations, element kinds
become kinds, parent elements become groups and views become flow views. It
SHALL report each construct without a model equivalent with its LikeC4
location and SHALL NOT drop one silently.

#### Scenario: An imported workspace builds

- **WHEN** a LikeC4 workspace with nested elements, relationships and one view
  is imported and then built
- **THEN** the model validates and planning admits that view
- **AND** the build delivers the view's plate and panel, on a sparse page when
  it is too small to fill a balanced one

#### Scenario: A view that shows a parent

- **WHEN** a LikeC4 view includes a parent element
- **THEN** the imported view shows the components inside that parent

### Requirement: Words an import supplies

The words the LikeC4 import supplies itself, an unnamed relation's label and a
missing question, SHALL be in the language `--locale` names, which the model
then declares, and the import SHALL NOT supply an attribution.

#### Scenario: An import in Chinese

- **WHEN** a workspace with an unnamed relation is imported with
  `--locale zh-CN` and no question
- **THEN** the relation is labelled 使用 and the question asks how the title is
  structured in Chinese
- **AND** the model declares `locale: zh-CN` and no attribution

#### Scenario: An unsupported construct

- **WHEN** the workspace contains a construct the model cannot represent
- **THEN** the import result lists it with its file and line
- **AND** the written model contains no substitute for it

### Requirement: Coverage scope

A model SHALL be able to declare `coverage` with `include`, the repository
paths it describes, and `exclude`, the paths it leaves out, each with a
non-blank reason. A path holding `*`, `?` or `[` SHALL be a glob, any other
path ending in a slash SHALL name a directory and any other path a file.
Without `include`, the scope SHALL be the whole repository. An invalid or
repeated path and an exclusion without a reason SHALL be refused with their
JSON paths.

#### Scenario: A declared scope

- **WHEN** a model includes `src/` and excludes `src/vendor/` with a reason
- **THEN** the model validates and keeps both paths and the reason

#### Scenario: An exclusion without a reason

- **WHEN** an exclusion declares a path but no reason
- **THEN** validation refuses it at `/coverage/exclude/0/reason`

#### Scenario: A glob exclusion

- **WHEN** a model includes `internal/` and excludes `**/*_test.go` with a
  reason
- **THEN** the model validates and keeps the glob and the reason

### Requirement: Coverage glob syntax

In a coverage glob, `*` SHALL match within one path segment, `**` any number
of segments, and `?` and `[…]` one character, and a glob ending in a slash
SHALL name the directories it matches. A glob SHALL stay within the
repository, as every coverage path does.

#### Scenario: Character globs

- **WHEN** a model excludes `src/gen-?/[ab]*` with a reason
- **THEN** the model validates and keeps the glob

#### Scenario: A glob that leaves the repository

- **WHEN** a model includes `../*.go` or `a/**/../b/*`
- **THEN** validation refuses each at its JSON path

### Requirement: Guide composition reference

A model SHALL be able to name `guide`, the path of its guide composition, an
Archify explainer draft, relative to the model file. The path SHALL be
relative, stay within the model's directory and end in `.archify.md`; any other
value SHALL be refused at `/guide`.

#### Scenario: A guide in its own directory

- **WHEN** a model names `guide/guide.archify.md`
- **THEN** the model validates and keeps the path

#### Scenario: A path that is not a draft

- **WHEN** a model names `guide.md`
- **THEN** validation refuses it at `/guide`

### Requirement: Components own files by path

A component SHALL be able to claim, in `files`, the repository paths it owns: a
path ending in a slash names a directory and any other path one file. A
claimed path SHALL be relative, stay within the repository, hold no glob and
be claimed once in the whole model. A file SHALL belong to the component whose
claim is most specific: a claim of the file itself, otherwise the deepest
claimed directory that holds it. A component MAY claim nothing.

#### Scenario: Claims of a directory and a file

- **WHEN** a component claims `src/model/` and `README.md`
- **THEN** the model validates and keeps both claims in their order

#### Scenario: A path claimed twice

- **WHEN** two components both claim `src/model/`
- **THEN** validation refuses the second claim at its JSON path

#### Scenario: A glob in a claim

- **WHEN** a component claims `src/*.mjs`
- **THEN** validation refuses it at its JSON path

### Requirement: Relations cite files

A relation SHALL be able to cite, in `files`, the repository files that
evidence it, such as the modules that import the other component. Each SHALL be
a relative path to one file within the repository, without a glob, listed once
per relation.

#### Scenario: A directory in a relation's files

- **WHEN** a relation cites `src/model/`
- **THEN** validation refuses it at its JSON path

### Requirement: Version 1 models migrate

`archpub migrate <model> --out <file>` SHALL write a version 1 model as a
valid version 2 model to a file that does not exist yet. Each component SHALL
claim the files its sources name, in their order, and each relation SHALL cite
the files its sources name; the source catalog SHALL be dropped and every other
field kept. A file that several components cite SHALL be claimed by the first
of them and listed in the result with the components that no longer cite it.

#### Scenario: A migrated model cites what it cited

- **WHEN** a version 1 model is migrated and both are built against the same
  checkout
- **THEN** each component owns the files its sources named
- **AND** the generated page cites the same file for each component

#### Scenario: A file two components cite

- **WHEN** two components of a version 1 model cite the same source
- **THEN** the migrated model gives that file to the first component
- **AND** the result names the file and the second component

#### Scenario: An output that exists

- **WHEN** the file `--out` names already exists
- **THEN** the command refuses and leaves that file unchanged

### Requirement: Editors and licence

A version 3 model MAY declare `editors`, a non-empty list in which each editor
has a `name` and MAY have a `url`, and `license`, an SPDX licence expression.
The publisher SHALL refuse an `attribution` field, an empty editor list, an
editor without a name, and a licence that is not an SPDX expression.

#### Scenario: Declared editors and licence

- **WHEN** a version 3 model declares `editors: [{ "name": "Yang HENG" }]` and
  `license: "MIT"`
- **THEN** it validates

#### Scenario: An attribution in a version 3 model

- **WHEN** a version 3 model declares `attribution`
- **THEN** validation refuses with the problem at `/attribution`

### Requirement: Version 2 models migrate

`archpub migrate` SHALL convert a version 2 model to version 3, carrying every
field except `attribution`. When the version 2 model declares an attribution
and no editors, migration SHALL refuse with `attribution_not_migrated`, name the
attribution's text, and write nothing.

#### Scenario: A model without an attribution

- **WHEN** a version 2 model without an attribution is migrated
- **THEN** the result is a version 3 model with every other field unchanged

#### Scenario: An attribution the author has not replaced

- **WHEN** a version 2 model declares `attribution` and no `editors`
- **THEN** migration refuses with `attribution_not_migrated` naming that text
- **AND** no file is written

### Requirement: Repository browse template

A version 3 model's repository MAY declare `browse`, a URL with the
placeholders `{revision}` and `{path}`. The publisher SHALL refuse a template
that lacks either placeholder.

#### Scenario: A template without a path

- **WHEN** a model's repository declares
  `browse: "https://github.com/o/r/tree/{revision}"`
- **THEN** validation refuses with the problem at `/repository/browse`

### Requirement: Help for an author's editor

A model MAY carry `$schema`, a reference to the schema for its editor, which the
publisher does not read. An unknown field's message SHALL name the nearest field
that object has when one differs from it by at most a third of its letters.

#### Scenario: A misspelt field

- **WHEN** a model has a top-level field `viewz`
- **THEN** the build refuses with `model_field_unknown` at `/viewz`
- **AND** the message names `views`

#### Scenario: A schema reference

- **WHEN** a model's top level carries `$schema`
- **THEN** the model validates as it would without it

### Requirement: Custom palette contrast

The publisher SHALL refuse a custom palette with `model_palette_rejected`, naming the
role, its measure and the bound, unless the ground has OKLCH lightness at least
0.92 and chroma at most 0.02, the ink has WCAG contrast at least 7 against the
ground and chroma at most 0.05, and the accent has contrast at least 4.5 and
chroma at most 0.12.

#### Scenario: A grey ink

- **WHEN** a custom palette's ink is `#8a8a8a` on a white ground
- **THEN** the check refuses it with `model_palette_rejected` at `/palette/ink`
  and reports its contrast and the bound 7

#### Scenario: The built-in palettes

- **WHEN** each built-in palette the house lists is checked by the custom palette rules
- **THEN** every one passes

### Requirement: Custom palette dyes

The publisher SHALL refuse a custom palette with `model_palette_rejected` unless each
dye step is at least 0.12 darker in OKLCH lightness than the one before, the
newest at least 0.07 below the ground and the oldest at WCAG contrast at least
4.5 against it, each step has chroma at most 0.08, and no colour of the palette
lies within 0.06 of the seal's cinnabar `#A93D31` in OKLab, and the dye steps
whose chroma exceeds 0.02 turn through at most 60° of OKLCH hue, so they read
as one colour aging.

#### Scenario: A loud dye

- **WHEN** a custom palette's oldest dye is `#c00000`
- **THEN** the check refuses it with `model_palette_rejected` at `/palette/dye/3`
  and reports its chroma and the bound 0.08

### Requirement: A model states no position

The Architecture Model SHALL say what a work's parts, relations and views are and SHALL NOT say where anything
stands on a page: its schema SHALL hold no property of a coordinate, an offset, a row or a column, or a width or a
height. A test SHALL refuse a schema that holds one.

#### Scenario: A property of position

- **WHEN** the model's schema gains a property named for a coordinate, such as `x`
- **THEN** the test fails and names the property and where it stands in the schema

#### Scenario: The schema as tracked

- **WHEN** the test reads every property of the tracked schema
- **THEN** it finds none of position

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

### Requirement: Overview statement

A model MAY state `overview` as an object of blocks: `claim`, `lead`, `course`,
`blocks`, with no property that states a position, a size or a
type. A string in `overview`, the path of a retired composition, SHALL be
refused at `/overview` with `model_overview_composition_retired`.

#### Scenario: A statement

- **WHEN** a model states an overview with a claim, a lead and a course of three steps
- **THEN** the model validates and keeps the statement

#### Scenario: A composition named

- **WHEN** a model names `overview.typ` in `overview`
- **THEN** validation refuses it at `/overview` with `model_overview_composition_retired`

### Requirement: Browse template implied by a Forge address

When a model's repository declares no `browse` and its `url` is an `https`
address on `github.com` or `gitlab.com` that names a repository and nothing
more, the publisher SHALL take as its template that address without a trailing
`.git`, followed by `/blob/{revision}/{path}` on GitHub or
`/-/blob/{revision}/{path}` on GitLab. A declared template SHALL stand, and any
other address SHALL imply none.

#### Scenario: A GitHub address and no template

- **WHEN** a model's repository declares `url: "https://github.com/o/r.git"` and
  no `browse`
- **THEN** its template is `https://github.com/o/r/blob/{revision}/{path}`

#### Scenario: A declared template

- **WHEN** a model's repository declares `url: "https://github.com/o/r.git"` and
  `browse: "https://example.invalid/{revision}/{path}"`
- **THEN** its template is `https://example.invalid/{revision}/{path}`

#### Scenario: An address of another host

- **WHEN** a model's repository declares `url: "https://git.example.invalid/o/r"`
  and no `browse`
- **THEN** it has no template

### Requirement: The model's vocabulary stated once

The patterns, enumerations and longest lengths a single model value is held to SHALL each be stated once: in the
model's schema, or for an enumeration a table of the source keys its data by, in that table, from which the schema is
written. The checks SHALL read each from that statement. The schema SHALL refuse every value the checks refuse by a
rule of that value alone, counting a length in code points where the checks count UTF-16 units. Rules across values
are the checks' alone.

#### Scenario: A pattern written again

- **WHEN** a module of the model unit other than the one that reads the schema writes one of the schema's patterns
  or longest lengths
- **THEN** the test suite fails and names the module

#### Scenario: A path the checks refuse

- **WHEN** a component claims `src//a.mjs`
- **THEN** the publisher refuses the model with `model_file_path_invalid`, and the schema refuses it too

#### Scenario: A model's id no file system can hold

- **WHEN** a model's id is `con`
- **THEN** the publisher refuses the model with `model_id_unportable`, and the schema refuses it too

#### Scenario: A track's name the schema refuses

- **WHEN** a stretch of the overview's course names a track with a NUL character
- **THEN** the publisher refuses the model at the stretch's tracks, as the schema does

### Requirement: The fields of the model's objects stated once

The fields each object of the model takes, required and allowed, and the fewest items of each list SHALL be stated
once, in the model's schema, and the publisher's checks SHALL read them from there. A missing required field SHALL be
reported before the object's unknown fields and the problems of its values.

#### Scenario: An object or a list the checks do not read

- **WHEN** an object of the schema with fields, or a list with a fewest number of items, is not read by the
  publisher's checks, or an object is checked against fields written by hand
- **THEN** the test suite or the static check fails and names it

#### Scenario: A spur without its point

- **WHEN** a spur of the overview's course names no `at` and holds a misspelt field
- **THEN** the publisher reports `at` as required before the misspelt field

#### Scenario: A spur that names its view

- **WHEN** a spur of the overview's course names a view the model declares
- **THEN** the publisher accepts it, and the schema accepts it too

### Requirement: The categories and ids of the model stated once

The model's categories and its default category SHALL be stated once, in the table of how each category looks, and
the model's schema SHALL be written from that table by a command. The form of the model's ids and the earlier
versions the publisher converts SHALL each be stated once in the publisher's code. The LikeC4 import SHALL make every
id from the model's id pattern, up to its longest length.

#### Scenario: A category without its look

- **WHEN** the schema's categories or default category differ from the table of looks
- **THEN** the check of generated inputs fails and names the schema

#### Scenario: Long LikeC4 names

- **WHEN** ten LikeC4 elements have names that differ only after the model's longest id
- **THEN** the first gets the longest id the pattern accepts, and each later one the same cut short for its suffix

### Requirement: The model reference written from the model's statement

The model reference's table of categories, each with its default icon and how it is drawn, and its rule of a status
SHALL be written by a command from the model's schema and the categories' registry. The command line reference's
sample refusal SHALL be written by the same command from the publisher's own output on a committed sample model.

#### Scenario: A reference that differs from its sources

- **WHEN** the model reference's table of categories or rule of a status, or the command line reference's sample
  refusal, differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: The model's top-level fields described once

Each top-level field of the model SHALL be described once, in the model's schema, which an author's editor shows. The
model reference's table of top-level fields SHALL be written from the schema by a command: each field, whether it is
required, its description and the values it takes.

#### Scenario: A reference that differs from the schema

- **WHEN** the model reference's table of top-level fields differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

#### Scenario: A field the schema does not describe

- **WHEN** a top-level field of the schema has no description
- **THEN** the command stops and names the field

### Requirement: The palettes and languages of the model stated once

The built-in palettes SHALL be stated once, in the house's tokens, and the languages a model may name with the
default language once, in the table of languages; the model's schema SHALL be written from them by a command. The
default palette SHALL be stated once, in the schema. Every table of words keyed by language SHALL hold exactly the
table's languages, in its order, and the publisher SHALL refuse to load one that does not.

#### Scenario: A schema that differs from the table of languages

- **WHEN** the schema's languages or default language differ from the table of languages
- **THEN** the check of generated inputs fails and names the schema

#### Scenario: Words for a language the table lacks

- **WHEN** a table of words holds a language the table of languages does not list, or lacks one it lists
- **THEN** the publisher refuses to load the table and names what it holds

### Requirement: The palettes' table in the model reference

The model reference's table of the built-in palettes, each with its names and its colours and the default marked,
SHALL be written by a command from the house's palettes and the model's schema.

#### Scenario: A palettes table that differs from the house

- **WHEN** the model reference's table of palettes differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: The references' measures written from their sources

The model reference's strip lengths, age bands, colours of a palette of a model's own and most cards a plate's row
holds, the lines reference's measured widths and the operations reference's balance gates SHALL be written by a
command from the modules and the schema that state them, and the agent Skill's row limits likewise. The model
reference's smallest model and the tutorial's model SHALL load as valid models.

#### Scenario: A measure that differs from its source

- **WHEN** the model reference's sentence of the strip's lengths differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

#### Scenario: A gate that differs from its source

- **WHEN** the operations reference's sentence of the balance gates differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

#### Scenario: A row limit that differs from its source

- **WHEN** the Skill's sentence of the cards a plate's row holds differs from what the command writes
- **THEN** the check of generated inputs fails and names the Skill

#### Scenario: An example of an earlier version

- **WHEN** the model reference's smallest model states a version the schema does not accept
- **THEN** the test suite fails

### Requirement: The Skill's categories and palettes written from their sources

The agent Skill SHALL list the categories a kind maps to, by their ids, and the built-in palettes, by their Chinese
names and ids, in blocks a command writes from the model's schema and the house's tokens.

#### Scenario: A Skill that differs from its sources

- **WHEN** the Skill's list of the built-in palettes differs from what the command writes
- **THEN** the check of generated inputs fails and names the Skill

### Requirement: Plates page style

A style file MAY name the page style as `house`, one of the house's page styles: `register` (考工), the first;
`drawing` (图样), a drawing sheet; `monograph` (书志); `swiss` (瑞士), a grid poster; `notebook` (札记), hand-drawn; and
`terminal` (终端). A model that names no style file, or whose style file names none, SHALL take the first style. A name
the house does not hold SHALL be refused with `model_style_unknown` at `/style/house`, listing the names the house
holds.

#### Scenario: A named page style

- **WHEN** a model's style file sets `"house": "register"`
- **THEN** the model is accepted with its page style `register`

#### Scenario: One of the styles the layer adds

- **WHEN** a model's style file sets `"house": "drawing"`
- **THEN** the model is accepted with its page style `drawing`

#### Scenario: The Swiss style

- **WHEN** a model's style file sets `"house": "swiss"`
- **THEN** the model is accepted with its page style `swiss`

#### Scenario: The notebook style

- **WHEN** a model's style file sets `"house": "notebook"`
- **THEN** the model is accepted with its page style `notebook`

#### Scenario: The terminal style

- **WHEN** a model's style file sets `"house": "terminal"`
- **THEN** the model is accepted with its page style `terminal`, drawn in the style's own dark palette and in IBM
  Plex Mono

#### Scenario: A retired style

- **WHEN** a style file sets `"house": "signature"`
- **THEN** the check refuses the model at `/style/house` with `model_style_unknown`, and the message lists the names
  the house holds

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

### Requirement: A kind's letter

A style file MAY give a kind its `letter`, one capital, which a drawing sheet letters the kind's parts with on its
schedule. A kind the file gives no letter SHALL take its category's. A letter that is not one capital SHALL be refused
at `/style/kinds/<kind>/letter`.

#### Scenario: A letter the file gives

- **WHEN** a style file gives the kind `service` the letter `S`
- **THEN** a drawing sheet's schedule letters every part of that kind with `S`

#### Scenario: A letter that is not a capital

- **WHEN** a style file gives a kind the letter `s`
- **THEN** the check refuses the model at `/style/kinds/<kind>/letter`

### Requirement: Relation descriptions

Every relation SHALL carry one short description, read along its direction from source to target, without a closing
full stop and without repeating the target card's own name. Relations that share one source or join into one card
and state the same thing SHALL write that phrase once, on the stretch every one of them travels; relations that
state different things SHALL write different phrases. The figure SHALL NOT reword or omit a description.

#### Scenario: Two relations that say the same thing

- **WHEN** two relations into one component both carry the description "平台、已验收内容的镜像"
- **THEN** the figure writes the phrase once, on the stretch both relations travel

#### Scenario: Two relations that say different things

- **WHEN** two relations join into one component with different descriptions
- **THEN** each description stands on its own branch before the join

#### Scenario: A relation with no description

- **WHEN** a relation leaves its label blank
- **THEN** validation refuses it at its JSON path

### Requirement: The key nodes a model states

A model MAY state an optional top-level list `history` of key nodes in order, each `{ name, release, change }`: the
name as printed, the release tag whose commit date prints beside it, and the change it brought. The publisher SHALL
refuse a key node whose release is not reachable from the pin with `model_history_release_unknown`. A model that
states none has no history page.

#### Scenario: A model states no key nodes

- **WHEN** a valid model names no `history`
- **THEN** it loads, and its plates have no history page

#### Scenario: A release not at the pin's history

- **WHEN** a key node names a release tag not reachable from the pin
- **THEN** the build refuses with `model_history_release_unknown`

### Requirement: The changes a model states

A model MAY state an optional top-level list `changes` in order, each `{ name, title, why, what }` and an optional
`parts`, the ids of the components it touched. The publisher SHALL refuse a part id naming no component with
`model_changes_part_unknown`. A model that states none has no change page.

#### Scenario: A model states no changes

- **WHEN** a valid model names no `changes`
- **THEN** it loads, and its plates have no change page

#### Scenario: A change names a part the model lacks

- **WHEN** a change's `parts` names a component the model does not declare
- **THEN** the build refuses with `model_changes_part_unknown`
