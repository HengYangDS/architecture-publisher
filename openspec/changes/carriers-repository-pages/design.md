# Design

## Context

See the proposal and the committee record at
[`docs/research/carriers-committee-2026-12-27.md`](../../../docs/research/carriers-committee-2026-12-27.md).
The owner approved the committee's recommended design on 2026-12-27 (「按推荐方案推进」). The four late pages
sit between the plates and the index, each answering one question in a fixed 1600 × 900 pt landscape page of six
page styles that share one record.

The data shapes, measured on the ETHOS edition at pin 4521849:

- Repository structure: 38 parts with files, 91 directly holding directories and one forking ancestor, 145
  non-empty part × directory cells, density 4.19 percent; 15 shared directories hold 69 cells (largest 13 parts);
  76 directories are private; a part spans 1 to 14 directories, median 3 to 4.
- History: 45 releases over 63 days in three families (alpha 26, beta 18, release 1); release commits 1 to 511,
  median 29.5, while the first release's 5,343 commits and 1,751 files count from the repository's first commit
  and are a cumulative value, not an increment.
- Change: of 574 owned files, 569 kept, 5 altered, 0 added, 0 removed; 4 of 38 parts changed; the whole tree had
  53 files changed, 48 of them owned by no part.

## Goals / Non-Goals

**Goals:**

- Each page asks one question and prints one answer made only of the record's counts and dates.
- Each page's form follows its data's shape: two registers, a small matrix, a shared time axis with lanes, a
  changed-first summary with a closed account.
- The four pages form one named section; continuation pages name their range.
- One record serves all six styles; appearance comes from `house.json` tokens and each style's header, foot and
  regions. No new model field and no author-given position.
- Gates measure what they refuse; a carried page cannot pass while sparse-matrix, zero-row, undeclared-scale,
  sub-2-point-mark or unbalanced faults remain.

**Non-Goals:**

- Redesigning plates, the overview, the index or the guides.
- Adding author notes, milestones chosen by an author, or new model vocabulary.
- Changing the number of languages; all five language word modules gain the templates used.

## Decisions

1. **One section with four questions.** Each of the four pages gets a section label «仓库 n/4» in the head's label
   slot (continuations add 续 and the covered range), a question line under the title and an answer sentence built
   from the record (e.g. counts of parts, shared directories, releases and days). The contents gains a group of the
   four questions after the plate rows, and the "pages" count names both kinds. A carrier page does not print the
   plates' "Not verified: N parts, 0 relations" count.
2. **Repository structure: two registers.** The shared-directories register lists the 15 (or n) directories that
   hold more than one part with their bytes and each part's bytes. The parts register has one row per part, in the
   same order as the index (grouped under the part's primary directory's parent, group header printed once, names
   alphabetical inside a group), with a stacked bar of its total bytes by directory on one zero-based linear
   scale, the total and file count, and a line of each directory's shortest unique suffix with its bytes. Rooted
   paths keep their ancestors: a lineage row repeats the ancestor chain in the band head. A matrix is used only
   when the whole grid fits one page and density is at least 0.20; it is never split across pages.
3. **Opened part: the small matrix stays.** Keep the 12 × 8 matrix, drop relations that cite no file of the part,
   enlarge the dot to at least 7 pt diameter, stretch the row pitch to fill the body, and add the question and
   answer. The rule that chose this part moves to a smaller note under the answer.
4. **History: a shared time axis with family lanes, then the precise list.** The top band's horizontal axis is a
   linear date scale from the first to the last release; one lane per release family (label prefix without its
   trailing number); each release a stem at its date whose height is its incremental commit count under a
   declared scale (square root or log1p when max / median exceeds 10, else linear; ticks and the scale's name
   printed). Releases on one day are placed side by side within the day slot. The first cumulative release is
   marked with a distinct hollow mark and labelled with its rule, excluded from the incremental scale; its values
   stay in the list. The list below has column headers, exact numbers, and reads oldest first across columns;
   continuation repeats the head, axis, headers and range.
5. **Change: changed first and a closed account.** Parts with any change come first, ordered by
   (altered + added + removed, |byte delta|, model order), with the exact bytes at both pins and the signed
   difference (bytes below 1000 B as `+N B`). Unchanged parts are one summary line with their count and kept
   files, and their names in one compact sentence (not one row each). The answer names how many parts and files
   changed; the page closes whole tree = owned + unowned and groups unowned files by top-level directory.
6. **Records hold facts and rules only.** `whereaboutsOf`, `historyOf` and `changeOf` stop emitting
   pre-normalised ratios, layout booleans (`dark`), prebuilt display strings and pre-split halves. They emit
   typed facts, a declared scale (`{ kind: "linear" | "sqrt" | "log1p", max, ticks }`), the deterministic sort or
   grouping key, and thresholds from one module `src/plates/carrier-rules.mjs`. Formatting (KB, signed bytes,
   counts) lives in the words and sizes modules. `src/sources/change.mjs` additionally reads the two pins' whole
   tree diff and attributes files to owned parts or unowned top-level directories, so that 53 = 5 + 48 is shown.
7. **Carrier shell and tokens.** New Typst helpers `_carrier-head`, `_carrier-answer`, `_carrier-key` and
   `_carrier-columns` sit beside `_head`, `_summary` and the list helpers without changing them, so the contents
   and index bytes stay untouched. Each style in `src/house.json` gains an optional `page.carrier` block
   (`pitch`, `bar`, `markMin`, `axisWeight`, `unit`, `keyAt`, `columns`, `sheetBlock`); absent values derive from
   the existing tokens. Styles with a side region keep body, side and key in their regions; `drawing` draws its
   own carrier sheet block and page number. Tests require the same record to draw the same page and mark counts
   in all six styles.
8. **Gates and thresholds (derived measures and protected outcomes).** The protected outcome is a page a reader
   can read at a glance and check; the derived measures are: record density for the matrix choice (0.20; below
   it a matrix is refused); non-zero mark length at least 2 pt (below it the scale changes or the value prints
   as a number only); no more than one zero-row per unchanged set (one summary, never per-row zeros); every
   continuation carries range and repeated head; and the four balance measures already used on plates (largest
   blank rectangle ≤ 0.12 of the body, no blank band ≥ 96 pt, hole share ≤ 0.4, centroid offset ≤ 0.12), which
   apply to multi-item carrier bodies while a declared continuation's last page and a single-statement page are
   exempted by a rule in `carrier-rules.mjs`. A page that fails is re-flowed once by deterministic rules and
   then refused (`plates_carrier_unbalanced`, `plates_carrier_no_answer`, `plates_carrier_sparse_matrix`,
   `plates_carrier_scale_undeclared`, `plates_carrier_short_page`). Gates record first (manifest) and refuse
   after calibration on the 12 published works.
9. **Migration order.** (a) carrier shell, rules and tokens with record-only gates; (b) change page, the smallest
   move from the old record; (c) history page with axis and lanes; (d) repository structure registers; (e) tighten
   gates and rewrite the specification and its old tests. Each step has its own tests and can be reverted alone.

## Alternatives considered

- **In-place patching of the existing forms** (keep the paged matrix, add continuation labels and full paths):
  leaves the 4.1 percent matrix, one-cell pages and the missing time axis; rejected.
- **Answer-first two-way lists only, no new figure**: safe but leaves history without a time axis; rejected as
  half a solution.
- **The committee's consolidated design** (the above): chosen by the owner.

## Risks / Trade-offs

- Page count and bytes change for every delivered work; the rebuild runs after the Change lands and its old
  deliverables stay until then.
- Capacity of the registers under the six styles and five languages (long names, 14-directory parts) is not yet
  measured; the first implementation step builds the six-style × language prototype and fixes the pitch limits
  from measured text; overflow continues on a further page or is refused, never shrinks the type.
- Square-root/log scales and the cumulative first release need printed scale names, ticks and exact columns so
  that no reader misreads them as linear or incremental.
- Other works may hold tens of releases on one day; the day slot and a declared fallback (aggregate a day's
  releases into one counted mark) are written in `carrier-rules.mjs` and tested.
- The 12 published works recalibrate the balance thresholds; until then gates record only.
