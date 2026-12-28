# plates-delivery Specification

## Purpose

Write deterministic deliveries with a manifest, record one acceptance and
publish accepted deliveries as immutable versions.

## Requirements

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

### Requirement: Deterministic manifest

The manifest SHALL contain no timestamps, host paths or user names, so the
same model built with the same version on one platform yields the same
manifest.

#### Scenario: Two builds

- **WHEN** a model is built twice with the same version on one platform
- **THEN** both manifests are byte-identical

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

### Requirement: Check without output

`archpub check` SHALL run validation, source binding, planning, poster
composition, the page's Archify checks and, for a model that states an
overview, the drawing of the overview and its checks, and SHALL report the
result without writing a delivery; what Archify and Typst measure is written to
a temporary directory and removed.

#### Scenario: Checking an oversized model

- **WHEN** a model with an oversized view is checked
- **THEN** the result reports the refusal for that view
- **AND** no file is written

#### Scenario: Checking an overview

- **WHEN** a model whose overview statement is too tall for the page at both spacings is checked
- **THEN** the result refuses with `overview_too_tall`
- **AND** no file is written

### Requirement: Machine-readable results

Every command SHALL accept `--json` and then print exactly one JSON object with
`ok` and either its outputs or its diagnostics. The exit status SHALL be 0 on
success, 1 for a refused input, 2 for a usage error and 3 for any other
failure, whose JSON object SHALL carry the code `internal_error` and a message.
A result MAY carry `warnings`, each with a code and a message, which text output
prints one to a line.

#### Scenario: A refused build with JSON output

- **WHEN** a build with `--json` refuses an invalid model
- **THEN** standard output holds one JSON object with `ok: false` and the
  diagnostics
- **AND** the exit status is 1

#### Scenario: A manifest that cannot be read

- **WHEN** `archpub accept --json` meets a `manifest.json` that is a directory
- **THEN** standard output holds one JSON object with `ok: false` and the code
  `internal_error`
- **AND** the exit status is 3

#### Scenario: The version

- **WHEN** `archpub --version --json` runs
- **THEN** standard output holds one JSON object with `ok: true` and the
  package version

### Requirement: The caller's environment

Git and Archify SHALL run with only the caller's `PATH`, `PATHEXT`, `HOME`,
`USERPROFILE`, `TMPDIR`, `TEMP`, `TMP` and `SystemRoot` variables, so that no
other variable of the caller changes what they read or decide.

#### Scenario: A caller's Git and Archify variables

- **WHEN** the caller sets `GIT_DIR` to another repository and
  `ARCHIFY_EXPLAINER_PREPARED` to a missing file
- **THEN** sources are read from the checkout `--repo` names
- **AND** the page is delivered byte for byte as without those variables

### Requirement: One acceptance record

`archpub accept` SHALL verify every artifact of a delivery against its manifest
and SHALL write `acceptance.json` as an in-toto Statement v1 whose subjects are
`manifest.json` and `colophon.pdf` by SHA-256 and whose predicate names the
reviewer, the optional seal name and note, the UTC time, the model and, when
signed, the signing key; `--sign` SHALL write `acceptance.sig`, an SSH signature
of the record's bytes. It SHALL refuse when any artifact differs from the
manifest.

#### Scenario: An artifact changed after the build

- **WHEN** a poster was edited after the build
- **THEN** acceptance refuses and names the changed artifact

#### Scenario: A signed acceptance

- **WHEN** a reviewer accepts with `--sign` and an SSH key
- **THEN** the record names the key's SHA-256 fingerprint, `ssh-keygen -Y verify`
  accepts `acceptance.sig` over the bytes of `acceptance.json` for the reviewer,
  and `archpub verify --allowed-signers` with that key passes

#### Scenario: A key ssh-keygen cannot use

- **WHEN** `--sign` names a file that is not a key, or a public key whose private
  half is neither beside it nor held by ssh-agent
- **THEN** acceptance refuses with `acceptance_sign_failed` and writes nothing

### Requirement: Immutable versioned publication

`archpub publish` SHALL require a delivery that verifies, copy it with its
colophon page, acceptance record and any signature to
`<root>/<model id>/<version>/`, verify every copied digest, refuse to replace an
existing version with different content and leave every other version
untouched. The default version SHALL be the first twelve hexadecimal digits of
the manifest digest.

#### Scenario: Publishing twice

- **WHEN** the same accepted delivery is published twice to the same root
- **THEN** the second publication reports the existing identical version and
  changes nothing

#### Scenario: A conflicting version

- **WHEN** a different delivery is published under an existing version name
- **THEN** publication refuses and the existing version is unchanged

#### Scenario: An unaccepted delivery

- **WHEN** a delivery without an acceptance record is published
- **THEN** publication refuses and copies nothing

#### Scenario: A signed delivery

- **WHEN** a signed delivery is published
- **THEN** the published version holds `colophon.pdf`, `acceptance.json` and
  `acceptance.sig` byte for byte

### Requirement: Overview inputs in the manifest

When a delivery holds the overview, its manifest SHALL record the statement's
digest, the house class's digest, the house supply's digest and the Typst
version.

#### Scenario: The overview's inputs

- **WHEN** a model with an overview statement is built with the overview
- **THEN** its manifest records the statement's digest, the class's and the house supply's digests and Typst
  0.15.1

### Requirement: Guide inputs in the manifest

When the page is a guide, the manifest SHALL record the draft's path and
digest, each staged file's name and digest, the writing level and whether the
guide's sources were verified at the revision.

#### Scenario: The guide's inputs

- **WHEN** a model with a guide is built with a checkout
- **THEN** its manifest records the draft's path and digest, each staged file,
  the writing level `strict` and the guide's sources as verified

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

### Requirement: Print plates

The plates SHALL be typeset by the bundled Typst with the house class: the title page; the contents; the reading page; the overview, when the model states one; one plate per view; the repository's structure page and the opened part page, when a checkout holds parts with files; the history in time page, when the model states key nodes; the change page, when it states changes; and the index.

#### Scenario: The contents link to the plates

- **WHEN** a model with an overview statement and six views is built with a checkout whose parts own files, no release tag, no key nodes and no changes
- **THEN** its PDF holds thirteen pages, and the overview's entry and each of the six contents rows link to their pages

#### Scenario: Key nodes and changes add their pages

- **WHEN** a model that names two key nodes and one change is built with a checkout
- **THEN** its PDF holds the history page and the change page after the opened part page and before the index

### Requirement: Plates page frame

Every page after the title page SHALL share one frame on the 1600 by 900 point
page: a head of a label at the margin, a title at 124 points and a lead line; a
body from 112 to 826 points; and a foot of a rule at 866 points, the work's
title, release, revision and date linked to the contents, and the folio, in
whose place a plate's page sets its title block. A title wider than its line
SHALL be refused with `plates_title_too_long`.

#### Scenario: A foot that returns to the contents

- **WHEN** a reader follows the foot of any plate
- **THEN** it opens the contents page

### Requirement: Plate head and key

A plate's head SHALL be its number, its view's title, its question and its line back. Its key SHALL list what its figure shows and
cannot say where it stands, and no more, on one line where the body holds it, its baseline at 850 points on every
plate and each mark centred on its label's mid-line: what the age bands count from and the bands, the scale bar,
the citation count, the hub, the boundary, the statuses and the ground of a part outside the repository. It SHALL
list no kind.

#### Scenario: A plate's key

- **WHEN** a plate's figure shows commands and checks inside the boundary
- **THEN** its key lists the boundary on one line above the foot and neither kind, and each card names its kind
  beside the kind's icon

#### Scenario: A strip plate's key

- **WHEN** a plate shows files in all three bands and relations that cite files and no hub
- **THEN** its key says that the bands count back from the commit and names the three bands, the scale bar and the
  citation count, and no hub

#### Scenario: A part outside the repository

- **WHEN** a plate shows a part outside the repository
- **THEN** its key holds the ground of such a part with the plates' word for outside

#### Scenario: Marks of different heights

- **WHEN** a plate's key holds a band, a sample strip, a citation count, a hub's line and a boundary's outline
- **THEN** each is centred on the same line as the labels' text

### Requirement: Columns fill their pages

On the title page, each column's blocks SHALL be spaced equally over the band the column occupies, so that no
column leaves its paper in one block. On the contents' first page, each block of the left half SHALL begin on one
of the ten lines a half's rows stand on where the blocks fit so, on a line or half a line where they need more,
and share the height that is left equally where they fit neither way.

#### Scenario: The contents' left column

- **WHEN** the contents' first page is set, whatever the number of rows beside it
- **THEN** each block of its left half begins on a rule at the height of one of a half's ten lines

#### Scenario: Blocks that need more lines than a half has

- **WHEN** the left half's blocks need more than ten lines and no more than twenty half lines
- **THEN** each begins on a line or half a line, and the overview's entry stands level with the first row

### Requirement: Plates typography

Prose, the summary beside or above a figure, scope, limits and reading note,
SHALL be justified on optimized lines, hyphenated in the model's language, with
word spaces from 80 to 125 percent and tracking from −0.012 to +0.025 em, at
most 32 em to a line. Titles, questions, labels, paths and figure text SHALL NOT
be justified, except the details of parts in a language written without spaces
between words.

#### Scenario: Notes at a reading measure

- **WHEN** the scope is set on the contents
- **THEN** no line of it is wider than 32 em of its size

### Requirement: Links to cited files

Each card title on a plate SHALL link to its component's paragraph in the index. When the model's repository has a
browse template, declared or implied by its address, each path in a paragraph SHALL link to that template filled
with the pinned revision and the path. Without one, no path SHALL link.

#### Scenario: A browsable repository

- **WHEN** a model declares
  `browse: "https://github.com/o/r/blob/{revision}/{path}"` and a component owns
  `src/a.mjs`
- **THEN** that component's card title links to its paragraph in the index, and the path there links to
  `https://github.com/o/r/blob/<revision>/src/a.mjs`

#### Scenario: A GitHub address without a template

- **WHEN** a model declares `url: "https://github.com/o/r.git"` and no `browse`,
  and a component owns `src/a.mjs`
- **THEN** the path in its paragraph links to
  `https://github.com/o/r/blob/<revision>/src/a.mjs`

### Requirement: Print plates conformance and metadata

The plates SHALL conform to PDF/A-3a and PDF/UA-1, attach the model with
the relationship `source`, and take its title, authors, subject, keywords and
language from the model. Each plate SHALL be one figure with alt text of its
title and question, its shapes and key marks artifacts.

#### Scenario: Metadata and the attached model

- **WHEN** a model with `editors: [{ "name": "Yang HENG" }]` is built
- **THEN** the PDF's author is `Yang HENG`
- **AND** its attachment `model.json` equals the model's bytes

### Requirement: Plates date

The plates SHALL be dated by the revision's commit when the build names
the checkout, otherwise by `SOURCE_DATE_EPOCH` when it is set, and otherwise by
the time it is typeset, and the manifest SHALL record which. Two builds of equal
inputs and date SHALL be byte-identical.

#### Scenario: Two builds

- **WHEN** a model is built twice at one revision with one `SOURCE_DATE_EPOCH`
  and no checkout
- **THEN** both PDFs and every image are byte-identical
- **AND** the manifest records the plates as dated by `SOURCE_DATE_EPOCH`

### Requirement: Cover title lines

A cover title that holds Han, Kana or Hangul text and is wider than its column
SHALL break at the space whose two lines both fit and whose wider line is
narrowest, or else into lines of balanced width, so no line holds one
character alone. A title in other scripts SHALL break at its spaces.

#### Scenario: A title of eight Han characters

- **WHEN** 数据部门工作指南 is wider than the cover's column
- **THEN** it is set as 数据部门 and 工作指南

#### Scenario: A title with a Latin word

- **WHEN** AIGW 客户端投影 is wider than the cover's column
- **THEN** it is set as AIGW and 客户端投影

#### Scenario: An English title

- **WHEN** an English title is wider than the cover's column
- **THEN** it breaks at its spaces as in 0.10.0

### Requirement: Command help

`archpub --help` SHALL print the commands grouped by the role that runs them, the author, the reviewer and the
publisher, then those every role runs, each with one line of what it does; `archpub <command> --help` that
command's usage with the options it cannot run without, what it does and its options, `--json` among them; and
`archpub --version` the package version, each with status 0. A usage error SHALL say what is wrong and, for a
mistyped command or option, name the nearest one.

#### Scenario: One command's usage

- **WHEN** `archpub build --help` runs
- **THEN** standard output holds the usage of `archpub build` and its options
- **AND** the usage line names `--out <directory>`, whose description ends in `(required)`
- **AND** the exit status is 0

#### Scenario: A mistyped command

- **WHEN** `archpub` is given the unknown command 'chek' with a model
- **THEN** the output says `unknown command 'chek'` and names `check`
- **AND** the exit status is 2

### Requirement: Plates palette in the manifest

The manifest SHALL record the palette's name or `custom`, the resolved palette
roles, and where the plates draw strips the spans of its age bands, the pin's
date and the length its largest part is drawn at. It SHALL record no marks.

#### Scenario: A custom palette

- **WHEN** a model gives its own palette
- **THEN** the manifest names the palette `custom` and records its ground, ink,
  dye steps and accent

#### Scenario: Plates without file facts

- **WHEN** a model is built without `--repo`
- **THEN** the manifest's style records the palette, null for its bands, and no length

### Requirement: Colophon page

`archpub accept` SHALL typeset `colophon.pdf` beside the delivery in the
plates' language: a round mark in cinnabar whose rim carries the publisher's
word for accepted and the ISO date of acceptance and whose band carries the
reviewer's name or the seal name, and nothing else; and beside it an acceptance
slip. Accepting SHALL leave every artifact of the manifest unchanged.

#### Scenario: Accepting keeps the plates

- **WHEN** a delivery is accepted
- **THEN** every artifact still matches the manifest and the delivery holds a
  colophon page whose digest the acceptance record names

#### Scenario: A name in another script

- **WHEN** a reviewer named `김민준` accepts the plates of an English work
- **THEN** the mark's rim reads ACCEPTED and the date, and the name is set across
  the band in Hangul

#### Scenario: A name no face can set

- **WHEN** a reviewer's name holds a character no house face draws
- **THEN** acceptance refuses with `acceptance_name_unset`, names the characters
  and suggests `--seal-name`

#### Scenario: The mark states no digest

- **WHEN** one reviewer accepts two deliveries with different manifests on the
  same day
- **THEN** the two marks are the same and the two slips name different manifest
  digests

### Requirement: Name inside the band

The mark SHALL set the name at the largest size between 7% and 13% of its width
at which the name's ink fits inside the band on one line, or else on two lines at
that size before any smaller size is tried, breaking two lines where they are
most nearly even. Acceptance SHALL refuse with `acceptance_name_too_long` a name
that fits neither way at 7%.

#### Scenario: A short name

- **WHEN** `Yang HENG` accepts a delivery
- **THEN** the name is set on one line at 13% of the mark's width

#### Scenario: A name wraps before it shrinks

- **WHEN** `Александр Пушкин`, which fits one line above 7% of the mark's width,
  accepts a delivery
- **THEN** the name is set on the two lines `Александр` and `Пушкин`, and the ink
  of both lies inside the band

#### Scenario: A name too long for the band

- **WHEN** a reviewer's name of 55 letters without a space or hyphen accepts a
  delivery
- **THEN** acceptance refuses with `acceptance_name_too_long`, names the name and
  suggests `--seal-name`

### Requirement: Acceptance slip

The slip SHALL label, in the plates' language, the reviewer, the UTC time of
acceptance, the subject (title and release), the commit when the model pins one,
the manifest SHA-256, the signing key's fingerprint or Unsigned, and the note
when given. It SHALL state that acceptance records who accepted which bytes and
when and does not certify that the architecture is correct, and SHALL name the
published files that hold the record.

#### Scenario: A signed Chinese acceptance

- **WHEN** the plates of a Chinese work are accepted with `--sign`
- **THEN** the slip's labels read 验收人, 验收时间, 对象, 提交, 清单 SHA-256 and
  签名密钥, the key's value is its `SHA256:` fingerprint, and the page names
  `acceptance.json` and `acceptance.sig`

#### Scenario: An unsigned English acceptance

- **WHEN** the plates of an English work whose model pins no revision are accepted
  without `--sign`
- **THEN** the slip has no Commit row, its Signing key reads Unsigned, and the
  page names `acceptance.json` alone

### Requirement: Verification

`archpub verify` SHALL check every artifact against the manifest, the record's
subjects against the manifest and the colophon page, and that `acceptance.sig`
is present exactly when the record names a signer; given `--allowed-signers`, it
SHALL check that `acceptance.sig` verifies the exact bytes of `acceptance.json`
for the reviewer in the namespace `archpub-acceptance`, made by the key the
record names. It SHALL refuse naming the first link that fails.

#### Scenario: A changed colophon page

- **WHEN** the colophon page is edited after acceptance
- **THEN** verification refuses and names `colophon.pdf`

#### Scenario: An unlisted signer

- **WHEN** the record is signed by a key the allowed signers do not list for the
  reviewer
- **THEN** verification refuses with `acceptance_signature_invalid`

#### Scenario: A record edited after signing

- **WHEN** the note in a signed `acceptance.json` is changed
- **THEN** verification with the allowed signers refuses with
  `acceptance_signature_invalid`

#### Scenario: A signature the record does not name

- **WHEN** `acceptance.sig` lies beside a record that names no signer
- **THEN** verification refuses with `acceptance_signature_invalid` without
  allowed signers

#### Scenario: An earlier record

- **WHEN** a delivery holds an acceptance record written by version 0.12
- **THEN** verification and publication refuse with
  `acceptance_version_unsupported`

### Requirement: Part details without word spaces

In the plates whose language is written without spaces between words, a part's
details SHALL wrap as a paragraph, each line filled by the width Typst sets it
in. Each line but a detail's last SHALL be spread to the details' measure,
unless its slack is more than a tenth of an em for each place it opens; any
other line stays flush left. A run Typst measures over half a point wider than
its measure SHALL be refused with `plates_text_wider`.

#### Scenario: A Chinese part with a two-line detail

- **WHEN** the plates of a Chinese work set a part whose detail takes two lines and whose
  first line fills its measure
- **THEN** the first line ends at the measure's right edge and the second line
  is flush left

#### Scenario: A line broken early

- **WHEN** a line of a detail has more slack than a tenth of an em for each
  place it opens, as a line broken before a long Latin word
- **THEN** that line is flush left

#### Scenario: A line of Han and letters

- **WHEN** a line of a detail holds Han and Latin letters
- **THEN** it holds as much as its measure takes at the width Typst sets it in,
  though the CJK face alone would measure it wider than the measure

#### Scenario: A list of Han items

- **WHEN** a detail lists items of Han text and the next item does not fit the
  line
- **THEN** the line ends inside that item, within a character of its measure

#### Scenario: An English part

- **WHEN** the plates of an English work set a part whose detail takes two lines
- **THEN** both lines are flush left, and a list's items are kept whole

### Requirement: Detail orphans

In the plates whose language is written without spaces between words, a
detail's last line SHALL NOT hold one character alone, with or without the
marks beside it: it SHALL take the unit before it from the line above, where
the two fit the measure.

#### Scenario: A detail that runs one character over

- **WHEN** a detail's text runs one Han character past the end of a line
- **THEN** its last line holds that character and the one before it, and the
  line above ends a character short

#### Scenario: A last line of two characters

- **WHEN** a detail's last line holds two Han characters, or a word of letters
- **THEN** its lines stay as they wrapped

### Requirement: A key longer than the body

A plate's key longer than the body is wide SHALL break between two entries onto
a second line, the two lines 16 points apart about 850 points, and no entry
SHALL be broken. A key that needs a third line, or holds an entry wider than
the body, SHALL be refused with `plates_key_too_long`.

#### Scenario: A key of two lines

- **WHEN** a plate's key is longer than the body is wide and two lines hold it
- **THEN** it stands on two lines at 842 and 858 points, each starting at the
  margin with an entry's mark and ending within the body

#### Scenario: A key of three lines

- **WHEN** a plate's key would need a third line
- **THEN** the build refuses with `plates_key_too_long` and names the plate

#### Scenario: An entry wider than the body

- **WHEN** one entry of a plate's key is wider than the body
- **THEN** the build refuses with `plates_key_too_long` and names the plate

### Requirement: Results for a reader at a terminal

Without `--json` a command SHALL print its result as marked lines: one line for each fact, with a mark that tells
passed, needs attention, refused and merely noted apart without colour, under a heading for each group, and the
next command to run when there is one, with the checkout a check read. A refusal SHALL name the command's first
argument as typed and list each problem on a line with its path.

#### Scenario: A check with a plate that misses a gate

- **WHEN** `archpub check` admits a model one of whose plates misses a balance gate
- **THEN** that plate's line carries the mark for needs attention and names the gate, what was measured and its limit

#### Scenario: A check that read a checkout

- **WHEN** `archpub check model.json --repo shop` admits the model
- **THEN** the closing line is `Next: archpub build model.json --repo shop --out <directory>`

#### Scenario: A refused model

- **WHEN** `archpub check` refuses a model with two problems
- **THEN** the title names the command and the model as it was typed
- **AND** the output names the refusal and lists each problem with its path

### Requirement: Reports fit the terminal

No line of a report but its closing line SHALL be wider than the terminal it is written to, or than 80 columns
when it is written to no terminal: a value and a title that are longer SHALL continue on further lines, a value
under its own first column. The closing line SHALL be one line however long, so that the command it names is
copied whole. A path inside the working directory SHALL be printed relative to it, while the `--json` result
keeps the whole path.

#### Scenario: A value longer than the terminal

- **WHEN** a report with a value of 200 characters is written to a terminal 80 columns wide
- **THEN** no line of the report is wider than 80 columns
- **AND** the value's further lines start in the column its first line starts in

#### Scenario: A next command longer than the terminal

- **WHEN** a report whose next command is 150 characters long is written to a terminal 80 columns wide
- **THEN** the closing line holds the whole command on one line

#### Scenario: A delivery built inside the working directory

- **WHEN** `archpub build model.json --out delivery` runs
- **THEN** the report names the directory `delivery` and the next command `archpub accept delivery --reviewer <name>`
- **AND** with `--json` the result's `out` is the directory's whole path

### Requirement: Progress on a terminal

A build or a check whose standard error is a terminal SHALL show on it the step it is at. With `--json`, or when
standard error is no terminal, it SHALL show none, and standard output SHALL hold the same bytes either way.

#### Scenario: A build piped to a file

- **WHEN** `archpub build` runs with standard error redirected to a file
- **THEN** the file holds no progress, and standard output equals that of a run on a terminal

### Requirement: Key samples from the value table

The key's sample of the hub's line, of the citation count and of the boundary SHALL be drawn with the weight,
pattern and type size the value table gives its row, at the plate's own scale. A key SHALL hold an entry for a row
of the table exactly when the plate's figure draws that row.

#### Scenario: The hub's entry

- **WHEN** a plate's figure draws lines into a hub
- **THEN** the key's sample of them is as heavy as those lines, in their colour, and its words name a heavy line
  and the hub in the plates' language

#### Scenario: The boundary's sample

- **WHEN** a plate's figure draws the system boundary
- **THEN** the key's sample of it has the dash and gap of the boundary on the plate

### Requirement: Comparison of two deliveries

`archpub compare <delivery> <delivery>` SHALL report every file that differs in bytes between two deliveries or
stands in one alone: a plate's page images, at every width, under that plate by its number and views, and every
other file a manifest lists, and the manifest itself, as a file of the whole plates. The result SHALL say that the
deliveries are identical exactly when no such file differs. The command SHALL write nothing.

#### Scenario: One model built twice

- **WHEN** one model is built twice by one commit of the publisher on one platform with one date source, and the two
  deliveries are compared
- **THEN** the result says the deliveries are identical and lists no plate and no file
- **AND** the exit status is 0

#### Scenario: One plate's image replaced

- **WHEN** one delivery holds another valid image in place of one plate's page image, with its manifest brought
  into line, and it is compared with the delivery as built
- **THEN** the result lists exactly that plate, with that image
- **AND** it lists the manifest among the files of the whole plates, and no other file

#### Scenario: One value of the table changed

- **WHEN** a model is built by the publisher and by a copy of it whose value table gives the boundary another gap,
  and the two deliveries are compared
- **THEN** the result lists exactly the plates whose figure draws the boundary, each with its image files
- **AND** it lists the plates among the files of the whole plates
- **AND** no plate without a boundary is listed

#### Scenario: A file in one delivery alone

- **WHEN** one delivery holds a plate's image at a width the other was not built at
- **THEN** the result lists that image under its plate and says which delivery holds it

#### Scenario: A comparison with JSON output

- **WHEN** `archpub compare` runs with `--json` on two deliveries that differ in one plate
- **THEN** standard output holds one JSON object with `ok: true`, `identical: false`, that plate's number, views and
  changed files, each with its digest in either delivery, and the changed files of the whole plates

#### Scenario: A comparison's report

- **WHEN** `archpub compare` runs without `--json` on two deliveries that differ in one plate
- **THEN** the report's title names the first delivery as it was typed, a group lists that plate by its number and
  views, and the closing line says how many plates and files of the whole plates differ

### Requirement: What a comparison refuses and leaves out

`archpub compare` SHALL first check each delivery against its own manifest and refuse, with status 1 and the
delivery's name, a directory that is no delivery or whose files differ from its manifest. It SHALL exit with status
0 whenever it compared, whether or not they differ. It SHALL NOT compare an acceptance record, its signature or the
colophon page. Its help and the command line reference SHALL say that two builds are the same bytes only on one
platform with one date source.

#### Scenario: A delivery changed after its build

- **WHEN** one of the two deliveries holds an image edited after its build
- **THEN** the comparison refuses with `delivery_changed`, names that delivery and names the image
- **AND** the exit status is 1

#### Scenario: A directory that is no delivery

- **WHEN** one of the two directories holds no manifest
- **THEN** the comparison refuses with `delivery_manifest_missing` and names the directory

#### Scenario: Deliveries that differ

- **WHEN** the two deliveries differ in a plate's image
- **THEN** the exit status is 0

#### Scenario: An accepted delivery

- **WHEN** a delivery is compared with a copy of it that a reviewer has accepted
- **THEN** the result says the deliveries are identical

### Requirement: The manifest names the model, the data and the reader file

The manifest SHALL name the model's file `data/model.json`, the data's file with the counts of what it holds, and
the reader file with its size in bytes and the number of statements it lists, and SHALL list each of the three
among its artifacts with its size and digest.

#### Scenario: The three files

- **WHEN** a model `route` is built
- **THEN** the manifest names `data/model.json`, `data/route.json` and `data/route.md`, and lists each among its
  artifacts with its size and digest
- **AND** the size it records for the reader file is the size of `data/route.md`

### Requirement: Measures in the manifest

The manifest SHALL record each poster's composition and gate measurements, each view diagram's Archify metrics and
the files the page withholds. The record of each cited file and the details, statuses and files of every component
and relation SHALL stand in the data and SHALL NOT be repeated in the manifest.

#### Scenario: Evidence kept off the drawing

- **WHEN** a component has details and claims files
- **THEN** the data's statements list them under the component's id, and the manifest holds no `evidence`

#### Scenario: A plate's measures

- **WHEN** a model with one view is built
- **THEN** the manifest records that plate's composition and measures as before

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

### Requirement: Check reports the data

The result of `archpub check --json` SHALL carry `data`, the counts a build's manifest records: of components,
relations and groups; of the statements cited, unchecked and uncited; of facts; of paths and cited ranges of
evidence; for each plate, of the components, groups and relations of its face; and for a guide, of its matched
nodes and connections, with the list of unmatched ones. The text report SHALL print them as one group. A check
SHALL write no file for them.

#### Scenario: A model with a checkout and a guide

- **WHEN** such a model is checked with `--json`
- **THEN** the result's `data` holds the counts and the list of the guide's unmatched nodes and connections
- **AND** no file is written

#### Scenario: A model without a checkout

- **WHEN** a model is checked without `--repo`
- **THEN** `data` holds the counts of statements and of facts, no cited statement, and for a guide no matched
  figure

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

### Requirement: The grounds in a key

A plate's key SHALL say of each sort of part on the outside ground what is true of it, exactly when the plate shows
one: of a part outside the repository, the plates' word for outside; of a neighbour that a group's view shows as
context, which lies inside the repository, that it stands outside the group.

#### Scenario: A part outside the repository

- **WHEN** a plate shows an external tool and no context neighbour
- **THEN** its key holds the outside ground once, with the word for outside

#### Scenario: A group's view

- **WHEN** a group's view shows two neighbours as context and no part outside the repository
- **THEN** its key holds the outside ground once, with the words for a neighbour outside the group, and does not
  say that anything lies outside the repository

### Requirement: A part without file facts

When a build has no bound file facts, because it reads no checkout or the model claims no files, the plates SHALL draw
every part without a strip and its note without a count, and its key SHALL hold no entry of a strip. The build SHALL NOT
warn of it: a part is drawn with the facts it has.

#### Scenario: No checkout

- **WHEN** a model is built without `--repo`
- **THEN** every part is a card with its name and its kind, no strip is drawn, and the result carries no warning about
  marks

### Requirement: Figures alone

A build that delivers the plates' images SHALL also write, for each plate, the plate's figure and its key alone
into `figures/`, as `NN-<view>.png` and `NN-<view>.svg`: cut to what the figure draws on with a margin about it, on
no ground, at the scale of the widest image asked for. The key of a figure alone SHALL state the commit's date,
since no foot stands under it.

#### Scenario: A figure on another ground

- **WHEN** a work is built and a plate's figure in `figures/` is laid over a ground of another colour
- **THEN** that ground shows at the figure's corners, between its cards and under each relation's label

### Requirement: A figure's two forms

A figure's PNG SHALL have an alpha channel. Its SVG SHALL be one document of shapes whose text is outlined, with no
embedded image and no reference outside itself.

#### Scenario: One document of shapes

- **WHEN** a plate's SVG in `figures/` is read
- **THEN** it holds no `image` and no `text` element and no data URI

### Requirement: Figures in the delivery's record

The manifest and the data SHALL record a plate's two figure files in its `figures`, beside its images, and the
reader file SHALL name them on the view's line. A delivery whose figure file is changed, missing or unlisted SHALL
be refused as one whose image is.

#### Scenario: A figure file that the manifest does not hold

- **WHEN** a delivery's `figures/01-route.svg` is changed after the build and the delivery is verified
- **THEN** the delivery is refused, and the refusal names that file

### Requirement: One date a page

Every page of the plates SHALL state the commit and its date once: a plate's
page in its title block, the overview in its foot, the cover in its byline. The
key of a page SHALL state none.

#### Scenario: One date a page

- **WHEN** a plate's page is typeset from a pin with a commit date
- **THEN** the date stands in the page's title block and nowhere in its key

#### Scenario: The cover and the overview

- **WHEN** the plates with an overview is typeset from a pin
- **THEN** the cover states the date in its byline alone, and the overview states the commit and its date in its foot alone

### Requirement: Contents

The contents SHALL list the plates, one row a plate (number, title, question, linked, no page number). After the plates it SHALL list each repository section page the record holds as a row (section number, title, question, linked, no page number). Where the model states an overview the first page's left half opens with its entry; below it scope, limits and a reading note naming the repository section.

#### Scenario: The overview's entry

- **WHEN** a model with an overview statement and six views is built
- **THEN** the contents hold six plate rows, the repository rows and the overview's entry, and each links to its page

#### Scenario: A row names no page

- **WHEN** the contents are set
- **THEN** a plate row holds its plate's number, title and question and no other number, and a repository row holds its section number, title and question and no other number

#### Scenario: The overview's entry is no plate

- **WHEN** the contents of a model with an overview statement are set
- **THEN** the entry's head is the overview's name in the capitals that head the scope, and it prints no number

#### Scenario: The repository rows follow the plates

- **WHEN** a model whose parts own files is built with a checkout, and a model that states key nodes and changes
- **THEN** the repository rows follow the last plate's row, in the order the repository pages stand, and each links to its page

### Requirement: Contents pages

A page of contents SHALL have two halves. The first page SHALL set its rows in the right half, and a further page
in both, the left first. A half SHALL take at most ten rows. Every page of contents SHALL have the plates' foot,
and where the contents take more than one page each SHALL say how many plates the plates have and how many
repository questions the section has.

#### Scenario: Eleven plates

- **WHEN** a model with eleven views is built
- **THEN** its contents take two pages: ten rows in the first page's right half and the eleventh in the second
  page's left half
- **AND** both pages say that the plates have 11 plates

#### Scenario: The repository rows carry on a further page

- **WHEN** the plate rows fill a half and the four repository rows do not fit beside them
- **THEN** the repository rows continue on a further contents page, each still linking to its page

#### Scenario: Twenty-eight plates

- **WHEN** a model with twenty-eight views is built
- **THEN** its contents take two pages of ten, ten and eight rows for the plates, and the repository rows follow
- **AND** both pages say that the plates have 28 plates

### Requirement: Contents pitch

A row of the contents SHALL be a tenth of the body high in every plates, whatever the number of its plates. The
rows SHALL stand in order from the top of each half, and no row SHALL be opened up to fill a half or a page: a
half of fewer than ten rows, and a page the rows end on, leave the rest of their height empty. A rule SHALL close
the rows of each half, under its last.

#### Scenario: Six plates

- **WHEN** a model with six views is built
- **THEN** its six rows stand on the first six of the ten lines of the right half, with a rule under the sixth

#### Scenario: A page of one row

- **WHEN** a model with eleven views is built
- **THEN** the eleventh row stands at the top of the second page, as high as any other, over a rule
- **AND** nothing else of the contents stands on that page but its title, the number of plates and its foot

### Requirement: A left half too tall

A first page of contents whose overview's entry, scope, limits and reading note are taller than the page's body
SHALL be refused with `plates_front_too_long`, with both heights.

#### Scenario: Limits that outgrow the page

- **WHEN** a model's limits are longer than the left half can hold beside its other blocks
- **THEN** the build refuses with `plates_front_too_long` and writes nothing

### Requirement: Index

The plates SHALL end with an index: every component once, in the order of the names, as a short paragraph. Its
first line SHALL hold the name, the kind and the numbers of the plates that draw it, each a link to its plate and
set as a plate's number is set in the contents, in lines of equal length where more stand than beside the name.
Under it SHALL stand the details the model states, the relations each way with the other part's name a link to its
paragraph, and the paths the component claims.

#### Scenario: A part and its plates

- **WHEN** a component is drawn on plates 02 and 05 of the plates
- **THEN** the index holds its name once, followed by 02 and 05, each a link to that plate

#### Scenario: A part on many plates

- **WHEN** a component is drawn on seventeen plates and six numbers stand beside its name
- **THEN** its numbers stand in three lines of six, six and five

#### Scenario: A part's paragraph

- **WHEN** a component of a kind states two details, calls another component and claims a folder and a file
- **THEN** its paragraph holds the kind, both details, the call with the other's name a link to the other's
  paragraph, and both paths

### Requirement: Index order

The index SHALL compare two names word by word: a word in Latin letters or digits before any other, two words of
one script as the model's language sorts them, and a name that begins another before it.

#### Scenario: Latin words first

- **WHEN** an index holds a name of two Latin words and a name of the same first word followed by a Chinese word
- **THEN** the name of two Latin words stands first

### Requirement: Index pages

The index SHALL set its paragraphs in two columns, one in each half of the page, each whole in one column. A
longer index SHALL take a further page with its title and foot. A paragraph taller than a page's body SHALL be
refused with `plates_index_too_long`; a component's paths past the house's `indexPaths` SHALL be counted, not
listed.

#### Scenario: An index of two pages

- **WHEN** the plates' index holds forty-two parts with nothing but their names and plates
- **THEN** forty stand on its first page and two at the top of the left column of a second page, which has its
  title and foot
- **AND** the page count includes both

### Requirement: Index pitch

A part with nothing but its name and plates SHALL take one line, a twentieth of the body high in every plates;
the further lines of a paragraph SHALL stand at the text's pitch. The paragraphs SHALL stand in order from the top
of the left column, and none SHALL be opened up to fill a column or a page. A rule SHALL close each column, under
its last paragraph.

#### Scenario: Twenty-six parts

- **WHEN** the plates' index holds twenty-six parts with nothing but their names and plates
- **THEN** twenty stand in the left column and six at the top of the right, all at one pitch, with a rule under
  the last of each column

### Requirement: What the plates rest on

Under the last page of the index, on the line where a plate has its key, the plates SHALL state the repository by
the one address the model states, without its scheme and as a link, the number of files read, and the names of
the page and of the data. It SHALL state no acceptance and no digest there.

#### Scenario: Four facts

- **WHEN** the plates are built from a checkout of a model that states a repository's address
- **THEN** the last page states the address, the number of files read, the page and the data on one line

### Requirement: A line back to the overview

Where an element of the overview names one of a plate's views, the plate's head
SHALL carry a line back on the question's line, after the question: the words of
the first such element in the statement's order, or the plates' word for the
overview where those words are the plate's title, linked to the overview's page.

#### Scenario: A block that names a view

- **WHEN** a block titled Terms is the first element that names a plate's view
- **THEN** the plate's head reads "↖ Terms" after its question, linked to the overview's page

#### Scenario: An element bearing the plate's title

- **WHEN** the first element that names a plate's view bears the plate's title
- **THEN** the line back reads "↖" and the plates' word for the overview

#### Scenario: A view the overview does not name

- **WHEN** no element of the overview names a plate's views
- **THEN** the plate's head has no line back

### Requirement: A line back that gives way

A line back whose words would pass the margin SHALL give way to the plates'
word for the overview, and where that would pass the margin too, the plate's
head SHALL carry no line back. A plate SHALL NOT be refused for its line back.

#### Scenario: An element's words too long for the room

- **WHEN** the question leaves too little room for the words of the element that names the plate's view
- **THEN** the line back reads "↖" and the plates' word for the overview

#### Scenario: A question too long for any line back

- **WHEN** the question leaves too little room even for the plates' word for the overview
- **THEN** the plate is built, and its head has no line back

### Requirement: The help as data

With `--json`, a help SHALL print `commands` beside `usage`: the program as data, each command with its name,
usage, group, description, arguments, options and the commands it holds. The operations reference's list of
commands SHALL be written from it by a command.

#### Scenario: An agent reads the commands

- **WHEN** `archpub --help --json` runs
- **THEN** its `commands` lists every command the help lists, with the options its own help lists
- **AND** the exit status is 0

#### Scenario: The reference differs from the program

- **WHEN** the operations reference's list of commands differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: A delivery's files in one table

Each file at the top of a delivery SHALL stand once in one table with its name or pattern, when it is written and
what it holds. The source SHALL take every name of a delivery's files from it, and the operations reference's table
of them SHALL be written from it by a command.

#### Scenario: A name the source forms

- **WHEN** the source forms the name of a delivery's file
- **THEN** the name is the table's row for that file, with the model's id or the plate filled in

#### Scenario: The reference differs from the table

- **WHEN** the operations reference's table of a delivery's files differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: What the publisher needs, stated once

The package SHALL state the Typst release and the Node.js floor it needs in its `engines`, and the publisher SHALL
read the Typst release from there. The operations reference's table of what the publisher needs SHALL be written by
a command from those and from the bundled supplies' manifests, and the other documents SHALL point to it.

#### Scenario: Another Typst release

- **WHEN** a build runs with a Typst release other than `engines.typst`
- **THEN** it refuses with the code of the medium's Typst version

#### Scenario: The reference differs from the owners

- **WHEN** the table of what the publisher needs differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: Generation writes no committed file

The repository's generation SHALL write only files the repository does not commit, so that every check of generated
inputs, a pipeline's and the proof's included, reads the committed reference tables and supply files as committed.

#### Scenario: A written file that differs from its source

- **WHEN** a commit holds a reference table or a LikeC4 supply manifest that differs from what its command writes
  from the committed source, and a pipeline generates and then checks
- **THEN** the generation or the check of generated inputs fails and names the file

### Requirement: A command's outcomes stated once

Each outcome of a command, its exit status, whether it succeeded and the keys of the JSON object it prints, SHALL be
stated once, in a table the program reads for its exit statuses, its help and its results. The command line and
refusals references' statements of the outcomes SHALL be written from that table by a command.

#### Scenario: A status moved in the table

- **WHEN** the table gives a refused input another exit status
- **THEN** a refused command ends with that status and the help's line names it

#### Scenario: A reference that differs from the table

- **WHEN** the command line reference's table of outcomes differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: The release's and the runtime's sets stated once

The release's platforms SHALL be read from the repository's lock, the archive's members from a table that the assembly
and the declaration read, the runtime dependencies from the package's manifest, and the variables a child process
receives from a table that the program reads. The operations reference SHALL state each of these sets, and the README
and the how-to the platforms, in a block a command writes from its source.

#### Scenario: A member moved in the table

- **WHEN** the table of the archive's members gives the launcher another place
- **THEN** an archive built from it holds the launcher there and its declaration names that directory

#### Scenario: A reference that differs from its source

- **WHEN** the operations reference's platforms differ from what the command writes from the lock
- **THEN** the check of generated inputs fails and names the document

### Requirement: A plate's title block

A plate's page SHALL set, under the foot's rule on the foot's baseline, a title block of the work's title and release,
the plate's number among how many and its title, the commit's date, the commit, the editors, the language and the
license, each a label in the plates' language and its value, a field the work does not state left out; the work's
title SHALL link to the contents. A title block wider than the body SHALL be refused with
`plates_title_block_too_long`.

#### Scenario: A plate's fields

- **WHEN** the second of six plates of an English work at release v0.13.0 is typeset
- **THEN** its title block reads the work's title with v0.13.0, the plate as 02 of 06 with its title, and the
  commit's date, the commit, the editors, the language and the license, each after its label, the commit and the
  editors labelled as the colophon and the title page label them

#### Scenario: A Chinese work's plates

- **WHEN** a plate of a Chinese work is typeset
- **THEN** its title block's labels are the plates' Chinese words

### Requirement: A plate's locator

A plate's title block SHALL end with a locator: every part that a plate draws once, as a small square under the
number of the first plate that draws it, the plate's own number set apart and the squares of the parts it draws
inked.

#### Scenario: Parts met before

- **WHEN** the second plate draws two parts the first plate draws and one it draws first
- **THEN** its locator inks two squares under the first plate's number and one under its own

### Requirement: Notes as the engine set them

The plates SHALL set a plate's notes on the lines and baselines the engine broke them into, each note's number in a
disc of the size of its card's, and beside the figure the view's summary at their head, justified where that takes no
more lines than the engine's. A line of a note wider than its column SHALL be refused with `plates_text_wider`.

#### Scenario: A note's number

- **WHEN** a plate sets the note of the part whose card carries the disc 3
- **THEN** the note's first line stands beside a disc of the same size with the number 3

### Requirement: Every position on a page follows from its size

The house tokens SHALL state the page's width and height once, and the body's bottom, the key's baseline, the rule
over the foot and the foot's baseline by their distances above the page's bottom edge; those lines SHALL follow from
them, so that the frame of a page of another size needs only its size stated. The title page's summary band SHALL
end at the right margin, and its byline's rule SHALL stand at its distance above the bottom edge.

#### Scenario: A page of another size

- **WHEN** the house's page is stated 1200 points wide and 1600 points tall and no other token changes
- **THEN** the body spans the 1104 points between the margins, from 112 points down to 1526 points
- **AND** the key's baseline stands at 1550 points, the rule over the foot at 1566 points and the foot's baseline at
  1586 points
- **AND** the title page's summary band ends at 1152 points and its byline's rule stands at 1460 points

#### Scenario: The house's own page

- **WHEN** the house's page is 1600 by 900 points
- **THEN** the body runs from 112 to 826 points, the key's baseline stands at 850 points, the rule over the foot at
  866 points and the foot's baseline at 886 points
- **AND** the title page's summary band ends at 1552 points and its byline's rule stands at 760 points

### Requirement: A delivery's plates are read by their shape

A manifest SHALL be read for its plates by the shape it records, not by its version: an array at `plates` with the
release and date on `edition`, or an object at `plates` with `pages`, `release` and `date`. One accessor SHALL read
both shapes, so no reader of a delivery names a shape itself.

#### Scenario: A delivery written before version 10

- **WHEN** `archpub verify`, `archpub accept`, `archpub compare` or `archpub publish` is given a delivery whose
  manifest records its plates as a top-level array, with its release and date in `edition`
- **THEN** it reads that delivery's plates, release and date from that shape rather than finding them absent

### Requirement: A line's type in the key

Beside the rows it holds for the hub, the boundary, the ground of a part outside the repository and the statuses, a
plate's key SHALL hold a row for an implied relation, a joint and a crossing, each only where its figure draws it and
with a sample drawn as the figure draws it.

#### Scenario: A line's type in the key

- **WHEN** a plate draws an implied relation and two lines that cross, and no line that joins another
- **THEN** its key holds the implied relation and the crossing, and no joint

### Requirement: A drawing sheet's page

A plate of the `drawing` page style SHALL be set as a drawing sheet on a zone frame: its figure from the frame's inner
border to the column the drawing block starts on, with a band under it; right of the figure and above the block, the
cells of the view's question, its general notes, which hold its summary, and its key; and in the band a schedule of
its parts, a schedule of its relations and the drawing block, which takes the foot's place.

#### Scenario: A sheet's band

- **WHEN** a work whose style file names `drawing` is built
- **THEN** each plate's page sets the zone frame, the two schedules and the drawing block, and no foot line

### Requirement: A drawing sheet's wires

A drawing sheet SHALL draw every wire at one weight, the plates' emphasis withheld, and SHALL mark each relation on the
figure by its numbered ring, which the relations' schedule names. A relation that other relations of the view already
lead to SHALL be drawn in short dashes and numbered in parentheses.

#### Scenario: A sheet with a hub

- **WHEN** a drawing sheet draws a view with a hub
- **THEN** the relations into the hub are drawn at the weight of every other relation

#### Scenario: A relation others already lead to

- **WHEN** a drawing sheet draws relations from `a` to `b`, from `b` to `c` and from `a` to `c`
- **THEN** the third is drawn in short dashes, its mark stands in parentheses on the figure and in the schedule, and the
  key names the dashes

### Requirement: A drawing sheet's cells hold their text

A drawing block's title, field or value wider than its room SHALL be refused with `plates_text_wider`; a question or
general notes that run past their cell, with `overview_sheet_refused`. A refused sheet SHALL leave no delivery.

#### Scenario: A schedule too long

- **WHEN** a drawing sheet's view draws more parts than its schedule's two groups of eight rows hold
- **THEN** the build is refused with `plates_schedule_over` and writes no delivery

#### Scenario: A question too long for its cell

- **WHEN** a drawing sheet's question runs past its cell
- **THEN** the build is refused with `overview_sheet_refused`

### Requirement: Faces a page style names

A page style MAY name the faces its text is set in. Each face SHALL be one the house's supply or the fonts' supply
holds, and the publisher SHALL refuse a face that neither holds with `typeface_missing`, naming the face.

#### Scenario: A face neither supply holds

- **WHEN** a page style names a face that neither supply holds
- **THEN** the build is refused with `typeface_missing` and names the face

### Requirement: The reading page

The plates SHALL set one reading page after the contents and before the overview, headed by its title and a lead
and bookmarked, and it SHALL be no row of the contents. It SHALL teach the plates' marks once on one part of the
model, the specimen, drawn as a plate draws a part: each region the specimen has SHALL be named beside it, and
the kinds of the parts the plates show SHALL each stand once with its icon where
the cards carry one, its label and the count of the
model's parts of that kind.

#### Scenario: The page stands between the contents and the overview

- **WHEN** a model with an overview statement is built with the plates
- **THEN** the reading page follows the contents and precedes the overview, and the contents lists no row for it

#### Scenario: The specimen's regions are named

- **WHEN** a model whose parts own files is built with the plates
- **THEN** the specimen is a part with a strip, and each of its regions stands with its label beside it

### Requirement: The rows of the reading page

The reading page SHALL set its rows in groups — a part, its strip, and lines and grounds — each mark's row a
sample drawn as the plates draw that mark and each region's row its name, beside one sentence. A row SHALL stand
only for a mark the edition draws, a group only where it has a row, and
its sample SHALL be the edition's legend entry for that mark; the relation's line stands always, drawn as the
table of lines draws one. The page's words SHALL be set in the model's language.

#### Scenario: A mark the edition does not draw has no row

- **WHEN** a model is built whose plates draw no boundary or no status
- **THEN** the reading page has no row for that mark

#### Scenario: An edition without strips

- **WHEN** a model is built without a checkout
- **THEN** the reading page has no group of the strip, and its other groups share the page's width

#### Scenario: The page does not fit

- **WHEN** the reading page's words cannot be set at two lines a sentence in the space the page keeps, or its
  kinds and rows leave no room for the specimen
- **THEN** the build refuses with `plates_reading_page_too_long`

### Requirement: The rows of a matrix edition

The reading page SHALL teach a matrix edition's count, its hub and its statuses as the cells its legend holds for
them: the count's cell holds a count, a status's cell names its status, and the hub's cell holds neither.

#### Scenario: A matrix edition teaches its cells

- **WHEN** a model is built whose plates draw as a matrix, with a count, a hub and a status
- **THEN** the count, the hub and the status stand as the matrix's cell samples, and the boundary as its bracket

### Requirement: The repository's structure page

The plates SHALL set the repository's structure as 「仓库 1/4」, the first page of the repository section after the plates and before the opened part page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents. It SHALL draw the two registers the rows and columns requirements state, continuing on further pages with 「仓库 1/4 续」 and their range of rows. No matrix form is drawn: the two registers hold every grid.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the opened part page, and the
  contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

#### Scenario: A continuation names its range

- **WHEN** the parts register takes more than one page
- **THEN** each further page carries «仓库 1/4 续», the range of parts it covers and the repeated headers

#### Scenario: A sparse grid uses no matrix

- **WHEN** the density of the part × directory grid is below 0.20
- **THEN** the page uses the two registers and draws no matrix

#### Scenario: A matrix never spans pages

- **WHEN** the whole grid fits one page and its density is at least 0.20
- **THEN** the page draws the two registers on that page and draws no matrix

#### Scenario: Many parts take further pages

- **WHEN** the parts register holds more rows than one page holds at its least pitch
- **THEN** the parts continue on further pages under the same head, each carrying its range and repeated headers,
  before the index

#### Scenario: A band with no cell takes no page

- **WHEN** the registers set their pages
- **THEN** a further page is set only for rows the earlier halves leave, and every page carries at least one row or one shared directory

#### Scenario: Many directories take further pages

- **WHEN** the shared-directories register holds more rows than one page holds at its least pitch
- **THEN** the register's rows continue on further pages under the same head, before the index

### Requirement: The rows of the repository's structure page

The page SHALL draw a shared-directories register and a parts register. The first lists each directory holding files of two or more parts, by part count then path, with its bytes, count and each part's bytes. The second draws one row per part owning files, grouped under its primary directory's parent, one group head a group, by name inside a group; a row names each directory by its shortest unique suffix with its bytes; where the directories share a prefix, the register's head prints it once.

#### Scenario: A directory shared by two parts

- **WHEN** two parts place files directly in one directory
- **THEN** the directory's row in the shared-directories register states the two parts and each part's bytes there

#### Scenario: A part in several directories

- **WHEN** a part places files directly in three directories
- **THEN** its row states a bar segment for each directory, its total bytes and file count, and a line naming each
  directory's shortest unique suffix with its bytes

#### Scenario: A private directory

- **WHEN** a directory holds files of one part alone
- **THEN** it has no row in the shared-directories register and stands in its part's row

#### Scenario: A band keeps its ancestors

- **WHEN** the parts register continues onto a further page
- **THEN** the continued page repeats the register's heading over the rows it lists, and no row is split across pages

#### Scenario: The repository's root

- **WHEN** a part places files directly in the repository's root
- **THEN** its row names `/` with its bytes

#### Scenario: An ancestor that forks

- **WHEN** two parts' primary directories share a parent
- **THEN** one group head naming that parent stands above their rows

#### Scenario: One branch through unshown ancestors

- **WHEN** the parts' directories share a prefix
- **THEN** the register's head prints the common prefix once and each row's line names its directories by their shortest unique suffixes

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when the body leaves no room for
one row, an unbreakable piece of a row or a part's name is wider than its column, or the legend passes the body. A
shared directory's count line and a part's directory line SHALL wrap within their column at the house's small size;
rows grow by their lines and paginate by measured height.

#### Scenario: Too many rows

- **WHEN** the body leaves no room for one row at its least height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A name or a path too long

- **WHEN** a part's name takes more than two lines, or an unbreakable piece of a name, path or number is wider than
  its column
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: No orphan continuation

- **WHEN** a row does not fit the room left in a half
- **THEN** it moves whole to the next half, and a row taller than an empty half is refused with
  `plates_structure_page_too_long`

#### Scenario: A shared directory row that wraps

- **WHEN** a shared directory's count and parts line passes its column
- **THEN** the line wraps within the body width at the house's small size and 14-point pitch, the row grows by the
  lines it wraps, and the register continues on a further page when its measured rows leave no room

#### Scenario: Too many directories

- **WHEN** the body leaves no room for one row at its least height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: Too many parts

- **WHEN** the rows' left column leaves less than the least width for one row's bar
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A part's name too long

- **WHEN** a part's name takes more than two lines in the room its row leaves, or an unbreakable piece of it is
  wider than that room
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The legend of the repository's structure page

The page SHALL set a legend under its registers, in the model's language, naming each mark the page draws: a bar
segment and its number in KB (1000 bytes), the darkest segment as the primary directory, the parts' shared
directory count only when a directory is shared, and the matrix's cell only when the matrix form is drawn.

#### Scenario: A legend for the marks drawn

- **WHEN** a directory is shared by two parts and the registers are drawn
- **THEN** the legend names the segment, its KB, the darkest segment and the shared-directory count, and names no
  matrix cell

#### Scenario: No shared directory

- **WHEN** no directory holds files of two parts
- **THEN** the legend names no shared-directory count

### Requirement: The files of the opened part

The page SHALL draw one row for each file the part owns at the pin, in the order of the facts' paths: the path as
the model states it, a bar of the file's bytes on one scale for the page whose length is proportional to the bytes,
the bytes in KB of 1000 bytes (one decimal below 10 KB and whole from 10 KB), and the file's age band in the
edition's own band words.

#### Scenario: Each file of the part stands on its row

- **WHEN** the opened part owns files
- **THEN** each stands on a row with its path, a bar on the page's one scale, its number in KB and its age band
- **AND** the largest file's bar is 160 points long

#### Scenario: A small file keeps its decimal

- **WHEN** a file of the part holds 500 bytes
- **THEN** its number reads 0.5 and its bar is half as long as a file of 1,000 bytes

### Requirement: The relations of the opened part

The page SHALL draw one column for each relation touching the opened part that cites at least one of its files, in model order, headed by the other part's name, its label and an arrow (→ leaves, ← arrives), with a dot in each cited file's row, at least 7 points across. A relation citing none of the part's files, or joining two other parts, has no column.

#### Scenario: A relation citing the file

- **WHEN** a relation of the part cites one of its files
- **THEN** a dot stands in that file's row in the relation's column, at least 7 points across

#### Scenario: A relation citing no file of the part

- **WHEN** a relation of the part cites none of its files
- **THEN** the page draws no column for it

#### Scenario: A relation between two other parts

- **WHEN** a relation starts and ends at other parts though it cites a file of the opened part
- **THEN** the page draws no column for it

### Requirement: The opened part page fits

The opened part page SHALL be refused with `plates_opened_part_too_long` when no candidate's page fits the body. A
candidate's page fits when its head, details, rows, columns, names, relation lines, paths, numbers, band words and
legend stay within the body and their columns, as the scenarios state.

#### Scenario: What fits

- **WHEN** a candidate's title and counts line pass the body, its details fit (a detail's label within half a point
  of its term column), its files fit at their least pitch, its columns keep at least the least width, its relation
  names take at most two lines, no unbreakable piece of a name, path or detail passes its column, and its legend's
  sentences start past their widest sample and pass the body's width
- **THEN** that candidate's page fits

#### Scenario: Too many files

- **WHEN** every candidate part owns more files than the body holds at the least pitch
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: Too many relations

- **WHEN** every candidate part's relations leave less than the least width for a column
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: A name or a path too long

- **WHEN** for every candidate, the part's name passes the title's line, or a relation's other part name takes
  more than two lines, or an unbreakable piece of a name, a path or a detail is wider than its column
- **THEN** the build refuses with `plates_opened_part_too_long`

### Requirement: The legend of the opened part page

The page SHALL set a legend under its rows, in the model's language, naming each mark the page draws: the bar and
its number in KB (1000 bytes), the age band, → only when some relation leaves the part, ← only when some relation
arrives at it, and the dot only when some relation cites a file of the part.

#### Scenario: A legend for the marks drawn

- **WHEN** a relation of the part cites one of its files and another arrives at it
- **THEN** the legend names the bar, the age band, →, ← and the dot

#### Scenario: No relation cites a file of the part

- **WHEN** no relation of the part cites one of its files
- **THEN** the legend names no dot and the page draws none

### Requirement: The history in time page

The plates SHALL set the history page as 「仓库 3/4」, after the opened part page and before the change page, headed by title, question and answer, bookmarked and listed in the contents. It SHALL draw one shared linear date axis with a lane per release family above a precise release list; continuations carry 「仓库 3/4 续」, the axis, its declared scale and the range.

#### Scenario: The page stands after the opened part page and before the index

- **WHEN** a model is built with a checkout that holds a release tag reachable from the pin
- **THEN** the history page follows the opened part page and precedes the change page, and the contents lists a row
  for it

#### Scenario: No checkout or no release, no page

- **WHEN** a model is built without a checkout, or no tag is reachable from the pin
- **THEN** the plates have no history page

#### Scenario: A long history takes more pages

- **WHEN** the releases reachable from the pin fill more than one page
- **THEN** the rows continue on a further page that repeats the head, the axis, its scale and the range

### Requirement: The history page's rows fit

The history page SHALL be refused with `plates_history_page_too_long` when its title, question, answer or lead
passes the body, the axis's scale name, ticks or family labels do not fit their band, or a row's release name,
date, commits words or files words do not fit the list's columns. A lane SHALL stand at least 15 points high.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a release name, its date or its counts leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a release name, its date or its words leave no room in the list's columns
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: More lanes than the band holds

- **WHEN** the lanes exceed the twelve the 180-point band holds at 15 points a lane
- **THEN** the build refuses with `plates_history_page_too_long` and no lane stands below 15 points

### Requirement: The change between two pins page

The plates SHALL set the change page as 「仓库 4/4」, after the history page and before the index, headed by title, question and answer, bookmarked and listed in the contents. Parts with a change stand first, ordered by changed files, byte difference and model order; unchanged parts stand after as one summary naming them. The page closes the account: whole-tree changed files equal owned plus unowned grouped by top-level directory.

#### Scenario: The page stands after the history page and before the index

- **WHEN** a model is built with a checkout that holds an earlier release reachable from the pin
- **THEN** the change page follows the history in time page and precedes the index, and the contents lists a row
  for it

#### Scenario: No checkout or no earlier release, no page

- **WHEN** a model is built without a checkout, or no release other than the pin's own is reachable from the pin
- **THEN** the plates have no change page

#### Scenario: Changed parts stand first

- **WHEN** thirty-eight parts own files and four of them changed
- **THEN** the four changed parts stand first, ordered by changed files, byte difference and model order, and the
  unchanged parts stand after them as one summary naming them

#### Scenario: The account closes

- **WHEN** the whole tree changed fifty-three files, five of them owned by parts
- **THEN** the page states 53 = 5 + 48 and names the unowned files' top-level directories

#### Scenario: A long change takes more pages

- **WHEN** the changed parts fill more than one page
- **THEN** the rows continue on a further page under the same head, each page carrying the foot

### Requirement: The change page's rows fit

The change page SHALL be refused with `plates_change_page_too_long` when its title, question, answer or lead passes the
body, a row does not fit its columns, or an unbreakable word of its summary sentence or account is wider than its half.
The summary sentence and account SHALL wrap within their half at the house's small size, counted by measured height.

#### Scenario: A title or lead wider than the body

- **WHEN** the page's title, question or its answer in the model's language passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its columns

- **WHEN** a part name, its bytes words, its difference or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A row wider than its half

- **WHEN** a part name, its bytes words or its counts words leave no room in the row's columns
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: A summary sentence that wraps

- **WHEN** the summary sentence or the account passes its half's width and every word fits the half
- **THEN** it wraps within its half at the house's small size and 14-point pitch, and the page's pagination counts its
  measured height

#### Scenario: A summary word wider than its half

- **WHEN** a single word of the summary sentence or the account is wider than its half
- **THEN** the build refuses with `plates_change_page_too_long`

### Requirement: A Swiss page

A plate in the page style `swiss` SHALL be set as a grid poster in four regions: a head with the plate's number, a large
bold grotesque title, its question and the view's three counts; a side column as tall as the figure with the view's
numbered statements and the key; the figure; and a foot under a rule that names the work and the publisher. The accent
SHALL be the seal's cinnabar.

#### Scenario: The head of a Swiss plate

- **WHEN** a work whose style file names `"house": "swiss"` is built
- **THEN** each plate draws a heavy rule across the body under twelve column ticks, the plate's number in the accent,
  a large bold title, its question, and the counts of parts, relations and paths at the right with their labels

#### Scenario: The statements and the key of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** the view's statements stand numbered from the top of the side column with the numbers in the accent, and the
  key ends at the figure's foot

#### Scenario: The foot of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** a heavy rule stands over a line that names the work, release, revision and date at the left and the
  publisher's version and licence at the right

### Requirement: A Swiss figure

In the page style `swiss` a part SHALL be drawn as a flat rectangle without radius, filled by its kind's category.
A relation's wire SHALL be drawn in the ink at the house's relation weight; a relation the view emphasises SHALL be
drawn in the accent at the heavier weight. The style SHALL set no bar, icon or strip on its parts.

#### Scenario: Parts and wires in the Swiss style

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** each part's field is filled by its kind's category and its name prints in the ink that contrasts with the
  fill, with its kind's label under it

#### Scenario: An emphasised relation in the Swiss style

- **WHEN** a plate in the `swiss` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the ink at the relation
  weight

### Requirement: A figure's structure on a grid

The row and the column of every card SHALL follow from the view's parts and relations, the page's region and the type
step, in every page style, and SHALL NOT follow from any name or label. A declared tier SHALL keep its row, cut only
where it holds more parts than the region has columns.

#### Scenario: One view in two languages

- **WHEN** two models of one graph, their names and labels in two languages, are built at one type step, and their words
  fit the first arrangement
- **THEN** each part stands on the same row and the same column in both

### Requirement: A work on one grid

A work's figures SHALL share one type step and one card width. The first and the last column SHALL stand on the region's
sides, and two or more rows SHALL be spread over its height without stretching a card; a part alone SHALL stand in the
middle, as SHALL a figure of one column. A view the grid does not hold with its words at the least type step SHALL be
planned by its model's groups, or refused with `plate_unfittable` where it has none.

#### Scenario: One work, one size

- **WHEN** a work of several views is built in any page style
- **THEN** every plate is set at one type step in cards of one width, and every figure of two or more columns reaches both
  sides of its region

#### Scenario: A name wider than the card

- **WHEN** a part's name is wider than the work's card at the type step
- **THEN** its row of names is set at the largest size that holds it, and the build warns with `plate_name_reduced`; a
  name wider than the card at the least size is refused with `plate_unfittable`, which names the part

#### Scenario: A view too dense for the grid

- **WHEN** a view's parts and relations do not fit the grid at the least type step
- **THEN** the build refuses it with `plate_unfittable` and says how many parts and relations it has

#### Scenario: Five tiers of one part each

- **WHEN** a view declares five tiers of one part each
- **THEN** its five cards stand in one column, spread from the region's top to its foot

### Requirement: A key cut from its figure

On a page that sets its key in a column of its own, the key SHALL hold one sample for each way the figure draws a card
and for each line it draws but a plain relation's, and none it does not draw. A sample SHALL be drawn by the functions
that draw the figure, at the figure's scale. Parts drawn alike SHALL share one sample, which names their kinds with their
counts.

#### Scenario: Kinds drawn alike

- **WHEN** a plate draws parts of three kinds in one and the same way
- **THEN** its key holds one sample for them and names the three kinds, each with its count

#### Scenario: A planned part among built ones

- **WHEN** a plate draws a planned part and no planned relation
- **THEN** the key samples the planned card and says it is planned, and samples no planned line

#### Scenario: The lines into the hub

- **WHEN** a view has a hub and its work is built without a checkout
- **THEN** the relations into the hub are drawn heavier in the accent, and the key samples that line and names the hub

### Requirement: A notebook page

A plate in the page style `notebook` SHALL be set on dot-grid paper in four regions: a head with the title on a
highlighter stroke, a figure, a side column as tall as the figure with the summary's first sentence on a taped note
and the key, and a foot with one line of facts. A plate that does not fit SHALL be refused with
`overview_notebook_refused`.

#### Scenario: The head of a notebook plate

- **WHEN** a work whose style file names `"house": "notebook"` is built
- **THEN** each plate draws the dot grid behind its content at the style's pitch, a highlighter stroke behind the
  title, the title and its question at the left, and the plate's place in the accent over the side column

#### Scenario: The side column of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn with a summary
- **THEN** the note starts at the figure's top and the key ends at the figure's foot

#### Scenario: The foot of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn
- **THEN** a line of facts at the foot names the work, release, revision, date and the publisher's version

#### Scenario: A plate too long for its places

- **WHEN** a notebook plate's title or question is wider than its figure, or its note and its key do not both fit the
  side column
- **THEN** the build refuses the plate with `overview_notebook_refused`

### Requirement: A notebook figure

In the page style `notebook` a part SHALL be a paper field in a hand-drawn ink outline, wobbled by a deterministic
function of a fixed seed. The accent's category SHALL be hatched in the style's orange; the outside category SHALL
take a heavier outline; the database an inner second outline. Wires SHALL be hand-drawn strokes with hand-drawn
arrowheads, the accent's blue and heavier for emphasised relations; names and labels SHALL be set in the hand face.

#### Scenario: Parts and wires in the notebook style

- **WHEN** a plate in the `notebook` style is drawn
- **THEN** each part is a paper field in a wobbled hand-drawn outline, its name and kind label set in the hand face,
  and each wire a wobbled ink stroke ending in a hand-drawn arrowhead

#### Scenario: A field hatched and a store outlined twice

- **WHEN** a plate in the `notebook` style draws a part of the accent's category and a part of the database
- **THEN** the first is filled with the orange hatch and the second has an inner second outline

#### Scenario: An emphasised relation in the notebook style

- **WHEN** a plate in the `notebook` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the ink at the relation
  weight

#### Scenario: The same figure on every build

- **WHEN** the same model is built twice in the `notebook` style
- **THEN** the two figures' hand-drawn strokes are identical

### Requirement: A terminal page

A plate in the page style `terminal` SHALL be set as a dark console on four regions: a double-ruled frame; a head over
the body's width ending at the style's top margin, holding the work's facts, the plate's place, the title and its
question; a figure on a dotted ground within a dashed edge; and a side column as tall as the figure with the view's
summary at its head. Text that does not fit its places SHALL be refused with `overview_terminal_refused`.

#### Scenario: The head and the ground of a terminal plate

- **WHEN** a work whose style file names `"house": "terminal"` is built
- **THEN** each plate draws the double frame, the line of the work's facts and the plate's place at its right in the
  accent, the title, its question, and the dotted ground within its dashed edge around the figure, with no summary in
  the head

#### Scenario: The summary at the head of the side column

- **WHEN** a terminal plate has a view summary
- **THEN** the side column sets it at its head, justified at the width of its column, and the paths list and the key
  follow below it

#### Scenario: A plate too long for its places

- **WHEN** a terminal plate's facts line runs into the plate's place, its title is wider than the head, its question
  reaches the figure, its summary leaves the paths list and the key no room in the side column, a part's name or a
  path is wider than the side column, or its status bar is wider than its field
- **THEN** the build refuses the plate with `overview_terminal_refused`

### Requirement: A terminal paths list and status bar

The side column of a plate in the `terminal` style SHALL set the view's summary at its head, list the paths of the parts
the figure draws under the revision in the accent, and hold the key at its foot. A status bar in the foot margin below
the figure SHALL carry the ground's colour on the ink's field: the plate's place, the counts of parts, relations and
paths, the hub's square where the view has a hub, and the licence.

#### Scenario: The side column of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the side column sets the summary at its head, is headed in the accent with the revision, lists each part the
  figure draws with its number, name and paths at the pin, and the key ends at the figure's foot

#### Scenario: The status bar of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the inverted bar stands in the foot margin below the figure's ground, inside the frame, and names the plate's
  place, the counts of parts, relations and paths, the hub's square (a dark amber that reads on the ink field) where the
  view has one, and the licence

#### Scenario: A paths list and key that do not fit

- **WHEN** a terminal plate's paths list and key do not both fit the side column below the summary
- **THEN** the build refuses the plate with `overview_terminal_refused`

### Requirement: The terminal palette

The `terminal` style SHALL draw on a dark ground with a light ink, an amber accent and a second bright teal for the
categories other than the accent's, the database and the outside. The ink SHALL read on the ground at no less than 7 to
1, and each of the accent, the teal and the oldest dye at no less than 4.5 to 1.

#### Scenario: The contrast of the terminal palette

- **WHEN** the terminal style's roles are measured against its ground
- **THEN** the ink reaches at least 7 to 1, and the accent, the teal and the oldest dye at least 4.5 to 1

### Requirement: A terminal figure

In the page style `terminal` a part SHALL be a square card filled with the ground and edged in its kind's category
colour: the accent for the accent's category, teal for the others, the ink for what lies outside and twice for the
database. The kind's label SHALL print in that colour and its name in the ink, in capitals. Wires SHALL be the muted
line grey, the hub the accent, drawn with square ends and mitred corners; the style sets no bar, icon or strip and
stands on its grid.

#### Scenario: Parts and wires in the terminal style

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** each part is the ground in a 1.8 pt outline of its kind's category colour, its kind's label in that colour
  and its name in the ink in capitals, and each wire is the muted line grey ending in an arrowhead with square ends
  and mitred corners

#### Scenario: A store and the accent's category in the terminal style

- **WHEN** a plate in the `terminal` style draws a part of the accent's category and a part of the database
- **THEN** the first is edged in the amber and the second in the ink with an inner second outline

#### Scenario: An emphasised relation in the terminal style

- **WHEN** a plate in the `terminal` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the muted line grey at the
  relation weight

### Requirement: A summary's measure

A summary beside a figure SHALL be justified as the plates' prose is, at the width of its column and in any language,
with its last line set short. A summary taller than the column SHALL be refused with `plates_reading_too_long` and the
view's title, since text is never shrunk.

#### Scenario: A summary in a narrow column

- **WHEN** a view's summary is set in the column beside its figure
- **THEN** every line of the summary but the last ends at the column's edge

#### Scenario: A reading too long for its column

- **WHEN** a view's summary alone needs more than the column's height
- **THEN** the build refuses with `plates_reading_too_long` naming the view

### Requirement: A plate in a check's report

`archpub check` SHALL report, for each plate, the size its figure sets names at in points, what stands beside the figure
and the balance gates it misses.

#### Scenario: A plate with notes

- **WHEN** a plate sets names at 16 points and its parts' notes beside its figure
- **THEN** `archpub check` names that plate with both

### Requirement: A sheet's schedules on fixed columns

A drawing sheet's schedules SHALL stand on fixed columns: the schedule of parts in the first three zones and the
schedule of relations in the last three, each in two fixed groups of eight rows. A word wider than its column, or a
schedule with more entries than its groups hold, SHALL be refused and the column SHALL NOT widen; the author shortens
the word or bundles the parts it names. A sheet SHALL set names and titles as their author writes them.

#### Scenario: A word wider than its column

- **WHEN** a relation's words, or a part's item or kind, set wider than their column
- **THEN** the build is refused with `plates_relations_wider` or `plates_text_wider`, naming the word, and writes no
  delivery

#### Scenario: A schedule past its groups

- **WHEN** a drawing sheet's view draws more parts or more relations than two groups of eight rows hold
- **THEN** the build is refused with `plates_schedule_over` and writes no delivery

### Requirement: The number on the specimen

The reading page's specimen SHALL hold what a plate's card holds and no detail of its part. Where the plates set a note of
that part, it SHALL carry the note's number as the plate does, named beside it, and a row SHALL say what a note holds.

#### Scenario: A numbered part

- **WHEN** a plate numbers the specimen's part 4 and sets its note beside the figure
- **THEN** the specimen carries the number 4

#### Scenario: Plates without notes

- **WHEN** no plate of the edition sets a note of the specimen's part
- **THEN** the specimen carries no number, and the page has no row for one

### Requirement: Marks a page style draws

A plate's key and the reading page SHALL name a mark only where the page style draws it, and in the words that are true of
the style: the ground of a part outside where cards stand on a ground, a kind's icon where cards carry one, a colour of
security parts where they have one of their own, and the words or the number that stands on a relation's line.

#### Scenario: Parts without a box

- **WHEN** a work whose view shows a part outside the repository is set in `monograph`
- **THEN** no key holds the ground of a part outside, and the reading page lists the kinds without icons

#### Scenario: Relations by number

- **WHEN** a work is set as a drawing sheet
- **THEN** the reading page says that the schedule of relations holds what a line's number stands for

### Requirement: A page names its style

Every plate SHALL print the name of its page style, labelled with the plates' word for a style in the model's
language: a title-block style in the page's top right corner, on the title's baseline and right-aligned at the margin,
and the other styles in their feet. The name SHALL be the house's name for the model's language where the house names
one, Chinese for `zh-CN` and `zh-TW` and English otherwise.

#### Scenario: A register plate names its style

- **WHEN** a plate of a work whose style is `register` is typeset
- **THEN** the page's top right corner states, as one row on the title's baseline and right-aligned at the margin, the
  plates' word for a style and the house's name of `register` in the work's language

#### Scenario: A question reaching the corner mark

- **WHEN** a register plate's question runs wide under the corner mark
- **THEN** the plate is built, and the question keeps the full line to the margin, the corner mark standing on the
  title's line above it

#### Scenario: A line foot names its style

- **WHEN** a plate of a work whose style is `monograph` is typeset
- **THEN** the line at its foot states the plates' word for a style and the house's name of `monograph`

#### Scenario: The other feet name their styles

- **WHEN** a plate of a work whose style is `swiss`, `notebook` or `terminal` is typeset
- **THEN** the Swiss foot, the notebook foot or the terminal status bar states the plates' word for a style and the
  house's name of that style

#### Scenario: A language the house does not name the style in

- **WHEN** a plate of a work in `es` or `ko` is typeset
- **THEN** the style's name is its English name

### Requirement: A hand-drawn wire closes its corners

A wire drawn by a hand-drawn pen SHALL draw each rounded corner as part of the stroke, the corner's ends joining the
stretches on either side, so that no corner shows a gap.

#### Scenario: A corner of a notebook wire

- **WHEN** a plate in the `notebook` style draws a wire that turns a rounded corner
- **THEN** the hand-drawn strokes cover the corner from the end of the stretch before it to the start of the stretch
  after it

### Requirement: What a plate cannot verify

A plate SHALL tell for each part it draws the files it claims at the pin, in its reading column's table or at the
right end of its note's name line, never both, the accent marking a part that claims none. Its page SHALL count the
parts that claim no file and the relations that cite none. Its titles SHALL be semibold in the display face and its
figures SHALL NOT lift.

#### Scenario: A reading column's table

- **WHEN** a register plate draws two parts, one claiming two files and one claiming none, sets its summary beside its
  figure and notes no part
- **THEN** its reading column tables both, the first with 2 and the second with the plates' words for no file in the
  accent, ruled across only

#### Scenario: Notes that carry the count

- **WHEN** a register plate sets notes for its parts
- **THEN** each note's name line ends with its part's file count, a hair rule closes each note, and no reading table
  is drawn

#### Scenario: The foot's count

- **WHEN** a register plate draws two parts that claim no file and one relation that cites none
- **THEN** the right end of its key line, above the title block and on the key's baseline, states two parts and one
  relation not verified, right-aligned at the margin and in the accent, and the key keeps clear of it

#### Scenario: A plate with nothing unverified

- **WHEN** a register plate draws parts that all claim a file and relations that all cite one
- **THEN** no count is drawn at its corner mark or its key line, and the key keeps the whole body

#### Scenario: Semibold titles and flat figures

- **WHEN** a register plate is typeset
- **THEN** its title is set semibold in Source Sans 3 and its figure carries no lift

### Requirement: A plate's reading column

A plate SHALL keep its reading column beside its figure even where it sets no summary, the reading column holding its
table alone.

#### Scenario: A reading column with no summary

- **WHEN** a register plate draws parts, sets no summary and notes no part
- **THEN** its reading column stands beside its figure and tables the parts

### Requirement: The opened part page opens one part

The plates SHALL set one page opening one part as the second page of the repository section, after the structure page and before the history page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents under 「仓库 2/4」. It SHALL open a component, not a group, that owns a file at the pin: the first candidate, in the order below, whose page fits the body.

#### Scenario: The page stands after the repository's structure page and before the history

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the opened part page follows the repository's structure page and precedes the history in time page, and the contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no opened part page

#### Scenario: The part the most relations touch opens

- **WHEN** one part is touched by more relations than any other part that owns a file
- **THEN** the page opens that part

#### Scenario: Ties go to the carried relations, then bytes, then the model's order

- **WHEN** two parts are touched by as many relations
- **THEN** the part more of those relations cite a file of wins, then the part holding more bytes, then the first in the model's order

#### Scenario: A crowded part gives way to the next

- **WHEN** the first candidate's page does not fit the body and a later candidate's page does
- **THEN** the page opens the later candidate

#### Scenario: A group is not opened

- **WHEN** the model declares a group over parts that own files
- **THEN** the page opens a component and not the group

### Requirement: The key nodes the history page draws

The page SHALL draw one node per key node in the model's order: its name as the author wrote it, the date of its release tag read from the checkout, and the author's sentence on the change it brought, equally spaced on their reach: first left to right, second right to left, third left to right.

#### Scenario: A node states its name, date and change

- **WHEN** a key node names release `v0.2.0`, dated 2026-12-23, with its change
- **THEN** the node prints the name, `2026-12-23` and the change beside it

#### Scenario: Nodes are equally spaced on their reach

- **WHEN** nine nodes are drawn
- **THEN** three stand on each reach, equally spaced, the second reach running right to left

#### Scenario: Each reach names its dates

- **WHEN** a reach holds nodes dated from 21 October to 4 November
- **THEN** its first and last date stand in the left margin and a direction chevron marks its travel end

#### Scenario: A release not at the pin's history

- **WHEN** a key node names a release tag not reachable from the pin
- **THEN** the build refuses with `model_history_release_unknown`

### Requirement: The cards of the change page

Each card SHALL state the change's name as the author wrote it, its title, its why, its what, and its parts' labels when it names parts; a part id naming no component is refused.

#### Scenario: A card states why and what changed

- **WHEN** a model states a change named `cli-surface` with its title, why, what and parts
- **THEN** one card states the name, the title, why, what and the parts' labels

#### Scenario: Cards stand in the stated order

- **WHEN** a model states three changes in an order
- **THEN** the cards stand in that order, two to a line from the left

#### Scenario: A part the model does not hold

- **WHEN** a change's parts names a component the model lacks
- **THEN** the build refuses with `model_changes_part_unknown`

### Requirement: The structure page draws a directory tree

The plates SHALL set the repository's structure as 「仓库 1/4」, after the plates and before the opened part page, headed by its title, question and one-sentence answer, bookmarked and listed in the contents. It SHALL draw the parts' directories as nested boxes, a box a directory, holding the parts that own files under it as chips; no byte or file count is drawn.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the opened part page, and the contents lists a row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

### Requirement: The boxes of the structure page

The page SHALL draw the directories of the files the parts own at the pin as a tree of boxes: a box a directory, a chain of single directories with no part's file of its own one box named by the joined path, its chips the labels of the parts owning a file anywhere under it, sorted by label. Siblings stand ordered by label.

#### Scenario: A directory shared by two parts

- **WHEN** two parts own files under one directory below the root
- **THEN** one box stands for it with both parts' labels as chips

#### Scenario: A part in several directories

- **WHEN** a part owns files in three directories
- **THEN** its label stands as a chip in each of those boxes and in every ancestor box

#### Scenario: A private directory

- **WHEN** a directory holds files of one part alone, with no other directory inside
- **THEN** its box holds that one part's chip

#### Scenario: The repository's root

- **WHEN** a part owns a file at the repository's root
- **THEN** its label stands as a chip of the root box

#### Scenario: A chain of single directories

- **WHEN** a directory holds no part's file itself and has one directory inside it
- **THEN** the two are one box named by the joined path, and the parts below stand as its chips

#### Scenario: No size is drawn

- **WHEN** the page is drawn
- **THEN** no box states bytes, files or a scale

### Requirement: The structure page's boxes fit

The repository's structure page SHALL draw the boxes to the deepest level of the tree whose whole tree fits the body's height, never fewer than the root and its children; a box at that level states the parts under it as its chips. The page SHALL be refused with `plates_structure_page_too_long` when its title, question, answer or legend passes the body, a box's name or a part's chip is wider than its column, or the root and its children do not fit the body's height.

#### Scenario: A title or legend wider than the body

- **WHEN** the page's title, question, answer or a legend sentence passes the body's width
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A tree deeper than the body holds

- **WHEN** the whole tree does not fit the body's height but a shallower level of it does
- **THEN** the page draws the deepest level that fits, without the boxes below it

#### Scenario: A tree too tall

- **WHEN** even the root and its children do not fit the body's height
- **THEN** the build refuses with `plates_structure_page_too_long`

#### Scenario: A directory name too wide

- **WHEN** an unbreakable piece of a box's directory name or a part's chip is wider than its column
- **THEN** the build refuses with `plates_structure_page_too_long`

### Requirement: The structure page's legend

The page SHALL set a legend in the model's language under the tree naming the box and the chip: a box is a directory, and a chip is a part that owns files under it.

#### Scenario: A legend for the marks drawn

- **WHEN** the structure page is drawn
- **THEN** its legend names the directory box and the part chip, and nothing else

### Requirement: The file groups of the opened part

The page SHALL draw one row for each file the part owns at the pin, grouped under its directory: the group's line names the directory with its trailing slash, and the row the file's name alone, with a dot at the group's right edge. Files stand in path order within each directory; directories in path order. No byte bar or age band is drawn.

#### Scenario: Each file of the part stands on its row

- **WHEN** the opened part owns files in two directories
- **THEN** each directory has a line, each file stands on its row by its name alone, and a dot marks its row

#### Scenario: No size is drawn

- **WHEN** the opened part page is drawn
- **THEN** no file states its bytes, KB or age band

### Requirement: The relation boxes of the opened part

The page SHALL draw one box for each relation touching the part that cites at least one of its files: the other part's label and beneath it the relation's label after an arrow (→ leaves, ← arrives), a curve joining the box to each file it cites. Boxes stand by the mean position of the files they cite, then model order.

#### Scenario: A relation citing the file

- **WHEN** a relation of the part cites one of its files
- **THEN** a box names the other part and the arrow with the relation's label, and a curve joins the box to that file's dot

#### Scenario: A relation citing no file of the part

- **WHEN** a relation of the part cites none of its files
- **THEN** the page draws no box for it

#### Scenario: A relation between two other parts

- **WHEN** a relation starts and ends at other parts though it cites a file of the opened part
- **THEN** the page draws no box for it

#### Scenario: Boxes ordered by the files they cite

- **WHEN** two relations cite files at different positions of the list
- **THEN** the box citing the earlier files stands above the other

### Requirement: The opened part page fits its boxes

The opened part page SHALL be refused with `plates_opened_part_too_long` when no candidate's page fits the body: its head, file groups, relation boxes, curves, names and legend within the body and their columns.

#### Scenario: What fits

- **WHEN** a candidate's title, question and answer pass the body, its file names and relation labels fit their columns, its boxes take at most two lines of label, and its legend passes the body
- **THEN** that candidate's page fits

#### Scenario: Too many files

- **WHEN** every candidate part owns more files than the body holds at the least pitch
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: Too many relations

- **WHEN** every candidate part's relations leave less than the least room for a box
- **THEN** the build refuses with `plates_opened_part_too_long`

#### Scenario: A name or a path too long

- **WHEN** for every candidate, the part's name passes the title's line, or an unbreakable piece of a name passes its column
- **THEN** the build refuses with `plates_opened_part_too_long`

### Requirement: The opened part page's legend

The page SHALL set a legend in the model's language naming its marks: the dot marks a file the part is made of, and the box a relation that cites a file of the part, with its label and the part it reaches.

#### Scenario: A legend for the marks drawn

- **WHEN** the opened part page is drawn
- **THEN** the legend names the dot and the relation box

### Requirement: The history page's river

The plates SHALL set the history page as 「仓库 3/4」, after the opened part page and before the change page, headed by title, question and answer, bookmarked and listed in the contents. It SHALL draw the model's key nodes along one river of three level reaches joined by two symmetric semicircular turns. No key nodes, no page.

#### Scenario: The page stands after the opened part page and before the index

- **WHEN** a model that states key nodes is built with a checkout
- **THEN** the history page follows the opened part page and precedes the change page, and the contents lists a row for it

#### Scenario: No key nodes, no page

- **WHEN** a model states no key nodes, or is built without a checkout
- **THEN** the plates have no history page

### Requirement: The history page's nodes fit

The history page SHALL be refused with `plates_history_page_too_long` when its title, question or answer passes the body, a node's name, date or change passes its column, a reach's date range passes the left margin, or the legend passes the body.

#### Scenario: A title or answer wider than the body

- **WHEN** the page's title, question or answer passes the body's width
- **THEN** the build refuses with `plates_history_page_too_long`

#### Scenario: A change or name too wide

- **WHEN** a node's change does not fit its column at the least size, or an unbreakable word is wider than it
- **THEN** the build refuses with `plates_history_page_too_long`

### Requirement: The change page stands

The plates SHALL set the change page as 「仓库 4/4」, after the history page and before the index, headed by title, question and answer naming the previous release, bookmarked and listed in the contents. It SHALL draw the changes the model states as cards, in the stated order. No changes or no earlier release, no page.

#### Scenario: The page stands after the history page and before the index

- **WHEN** a model that states changes is built with a checkout holding an earlier release
- **THEN** the change page follows the history page and precedes the index, and the contents lists a row for it

#### Scenario: No changes or no earlier release, no page

- **WHEN** a model states no changes, or is built without a checkout, or no release other than the pin's own is reachable from the pin
- **THEN** the plates have no change page

### Requirement: The change page's cards fit

The change page SHALL be refused with `plates_change_page_too_long` when its title, question or answer passes the body, a card's name, title, why, what or parts passes its column, or the cards do not fit the body.

#### Scenario: A title or answer wider than the body

- **WHEN** the page's title, question or answer passes the body's width
- **THEN** the build refuses with `plates_change_page_too_long`

#### Scenario: Too many cards

- **WHEN** the cards do not fit the body in two columns
- **THEN** the build refuses with `plates_change_page_too_long`

### Requirement: The arrangement of the structure page's boxes

The page SHALL arrange a box's children in the draft's composition: the child with the most boxes under it, the earlier label on a tie, stands in the main area taking the remaining width with its siblings stacked in a column at the left, while that child's requirement fits; otherwise the children stand in equal columns of at most three to a row.

#### Scenario: A child with boxes under it takes the main area

- **WHEN** a box's children include one that has boxes under it beside children that have none
- **THEN** that child stands in the main area at the right, and the others stack in a column at the left

#### Scenario: Equal columns at most three to a row

- **WHEN** a box lays its children out in equal columns
- **THEN** at most three stand in one row, in label order
