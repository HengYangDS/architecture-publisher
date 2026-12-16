## Context

See [proposal.md](proposal.md). `guideOf` in `src/projection.mjs` already reads every file the guide cites alone at
the pin through `readAtPin`, and refuses with `guide_file_missing` a path that is no file there. The files the model
binds are read by `bindSources`. Archify counts a file's lines as the pieces between line breaks, less one when the
file ends with a break (`sourceLineCount` in its `repository-evidence.mjs`), and refuses a diagram source whose line
lies past that count, and a draft `@source` that a `@code` block shows; any other `@source` it tries and, when the
range fails, leaves a plain reference without a refusal. Its parser accepts a draft range from line 0 or backward.

## Goals / Non-Goals

**Goals:**

- A citation the delivery prints names lines its file holds at the pin, for every medium, before anything is written.

**Non-Goals:**

- Checking that the cited lines say what the text claims: that is the reader's and the reviewer's.
- Checking a range without a checkout: nothing is read at the pin then, as with a missing file.

## Decisions

- **Refuse where the missing file is refused.** `guideOf` already holds every citation and reads the files at the pin;
  it counts the lines of each cited file and refuses a range past the count in the same place, so plates, page and
  check refuse alike and before the plan.
- **One reader at the pin.** `readAtPin` returns each file's line count beside its digest, counted as Archify counts,
  and `guideOf` reads the files the binding already holds through it too, so one count serves every citation.
- **A range is lines of its file or it is refused.** It runs forward from line 1 at the earliest to the file's last
  line at the latest, so a range that starts at 0 or runs backward is refused with one past the end: each names lines
  the pin does not hold.
- **A code of its own.** `guide_range_missing` says what to fix (the range), where `guide_file_missing` says the
  file is gone; both join `guide_missing` in the refusal registry.

## Risks / Trade-offs

- Reading the bound files whose lines the guide cites again at the pin costs one more `git cat-file --batch` and one
  more walk of the pin's history for their change times, where before a guide that cited only bound files read
  nothing → measured by the review at 0.10 s for one path over this repository's 1,748 commits; if a large history
  makes it matter, the binding's records can carry their line counts, read where their bytes already are.
