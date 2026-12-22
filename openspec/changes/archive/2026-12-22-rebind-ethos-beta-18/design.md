## Context

See [proposal.md](proposal.md). ETHOS 0.2.0-beta.18 accepts `[screen]` in `.ethos/profile.toml`: the modules that
may write standard output or standard error (product design contract, Screen Surface). The fleet scan of
2026-12-22 at ETHOS dev `31e7b19eb` found this repository at zero `screen-output` and zero `structured-logging`
gaps on `dev` `38f44df4`.

## Goals / Non-Goals

**Goals:**

- One pin names ETHOS 0.2.0-beta.18, its lock entries carry the new checksums and provenance.
- The repository declares the modules that write its screen streams.

**Non-Goals:**

- Changing what the CLI or the tools write: the scan reports no gap, so no output changes.
- Moving to another ETHOS version, or rewriting the rest of the lock.

## Decisions

- **Lock the one tool.** `mise lock github:HengYangDS/ethos` after the pin change writes the new entries; no other
  entry moves.
- **Two screen modules.** `src/cli/report.mjs` writes the CLI's result, refusal, failure and progress streams, and
  `tools/presentation.mjs` writes the repository tools' result lines and diagnostics. The two worker modules
  (`src/importers/likec4-worker.mjs`, `src/map/guide-parse-worker.mjs`) write standard output as a data channel to
  their parent process, not a screen stream, and are not declared.
- **No output change.** With zero reported gaps, the declaration records the modules that already write; the CLI's
  behaviour and bytes stay as they are.

## Risks / Trade-offs

- [A new module that writes screen streams is not declared] → the paradigm reports `screen-output` or
  `structured-logging` for it, and the declaration is extended then.
- [GitHub's unauthenticated attestation API rate limit during install] → unchanged from the 0.2.0-beta.14 pin; the
  proof's locked install verifies provenance again.
- [The JavaScript compact-JSON rule matches `console.log` and `process.stdout.write` only] → the declared modules
  print compact JSON through `stream.write` (`sayJson`, the CLI's `--json` path) and beta.18 reports no gap; if a
  later ETHOS widens the form, those writes would be reported as `screen-output` even inside a declared module and
  need a Change of their own.
