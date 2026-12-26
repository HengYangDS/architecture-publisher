# Tasks

## 1. Pin and shared rule

- [ ] 1.1 Move `"github:HengYangDS/ethos"` to 0.3.0-beta.1, cue to 0.18.1 and node to 26.15.1 in
      `.config/mise/config.toml`, then regenerate `.config/mise/mise.lock` with native
      `mise lock`; done when the lock holds those versions for the declared platforms and
      `mise lock --check --json` reports no problem.
- [ ] 1.2 Move the outdated packages in `package-lock.json` to the latest stable releases (holding
      `@likec4/language-services` at 1.61.1, `knip` at 6.53.0 and `opentype.js` with its bundled
      supply at 2.0.0) and regenerate the LikeC4 supply; move the icon supply policy to
      lucide-static 1.96.0 and rewrite the icons; done when `npm ls --all` passes, `npm outdated`
      names only those three, and the LikeC4, icon and source-integrity checks pass.
- [ ] 1.3 Move `jdx/mise-action` in `.config/ci/pipeline.cue` to v5.7.0 and run
      `node tools/ci/projection.mjs --write`; done when `npm run check:ci` passes.
- [ ] 1.4 Apply `ethos lane repair-paradigm --apply` so `openspec/config.yaml` carries the new
      shared design rule on derived measures and protected outcomes and the repaired `docs/` pages
      carry canonical states without `canonical_for`; done when the paradigm report has no
      required gap.
- [ ] 1.5 Rebind the repository runtime to 0.3.0-beta.1 with `ethos hook install` and record the
      rollback digest; done when `ethos status --json` reports 0.3.0-beta.1 with no required gap.
- [ ] 1.6 Record the move under `Unreleased` in `CHANGELOG.md`; done when
      `ethos lane format --check --json` passes.

## 2. Verification

- [ ] 2.1 Check the repository on 0.3.0-beta.1; done when `mise run check` passes and
      `ethos prove --readiness --execute` passes.
