import assert from "node:assert/strict";
import test from "node:test";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page: two registers on one axis. The shared-directories register names each directory
// that holds files of two or more parts with its bytes and each part's bytes; the parts register draws one row per
// part with a stacked bar of its bytes by directory, its total and its directories' shortest unique suffixes.
// No checkout or no files gives no page.

test("the registers follow the files each part owns at the pin", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({
      "src/core/x.mjs": 2048,
      "src/core/y.mjs": 1024,
      "src/web/z.mjs": 512,
      "README.md": 100,
    }),
    b: measured({ "src/core/w.mjs": 4096, "docs/guide.mjs": 300 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.title, "Where each part lives in the repository");
  assert.equal(
    w.question,
    "Where does each part live in the repository, and where do parts share a directory?",
  );
  assert.equal(w.answer, "2 parts in 5 places; 1 directory is shared by two or more parts.");
  assert.deepEqual(w.shared, [
    {
      path: "core",
      bytes: 7168,
      kb: "7.2",
      parts: [
        { name: "B", bytes: 4096, kb: "4.1" },
        { name: "A", bytes: 3072, kb: "3.1" },
      ],
      count: 2,
    },
  ]);
  assert.deepEqual(
    w.parts.map((part) => ({
      id: part.id,
      label: part.label,
      kb: part.kb,
      filesText: part.filesText,
      group: part.group,
      dirs: part.dirs.map((dir) => [dir.suffix, dir.kb, dir.primary]),
    })),
    [
      {
        id: "a",
        label: "A",
        kb: "3.7",
        filesText: "4 files",
        group: "src/",
        dirs: [
          ["core", "3.1", true],
          ["web", "0.5", false],
          ["/", "0.1", false],
        ],
      },
      {
        id: "b",
        label: "B",
        kb: "4.4",
        filesText: "2 files",
        group: "src/",
        dirs: [
          ["core", "4.1", true],
          ["docs", "0.3", false],
        ],
      },
    ],
  );
  assert.equal(w.scale, 4396);
  assert.equal(w.matrixAllowed, false);
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark", "shared"],
  );
  assert.ok(w.legend.every(({ text }) => text.length > 0));
  assert.deepEqual(recordOf({ model, plates: [], facts }).whereabouts, {
    ...w,
    section: "Repository 1/4",
    continued: "Repository 1/4 cont.",
  });
});

test("KB is 1,000 bytes: one decimal below ten, whole from ten, and zero bytes reads 0", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({
      "k00/x": 0,
      "k01/x": 500,
      "k02/x": 1234,
      "k03/x": 9600,
      "k04/x": 10000,
      "k05/x": 1048576,
    }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.parts[0].dirs.map(({ kb }) => kb),
    ["1049", "10", "9.6", "1.2", "0.5", "0"],
  );
  assert.equal(w.parts[0].kb, "1070");
});

test("a directory shared by several parts lists each part's bytes, largest first", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 1024 }),
    b: measured({ "src/core/y.mjs": 4096 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.shared.length, 1);
  assert.deepEqual(
    w.shared[0].parts.map(({ name, kb }) => [name, kb]),
    [
      ["B", "4.1"],
      ["A", "1"],
    ],
  );
  assert.equal(w.shared[0].count, 2);
  assert.ok(w.answer.startsWith("2 parts in 2 places; 1 directory is shared"));
});

test("with no shared directory the legend names no shared count and the answer says none", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "one/x.mjs": 1024 }),
    b: measured({ "two/y.mjs": 2048 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(w.shared, []);
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark"],
  );
  assert.equal(w.answer, "2 parts in 2 places; 0 directories are shared by two or more parts.");
});

test("a sparse grid is never drawn as a matrix; no checkout or no files gives no page", () => {
  const model = work("en");
  const five = (i) => measured({ [`dir${i}/x.mjs`]: 1024 * (i + 1) });
  const facts = factsWith({ a: five(0), b: five(1) });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  const sparse = validateModel(
    minimalModel({
      components: Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, label: `P${i}` })),
      relations: [],
    }),
  );
  const sparseFacts = factsWith(
    Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`p${i}`, five(i)])),
  );
  const low = whereaboutsOf(sparse, sparseFacts, wordsOf("en"));
  assert.ok(low.density < 0.2);
  assert.equal(low.matrixAllowed, false);
  assert.equal(w.matrixAllowed, false);
  assert.equal(whereaboutsOf(model, {}, wordsOf("en")), null);
  assert.equal(
    whereaboutsOf(model, { part: () => ({ bytes: 0, files: [] }) }, wordsOf("en")),
    null,
  );
});

test("the page stands after the plate and before the index, and carries its answer and registers", async (t) => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(where && index > where);
  const texts = set.boxes
    .filter(({ page }) => page >= where && page < index)
    .map(({ text }) => text);
  const words = wordsOf("en");
  for (const said of [
    words.title,
    words.question,
    words.answer({ parts: 2, places: 3, shared: 1 }),
    words.sharedHeading.toUpperCase(),
    words.partsHeading.toUpperCase(),
    "core",
    "A",
    "B",
    "2 parts in 3 places",
  ])
    assert.ok(
      texts.some((text) => text.includes(said)),
      `${said}: ${texts.join(" | ")}`,
    );
});

test("every language sets its repository's structure page in its words", async (t) => {
  const model = work("zh-CN");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const words = wordsOf(locale);
    assert.ok(
      words.question.length > 0 && words.answer({ parts: 2, places: 2, shared: 1 }).length > 0,
    );
    assert.ok(words.sharedHeading.length > 0 && words.partsHeading.length > 0);
  }
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const texts = set.boxes.filter(({ page }) => page === where).map(({ text }) => text);
  assert.ok(texts.includes(wordsOf("zh-CN").title));
});

test("ties in the registers order by name and path, and equal directory bytes by path", () => {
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
    // Both parts hold equal bytes in two shared directories, and two private directories of equal bytes.
    a: measured({
      "zeta/a.mjs": 100,
      "alpha/a.mjs": 100,
      "own-b/a.mjs": 50,
      "own-a/a.mjs": 50,
    }),
    b: measured({ "zeta/b.mjs": 100, "alpha/b.mjs": 100 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.shared.map((entry) => entry.path),
    ["alpha", "zeta"],
  );
  assert.deepEqual(
    w.shared.map((entry) => entry.parts.map((one) => one.name)),
    [
      ["Alpha", "Beta"],
      ["Alpha", "Beta"],
    ],
  );
  const alpha = w.parts.find((part) => part.label === "Alpha");
  assert.deepEqual(
    alpha.dirs.slice(1).map((one) => one.path),
    ["alpha/", "own-a/", "own-b/"],
  );
  assert.equal(w.omittedPrefix, "");
});
