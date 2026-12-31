---
subject: architecture-publisher:research-part-notes
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Part notes on a plate, and a title block with a locator

A research page. It records why each part's notes, which stood only in the edition's index, are set on its plate,
where three probes set them, and what the census of every published plate measured with the Change's code against the
Change before it, its compose time included; and how the plate's foot became a drawing sheet's title block with a
locator. It decides nothing itself: the rules enter the product through the `compositions` item's Change
`set-part-notes-and-title-blocks-on-plates`, whose design repeats them as Rests on / Considered / Chosen because /
Applies to.

## Question

Can a plate in tiers carry its parts' notes, each bound to its card by a number, at no smaller type step and no worse
wiring, and can its foot say which work, which plate and which parts a reader is looking at?

## Short answer

On a third of the plates. Of the 82 published plates, 67 are drawn in tiers; 29 of them take notes, 24 in a column
beside the figure and 5 in a band under it; two columns beside the figure were never taken. None is set at a smaller
step or wires worse; three are set larger and two wire better. The other 38 keep their plate, most because the figure
beside or above the notes would set smaller type. Every plate's foot is a title block; planning takes 1.15 times the
CPU time of the Change before it.

On 2026-12-05 the design was narrowed, and the code now stands so: no page of the edition states a source path,
so a note is its part's name and details alone and the index's paragraphs name no file; the notes have one place, a
column beside the figure at the body's right, with the view's summary at its head (the paradigm of `r-05.png`); the index's facts share the edition's one foot with the work's name and the folio, set as every other
page sets its foot, instead of standing in a row of four columns of their own. The census below measured the earlier
design, which tried a band under the figure and notes carrying paths; it stays as the record of that design.

On 2026-12-06 the same reading settled what a note holds on the sample works, and the holder settled it twice. The
sample works' details are long enough that a column beside the figure cannot hold every one of them as separate
lines (Film Kit's first view: 2,368 characters across nine parts). The first settlement, made in the morning, had a
note hold the part's first detail alone, as `r-05.png` sets a part's description; it stood for a few hours and is
recorded here only as the state the holder's decision replaced.

The holder then chose the second of the three ways put to him: the second was acceptable provided each description
were shortened and made concise; and when the first detail alone was read back, the point was not to take the first
sentence only but to make each description shorter. So two rules stand; the first was replaced on 2026-12-23.

Amended 2026-12-23: the Change `grid-every-page-style` made the figure's region and the notes' column the page's, so
neither gives way to the other; a column that cannot hold a view's notes at any size the house allows takes none, the
record says so and the build warns.

- **The figure keeps the region its page gives.** Until 2026-12-23 the figure beside the notes could give up type
  and one wiring defect: beside the column it was laid out with any type step its engine offered (`steps` in
  `src/poster/compose/plates.mjs`), and it wired within one crossing or route defect of the plate's own (`wiresWithin`
  in `src/poster/compose/rank.mjs`, `WIRING_SLACK` in `notes.mjs`); the record said what it gave (`gave`). That rule
  had replaced the one that kept the plate's step and wiring, under which the figure beside the notes was offered
  only its step or a larger one, so a smaller step had never been on offer in a build.
- **A note runs its part's details on as one paragraph.** Each detail follows the one before it with the language's
  semicolon between, as a step of the explainer already reads a part's details (`detailsText` in `src/locale.mjs`,
  `detailsParagraph` in `src/poster/text.mjs`); the note's lines are set and spread as one paragraph, not one line
  per detail. It drops nothing: every detail the part states stands.

The holder's second direction was carried into the sample text: Film Kit's 131 details were rewritten shorter, keeping
every fact, from 46 characters on average to 24, and its six view summaries with them. Measured with the engine alone
(`probe-lines.mjs`), the rewrite is what lets five of the six views hold every detail: picture and overview at five
modules (38 and 37 lines), film at five (33), narration at five (32), sound at four (30), acceptance at three (36). A
note's line has room for 23 characters in a three-module column and 47 in five; the one-line floor — every detail held
to a single line and every summary to one — is the count of parts plus two, so overview (9 parts) and film (8) exceed
the column's 40 lines even then and can only be set in a widened column.

The edition builds, read on 2026-12-06 (`out-edition-20261206g` before the rewrite and the run-on notes,
`out-edition-20261206i` after both):

| Plate                                               | Before (`g`)                                   | After (`i`)                               |
| --------------------------------------------------- | ---------------------------------------------- | ----------------------------------------- |
| Film Kit                                            |                                                |                                           |
| overview                                            | first detail alone, 3 modules, 2 steps         | first detail alone, 3 modules, 2 steps    |
| film                                                | first detail alone, 3 modules, 1 step          | every detail, 5 modules, 2 steps, 1 route |
| narration                                           | none (matrix)                                  | none (matrix)                             |
| sound                                               | first detail alone, 3 modules, 1 step          | every detail, 4 modules, 1 step           |
| picture                                             | none (type)                                    | none (type)                               |
| acceptance                                          | first detail alone, 3 modules, 1 step, 1 route | every detail, 3 modules, 1 step, 1 route  |
| ETHOS                                               |                                                |                                           |
| overview, status, intent, commits, peers, structure | every detail, 3 modules                        | every detail, 3 modules                   |
| admission                                           | every detail, 3 modules, 1 route               | every detail, 3 modules, 1 route          |
| lanes                                               | every detail, 3 modules, 1 step                | every detail, 3 modules, 1 step           |
| proof, runtime, surfaces                            | none (type or wiring)                          | none (type or wiring)                     |

- **What the rewrite bought.** Film Kit's film, sound and acceptance plates now set every detail; before, they set
  each part's first alone. Sound's column widened to four modules, film's to five, so film's figure gives two steps.
- **What it could not buy.** Film Kit's overview still sets each part's first detail alone: every detail holds a
  five-module column (37 lines), but the figure left 1,074 px wide does not wire within one defect of the plate's
  own at any step, and the engine prefers the lead note in the narrow column to a figure that wires worse. An
  experiment that cut two parts' details (四 of 画面渲染's six, three of 画面门禁's five) let it hold at four
  modules, and the figure still refused for wiring. Film Kit's picture refuses every content for the figure's type at
  its smallest step, and narration is set as a matrix, which takes no notes — both are the figure's or the form's
  limit, not the text's.
- **What the run-on form changed on its own.** ETHOS's text was not rewritten, and its eight plates hold the same
  content as before at the same widths: the run-on form shortens the column only where a part states several short
  details. The proof plane refuses notes for its figure's type and keeps its summary above the figure at the full
  body width (`plate-reading-above.test.mjs`).

Whether the works' own descriptions are rewritten at their sources (`architecture-publications/publications/<work>/
<locale>/model.json`) is the holder's decision: the sample text above is a copy under `build/runtime/work/` and the
published models still carry the longer descriptions.

## What was read or measured

- The committee on a plate's elements of 2026-11-30, read directly: a part's details are 1.5 to 22.4 times as long as
  its view's summary over the 82 published views, 4.2 times at the median, and stood only in the index. Its three
  assemblies: numbered notes beside the figure, the same with a title block and a locator, and notes beside their
  cards. Its material lies in `build/runtime/work/compositions/essence/`, ignored and local to one checkout.
- A survey of how modern tools number and place call-outs, read directly from the holder's notes (`modern-tools.md`
  there), whose sources are first- and second-hand as it marks them: numbers and notes one to one as a check; a
  declared order of what is dropped when notes do not fit, recorded; notes that fill a column and flow into the next.
- Three probes on the published works, read directly from their reports and censuses: notes in a column of three to
  five modules beside the figure (18 of the 67 plates in tiers), with each part's first detail alone where all of them
  did not fit (2 more), and in a band under the figure (6 more); and a sample of the title block that was found
  good. The probes ran on the code before the Change that stopped stretching cards. Their material lies in
  `compositions/essence/notes-a1/`, ignored and local.
- The census of this Change, by the engine alone. Each of the 82 plates of the twelve published editions, from the
  census input the holder built of their pinned works (`compositions/census-input/d1eb830fd8d3`), was composed with the
  code of dev `0fc6d9db`, which holds the Change before it (`draw-every-figure-without-stretched-cards`), and with this
  Change's on it, three plates a run, each tree in turn so that both are timed under the same load, each run alone at
  low priority within two minutes. The findings and the times are of that run, after the Change was rebased onto the
  Change before it as it landed. An earlier census, on that Change's draft, had composed the plates once more after the
  rules that the review of the Change added (a line wider than its column fails the place; a content that sets the same
  notes as the one before it is not tried; a figure at a smaller step is refused; no list of paths on a plate with
  notes): every plate chose the same place and content, tried the same places for the same reasons and drew the same
  figure.
- Editions of seven works built with both trees at 1600 pixels a page, and the widths of every published plate's
  title block measured by the engine's faces; on 2026-12-01 all twelve published editions built with this Change on
  dev 0fc6d9db, after the review renamed the block's labels.

## Findings

| Measure, over 82 plates                       | Before            | The Change                                        |
| --------------------------------------------- | ----------------- | ------------------------------------------------- |
| Plates with notes                             | 0                 | 29 of the 67 in tiers                             |
| One column beside: every detail and path      |                   | 14 (6 in four modules, 8 in three)                |
| One column beside: details without paths      |                   | 6                                                 |
| One column beside: each first detail          |                   | 4                                                 |
| Two columns beside                            |                   | 0                                                 |
| A band under the figure: details / first      |                   | 3 / 2 (three columns 3, four columns 2)           |
| Kept without notes                            |                   | 53: 15 matrix, radial or spine, 34 type, 4 wiring |
| Type step smaller / larger                    |                   | 0 / 3                                             |
| Wiring worse / better                         |                   | 0 / 2                                             |
| Plates without notes that draw differently    |                   | 2, by their tiers' letters alone                  |
| Plates missing the blank gate (12 % of a box) | 46                | 45, of the 29 with notes 21 against 22            |
| Compose time, wall / CPU                      | 458.0 s / 507.5 s | 519.7 s / 582.5 s (1.13 / 1.15 times)             |
| Layouts drawn                                 | 45,261            | 58,106 (1.28 times)                               |

- **Most notes stand beside the figure.** The column of three modules is the commonest (18 plates), four modules the
  rest (6); five modules never held notes whose figure kept its step. The figure takes 74 percent of the body beside
  three modules and 66 beside four, where it took 80 or 65 without notes.
- **Two columns beside the figure were never taken.** Where a view's notes overflow one column of three modules, the
  figure in the six modules left could not keep its type step (47 tries) or wired worse (2), or the notes overflowed
  both columns (27). The place stays in the order: it costs a layout only where its notes fit.
- **The band under the figure takes plates whose figure wires worse beside the notes.** Five plates take one: the
  publisher's `layout` in both languages and DDWG's Chinese `checks`, whose summary stood above the figure, DDWG's
  English `change` and the English proxy's `handoff`; on each, the same notes in one column beside the figure wired
  worse. A band with every path failed on type 48 times: it takes a third of the body's height.
- **Less in each note brings notes to more plates.** Without the paths, 9 plates take notes that would not hold them
  with paths; with each part's first detail alone, 6 more.
- **Notes say no less than the cards.** ETHOS's English `intent` sets every detail on its cards without notes; a band
  of each part's first detail would have replaced them, and is not tried there. Its notes, with or without paths, set
  smaller type beside the figure and wire worse above a band, so it keeps its cards. ETHOS's Chinese `surfaces`, whose
  cards on dev `0fc6d9db` set every detail too, keeps them: its notes, with or without paths, overflow, set smaller
  type or wire worse.
- **Only tier marks change on plates without notes.** The publisher's two overviews, the only plates without notes
  whose tiers are labelled, draw their tiers' marks as letters; with those marks masked they draw as before.
- **No plate loses type or wiring.** Three are set larger, ETHOS's Chinese `admission` from step 0 to 1, its `commits`
  from 1 to 2 and the English proxy's `failures` from 3 to 4, where the narrower box chose another wrapping; ETHOS's
  English `status` wires with one crossing instead of two, and its Chinese `admission` with one instead of five, at
  three route defects instead of two.
- **The blank gate measures the figure's box, not the notes.** The balance gates read the figure in its own box; a
  plate with notes measures the narrower box beside them, or the shorter one above a band, and the notes that fill the
  blank beside or under the figure are not in it. A narrower or shorter box makes the layout wrap the figure anew,
  which moves its blanks: of the 29 plates, 21 miss the blank gate against 22 without notes. Six plates miss a gate
  they did not: the publisher's English `layout`, over a band, the share of its box left empty (0.107 to 0.137); the
  publisher's English `models`, ETHOS's Chinese `overview` and the Chinese proxy's `portability`, a blank band (104,
  128 and 128 points); the publisher's Chinese `page` and ETHOS's Chinese `commits`, holes (0.488 and 0.431 of the
  box). Eight no longer miss one: the publisher's English `models` its holes, of those six; the publisher's Chinese
  `layout`, DDWG's English `change` and the English proxy's `failures` and `handoff` their blank band, ETHOS's Chinese
  `admission` its blank band and its empty share, DDWG's Chinese `checks` its empty share, ETHOS's Chinese `peers` its
  holes. The blank inside a figure's own box stays open; the notes fill the blank beside and under it.
- **Why the rest keep their plate.** The last place tried failed on type for 34 plates and on wiring for 4: a figure
  already tight in its box.
- **The two plates whose band the Change before this one withdrew.** DDWG's Chinese `checks` takes a band of three
  columns, every detail without paths, at its step 0, the hub at the figure's foot; its largest blank falls from 0.125
  of its box to 0.114. Film Kit's English `film` keeps its plate: its notes, with or without paths, fit no place, and
  its parts' first details alone wire worse beside the figure and above a band, so it keeps step 0 and its largest
  blank of 0.170.
- **The title block holds every published plate.** With the plate's number among how many and its title as one
  field, the twelve published editions built with this Change on dev 0fc6d9db, none refused. The widest block is
  ETHOS's English `overview`: the engine's faces estimate it at 1506 points against the body's 1504, and Typst sets it
  within the body, so its margin is a few points at most. A separate field for the sheet's number, as the probe's
  sample set it, left no room for a locator on 5 plates when measured on 2026-11-30.

## Compose time

Each place tried lays out one figure at most, at the plate's type step or a larger one, and only where its notes fit;
the boxes of one width and height are laid out once for all the contents tried. Most of the added time is the tries
that fail: the 38 plates in tiers that keep their plate added 44.0 of the 75.0 seconds of CPU, DDWG's Chinese `checks`
9.9 for three failed tries and the one taken, the publisher's Chinese `files` 5.3 for eight that failed. A box
narrower and no taller than one whose figure could not keep its step cannot keep it either, so a later try in such a
box could be answered without a layout; this was not done, since it rests on every box being laid out from the same
compositions, which no test holds. The times are of the run that composed both trees in turn, three plates a run,
while the host's load stood near 15 and above; only the ratio of the two trees is comparable, not their seconds.

## What was compared

- **Weighing every place and taking the best figure**, as the first probe did. It lays out every place's figure for
  every plate; the declared order lays out one at most for each place tried and says why each earlier place was not
  taken.
- **The number in the card's existing line.** It costs no mark, but a name line that is the card's widest widens the
  card; discs on the cards' corners, as the sample set them, were agreed to.
- **A disc that grows with the type step**, as the probe drew it. One size on every plate reads as one mark, as the
  numbered call-outs of reference architectures are drawn.
- **The first detail at once where all do not fit**, as the probe did. Dropping the paths first keeps every detail on
  9 plates that the first detail alone would have cut short.
- **One bound for the column and the band, a gutter above the key.** It cost the AIGW `authority` plate its paths; the
  column beside ends where the figure ends, and the band, which runs the width of the key, keeps a gutter above it.
- **The locator as the parts in the model's order**, the sample's row of squares, which names nothing; the overview's
  figure in small blocks, which no model draws of its parts; the parts by declared tiers, which few views declare.
  Grouped under the number of the first plate that draws them, the squares say where a reader meets each part.

## What follows for the product, and where it applies

Amended 2026-12-23: the Change `grid-every-page-style` replaced the places the notes were tried in: they stand in the one column beside the figure,
in smaller type where it needs it, and the cards never set details in their place.

- Plates drawn in tiers; a matrix, a radial figure or a spine keeps its figure without notes. The one place, its
  modules and the notes' type stand once (`src/poster/compose/notes.mjs`); the title block's words in each language
  stand in the edition's words (`src/plates/words.mjs`). A note holds its part's details and no path, since no page
  states one (2026-12-05); the index's paragraphs and the reading's column state none either, and a figure
  no longer gives up width for a list of files. The short statement is in the
  [compositions reference](../reference/compositions.md#the-words-beside-the-figure) and the
  [operations reference](../reference/operations.md).
- A note's details are set as a card's are: in Chinese, every line but a detail's last is spread to one measure
  (`src/poster/spread.mjs`, one rule for both). With notes on a plate, its tiers carry capital letters and its parts
  numbers, as a drawing sheet marks its zones and its items; the letters stand on every plate in tiers, with notes or
  without.
- Notes beside each card inside the figure, the committee's third assembly, would join the cards' boxes in the
  layout, not this module.

## What is not established

- No person has looked at every plate with notes; the census reads the engine's plates, and the twelve editions
  built on 2026-12-01 were not read page by page.
- Whether a plate with notes reads as a page shown while someone speaks or as a report page is a judgement for the owner;
  the probe's samples were seen by the owner and the holder.
- The locator was read at 1600 pixels on the built pages; its legibility on a projected screen was not tested.
- diagram-design, a drawing skill the probes read, refuses numbered call-outs with a key and counts title blocks as
  decoration; both were chosen, and the Change's design records the dissent.

## Record

2026-12-01. The census, the builds and this page were made by the agent that implemented the Change, under the
holder's brief; the decisions they rest on are those of the owner and the holder, as the Change's design records. The
working material lies in `build/runtime/work/part-notes-20261130/`, ignored and local to one checkout: the census
records and summary in `run/c82/` and, after the two rules on two columns and on first details, the Change's
records in `run/c82n/`, with the notes spread and the tiers lettered, both trees again in `run/c82L/`, and after the
review's rules the Change's records in `run/c82R/`; on dev 0fc6d9db both trees again in `run/rebase/run/c82/`, whose
records this page's numbers come from; the builds in `out/builds/`, the twelve on dev 0fc6d9db in `out/builds/copy/`.
