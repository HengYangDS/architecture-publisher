# product-identity Specification

## Purpose

Define one truthful product identity and migration boundary for the independent
system-architecture publication product and its project-specific Editions.

## Requirements

### Requirement: One canonical product identity

The product SHALL identify itself as `Architecture Publisher`, its distributable
package as `architecture-publisher`, its public command as `archpub`, and its
canonical repository as `architecture-publisher`. ETHOS SHALL be represented as
an Edition and adopter, not as the product owner or product name.

#### Scenario: A reader inspects a current product surface

- **WHEN** a reader inspects package metadata, CLI help, README, Skill guidance,
  repository profile, generated product self-portrait, or release metadata
- **THEN** every current surface uses the canonical product identity
- **AND** `ETHOS Architecture` appears only where the ETHOS Plates or its
  published artifacts are the subject

### Requirement: No parallel compatibility identity

The migration SHALL remove the former `architecture` executable and current
runtime references that present `ethos-architecture` as the product. It SHALL
NOT retain aliases, wrappers, fallback executables, duplicate package names, or
parallel mutable repositories solely for compatibility.

#### Scenario: A caller invokes the former command

- **WHEN** an installed current release receives `architecture`
- **THEN** no product-owned compatibility command handles the invocation
- **AND** current usage names `archpub` as the sole command

### Requirement: History-preserving repository rename

The repository rename SHALL preserve commit history and signed historical tags. The local checkout and the GitHub
repository SHALL be renamed only through an explicit bounded migration after accepted source closeout, with remote and
path readback.

#### Scenario: The current product is renamed

- **WHEN** the accepted source is migrated to a new repository identity
- **THEN** every historical commit and tag remains reachable
- **AND** the selected local path, remote repository path, default branch, package metadata, and clone URL are
  verified independently

#### Scenario: Historical release content is inspected

- **WHEN** a reader selects an alpha.7 tag in the maintainer's checkout
- **THEN** its signed tag and tagged commit remain unchanged, and the commit is in GitHub's history
- **AND** the changelog identifies that release under its predecessor product identity
- **AND** the alpha release notes and assets that the deleted GitLab project held are not kept, by the owner's
  choice of 2026-12-16

### Requirement: Plates identities remain subordinate

Each Plates SHALL be an Architecture Model with a stable owner and identity
distinct from the product, package, repository, renderer and source project
identities, and SHALL be kept outside the core package.

#### Scenario: ETHOS and Architecture Publisher plates coexist

- **WHEN** both models are built with the same installed core
- **THEN** neither model changes the product identity
- **AND** their source, model and delivery identities remain independently
  selectable

### Requirement: The core distribution is domain-neutral

The `architecture-publisher` package and `archpub` command SHALL depend only on
the generic model, source-binding, reading-plan, poster, page and delivery
contracts. A concrete repository or Plates MAY be developed in the same
monorepo, but SHALL be a model outside the core package and SHALL NOT be
included in or required by it.

#### Scenario: A caller installs only the core package

- **WHEN** no Plates model is present
- **THEN** the installed build, check, import, accept and publish journeys
  remain available offline
- **AND** `archpub --help` contains no ETHOS, AIGW, repository-specific, or
  renderer-vendor command

#### Scenario: A concrete Plates evolves

- **WHEN** the ETHOS, AIGW or Architecture Publisher model changes
- **THEN** it can be rebuilt without changing the core package unless a public
  contract itself changed
- **AND** the dependency direction remains from the model to the core

### Requirement: A release delivers a self-contained command

Each release SHALL deliver one archive for every platform its CI verifies,
holding the `archpub` command, the Node.js and Typst releases the repository's
lock pins, the package and their licenses, and a mise declaration naming each
archive with its SHA-256. The platforms SHALL be Linux on ARM64 and x86-64,
x86-64 verified by GitHub's CI, and macOS on ARM64. Unpacked anywhere, the
command SHALL run with only Git on the path and build the same bytes as the
package on that platform.

#### Scenario: A machine without Node.js builds a work

- **WHEN** the archive for the machine's platform is unpacked and its
  `archpub build` runs with no Node.js or Typst on the path
- **THEN** it delivers the plates, its images and the page
- **AND** every delivered file is byte-identical to the build from the package on
  that platform

#### Scenario: The archive runs the locked Node.js

- **WHEN** a release is assembled
- **THEN** each archive holds the Node.js release the lock pins for its platform,
  read from the lock's URL and checked against the lock's SHA-256

#### Scenario: A project pins the command

- **WHEN** a project reads the release's mise declaration
- **THEN** it names each archive's URL, its SHA-256 and the archive directory that
  holds the command

#### Scenario: An x86-64 Linux machine

- **WHEN** a release is assembled
- **THEN** it holds a `linux-x64` archive beside the two ARM64 archives, and the
  declaration names all three

#### Scenario: A platform the CI does not verify

- **WHEN** a release is assembled for a platform that the CI does not verify or
  that the lock does not pin
- **THEN** no archive is produced for it, and the declaration does not name it

### Requirement: The package carries its agent Skill

The package and every archive SHALL hold the agent Skill
`skills/architecture-publisher/SKILL.md`, and `archpub skill` SHALL print it.
Every command, option and refusal code the Skill names SHALL exist in that
version of the publisher.

#### Scenario: An agent asks the installed command for its Skill

- **WHEN** `archpub skill` runs
- **THEN** it prints the Skill that ships with that version, with status 0

#### Scenario: The Skill names a refusal the publisher no longer has

- **WHEN** the Skill names a refusal code that no source file defines
- **THEN** the test suite fails

### Requirement: No private network address in tracked files

The repository's tracked text files SHALL NOT name a private IPv4 address, one
in the ranges RFC 1918 reserves. A test SHALL refuse such a file and name it
and its line.

#### Scenario: A link to a private host

- **WHEN** a tracked document links to a host by a private IPv4 address
- **THEN** the test fails and names the document and the line

#### Scenario: The tree as tracked

- **WHEN** the test reads every tracked text file of the repository
- **THEN** it finds no private IPv4 address

### Requirement: The roadmap is one queue in the contract

The product contract SHALL hold the roadmap as one ordered queue of named items. Each active Change's proposal
SHALL name its queue item or `maintenance`. A test SHALL refuse an active Change that names no item, an unknown
item, or an item that an unfinished item precedes, and a maintenance Change that changes the layout, plate, page,
overview or plates source.

#### Scenario: A Change out of order

- **WHEN** an active Change names a queue item and an earlier item is unfinished
- **THEN** the test fails and names both items

#### Scenario: A maintenance Change in the drawing source

- **WHEN** a Change that names `maintenance` changes a file of the plate source
- **THEN** the test fails and names the file

### Requirement: Roles name no kind of holder

The product's documents, Skill and shipped source SHALL name the roles a work passes through, the author, the
reviewer and the reader, and SHALL NOT presume that a role's holder is a person. A test SHALL refuse such wording.

#### Scenario: A document presumes a person

- **WHEN** a tracked document says that a person accepts a delivery
- **THEN** the test fails and names the document and the line

### Requirement: Claims no stronger than the check

The product's statement of itself SHALL claim no more than its check proves: that each file a component claims and
a relation cites exists at the pinned commit. It SHALL NOT say that a relation is proved by the files it cites.

#### Scenario: The README's first sentence

- **WHEN** a reader opens the README
- **THEN** its first sentence says the publisher checks that the cited files exist at one pinned commit

### Requirement: The package bundles what its command line is built on

The package SHALL declare the libraries its command line is built on as dependencies and bundle them, so the
packed package and each release archive hold them with their licences. Only modules of the command line SHALL
import them, and a test SHALL refuse an import of them elsewhere in the shipped source.

#### Scenario: A layout module imports a bundled library

- **WHEN** a module outside the command line's directory imports a bundled dependency
- **THEN** the import test fails and names the module

#### Scenario: The archive on a machine without a network

- **WHEN** a release archive is unpacked and `archpub --help` runs with no network
- **THEN** the help is printed from the libraries the archive holds

### Requirement: A queue item's Change rests on research

The design of an active Change that names a queue item SHALL name a page of `docs/research/` that the repository
holds. A test SHALL refuse such a Change whose design names no page, or names a page the repository lacks. A
maintenance Change MAY rest on none.

#### Scenario: A Change of an item that rests on no research

- **WHEN** an active Change names a queue item and its design names no page of `docs/research/`
- **THEN** the test fails and names the Change

#### Scenario: A Change that names a page the repository lacks

- **WHEN** the design of an active Change that names a queue item names a page of `docs/research/` that is not
  tracked
- **THEN** the test fails and names the Change and the page

#### Scenario: A maintenance Change

- **WHEN** an active Change names `maintenance` and its design names no page of `docs/research/`
- **THEN** the test passes

### Requirement: Every code stands in one registry

Every code the publisher raises or reports SHALL stand once in one registry with its meaning, and every raise
SHALL name a registered code. The refusals reference's tables SHALL be written from the registry by a command.

#### Scenario: A raise names an unregistered code

- **WHEN** the source raises a code the registry does not hold
- **THEN** the type check or the test suite fails and names it

#### Scenario: A registered code that nothing raises

- **WHEN** the registry holds a code no source raises
- **THEN** the test suite fails and names it

#### Scenario: The reference differs from the registry

- **WHEN** a table of the refusals reference differs from what the command writes
- **THEN** the check of generated inputs fails and names the document

### Requirement: The documentation is organized by what a document answers

The documentation SHALL stand in four sections: `docs/guide/` for how to do a task, `docs/reference/` for what
holds now, `docs/research/` for the studies and records decisions rest on, and `docs/architecture/` for the
product's own pictures. No document name SHALL carry a date.

#### Scenario: A dated research record

- **WHEN** a research record is named
- **THEN** its name states its subject and its date stands inside the file

### Requirement: The documentation index lists every page once

`docs/README.md` SHALL be the one index of the documentation's pages; the root README SHALL point to it rather
than repeat its list.

#### Scenario: A new documentation page

- **WHEN** a page is added to a section of `docs/`
- **THEN** the section's index lists it and no other index repeats it

### Requirement: A section index lists every page its directory holds

The index of each documentation section SHALL list every page in that section's directory, each once.

#### Scenario: A page the index misses

- **WHEN** a page stands in a documentation section's directory and its index does not list it
- **THEN** the content audit reports the page

### Requirement: A rule states its scope where it stands

A rule in the design methodology SHALL state the pages or cases it applies to where the rule stands.

#### Scenario: A rule that holds for four pages

- **WHEN** a rule holds only for the four repository pages
- **THEN** the rule names those pages and does not read as a rule for every page

### Requirement: A counted fact states the date it was counted

A count that is not maintained SHALL state the date it was counted where the count stands.

#### Scenario: A count of addresses requested once

- **WHEN** an index states how many addresses the pages hold from one request
- **THEN** the sentence names the date of that request

### Requirement: A reference names a tool by its command, not a host path

A reference document SHALL name a tool by the command a reader runs, not by a path on one host.

#### Scenario: A tool on the reader's path

- **WHEN** a reference says how to run a draft renderer
- **THEN** it writes the command, not a path under one home directory

### Requirement: An index states its purpose, not a founding quotation

A documentation index SHALL state what the section holds and why it exists; it SHALL NOT carry a quoted
conversation that no rule depends on.

#### Scenario: A quotation with no rule

- **WHEN** an index quotes words that founded a section
- **THEN** the index states the section's purpose in its own words instead

### Requirement: A documentation page states findings and decisions objectively

A page under `docs/` SHALL state what was found and decided as statements about the work, with the date a decision
was taken and what it rests on; it SHALL NOT quote conversation or attribute a decision to what a person said,
asked, chose or preferred.

#### Scenario: A decision taken on a date

- **WHEN** a page records a decision that a requirement was set on a date
- **THEN** it states the requirement and the date, not words quoted from the session that set it

#### Scenario: A quoted message

- **WHEN** a page under `docs/` would quote a message in corner brackets
- **THEN** the test `tests/docs-objective-prose.test.mjs` refuses the page

### Requirement: A source comment states a rule objectively

A comment in the product source SHALL state the rule and the date it was decided; it SHALL NOT quote conversation
or attribute a rule to what a person said.

#### Scenario: A rule decided on a date

- **WHEN** a source comment gives a rule decided on a date
- **THEN** it states the rule and the date, without corner-bracket quotation or an attribution to the holder

### Requirement: A reference describes the repository section as the product draws it

A reference page SHALL describe the repository section's four pages as the current source and the
`edition-delivery` specification state them: a tree of directory boxes with part chips, a files-and-relations
page, a river of the author's key nodes, and cards of the author's changes; it SHALL list the reading page and
the repository section among the print edition's pages.

#### Scenario: The structure page described

- **WHEN** a reference describes the repository's structure page
- **THEN** it describes the tree of directory boxes with the parts that own files under each as chips, and no
  bytes or file counts

### Requirement: A sample command output states what the product prints

A documentation sample of a command's output SHALL give the figures the product currently prints for the stated
input.

#### Scenario: A balance figure in a tutorial sample

- **WHEN** a tutorial shows the balance figures its `check` prints
- **THEN** the figures are those a run of the tutorial's own model prints
