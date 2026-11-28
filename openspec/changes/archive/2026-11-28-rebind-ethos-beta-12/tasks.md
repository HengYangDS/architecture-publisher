## 1. Binding

- [x] 1.1 Declare ETHOS 0.2.0-beta.12 in `.config/mise/config.toml` and rewrite the lock with native `mise lock`. Done when the lock holds 0.2.0-beta.12 with the release's digests and the same tools and platforms as before. The lock holds ETHOS 0.2.0-beta.12 with the release's digests and the same tools and platforms as before.
- [x] 1.2 Install the locked console and run `hook install`. Done when it passes with the 0.2.0-beta.12 runtime and `ethos status` reads under it. `hook install` passed with the 0.2.0-beta.12 runtime; `ethos status` reads under it; the runtime it replaces is kept as the rollback (`hook install`'s record).
- [x] 1.3 Confirm that the repository declares no pipeline projection, its pipelines being generated from `.config/ci/pipeline.cue` outside ETHOS's projection check. Done when no `.config/checks/*-projection/policy.toml` exists and `ethos lane project --check` refuses only with `projection_declaration_missing` under 0.2.0-beta.12, as under the runtime it replaces. No projection is declared, and `ethos lane project --check` refuses only for that under 0.2.0-beta.12.

## 2. Record

- [x] 2.1 Record the move under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes. `npm run check:static` passes.
