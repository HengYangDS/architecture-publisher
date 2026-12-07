Every command here is light.

## 1. The comparison base

- [ ] 1.1 In `tests/evolution-queue.test.mjs`, read `candidate/dev` before `dev`, local refs before remote ones, and
      keep the three-dot diff and the working-tree listing as they are (design decision 1). Done when
      `node --test tests/evolution-queue.test.mjs` passes on this lane, which carries the `changelog-preamble`
      `maintenance` Change and no product source.
- [ ] 1.2 In `docs/product-contract.md`, say which branch the test compares against (design decision 2). Done when the
      sentence names the candidate branch and the fallback.

## 2. Check

- [ ] 2.1 Run `npm run check` on the lane's head under a host ticket, and record the result here. Done when it passes.
