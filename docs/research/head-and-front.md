---
subject: architecture-publisher:research-head-and-front
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Two editions refused: the head's answer and the front page

A research page. It records why the publisher's development code refused two published editions that release 0.19.0
typesets, what a committee of three seats found when it read both, what Typst measured afterwards, and what the fix
measured on every published work. It decides nothing itself: the rules enter the product through the `compositions`
item's Change `typeset-every-published-work`, whose design repeats them as Rests on / Considered / Chosen because /
Applies to.

## Question

Why did dev's code refuse two of the twelve published editions, which 0.19.0 typesets, and what should a plate and the
contents' first page do instead, so that a placement the publisher chose is never one it cannot set?

## Short answer

The planner put a summary in a plate's head without measuring it there, and the English reading note on the contents'
first page grew from three lines to four. The head now holds a summary only where the engine's lines fit it, measured
as Typst sets the title, the question and the line back; elsewhere the plate takes the better of the summary above the
figure and the summary beside it, by the planner's own order. The English note says the same in three lines again. Built with the fix, all twelve published editions typeset.

## What was read or measured

- The two refusals, from a build of the twelve published works with dev's code (35b8ca5c) on 2026-11-29, read
  directly: the English DDWG edition, `edition_front_too_long`, the overview's entry, the scope, the limits and the
  reading note 720 points tall where the page holds 714; the English edition of Architecture Publisher, pinned at
  v0.22.0, `edition_reading_too_long` for its plate "Files at the pinned revision". Release 0.19.0 built both editions
  the same night.
- The files plate, measured by the planner on the current model (crossings, route defects, type step, a larger step
  setting larger type): at the full width with the summary in the head 1, 1, step 2; with the summary above a shorter
  figure 1, 2, step 1; beside a figure of 80 percent 1, 2, step 0, which is 0.19.0's choice. The summary takes six
  lines at the measure of a summary above, and the head holds three. Five other plates of the published works put
  their summary in the head and typeset.
- The reading note, set by Typst 0.15.1 alone as the first page sets it (Source Serif 4 at 18 points on a 27-point
  pitch, justified, 724 points wide, with the DDWG edition's page name): in English 0.19.0's note takes three lines and
  dev's four, one pitch of 27 points, which is the whole overrun (720 less 27 is 693, under 714); with "gives its"
  for dev's "states each component's" it takes three, with room for two more words. In Chinese both take two lines.
  The house class's code for the first page did not change between 0.19.0 and dev.
- The head's place, set by Typst for a Chinese question with Latin letters: the question 350.95 points wide, as the
  engine now measures it; the engine's earlier measure, which set the whole question in the CJK face, gave 353.76.
- The twelve published editions built with the fix (2026-11-29, under one ticket): all twelve typeset. Their 82
  plates planned with dev's code and with the fix (a census of the plans, light): one plate moves, the files plate,
  from a head it could not set, at step 2, to above its figure at step 1, with one route defect more, and it misses
  the blank gate there; no other plate changes.

## Findings

The committee met on 2026-11-29: three seats, agents each alone on the same brief, which gave the measures above,
except Typst's, and the owner's standing words on blank space, fidelity, shrinking text and designs that call on a
person.

- **The head.** All three: the head is a candidate only where the summary fits it, and a plate is never refused for a
  head the planner chose. On where the summary goes instead they split: one seat chose beside, taking the smaller type
  step as better; one could not tell; one took the larger step as better, as the planner ranks.
- **The front page.** All three: the overrun is the publisher's own text, since the work's words did not change, and
  the work's author is not asked to cut. They advised shortening the note in every language. Typst's measure, taken
  after them, found only the English note a line longer, so only it changes.
- **Before a release.** All three: every published work is built with the release's code, and a refusal stops the
  release and goes to the owner of the rule that refused, never to smaller type.

## What was compared

| Where a summary the head cannot hold goes | For                                                       | Against                                                        |
| ----------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| Refused, as dev did                       | text is never shrunk or moved silently                    | calls on the work's author for a choice the planner made       |
| Beside, as 0.19.0 did                     | the figure keeps its full height                          | the smallest type of the three on the files plate              |
| The better of above and beside            | the planner's one order decides, as it does for any plate | the files plate takes one route defect more than at full width |

## What follows

The planner measures the head as the house class lays it, with every width as Typst sets it, and hands its lines to
the page; where they do not fit, the plate takes the better of above and beside by crossings, route defects, the blank
gate where the plan weighs it, and type step. The English reading note takes three lines on the first page, as 0.19.0's
did. This applies to every plate whose figure keeps the full body, and to the first page of every English edition.

## What is not established

- The seats were agents reading a brief, not people reading pages.
- The note has room for two more English words at the DDWG edition's first page; a work whose own blocks fill that
  page more is refused, as before, and found by the build of every published work before a release.
- The planner wraps a head's summary greedily, without hyphens, where Typst justifies and hyphenates: a summary Typst
  could set in three lines may be planned at four and set above or beside instead.

## Record

2026-11-29, the publisher's maintainer, an agent under the owner's delegation. The working material, the brief, the
seats' readings, the Typst probe and the builds, lies in the ignored local directory
`build/runtime/work/typeset-regressions-20261129`.
