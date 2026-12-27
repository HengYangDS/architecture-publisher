## Context

0.31.0 was recorded, proven and tagged from `7ee2970d` (archived change `record-0-31-0`); `ethos publish` pushed
`v0.31.0` to GitHub before the tag run finished, and that run failed on all three protected jobs because the Big Bank
tiered view drew its labels at 13.22 px against the 13.25 px floor. The fix `cf0871bd` and its archived change
`hold-previews-at-the-reading-floor` (closeout `5877269e`) are on `dev` and `main` has not moved. ETHOS refuses to
move a pushed tag (`release_tag_already_exists` on `--release`, `release_retag_target_not_mapped` on `--retag`) and
`publish` never advances a divergent tag, so a new patch version is the only path. The old tag stays on GitHub with
its failed run; it serves no release.

## Goals / Non-Goals

**Goals:**

- 0.31.1's notes carry the reading-floor fix; 0.31.0's section states what the `v0.31.0` tag holds.
- Every channel CONTRIBUTING names carries 0.31.1: the GitHub Release with its archives and declaration, the npm
  package, and `Formula/archpub.rb` in the Homebrew tap.

**Non-Goals:**

- Moving, deleting or re-pointing `v0.31.0`; ETHOS offers no such operation.
- Any source change; the release records and tags what `dev` already holds.

## Decisions

**A patch release.** The fix changes one ranking criterion in the map choice and is not breaking; 0.31.1 follows
0.31.0 by a patch step.

**The changelog split.** The fix entry moved into `[0.31.0]` while that release was unpublished; with the tag fixed
at `7ee2970d`, `[0.31.0]` states the tag's items again and `[0.31.1]` holds the fix.

## Risks / Trade-offs

- A reader of the `v0.31.0` tag on GitHub sees no Release and a failed tag run; the Release of 0.31.1 is the
  published one → the Release notes of 0.31.1 lead with the fix, and the tag run of `v0.31.1` must pass on npm and
  the protected checks before the release is called finished.
- A work that pins 0.31.0 stays on it until its own pin change; the tap, npm and GitHub must all serve 0.31.1 before
  the release is called finished → each channel is read back after publication.
