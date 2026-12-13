## MODIFIED Requirements

### Requirement: Plates palette

A model MAY name its palette as top-level `palette`: a built-in palette's key in the house file's `palettes`, or an
object of `ground`, `ink`, a `dye` of four colours from new to old and an optional `accent`, each `#rrggbb`. Any
other value SHALL be refused at its field, naming the nearest valid one. A version 3 model stated its palette in
`edition`; `archpub migrate` moves it to the top level, drops `edition`, and states the fourth dye colour.

#### Scenario: A named palette

- **WHEN** a model sets `"palette": "persimmon"`
- **THEN** its plates are drawn in the persimmon palette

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

### Requirement: Custom palette contrast

The publisher SHALL refuse a custom palette with `model_palette_rejected`, naming the
role, its measure and the bound, unless the ground has OKLCH lightness at least
0.92 and chroma at most 0.02, the ink has WCAG contrast at least 7 against the
ground and chroma at most 0.05, and the accent has contrast at least 4.5 and
chroma at most 0.12.

#### Scenario: A grey ink

- **WHEN** a custom palette's ink is `#8a8a8a` on a white ground
- **THEN** the check refuses it with `model_palette_rejected` at `/palette/ink`
  and reports its contrast and the bound 7

#### Scenario: The built-in palettes

- **WHEN** each built-in palette the house lists is checked by the custom palette rules
- **THEN** every one passes

### Requirement: Custom palette dyes

The publisher SHALL refuse a custom palette with `model_palette_rejected` unless each
dye step is at least 0.12 darker in OKLCH lightness than the one before, the
newest at least 0.07 below the ground and the oldest at WCAG contrast at least
4.5 against it, each step has chroma at most 0.08, and no colour of the palette
lies within 0.06 of the seal's cinnabar `#A93D31` in OKLab, and the dye steps
whose chroma exceeds 0.02 turn through at most 60° of OKLCH hue, so they read
as one colour aging.

#### Scenario: A loud dye

- **WHEN** a custom palette's oldest dye is `#c00000`
- **THEN** the check refuses it with `model_palette_rejected` at `/palette/dye/3`
  and reports its chroma and the bound 0.08
