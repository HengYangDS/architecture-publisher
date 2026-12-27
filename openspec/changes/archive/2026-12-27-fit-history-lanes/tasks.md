## 1. Group the history lanes

- [x] 1.1 Add `MAX_FAMILY_LANES = 12` to `src/plates/carrier-rules.mjs`; done when `tests/carrier-rules.test.mjs`
      names the constant.
- [x] 1.2 Group the history record's lanes by series when the fine families exceed `MAX_FAMILY_LANES`, computing
      same-day slots after the grouping and counting the lanes drawn in the answer; done when
      `tests/plates-history.test.mjs` asserts the grouping and the lane count.
- [x] 1.3 Hold a least lane height of 15 points and refuse more lanes than the 180-point band holds with
      `plates_history_page_too_long`; done when `tests/plates-history-fit.test.mjs` asserts twelve lanes build and
      thirteen are refused.

## 2. Specification and verification

- [x] 2.1 Update the `edition-delivery` specification's history lanes and history page fit requirements; done when
      `openspec validate fit-history-lanes --strict` passes.
- [x] 2.2 Run the full checks on the committed head; done when `mise run check` passes.

Workflow follow-up, not tasks: archive, one full proof of the archive head, landing on `dev`, closeout, the Lane's
retirement, and the rebuild and visual check of the twelve published deliveries.
