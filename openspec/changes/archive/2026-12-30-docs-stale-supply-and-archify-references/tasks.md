## 1. The pages

- [x] 1.1 Name OpenType alone as the direct development lock in the configuration page and list Knip's
      `ignoreDependencies` entries as `knip.toml` states them. Done when the page names no package the lockfile
      lacks and lists exactly `opentype.js`, `@likec4/language-services` and `bundle-require`.
      Met 2026-12-30: `package.json` holds `opentype.js`, `@likec4/language-services` and `bundle-require`;
      `.config/checks/knip/knip.toml` lists the same three.
- [x] 1.2 Point the guide reference's Archify authoring link at tag `v3.3.5`. Done when the link names the tag of
      the bundled supply (`renderers/archify/supply/supply.json` version 3.3.5) and the archive holds the file.
      Met 2026-12-30: upstream `refs/tags/v3.3.5` resolves to `9045d283`, the supply's `sourceCommit`, and
      `archify/references/explainer-authoring.md` is in `tools/supply/archives/archify-3.3.5.zip`.
- [x] 1.3 State the Archify version in `page-weight.md` and `page-figures.md` as the one bundled then. Done when
      neither page says the publisher bundles that version.
      Met 2026-12-30: both read "bundled then"; the measurements are unchanged.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when they exit 0.
      Met 2026-12-30: Markdownlint reports 0 issues in 87 files; `npm run check:static` reports 14 passed, 0 failed.
