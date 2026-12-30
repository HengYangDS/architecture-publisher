## Context

`docs/reference/design.md` is the reference for the design system's tokens. Its Colour paragraph was written on
2026-12-10 and names roles the source does not hold. The source holds:

- a palette's roles: `ground`, `ink`, `dye` (four steps, newest to oldest) and `accent`, which defaults to the
  oldest dye (`src/model/style.schema.json`, `src/model/palette.mjs` `resolvePalette`);
- the page roles `paper`, `ink`, `green`, `mid`, `soft`, `rule` and `ochre`, and the figure roles `card`,
  `cardStroke`, `outside`, `outsideStroke`, `outsideMark`, `boundary`, `retired`, `tint` and `shadow`, which
  `derive` mixes from a palette's roles; `src/house.json` states the house's values under `palette` and `figure`
  and its eight built-in palettes under `palettes`.

## Goals / Non-Goals

Goals: the paragraph names the roles the source holds and where their values stand. Non-goals: changing any
token, renderer, schema or test, or the page's other paragraphs.

## Decisions

- List the palette's own roles, then the roles the house derives from them, naming the module that derives them.
- State that a work's own palette carries its colours in its style file, since `style.schema.json` admits one.

## Risks / Trade-offs

The paragraph is prose read by people; `npm run check:docs` and the docs-objective-prose test decide the page
itself and the listed names are those of `src/house.json` and `src/model/palette.mjs` as read on 2026-12-31.
