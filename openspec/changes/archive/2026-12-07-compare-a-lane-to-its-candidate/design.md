# Design

## Context

The branch roles are fixed by the repository paradigm: release `main`, accepted `dev`, candidate `candidate/dev`, Work
Lanes under `work/`. `ethos lane start` takes `--base` and defaults it to the candidate, so a lane's branch is a
descendant of the candidate, not of the accepted branch. The queue test reads the checkout's changes against `dev`
and attributes all of them to every active Change. See `proposal.md` for the measurement.

## Goals / Non-Goals

**Goals:**

- The queue test names a lane's own commits and nothing the candidate already holds.
- A hosted job that checks a released head, where no candidate ref is fetched, still compares against `dev`.

**Non-Goals:**

- Changing what a `maintenance` Change may change, or the queue's order.
- Changing any source, gate or delivered byte.

## Decisions

### 1. Compare against the candidate branch, falling back to the accepted branch

The test reads `candidate/dev` first and `dev` second, local refs then remote ones, the way it already reads `dev`.
A lane starts from the candidate, so the merge base with the candidate is the branch point; a hosted job that checks
`dev` or `main` has no candidate ref and falls back to `dev`, as today.

Alternative considered: compare against `HEAD`'s first commit (`git merge-base --fork-point`). Rejected because a
fork point depends on the reflog, which a fresh clone lacks.

Alternative considered: name each Change's files in its proposal and check those. Rejected: it moves the proof from
the checkout to a claim inside the Change.

### 2. State the base in the contract

The contract's Queue paragraph says which branch the test compares against, so a reader learns the rule from the
contract and not from the test alone.

## Risks / Trade-offs

- A repository with no candidate branch and no accepted branch falls back to comparing nothing, as today, and the test
  passes over the change; that is the existing behaviour a hosted job already relies on.

## Migration Plan

One commit changes the test and the contract sentence. `git revert` undoes it.

## Open Questions

None.
