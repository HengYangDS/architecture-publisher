## 1. The specification

- [x] 1.1 Rename `Links to cited files` to `Card titles link to the index` and state the link and the no-source-path
      rule in it and its two scenarios. Done when the requirement and both scenarios say what the plates do.
      Met 2026-12-31: the delta renames the requirement and both scenarios state the link and no path link.
- [x] 1.2 State in `Index` and its "A part's paragraph" scenario that no entry and no paragraph states a source
      path, and drop the `indexPaths` sentence from `Index pages`. Done when the delta's requirements name neither
      `indexPaths` nor a path link.
      Met 2026-12-31: `grep indexPaths` on the delta's spec file finds nothing, and the paragraph's scenario holds
      no path.
- [x] 1.3 `openspec validate retire-the-index-source-path-requirements --strict` passes. Done when it reports the
      change valid.
      Met 2026-12-31: the validator reports the change valid.

## 2. Checks

- [x] 2.1 `npm run check:spec` and `npm run check:static` pass in the lane. Done when both exit 0.
      Met 2026-12-31: `npm run check:spec` reports 14 passed, 0 failed, and `npm run check:static` exits 0 with 0
      markdownlint issues and 68 documents, 22 declared records verified.
