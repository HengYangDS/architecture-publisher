import assert from "node:assert/strict";
import test from "node:test";
import { platesWordsOf } from "../src/plates/words.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { unverifiedOf } from "../src/build.mjs";
import { validateModel } from "../src/model/load.mjs";
import { FACTS, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";

// A plate's title block, which takes the foot's place on its page as a drawing sheet's does (src/plates/record.mjs):
// the work's title and release, the plate's number among how many and its title, the date of the commit and the
// commit, the editors, the language and the license, each labelled in the plates' language, the commit and the
// editors by the words the colophon and the title page use; and its locator, every part that a plate draws once under
// the number of the first plate that draws it, the plate's own parts inked.

/** Three plates: the first draws a, b and c; the second b and d; the third e and a. */
const PLATES = [plateOf(1, ["a", "b", "c"]), plateOf(2, ["b", "d"]), plateOf(3, ["e", "a"])];

test("a plate's title block labels the work, the plate among how many, the commit and its date, editors, language and license", () => {
  const { plates } = recordOf({
    model: work("en"),
    plates: PLATES,
    facts: FACTS,
  });
  assert.deepEqual(plates[1].sheet.cells, [
    { label: "Title", value: "Minimal v0.13.0" },
    { label: "Plate", value: "02 of 03 · View 2" },
    { label: "Commit date", value: "2026-11-28" },
    { label: "Commit", value: "aaaaaaa" },
    { label: "Edited by", value: "Yang HENG" },
    { label: "Language", value: "en" },
    { label: "License", value: "MIT" },
    { label: "Style", value: "Register" },
  ]);
  const chinese = recordOf({
    model: work("zh-CN"),
    plates: PLATES,
    facts: FACTS,
  }).plates[1].sheet;
  assert.deepEqual(
    chinese.cells.map(({ label }) => label),
    ["标题", "图版", "提交日期", "提交", "编辑", "语言", "许可证", "样式"],
  );
  // The commit and the editors are labelled by the words the colophon and the title page name them by.
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const words = platesWordsOf(locale);
    const [, plate] = recordOf({
      model: work(locale),
      plates: PLATES,
      facts: FACTS,
    }).plates;
    assert.deepEqual(
      plate.sheet.cells.slice(3, 5).map(({ label }) => label),
      [words.commit, words.edited],
    );
  }
  assert.equal(chinese.cells[1].value, "02 / 03 · View 2");
  assert.equal(chinese.locator.label, "组件");
});

test("the locator holds every part that a plate draws once under the first plate that draws it, its own parts inked", () => {
  const { plates } = recordOf({
    model: work("en"),
    plates: PLATES,
    facts: FACTS,
  });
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
  const set = {
    ...plateOf(1, ["a", "b"]),
    reading: "set",
    summary: "A calls B.",
  };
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

test("general notes end a Korean sentence with a full stop, not the Han stop", () => {
  const model = validateModel(
    minimalModel({
      locale: "ko",
      components: [{ id: "a", label: "가" }],
      relations: [],
    }),
  );
  const notesOf = (summary) =>
    recordOf({ model, plates: [{ ...plateOf(1, ["a"]), summary }] }).plates[0].generalNotes;
  assert.deepEqual(notesOf("주문 서비스는 결제를 처리한다; 재고 서비스는 수량을 확인한다"), [
    "주문 서비스는 결제를 처리한다.",
    "재고 서비스는 수량을 확인한다.",
  ]);
});

test("general notes keep an abbreviation inside its sentence", () => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    }),
  );
  const notesOf = (summary) =>
    recordOf({ model, plates: [{ ...plateOf(1, ["a"]), summary }] }).plates[0].generalNotes;
  assert.deepEqual(notesOf("Orders move through Kafka, i.e. the event bus."), [
    "Orders move through Kafka, i.e. the event bus.",
  ]);
  assert.deepEqual(notesOf("Use e.g. this one. Then stop."), ["Use e.g. this one.", "Then stop."]);
});

test("a sheet's relation schedule reads an overview's aggregated relations from the planned views and names its groups", () => {
  const model = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
        { id: "c", label: "Gamma" },
      ],
      relations: [{ id: "a-c", from: "a", to: "c", label: "calls" }],
      groups: [
        { id: "g1", label: "Front", members: ["a", "b"] },
        { id: "g2", label: "Back", members: ["c"] },
      ],
    }),
  );
  const views = [
    {
      id: "overview",
      components: [
        { id: "g1", label: "Front", group: true },
        { id: "g2", label: "Back", group: true },
      ],
      relations: [
        { id: "overview-1", from: "g1", to: "g2", label: "calls", details: [], relations: ["a-c"] },
      ],
    },
  ];
  const plate = {
    ...plateOf(1, ["g1", "g2"]),
    views: ["overview"],
    relationMarks: [{ mark: "R1", x: 0, y: 0, width: 8, height: 8, relations: ["overview-1"] }],
  };
  const [record] = recordOf({ model, plates: [plate], views }).plates;
  assert.deepEqual(record.relations, [{ mark: "R1", from: "Front", to: "Back", label: "calls" }]);
});

test("a sheet's relation schedule gives one row for each mark, naming every relation it stands for, and a part row carries the files the one-ink table states", () => {
  const model = validateModel(
    minimalModel({
      relations: [
        { id: "r1", from: "a", to: "b", label: "calls" },
        { id: "r2", from: "a", to: "b", label: "reads" },
        { id: "r3", from: "a", to: "b", label: "reads" },
      ],
    }),
  );
  const plate = {
    ...plateOf(1, ["a", "b"]),
    codes: [{ id: "a", code: "01", x: 10, y: 20 }],
    relationMarks: [{ mark: "R1", x: 0, y: 0, width: 8, height: 8, relations: ["r1", "r2", "r3"] }],
  };
  const facts = recordFacts({
    owned: new Map([["a", ["src/a.mjs", "src/a.test.mjs"]]]),
  });
  const [record] = recordOf({ model, plates: [plate], facts }).plates;
  assert.deepEqual(record.relations, [
    { mark: "R1", from: "Alpha", to: "Beta", label: "calls, reads" },
  ]);
  assert.deepEqual(record.schedule, [
    { code: "01", x: 10, y: 20, item: "Alpha", kind: null, files: 2 },
  ]);
});

test("a plate's record states what the plate and the edition cannot verify, in the model's language", () => {
  const record = recordOf({
    model: work("en"),
    plates: PLATES,
    facts: FACTS,
    unverified: {
      plate: (plate) =>
        plate.page === 1 ? { parts: 2, relations: 1 } : { parts: 0, relations: 0 },
      edition: { parts: 2, relations: 1 },
    },
  });
  assert.deepEqual(record.plates[0].unverified, {
    parts: 2,
    relations: 1,
    text: "Not verified: 2 parts, 1 relation",
  });
  assert.deepEqual(record.plates[1].unverified, {
    parts: 0,
    relations: 0,
    text: "Not verified: 0 parts, 0 relations",
  });
  assert.deepEqual(record.unverified, {
    parts: 2,
    relations: 1,
    text: "Not verified: 2 parts, 1 relation",
  });
  // A record made without a count states none: nothing is unverified.
  assert.deepEqual(recordOf({ model: work("en") }).unverified, {
    parts: 0,
    relations: 0,
    text: "Not verified: 0 parts, 0 relations",
  });
  // The words are the model's own, in every language the plates are read in.
  for (const [locale, said] of [
    ["zh-CN", "未证实：部件 2 个，关系 1 条"],
    ["zh-TW", "未證實：部件 2 個，關係 1 條"],
    ["es", "Sin verificar: 2 partes, 1 relación"],
    ["ko", "검증되지 않음: 부품 2개, 관계 1개"],
  ])
    assert.equal(platesWordsOf(locale).sheet.unverified(2, 1), said, locale);
  assert.equal(platesWordsOf("es").sheet.unverified(1, 1), "Sin verificar: 1 parte, 1 relación");
  // The one-ink table's head and its word for a part that claims no file, in every language.
  for (const [locale, owns, noFile] of [
    ["en", "Files", "claims no file"],
    ["zh-CN", "文件", "未列文件"],
    ["zh-TW", "檔案", "未列檔案"],
    ["es", "Archivos", "no reclama archivos"],
    ["ko", "파일", "파일 없음"],
  ]) {
    assert.equal(platesWordsOf(locale).sheet.owns, owns, locale);
    assert.equal(platesWordsOf(locale).sheet.noFile, noFile, locale);
  }
});

test("a group card's row names the group and counts the files of its members together", () => {
  const model = validateModel(
    minimalModel({
      groups: [{ id: "g", label: "Pipeline", members: ["a", "b"] }],
    }),
  );
  const plate = {
    ...plateOf(1, ["a", "b"]),
    codes: [{ id: "g", code: "S1", x: 10, y: 20 }],
  };
  const facts = recordFacts({
    owned: new Map([
      ["a", ["src/a.mjs"]],
      ["b", ["src/b.mjs", "src/b.test.mjs"]],
    ]),
  });
  const [record] = recordOf({ model, plates: [plate], facts }).plates;
  assert.deepEqual(record.schedule, [
    { code: "S1", x: 10, y: 20, item: "Pipeline", kind: "group", files: 3 },
  ]);
});

test("a group card names the plate that expands it, and the expansion names the card and the sheet it opens", () => {
  const model = validateModel(
    minimalModel({
      groups: [{ id: "g", label: "Pipeline", members: ["a", "b"] }],
    }),
  );
  const facts = recordFacts({
    owned: new Map([
      ["a", ["src/a.mjs"]],
      ["b", ["src/b.mjs"]],
    ]),
  });
  // Plate 01 bundles the group as one card, S1; plate 02 is the group's own view, its expansion.
  const source = {
    ...plateOf(1, ["g"]),
    view: undefined,
    origin: "declared",
    bundles: ["g"],
    codes: [{ id: "g", code: "S1", x: 10, y: 20 }],
  };
  const expansion = { ...plateOf(2, ["a", "b"]), views: ["g"], origin: "group" };
  const { plates } = recordOf({ model, plates: [source, expansion], facts });
  assert.equal(plates[0].schedule[0].kind, "group → 02");
  assert.equal(plates[0].sheet.expands, null);
  assert.equal(plates[1].sheet.expands, "Expands S1 on sheet 01");
  assert.equal(plates[1].sheet.expandsKey, plates[0].key);
  for (const [locale, kind, expands] of [
    ["zh-CN", "分组 → 02", "展开自图版 01 的 S1"],
    ["zh-TW", "分組 → 02", "展開自圖版 01 的 S1"],
    ["es", "grupo → 02", "Expande S1 de la lámina 01"],
    ["ko", "그룹 → 02", "도판 01의 S1 확장"],
  ]) {
    const words = platesWordsOf(locale);
    assert.equal(words.sheet.groupOn("02"), kind, locale);
    assert.equal(words.sheet.expands("S1", "01"), expands, locale);
  }
});

test("what a plate cannot verify counts a group's members that claim no file, each once in the edition", () => {
  const model = validateModel(
    minimalModel({
      groups: [{ id: "g", label: "Pipeline", members: ["a", "b"] }],
    }),
  );
  const facts = platesFacts(
    model,
    { state: "none", records: [], owned: new Map([["a", ["src/a.mjs"]]]) },
    null,
  );
  // The overview draws the group as one card; the group's own view draws its two members.
  const views = [
    { id: "overview", components: [{ id: "g", group: true }], relations: [] },
    { id: "g", components: [{ id: "a" }, { id: "b" }], relations: [] },
  ];
  const unverified = unverifiedOf({ model, style: { facts }, views });
  assert.deepEqual(unverified.plate({ views: ["overview"] }), {
    parts: 1,
    relations: 0,
  });
  assert.deepEqual(unverified.plate({ views: ["g"] }), {
    parts: 1,
    relations: 0,
  });
  assert.deepEqual(unverified.edition, { parts: 1, relations: 0 });
});
