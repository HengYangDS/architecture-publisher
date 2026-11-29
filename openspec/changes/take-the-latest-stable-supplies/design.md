## Context

See [proposal.md](proposal.md). On 2026-11-29 the repository's 24 npm pins, its four overrides, its five mise tools
and its CI's mise were compared with their registries' latest releases. The runtime dependencies, three of the
overrides, Typst, Node, npm, Taplo and mise are already at their latest. The repository's release age is a day for
both mise (`minimum_release_age`) and npm (`min-release-age`).

## Goals / Non-Goals

**Goals:**

- Every pin and override is at its latest stable release that is at least a day old, or its exception is stated.

**Non-Goals:**

- ETHOS and what its model generates: they move with a new ETHOS binding.
- Python: the repository runs none of its own, and the owner keeps 3.14 (relayed, 2026-11-29).

## Decisions

1. Each pin moves by its owner's tool, and every generated file is written by its own.
   - Rests on: `mise lock` for mise's lock; npm's install with `--save-exact` and `--before` for the pins and the
     lock; `tools/supply/icons.mjs` for the icon supply; `cue fmt` and `tools/ci/projection.mjs` for the CI.
   - Chosen because: no generated file is edited by hand, and one script makes the moves in the reviewed copy and
     again in the lane.
   - Applies to: every moved file but the knip configuration and the test fixture.
2. The lock is resolved at a fixed floor, 2026-11-28 10:00 UTC.
   - Rests on: the newest moved release is Lucide 1.83.0 (2026-11-28 06:12 UTC); Lucide 1.84.0 (2026-11-29 06:13
     UTC) was under a day old when the copy was made.
   - Chosen because: the release age alone moves with the clock, so a lane started later could resolve a newer
     release than the copy that was reviewed and tested. With the floor the lane resolves the same lock, which its
     work step compares with the copy's byte for byte.
   - Applies to: `package-lock.json`.
3. `@likec4/language-services` stays at 1.60.0.
   - Rests on: the repository's LikeC4 supply guard admits a parser bundle whose one external import is `pnpapi`, the
     one 1.60.0's bundle has (5,266,624 bytes). 1.61.1's bundle has no external import at all (8,195,523 bytes), and
     the guard refuses it with `likec4_supply_external_import_changed` (2026-11-29). It refused 1.61.0 the same way
     on 2026-11-18.
   - Chosen because: admitting a bundle with no external import is a change to the guard, which is not a supply move.
   - Applies to: `package.json`. The repository's holder takes it next: a Change that lets the guard admit a bundle
     with no external import and moves LikeC4 to its latest release, started once this Change has landed.
4. The CI's `jdx/mise-action` stays at v5.3.0.
   - Rests on: v5.4.0 was published on 2026-11-28 at 17:53 UTC and was under a day old when the copy was made.
   - Chosen because: the release age holds for every pin.
   - Applies to: `.config/ci/pipeline.cue`. The repository's holder moves it to v5.4.0 in the same next Change, which
     starts after 2026-11-29 17:53 UTC, when v5.4.0 is a day old.

## Risks / Trade-offs

- [A redrawn icon changes a published work's figures] → no published work names any of the 49 redrawn icons
  (architecture-publications, 2026-11-29). The bundled example names `smartphone` for its mobile app, so its plates
  change, and three tests that pin their digests are pinned again; with Lucide 1.74.0's artwork in place the tests
  pass on their old digests (2026-11-29). The twelve published editions built with this Change's copy equal those
  built for 0.23.0 file for file, but for each manifest's digest of the icon supply (2026-11-29 19:16). A work moves
  only when it is pinned to a release with this Change.
- [The lock resolves differently in the lane] → the work step's lock check compares every entry with the reviewed
  copy's and stops on any difference.
