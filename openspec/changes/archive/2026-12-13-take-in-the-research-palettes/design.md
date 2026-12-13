# Design: take in the research palettes

## Context

The queue item `palettes-and-styles`, queued on 2026-11-19 from the owner's asks, says that the built-in palettes
take in those the research of 2026-11-13 held to the print rules. That research drew twelve palettes, each with a
ground, an ink, three dye steps and an accent, and named for each a dated source and a story; it is recorded in
[the figure prototypes](../../../../docs/research/figure-prototypes.md), with the drawing of all sixteen. The committee
of the same day kept the twelve out of the house, for two reasons: some were too close to the built-in palettes, and
in some the hue jumped from step to step and read as a category.

Two things have changed since. On 2026-12-09 the age bands became four, so a palette's dye has four steps, and the
rules (`src/model/palette.mjs`) gained a bound on the dye's hue: no two coloured steps more than 60° apart. The
house's own palettes were given their fourth step in the same commit. This Change turns the committee's two reasons
into the two measures below: the rules for the hue, and the distance the house already accepts for closeness.

## Goals / Non-Goals

**Goals:**

- The house takes in every research palette that passes the rules and is no closer to another palette than indigo
  is to soot, as many as can be taken in together.
- Each palette taken in keeps the research's colours wherever four steps allow it, and its names.
- No palette a model names today, and no work's plate, changes.

**Non-Goals:**

- The other two parts of `palettes-and-styles`: the style moving beside the model, and the further styles.
- Changing a research colour to bring a palette left out within the rules or the distance; each is still an
  example of an author's own, as the committee of 2026-11-13 kept it.

## Decisions

### The fourth step: the research's ends, the middles between them

Each palette keeps the research's ground, ink, accent, newest dye and oldest dye. Its two middle steps are a third and
two thirds of the way from the newest to the oldest in OKLab, each channel rounded to its nearest sRGB level as
`src/model/palette.mjs` rounds a mixed colour. The research's own middle step is not kept.

On 2026-12-09 the house kept every built-in palette's two ends. Soot's middle steps are OKLab thirds of its ends to
within one level of one channel (`#9ea1a4`, `#6a6d71` against `#9ea1a4`, `#6a6d70`); persimmon's are within three
levels; patina's lie up to eleven levels off them; indigo kept its research middle and added a step after it.

| The way                                                                   | The rules refuse | Why                                                                                                                                         |
| ------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| One step on past the oldest, no darker than the ink (`archpub migrate`'s) | 7 of 11          | The floor at the ink turns the step toward the ink's hue; the hue bound refuses seven, and aonibi's step also has chroma 0.138 (bound 0.08) |
| Keep the research's middle and add one before the oldest (indigo's)       | 11 of 11         | Two steps of at least 0.12 lightness need 0.24 between the middle and the oldest; the research leaves 0.18 to 0.21                          |
| Thirds between the ends                                                   | 3 of 11          | Below                                                                                                                                       |
| One step past the oldest along its own hue                                | Not measured     | The oldest step, which is also the plates' `green` token, would be a derived colour and no longer the research's                            |

### Closeness: no nearer than indigo is to soot

Two palettes are compared by the mean OKLab distance between their corresponding colours over the four dye steps and
the accent, each palette in its four-step form derived as above, the palettes left out included. The ground and the
ink are left out: the rules hold both near neutral, and the measure compares what a plate colours by age and by
accent. The house's closest pair is indigo and soot, at 0.0549, and the house
accepts them; a palette taken in is at least that far from every built-in palette and from every other palette taken
in. Of the subsets that meet this, one is the largest, and it is taken in whole.

| Palette    | The rules      | Nearest palettes                    | Taken in                                |
| ---------- | -------------- | ----------------------------------- | --------------------------------------- |
| sappan     | Pass           | gromwell 0.0438, chestnut 0.0532    | No: too close to two palettes that are  |
| gromwell   | Pass           | sappan 0.0438, lavender 0.0619      | Yes                                     |
| lavender   | Pass           | sappan 0.0561, gromwell 0.0619      | Yes                                     |
| chestnut   | Pass           | sappan 0.0532, persimmon 0.0623     | Yes                                     |
| gosling    | Pass           | persimmon 0.0523, verdeterra 0.0627 | No: too close to persimmon              |
| mist       | Pass           | patina 0.0483, verdeterra 0.0683    | No: too close to patina                 |
| celadon    | Dye step 0.119 | Not compared                        | No: its ends are too close in lightness |
| kariyasu   | Pass           | verdeterra 0.0523, persimmon 0.0608 | Yes; verdeterra is not taken in         |
| verdeterra | Pass           | persimmon 0.0449, kariyasu 0.0523   | No: too close to persimmon              |
| grape      | Hue spread 77° | Not compared                        | No: its ends' hues are too far apart    |
| aonibi     | Hue spread 76° | Not compared                        | No: its ends' hues are too far apart    |

The twelfth research palette, bronze, has patina's ground, ink and accent, and is the built-in `patina` already.
With the four taken in, the house's closest pair is still indigo and soot; the nearest the four come to any palette
is 0.0608 (kariyasu and persimmon).

The measure is a decision of this Change, not a product rule: a model's own palette is not held to it. It is not
coded as a test, which would need a second OKLab conversion or a new export from `src/model/palette.mjs` for one
check; the numbers above were computed on 2026-12-14 with the conversion and rounding of `src/model/palette.mjs`,
and every palette taken in is held to the rules by the suite's existing test that every built-in palette passes them.

### Two works draw research palettes as their own

The publications' `dev` at `c2de9ae` has two works whose palettes are research palettes stated as their own, each
with the fourth step `archpub migrate` gave it: filmkit draws sappan, and openai-responses-proxy draws chestnut,
whose fourth step is its ink. This Change changes neither. The built-in `chestnut` differs from
openai-responses-proxy's in its two middle steps and its oldest, which is the research's `#673e36` rather than the
ink; a work that names `chestnut` draws the house's, as every built-in palette's oldest step is a colour of its own
and not its ink. Whether a work names a built-in palette is its author's choice.

### Names, from the research

Each palette keeps the research's key and its Chinese name: 紫根 `gromwell`, 薰衣 `lavender`, 栗壳 `chestnut` and 刈安
`kariyasu`. Its English name is its key, as every built-in palette's is, so the research's Chestnut Lacquer is
Chestnut. Its `colours` line, which the model reference prints, says in one sentence what the research's story says
of its dye and accent, as the four built-in lines do; chestnut's names the lacquer. 刈安 is the Japanese name of the dye grass the Engishiki grades
the colour by; it has no common Chinese name that could be verified on 2026-12-14, so the research's name stands.

| Key      | Source                                 | Colours                                                              |
| -------- | -------------------------------------- | -------------------------------------------------------------------- |
| gromwell | 延喜式 縫殿寮                          | Gromwell-root purples, with a haze-wood gold accent.                 |
| lavender | Werner's Nomenclature of Colours, 1821 | The purples of Werner's Nomenclature, with a verdigris green accent. |
| chestnut | 髹飾錄 質色第三                        | Red-black lacquer browns, with a sunken green lacquer accent.        |
| kariyasu | 延喜式 縫殿寮                          | Kariyasu yellows that age to green, with a deep indigo accent.       |

### The requirement names the house's list

The requirement "Plates palette" named the four built-in palettes. It now says a model names one of the house's
built-in palettes; the schema, the refusal of an unknown name, the model reference and the agent Skill already read
the list from `src/house.json`, so the house file is the list's one source. The scenario of "Custom palette contrast"
that held all four built-in palettes to the rules holds every one the house lists.

## Review

The whole change, `014f08fc..e2fff381`, was read on 2026-12-14 by a reviewer that had not seen it. It recomputed the
four palettes' colours, the distances, the rule failures, the largest set and the precedents, and found them as
stated. Its findings, and how each is answered:

| Finding                                                                                                                                                                                 | Answer                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| The scenario "The built-in palettes" under "Custom palette contrast" still said all four pass, and repeated the new sentence of "Plates palette"                                        | The scenario stays where it is and says every one the house lists passes; "Plates palette" no longer states it |
| Pre-existing: the scenarios of "Custom palette contrast" and "Custom palette dyes" cited `/edition/palette/ink` and `/edition/palette/dye/2`, which the retired `edition` no longer has | Each cites where the loader reports it today, `/palette/ink` and `/palette/dye/3`, read on 2026-12-14          |
| The changelog read as if every palette that passes both tests was taken in                                                                                                              | It names the largest set                                                                                       |
| The closeness table did not say that the palettes left out were compared in their derived form                                                                                          | Said under "Closeness"                                                                                         |
| The reason for leaving out the ground and the ink was loose: some grounds are visibly tinted                                                                                            | Restated as what the measure compares                                                                          |
| A dangling "since" in the proposal                                                                                                                                                      | Reworded                                                                                                       |
| The delta rewords the requirement's sentence on `archpub migrate`                                                                                                                       | The sentence is the requirement's own again, word for word                                                     |
| Pre-existing: the problems record (`tests/fixtures/model-problems.json`) states the list of names                                                                                       | Kept: the record holds each refusal's exact words so that a change to one shows, as this one does              |

## Outside this Change

`archpub migrate` gives a version 3 model's own three-step palette its fourth step one step on past the oldest, no
darker than the ink, and then validates the model it would write. Where that step turns the dye's hue past 60°, as it
does for seven of the eleven palettes above, the command refuses the model rather than writing it, and the author
states the fourth step. No file is written wrong; whether migrate should derive the step as this Change does is a
question for the item that next changes the model's format.

## Risks / Trade-offs

- A palette's names, in Chinese and English, go into each delivery's manifest and the model reference. 刈安 is a
  Japanese word, as 反物 was when the committee of 2026-11-13 renamed it.
- The middle steps are derived, not researched. A plate in each palette shows whether the four steps read as one
  colour ageing; until then that is unproved.
