## Context

`_history-page` sets `lane-height = min(24pt, max(3pt, 180pt / families.len()))`. A work with 25 families (aigw-client)
gets 7.2-point lanes and one with 53 (filmkit) 3.4-point lanes, so the 11-point family labels overlap and the lanes
read as one block. The history page's fit requirement refuses labels wider than their band, but nothing holds the lane
pitch.

## Goals / Non-Goals

**Goals:**

- A lane stands at least 15 points high, so its label and stems stay legible.
- When the fine families exceed the band at that pitch, lanes group by the release's series and the page states the
  number of lanes it draws.
- More series than the band holds is refused with `plates_history_page_too_long`.

**Non-Goals:**

- Changing the releases, the scale, the list, the marks or the date axis.

## Decisions

### 1. Twelve lanes at fifteen points

The band is 180 points and a lane's least pitch is 15 points, so twelve lanes fit. `MAX_FAMILY_LANES = 12` lives in
`carrier-rules.mjs` beside the other carrier thresholds; the house keeps the same 180-point band and 15-point least.

### 2. Group by series above twelve families

A family is the release name without its trailing number (`v0.53` for `v0.53.0`). Its series is the family before
its first point (`v0`), or the whole family when it has no point. When the fine families number at most twelve they
are the lanes; above twelve each row's lane is its series. Same-day slots are computed after the grouping, and the
answer's family count is the number of lanes drawn.

### 3. Refuse lanes the band cannot hold

When the series still give more lanes than the band holds at 15 points, the page is refused with
`plates_history_page_too_long` rather than shrinking the pitch.

## Risks / Trade-offs

- A work of many minor versions shows one series lane instead of a lane per minor; the list still names every release,
  and the answer states the lane count.
- Works whose release names have no common series above twelve families are refused rather than drawn illegibly.

Rests on: `docs/research/carriers-committee-2026-12-27.md`, whose committee set the history page's family lanes.
