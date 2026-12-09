Every command named here is light, except the repository's check and the full proof: each of those runs as the
child of one host ticket. No task changes a pipeline, gate, specification, Skill or other declaration.

## 1. Declaration

- [x] 1.1 Replace the `[tools."http:ethos"]` table in `.config/mise/config.toml` with the 0.2.0-beta.14 rows.
      Done when the version and the linux-arm64, linux-x64 and macos-arm64 rows equal the release's published
      assets, each checksum equals that asset's published digest, and every row keeps `bin_path = "ethos/bin"`.
      Met 2026-12-09 12:41 CST: each row and checksum equals the asset's published digest
      (`gh release view v0.2.0-beta.14 --repo HengYangDS/ethos`).
- [x] 1.2 Lock the declaration with native `mise lock`. Done when `.config/mise/mise.lock` names 0.2.0-beta.14
      for those three platforms with the same checksums, holds no 0.2.0-beta.12 entry, and keeps version 3.
      Met 2026-12-09 12:44 CST: the lock holds version 3, the three platforms and their checksums, and mise
      pruned the 0.2.0-beta.12 entry.

## 2. Record and verify

- [x] 2.1 Record the move under `Unreleased` in `CHANGELOG.md`. Done when the entry names 0.2.0-beta.14 and the
      check's formatting stage passes. Met 2026-12-09 12:44 CST: the entry names 0.2.0-beta.14, and
      `ethos lane format --check` passed in the lane.
- [x] 2.2 Run the repository's check on the lane head. Done when `mise run check` passes. Met on `80114da`,
      ticket `01796821808698985000-68169` queued 13:10:08Z and done 13:20:34Z: 946 tests, 944 passed, 0 failed,
      2 skipped; static, coverage and packed package pass.
- [x] 2.3 Run the full proof on the lane head. Done when it reports `proven`. Met on `80114da`, ticket
      `01796823508004391000-85175` queued 13:38:28Z and finished 14:04:06Z: `proven`, 13 gates passed,
      next action `ethos land`.
