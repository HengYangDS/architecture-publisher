## MODIFIED Requirements

### Requirement: Edition palette

A model MAY name its palette as top-level `palette`. `palette` SHALL be one of `indigo`, `persimmon`, `soot` and
`patina`, or an object of `ground`, `ink`, a `dye` of four colours from new to old and an optional `accent`, each a
`#rrggbb` colour. The publisher SHALL refuse any other palette value and name the nearest valid field. A model of
version 3 stated its palette inside an `edition` object; `archpub migrate` moves it to the top level and drops
`edition`.

#### Scenario: A named palette

- **WHEN** a model sets `"palette": "persimmon"`
- **THEN** its print edition is drawn in the persimmon palette

#### Scenario: An unknown palette

- **WHEN** a model names `palette: "verdant"`
- **THEN** the check refuses the model at `/palette` and suggests the nearest built-in palette

#### Scenario: An unknown field

- **WHEN** a model names `palettes`
- **THEN** the check refuses the model at `/palettes` and suggests `palette`

#### Scenario: The retired field

- **WHEN** a model of the current version names an `edition` object, which version 3 models stated their palette in
- **THEN** the check refuses the model at `/edition` with `model_field_unknown`, and `archpub migrate` moves a
  version 3 model's palette to the top level

### Requirement: Edition page style

A model MAY name its page style as top-level `style`, one of the house's page styles. A model that names none SHALL
take the house's first style. The publisher SHALL refuse a name the house does not hold with `model_style_unknown` at
`/style`, and its message SHALL list the names the house holds.

#### Scenario: A named page style

- **WHEN** a model sets `"style": "register"`
- **THEN** the model is accepted with its style `register`

#### Scenario: A style the house does not hold

- **WHEN** a model sets `"style": "cards"`
- **THEN** the check refuses the model at `/style` with `model_style_unknown`, and the message lists the names the
  house holds

#### Scenario: An edition that names no style

- **WHEN** a model names a palette and no style
- **THEN** it takes the house's first style, `register`

#### Scenario: The styles' names stated once

- **WHEN** a style joins or leaves the house's table in `src/house.json`
- **THEN** the published schema's enumeration of `style` names exactly the house's styles, in the house's order, and
  the check of generated inputs reports no drift
