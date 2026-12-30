## 1. Rewrite the comment

- [x] 1.1 Rewrite the module comment of `src/poster/kerning.mjs` to match opentype.js 2.0.2; done when the comment states what the engine reads, what the reader reads since 2.0.2, and the measured `l·l` widths, and no code line changes.
      Met 2026-12-30: only the module comment changed; `git diff` shows no statement outside it.
- [x] 1.2 Run the LikeC4 supply check, `npm run check:static` and the face and kerning tests; done when they pass on the lane head.
      Met 2026-12-30: LikeC4 supply verified; `npm run check:static` 14 passed, 0 failed; `poster-kerning.test.mjs` and `poster-faces.test.mjs` 7 passed.
