## MODIFIED Requirements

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
