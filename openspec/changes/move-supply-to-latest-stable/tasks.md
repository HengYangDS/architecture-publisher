## 1. The moves

- [x] 1.1 Move the six npm pins and the `minimatch` override and re-resolve the lock with
      `npm install --package-lock-only` and `npm update --package-lock-only`. Done when the lock diff holds version
      moves and arrivals only, every `resolved` URL is on `registry.npmjs.org` and every entry keeps its integrity. On
      `dev` 60108ca4: 84 moves and one arrival (`globster`), none removed; `devEngines` names Node 26.14.0.
- [x] 1.2 Move Node with `mise upgrade --bump node`. Done when mise's pin and lock name Node 26.14.0 and
      `mise lock --check` passes. Both hold; the lock stays at version 3.
- [x] 1.3 Name Lucide 1.88.0 in the icon policy and write the icon supply with `node tools/supply/icons.mjs --write`.
      Done when `node tools/supply/icons.mjs --check` verifies it and the added, removed and redrawn icons are
      counted here. Verified: 2453 icons become 2506, 53 added, none removed, 540 redrawn.
- [x] 1.4 Write the LikeC4 parser's supply with `node tools/supply/likec4.mjs --write`. Done when `--check` verifies
      it and the packages whose versions moved are named here. Verified: fast-equals 6.4.3, immer 11.2.14 and
      tinyrainbow 3.2.1.
- [x] 1.5 Pin the digest of the bundled example's plates that Lucide 1.88.0 redraws. Done when
      `tests/poster-palette-key.test.mjs` passes and its comment names the redrawn icons and the earlier digest.
      `aff5650c…` replaces `f303c9bd…` for the bank's `app-window` and `database`; the file's 8 tests pass.

## 2. Record and checks

- [x] 2.1 Record the move under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes. It passes
      after the review's wording fixes; `npm run check` passed on 4ba57341 under a host ticket.
- [x] 2.2 Measure 1.1, 1.3 and 1.5 on the lane's base as it stands before landing. Done when the counts in 1.1, 1.3
      and 1.5 are that base's. The base is `dev` 60108ca4, on which they were measured; archpub's portrait booklet
      lands after this Change.
- [x] 2.3 Install from the moved lock and run `mise run check` on the lane under a host ticket. Done when the
      installed tree matches the lock and the check passes. `npm ls --all` passes with 376 installed entries equal to
      the lock; the check passed on 4ba57341, and later commits change only this Change's documents.

## Workflow follow-up

- If `dev` moves before this Change lands, the lane is refreshed onto it and 2.2 and 2.3 run again.
- The full ETHOS proof runs on the archived head under one host ticket, and the hosted runs on both Forges qualify
  the proposal before it lands; archpub publishes `dev`.
