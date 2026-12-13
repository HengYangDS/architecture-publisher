## MODIFIED Requirements

### Requirement: Plates palette

A model MAY name its palette as top-level `palette`: a built-in palette's key in the house file's `palettes`, or an
object of `ground`, `ink`, a `dye` of four colours from new to old and an optional `accent`, each `#rrggbb`.
Built-in palettes SHALL pass the rules for a model's own. Any other value SHALL be refused at its field, naming the
nearest valid one. `archpub migrate` moves a version 3 model's palette out of `edition`, which it drops, to the top
level and states the fourth dye colour.

#### Scenario: A named palette

- **WHEN** a model sets `"palette": "persimmon"`
- **THEN** its plates are drawn in the persimmon palette

#### Scenario: A palette taken in from the research

- **WHEN** a model sets `"palette": "kariyasu"`
- **THEN** the check accepts it and its plates are drawn in the kariyasu palette, whose colours pass the rules a
  model's own palette must meet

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

#### Scenario: A version 3 palette's fourth step

- **WHEN** `archpub migrate` reads a version 3 model whose palette names three dye colours
- **THEN** the written model's palette names a fourth, one step on along those colours' ramp and no darker than their
  ink, and the command's report names the colour it stated
