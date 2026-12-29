---
subject: architecture-publisher:research-archify-page-offers
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# What Archify's page offers, and what the published pages use

A research page. It records the census of Archify 3.3.5's block types on the twelve published pages, what each type
the pages leave unused serves, and what the Change `give-the-page-the-models-spine` takes up of them. It decides
nothing; the decisions are in that Change's design.

## Question

The queue item `page` asks that the page be measured against what Archify offers, and that what it leaves unused be
taken up. What does Archify 3.3.5's explainer parse as a block, which of those types do the twelve published pages
use, and what does each unused type serve?

## Short answer

Archify 3.3.5 parses thirteen block types. The twelve published pages use nine — `prose`, `diagram`, `steps`,
`facts`, `comparison`, `callout`, `code`, `list` and `chart` — in 603 blocks, and the twelve rebuilt with the spine
on 2026-12-21 use the same nine in 805 blocks. The four unused types are `metric`, `diff`, `image` and `snippet`:
a value against a limit, a before-and-after diff, an image, and a literal code excerpt. The model's statement
carries none of the content they draw; the Change takes up the overview statement with the five types that draw it
(`steps`, `facts`, `comparison`, `prose` and `list`).

## What was read

- **The block types.** `renderers/archify/supply/explainer/parse.mjs` names the directive and fence forms it accepts,
  and `renderers/archify/supply/schemas/explainer.schema.json` holds each block's shape; `package.json` of the
  supply gives its version, 3.3.5. Read directly.
- **The pages.** The twelve newest deliveries under `architecture-publications/build/published/`, two per work: the
  `en` and `zh` edition of each of the six published works. Their manifests record Archify 3.3.5 (supply digest
  `dd7641102f9c76974add599d2d8e9da44592f7485b4c7f99d70aa45de6602bdc`), built by publisher 0.29.0 (`aigw-client`,
  `filmkit`) or 0.30.0 (the other four works). Each page's prepared bundle, `<script
type="application/json" id="archify-explainer-prepared">`, holds the parsed `document.panels[].blocks[]`; the type
  of every block was counted from it by `measure.py` in this Change's ignored
  `build/runtime/work/page-spine-research/`.

## Findings

Block counts, read from the delivered pages 2026-12-20:

| Edition                        | Panels | prose | diagram | steps | facts | comparison | callout | code | list | chart |
| ------------------------------ | ------ | ----- | ------- | ----- | ----- | ---------- | ------- | ---- | ---- | ----- |
| `aigw-client-en`               | 14     | 44    | 9       | 9     | 3     | 4          | 1       | 1    | 1    | 0     |
| `aigw-client-zh-CN`            | 14     | 45    | 9       | 9     | 3     | 4          | 1       | 1    | 1    | 0     |
| `architecture-publisher-en`    | 11     | 26    | 11      | 10    | 5     | 1          | 2       | 1    | 1    | 0     |
| `architecture-publisher-zh-CN` | 11     | 26    | 11      | 10    | 5     | 1          | 2       | 1    | 1    | 0     |
| `ddwg-en`                      | 11     | 19    | 6       | 5     | 2     | 5          | 1       | 0    | 0    | 0     |
| `ddwg-zh-CN`                   | 11     | 19    | 6       | 5     | 2     | 5          | 1       | 0    | 0    | 0     |
| `ethos-en`                     | 14     | 18    | 9       | 8     | 3     | 2          | 2       | 1    | 2    | 1     |
| `ethos-zh-CN`                  | 14     | 18    | 9       | 8     | 3     | 2          | 2       | 1    | 2    | 1     |
| `filmkit-en`                   | 10     | 13    | 8       | 7     | 3     | 2          | 4       | 1    | 0    | 0     |
| `filmkit-zh-CN`                | 10     | 13    | 8       | 7     | 3     | 2          | 4       | 1    | 0    | 0     |
| `openai-responses-proxy-en`    | 9      | 23    | 9       | 8     | 2     | 3          | 5       | 0    | 0    | 0     |
| `openai-responses-proxy-zh-CN` | 9      | 23    | 9       | 8     | 2     | 3          | 5       | 0    | 0    | 0     |
| All twelve                     | 138    | 287   | 104     | 94    | 36    | 34         | 30      | 8    | 8    | 2     |

- **The nine used types.** Every page carries prose, diagram, steps, facts and comparison; eleven of the twelve
  carry a callout, nine a code block, eight a list, and one (`ethos`) a chart. Each edition comes in a pair whose
  counts agree except for prose, one more in the `zh` page.
- **`metric`** holds `label`, `value`, `limit` (a positive number), `unit`, `note` and `typical` (true or false): a
  measured value set against a limit, such as a latency against its budget.
- **`diff`** holds a fenced `diff` block and a caption: the changes between two versions.
- **`image`** holds `path`, `alt` and `caption`: an image file shown with its alternative text.
- **`snippet`** holds `text`, `language` and `title`: a literal code block written in the draft. It differs from
  `code`, which cites a repository file by `source=`.
- **What the pages' spines use.** The overview statement is drawn with `steps` (the course, a further course),
  `facts` (lines, parallel stretches, spurs, passes, a list of pairs, a one-column table), `comparison` (a table of
  two or more columns; Markdown table rows become its rows) and `prose` (the lead, a text, a list's title); the
  index is two `comparison` blocks. None of the four unused types is drawn, because the statement carries none of
  their content.

## Measured again on 2026-12-21, with the spine on every page

The twelve works were rebuilt on 2026-12-21 from the publications' `dev` (`872b14dfd0a5`) with the publisher's `dev`
(`a199b818`, 0.30.0), which carries the spine of `give-the-page-the-models-spine`: media `plates,page`, page images
1600 px wide, two builds at a time, under one host ticket. All twelve builds exited 0 and none was refused. Each
delivered page was read by `census.py` in the checkout's ignored `build/runtime/work/page-spine-census/` (its
output, `census.txt`); the rebuilt deliveries lie in the checkout's ignored
`build/runtime/work/compositions/census-input/872b14dfd0a5/`. The panel ids and the addresses of the views and parts
are those `src/map/page-spine.mjs` gives the spine (`spineKeys`). On all twelve pages the page's `<h1>` is the
model's question, the overview panel is titled with the model's claim, the index holds both comparisons, and every
view and part has its element id in the page.

| Delivery                    | Page, MB | Overview panels | Overview blocks | Index blocks | Views addressed | Parts addressed | Views with a plate link | Plate links in the page |
| --------------------------- | -------- | --------------- | --------------- | ------------ | --------------- | --------------- | ----------------------- | ----------------------- |
| `aigw-client-en`            | 6.32     | 7               | 10              | 2            | 6/6             | 21/21           | 6/6                     | 61                      |
| `aigw-client-zh`            | 6.34     | 7               | 10              | 2            | 6/6             | 21/21           | 6/6                     | 61                      |
| `architecture-publisher-en` | 7.41     | 9               | 12              | 2            | 6/6             | 33/33           | 6/6                     | 65                      |
| `architecture-publisher-zh` | 7.43     | 9               | 12              | 2            | 6/6             | 33/33           | 6/6                     | 65                      |
| `ddwg-en`                   | 3.75     | 10              | 13              | 2            | 6/6             | 30/30           | 6/6                     | 64                      |
| `ddwg-zh`                   | 3.76     | 10              | 13              | 2            | 6/6             | 30/30           | 6/6                     | 64                      |
| `ethos-en`                  | 6.05     | 9               | 21              | 2            | 11/11           | 42/42           | 11/11                   | 129                     |
| `ethos-zh`                  | 6.08     | 9               | 21              | 2            | 11/11           | 42/42           | 11/11                   | 129                     |
| `filmkit-en`                | 7.80     | 8               | 14              | 2            | 6/6             | 32/32           | 6/6                     | 69                      |
| `filmkit-zh`                | 7.82     | 8               | 14              | 2            | 6/6             | 32/32           | 6/6                     | 69                      |
| `openai-responses-proxy-en` | 6.00     | 8               | 13              | 2            | 6/6             | 24/24           | 6/6                     | 53                      |
| `openai-responses-proxy-zh` | 6.02     | 8               | 13              | 2            | 6/6             | 24/24           | 6/6                     | 53                      |
| All twelve                  |          | 102             | 166             | 24           | 82/82           | 364/364         | 82/82                   | 882                     |

Block counts, read from the rebuilt pages 2026-12-21 (the same ten columns as the table above):

| Edition                     | Panels | prose | diagram | steps | facts | comparison | callout | code | list | chart |
| --------------------------- | ------ | ----- | ------- | ----- | ----- | ---------- | ------- | ---- | ---- | ----- |
| `aigw-client-en`            | 23     | 46    | 9       | 11    | 10    | 6          | 1       | 1    | 1    | 0     |
| `aigw-client-zh`            | 23     | 47    | 9       | 11    | 10    | 6          | 1       | 1    | 1    | 0     |
| `architecture-publisher-en` | 22     | 31    | 11      | 11    | 12    | 3          | 2       | 1    | 1    | 0     |
| `architecture-publisher-zh` | 22     | 31    | 11      | 11    | 12    | 3          | 2       | 1    | 1    | 0     |
| `ddwg-en`                   | 23     | 24    | 6       | 7     | 9     | 7          | 1       | 0    | 0    | 0     |
| `ddwg-zh`                   | 23     | 24    | 6       | 7     | 9     | 7          | 1       | 0    | 0    | 0     |
| `ethos-en`                  | 25     | 26    | 9       | 10    | 15    | 4          | 2       | 1    | 2    | 1     |
| `ethos-zh`                  | 25     | 26    | 9       | 10    | 15    | 4          | 2       | 1    | 2    | 1     |
| `filmkit-en`                | 20     | 18    | 8       | 9     | 11    | 4          | 4       | 1    | 0    | 0     |
| `filmkit-zh`                | 20     | 18    | 8       | 9     | 11    | 4          | 4       | 1    | 0    | 0     |
| `openai-responses-proxy-en` | 19     | 27    | 9       | 11    | 9     | 5          | 5       | 0    | 0    | 0     |
| `openai-responses-proxy-zh` | 19     | 27    | 9       | 11    | 9     | 5          | 5       | 0    | 0    | 0     |
| All twelve                  | 264    | 345   | 104     | 118   | 132   | 58         | 30      | 8    | 8    | 2     |

- **What the spine adds.** The twelve pages hold 805 blocks in place of 603, and 264 panels in place of 138: on each
  page its overview panels, the index panel, and one panel holding the guide's heading with one `prose` block. Of
  the 202 new blocks, 166 are the overviews' (96 `facts`, 46 `prose`, 24 `steps`), 24 are the index's two
  `comparison` blocks per page, and 12 are the guides' heading blocks.
- **What stays.** `diagram` (104), `callout` (30), `code` (8), `list` (8) and `chart` (2) keep the counts of
  2026-12-20, and the four unused types — `metric`, `diff`, `image`, `snippet` — are still 0 on all twelve pages.
- **Addresses and plate links.** All 82 views and all 364 parts have their element id in the page; each of the 82
  views that carry a plate has a plate number that links to its address, and the twelve pages hold 882 plate links
  in all.
- As on 2026-12-20, the two editions of a work agree in every count except `prose`, one more in the `zh` page of
  `aigw-client`.

## What was compared, and what speaks for and against each

| Type      | For taking it up                           | Against taking it up                                                                                                                                            | Taken up |
| --------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `metric`  | A limit and a value read well on a page.   | The overview statement holds no measured value with a limit and unit; measured facts live per component outside the statement.                                  | No       |
| `diff`    | A guide about a change could show it.      | The statement carries no before-and-after text.                                                                                                                 | No       |
| `image`   | Some works hold pictures.                  | The statement carries no image path or alternative text.                                                                                                        | No       |
| `snippet` | A guide could show a short excerpt inline. | Guides cite repository files through `@code source=` and `@source`, which `--repo` verifies at the model's revision; a literal snippet is not tied to a source. | No       |

## What follows for the product, and where it applies

- The spine of `give-the-page-the-models-spine` uses the five types the overview statement already draws; no new
  block type enters the product and the model schema is not extended for them.
- A later Change that extends the model's statement with a value and its limit, a diff, an image or a literal
  excerpt would have these four types ready in Archify; none is proposed here.

## What is not established

- Whether readers want any of the four unused types on a page; no reader was asked.
- Whether the model's schema or a guide's draft should ever carry their content; not decided.
- The census covers the twelve pages published on 2026-12-20 and the twelve rebuilt on 2026-12-21; earlier
  deliveries under the published directory and works not yet published were not counted.

## Record

2026-12-20, by the maintainer (the session of the lane `20261220-page-spine`). The counting script and its output
lie in the checkout's ignored `build/runtime/work/page-spine-research/` (`measure.py`, `measure.txt`); the pages
read lie in `/Users/yheng/projects/architecture-publications/build/published/`.

2026-12-21, by the maintainer (the session of the lane `20261220-finish-page`). The twelve pages rebuilt with the
spine under one host ticket; the counting script and its output lie in the checkout's ignored
`build/runtime/work/page-spine-census/` (`census.py`, `census.txt`) and the rebuilt deliveries in the checkout's
ignored `build/runtime/work/compositions/census-input/872b14dfd0a5/`.
