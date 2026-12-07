Every command here is light.

## 1. The preamble

- [x] 1.1 In `CHANGELOG.md`, replace the preamble's sentence about the two conventions with the
      sentence ETHOS declares, using its inline links, and keeping the rest of the preamble (design
      decisions 1 and 2). Done when the ETHOS 0.2.0-beta.14 checker
      `ethos.repository.release.changelog.preamble_errors` reads this file without an error.
- [x] 1.2 Remove the two link reference definitions at the file's end, which the inline sentence
      leaves unused, so Markdownlint's MD053 finds nothing (design decision 2). Done when the
      `markdown-lint` gate passes.
- [x] 1.3 Confirm no released entry changed: the diff shows changes in the preamble and the removal
      of the two definitions only (design decision 3).

## 2. Check

- [x] 2.1 Run the repository's check `npm run check` on the lane's head, under a host ticket when it
      keeps more than two cores busy, and record the result here. Done when it passes.

Result, 8 December 2026: `ethos.repository.release.changelog.preamble_errors` of 0.2.0-beta.14 reads
`CHANGELOG.md` and returns no error. The diff against `candidate/dev` is the preamble alone: two lines
added, three removed, no released entry touched, and no reference-style definition left. The `prose`,
`markdown-lint` and `markdown-links` gates pass in the full proof of head `6fc7a29b`.
