# Tasks

## 1. Pin and shared rule

- [x] 1.1 Move
      (2026-12-26: `mise lock` wrote ETHOS 0.3.0-beta.1, cue 0.18.1 and node 26.15.1 for the
      declared platforms and pruned 3 stale entries; `mise lock --check --json` reports 18 targets
      with no problem.) `"github:HengYangDS/ethos"` to 0.3.0-beta.1, cue to 0.18.1 and node to 26.15.1 in
      `.config/mise/config.toml`, then regenerate `.config/mise/mise.lock` with native
      `mise lock`; done when the lock holds those versions for the declared platforms and
      `mise lock --check --json` reports no problem.
- [x] 1.2 Move
      (2026-12-27: the lock moves `@fission-ai/openspec` 2.4.2, `@types/node` 26.6.12, `eslint`
      10.17.0, fast-wrap-ansi 0.2.4, globals 17.15.1, lucide-static 1.96.0, markdownlint-cli2
      0.25.0, playwright-core 1.66.1, prettier 3.10.3 and typescript 7.1.2; `@likec4/language-services`
      1.61.1, `knip` 6.53.0 and `opentype.js` 2.0.0 stay, with the opentype supply at 2.0.0;
      LikeC4, icon and source-integrity checks pass in ticket 5870.) the outdated packages in `package-lock.json` to the latest stable releases (holding
      `@likec4/language-services` at 1.61.1, `knip` at 6.53.0 and `opentype.js` with its bundled
      supply at 2.0.0) and regenerate the LikeC4 supply; move the icon supply policy to
      lucide-static 1.96.0 and rewrite the icons; done when `npm ls --all` passes, `npm outdated`
      names only those three, and the LikeC4, icon and source-integrity checks pass.
- [x] 1.3 Move
      (2026-12-26: `.config/ci/pipeline.cue` names `jdx/mise-action` at c722c743… (v5.7.0) and
      `.github/workflows/verify.yml` is projected from it; `npm run check:ci` passes in ticket
      5870.) `jdx/mise-action` in `.config/ci/pipeline.cue` to v5.7.0 and run
      `node tools/ci/projection.mjs --write`; done when `npm run check:ci` passes.
- [x] 1.4 Apply
      (2026-12-26: `ethos lane repair-paradigm --apply` reported `pass repaired` with 39 edits: the
      derived-measures rule in `openspec/config.yaml` and 38 docs pages moved to canonical states
      without `canonical_for`; the report now has no required gap.) `ethos lane repair-paradigm --apply` so `openspec/config.yaml` carries the new
      shared design rule on derived measures and protected outcomes and the repaired `docs/` pages
      carry canonical states without `canonical_for`; done when the paradigm report has no
      required gap.
- [x] 1.5 Rebind
      (2026-12-26: `ethos hook install --root <lane> --runtime <0.3.0-beta.1 runtime> --reason …`
      installed the hooks; rollback digest 2e61104bf81e7deb… (0.2.0).) the repository runtime to 0.3.0-beta.1 with `ethos hook install` and record the
      rollback digest; done when `ethos status --json` reports 0.3.0-beta.1 with no required gap.
- [x] 1.6 Record
      (2026-12-27: the `[Unreleased]` `Changed` block in `CHANGELOG.md` carries the move and the three
      held packages; `ethos lane format --check --json` passes.) the move under `Unreleased` in `CHANGELOG.md`; done when
      `ethos lane format --check --json` passes.

## 2. Verification

- [x] 2.1 Check
      (2026-12-27 on commit b7ca161d: `mise run check` passed under host-admission ticket
      01798312532655179000-5870, admitted 03:20:17, released 03:26:40, exit 0, 1071 tests passed;
      `ethos prove --readiness --execute` reports `pass observed`.) the repository on 0.3.0-beta.1; done when `mise run check` passes and
      `ethos prove --readiness --execute` passes.
