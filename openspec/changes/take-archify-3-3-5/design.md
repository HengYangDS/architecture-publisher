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
- **The selection rule.** The bundle holds the 132 paths the 3.3.0 supply already holds plus every module they
  import statically, resolved inside the 3.3.5 archive. That is the rule the 3.3.0 take used, so the bundle's shape
  stays stable across a version bump: files the new release adds to the closure are included, files it drops from
  it are absent from both the bundle and the contract, and no bundled file is edited. The closure adds 53 files and
  drops none, so the bundle holds 185 files.
- **Take the release archive, not a patch.** The bundle is the unmodified release; a local patch to 3.3.0 would take
  on a vendor modification with its own provenance and maintenance. Keeping 3.3.0 was rejected because the fix the
  works waits on exists only in 3.3.5.

## Risks / Trade-offs

- **The closure may differ from 3.3.0's.** The extraction reports both directions, and `source-integrity` resolves
  every contract member against the archive digest, so a contract that disagrees with the archive fails the gate.
- **Rendering may change for the twelve works.** That is checked at the works step, which re-renders with the
  released publisher, and lies outside this change.
- **Vendoring a release copies its whole surface.** That is the existing arrangement and the reason the contract
  names every bundled byte; the trade-off is a larger diff per version bump in exchange for provenance.
