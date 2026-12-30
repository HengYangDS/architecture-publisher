## Context

The README shows plate 01 of the publisher's own plates. Its caption names 0.32.0, the version that built it. The
publication work was re-pinned at v0.32.0 (`da6c5cef`) on 2026-12-30, which changed the model's claims and history;
a build of the re-pinned model with 0.32.0 writes a plate 01 whose SHA-256 is
`7fbf3f6c4868bb7c14cf9ac7175910f0718db53b60b19beb2b7ca0f7ef556de1`, where the repository's image has
`63608704ca3a2607a8a35f92699b77b2a65fb104859b66ca75c653a7aa569df6`.

## Goals / Non-Goals

**Goals:**

- The README's image is what a 0.32.0 build of the current model writes.

**Non-Goals:**

- Any text change: the caption already names 0.32.0 and links the model.
- Rebuilding any other delivery.

## Decisions

**Replace the image only.** The build command is `node src/cli/main.mjs build
publications/architecture-publisher/en/model.json --repo <architecture-publisher> --out <directory> --media plates`,
which reads the model's pin `da6c5cef` and reports publisher 0.32.0. Its `images/01-overview.png` replaces the
repository's file; the caption stays.

## Risks / Trade-offs

- The image is a rendered page, so its change is not reviewable line by line → the manifest records the model's
  digest and the publisher's version, and the build ran at the re-pinned model.
