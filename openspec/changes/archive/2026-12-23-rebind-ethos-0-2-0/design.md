## Context

See [proposal.md](proposal.md). ETHOS 0.2.0 is the first stable release after 0.2.0-beta.18. The reference move
in `data-department-work-guidelines` (`rebind-ethos-0-2-0`, commits `40b29d9e` and `e7b2c34d`) changed only the
pin, `mise.lock` and `CHANGELOG.md` for that repository.

## Goals / Non-Goals

**Goals:**

- One pin names ETHOS 0.2.0, and its lock entries carry the new checksums and provenance.

**Non-Goals:**

- Changing the CLI, the tools, `.ethos/profile.toml`, the gates or the works.

## Decisions

- **Lock the one tool.** `mise lock github:HengYangDS/ethos` after the pin change writes the new entries; no other
  entry moves.
- **No other file.** 0.2.0 reports no new gap for the declared screen modules and changes no gate this repository
  runs.

## Risks / Trade-offs

- [0.2.0 was cut without a release candidate and without the observation stage] → DR-0053 in ETHOS waives that
  stage evidence for 0.2.0 alone; the owner approved the move for all managed repositories.
- [The JavaScript compact-JSON rule matches `console.log` and `process.stdout.write` only] → unchanged from
  beta.18; if a later ETHOS widens the form, the declared modules' compact JSON would be reported and need a
  Change of their own.
