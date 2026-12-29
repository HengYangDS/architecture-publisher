# Architecture Publisher

Use the installed ETHOS product. Run `ethos status --json` in the target
worktree and follow its current result; the version-matched guidance it reports
under `governance_context.agent_guidance.path` is the operating contract.
OpenSpec owns accepted Change intent and its task progress. Before changing
tracked files, obtain a passing current `ethos lane prewrite` decision for the
exact root and paths. This file grants no mutation authority, and no host state,
projection or visible Work Lane does.

Read the [product contract](docs/reference/product-contract.md) and the active OpenSpec
Change before changing the product. Use [development and verification](docs/reference/development.md)
for native commands and [repository configuration](docs/reference/configuration.md)
for their single owners.

Run the installed `ethos status --json` for this exact checkout. Follow its
current guidance and obtain passing `ethos lane prewrite` for the exact files
before writing. Keep the active Change's `tasks.md` as the only implementation
and verification checklist. Preserve foreign work and captured evidence.
