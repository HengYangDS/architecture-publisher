## ADDED Requirements

### Requirement: A notebook page

A plate in the page style `notebook` SHALL be set on dot-grid paper. The page SHALL draw a highlighter stroke
behind the title, the title and its question at the top left, the plate's place among the work's plates in the
accent, the summary on a tilted sticky note with tape, the figure in its box, a hand-written key in the right
margin and a line of facts in the foot. A plate that does not fit SHALL be refused with `overview_notebook_refused`.

#### Scenario: The head of a notebook plate

- **WHEN** a work whose style file names `"house": "notebook"` is built
- **THEN** each plate draws the dot grid behind its content at the style's pitch, a highlighter stroke behind the
  title, the title and its question at the left, and the plate's place among the work's plates in the accent

#### Scenario: The summary and key of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn with a summary
- **THEN** the summary stands on a tilted sticky note with a strip of tape, and the key in the right margin lists
  each kind drawn with its sample and count, and the accent's line for emphasised relations

#### Scenario: The foot of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn
- **THEN** a line of facts at the foot names the work, release, revision, date and the publisher's version

#### Scenario: A plate too long for its places

- **WHEN** a notebook plate's title, question, summary or key would pass the places the page gives them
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
