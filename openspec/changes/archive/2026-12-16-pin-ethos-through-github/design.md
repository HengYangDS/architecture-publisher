## Context

See [proposal.md](proposal.md). The pattern is the one ETHOS's distribution names and dmgr adopted with 0.2.0-beta.15.
The three 0.2.0-beta.14 release assets each carry one GitHub artifact attestation (read 2026-12-16 through
`repos/HengYangDS/ethos/attestations/sha256:<digest>`).

## Goals / Non-Goals

**Goals:**

- One pin names the ETHOS release; Mise derives its URLs and verifies its attestations.

**Non-Goals:**

- Moving to another ETHOS version: that is a Change of its own.
- Rewriting the rest of the lock or its format version.

## Decisions

- **Lock the one tool.** `mise lock github:HengYangDS/ethos` writes the new entries, and the three `http:ethos`
  entries are removed with them, so no unrelated entry moves.
- **Verify provenance on every install.** `locked_verify_provenance = true` makes `mise install` check the
  attestation again instead of trusting the lock's record of it.

## Risks / Trade-offs

- Every install asks GitHub's attestation API for ETHOS → the hosted jobs' `mise install` runs without a token, so it
  is subject to GitHub's unauthenticated rate limit. The proposal branch's hosted run is the acceptance; if it fails
  there, the token is passed to that step in `.config/ci/pipeline.cue`.
