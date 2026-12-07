Every command here is light.

## 1. The preamble

- [ ] 1.1 In `CHANGELOG.md`, replace the preamble's sentence about the two conventions with the
      sentence ETHOS declares, keeping the rest of the preamble (design decision 1). Done when the
      ETHOS 0.2.0-beta.14 checker `ethos.repository.release.changelog.preamble_errors` reads this
      file without an error.
- [ ] 1.2 Point the `[Keep a Changelog]` and `[Semantic Versioning]` link definitions at the
      unversioned sites (design decision 2). Done when neither definition holds a version.
- [ ] 1.3 Confirm no released entry changed: the diff shows changes in the preamble and the two
      definitions only (design decision 3).

## 2. Check

- [ ] 2.1 Run the repository's check `npm run check` on the lane's head, under a host ticket when it
      keeps more than two cores busy, and record the result here. Done when it passes.
