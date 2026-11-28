## ADDED Requirements

### Requirement: An outside card set on its side

A lone card of a tiers figure's first or last column SHALL be set on its side to span the figure's height when its
kind's category is `external`, at least two cards relate to it, at least half the cards of the nearest column relate
to it, and the figure so drawn passes a balance gate the plain figure misses, misses none it passes, and has no more
crossings or route defects. Every other card SHALL be drawn as a card.

#### Scenario: A service manager two parts use

- **WHEN** a figure's last column holds one `external` card that two cards relate to, one of them in the nearest
  column of two, and the plain figure misses the blank-rectangle gate that the figure with the card on its side passes
- **THEN** the card is set on its side across the figure's height

#### Scenario: An outside card one part uses

- **WHEN** a figure's first column holds one `external` card that one card relates to
- **THEN** it is drawn as a card

#### Scenario: A store beside the figure

- **WHEN** a figure's last column holds one `database` card that every card of the nearest column relates to
- **THEN** it is drawn as a card

#### Scenario: A side card that clears no gate

- **WHEN** the figure with the card on its side misses every balance gate that the plain figure misses
- **THEN** the card is drawn as a card

### Requirement: A layout ranked by its blank

Among a tiers plate's layouts that wire no worse, the publisher SHALL rank a layout that passes the blank-rectangle
gate before one with a larger type step, and take it only when it passes a gate the plain choice misses; it SHALL NOT
take it when its blank share is higher, a card's name is drawn smaller on the page, a relation's label wraps to more
lines, or it sets a card on its side that the plain choice does not.

#### Scenario: A ranked layout that clears the blank

- **WHEN** a plate's plain choice misses the blank-rectangle gate, and a layout with the same type step on the page
  and no label wrapped further passes it
- **THEN** the plate draws that layout

#### Scenario: A ranked layout that wraps a label

- **WHEN** the layout that passes the blank-rectangle gate wraps one relation's label from two lines to three
- **THEN** the plate draws its plain choice
