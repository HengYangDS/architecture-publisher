## ADDED Requirements

### Requirement: A trunk into a card that many wires enter

A layout asked for trunks SHALL run, where at least three relations that no bus takes enter one card from one side,
those of them from its adjacent row, two or more of one status, on one trunk: one bar in the band next to the card, one
stem and one arrowhead into it, and each relation's label on its own branch, all on one label row. The card SHALL keep
its natural size and every wire its one weight, with no dot at a tee.

#### Scenario: Three relations into one card

- **WHEN** three relations of different labels enter one card from the row above it
- **THEN** one arrowhead enters the card, and the three labels stand on one row, each on its own branch

#### Scenario: Two relations into one card

- **WHEN** two relations of different labels enter one card from the row above it and no other enters it
- **THEN** each keeps its own wire and arrowhead

### Requirement: A relation joining a trunk

A relation of a trunk's status that enters its card from a row further on the trunk's side SHALL join the trunk where
its corridor reaches the card's channel. Its label SHALL stand in the channel it passes that holds the fewest labels,
a trunk holding one on each labelled branch, the nearest its source of those that hold as few, and on its branch where
that channel is the card's.

#### Scenario: A relation from further away

- **WHEN** two relations enter a card from the row above it and a third, of their status, from two rows above
- **THEN** the third joins the trunk where its corridor reaches the card's channel, and the card takes one arrowhead

#### Scenario: A relation from further away beside a trunk's labels

- **WHEN** two relations enter a card from the row above it on a trunk, a third of their status from two rows above,
  and the channel above that row holds two labels
- **THEN** the third joins the trunk, and its label stands in the channel above, which holds no more labels than the
  trunk's two branches and is nearer its source

### Requirement: A trunk that cannot be wired

Where a trunk's labels cannot stand side by side, clear of one another and of its other branches, the trunk SHALL
have no way across its channel and the layout with it SHALL be refused. Labels side by side SHALL stand at least the
join apart where the medium sets one (the distance two relations' marks on one row keep), and the label gap apart
where it does not.

#### Scenario: Labels that cannot stand side by side

- **WHEN** the labels of a trunk's branches are wider than the pitch of the cards they come from
- **THEN** the layout with the trunk is refused, and the layout without it draws each relation's wire

#### Scenario: Labels closer than the join

- **WHEN** a trunk's labels would stand further apart than the label gap and closer than the join
- **THEN** the layout with the trunk is refused where the medium sets the join, and drawn where it sets none

### Requirement: A trunk measured as its relations' marks

A trunk's branch and the bar or stem it leaves SHALL be measured as one relation's marks, never as two relations'
wires that cross or run together, and a layout that draws a trunk SHALL say so.

#### Scenario: A branch leaving its bar

- **WHEN** three relations run on one trunk into a card
- **THEN** no crossing or route defect is counted where a branch meets the bar or the stem, and the layout says that
  it draws a trunk
