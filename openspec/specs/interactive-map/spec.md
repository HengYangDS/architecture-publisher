# interactive-map Specification

## Purpose

Deliver each model as one native Archify explainer page that answers the
model's question view by view, with native architecture diagrams that open
the full interactive viewer.

## Requirements

### Requirement: Native Archify explainer

The interactive delivery SHALL be one standalone HTML page produced by the
vendored, unmodified Archify from an explainer draft: the work's guide when its
model names one, otherwise a draft and one architecture document per view that
the publisher writes. The publisher SHALL NOT patch Archify, replace its fonts,
routing or reader, or post-process its output.

#### Scenario: An unmodified renderer

- **WHEN** a page is delivered
- **THEN** the Archify supply's digest matches its recorded release archive

### Requirement: Page language

The page SHALL declare the model's language to Archify, and every diagram of a
model that is not English SHALL name it too, so that Archify's controls, the
page's language tag and the full viewer speak it. The publisher's own words on
the page, the attribution, a missing summary and the joining of details,
lists and sentences, SHALL be in that language.

#### Scenario: A Traditional Chinese page

- **WHEN** a model declares `locale: zh-TW`
- **THEN** the page declares `zh-TW` and every diagram names `zh-TW`
- **AND** a step joins two details with the fullwidth semicolon `；`

### Requirement: Question-led page

Every page SHALL be titled with the model's question and open with its summary as the conclusion and its scope,
limits and attribution as the page scope, each ended as a sentence. Each view of a generated page SHALL be one panel,
in the plan's order, titled with its question, or its title when its question is the model's own, holding its native
architecture diagram. The page SHALL NOT print digests, verification records or complete source lists; they stay in
the delivery's data.

#### Scenario: Four views

- **WHEN** a model declares four views
- **THEN** the page has four view panels in that order, each with its question as its title and its diagram
- **AND** no panel lists a SHA-256 digest

#### Scenario: An overview that asks the model's question

- **WHEN** an overview's question is the model's question
- **THEN** its panel is titled with the overview's title and the question appears once on the page

#### Scenario: A guide page

- **WHEN** a model names a guide whose draft is titled with the author's own heading
- **THEN** the page is titled with the model's question and opens with the model's summary as the conclusion
- **AND** the author's heading is the title of a panel

### Requirement: Panels beside the conclusion

A generated page of two to four views SHALL list beside its conclusion each view's title, numbered in the list and
linked to its panel, because the list is Archify's reasons and Archify holds at most four; a page of more views lists
none. A guide page SHALL list beside its conclusion the reasons its author wrote. In every page the view panels keep
the plan's order.

#### Scenario: The panels beside the conclusion

- **WHEN** a model declares three views
- **THEN** the conclusion is followed by the three views' titles, numbered 1 to 3, each a link to its view's panel

#### Scenario: More panels than the conclusion holds

- **WHEN** a model declares five views
- **THEN** the conclusion stands alone
- **AND** the page has five view panels in that order

#### Scenario: A guide's reasons

- **WHEN** a model names a guide whose draft lists two reasons
- **THEN** the conclusion is followed by those two reasons, each a link to the block the author named

### Requirement: View diagrams

Each view's diagram SHALL contain its components with their label and, as
sublabel, the first detail the card holds whole, and its relations as
connections, dashed when planned or retired and labelled once among relations
sharing a source, label, details and status. A card SHALL NOT show a cut
detail. Positions and sizes SHALL come from the grid layout. Every node and
every routed connection SHALL keep a clear pad from the diagram's viewBox
edge, even a lane routed outside the cards.

#### Scenario: A detail longer than its card

- **WHEN** a component's first detail is longer than its card holds and a
  later one fits
- **THEN** the card shows the later detail whole
- **AND** the component's step lists both details

#### Scenario: Relations that share a label

- **WHEN** two relations from one component share a label, details and status
- **THEN** only the first of their connections carries the label

#### Scenario: A lane outside the cards

- **WHEN** a relation's route runs outside the column of cards
- **THEN** the route keeps the pad from the viewBox edge and never touches it

### Requirement: Card widths

A card SHALL be at least as wide as its view's longest label needs at Archify's
label size, at least 120 and at most 200 wide unless that label needs more. A
view with a label wider than the narrowest diagram's content, 640 units, SHALL
be refused with `page_label_too_long`.

#### Scenario: A label wider than a standard card

- **WHEN** a view's labels need 365 units each
- **THEN** every card is at least that wide
- **AND** the view is drawn at most two cards to a row

### Requirement: Kind colors

Kinds SHALL map to Archify's seven native types as color families, with
`person` drawn as `external`, and the legend SHALL name the model's kinds.

#### Scenario: Kinds become color families

- **WHEN** a view shows a `database` kind and a `person` kind
- **THEN** their components use Archify's database and external types
- **AND** the legend names the model's kind labels

### Requirement: Diagram names

A view's diagram and its full viewer SHALL be named by the view's title when
the view has one of its own, otherwise by its question.

#### Scenario: A view without a title of its own

- **WHEN** a view declares a question but no title
- **THEN** its diagram and its full viewer are named by that question

### Requirement: Candidate diagrams

For each view the publisher SHALL lay out a finite set of candidate diagrams,
each a row wrapping of at most five, four or three cards, or of two or one when
none of those lays out, and a content width, and obtain every candidate's
routes from Archify's own layout. Every candidate SHALL be checked at the
build's quality: showcase unless the build asks for standard. A view with no
candidate that passes those checks SHALL be refused with Archify's findings.

#### Scenario: Routes from Archify

- **WHEN** a view's candidates are compared
- **THEN** each comparison uses the routes Archify computed for that candidate

### Requirement: Chosen diagram

Among candidates that pass Archify's checks, the publisher SHALL
choose the one with the fewest routes that read as one or run along an edge,
then crossings, then labels read as another's, then one Archify's reader sets
beside its steps at a 1440 px viewport, then the fewest doubled routes, routes
over two bends, crowded labels, crowded route ends and stretch above 1.35, then
the shape closest to the landscape band. The manifest SHALL record the choice
and its metrics.

#### Scenario: A clean view diagram

- **WHEN** the AIGW overview is delivered
- **THEN** its diagram has no route crossing and no route over two bends

#### Scenario: A preview beside its steps

- **WHEN** two candidates of a view are free of crossings, of routes that read
  as one, of routes along an edge and of labels read as another's, and only the
  narrower one leaves its steps room beside it
- **THEN** the narrower one is chosen
- **AND** the manifest records that its preview stands beside its steps

#### Scenario: A misread label beside the steps

- **WHEN** the best of AIGW's adapter candidates beside their steps sets
  "realized by" on the corner of the card it points to, and the best above its
  steps sets every label where it reads as its own route's
- **THEN** the one above its steps is chosen

#### Scenario: Routes past the cards

- **WHEN** Archify routes a relation and its label past the cards of a
  candidate
- **THEN** the room the candidate's preview needs beside its steps counts the
  route and the label

### Requirement: Archify's route measures

A candidate that passes Archify's checks SHALL carry each route measure the
choice ranks by, and a layout with its cards, boundaries, relation labels and
the route of every connection; an answer without one SHALL refuse the view
rather than read the measure as zero.

#### Scenario: A renamed measure

- **WHEN** Archify passes a candidate without its maximum stretch
- **THEN** the view is refused with `page_measures_missing`

#### Scenario: A layout without its labels

- **WHEN** Archify lays out a passing candidate without its relation labels
- **THEN** the view is refused with `page_measures_missing`

### Requirement: Routes that read as one

Two routes SHALL read as one when, on Archify's layout, they run side by side,
closer than 8 px along more than 16 px, line up within 8 px of one line,
sharing a stretch of it or ending less than 32 px apart with no card between
them, or end at one point, unless they leave one card at that point and at
most one of them carries a label: those fan out as one labelled relation. A
candidate with such routes SHALL NOT be chosen while a candidate that passes
has none.

#### Scenario: Routes 1 px off one line

- **WHEN** one route ends 14 px before another starts, 1 px off its line
- **THEN** the two read as one

#### Scenario: Two cards' routes into one point

- **WHEN** relations from two cards end at one point of a third card
- **THEN** the two read as one

#### Scenario: One label fanning out of one point

- **WHEN** two relations leave one card at one point and only one of them
  carries a label
- **THEN** the two do not read as one

#### Scenario: Routes on one line

- **WHEN** a context-mode sandbox candidate runs "fetches pages" along the line
  on which "checks deny rules" enters Security policy
- **THEN** that candidate is not chosen
- **AND** the chosen diagram has no routes that read as one

### Requirement: Routes along an edge, doubled routes and crowded ends

A route SHALL run along an edge when it keeps parallel to a card's or the
boundary's edge closer than 12 px for more than 16 px, and SHALL count with
routes that read as one. Two routes SHALL be doubled when they run side by
side 8 to 24 px apart for more than 64 px. Two route ends SHALL crowd when they
meet one side of a card less than 24 px apart. The manifest SHALL record each
count with the chosen diagram's metrics.

#### Scenario: A route under the boundary's edge

- **WHEN** two candidates differ only in that one runs a route 4 px under the
  boundary's edge
- **THEN** the other is chosen

#### Scenario: Two routes 17 px apart

- **WHEN** two routes run 17 px apart along 120 px
- **THEN** they count as doubled

### Requirement: Relation labels

A relation label SHALL read as another's when another route, a card or another
label comes nearer it than 8 px or than one and a half times its own route's
distance. It SHALL crowd when anything else, a boundary's outline included,
comes nearer than 16 px or than two and a half times its own route's distance,
or when another route's segment, carried 40 px on past its corner, runs within
2 px of it. The manifest SHALL record both counts with the chosen diagram's
metrics.

#### Scenario: A label under another card

- **WHEN** two candidates differ only in that one sets a relation's label 4 px
  under a card the relation does not connect
- **THEN** the other is chosen

#### Scenario: A label nearly as near another route

- **WHEN** a label stands 6 px beside its own route and 8 px from another
- **THEN** it counts as read as another's
- **AND** 9 px under a card it counts as crowded instead

#### Scenario: A label on another route's line

- **WHEN** a label stands 20 px under the corner where another route turns off
  a vertical, on that vertical's line
- **THEN** it counts as crowded
- **AND** a pin moves it off that line

#### Scenario: Two labels stacked in one gap

- **WHEN** context-mode's overview sets two relation labels 5 px apart between
  their routes
- **THEN** the chosen diagram has no label read as another's

### Requirement: Labels between two routes

A relation label SHALL also read as another's when a route running the same way
past its other side stands less than one and a half times as far from its text
as the route it is set beside, its text taken as five sixths as wide as
Archify estimates it, as a reader's sans serif runs.

#### Scenario: A label between two routes

- **WHEN** context-mode's sandbox sets "checks deny rules" 6 px left of its own
  route and 9 px right of "runs code"'s, as Archify sets it in rows of three
- **THEN** it counts as read as another's

### Requirement: Rows of two beside the steps

When the best candidate stands above its steps, the publisher SHALL also
measure the view in rows of two at 720 and 600 px wide and choose among every
measured candidate.

#### Scenario: Rows of two beside the steps

- **WHEN** every candidate of context-mode's sandbox in rows of three stands
  above its steps or misreads a route or a label
- **THEN** its view is drawn in rows of two beside its steps without a crossing
  or a label read as another's

### Requirement: Sides Archify plans

Every candidate SHALL be measured with the grid's connection sides and again
with all its connection sides left to Archify, and the choice SHALL be made
from both sets; the manifest SHALL record which sides the chosen diagram
keeps.

#### Scenario: Grid sides that cross

- **WHEN** browser-use's action view crosses once on Archify's routes with the
  grid's sides
- **THEN** its diagram is chosen with the sides Archify plans and does not cross

### Requirement: Re-sided connections

When the chosen diagram crosses, has routes that read as one or along an edge,
a label read as another's or crowded, or stands above its steps, the publisher
SHALL change the sides of the connections involved, one at a time from the
three best diagrams and the three best beside their steps, within 96 measured
changes for the view, keeping a change only when it ranks the diagram higher.
The manifest SHALL record the re-sided connections.

#### Scenario: A crossing cleared by other sides

- **WHEN** the best diagram of context-mode's retrieval view crosses on
  Archify's routes
- **THEN** the connections that cross take other sides
- **AND** the chosen diagram does not cross

### Requirement: Pinned labels

When the chosen diagram still has a label read as another's or crowded, the
publisher SHALL pin those labels on the three best diagrams by their routes
alone, each inside the canvas on or beside the middle of one of its own route's
segments, or three eighths, a quarter or an eighth of the way from either end,
where it is not read as anything else, and choose again among every measured
diagram. The manifest SHALL record the pinned labels.

#### Scenario: A label pinned clear

- **WHEN** a diagram sets a label 6 px beside its own route and 4 px under a
  card the route does not connect
- **THEN** the publisher pins that label where it reads as its route's
- **AND** the manifest records the pin

### Requirement: Pins by offset

A pin SHALL move a label by an offset from where Archify anchors it, never to an
anchor of its own, which takes its route's ends out of Archify's spreading. The
pins SHALL be found on the layout with those labels at Archify's anchors, where
their routes take the course they keep once pinned. The labels read as
another's SHALL be pinned alone as well as with those that only crowd. A label
pinned on a segment SHALL mask its route, which runs on at least 8 px past it
at either end.

#### Scenario: A pin keeps its route's ends spread

- **WHEN** the chosen diagram pins a label
- **THEN** its connection carries the pin as `labelDx` and `labelDy` and no
  `labelAt`

#### Scenario: A label read as another's pinned alone

- **WHEN** a diagram has one label read as another's and two that crowd
- **THEN** the publisher measures it with that label pinned alone and with all
  three pinned

#### Scenario: A label pinned on its route

- **WHEN** a label is pinned on one of its route's segments
- **THEN** the segment runs on at least 8 px past the label at either end

### Requirement: Pin rounds

Pins SHALL take up to three rounds. Each round after the first SHALL pin anew,
on the three best diagrams the round before pinned by their routes alone, the
labels those pins left read as another's or crowded, with the labels pinned
before, and the publisher SHALL choose again among every measured diagram.

#### Scenario: A label a pin crowds

- **WHEN** pinning one label leaves another read as another's or crowded
- **THEN** the next round pins both labels anew

### Requirement: Diagram shape

Each view diagram SHALL be at least 0.7 times as wide as high, and among
candidates equal in every measure the choice ranks before shape, the one whose
shape lies nearest 1.0 to 1.8 times as wide as high SHALL be chosen. The
delivered canvas SHALL be at most 1.54 times as wide as high. A view whose
every candidate is narrower than 0.7 times its height SHALL be refused with
`page_shape_refused`.

#### Scenario: A three-card view

- **WHEN** a view of three cards in two rows is delivered
- **THEN** its diagram is between 1.0 and 1.8 times as wide as high

#### Scenario: Every candidate too tall

- **WHEN** every candidate of a view is narrower than 0.7 times its height
- **THEN** the build refuses with `page_shape_refused`

### Requirement: Steps and sources

A panel SHALL list the view's components as steps, in its diagram's reading
order from the top row down and left to right, that light their node in the
diagram, each with every one of its details.

#### Scenario: Stepping through a view

- **WHEN** a reader steps through a panel
- **THEN** each step lights its component in that panel's diagram
- **AND** the steps walk the diagram's rows from the top, left to right

### Requirement: Page sources

When the model declares a repository URL and revision, each component's first
file that the page does not withhold SHALL be a numbered page source pinned to
the revision, listed under the label of that component; a component without
details SHALL name that file in its step. A component's first file SHALL be the
first file of its first claim, in path order within a directory; without a
checkout, a component is cited only when its first claim names one file.

#### Scenario: A repository without a URL

- **WHEN** the model declares a repository name and revision but no URL
- **THEN** no step cites a source

#### Scenario: A component without details

- **WHEN** a component declares no details and first claims `src/cli/main.mjs`
- **THEN** its step reads that path followed by its source number

#### Scenario: A first claim of a directory

- **WHEN** a component first claims `src/cli/` and the revision holds
  `src/cli/args.mjs` and `src/cli/main.mjs` in the scope
- **THEN** the page cites `src/cli/args.mjs` for that component

### Requirement: Withheld sources

A file that Archify will not cite on a page, such as a file under a `secrets`
directory, SHALL be withheld from the page and recorded as withheld in the
manifest, and the component it belongs to SHALL cite its next file. A page
whose Archify findings name no further file to withhold SHALL be refused with
those findings.

#### Scenario: A source in a sensitive file class

- **WHEN** a component's first file lies under `internal/secrets/`
- **THEN** the page cites the component's next file, or none
- **AND** the manifest lists the first file as withheld

#### Scenario: A finding that names no cited source

- **WHEN** Archify's finding names a source position past the sources the page
  cites
- **THEN** no file is withheld and the page is refused with the finding

### Requirement: Desktop reading floor

In Chromium with a 1440 × 900 viewport, no preview SHALL show Archify's notice
that it cannot fit the page with readable text, and primary component labels
SHALL render at no less than 13.25 CSS px in the page's diagram previews and no
less than 14 CSS px in each diagram's full interactive view; relation labels
keep Archify's native size.

#### Scenario: Measured label size

- **WHEN** the delivered page is opened at 1440 × 900 in Chromium
- **THEN** every preview fits its panel
- **AND** every primary component label in its previews is at least 13.25 px
- **AND** every primary component label in each full viewer is at least 14 px

### Requirement: The guide as the page

When a model names a guide, the page SHALL be the guide under the model's spine: its heading, introduction,
reasons, sources and panels as the author wrote them, with the files its `@diagram source=`, `@chart data=` and
`@image path=` arguments name, staged from the draft's directory. A named file that is a link, lies outside that
directory or is missing SHALL be refused, and so SHALL a draft whose `@meta` names a repository or revision other
than the model's.

#### Scenario: A guide with a sequence

- **WHEN** a model names a guide whose draft draws a sequence and cites a repository file
- **THEN** the page is that guide under the spine, delivered as `<model id>.html`

#### Scenario: A draft for another revision

- **WHEN** a guide's `@meta` names a revision other than the model's
- **THEN** the build refuses with `guide_repository_mismatch` and writes nothing

#### Scenario: The author's words as written

- **WHEN** a guide is delivered
- **THEN** its panels, reasons and sources are the author's
- **AND** its introduction stands in the panel titled with the author's heading

### Requirement: Guide sources at the revision

With a repository checkout, the publisher SHALL hand Archify a temporary clone
that shares the checkout's objects, whose `origin` is the model's repository
URL and whose `HEAD` is the model's revision, so that Archify verifies every
repository source and line range the guide cites and pins its code excerpts.
The checkout SHALL NOT change. Without a checkout the guide's sources SHALL be
recorded as declared.

#### Scenario: A cited line range

- **WHEN** a guide cites lines of a file at the model's revision and the build is
  given a checkout
- **THEN** the page shows those lines from that commit and the checkout is
  unchanged

### Requirement: Guide scaffold

`archpub scaffold guide <model.json> --out <directory>` SHALL write the page the
publisher generates for the model as a guide, its draft and one architecture
document per view, into a new directory. An existing directory SHALL be
refused.

#### Scenario: A scaffold that builds

- **WHEN** a model whose prose passes Archify's writing checks names its scaffold
  as its guide
- **THEN** the guide builds, and the page is that draft

### Requirement: Answers kept between processes

Where the environment variable `ARCHPUB_ARCHIFY_ANSWERS` names a directory, the publisher SHALL keep each whole
answer of Archify to a candidate diagram in it and SHALL read a whole answer kept there in place of asking
Archify. Without the variable the publisher SHALL keep no answer outside its process. The chosen diagram and every
delivered byte SHALL be the same with a directory named, with answers already kept in it, and with none.

#### Scenario: A second process

- **WHEN** one process has measured a view's candidates with a directory named
- **AND** another process measures the same view with the same directory
- **THEN** the second process does not start Archify for them and chooses the same diagram

#### Scenario: No directory named

- **WHEN** the variable is not set
- **THEN** every process asks Archify for each document it has not measured itself, and no file is written

### Requirement: What an answer is kept by

An answer SHALL be kept by the Archify supply's digest, the Node.js version and platform that ran Archify, the
kind of answer, the quality and the document. The file a document is written to SHALL NOT be part of it.

#### Scenario: The same document in another file

- **WHEN** a document is asked of in one file and again in another
- **THEN** the second question reads the first answer and starts no run

#### Scenario: The layout of a document whose verdict is kept

- **WHEN** a document's verdict is kept and its layout is asked
- **THEN** Archify is asked for the layout, which is kept beside the verdict

### Requirement: Whole answers only

Only a whole answer SHALL be kept or read: a verdict Archify reached or a layout it drew. A refusal and a run of
Archify that fails SHALL NOT be kept, and a kept file that is no whole answer SHALL be asked again and replaced.

#### Scenario: A refusal

- **WHEN** Archify refuses a candidate, or ends without an answer the publisher can read
- **THEN** nothing is kept for that question, and the next question of it starts Archify again

#### Scenario: A file that is no answer

- **WHEN** the file in an answer's place holds a refusal or no JSON
- **THEN** Archify is asked and its whole answer replaces the file

### Requirement: A directory that cannot hold answers

The publisher SHALL make the named directory when it is missing, and SHALL refuse with `answers_unkept`, before it
asks Archify, when the path cannot be made a directory. An answer that cannot be written to the directory SHALL
NOT be kept and SHALL NOT fail the work.

#### Scenario: A file where the directory is named

- **WHEN** the variable names a path that is a file
- **THEN** the build is refused with `answers_unkept` before Archify is asked, and the file is as it was

#### Scenario: An answer that cannot be written

- **WHEN** a whole answer cannot be moved into its place in the directory
- **THEN** the question is answered all the same, nothing is left beside the place, and the next question of it
  starts Archify again

### Requirement: A guide's architecture diagram laid out by the publisher

A guide's architecture file SHALL be laid out by the publisher at the build's
quality: Archify's own layouts, ranked, repaired and pinned as the generated
page's diagrams are. The page SHALL draw the chosen layout with the file's
sources; the manifest SHALL record the author's file.

#### Scenario: An architecture file without places

- **WHEN** a guide's architecture file states parts and connections and no position, size, row, column or layout
- **THEN** the page is built with the diagram the publisher chose, and the manifest records the author's file

#### Scenario: An architecture file that places its parts

- **WHEN** a guide's architecture file gives each part a position and a size
- **THEN** the build refuses with `page_diagram_publisher_field`, naming each field

### Requirement: A guide's entity and class diagrams laid out by the publisher

A guide's entity-relationship or class file SHALL be laid out by the
publisher: each item a row and a column, a domain's members filling a solid
rectangle of cells, the first grid by Archify's route measures at the build's
quality, the fewest columns among equals. A domain no grid can hold SHALL be
refused with `page_diagram_unplaceable`, and a file with no grid that passes
with `page_diagram_refused`.

#### Scenario: An entity-relationship file without cells

- **WHEN** a guide's entity-relationship file states entities, a domain and relationships and no cell
- **THEN** the page draws each entity in the cell the publisher chose, the domain's members side by side

#### Scenario: A file that places its items

- **WHEN** a guide's class file gives each type a row and a column
- **THEN** the build refuses with `page_diagram_publisher_field`, naming each field

### Requirement: A guide's workflow laid out by the publisher

A guide's workflow file SHALL be laid out by the publisher: each node's column
the longest path to it along the edges, an edge within one lane one step and an
edge across lanes none, two nodes of one lane never in one column. A workflow
that needs more than six columns SHALL be refused with
`page_workflow_too_wide`.

#### Scenario: A workflow without columns

- **WHEN** a guide's workflow states lanes, nodes and edges and no column
- **THEN** the page draws each node in the column the publisher chose, a hand-off between lanes in one column

#### Scenario: A workflow too long

- **WHEN** a guide's workflow's edges run through seven steps in one lane
- **THEN** the build refuses with `page_workflow_too_wide`

### Requirement: A guide's diagram files leave placing and the repository to the publisher

A guide's diagram file SHALL state no field the publisher sets: a position, a
size, a cell, a column, a layout, the course of a line, a workflow's phase or
group, or a repository. A guide whose files state one SHALL be refused with
`page_diagram_publisher_field` when it is read, each field a problem. With a
checkout, every diagram file SHALL name the model's repository URL and
revision, with the Forge and link mode the draft names.

#### Scenario: A placed file

- **WHEN** a guide's architecture file gives a part a position
- **THEN** the build refuses with `page_diagram_publisher_field`, naming the field's path

#### Scenario: The repository from the model

- **WHEN** a build with a checkout reads a guide's diagram file and the model names its repository URL and revision
- **THEN** the page draws the file with the model's repository and revision

### Requirement: A guide's dataflow and sequence laid out by the publisher

A guide's dataflow file SHALL be laid out on the publisher's rows: each
stage's nodes ordered by their neighbours, each stage in a row pattern of
Archify's own examples, the first candidate Archify passes with every route
measure zero drawn, else the first it passes. A stage of more than five nodes SHALL be refused with
`page_dataflow_too_tall`. A guide's sequence file SHALL take messages 48 apart
from 160 down.

#### Scenario: A dataflow without rows

- **WHEN** a guide's dataflow file states stages, nodes and flows and no row
- **THEN** the page draws each node in the row the publisher chose

#### Scenario: A dataflow that sets a row

- **WHEN** a guide's dataflow file gives a node a row
- **THEN** the build refuses with `page_diagram_publisher_field`, naming the field

#### Scenario: A stage too tall

- **WHEN** a guide's dataflow file has a stage of six nodes
- **THEN** the build refuses with `page_dataflow_too_tall`

#### Scenario: A sequence without heights

- **WHEN** a guide's sequence file states participants and messages and no height
- **THEN** the page draws each message at the publisher's height

### Requirement: The guide's writing checks

Archify's writing checks SHALL hold the author's draft to strict at the showcase quality and to warnings at the
standard quality. The page composed with the spine SHALL be delivered with those checks off, since the spine's words
are the model's. The page's `@meta` SHALL name the model's language and, when the model names a repository URL and
revision, that pin.

#### Scenario: A long sentence at showcase

- **WHEN** a guide's draft holds a sentence longer than Archify's strict check allows and the quality is showcase
- **THEN** the build refuses with `page_refused`, naming the check

#### Scenario: The pin on a guide page

- **WHEN** a guide's draft names no repository and the model names its repository URL and revision
- **THEN** the page's sources link to files at the model's revision

### Requirement: The page's overview

When the model states an overview, the page SHALL open after its conclusion with it: the claim as the title of the
overview panel, its lead and course text, the course's steps as steps, and its lines, parallel stretches, spurs and
passes. Each block the statement states after the course SHALL be a panel in the statement's order, titled with the
block's title. A step or block that names a view SHALL carry that view's plate number as a link to the view's
address.

#### Scenario: A page of a work with an overview

- **WHEN** a model states an overview whose course and three blocks name views
- **THEN** the page has an overview panel titled with the claim and three block panels in the statement's order
- **AND** each plate number on them is a link to that view's address

#### Scenario: A model without an overview

- **WHEN** a model states no overview
- **THEN** the page has no overview panel

### Requirement: The page's index

Every page SHALL carry an index panel that gives each view and each part a stable address. A view's row SHALL hold
its heading and, where the plates of the same build number it, its plate number as a link to the view's address. A
part's row SHALL hold its label, its kind and the plate numbers of the views that draw it, each a link.

#### Scenario: The addresses

- **WHEN** a page is delivered
- **THEN** each view's address and each part's address is the id of an element on the page

#### Scenario: A page built without the plates

- **WHEN** the build's media hold the page and not the plates
- **THEN** the index rows and the overview hold no plate number

#### Scenario: A guide's view addresses

- **WHEN** the page is the work's guide
- **THEN** each view's address is its row in the index panel

### Requirement: The page checked against the model

After Archify writes the page, the publisher SHALL read it and check that its title is the model's question, its
description the model's summary, its overview panel titled with the stated claim, every view and part address
present, each plate number a link to its view's address, and, where sources were verified at the model's revision,
that revision shown. A page that fails a check SHALL be refused with `page_model_mismatch`, naming each failed check.

#### Scenario: A page that matches

- **WHEN** the delivered page carries the model's title, summary, overview, addresses and links
- **THEN** the build delivers it

#### Scenario: A page that does not match

- **WHEN** the delivered page's title differs from the model's question
- **THEN** the build refuses with `page_model_mismatch`, naming the title
