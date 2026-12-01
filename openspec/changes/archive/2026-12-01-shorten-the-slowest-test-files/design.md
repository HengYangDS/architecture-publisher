## Context

See [proposal.md](proposal.md). The per-test times in the decisions are medians of five GitHub runs of 2026-11-27 and
11-28, on macOS and Linux arm, read from their logs. The counts of Archify's questions, of plates and of layouts were
read on 2026-12-01 by light probes of the same planning on `dev`'s tree and on this Change's. A question is one run of
Archify's command line, for one candidate diagram, unless an earlier run of the same job kept its answer; none of those
five runs restored the cache of answers that CI keeps between runs.

The savings below were measured on the host on 2026-12-01 under one ticket of its queue: each file run alone, with an
empty directory of Archify's answers of its own as on GitHub, on `dev`'s tree and then on this Change's. Every file
passed the same tests on both.

| File                                | Cause                                                                                                            | Remedy                                                                                                                                                                            | Wall s, `dev` → this Change | CPU s, `dev` → this Change |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------- |
| `tests/delivery.test.mjs`           | Five views of the page model's ten cards, each with its page diagram chosen among Archify's candidates.          | The front ends model in the five-view, acceptance and deliveries tests (decision 1).                                                                                              | 217.5 → 85.8                | 812.8 → 301.6              |
| `tests/delivery-data.test.mjs`      | Its citing model is the page model, whose page it builds three times.                                            | The front ends model as the citing model (decision 1).                                                                                                                            | 79.1 → 10.9                 | 281.9 → 19.6               |
| `tests/cli-commands.test.mjs`       | The warning and end-to-end tests check and build the page model.                                                 | The front ends model in those two tests (decision 1).                                                                                                                             | 60.8 → 32.4                 | 137.3 → 41.7               |
| `tests/edition-plates.test.mjs`     | AIGW's plates composed six times, and plates of views that no assertion reads composed beside the ones it reads. | AIGW's plates composed once, and only the plates an assertion reads (decision 2). Every view is still planned and weighed, so this saves only the composition after the weighing. | 88.4 → 69.5                 | 93.5 → 73.7                |
| `tests/overview-justified.test.mjs` | The small work composed for each of fourteen texts, and five statements checked twice.                           | The work composed once, and each overview checked once (decision 2).                                                                                                              | 26.7 → 16.6                 | 34.9 → 21.9                |
| `tests/delivery-compare.test.mjs`   | Big Bank built twice, with page images 1,200 and 2,400 px wide.                                                  | Tried: images 240 and 480 px wide. Reverted, since the time did not change.                                                                                                       | 44.2 → 43.7                 | 168.5 → 168.4              |

## Goals / Non-Goals

**Goals:**

- Each of the slowest test files does only the work its assertions read: no fixture larger than its rule needs, no
  plate composed twice in one file where one composition serves, no plate composed that no assertion reads.

**Non-Goals:**

- Work the product itself makes slow. It is named under Risks for a `performance` item, not changed here.
- Splitting the suite across machines, which waits until the suite still misses 15 minutes after this Change.
- CI's cache of Archify's answers, which none of the five runs restored: a matter of the pipeline, not of a test.

## Decisions

1. A fixture model of three cards for a delivery that needs no filled plate.
   - Rests on:
     - A view of the page model's ten cards puts 242 questions to Archify for its page diagram, and the check of its
       plate and the choice of its diagram lay out 262 figures. A view of its customer and two front ends puts 12
       questions and lays out 77 figures.
     - The page diagram of that three-card view is chosen among six candidate diagrams, and the check of the page
       passes.
     - The five-view test's comment of 2026-11-02 chose ten cards because fewer filled no poster page. A plate now
       records the balance gates it misses and is still built (`tests/edition-plates.test.mjs`, "a plate records the
       balance gates it misses rather than refusing them"), and a check of five views of three cards passes with each
       plate's misses recorded.
     - On GitHub's macOS runner the five-view test took 427 s of its file's 492 s, and the data test that builds the
       page three times took 243 s of its file's 289 s.
   - Considered: a model of two cards (`minimalModel`), whose parts have no kind and whose ids every test that claims
     or cites a file would have to rename.
   - Chosen because: the three cards keep the page model's ids, labels and kinds, and the two relations between them,
     chosen by id; every test that claims `src/` with the customer and cites `src/main.mjs` with its first relation
     keeps its assertions as written. The model states its own question, scope and summary, and keeps only the kinds
     its cards use. A test that reads a filled plate, or the page model's own drawing, keeps the page model.
   - Applies to: the five-view, acceptance and deliveries tests of `tests/delivery.test.mjs`; the citing model of
     `tests/delivery-data.test.mjs`; the warning and end-to-end tests of `tests/cli-commands.test.mjs`. The page model
     stays in the files-verified test of `tests/delivery.test.mjs`, in `tests/facts-pin.test.mjs`,
     `tests/delivery-guide-files.test.mjs` and `tests/overview-plates.test.mjs`.
2. A plate composed once for every test of a file that reads it, and only the plates an assertion reads.
   - Rests on:
     - `tests/edition-plates.test.mjs` composed AIGW's three plates six times, for five tests that read them and one
       that composes them twice to compare. Three tests composed the ETHOS proof plane's overview, which no assertion
       reads, beside its proof view, and two composed the publisher's own overview beside the views they read.
     - `composePlates` maps each view to its plate on its own, so a view composed alone gives the plate the whole
       edition draws, but for its page number.
     - `tests/overview-justified.test.mjs` composed its small work for each of fourteen texts, and checked five
       statements twice, once for their boxes and once for their loose lines.
   - Considered: a cache in a fixture shared between files, which each file's own process would not share.
   - Chosen because: each test still asserts the same plates, and no test changes a plate another reads; the test that
     compares two compositions still composes twice.
   - Applies to: `tests/edition-plates.test.mjs` and `tests/overview-justified.test.mjs`.
3. No branch of `src/` left unreached by the whole suite.
   - Rests on: `src/` branch coverage stood at 95.23 % against the 95 % threshold in the proof of 2026-12-01: 8,539
     of 8,966 branches reached, so 427 unreached where 5 % of 8,966 allows 448, 21 to spare. c8's report over the
     measurement's raw coverage, one report for each tree's six files, shows no statement of `src/` that `dev`'s
     tree reached and this Change's does not, and three branch arms: `src/poster/compose/spine-fold.mjs` lines 111
     and 538 and `src/poster/compose/spine.mjs` line 201, which other test files reach. A first comparison, which
     matched each arm to the innermost block holding its start, had counted eight, since V8 splits a function's
     blocks differently between runs; the two arms of `src/poster/compose/plates.mjs` it named (lines 440 and 467)
     are taken on both trees, as their statements' counts show.
   - Considered: keeping the page model where those arms are reached, which keeps the cost this Change removes.
   - Chosen because: no part of `src/` that the six files reached is lost to the suite; the proof's coverage gate
     holds the thresholds as it does for every Change.
   - Applies to: every file this Change touches (task 3.3).
4. The heavy files measured under one ticket, on `dev`'s tree and on this Change's.
   - Rests on: the host's rule that a test file which starts a build or a render runs under a ticket; eight of the ten
     slowest files are on the heavy list.
   - Considered: reading the saving from the next CI run alone, whose two speeds on macOS hide a file's change.
   - Chosen because: each file alone, with an empty directory of answers as on CI, gives its wall and CPU time and its
     passes on both trees in one sitting.
   - Applies to: the changed heavy files.

## Risks / Trade-offs

- The five-view test no longer draws five filled plates; a fault that only a filled plate of several views shows would
  stand in the published works' census and in the AIGW, ETHOS and publisher fixtures, not in it.
- Four files stay as slow because the product is: `tests/map-choice.test.mjs` and `tests/map-browser.test.mjs` choose
  page diagrams by asking Archify about 51 to 117 candidates a view, about twice as many questions, one process each
  (`chooseAmong`, `src/map/choice.mjs`), which CI asks anew in every run; `tests/plate-fill.test.mjs` and
  `tests/poster-matrix-plate.test.mjs` spend about 85 % of their slowest tests in routing channels while a figure's
  fill is kept (`keptFill`, `src/layout/fill.mjs`, through `routeChannel`, `src/layout/grid.mjs`, into
  `src/layout/channel-solver/search.mjs`). The overview's justification tests typeset a PDF and every page's image to
  read one page (`typesetEdition`, `src/edition/typeset.mjs`), and each of the command line's two checks of the ETHOS
  proof plane composes its two plates in about ten seconds on the host. These are for a `performance` item.
