import assert from "node:assert/strict";
import test from "node:test";
import { editionWordsOf } from "../src/edition/words.mjs";
import { HOUSE } from "../src/house.mjs";
import { validateModel } from "../src/model/load.mjs";
import { plateOf, recordOf } from "./fixtures/edition-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";

// A plate's title block, which takes the foot's place on its page as a drawing sheet's does (src/edition/record.mjs):
// the work's title and release, the plate's number among how many and its title, the date of the commit and the
// commit, the editors, the language and the license, each labelled in the edition's language, the commit and the
// editors by the words the colophon and the title page use; and its locator, every part that a plate draws once under
// the number of the first plate that draws it, the plate's own parts inked.

/** A work of six parts in the language given, one drawn by no plate, with a repository, editors and a license. */
const work = (/** @type {string} */ locale) =>
  validateModel(
    minimalModel({
      locale,
      components: ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, label: id.toUpperCase() })),
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
      editors: [{ name: "Yang HENG" }],
      license: "MIT",
    }),
  );

/** Three plates: the first draws a, b and c; the second b and d; the third e and a. */
const PLATES = [plateOf(1, ["a", "b", "c"]), plateOf(2, ["b", "d"]), plateOf(3, ["e", "a"])];
const FACTS = recordFacts({ date: "2026-11-28", release: "v0.13.0" });

test("a plate's title block labels the work, the plate among how many, the commit and its date, editors, language and license", () => {
  const { plates } = recordOf({ model: work("en"), plates: PLATES, facts: FACTS });
  assert.deepEqual(plates[1].sheet.cells, [
    { label: "Title", value: "Minimal v0.13.0" },
    { label: "Plate", value: "02 of 03 · View 2" },
    { label: "Commit date", value: "2026-11-28" },
    { label: "Commit", value: "aaaaaaa" },
    { label: "Edited by", value: "Yang HENG" },
    { label: "Language", value: "en" },
    { label: "License", value: "MIT" },
  ]);
  const chinese = recordOf({ model: work("zh-CN"), plates: PLATES, facts: FACTS }).plates[1].sheet;
  assert.deepEqual(
    chinese.cells.map(({ label }) => label),
    ["标题", "图版", "提交日期", "提交", "编辑", "语言", "许可证"],
  );
  // The commit and the editors are labelled by the words the colophon and the title page name them by.
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const words = editionWordsOf(locale);
    const [, plate] = recordOf({ model: work(locale), plates: PLATES, facts: FACTS }).plates;
    assert.deepEqual(
      plate.sheet.cells.slice(3, 5).map(({ label }) => label),
      [words.commit, words.edited],
    );
  }
  assert.equal(chinese.cells[1].value, "02 / 03 · View 2");
  assert.equal(chinese.locator.label, "组件");
});

test("the locator holds every part that a plate draws once under the first plate that draws it, its own parts inked", () => {
  const { plates } = recordOf({ model: work("en"), plates: PLATES, facts: FACTS });
  assert.equal(plates[1].sheet.locator.label, "Parts");
  // Five squares: f, which no plate draws, has none.
  assert.equal(plates[1].sheet.locator.groups.flatMap(({ inked }) => inked).length, 5);
  assert.deepEqual(plates[1].sheet.locator.groups, [
    { number: "01", own: false, inked: [false, true, false] },
    { number: "02", own: true, inked: [true] },
    { number: "03", own: false, inked: [false] },
  ]);
  assert.deepEqual(
    plates[2].sheet.locator.groups.map(({ own, inked }) => [own, inked]),
    [
      [false, [true, false, false]],
      [false, [false]],
      [true, [true]],
    ],
  );
});

test("a plate with notes sets no list of where each part lives", () => {
  const claiming = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "A", files: ["src/a/"] },
        { id: "b", label: "B", files: ["src/b/"] },
      ],
    }),
  );
  const set = { ...plateOf(1, ["a", "b"]), reading: "set", share: 0.8, summary: "A calls B." };
  const notes = { place: "below", shown: "all", columns: [], below: 120 };
  assert.equal(recordOf({ model: claiming, plates: [set] }).plates[0].places.length, 2);
  const noted = recordOf({ model: claiming, plates: [{ ...set, notes }] }).plates[0];
  assert.deepEqual(noted.places, []);
  assert.equal(noted.notes, notes);
  // A band of notes without paths takes the height the list would need, which only the house measures: the paths
  // stand in the index.
  const lead = { ...notes, shown: "lead" };
  assert.deepEqual(
    recordOf({ model: claiming, plates: [{ ...set, notes: lead }] }).plates[0].places,
    [],
  );
});

test("a part's paths past the house's number are counted in the work's language", () => {
  // The index lists a part's first paths and counts the rest in the words its notes use (src/locale.mjs); the English
  // count is asserted with the index's paragraph (tests/edition-index-paragraph.test.mjs).
  const model = validateModel(
    minimalModel({
      locale: "zh-CN",
      components: [
        {
          id: "a",
          label: "Alpha",
          files: Array.from({ length: HOUSE.edition.indexPaths + 6 }, (_, at) => `src/p${at}.mjs`),
        },
      ],
      relations: [],
    }),
  );
  const [part] = recordOf({ model, plates: [plateOf(1, ["a"])] }).index;
  assert.deepEqual([part.files.length, part.more], [HOUSE.edition.indexPaths, "另有 6 个"]);
});
