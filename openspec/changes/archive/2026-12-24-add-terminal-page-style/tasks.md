# Tasks

## 1. Declaration

- [x] 1.1 Declare `styles.terminal` in `src/house.json`: names, palette, faces, page and figure; regenerate
      `src/model/style.schema.json`. Done when the style file's schema enumerates `terminal` after `notebook` and
      `npm run check:static` passes.

## 2. Drawing

- [x] 2.1 Draw the terminal figure in `src/poster/tokens.mjs` and `src/poster/part.mjs`: the outline look by the kind's
      category (ground in the category's colour, the database a second inner outline, the kind's label in that colour),
      the dye roles and the muted role of the look shown to `colorsOf`. Done when a `terminal` card is the ground in
      its category's colour, the database has an inner outline, and the house's own figures are unchanged.
- [x] 2.2 Stage the terminal page's record in `src/plates/terminal.mjs`, `src/plates/record.mjs` and
      `src/plates/words.mjs`: the paths list at the pin, the counts and the hub of the status bar, the plate's place,
      the head's facts and the licence, in each language; add `overview_terminal_refused` to `src/refusal.json`. Done
      when a plate's record holds the list and the counts and the refusal names the cause.
- [x] 2.3 Draw the terminal page in `src/overview/house.typ`: the double frame, the head with the facts, plate's place,
      title, question and summary, the dotted package ground and its dashed edge, the figure, the side column's paths
      and key, the status bar, and the refusals of what does not fit. Done when a plate of each sample renders with
      those parts.
- [x] 2.4 Resolve the terminal palette and faces in `src/model/palette.mjs` and `src/style.mjs`. Done when a model
      with `"house": "terminal"` takes the dark palette and IBM Plex Mono.
- [x] 2.5 Draw a crossing as an arch on every style: `lines.rows.crossing.hop` in `src/house.json`, the arch in
      `src/poster/lines/strokes.mjs`, `src/poster/lines/pen.mjs`, `src/poster/lines.mjs` and
      `src/poster/lines/sample.mjs`, the Typst key sample in `src/overview/house.typ`, and the reading page's words in
      every language. Done when a crossing keeps both wires whole, a hand-drawn pen draws the arch exactly, and
      `tests/line-facts.test.mjs` asserts the arch, its key sample and the words.

## 3. Documents and tests

- [x] 3.1 Update the spec deltas, the reference documents and `CHANGELOG.md`; add tests for the style's palette and
      contrast, its outline figure, its page record and its grid. Done when `npm run check:static` and the targeted
      tests pass.

## 4. Samples and acceptance

- [x] 4.1 Build a work in both languages in `terminal` and show the owner the pages. Built `ddwg` in English
      (`build/artifacts/terminal-samples/ddwg-en/`, `--media plates` because that model's page diagram is refused)
      and in Chinese (`build/artifacts/terminal-samples/ddwg-zh/`), sent the pages to the owner, and the owner
      directed the archive after the checks (2026-12-24 23:59).
- [x] 4.2 Obtain one independent review of the whole Change and resolve its findings. Done: the review of
      `5252e4a1..393a2998` raised six findings, all resolved in `0a6d7974`.
- [x] 4.3 Run the full suite through the host queue and archive the Change. Done when the suite passes and the Change
      is archived. The suite on `0a6d7974` passed (1168 tests, 1166 pass, 0 fail, 2 skipped) and the Change is
      archived.
