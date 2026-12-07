# Design

## Context

ETHOS declares one changelog preamble sentence in its repository paradigm and reports
`changelog-preamble` when a governed changelog's opening does not carry it. The obligation reports
and does not block: the accepted requirement in `repository-paradigm` keeps a changelog
report-only, so rewording one is the repository's own act. See `proposal.md` for why, and "A
changelog preamble links no versioned format page" for the obligation.

## Goals / Non-Goals

**Goals:**

- The preamble carries the sentence ETHOS declares, so the report names no `changelog-preamble` gap.
- The preamble keeps the repository's own statements about what the file records and about versions
  below `1.0.0`.
- Every reference-style link definition for the two conventions names the unversioned site.

**Non-Goals:**

- Changing the format version the repository follows. The paradigm owns it.
- Changing the entry grammar or any source, test or CI file.
- Touching any other governed repository's preamble.

## Decisions

### 1. State the declared sentence in place of the repository's own wording

The preamble says "The format is based on [Keep a Changelog], and this project adheres to [Semantic
Versioning]." The check compares the declared sentence as words, so a paraphrase does not satisfy
it. The sentence becomes the declared one and the surrounding sentences stay.

### 2. This file uses reference-style links; their definitions carry the version

The opening sentence names the two conventions through references, and the definitions at the file's
end hold the addresses, versioned until now. Both definitions point at the unversioned sites. The
check reads the preamble's opening, and a versioned address anywhere in the file would still tell a
reader the format version the paradigm owns.

Alternative considered: turn the preamble's two references into inline links and leave the
definitions alone. Rejected because the definitions would keep the version and any other reference
to them would inherit it.

### 3. Leave released entries as written

`preamble_errors` reads the opening alone. Released entries are history and stay as written.

## Risks / Trade-offs

- A wrong word in the sentence keeps the gap → the paradigm repair names the sentence ETHOS
  declares, so the next edit copies it from there.
- A reader loses the exact format version from the file → the links lead to the pages that state it.

## Migration Plan

One commit on the lane's branch changes `CHANGELOG.md`. No step reads the version from the preamble
at build time, so no rollback beyond `git revert` is needed.

## Open Questions

None.
