## Context

The booklet spread test measures the gaps in a Chinese booklet's justified lines from `pdftotext -bbox` output. The
fixture already searched Homebrew's prefixes, so the test passed where Poppler came from Homebrew and failed
everywhere else.

## Goals / Non-Goals

**Goals:** every runner that installs from the lock has `pdftotext`; a runner that lacks it says so.

**Non-Goals:** changing the measure, the booklet, or any other pinned tool.

## Decisions

- **Supply Poppler through mise's conda backend.** mise's registry names `poppler` as `conda:poppler`, so the
  repository's one tool owner supplies it on macOS and both Linux platforms with locked checksums, with no system
  package step in the CI model. 26.12.0 is the latest stable release older than the repository's 24-hour release
  age. Rejected: an apt or Homebrew step in each job, which would add a second installer per platform outside the lock.
- **Skip with a reason rather than fail.** A local run without mise's tools still reports the measure test as skipped
  with the program named, so a missing tool is visible and is not mistaken for a broken measure.

## Risks / Trade-offs

- The conda packages add about a thousand lines to `mise.lock`; they are mise's own output for the declared platforms.
- A runner whose mise install fails would now skip the test instead of failing it. The proof and the hosted jobs
  install from the lock, so the skip appears only where the tool really is absent.
