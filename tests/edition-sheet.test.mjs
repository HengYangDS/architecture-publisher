import assert from "node:assert/strict";
import test from "node:test";
import { editionWordsOf } from "../src/edition/words.mjs";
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

test("a plate with notes records them, and no page states where a part lives", () => {
  // The owner's words of 2026-12-05: no source location on a booklet page. The record carries the notes the engine
  // set and no list of paths.
  const model = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "A", files: ["src/a/"] },
        { id: "b", label: "B", files: ["src/b/"] },
      ],
    }),
  );
  const set = { ...plateOf(1, ["a", "b"]), reading: "set", share: 0.8, summary: "A calls B." };
  const notes = {
    place: "beside",
    shown: "details",
    modules: 4,
    columns: [],
    summary: { x: 0, width: 0, text: "A calls B.", lines: [], first: 0 },
    figure: 0,
  };
  const plain = recordOf({ model, plates: [set] }).plates[0];
  assert.equal(plain.notes, null);
  assert.ok(!("places" in plain));
  const noted = recordOf({ model, plates: [{ ...set, notes }] }).plates[0];
  assert.equal(noted.notes, notes);
  assert.ok(!("places" in noted));
});
