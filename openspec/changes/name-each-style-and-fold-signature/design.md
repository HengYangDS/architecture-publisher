# Design

## Context

Rests on: `docs/research/palettes-and-styles.md`.

`src/house.json` holds the page styles under `styles.<name>`; each carries its name in two languages (`name.zh-CN`,
`name.en`). The feet are rendered per style: the title block (`_title-block`, register and drawing), the line foot
(`plates-foot`, monograph and the retired signature), the Swiss foot (`_swiss-page`), the notebook foot
(`_notebook-page`) and the terminal status bar (`_terminal-page`).

The hand pen (`strokeShapes` in `src/poster/lines/pen.mjs`, drawing `run.parts`) wobbles each straight stretch of a
wire. `strokes()` in `src/poster/lines/strokes.mjs` pushed a part for each straight stretch and for each bridge arch,
but not for the rounded bend (`Q`), so every corner of a hand-drawn wire was left undrawn.

`signature` overrode only `faces.display`, `page.titleWeight`, `page.foot`, `page.unverified`, `figure.lift` and
`ink.dye`; its page and figure were register's. The owner's ruling of 2026-12-26 17:50: fold signature's practices into
register and retire signature; 本色 is designed anew later.

## Goals / Non-Goals

**Goals:**

- Every page style prints its own name where its page states its facts, from one source.
- A hand-drawn wire closes every rounded corner.
- Register carries signature's practices: the reading column's table, the foot's count of what the work does not
  vouch for, semibold titles in the display face, and figures that do not lift.
- `signature` and the one-ink palette treatment leave the house cleanly.

**Non-Goals:**

- Designing 本色 anew; this Change states no look for it and records the plan for it in the roadmap.
- Changing any other style's look beyond the added name.

## Decisions

1. **One source for the style name.** The house's `styles.<name>.name` is the only statement of a style's name. The
   plates' words gain a `style` label in the five languages (样式, 樣式, Style, Estilo, 스타일). A plate prints the
   house's name for the model's language where it has one (Chinese for `zh-CN` and `zh-TW`, English for `es` and `ko`),
   else the English name. The plates' record carries the name to the page.
2. **The name stands where each style states its facts.** A register plate sets it in the page's top right corner:
   the plates' word for a style in tracked capitals, then the house's name in the display face, on the title's
   baseline, right-aligned at the margin, and under it on the lead's baseline what the plate cannot verify at the pin,
   in the accent when there is any. The other styles state it in their feet: a fact at the end of the line foot, a
   word in the Swiss and notebook feet, and a piece of the terminal status bar. The title block is already as wide as
   the body in works with many plates (ETHOS needs 1441 pt of 1504 pt before this Change), so a cell there would
   refuse the work; the owner's direction of 2026-12-27 06:26 asked for the whole page's top right corner, designed
   for it. The question and its back link keep clear of the count's line: a back link that reaches it gives way to the
   overview's word or is left out, and a question that reaches it is refused as `plates_text_wider`. One house-wide
   line was rejected: each style's page is where it states its facts.
3. **The bend is a part of the hand-drawn stroke.** `strokes()` pushes the rounded bend, sampled from its quadratic
   at four steps, into `parts`; the hand pen wobbles it as it wobbles a stretch. The bend's first and last points are
   the stretches' own ends, so the corner closes with no gap. The exact path (`run.d`) is unchanged.
4. **Register takes the signature practices by its own tokens.** `styles.register` names the display face Source Sans
   3 (so the semibold exists), `page.titleWeight: 600`, `page.unverified: true` and `figure.lift: false`. Register
   keeps its title-block foot, the richer of the two feet, and its corner mark states the count of what the work does
   not vouch for beneath the style's name, as the line foot already states it.
5. **Signature is retired at its owner.** Remove `styles.signature`, the `ink` branch of `style.mjs` and `inkTokens`
   in `src/model/palette.mjs` (only signature used them), and the style list entries in `docs/reference/model.md`,
   `src/refusal.json` and the references generated from them. The specs remove the one-ink requirements and restate
   the verification ones for register. `docs/roadmap.md` records that 本色 is to be designed anew.

## Risks / Trade-offs

- Register is the style of all twelve published works (none names a style). Its corner mark narrows the lead's line:
  a plate whose question reaches the mark is refused as `plates_text_wider`; the samples of both languages must be
  rebuilt before acceptance.
- Removing `ink.dye` touches palette tests; a custom palette must keep working without it.
