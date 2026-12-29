## Context

The methodology's tools section gave the draft command as `~/.local/bin/playwright screenshot`. That path belongs
to one host, and the repository's portability rule keeps host paths out of portable behavior and documents.

## Goals / Non-Goals

**Goals:**

- Name the command `playwright`, not a path on one machine.

**Non-Goals:**

- No change to how a draft is rendered.

## Decisions

### 1. A command, not a path

Where a document names a tool a reader must have on the path, it names the command.

## Risks / Trade-offs

None.
