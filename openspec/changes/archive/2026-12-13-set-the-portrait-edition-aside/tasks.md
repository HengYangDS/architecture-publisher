## 1. The contract

- [x] 1.1 In `docs/product-contract.md`, take `portrait-edition` out of the queue, add `landscape-and-page` before `page-figures`, move `palettes-and-styles` to follow `page-figures`, record the owner's decision of 2026-12-13 in the queue's account, and name two carriers in the end state and the media. Done when `tests/evolution-queue.test.mjs` passes with this Change naming `landscape-and-page`.
      Met 2026-12-13: the queue test passes (4 of 4) with this Change naming `landscape-and-page`.

## 2. The booklet leaves the source

- [x] 2.1 Remove `src/booklet/`, the narrow frame (`src/poster/compose/portrait-figure.mjs`, `matrix-narrow.mjs` and the plate's `portrait` input), the `booklet` medium of the build, the command line, the manifest and the delivery's file table, its refusal codes, and the booklet's tests and fixture. Done when `npm run check:lint`, `npm run check:types` and `npm run check:dead-code` pass and no source, test, tool or configuration file names the booklet but the test that its name is refused; a document names it only to say it left.
      Met 2026-12-13: lint, types and both knip passes clean; `tests/cli-commands.test.mjs` alone names it, and `docs/reference/design.md`, `operations.md` and the contract say it left.
- [x] 2.2 Remove each branch, option and token that no plate, figure or page reaches once the booklet is gone. Done when the suite's coverage shows no uncovered branch in `src/poster/` or `src/layout/` that the Change left behind.
      Met 2026-12-13 at d42c652e: every line coverage leaves uncovered there predates the booklet's first commit (0366e284); the plates' reading panel, which read `book.answer`, reads `plates.panel`.

## 3. The documents

- [x] 3.1 Regenerate the reference tables from the source and say in `docs/reference/` and `CHANGELOG.md` that the media are the plates and the page. Done when the check of generated references reports no drift.
      Met 2026-12-13: `tools/docs/references.mjs --check` verifies the tables; `design.md` names the two forms, and Prettier and markdownlint pass.

## 4. Verification

- [x] 4.1 Run the suite under one host ticket. Done when it passes.
      Met 2026-12-13 at d42c652e: 935 tests, 933 pass, 0 fail, 2 skipped for want of a headless browser in the lane; lines 99.34%, branches 95.39%.
- [x] 4.2 Build the twelve works' plates and pages with the lane and with 0.27.0 from one publications revision, under one ticket, and compare them. Done when every image, figure, plate PDF and page is equal byte for byte and the manifests differ only in the publisher's version and the edited supplies' digests.
      Met 2026-12-13 at d42c652e from publications c2de9ae: 24 builds exit 0; `archpub compare` finds no plate and no file but `manifest.json` differing in any of the twelve, and each manifest differs in `plates.house` and `overview.house` alone, the house class's digest (receipts in `build/evidence/set-the-portrait-edition-aside/compare/`).
- [x] 4.3 Have the whole change reviewed once by a reviewer that has not seen it, and answer each finding in code or in this design.
      Met 2026-12-13: four findings, none a change to a plate or the page; each is answered in `design.md` under Review.
