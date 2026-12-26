## ADDED Requirements

### Requirement: A page names its style

Every plate SHALL print the name of its page style, labelled with the plates' word for a style in the model's
language: a title-block style in the page's top right corner, right-aligned at the margin, and the other styles in
their feet. The name SHALL be the house's name for the model's language where the house names one, Chinese for
`zh-CN` and `zh-TW` and English otherwise.

#### Scenario: A register plate names its style

- **WHEN** a plate of a work whose style is `register` is typeset
- **THEN** the page's top right corner states, on the title's baseline, the plates' word for a style followed by the
  house's name of `register` in the work's language, right-aligned at the margin, and what the plate cannot verify
  beneath it on the lead's baseline

#### Scenario: A question reaching the corner mark

- **WHEN** a register plate's question runs to the corner mark's count line
- **THEN** the plate is refused as `plates_text_wider`, naming the question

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
right end of its note's name line, never both, the accent marking a part that claims none. Its foot SHALL count the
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
- **THEN** the page's top right corner states two parts and one relation not verified, in the accent, on the lead's
  baseline beneath the style's name

#### Scenario: Semibold titles and flat figures

- **WHEN** a register plate is typeset
- **THEN** its title is set semibold in Source Sans 3 and its figure carries no lift

### Requirement: A plate's reading column

A plate SHALL keep its reading column beside its figure even where it sets no summary, the reading column holding its
table alone.

#### Scenario: A reading column with no summary

- **WHEN** a register plate draws parts, sets no summary and notes no part
- **THEN** its reading column stands beside its figure and tables the parts

## REMOVED Requirements

### Requirement: A one-ink page

**Reason**: The owner retired the `signature` page style on 2026-12-26 and folded its practices into `register`; the
one-ink palette treatment left the house with it.

**Migration**: A style file that names `signature` is refused with `model_style_unknown`; a work that names no style
takes `register`. 本色 is designed anew in a later Change.

### Requirement: What a one-ink plate cannot verify

**Reason**: The requirement now stands for `register` as "What a plate cannot verify".

**Migration**: Works that named `signature` take `register`, whose plates carry the same table and count.

### Requirement: A one-ink plate's reading column

**Reason**: The requirement now stands for `register` as "A plate's reading column".

**Migration**: None; `register` plates keep the reading column beside the figure.
