# Design

## Context

The vendored Archify has one source: the official release archive. Three carriers derive from it and must agree:
the archive under `tools/supply/archives/`; `renderers/archify/supply/supply.json`, which states the version, the
source commit, the archive digest and each bundled file's digest; and the upstream source contract in
`.ethos/profile.toml`, which maps each bundled file to its archive member under the same digest. The supplies table
in `docs/reference/operations.md` is generated from `supply.json` by `tools/docs/references.mjs` and is not edited
by hand.

The owner decided on 2026-11-25 10:37 that the works stay on publisher 0.18.0 until an Archify release holds the
`feedback_links` fix; then the publisher takes it and the works move. v3.3.5 is the first stable release whose
explainer meta accepts `feedback_links`, and the owner accepted the swap on 2026-12-07 18:05:52.

The release artifact was rebuilt from its official tag: v3.3.5's annotated tag points to commit `9045d283`, and an
official Node 22 / zlib `1.3.1-e00f703` build of that commit reproduces the zip committed in the tag byte for byte,
digest `9bd02384334090925b39bd08475b08853969c123bd8d120e85eefcc11c903277`.

## Goals / Non-Goals

**Goals:**

- Replace the 3.3.0 archive, bundle and contract with the 3.3.5 release from the one verified artifact.
- Keep the version, the digests and the bytes in every carrier agreeing, and prove it with the full check.

**Non-Goals:**

- No publisher version bump, tag or publication here; the version is set after the full check passes.
- No works move here; that is its own change in the works repository.
- No local modification of the vendored release.

## Decisions

- **The archive is the single source.** Every carrier is updated from one verified artifact, so the version, the
  digests and the bytes cannot disagree.
- **The closure follows what the CLI loads, not only static imports.** The first attempt resolved static imports
  alone, took 185 files, and proved the point: `node-behavior` failed 61 tests because the bundled CLI could not
  start — `bin/archify.mjs` loads `bin/cli/*` through literal `import()` calls, and 3.3.0 had no such directory.
  The gate caught it before the change landed; the rule now includes those literals.
- **The selection rule.** The bundle holds the 132 paths the 3.3.0 supply already holds plus every module they
  reach inside the 3.3.5 archive: their static imports, and the literal `import()` targets the CLI loads at
  start-up. 3.3.5 splits the command surface into `bin/cli/*`, so a static-only closure leaves the CLI unable to
  start; the released CLI names each of those modules as a string literal, which is what makes them findable. Two
  companion trees stay out because no bundled path reaches them on a path the publisher runs: `modules/` is the
  Code Analysis product shipped for its own command, and `story/cli.mjs` is the story command's entry. The rule
  keeps the bundle's shape stable across a version bump: files the new release adds to the closure are included,
  files it drops are absent from both the bundle and the contract, and no bundled file is edited. The closure holds
  214 files, 82 more than 3.3.0's 132, and drops none.
- **Take the release archive, not a patch.** The bundle is the unmodified release; a local patch to 3.3.0 would take
  on a vendor modification with its own provenance and maintenance. Keeping 3.3.0 was rejected because the fix the
  works waits on exists only in 3.3.5.
- **One view's choice moves with 3.3.5's layout, and its rule is held on hand-made measures.** On 3.3.0 the best
  narrow preview of AIGW's adapters view crowded one card side and crossed one route, so the view took its wide
  diagram above its steps. 3.3.5 lays that preview clean on every measure ranked before the place a preview takes,
  and that place then outranks the two doubled routes and one crowded label the preview keeps; the wide diagram is
  unchanged (measured 2026-12-13, each layout's group on its own). The tests that encoded a release's placement are
  restated with that measurement, and the ordering rule itself is pinned on hand-made measures so a later release's
  layout cannot silently retire it.

## Risks / Trade-offs

- **The closure may differ from 3.3.0's.** The extraction reports both directions, and `source-integrity` resolves
  every contract member against the archive digest, so a contract that disagrees with the archive fails the gate.
- **Rendering may change for the twelve works.** That is checked at the works step, which re-renders with the
  released publisher, and lies outside this change.
- **Vendoring a release copies its whole surface.** That is the existing arrangement and the reason the contract
  names every bundled byte; the trade-off is a larger diff per version bump in exchange for provenance.

## Review

An independent review read the change before its archive in two passes, both through ocr 1.14.11 on the provider
`ucloud` with model `claude-fable-5-2`.

The first pass read the range `d6d3241684ad..4c2ddf3ff333` — the archive, the supply, the contract, the docs and the
changelog — and ended `partial`: 101 of its 145 selected items could not be read (14 of 1409 model requests failed
and two were cancelled), and it raised 40 findings. It reads no Markdown, so the design, the changelog and the
documentation of this range were not part of it. All 40 findings sit inside `renderers/archify/supply/`, the
vendored release, whose bytes this change copies unmodified. The non-goal answers them: the release is taken as
published and not patched, and each finding belongs to Archify upstream. The one that bears on what this change
bundles is answered here:

- **`locales/manifest.json` enrolls `th`, with no `th.json` bundled** (finding 40, the only high one). Read against
  both releases: 3.3.0's manifest enrolls `ar` and `ru`, and 3.3.0's bundle carries neither; 3.3.5's manifest enrolls
  `ar`, `ru` and `th`, and this bundle carries none of the three. The selection rule takes the paths the bundled code
  reaches, not the files a manifest names, so the shape is 3.3.0's, inherited unchanged rather than introduced here.
  The works name `en` and `zh-CN` only, both bundled, so the gap is inert for every publication; a later change could
  take the catalogs the manifest enrolls.

The second pass scanned `tests/map-choice.test.mjs`, the one file the range review did not reach, and raised five
findings on it. Each is answered in code:

1. Six casts of one view to `any`, one per call, are now one `chosenOf` helper, which states why the cast is there.
2. The zeroed-measure literal repeated in two ranking tests is now one `CLEAN_METRICS` constant, so a measure added
   to the ranking is added in one place.
3. A pinned label's connection is asserted present before its offsets are read, so a missing id names itself instead
   of failing as a `TypeError` without it.
4. The layout test's comment named five parts while its probe covered two; the probe now covers all five.
5. The per-test `card` and `route` builders are kept: each test states only the shape it builds, and the two that
   compare measures share the constant in 2.

These answers came after both passes, so neither read the final test file; the suite and the change's gates read it
instead.
