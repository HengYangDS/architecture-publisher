## Context

See [proposal.md](proposal.md) for why this exists.

`npm pack` copies `package.json`'s `files` selection plus every bundled dependency's directory out of the install
tree it runs in; nothing reads the lock. Three carriers already state what the correct result is, and none was
consulted at packing time:

- `package-lock.json` records each bundled package, and each package it pulls in, with `inBundle: true`, an exact
  `version` and `integrity`. `tests/installed-cli.test.mjs` holds an installed package to it, but only after it has
  packed the same unverified tree.
- `node_modules/.package-lock.json`, which npm writes on every install, states what is installed: name, version,
  integrity, `dev` and `optional` for every physical entry, and no entry for a package the running platform skipped.
- `supplies/likec4/supply.json` is committed and names `parser.mjs` with its bytes and SHA-256;
  `tools/supply/likec4.mjs --check` regenerates the file from the locked LikeC4 packages and refuses a committed
  supply that differs.

The two failure modes seen in 0.26.1 are each covered by the first two: a bundled package at a version the lock
does not record, and a generated parser built from an earlier install.

## Goals / Non-Goals

**Goals:**

- One check, run wherever a package archive is produced for release, that reports every way the archive differs
  from what the lock and the checkout say it should be, by file and by package.
- Fail before the archive is published or copied into a platform archive, so a stale pack cannot reach a Forge,
  npm or the tap.

**Non-Goals:**

- Reinstalling or repairing an install tree; the check reports and refuses, and `mise run bootstrap` is how the tree
  is made right.
- Comparing with a packed archive fetched from npm; it reads only the checkout and the lock, so it works offline.
- Running `npm ci` or `npm pack` for a second time; the gate reads the archive that was already produced.

## Decisions

1. **One module, `tools/checks/locked-pack.mjs`, exporting `lockedPackProblems({root, archive})` and a CLI
   entrypoint that packs nothing.** It is given the checkout root and the archive bytes and returns a list of
   problems; each caller decides what to do with them.
   - Rests on: the same check is needed in `check:package` (archive packed into a temporary directory) and in
     `archive.mjs assemble` (`--package` names an archive from a previous pack). A single reader with two callers
     keeps one definition of "matches the lock".
   - Chosen because: putting the logic in either caller alone would leave the other with a weaker rule, which is
     the failure this change exists to end. `tests/module-boundaries.test.mjs` admits `tools/` importing only
     `tools/`; the module reads the archive with the existing `tools/release/archive/tar.mjs` reader.
   - Applies to: `tools/checks/locked-pack.mjs`, `tools/checks/package.mjs`, `tools/release/archive.mjs`.
2. **Three rules, each stated as a lock or checkout fact rather than a hash list.**
   - **The packed tree is the checkout.** Every regular file in the archive outside `package/node_modules/` must
     exist at the same relative path under the root with identical bytes. A file present in the checkout but
     absent from the archive is not a problem: the manifest's `files` selection and `.npmignore` decide what is
     packed, and restating that choice here would give the selection a second owner. A file in the archive that
     the checkout does not hold, or holds differently, is a problem.
   - **The packed bundled closure is the lock's.** For each package directory the archive carries under
     `package/node_modules/` (a scoped package directory or a nested `node_modules/` included), the lock must have
     the entry at the same path with `inBundle: true` and the `version` the packed `package.json` states; and every
     file of each lock entry marked `inBundle` must be in the archive at that path and equal the installed file,
     with no file missing on either side. An archive with no `package/package.json` is reported
     (`packed_manifest_absent`): it is not the checkout.
   - **The installed tree is the lock's.** `<root>/node_modules/.package-lock.json` must exist and, for every lock
     entry under `node_modules/` that is not `optional`, present that path with the lock's `integrity`; and it
     must hold no path the lock does not. A lock entry absent from the installed tree is a problem unless the lock
     marks it `optional`; npm records no hidden entry for a package the platform skipped, and the failing 0.26.1
     tree had none absent.
   - Chosen because: these rules name the three carriers that already exist and catch both observed failures. On
     the current checkout the lock installs 462 entries below `node_modules/` and the installed tree holds 376; the
     86 absent are all `optional` development entries (platform builds), which is why the optional rule is needed
     and sufficient.
3. **`check:package` and `archive.mjs assemble` both fail on any problem, and both report every problem, not the
   first.** `check:package` prints each problem and exits 1; `assemble` throws
   `archive_pack_mismatch:<first problem>` after listing them, before it reads a single platform.
4. **The `parser.mjs` binding is folded into rule 2 rather than restated.** The committed `supply.json` names the
   parser's bytes and SHA-256, and `npm run generate` is the only writer of `parser.mjs`, which `--check` verifies
   against the locked LikeC4 packages. `parser.mjs` is a packed file, so rule 1 already compares it byte for byte
   with the checkout; a checkout whose supply is stale is refused by `check:generated` before the pack is made.
   Restating the supply rule in this check would be a second owner of the same fact.

## Risks / Trade-offs

- [The check reads a possibly large archive into memory] → it holds one tarball of about 33 MB and one copy of the
  bundled closure of about 1 MB; the existing `readTar` already holds the archive whole. `assemble` does the same
  today for the parser supply.
- [The installed-tree rule could refuse a correct tree] → npm records every installed package in
  `node_modules/.package-lock.json`, optional skips excepted; a tree it cannot describe is one the check should
  refuse rather than trust. Where npm writes no hidden lockfile at all (an older npm), the rule refuses, which is
  right for a release gate.
- [A checkout with uncommitted changes is packed] → rule 1 compares against the checkout, not `HEAD`; that is the
  archive's stated origin. A release is packed from the accepted head, and `ethos prove` binds that commit.
- [Extra cost per check] → on the 0.26.1 archive, 341 entries and 7 bundled packages; the archive is read once,
  and the compare is one stat and one hash per file, and the suite's `check:package` grows by that much.

## Review

An independent review read the whole change before its archive and raised nine minor findings; each is answered
here or in code.

1. A nested `node_modules/` path was read as its containing package's. Answered in code: `installedDirectory`
   takes the last `node_modules/` segment, so each package is checked at its own path; a test packs a scoped and a
   nested package and reads each one's version.
2. The walk that extended the bundled set looked dependencies up by bare name and never matched an install path.
   Answered in code: the walk is removed; npm marks every bundled member `inBundle`, and rule 2 takes that set.
   Rule 3 checks every non-optional installed entry, which subsumes any reachable entry.
3. An archive with no `package/` entry passed when the lock bundled nothing. Answered in code: an archive without
   `package/package.json` is reported as `packed_manifest_absent`.
4. An archive carrying a symlink, or a file that is not gzip, makes `readTar` or `gunzip` fail the command instead
   of returning a problem. Kept: the gate refuses such an archive by failing, and the shared reader is unchanged.
5. The archive was gunzipped once per bundled package. Answered in code: one reading serves every rule.
6. No test covered a scoped or nested bundled package. Answered in code: the test named in 1 covers both.
7. This design and `docs/reference/development.md` overstated nested coverage and miscounted the installed tree.
   Answered: rules 2 and 3 above state what the code checks, and the counts are 462 against 376, 86 absent.
8. The changelog said the check runs before an archive is published; publication installs from the lock with
   `npm ci` and does not run this check. Answered: the entry says the archive is assembled.
9. `process.cwd()` names the checkout only when the command runs through npm at the package root. Answered in
   `docs/reference/development.md`, which says the working directory is read as the checkout.
