## Context

`archpub migrate` splits a version 1 to 4 model's look — its palette, page style and each kind's icon — into
`style.json` beside the written model. When the model states none of them, `splitLook` returns no style and the
command writes no style file; it refuses an existing `style.json` only when it would write one. The model
reference says the migration moves a look a version 3 or 4 model stated into `style.json`; the how-to guide says
the command writes the style file without that condition.

## Goals / Non-Goals

Goals: the how-to guide agrees with the command. Non-goals: changing the migration or the model reference.

## Decisions

- Name the condition in the how-to sentence: the style file is written when the model stated a look of its own.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the page.
