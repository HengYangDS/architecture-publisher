## Context

The tutorial was run step by step against the dev command in a temporary directory: the sample repository, the
model, `check`, `build`, `accept` and `publish` all behaved as the tutorial states. The only difference was the
three balance figures in the sample `check` output.

## Goals / Non-Goals

**Goals:**

- The sample output matches what the dev command prints for the tutorial's model.

**Non-Goals:**

- No change to the tutorial's steps or prose; no product change.

## Decisions

### 1. Take the figures from a fresh run

The three figures come from running the tutorial's own model through the dev command; the sample commit hash stays
as the example it is.

## Risks / Trade-offs

None.
