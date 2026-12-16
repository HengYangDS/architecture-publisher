# Tasks

## 1. The removal

- [x] 1.1 Remove the GitLab peer and its projection from `.config/ci/pipeline.cue` and the GitLab peer from
      `.ethos/release.toml`. Done when `cue export` of `compiled` names `github` alone.
      Met 2026-12-16: `compiled` exports `["github"]`.
- [x] 1.2 Delete `.gitlab-ci.yml`, `.gitlab/` and `.config/ci/linux/`, and point `tools/ci/projection.mjs` at the CUE
      source for its formatter policy. Done when `node tools/ci/projection.mjs --check` passes and
      `.github/workflows/verify.yml` is unchanged.
      Met 2026-12-16: `CI projections verified`; `git diff` of `.github/` is empty.
- [x] 1.3 Drop the GitLab tests and the GitLab halves of `tests/ci-projection.test.mjs`. Done when the file passes.
      Met 2026-12-16: 8 of 8 pass.

## 2. Documents

- [x] 2.1 The configuration and development references, `docs/research/one-source.md` and `CONTRIBUTING.md` describe
      one Forge, and the changelog's `Unreleased` states the removal. Done when no file outside archived Changes and
      dated research names `.gitlab-ci.yml`, `.config/ci/linux/` or two Forges as current.
      Met 2026-12-16: the only current file naming them is the changelog's entry for this removal.

## 3. Checks

- [x] 3.1 Every item of `npm run check:static` passes, the LikeC4 supply check on `dev`. Done when each item exits 0.
      Met 2026-12-16 item by item: format, lint, types, imports, dead code, docs, spec, version, CI projection,
      icons and references pass in the lane; the LikeC4 supply check passes on `dev`, whose supply this Change does
      not touch, and refuses the lane only through its borrowed `node_modules` link. The full proof checks it again.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is published to GitHub.
