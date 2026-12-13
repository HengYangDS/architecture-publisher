## Context

`docs/images/` holds one file, `architecture-publisher-plate-01.png`: plate 01 of the publisher's own plates, the
parts one build passes through, from the author's model to a published delivery. Its one reference is the image at the
head of `README.md`. Archived Changes also name the old path; they are history and stay as written.

ETHOS's documentation registry (`docs/governance/docs-registry.md`, section "Page State, Role Homes And Language
Variants", decision DR-0042) names seven role homes: governance, architecture, reference, guides, decisions, research
and plans. The session that keeps ETHOS's documentation base asked the repositories it governs to bring their
documents into those homes; this is the publisher's part.

## Goals / Non-Goals

**Goals:**

- The plate lives in the role home of what it shows, and the README still shows it.

**Non-Goals:**

- Any other document's move; the rest of `docs/` already sits in a role home or is a top-level page of the index.
- A README for `docs/architecture/`: the folder holds one generated image and no page.
- A spec delta: `skip_specs: true`.

## Decisions

**`docs/architecture/`, not `docs/reference/` or `docs/guides/`.** The plate draws the publisher's own parts and how
they pass a build along. That is architecture; the reference pages state fields and commands, and the image is not a
guide.

**The file name stays.** `architecture-publisher-plate-01.png` already says whose plate it is and which; renaming it
would change the link for nothing.

## Risks / Trade-offs

- The npm pages of versions already published render the README's image from the repository, so they lose the
  picture once the default branch no longer has `docs/images/`. The next release's page uses the new path. Keeping a
  copy at the old path would keep two sources of one file for pages nobody maintains; this Change does not.

## Migration Plan

None. Rollback is the revert of this Change's commit.
