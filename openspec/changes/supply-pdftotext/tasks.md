## 1. Supply and test

- [ ] 1.1 Declare `conda:poppler` 26.12.0 in `.config/mise/config.toml` and lock it for the declared platforms. Done
      when `mise lock --check` passes and `mise install --locked` puts `pdftotext` on the lane's path.
- [ ] 1.2 Skip the booklet spread test with its reason when `pdftotext` is not found. Done when the test runs and
      passes with Poppler installed, and reports a skip naming the program when it is absent.
- [ ] 1.3 Record the change under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes.
- [ ] 1.4 List `pdftotext` in knip's `ignoreBinaries` beside the other tools mise supplies. Done when
      `npm run check:dead-code` passes.

## 2. Checks

- [ ] 2.1 Run `mise run check` on the lane under a host ticket. Done when it passes.
