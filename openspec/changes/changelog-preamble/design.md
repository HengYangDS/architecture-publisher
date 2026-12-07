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
- The file carries no reference-style definition left unused by the change.

**Non-Goals:**

- Changing the format version the repository follows. The paradigm owns it.
- Changing the entry grammar or any source, test or CI file.
- Touching any other governed repository's preamble.

## Decisions

### 1. State the declared sentence in place of the repository's own wording

The preamble says "The format is based on [Keep a Changelog], and this project adheres to [Semantic
Versioning]." The check compares the declared sentence as words, so a paraphrase does not satisfy
it. The sentence becomes the declared one and the surrounding sentences stay.

### 2. The declared sentence uses inline links, and the old definitions go

The opening sentence used to name the two conventions through reference-style links, with their
definitions at the file's end. `preamble_errors` compares the declared sentence as words, but it
reads a reference-style link as no link at all: a preamble written that way reports
`release_changelog_preamble_sentence_missing` (measured on 2026-12-08 against 0.2.0-beta.14's
checker). So the declared sentence goes in with inline links, exactly as ETHOS declares it.

That leaves the two definitions at the file's end unused. Markdownlint's MD053 refuses an unused
link reference definition, so both definitions are removed in the same commit. Alternative
considered: keep the definitions and point them at the unversioned sites. Rejected because the
sentence would still have to carry inline links, and the definitions would then be exactly the
unused ones MD053 refuses.

Alternative considered: keep reference-style links and accept the gap. Rejected because the change
exists to close the gap.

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
