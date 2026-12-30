## Context

The reference pages are the place a reader checks what holds now. Three of them still name paths from earlier
layouts: a root `knip.toml` that moved into `.config/checks/`, the removed `src/edition` directory, and an example
model whose credential component never existed. The roadmap also records a committee's read-only verification with
line numbers that have since drifted, and names a local ledger as a source.

## Goals / Non-Goals

**Goals:**

- Every repository path a reference page names exists, or the page says the path belonged to an earlier layout.
- A measurement the page records stays a record of that round, with where the same value lives now.

**Non-Goals:**

- Rewriting the roadmap's committee record beyond these paths and values.
- Any source or test change; `tests/evolution-queue.test.mjs` stays the owner of the maintenance rule.

## Decisions

**Keep the record, correct its tense.** The roadmap's measurement paragraph is a dated record of what the
rapporteur verified, so it keeps its values (1600 pt, 2400 px, 1.6, 1.4 and `8 5`) and states them as that round's
reading, adding where the typesetting and the edge values live now.

**Use real paths in the model example.** The example keeps two components, one claiming a directory and one a file,
so that a claim of the file itself is more specific than the directory; it now uses `src/cli/` and
`src/cli/report.mjs` with `src/cli/outcomes.json`, which the checkout holds.

## Risks / Trade-offs

- A reader who took `src/cli/credential/` as part of this repository was misled → the example now names only paths
  that exist.
- The roadmap's record reads differently once its tense is corrected → its values and its seat attribution stay
  unchanged.
