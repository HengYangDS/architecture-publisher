## 1. The house

- [x] 1.1 Add 紫根 `gromwell`, 薰衣 `lavender`, 栗壳 `chestnut` and 刈安 `kariyasu` to `src/house.json` after `patina`, each with the research's names, ground, ink, accent and two ends, the two middle dye steps the design derives, and a `colours` line. Done when `tests/plates-style.test.mjs` passes, which holds every built-in palette to the rules.
      Met 2026-12-14: `tests/plates-style.test.mjs` passes with the eight palettes, which also holds each English name to its key.
- [x] 1.2 Read the list of built-in names from the house wherever a test states it, and move the fixture and the references writer's anchor to the longer list. Done when `tests/plates-style.test.mjs`, `tests/model-problems.test.mjs` and `tests/references-writer.test.mjs` pass.
      Met 2026-12-14: the plates-style test reads the names from `PALETTES`; the three tests pass, 29 of 29 with `tests/style.test.mjs`.

## 2. The documents

- [x] 2.1 Write the schema's set of names, the model reference's table and the agent Skill's list from the house, and record the four palettes in `CHANGELOG.md` under Unreleased. Done when `tools/docs/references.mjs --check` reports no drift and Prettier passes.
      Met 2026-12-14: `tools/docs/references.mjs --write` rewrote the schema's set, the model table and the Skill's list, and `npm run check:static` reports no drift.

## 3. Verification

- [x] 3.1 Run the repository's static checks. Done when `npm run check:static` passes.
      Met 2026-12-14: `npm run check:static` passes, `openspec validate --strict` included.
- [x] 3.2 Run the suite under one host ticket. Done when it passes.
      Met 2026-12-14 at e2fff381 under one ticket (admitted 06:15:58, released 06:23:12): 935 tests, 933 pass, 0 fail, 2 skipped; lines 99.34%, branches 95.42% (`build/evidence/take-in-the-research-palettes/suite/`).
- [x] 3.3 Build one work's plates in each of the four palettes under one host ticket. Done when the four builds exit 0 and their plates are kept in the lane's evidence for a reader to compare.
      Met 2026-12-14 at a2a9b2ab: openai-responses-proxy-zh built in its own palette and the four new ones, 5 of 5 exit 0 (ticket admitted 06:26:27, released 06:29:13), and in the four left out by closeness as palettes of its own, 4 of 4 (06:30:53 to 06:32:40); plates and a comparison in `build/evidence/take-in-the-research-palettes/`.
- [x] 3.4 Have the whole change reviewed once by a reviewer that has not seen it, and answer each finding in code or in the design.
      Met 2026-12-14: eight findings on `014f08fc..e2fff381`, none a wrong colour or number; each is answered in `design.md` under Review.
