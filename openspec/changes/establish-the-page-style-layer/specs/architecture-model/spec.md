## MODIFIED Requirements

### Requirement: Edition palette

A model MAY name the palette of its print edition in an optional `edition` object. `palette` SHALL be one of
`indigo`, `persimmon`, `soot` and `patina`, or an object of `ground`, `ink`, a `dye` of three colours from new to old
and an optional `accent`, each a `#rrggbb` colour. The publisher SHALL refuse any other palette value, and the retired
field `marks` with `model_field_retired`, saying that every part is drawn as one card.

#### Scenario: A named palette

- **WHEN** a model sets `"edition": {"palette": "persimmon"}`
- **THEN** its print edition is drawn in the persimmon palette

#### Scenario: An unknown palette

- **WHEN** a model's `edition` names `palette: "verdant"`
- **THEN** the check refuses the model at `/edition/palette` and suggests the nearest built-in palette

#### Scenario: An unknown field

- **WHEN** a model's `edition` names `palettes`
- **THEN** the check refuses the model at `/edition/palettes` and suggests `palette`

#### Scenario: The retired field

- **WHEN** a model's `edition` names `marks`, with any value
- **THEN** the check refuses the model at `/edition/marks` with `model_field_retired` and says that every part is
  drawn as one card

## ADDED Requirements

### Requirement: Edition page style

A model MAY name the page style of its print edition as `edition.style`, one of the house's page styles. An edition
that names none SHALL take the house's first style. The publisher SHALL refuse a name the house does not hold with
`model_style_unknown` at `/edition/style`, and its message SHALL list the names the house holds.

#### Scenario: A named page style

- **WHEN** a model sets `"edition": {"style": "register"}`
- **THEN** the model is accepted with its edition's style `register`

#### Scenario: A style the house does not hold

- **WHEN** a model sets `"edition": {"style": "cards"}`
- **THEN** the check refuses the model at `/edition/style` with `model_style_unknown`, and the message lists the names
  the house holds

#### Scenario: An edition that names no style

- **WHEN** a model's `edition` names a palette and no style
- **THEN** its edition takes the house's first style, `register`

#### Scenario: The styles' names stated once

- **WHEN** a style joins or leaves the house's table in `src/house.json`
- **THEN** the published schema's enumeration of `edition.style` names exactly the house's styles, in the house's
  order, and the check of generated inputs reports no drift
