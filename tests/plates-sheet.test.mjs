import assert from "node:assert/strict";
import test from "node:test";
import { platesWordsOf } from "../src/plates/words.mjs";
import { validateModel } from "../src/model/load.mjs";
import { plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";

// A plate's title block, which takes the foot's place on its page as a drawing sheet's does (src/plates/record.mjs):
// the work's title and release, the plate's number among how many and its title, the date of the commit and the
// commit, the editors, the language and the license, each labelled in the plates' language, the commit and the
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
    const words = platesWordsOf(locale);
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
  // The owner's words of 2026-12-05: no page states a source location. The record carries the notes the engine set
  // and no list of paths.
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

test("general notes keep a closing quote or bracket in their stop and add none after it", () => {
  const model = validateModel(
    minimalModel({
      locale: "zh-CN",
      components: [{ id: "a", label: "甲" }],
      relations: [],
    }),
  );
  const notesOf = (summary) =>
    recordOf({ model, plates: [{ ...plateOf(1, ["a"]), summary }] }).plates[0].generalNotes;
  assert.deepEqual(notesOf("他说：“完成。”"), ["他说：“完成。”"]);
  assert.deepEqual(notesOf("他说：“完成。”他说：“好的。”"), ["他说：“完成。”", "他说：“好的。”"]);
  assert.deepEqual(notesOf("完成（全）"), ["完成（全）。"]);
  assert.deepEqual(notesOf("完成；下一步"), ["完成。", "下一步。"]);
});

test("a sheet's relation schedule lists every relation a mark stands for, and a part row names no files", () => {
  const model = validateModel(
    minimalModel({
      relations: [
        { id: "r1", from: "a", to: "b", label: "calls" },
        { id: "r2", from: "a", to: "b", label: "reads" },
      ],
    }),
  );
  const plate = {
    ...plateOf(1, ["a", "b"]),
    codes: [{ id: "a", code: "01", x: 10, y: 20 }],
    relationMarks: [{ mark: "R1", x: 0, y: 0, width: 8, height: 8, relations: ["r1", "r2"] }],
  };
  const [record] = recordOf({ model, plates: [plate] }).plates;
  assert.deepEqual(record.relations, [
    { mark: "R1", from: "Alpha", to: "Beta", label: "calls" },
    { mark: "R1", from: "Alpha", to: "Beta", label: "reads" },
  ]);
  assert.deepEqual(record.schedule, [{ code: "01", x: 10, y: 20, item: "Alpha", kind: null }]);
});
