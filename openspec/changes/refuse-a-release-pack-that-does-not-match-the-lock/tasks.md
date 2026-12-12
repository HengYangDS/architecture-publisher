# Tasks

## 1. The check and its regression

- [x] 1.1 Write `tests/locked-pack.test.mjs` first, against fixtures for each rule, and confirm it fails because
      `tools/checks/locked-pack.mjs` does not exist. Checks cover: a matching archive reports no problem; a packed
      file that differs from the checkout and a packed file the checkout lacks are each reported by path; a bundled
      package whose lock version differs, whose lock entry is not `inBundle`, or whose entry the lock lacks is
      reported; a bundled file that differs or is missing on either side is reported; a hidden package lock that
      omits an entry the lock installs, records a wrong integrity, or holds an entry the lock lacks is reported,
      and one that omits only an `optional` entry is not. The first run failed with `ERR_MODULE_NOT_FOUND` for the
      module; the file now passes all nine checks, the last two holding a scoped and a nested bundled package, and
      an archive that carries no manifest.
- [x] 1.2 Implement `tools/checks/locked-pack.mjs` with `lockedPackProblems({root, archive, lock?})` and verify
      1.1's test passes. Done when the test file passes and the module reads the archive with
      `tools/release/archive/tar.mjs`. The file passes; the module imports that reader.

## 2. The two callers

- [x] 2.1 Run the check in `tools/checks/package.mjs` after `npm pack`, printing each problem and exiting 1; verify
      by running `npm run check:package` on this checkout and seeing it pass, and by a test that packs a fixture
      checkout with a tampered `node_modules` file and sees the command fail. `npm run check:package` passed;
      2.1's caller test packs a fixture whose lock moved past its install and sees exit 1 with
      `bundle_version_differs:node_modules/commander`.
- [x] 2.2 Run the check in `tools/release/archive.mjs assemble` on `--package` before assembling, refusing with
      `archive_pack_mismatch:<first problem>`; verify with a test that an archive cut from a mismatched tree is
      refused before any platform archive is written. The caller test sees the refusal and an empty output
      directory; the pre-replacement 0.26.1 archive reports the four differences the release carried.

## 3. Documented, formatted and validated

- [x] 3.1 Say what the check binds in `docs/reference/development.md` and how a maintainer packs a release in
      `CONTRIBUTING.md`; record the fix under `Unreleased` in `CHANGELOG.md`. Verify: `npm run check:docs`,
      `npm run check:format` and `npm run check:spec` pass. All three pass; the docs lint 0 issues and strict
      validation reports 15 passed.
- [x] 3.2 Run `npm run check:static` and the new test file on the lane and verify both pass. Both pass: every gate
      from `check:generated` to `check:spec` ran without an error, and the seven checks of `tests/locked-pack.test.mjs`
      pass.

## Workflow follow-up

- Obtain a passing full proof of the exact head, land through the lane, and archive this Change with the repository's
  native lifecycle.
