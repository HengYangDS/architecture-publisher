# Tasks

Every command named here is light except the full suite and the full proof, and the acceptance builds, which run
one at a time at nice 10 as the booklet builds of v0.26.0 were measured to (1.15 cores). No task changes a pipeline,
gate, Skill or other declaration.

## 1. The rule

- [x] 1.1 Of the declared lengths at which every view lays out, `withStripLength` takes the one at which the
      fewest plates lose their notes, the longest of those that tie, refuses only where none lays out, and returns
      the last plan's result; `src/build.mjs` passes it the count. Done when `tests/strip-lengths.test.mjs` holds each
      case: one plan where the longest keeps every note, the order tried, notes kept at a shorter length, fewer notes
      lost at a shorter length, a layout kept when the shortest refuses (planned again at the kept length), the
      shortest length's refusal where no length lays out, and any other refusal passed on.
      Met 2026-12-12: the loop in `src/poster/strip.mjs` and the count in `src/build.mjs`; the eight cases pass. With
      the previous loop and the new lengths, the case of the kept layout fails, which is the refusal of the Chinese
      `overview`.
- [x] 1.2 `STRIP_LENGTHS` declares `[320, 264, 208]`, with the reason for 264 px beside it. Done when the test that
      states the lengths holds that list.
      Met 2026-12-12: the constant and its comment, which gives the measures 264 px rests on.

## 2. The records

- [x] 2.1 The requirements state the rule: "Strips keep to their boxes" the three lengths, and "The strip length
      that loses the fewest notes" the choice. Done when this Change's delta holds both and
      `openspec validate choose-the-longest-strip-length-that-fits --strict` passes.
      Met 2026-12-12: the delta modifies the one and adds the other; strict validation passes.
- [x] 2.2 The reference's sentence on the strip's lengths names both reasons for a shorter length. Done when
      `tools/docs/references/measures.mjs` writes it, `docs/reference/model.md` is written by
      `node tools/docs/references.mjs --write`, and `--check` passes.
      Met 2026-12-12: the sentence names 320, 264 and 208 px, the notes and the fallback; `--check` passes.
- [x] 2.3 `CHANGELOG.md` states the fix under `## [Unreleased]`. Done when the entry names the refused edition and the
      new length.
      Met 2026-12-12: one entry under `### Fixed`.

## 3. Checks

- [x] 3.1 The tests that state the lengths pass: `strip-lengths`, `references-measures`, `references-writer`,
      `facts-pin` and `delivery`. Done when each passes, the length the two built fixtures record stated with it.
      Met 2026-12-12: `strip-lengths` 8, the two references files 23 together, `facts-pin` 4 and `delivery` 6 pass;
      both built fixtures still record 208 px. `delivery` passed before the count replaced the predicate and measured
      2.5 cores, so it runs again in the full proof's suite rather than alone.
- [x] 3.2 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-12: exit 0, every step run.
- [x] 3.3 The twelve published works build with the lane's code as booklets: each delivery records its strip length,
      and the Chinese Architecture Publisher work is no longer refused. Done when the twelve lengths are recorded here
      beside v0.26.0's.
      Met 2026-12-12 at `76ec1833`, the works at architecture-publications `422fbd90`, one build at a time at nice 10:
      all twelve built, each about 1.1 cores. The strip length each records, v0.26.0's first:
      Architecture Publisher zh refused, 264; en 208, 208. AIGW Client zh 208, 320; en 320, 320. DDWG zh 208, 264;
      en 208, 320. ETHOS zh 208, 264; en 208, 264. Film Kit zh 208, 264; en 320, 320. OpenAI Responses proxy zh
      208, 264; en 208, 320. The four at 320 that drew 208 lose one plate's notes at every length, the same plate
      at each; ETHOS en loses three at 320 px and one at 264 and 208 px. The twelve took 1186 s, where v0.26.0's
      eleven and its refusal took 961 s. The first build of this Change, at `7d7e5652`, drew ETHOS en at 320 px and so
      lost two plates' notes; that is why the count replaced the predicate.
- [x] 3.4 One independent review of the whole change by a reviewer that has not seen it. Done when each finding is
      answered in code or in the design.
      Met 2026-12-12: a fresh agent reviewed `7b85cd7a..7d7e5652` and found no defect in the loop against its caller,
      and five other findings, each answered: the scenario "A shorter scale for the plates" gains its notes condition;
      the proposal and the design count the plans of an edition that loses notes at every length (four, where
      v0.26.0 made two); the unused `lengths` parameter, whose empty value would have thrown `undefined`, goes; the
      tests gain the single plan of an edition that holds 320 px and assert that the refusal is the shortest
      length's; the lengths' test computes the 8 px grid and the midpoint it states.

## Workflow follow-up

- The full proof runs on the archived head, under one host ticket, before land and closeout.
- A release carries the fix: its version, tag and publication follow the release procedure.
- architecture-publications builds its Chinese Architecture Publisher booklet again with that release.
