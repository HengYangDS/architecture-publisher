import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page continued on further pages: the parts register continues along one axis only,
// under the same head with its range, never splitting rows by columns.

test("many parts continue on further pages under the same head and before the index", async (t) => {
  const count = 60;
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: count }, (_, i) => [`p${i}`, measured({ [`src/p${i}/x.mjs`]: 1024 })]),
  );
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(where && index > where + 1, `where ${where} index ${index}`);
  const texts = (page) => set.boxes.filter((box) => box.page === page).map(({ text }) => text);
  assert.ok(texts(where).some((text) => text.includes(wordsOf("en").title)));
  assert.ok(texts(where).some((text) => text.includes("Part 0")));
  // The last part stands on a later page, which repeats the head and carries the range.
  const lastPage = where + 1;
  assert.ok(texts(lastPage).includes("Part 59"));
  assert.ok(texts(lastPage).includes(wordsOf("en").title));
  assert.ok(texts(lastPage).some((text) => text.includes("2 / 2")));
});

test("a part's directory line lists shortest unique suffixes", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      relations: [],
    }),
  );
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 1024, "src/web/y.mjs": 512 }),
    b: measured({ "src/other/z.mjs": 2048 }),
  });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const texts = set.boxes.filter(({ page }) => page === where).map(({ text }) => text);
  assert.ok(
    texts.some((text) => text.includes("core 1 KB")),
    texts.join(" | "),
  );
  assert.ok(
    texts.some((text) => text.includes("web 0.5 KB")),
    texts.join(" | "),
  );
  assert.ok(
    texts.some((text) => text.includes("other 2 KB")),
    texts.join(" | "),
  );
});
