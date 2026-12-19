# Tasks

## 1. The layer on the accepted line

- [x] 1.1 Commit the tree of `260349bd` on this lane as one signed commit, with `src/poster/lines.mjs` and
      `tests/plates-sheet.test.mjs` split under the code ceiling and this Change's artifacts beside it; done when the
      lane's tree differs from `260349bd` only in the split's five files and this Change's directory, and
      `ethos hook commit-range` reports no gap for the lane's range.
- [x] 1.2 Run `npm run check:static` on the lane's head; done when it exits 0.

## 2. Verification

- [x] 2.1 Run the repository's full proof on the lane's head under the host's admission queue; done when the proof
      passes with no gap and its Attestation names the head.

## Workflow follow-up

- Land the lane on `candidate/dev` and close it out on `dev`.
- Archive this Change with `ethos lane archive-change`, prove the archive head, then land and close it out.
- Publish `dev` to the Forge, replacing `260349bd`.
