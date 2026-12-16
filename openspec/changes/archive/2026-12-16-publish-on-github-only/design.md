## Context

See [proposal.md](proposal.md). One CUE declaration, `.config/ci/pipeline.cue`, holds the shared verification graph
and one block per peer; `tools/ci/projection.mjs` writes each peer's file from it and `npm run check:ci` refuses a
file that differs. The release declaration names each peer ETHOS publishes to. The GitLab block, its file and the
files only its jobs read are the whole of the GitLab end; the shared graph and the GitHub block already state
everything GitHub runs.

## Goals / Non-Goals

**Goals:**

- One peer in the release declaration, one projection, and no file that only a GitLab job reads.
- `.github/workflows/verify.yml` byte-for-byte as it is: GitHub runs the same jobs before and after.
- The references and the contributing guide describe one Forge.

**Non-Goals:**

- The product's GitLab support for the models it reads. A model may still live on GitLab.
- The GitLab project itself. It holds the alpha Releases and their assets, which GitHub does not; what becomes of it
  is decided by the owner apart from this Change.
- Rewriting archived Changes or dated research records.

## Decisions

- **Take the removal from the projection's owner, not from the generated files.** The GitLab block leaves
  `pipeline.cue` and the projection then writes and checks one file; deleting `.gitlab-ci.yml` alone would leave a
  declaration that generates it again.
- **Read the formatter's policy from the declaration.** `projection.mjs` resolved Prettier's settings for a YAML file
  through `.gitlab-ci.yml`'s path; it now resolves them through the CUE source, which the same Prettier
  configuration governs, so the written YAML does not change while that configuration has no overrides
  (superseded by `answer-the-forge-review`, which resolves each projection's own path).
- **Keep the tests that hold GitHub's shape; drop those that only held GitLab's.** The Linux bootstrap test, the
  GitLab workflow-rules test and the GitLab halves of the others go; the Chromium, macOS-label, no-Windows, shared
  graph and x86-64 tests keep their GitHub assertions.

## Risks / Trade-offs

- GitHub becomes the only hosted check → it already ran every job GitLab ran, and one more (Linux on x86-64); the
  full ETHOS proof stays the landing gate.
- A release is first verified from scratch on its tag: GitLab's protected jobs used to run on `dev` through the
  API before the tag, and GitHub runs its protected jobs on the tag → `publish-npm` waits for them, so npm stays
  gated; a dispatched rehearsal before the tag is the owner's decision.
- The local guests no longer verify a proposal → their only consumer here was this pipeline; nothing else reads
  their results for this repository.
