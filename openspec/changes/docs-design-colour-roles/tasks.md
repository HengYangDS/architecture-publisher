## 1. The page

- [x] 1.1 Rewrite the Colour paragraph of `docs/reference/design.md` to state the palette's roles, the page and
      figure roles the house derives from them, and where the values stand. Done when the paragraph names no
      role absent from `src/house.json` and `src/model/palette.mjs` and names the eight built-in palettes.
      Met 2026-12-31: `src/house.json` `palette` holds `paper`, `ink`, `green`, `mid`, `soft`, `rule`, `ochre`;
      `figure` holds `card`, `cardStroke`, `outside`, `outsideStroke`, `outsideMark`, `boundary`, `retired`,
      `tint`, `shadow`; `palettes` holds eight; `palette.mjs` `derive` builds those roles.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when they exit 0.
      Met 2026-12-31: Markdownlint reports 0 issues in 87 files; `npm run check:static` reports 14 passed, 0 failed.
