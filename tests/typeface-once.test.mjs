import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { facesOf, titleWeightOf } from "../src/style.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { requireOverviewGlyphs } from "../src/overview/glyphs.mjs";
import { verifySupply } from "../src/supply.mjs";

// A face is a whole font file parsed: the 24.7 MB 霞鶩文楷 and the 16 MB Noto Sans CJK faces hold hundreds of
// megabytes once read. Loading the house faces and the faces of several styles used to parse the same file again
// for every role that named it, and the hosted verification ran out of heap in `tests/plate-grid.test.mjs`. The
// cost is counted in font files read through `fs/promises` (the one way both the typefaces and the overview's
// glyph check read them), which is the same on every machine, where a bound in memory would not be. The loads run
// together, as `tests/plate-grid.test.mjs` loads the styles, so a parse that two callers start at once is counted;
// the supplies are verified first, since that check reads every file once to hash it and is not the cost here.

/** The font files read while `load` runs, each as often as it was read. */
async function fontFilesRead(/** @type {() => Promise<unknown>} */ load) {
  const read = fs.readFile;
  /** @type {Map<string, number>} */
  const reads = new Map();
  fs.readFile = function counted(/** @type {any} */ path, /** @type {any[]} */ ...rest) {
    if (/\.(?:otf|ttf|ttc|otc)$/u.test(String(path)))
      reads.set(String(path), (reads.get(String(path)) ?? 0) + 1);
    return read.call(this, path, ...rest);
  };
  try {
    await load();
  } finally {
    fs.readFile = read;
  }
  return reads;
}

test("the house faces, three styles' faces and the glyph check read each font file once", async () => {
  await Promise.all(
    ["house", "fonts", "opentype"].map((name) => verifySupply(/** @type {any} */ (name))),
  );
  const reads = await fontFilesRead(async () => {
    await Promise.all([
      loadTypefaces(),
      ...["swiss", "notebook", "terminal"].map((style) =>
        loadTypefaces(facesOf({ style }), titleWeightOf({ style })),
      ),
      // One family named for both the sans and the Han face, whose 400 and 700 weights resolve to one file each
      // and are asked for together.
      loadTypefaces(
        {
          sans: "Noto Serif SC",
          serif: "Noto Serif SC",
          display: "Noto Serif SC",
          han: "Noto Serif SC",
        },
        700,
      ),
      requireOverviewGlyphs([{ text: "a", x: 0, y: 0 }]),
    ]);
  });
  assert.ok(reads.size > 0, "no font file was read");
  assert.deepEqual(
    [...reads.entries()].filter(([, count]) => count > 1),
    [],
  );
});
