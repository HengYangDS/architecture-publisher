# Tasks

## 1. The layer on the accepted line

- [x] 1.1 Commit the tree of `260349bd` on this lane as one signed commit, with `src/poster/lines.mjs`,
      `tests/plates-sheet.test.mjs`, `docs/reference/model.md` and `docs/research/layout-and-routing.md` split under
      the size ceilings and this Change's artifacts beside it; done when the lane's tree differs from `260349bd` only
      in the splits' files and this Change's directory, and `ethos hook commit-range` reports no gap for the lane's
      range.
- [x] 1.2 Run `npm run check:static` on the lane's head; done when it exits 0.

## 2. Verification

- [x] 2.2 Answer the independent review's nineteen findings (eight on the source, eleven on the column engine) in code
      and tests, then commit the signed fixes on the lane; done when `npm run check:static` and the full test suite
      pass on that head.
- [x] 2.3 Run the repository's full proof on the review-fix head under the host's admission queue; done when the proof
      passes with no gap and its Attestation names the head.

## Workflow follow-up

- Land the lane on `candidate/dev` and close it out on `dev`.
- Archive this Change with `ethos lane archive-change`, prove the archive head, then land and close it out.
- Publish `dev` to the Forge, replacing `260349bd`.
