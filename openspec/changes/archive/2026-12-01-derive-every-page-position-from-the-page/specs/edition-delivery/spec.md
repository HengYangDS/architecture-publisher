## ADDED Requirements

### Requirement: Every position on a page follows from its size

The house tokens SHALL state the page's width and height once, and the body's bottom, the key's baseline, the rule
over the foot and the foot's baseline by their distances above the page's bottom edge; those lines SHALL follow from
them, so that the frame of a page of another size needs only its size stated. The title page's summary band SHALL
end at the right margin, and its byline's rule SHALL stand at its distance above the bottom edge.

#### Scenario: A page of another size

- **WHEN** the house's page is stated 1200 points wide and 1600 points tall and no other token changes
- **THEN** the body spans the 1104 points between the margins, from 112 points down to 1526 points
- **AND** the key's baseline stands at 1550 points, the rule over the foot at 1566 points and the foot's baseline at
  1586 points
- **AND** the title page's summary band ends at 1152 points and its byline's rule stands at 1460 points

#### Scenario: The house's own page

- **WHEN** the house's page is 1600 by 900 points
- **THEN** the body runs from 112 to 826 points, the key's baseline stands at 850 points, the rule over the foot at
  866 points and the foot's baseline at 886 points
- **AND** the title page's summary band ends at 1552 points and its byline's rule stands at 760 points
