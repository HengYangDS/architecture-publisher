---
subject: architecture-publisher:research-page-weight
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# The weight of the page in a browser: what it carries

A research page. It records a measurement taken on 2026-11-21 of the pages in a browser that Architecture Publisher
0.16.0 built for the twelve editions of the six published works: how large each page is and what makes it up;
measured again on 2026-12-20 under Archify 3.3.5 and on 2026-12-21 with the page's spine. It decides nothing; the
decision that rests on it is in the design of a Change of the queue item `page`.

## What was asked

On 2026-11-21 the owner asked for the opportunities to improve the product from the side of its developers, its
readers and the agents that use it. A page in a browser of 4 to 12 MB was the largest of those found for a reader.

## How it was read

Each delivery's page, `<model id>.html`, was read as text. Its largest script holds the explainer's prepared bundle
as JSON, the form Archify v3.2.0 (`208acba8`, the version the publisher bundles) writes. Within the bundle were
counted: the base64 of every `dependencies` entry of kind `repository` (`contentBase64`), the same counted once for
each distinct `sha256`, and the base64 of every diagram's `htmlGzip`. Archify's own sources were read where it
writes and reads them (`explainer/prepare.mjs`, `check.mjs`, `page-bundle.mjs`, `reader.js`); the three modules of
the explainer are byte for byte those of Archify's `main` at `8509a3d6` on 2026-11-21.

## What was found

| Delivery                    | Page, MB | Citations | Files cited | Files embedded, MB | Each file once, MB | Explore views, MB | Repeats, share of the page |
| --------------------------- | -------- | --------- | ----------- | ------------------ | ------------------ | ----------------- | -------------------------- |
| `aigw-client-en`            | 9.3      | 112       | 38          | 5.1                | 0.8                | 2.5               | 46%                        |
| `aigw-client-zh`            | 9.2      | 112       | 38          | 5.1                | 0.8                | 2.5               | 46%                        |
| `architecture-publisher-en` | 10.6     | 147       | 42          | 5.4                | 0.9                | 3.0               | 42%                        |
| `architecture-publisher-zh` | 10.5     | 147       | 42          | 5.4                | 0.9                | 3.1               | 43%                        |
| `ddwg-en`                   | 4.1      | 72        | 31          | 1.2                | 0.4                | 1.7               | 21%                        |
| `ddwg-zh`                   | 4.1      | 72        | 31          | 1.2                | 0.4                | 1.7               | 21%                        |
| `ethos-en`                  | 6.8      | 93        | 38          | 2.6                | 0.8                | 2.5               | 26%                        |
| `ethos-zh`                  | 6.7      | 93        | 38          | 2.6                | 0.8                | 2.5               | 26%                        |
| `filmkit-en`                | 11.7     | 123       | 61          | 7.5                | 1.4                | 2.2               | 52%                        |
| `filmkit-zh`                | 11.6     | 123       | 61          | 7.5                | 1.4                | 2.2               | 52%                        |
| `openai-responses-proxy-en` | 8.2      | 122       | 47          | 3.7                | 0.9                | 2.5               | 35%                        |
| `openai-responses-proxy-zh` | 8.1      | 122       | 47          | 3.7                | 0.9                | 2.5               | 36%                        |

- The bundle holds one `dependencies` entry for each citation of a repository file, and each entry carries the whole
  file. A file cited many times stands in the page as many times: in Film Kit's page one changelog of 141 KB stands
  once for each history entry that cites it.
- Each file once would take 21% to 52% off each page and change nothing a reader sees: every entry would still be
  verified against the bytes its `sha256` names.
- `htmlGzip` is each diagram's native viewer, compressed, which the page inflates when a reader opens "Explore"
  (`page-bundle.mjs`). It is the feature itself, not a second copy of the page.
- The format belongs to Archify: `check.mjs` verifies each entry's own content, so the publisher cannot share one
  content between entries without changing what Archify writes and reads. The proposal to Archify is its issue 1426
  (tt-a1i/archify), posted 2026-11-21.

## Measured again on 2026-12-20, under Archify 3.3.5

The twelve newest deliveries under `architecture-publications/build/published/` were read the same way on
2026-12-20: two per work, the `en` and `zh` edition, built by publisher 0.29.0 (`aigw-client`, `filmkit`, 2026-12-16)
or 0.30.0 (the other four works, 2026-12-18), each recording Archify 3.3.5 in its manifest (supply digest
`dd7641102f9c76974add599d2d8e9da44592f7485b4c7f99d70aa45de6602bdc`). In the prepared bundle of Archify 3.3.5 a
citation of a repository file is a `dependencies` entry; a file cited more than once is held once in
`dependencyContents` and each entry names it by `contentRef`, while a file cited once carries its `contentBase64`
inline. Counted, in base64 text in the page: each entry's content, the same once per distinct file, and each
diagram's `htmlGzip`. The script is `measure.py` in this Change's ignored `build/runtime/work/page-spine-research/`.

| Delivery                    | Page, MB | Dependencies | Files cited | Distinct contents | Embedded, MB | Each file once, MB | Explore views, MB | Repeats, share of the page |
| --------------------------- | -------- | ------------ | ----------- | ----------------- | ------------ | ------------------ | ----------------- | -------------------------- |
| `aigw-client-en`            | 6.25     | 152          | 64          | 64                | 1.25         | 1.25               | 2.83              | 0%                         |
| `aigw-client-zh`            | 6.27     | 152          | 64          | 64                | 1.25         | 1.25               | 2.86              | 0%                         |
| `architecture-publisher-en` | 7.33     | 167          | 53          | 53                | 1.28         | 1.28               | 3.47              | 0%                         |
| `architecture-publisher-zh` | 7.34     | 167          | 53          | 53                | 1.28         | 1.28               | 3.49              | 0%                         |
| `ddwg-en`                   | 3.67     | 76           | 30          | 30                | 0.35         | 0.35               | 1.90              | 0%                         |
| `ddwg-zh`                   | 3.68     | 76           | 30          | 30                | 0.35         | 0.35               | 1.91              | 0%                         |
| `ethos-en`                  | 5.94     | 105          | 45          | 45                | 1.13         | 1.13               | 2.84              | 0%                         |
| `ethos-zh`                  | 5.96     | 105          | 45          | 45                | 1.13         | 1.13               | 2.86              | 0%                         |
| `filmkit-en`                | 7.65     | 180          | 91          | 91                | 2.36         | 2.36               | 2.54              | 0%                         |
| `filmkit-zh`                | 7.66     | 180          | 91          | 91                | 2.36         | 2.36               | 2.56              | 0%                         |
| `openai-responses-proxy-en` | 5.93     | 129          | 44          | 44                | 0.89         | 0.89               | 2.84              | 0%                         |
| `openai-responses-proxy-zh` | 5.94     | 129          | 44          | 44                | 0.89         | 0.89               | 2.86              | 0%                         |

- Archify 3.3.5 has taken up the proposal of issue 1426: each distinct cited file stands in the page once, so the
  repeat share is 0% on all twelve pages and the embedded bytes equal the bytes each file once.
- Each page is smaller than the same work measured on 0.16.0 (3.67 to 7.66 MB now, 4.1 to 11.7 MB then): the
  embedded cited files fell from 0.8 to 7.5 MB to 0.35 to 2.36 MB. The explore views, Archify's native viewers
  compressed, are 1.90 to 3.49 MB. What remains of the page is the rest of the prepared bundle — diagram SVGs, the
  source map and source text, the reader script — which this measurement did not split.
- The two editions of a work carry the same dependencies, distinct contents and embedded bytes; their page sizes
  differ by at most 0.02 MB.

## Measured again on 2026-12-21, with the page spine

The twelve works were built again on 2026-12-21 from the publications' `dev` (`872b14dfd0a5`) with the publisher's
`dev` (`a199b818`, version 0.30.0), which carries the page's spine (`give-the-page-the-models-spine`): media
`plates,page`, page images 1600 px wide, two builds at a time, under one host ticket
(`build/runtime/work/lane-kit/works-build.zsh build`). All twelve builds exited 0 and none was refused; the
deliveries lie in the checkout's ignored `build/runtime/work/compositions/census-input/872b14dfd0a5/`. Each page was
read by `census.py` in the checkout's ignored `build/runtime/work/page-spine-census/` (its output, `census.txt`),
counting the same items in the same units as the reading of 2026-12-20.

| Delivery                    | Page, MB | Dependencies | Files cited | Distinct contents | Embedded, MB | Each file once, MB | Explore views, MB | Repeats, share of the page |
| --------------------------- | -------- | ------------ | ----------- | ----------------- | ------------ | ------------------ | ----------------- | -------------------------- |
| `aigw-client-en`            | 6.32     | 152          | 64          | 64                | 1.25         | 1.25               | 2.83              | 0%                         |
| `aigw-client-zh`            | 6.34     | 152          | 64          | 64                | 1.25         | 1.25               | 2.86              | 0%                         |
| `architecture-publisher-en` | 7.41     | 167          | 53          | 53                | 1.28         | 1.28               | 3.46              | 0%                         |
| `architecture-publisher-zh` | 7.43     | 167          | 53          | 53                | 1.28         | 1.28               | 3.49              | 0%                         |
| `ddwg-en`                   | 3.75     | 76           | 30          | 30                | 0.35         | 0.35               | 1.89              | 0%                         |
| `ddwg-zh`                   | 3.76     | 76           | 30          | 30                | 0.35         | 0.35               | 1.91              | 0%                         |
| `ethos-en`                  | 6.05     | 105          | 45          | 45                | 1.13         | 1.13               | 2.84              | 0%                         |
| `ethos-zh`                  | 6.08     | 105          | 45          | 45                | 1.13         | 1.13               | 2.86              | 0%                         |
| `filmkit-en`                | 7.80     | 181          | 91          | 91                | 2.40         | 2.40               | 2.54              | 0%                         |
| `filmkit-zh`                | 7.82     | 181          | 91          | 91                | 2.40         | 2.40               | 2.56              | 0%                         |
| `openai-responses-proxy-en` | 6.00     | 129          | 44          | 44                | 0.89         | 0.89               | 2.84              | 0%                         |
| `openai-responses-proxy-zh` | 6.02     | 129          | 44          | 44                | 0.89         | 0.89               | 2.87              | 0%                         |

- Against the reading of 2026-12-20 each page grew by 0.07 to 0.16 MB: `aigw-client` 0.07 on both editions,
  `architecture-publisher` 0.08 and 0.09, `ddwg` 0.08, `ethos` 0.11 and 0.12, `filmkit` 0.15 and 0.16,
  `openai-responses-proxy` 0.07 and 0.08. On ten of the twelve pages the dependencies, the distinct contents and the
  embedded bytes are the same as on 2026-12-20, and the explore views differ by at most 0.01 MB; the growth lies in
  the page's text, the spine's overview panels, the index and the guide's heading panel.
- `filmkit` is the one work whose model moved: its published edition of 2026-12-16 was built from revision
  `08525c930dc19f`, and the rebuild from `cf4af95b522a3a` (2026-12-17) cites 181 dependencies (was 180) and embeds
  0.04 MB more. `aigw-client` and `filmkit` were built by 0.29.0 on 2026-12-20 and are built by 0.30.0 now; the
  other four works were 0.30.0 both times.
- Each cited file still stands once: the repeats are 0% on all twelve pages.
- The two editions of a work carry the same embedded bytes; their page sizes differ by at most 0.03 MB.

## What follows, and where it applies

The page's weight is a fact of the published works that the publisher can measure in every delivery. Archify 3.3.5
stores each cited file once, so the repeats are 0% on every page; the rest of the page is what its reader uses.

## What is not established

- The time a reader waits for a page of this size on a given connection; nothing here measures loading.
- The pages of editions built after 0.30.0. The reading of 2026-12-21 covers the twelve works rebuilt that day from
  the publications' `dev` (`872b14dfd0a5`) and the publisher's `dev` (`a199b818`), which lie in the checkout's
  ignored work directory; the publications' published directory still holds the deliveries of 2026-12-15 to
  2026-12-17, built before the spine existed.
