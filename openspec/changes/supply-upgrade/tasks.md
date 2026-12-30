## 1. Refresh the npm supply

- [x] 1.1 Raise the five pins in `package.json` to their latest stable versions and install; done when `npm outdated` is empty.
- [x] 1.2 Follow the moved LikeC4 versions in `tools/supply/licenses/declared.json` and rebuild the closure with `tools/supply/likec4.mjs --write`; done when `--check` verifies it.
- [x] 1.3 Replace the vendored opentype supply files with the 2.0.2 archive members and record them in `supply.json`; done when the source-integrity gate proves every member.
- [x] 1.4 Declare the `node --import` fixture under knip's `ignoreUnresolved`; done when `npm run check:static` reports no failed check.
- [x] 1.5 Run the repository's check command and proof as its governance declares; done when the checks pass on the lane head.
      Met 2026-12-30: `npm run check:static` reports 14 passed, 0 failed; the LikeC4 supply and reference tables verify;
      the source-integrity provider returns `pass verified` on this head.
