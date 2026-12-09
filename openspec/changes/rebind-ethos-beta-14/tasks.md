Every command named here is light, except the repository's check and the full proof: each of those runs as the
child of one host ticket. No task changes a pipeline, gate, specification, Skill or other declaration.

## 1. Declaration

- [ ] 1.1 Replace the `[tools."http:ethos"]` table in `.config/mise/config.toml` with the 0.2.0-beta.14 rows.
      Done when the version and the linux-arm64, linux-x64 and macos-arm64 rows equal the release's published
      assets, each checksum equals that asset's published digest, and every row keeps `bin_path = "ethos/bin"`.
- [ ] 1.2 Lock the declaration with native `mise lock`. Done when `.config/mise/mise.lock` names 0.2.0-beta.14
      for those three platforms with the same checksums, holds no 0.2.0-beta.12 entry, and keeps version 3.

## 2. Record and verify

- [ ] 2.1 Record the move under `Unreleased` in `CHANGELOG.md`. Done when the entry names 0.2.0-beta.14 and the
      check's formatting stage passes.
- [ ] 2.2 Run the repository's check on the lane head. Done when `mise run check` passes.
- [ ] 2.3 Run the full proof on the lane head. Done when it reports `proven`.
