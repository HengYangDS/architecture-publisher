## MODIFIED Requirements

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
