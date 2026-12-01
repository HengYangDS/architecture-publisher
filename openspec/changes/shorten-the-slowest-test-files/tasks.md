## 1. The deliveries

- [x] 1.1 Add the front ends model to `tests/fixtures/models.mjs` and build it in place of the page model in the
      five-view, acceptance and deliveries tests of `tests/delivery.test.mjs`; done when the file passes its six tests
      under a ticket on this Change's tree. `tests/delivery.test.mjs` passes its six tests in the pre-run under a ticket (`suite-speed-20261201/run/heavy-pre`).
- [x] 1.2 Take the front ends model as the citing model of `tests/delivery-data.test.mjs`; done when the file passes its
      six tests under a ticket. `tests/delivery-data.test.mjs` passes its six tests in the pre-run under a ticket.
- [x] 1.3 Take the front ends model in the warning and end-to-end tests of `tests/cli-commands.test.mjs`; done when the
      file passes its nine tests, and passes or skips its one subtest, under a ticket. `tests/cli-commands.test.mjs` passes its nine tests, and passes or skips its subtest, in the pre-run under a ticket.

## 2. The plates

- [x] 2.1 Compose AIGW's plates once in `tests/edition-plates.test.mjs` for the tests that read them, and only the
      plates of the views an assertion reads; done when the file passes its seventeen tests under a ticket. `tests/edition-plates.test.mjs` passes its seventeen tests in the pre-run under a ticket.
- [x] 2.2 Compose the small work once in `tests/overview-justified.test.mjs` and check each overview once; done when the
      file passes its fifteen tests under a ticket. `tests/overview-justified.test.mjs` passes its fifteen tests in the pre-run under a ticket.

## 3. The record

- [x] 3.1 Measure the changed files on `dev`'s tree and on this Change's under one ticket
      (`suite-speed-20261201/measure.zsh`); done when every file passes the same tests on both and its wall and CPU
      time on each is recorded. Measured under one ticket of 2026-12-01; every file passed the same tests on both
      trees. Wall and CPU s, `dev` → this Change: `tests/delivery.test.mjs` 217.5/812.8 → 85.8/301.6;
      `tests/delivery-data.test.mjs` 79.1/281.9 → 10.9/19.6; `tests/edition-plates.test.mjs` 88.4/93.5 → 69.5/73.7;
      `tests/cli-commands.test.mjs` 60.8/137.3 → 32.4/41.7; `tests/overview-justified.test.mjs` 26.7/34.9 → 16.6/21.9;
      `tests/delivery-compare.test.mjs`, tried and reverted, 44.2/168.5 → 43.7/168.4.
- [x] 3.2 Run every affected test (`lane-kit/run-affected.zsh`), the changed heavy files of
      `suite-speed-20261201/run/heavy-pre/heavy.txt` under one ticket (`lane-kit/pre-then-lane.zsh`) and
      `npm run check:static`; done when all pass. Every affected test, the changed heavy files of the pre-run under one ticket and `npm run check:static` pass.
- [ ] 3.3 Read the full proof's coverage; done when it holds each threshold, its `src/` branch figure is read against
      95.23 %, and its report shows whether the suite reaches the two arms of `src/poster/compose/plates.mjs` that the
      changed files no longer reach (line 440, the reading omitted when a head is given; line 467, the break when a
      narrower share fails), with a test added for either arm the suite leaves unreached.
