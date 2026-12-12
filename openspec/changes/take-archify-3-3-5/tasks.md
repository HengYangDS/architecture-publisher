# Tasks

## 1. Take the release artifact

- [x] 1.1 Verify the official v3.3.5 tag and rebuild its archive with the canonical toolchain; done when the
      rebuilt digest equals the archive committed at the tag. The annotated tag `a59f876c` points at `9045d283`;
      `scripts/build-zip.sh` under Node 22.23.5 produced 511 files with sha256 `9bd02384…3277`, the same bytes the
      tag commits.
- [x] 1.2 Replace the archive with `archify-3.3.5.zip` and write the supply files: the 132 paths the 3.3.0 supply
      holds plus every module they reach through a static import or a literal `import()` target, taken from the new
      archive, none edited; `modules/` and `story/cli.mjs` stay out as companion trees no publisher path runs.
      `supply.json` restates the version, the source commit, the archive digest and each file's digest. Done when
      every bundled file equals its archive member and the closure has no unresolved import. Done: 214 files, each
      digest recomputed and equal to its archive member; 82 added, 0 dropped, 0 unresolved; the CLI starts and runs
      `validate`.
- [x] 1.3 Name the new archive and its members in the upstream source contract and regenerate the supplies table;
      done when `check:generated`, `check:docs` and the source-integrity gate pass. Done: the contract names 214
      members under the archive digest, `tools/docs/references.mjs --write` restates 3.3.5, and both checks pass.

## 2. The full check

- [x] 2.1 Run the full check on the change head under one host ticket; done when every gate passes and the change
      is proven. Met 2026-12-12: head `a36c7bb5` passed all 13 gates under one host ticket queued 18:24:02Z and
      released 18:45:38Z, attestation `8eed928a…bfa`.
