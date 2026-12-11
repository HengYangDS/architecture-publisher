# Tasks

Every command named here is light except the full suite and the full proof, and the acceptance builds, which run
one at a time at nice 10 as the booklet builds of v0.26.0 were measured to (1.15 cores). No task changes a pipeline,
gate, Skill or other declaration.

## 1. The rule

- [x] 1.1 `withStripLength` takes the longest declared length at which every view lays out and the plates `fit`,
      else the longest at which every view lays out, refuses only where none lays out, and returns the last plan's
      result. Done when `tests/strip-lengths.test.mjs` holds each case: the order tried, notes kept at a shorter
      length, a layout kept when the shortest refuses (planned again at the kept length), a refusal where no length
      lays out, and any other refusal passed on.
      Met 2026-12-12: the loop in `src/poster/strip.mjs`; the six cases pass. With the previous loop and the new
      lengths, the case of the kept layout fails, which is the refusal of the Chinese `overview`.
- [x] 1.2 `STRIP_LENGTHS` declares `[320, 264, 208]`, with the reason for 264 px beside it. Done when the test that
      states the lengths holds that list.
      Met 2026-12-12: the constant and its comment, which gives the measures 264 px rests on.

## 2. The records

- [x] 2.1 The requirements state the rule: "Strips keep to their boxes" the three lengths, and "The longest strip
      length that holds" the choice. Done when this Change's delta holds both and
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
      Met 2026-12-12: 6, 15, 4 and 6 tests pass; both built fixtures still record 208 px, unchanged.
- [x] 3.2 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-12: exit 0, every step run.
- [ ] 3.3 The twelve published works build with the lane's code as booklets: each delivery records its strip length,
      and the Chinese Architecture Publisher work is no longer refused. Done when the twelve lengths are recorded here
      beside v0.26.0's.
- [ ] 3.4 One independent review of the whole change by a reviewer that has not seen it. Done when each finding is
      answered in code or in the design.

## Workflow follow-up

- The full proof runs on the archived head, under one host ticket, before land and closeout.
- A release carries the fix: its version, tag and publication follow the release procedure.
- architecture-publications builds its Chinese Architecture Publisher booklet again with that release.
