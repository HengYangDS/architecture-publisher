## Context

The queue item `page` (see [the product contract](../../../../docs/product-contract.md), clause `page`) asks one page,
for a reader who questions and checks, that shares the editions' question, claim, terms, pin and plates' numbers,
gives each view and part a stable address, is checked against the model, opens with an overview drawn from the
model's statement and is titled with the model's question. Its weight is measured on the published works.

What the publisher does today (`src/map/explainer.mjs`, `src/map/guide.mjs`, `src/build.mjs`):

- A generated page is an Archify explainer draft: `# <model.question>`, the summary, the reason list of up to four
  views, `@answer scope`, `@meta` with the model's pin, `@source` lines and one panel per view (`{#view-<id>}`)
  with its architecture diagram and steps. It does not draw `model.overview` at all; parts appear only as steps of
  a view, with no address of their own.
- A guide page is the author's draft delivered as written: the author's title, the author's `@meta` (no pin unless
  the author wrote one), the author's panels. The plan's views are not part of it.
- Nothing reads the delivered page back and compares it with the model.

What the model states (`src/model/schema.json`): `question`, `summary`, and an optional `overview` — `claim`, `lead`,
`course` (steps, each a label or a part with a note, a text, stations or forks, and a view; lines, parallel
stretches, spurs and passes) and `blocks` after the course (a further course, a list of term and text pairs, a table,
a group of lists, a text; each may name a view). All twelve published works state an overview.

What Archify 3.3.5 offers (`renderers/archify/supply/explainer/parse.mjs`): thirteen block types. The twelve
published pages use nine; `metric`, `diff`, `image` and `snippet` are unused, and each serves content the model's
statement does not carry (a value with a limit, a diff, an image, a code excerpt). The overview the statement carries
is content Archify's `steps`, `facts`, `comparison`, `prose` and `list` blocks draw. The census and what it does not
establish are in [what Archify offers](../../../../docs/research/archify-page-offers.md); the weight of the
published pages is in [page weight](../../../../docs/research/page-weight.md).

The plates' numbers come from `composePlates` (`src/build.mjs`), which the page's start in a build today runs
beside. The page needs the numbers in its draft, so a build lays out the plates before it starts the page.

## Goals / Non-Goals

**Goals:**

- One spine, owned by one module, for every page: title, conclusion, overview drawn from the statement, index of
  views and parts.
- Guide pages composed as the spine followed by the guide as written, with Archify's writing checks on the author's
  draft and the model's pin on the page.
- The delivered page checked against the model, refused with `page_model_mismatch` when it fails.
- The research record: Archify's offers against the published pages' use, the weight measured again, the contract
  Outputs paragraph amended.

**Non-Goals:**

- Taking up `metric`, `diff`, `image` or `snippet`: the statement carries none of their content.
- Changing the plates, the model schema or the vendored Archify.
- A guide without a title line or with panels that state their own repository pin: the first is read as the guide's
  own heading when it has one, the second is already refused.

## Decisions

**One module owns the spine: `src/map/page-spine.mjs`.** It draws the overview panels and the index from the model,
chooses the spine's ids from one namespace and checks the delivered HTML against the model. The generated draft
(`explainerDraft`) and the guide's composed draft (`guideWithSpine`) both call it, so the two carriers cannot
differ. The text helpers (`text`, `quoted`, `plain`) move there from `explainer.mjs`, which imports them, so the two
modules do not import each other.

**The overview is panels from the statement.** The claim is one panel `{#overview}`: the lead, the course text and
the course as `@steps` (one row per step: its name, the plate number of the view it names as a link, and its note,
text, stations and forks as the step's detail), then the course's lines, parallel stretches, spurs and passes as
`@facts` rows. Each block the statement states after the course is one panel in its order (`{#overview-1}` onward,
titled with the block's title and the plate number of the view it names). A further course is `@steps` with its
stations and `@facts` for its pass and aside; a list is `@facts` (term and text); a table is a `@comparison`; a group
is `@facts` rows under each of its lists' titles as prose; a text is prose. Every plate number is a link to the
view's address.

**The index is one panel `{#index}`.** Two `@comparison` blocks: the views (the view's heading, its plate number as a
link when the build numbers it) and the parts (the part's label, its kind, and the plate numbers of the views that
draw it). On a generated page the view's panel owns `{#view-<id>}` and the index row links to it; on a guide page
the index row itself carries `{#view-<id>}`. Every part's row carries `{#part-<id>}` on both.

**The guide is composed, not rewritten.** `guideWithSpine` reads the author's draft as the same kinds of lines
Archify does: the first `#` line, the lines before the first `##` panel (the introduction and the reason list, and
the header directives), and the rest unchanged. It emits the spine's head, the author's reasons beside the
conclusion, `@answer` with the model's scope sentence followed by the author's scope when the author wrote one,
`@meta` with the author's own fields and a last `@meta` naming the model's locale and pin, the author's `@source`
lines, the overview and index panels, the author's heading as a panel `{#guide}` holding the introduction, and the
author's panels. Archify's writing checks run on the author's draft as staged, at the quality's level; the composed
page is delivered with `--writing off`, as a generated page is. Ids the spine would take from the author are
suffixed.

**The check reads the delivered bytes, not the draft.** After Archify writes the page, `checkPageModel` reads the
HTML: the `<h1>` text is the model's question and `<meta name="description">` its summary; when an overview is
stated, the panel `{#overview}` is titled with its claim; every view and part address is an element id; each plate
number is a link to its view's address; and when the model names a repository and Archify verified the sources, the
sources show the revision. A failure is refused with `page_model_mismatch`, each failed check a problem. The check
runs on kept answers too, so a page kept by the answer cache is not delivered unchecked.

**The plates' numbers reach the page by ordering the build.** In `src/build.mjs`, `composePlates` runs before the
page starts within `withStripLength`'s final pass, so `plateNumbers` exists when the page is started; a page built
without the plates (`media` without `plates`, or a scaffold) carries no plate numbers and its index and overview
omit them. The page still runs beside the plates' typesetting.

**The weight clause is measured, not enforced by a new gate.** Archify 3.3.5 stores each distinct dependency once by
content hash (`manifest.dependencies` against `dependencyContents`); the re-measurement on the twelve published
works records the bytes and distinct files each page carries. No publisher check is added for weight; the research
page records what was measured.

## Risks / Trade-offs

- A guide's introduction becomes a prose block inside the guide panel; three of the twelve guides' introductions
  would fail Archify's paragraph-length check if checked there, which is why the checks run on the author's draft
  and not the composed page.
- Ordering the plates before the page removes the page's start beside the plates' layout; the build saves that time
  again while the plates are typeset.
- A guide whose author already wrote a panel `#overview` or a view address keeps that id; the spine's address is
  suffixed, so the address is stable for the work but may differ from a generated page's.
- A model without an overview has no overview panel; its page opens with the conclusion and the index.

## Migration Plan

None. Rollback is the revert of this Change's commit. The twelve published works are rebuilt after the Change
lands to measure the page, in the docs-only follow-up Change that records the census and ticks the item; their
sources do not change.

## Rests on

`docs/research/page-weight.md`, `docs/research/archify-page-offers.md`.

## Review

One independent review of commit `2882320a` before archive produced seven findings; each is answered in code, in
tests, or here.

- The summary read-back decoded the description attribute's entities and then stripped tags as markup, so a summary
  holding `<` or `>` was refused. `checkPageModel` compares the decoded attribute, as text, with the escaped
  summary; `tests/page-spine.test.mjs` delivers such a page and reads it back.
- A guide of a model with no scope, limits or editors set `@answer scope="."`. Empty scope texts are dropped before
  `sentences`, so the directive is omitted or holds only the author's own scope.
- A generated page restarted on every `withStripLength` pass because the condition tested `!guide`. `pageStartsAgain`
  in `src/map/page-run.mjs` decides for both carriers from the plate numbers alone, and the build calls it. The
  predicate is unit-tested; no cheap fixture was found whose plates lose their notes at the longest strip length, so
  a multi-pass build is not covered end to end.
- A view heading holding `]` became a broken link label, since Archify ends a label at the first `]`; `link` in
  `page-spine.mjs` sets such a heading plain in the index and the reasons list.
- The test gaps the review named are filled for the summary, the scope-less guide, the bracket heading, a read-back
  under an author-colliding `{#overview}`, and the restart predicate. A delivered guide page carrying plate numbers
  is still covered only by the composition units and the guide build's run count.
- The plate link and the page summary are each written once (`plateLink`, `pageSummary`).
- A guide page costs two Archify runs: validation of the author's draft, then delivery of the composed page. This is
  the price of checking the author's own writing before composition.
