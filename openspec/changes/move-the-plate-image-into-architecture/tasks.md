# Tasks

## 1. The move

- [x] 1.1 Move `docs/images/architecture-publisher-plate-01.png` to `docs/architecture/` with `git mv`. Done when Git
      records a rename with 100% similarity and `docs/images/` no longer exists.
      Met 2026-12-14: Git records the rename at 100%, and `docs/images/` is gone.
- [x] 1.2 Point the README's image link at `docs/architecture/architecture-publisher-plate-01.png`. Done when no file
      outside `openspec/` names `docs/images/`.
      Met 2026-12-14: `git grep docs/images` outside `openspec/` finds nothing.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-14: exit 0 in 24 s.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands and `dev` is published to both
  Forges. No release: the move ships no behaviour, and the next release carries it.
