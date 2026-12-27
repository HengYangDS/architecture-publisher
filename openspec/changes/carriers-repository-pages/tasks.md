- [x] 1. Carrier rules and shared records
  - [x] 1.1 Add `src/plates/carrier-rules.mjs` with the thresholds (matrix density 0.20, minimum mark 2 pt,
        balance limits, unit-wall limit 800, day-slot capacity, scale spread 10, continuation share 0.5) and the
        shared helpers (`matrixAllowed`, `median`, `scaleFor`, `scalePosition`, `signedBytes`, `markVisible`);
        done when `tests/carrier-rules.test.mjs` holds each boundary on both sides.
  - [x] 1.2 Rebuild `whereaboutsOf`, `historyOf` and `changeOf` with the carriers' shared rules: the structure
        record's two registers and declared linear scale, the history record's families, day slots and declared
        increment scale, and the change record's changed-first order and exact signed byte differences; done
        when the three record tests assert the typed records.
  - [x] 1.3 Extend `src/sources/change.mjs` to read the whole two-pin tree diff and attribute every changed file to
        its owning part or its top-level unowned directory (root files in one group); done when
        `tests/facts-change.test.mjs` asserts that the owned and unowned counts sum to the whole tree count
        (53 = 5 + 48 on the fixture).
- [x] 2. Carrier shell across the six styles
  - [x] 2.1 Draw the repository section's four pages through the existing `_head` and `plates-foot` in all six
        styles, without changing the contents' or index's own helpers; done when the plates' existing tests stay
        green and the four pages build in every style.
  - [x] 2.2 Draw the carrier section label «仓库 n/4», the question, the answer line and the continuation label
        and range in all six styles; done when `tests/plates-carriers-styles.test.mjs` builds the four carrier
        pages in six styles × five languages with the same record bytes, the section labels present, no overflow
        and a page count on every build.
- [x] 3. Change page: changed first and a closed account
  - [x] 3.1 Rebuild the change record and page with changed parts first ordered by (changed+added+removed,
        |byte delta|, model order), exact signed byte differences, one unchanged summary with names, and the whole
        tree = owned + unowned line; done when `tests/plates-change.test.mjs` and `tests/plates-change-fit.test.mjs`
        assert the order, the non-rounded +17 B / +34 B differences, the single zero summary and the closed sum.
  - [x] 3.2 Add the page's question and answer sentence in the five language word modules; done when the five word
        modules hold the templates and the tests assert the answer's numbers equal the record's.
- [x] 4. History page: shared axis, family lanes and exact list
  - [x] 4.1 Rebuild the history record with families, incremental and cumulative flags, declared scale and the
        list's exact counts; done when `tests/plates-history.test.mjs` asserts the first release is excluded from the
        incremental scale and labelled cumulative.
  - [x] 4.2 Draw the linear date axis, family lanes, declared-scale stems, same-day offsets and the precise list
        with headers and a shared axis; done when `tests/plates-history.test.mjs` and `tests/plates-history-fit.test.mjs`
        assert axis position, scale name and ticks, continuation range, and that no stem is shorter than 2 pt
        without a scale change.
  - [x] 4.3 Add the history question, answer sentence and axis words in the five language word modules; done when
        the words hold the templates and a test asserts the answer's numbers from the record.
- [x] 5. Repository's structure registers and the opened part
  - [x] 5.1 Rebuild the repository's structure record as the shared-directories register and the parts register
        (primary directory, shortest unique suffixes, totals, directory bytes) with a declared linear scale and
        the matrix-form choice rule; done when `tests/plates-whereabouts.test.mjs` asserts the registers and the
        0.20 density rule.
  - [x] 5.2 Draw the two registers with grouped part rows, stacked byte bars, directory lines, group heads,
        continuation range and the shared-directories register; done when `tests/plates-whereabouts-pages.test.mjs`
        asserts the pages for the fixture, the continuation and that no matrix is drawn at 4.1 percent density.
  - [x] 5.3 Revise the opened part page: drop relations that cite no file of the part, enlarge the dot to seven
        points, stretch the pitch, add question and answer, and move the choosing rule to a note; done when
        `tests/plates-opened-part.test.mjs` and `tests/plates-opened-part-fit.test.mjs` assert the columns, dot
        size, spacing and answer line.
- [x] 6. Section identity and the book
  - [x] 6.1 Add the «仓库» group of four rows to the contents after the plate rows, update the page-count wording,
        and add the section to the reading note; done when `tests/plates-contents.test.mjs` asserts the four rows,
        their links and page numbers, and the updated note.
  - [x] 6.2 Add the section label, continuation and row words to the five language word modules; done when
        `tests/plates-carriers-styles.test.mjs` asserts their presence in all five languages.
- [x] 7. Specification and change log
  - [x] 7.1 Rewrite the `edition-delivery` specification delta; done when strict OpenSpec validation passes.
  - [x] 7.2 Record the change under `Unreleased` in the change log; done when Prettier and `mise run check` pass.
- [x] 8. Verification
  - [x] 8.1 Run `mise run check` and `ethos prove --readiness --execute` in the lane; done when both pass on the
        Change head (both passed on 2026-12-28, `mise run check` exit 0 with 1103 tests passing and coverage above
        the threshold, readiness proof 11 gates passed).
  - [x] 8.2 Obtain one independent review of the whole change from a fresh agent or review tool that has not seen
        it; done when every finding is resolved or recorded (a fresh read-only review of `b93a53e7..0af9ad58` on
        2026-12-28 found the spec/implementation gaps, the change-page summary and half overflow, the shared
        directory order, the i18n wording and the diff-read failure; all are fixed in `cf6518d1` and later commits,
        and the spec delta is rewritten to the delivered pages).
