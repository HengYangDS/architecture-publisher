- [ ] 1. Carrier rules and shared records
  - [ ] 1.1 Add `src/plates/carrier-rules.mjs` with the thresholds (matrix density 0.20, minimum mark 2 pt,
        blank rectangle 0.12, blank band 96 pt, hole 0.4, centroid 0.12, unit-wall limit 800, day-slot capacity,
        continuation share 0.5) and export them to the records and tests; done when `tests/carrier-rules.test.mjs`
        holds each boundary on both sides.
  - [ ] 1.2 Change `whereaboutsOf`, `historyOf` and `changeOf` to emit only facts, deterministic order keys and a
        declared scale, with formatting moved to the words and sizes modules and no `ratio`, `dark`, `bytesText`,
        `countsText` or pre-split columns left; done when the three record tests assert the typed record and the
        built page bytes of the old fields are gone.
  - [ ] 1.3 Extend `src/sources/change.mjs` to read the whole two-pin tree diff and attribute every changed file to
        its owning part or its top-level unowned directory (root files in one group); done when
        `tests/facts-change.test.mjs` asserts that the owned and unowned counts sum to the whole tree count
        (53 = 5 + 48 on the fixture).
- [ ] 2. Carrier shell and style tokens
  - [ ] 2.1 Add optional `page.carrier` blocks to the six styles in `src/house.json` and validate them in
        `tests/style-schema.test.mjs`; done when absent values derive from existing tokens and unknown keys or
        values are refused.
  - [ ] 2.2 Add the Typst carrier helpers (`_carrier-head`, `_carrier-answer`, `_carrier-key`,
        `_carrier-columns`) beside `_head`/`_summary` without changing those helpers; done when the contents and
        index deliverables are byte-identical under the tests.
  - [ ] 2.3 Draw the carrier section label «仓库 n/4», question, answer line and continuation range in all six
        styles, and give `drawing` its carrier sheet block with page number; done when
        `tests/plates-carriers-styles.test.mjs` builds the four carrier pages in six styles × five languages with
        the same record bytes, mark counts, no overflow and a page number on every page.
- [ ] 3. Change page: changed first and a closed account
  - [ ] 3.1 Rebuild the change record and page with changed parts first ordered by (changed+added+removed,
        |byte delta|, model order), exact signed byte differences, one unchanged summary with names, and the whole
        tree = owned + unowned line; done when `tests/plates-change.test.mjs` and `tests/plates-change-fit.test.mjs`
        assert the order, the non-rounded +17 B / +34 B differences, the single zero summary and the closed sum.
  - [ ] 3.2 Add the page's answer sentence and continuation identity in the five language word modules; done when
        the five word modules hold the template and a test asserts the answer's numbers equal the record's.
- [ ] 4. History page: shared axis, family lanes and exact list
  - [ ] 4.1 Rebuild the history record with families, incremental and cumulative flags, declared scale and
        milestones; done when `tests/plates-history.test.mjs` asserts the first release is excluded from the
        incremental scale and labelled cumulative.
  - [ ] 4.2 Draw the linear date axis, family lanes, declared-scale stems, same-day offsets and the precise list
        with headers and a shared axis; done when `tests/plates-history-fit.test.mjs` asserts axis position,
        scale name and ticks, continuation range, and that no stem is shorter than 2 pt without a scale change.
  - [ ] 4.3 Add the history answer sentence and axis words in the five language word modules; done when the words
        hold the templates and a test asserts the answer's numbers from the record.
- [ ] 5. Repository's structure registers and the opened part
  - [ ] 5.1 Rebuild the repository's structure record as the shared-directories register and the parts register
        (primary directory, shortest unique suffixes, totals, directory bytes) with a declared linear scale and
        the matrix-form choice rule; done when `tests/plates-whereabouts.test.mjs` asserts the registers and the
        0.20 density rule.
  - [ ] 5.2 Draw the two registers with grouped part rows, stacked byte bars, directory lines, lineage band heads,
        continuation range and the shared-directories block; done when
        `tests/plates-whereabouts-pages.test.mjs` asserts two-or-more full pages for the fixture, no page with
        fewer than six rows, and no matrix at 4.1 percent density.
  - [ ] 5.3 Revise the opened part page: drop relations that cite no file of the part, enlarge the dot, stretch the
        pitch, add question and answer, and move the choosing rule to a note; done when
        `tests/plates-opened-part.test.mjs` asserts the columns, dot size, spacing and answer line.
- [ ] 6. Section identity and the book
  - [ ] 6.1 Add the «仓库» group of four rows to the contents after the plate rows, update the page-count wording,
        and add the section to the reading note; done when the contents tests assert the four rows and their
        page numbers.
  - [ ] 6.2 Add the section label, range and word templates to the five language word modules; done when the five
        modules hold the labels and a test asserts their presence and that carrier pages do not print the plates'
        unverified count.
- [ ] 7. Gates, specification and tests
  - [ ] 7.1 Add the carrier gates (answer present, sparse matrix refused, scale declared, minimum mark, no zero
        rows, ancestors in band, continuation identity, balance after reflow) recording in the manifest first;
        done when `tests/plates-carriers-gates.test.mjs` asserts each refusal on a fixture that breaks its rule
        and that the 12 published works record before the gates refuse.
  - [ ] 7.2 Rewrite the `edition-delivery` specification delta and update every affected test and the change log
        under `Unreleased`; done when strict OpenSpec validation, Prettier and `mise run check` pass.
- [ ] 8. Verification
  - [ ] 8.1 Run `mise run check` and `ethos prove --readiness --execute` in the lane; done when both pass on the
        Change head.
  - [ ] 8.2 Obtain one independent review of the whole change from a fresh agent or review tool that has not seen
        it; done when every finding is resolved or recorded.
