## MODIFIED Requirements

### Requirement: Text placement

The publisher SHALL read back the glyph box of every text the class sets and
SHALL refuse a page where text leaves the live area, 48 points from each side
and 16 points from the top and 8 from the bottom, `overview_text_outside`, or lies
over other text, `overview_text_overlap`, naming both texts.

#### Scenario: Two notes over each other

- **WHEN** two notes are set at overlapping positions
- **THEN** the build refuses with `overview_text_overlap` naming both notes
