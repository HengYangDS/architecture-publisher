## Context

A release's changelog keeps `## [Unreleased]` empty above the dated section; the 0.26.0 record dropped it, and the
paradigm gate refuses a changelog without it. The record is archived and its tasks no longer change.

## Goals / Non-Goals

**Goals:**

- The changelog meets the paradigm again, one heading added.

**Non-Goals:**

- Reopening the 0.26.0 record or editing its archived tasks.

## Decisions

**A Change of its own, not an amendment.** The archive is a bound commitment; a post-archive correction travels as
its own Change, which is what every other lane does.

## Risks / Trade-offs

- None beyond the extra proof: one heading changes no product byte.

## Migration Plan

None. Rollback is the revert of this Change's commit.
