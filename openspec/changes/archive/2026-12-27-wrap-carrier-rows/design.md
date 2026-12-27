## Context

The repository section's three registers are drawn in `src/overview/house.typ`: the shared-directories register of
`_whereabouts-page`, its parts register, and the notes of `_change-page`. Each sets its lines at the house's small size,
never below it, and refuses with `plates_structure_page_too_long` or `plates_change_page_too_long` any line wider than
its column. That rule held on the fixture models and refused eleven of the twelve published deliveries rebuilt at
`5fb81b94`: real works list six or more parts in a shared directory, a part with many directories, and one summary
sentence naming more than twenty unchanged parts.

## Goals / Non-Goals

**Goals:**

- A row of the shared-directories register, a part's directory line and the change page's notes set all their text at
  the house's small size, wrapping within their column, and the rows grow and paginate by their measured height.
- An unbreakable piece wider than its column is still refused with the same code.

**Non-Goals:**

- Shrinking text below `sizes.small`, rewriting records, or changing the marks, scales or order of the registers.

## Decisions

### 1. Wrap within the existing column, at a 14-point line pitch

The shared-directories count line wraps to the body width (the width its path line already spans); the part's directory
line wraps to its half; the change page's notes wrap to their half. Every wrapped line uses the house's small size at
14 points, the small line's natural pitch.

### 2. Grow rows by the lines they wrap; paginate by measured heights

A one-line row keeps its present height and hairline position; a wrapped row adds one line pitch per further line, and
the hairline follows the last line. Both registers sum the measured heights against the room a page leaves, and move a
whole row to the next half or page; a row taller than an empty half or page is refused.

### 3. Refuse only an unbreakable piece

A single part entry (`name KB KB`) wider than the body, a single directory entry (`suffix KB KB`) wider than the half,
or a single word of a change note wider than its half cannot wrap and is refused with the same code.

## Risks / Trade-offs

- A register with many wrapped rows takes more pages than it did on the fixture; the contents and page count follow the
  record as before.
- Published editions rebuilt after landing gain whatever pages their rows need; the manifest records the page count.

Rests on: `docs/research/carriers-committee-2026-12-27.md`, whose committee recommended the carrier registers this Change lets wrap.
