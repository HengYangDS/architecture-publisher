## MODIFIED Requirements

### Requirement: Strips keep to their boxes

A strip SHALL never be shortened to fit a column: no column of a view is
narrower than its longest strip within its card's padding. The plates SHALL
draw their largest part at 320, 264 or 208 px, on one scale for every plate,
and plan their views again at each length they try.

#### Scenario: A strip keeps to its box

- **WHEN** a view's columns would be narrower than its longest strip
- **THEN** that layout is refused and the plate tries another wrapping, so no
  strip runs past its card or the boundary

#### Scenario: A shorter scale for the plates

- **WHEN** a view cannot be laid out with strips of 320 px for the largest part,
  and at 264 px every view can be laid out and no plate's notes are refused
- **THEN** every plate of the plates draws its strips at 264 px for the largest
  part, and each key's sample strip shows that scale

## ADDED Requirements

### Requirement: The strip length that loses the fewest notes

Of the strip lengths at which every view can be laid out, the plates SHALL take
the one at which the fewest plates' notes are refused, and the longest of those
that tie. The plates SHALL be refused only when no length lays out every view.

#### Scenario: A shorter scale that keeps the notes

- **WHEN** every view can be laid out at 320 px and a plate's notes are refused
  there, and at 264 px every view can be laid out and no plate's notes are
  refused
- **THEN** the plates draw their strips at 264 px for the largest part

#### Scenario: Fewer notes lost at a shorter scale

- **WHEN** every view can be laid out at each length, three plates' notes are
  refused at 320 px and one plate's at 264 and at 208 px
- **THEN** the plates draw their strips at 264 px for the largest part

#### Scenario: A layout kept when no shorter scale lays out

- **WHEN** every view can be laid out at 320 px and at 264 px, one plate's notes
  are refused at both, and a view cannot be laid out at 208 px
- **THEN** the plates draw their strips at 320 px for the largest part, without
  the refused notes, and the build is not refused

#### Scenario: No scale lays out a view

- **WHEN** a view cannot be laid out at any of the three lengths
- **THEN** the plates are refused with `plate_unfittable`, naming the view
