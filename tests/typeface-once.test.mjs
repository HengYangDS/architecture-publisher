import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { facesOf, titleWeightOf } from "../src/style.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { verifySupply } from "../src/supply.mjs";

// A face is a whole font file parsed: the 24.7 MB 霞鶩文楷 and the 16 MB Noto Sans CJK faces hold hundreds of
// megabytes once read. Loading the house faces and the faces of two styles used to parse the same file again for
// every role that named it, and the hosted verification ran out of heap in `tests/plate-grid.test.mjs`. The cost
// is counted in font files read, which is the same on every machine, where a bound in memory would not be. The
// supplies are verified first, since that check reads every file once to hash it and is not the cost counted here.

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

test("the house faces and two styles' faces read each font file once", async () => {
  await Promise.all([verifySupply("house"), verifySupply("fonts")]);
  const reads = await fontFilesRead(async () => {
    await loadTypefaces();
    for (const style of ["notebook", "terminal"])
      await loadTypefaces(facesOf({ style }), titleWeightOf({ style }));
  });
  assert.ok(reads.size > 0, "no font file was read");
  assert.deepEqual(
    [...reads.entries()].filter(([, count]) => count > 1),
    [],
  );
});
