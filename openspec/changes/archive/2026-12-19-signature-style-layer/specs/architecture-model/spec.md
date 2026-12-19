## MODIFIED Requirements

### Requirement: Plates page style

A style file MAY name the page style as `house`, one of the house's page styles: `register` (考工), the first;
`drawing` (图样), a drawing sheet; `monograph` (书志); and `signature` (本色), drawn in one ink. A model that names no
style file, or whose style file names none, SHALL take the house's first style. The publisher SHALL refuse a name the
house does not hold with `model_style_unknown` at `/style/house`, and its message SHALL list the names the house holds.

#### Scenario: A named page style

- **WHEN** a model's style file sets `"house": "register"`
- **THEN** the model is accepted with its page style `register`

#### Scenario: One of the styles the layer adds

- **WHEN** a model's style file sets `"house": "signature"`
- **THEN** the model is accepted with its page style `signature`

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

## ADDED Requirements

### Requirement: A kind's letter

A style file MAY give a kind its `letter`, one capital, which a drawing sheet letters the kind's parts with on its
schedule. A kind the file gives no letter SHALL take its category's. A letter that is not one capital SHALL be refused
at `/style/kinds/<kind>/letter`.

#### Scenario: A letter the file gives

- **WHEN** a style file gives the kind `service` the letter `S`
- **THEN** a drawing sheet's schedule letters every part of that kind with `S`

#### Scenario: A letter that is not a capital

- **WHEN** a style file gives a kind the letter `s`
- **THEN** the check refuses the model at `/style/kinds/<kind>/letter`
