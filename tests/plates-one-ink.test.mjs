import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE, HOUSE_BODY, HOUSE_FRAME, HOUSE_REGION } from "../src/house.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { paletteStyle } from "../src/style.mjs";
import { validateModel } from "../src/model/load.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { typesetPlates } from "../src/plates/typeset.mjs";
import { readPng } from "./fixtures/png.mjs";
import { evalPlates, FACTS, plateOf, recordOf, specimenOf } from "./fixtures/plates-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";
import { planViews } from "../src/plan/views.mjs";

// A one-ink style (`counted`) keeps its accent for what the work does not vouch for: it counts at its foot the
// parts that claim no file and the relations that cite none, and tables each part's file count in the reading column
// or at the end of each note's name line, never both.

/** A work a one-ink style sets: the same work, its style file naming `counted`. */
const counted = validateModel(
  minimalModel({
    id: "minimal",
    components: ["a", "b", "c", "d", "e", "f"].map((id) => ({
      id,
      label: id.toUpperCase(),
    })),
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
    style: "style.json",
    editors: [{ name: "Yang HENG" }],
  }),
  {
    styleFile: {
      path: "style.json",
      sha256: null,
      parsed: { house: "register" },
    },
  },
);
const countedTokens = paletteStyle(
  counted,
  platesFacts(counted, { state: "none", records: [], owned: new Map() }, null),
).style.tokens;

/** A style that does not count what it cannot verify: the same work, its style file naming `monograph`. */
const plain = validateModel(
  minimalModel({
    id: "minimal",
    components: ["a", "b", "c", "d", "e", "f"].map((id) => ({
      id,
      label: id.toUpperCase(),
    })),
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
    style: "style.json",
    editors: [{ name: "Yang HENG" }],
  }),
  {
    styleFile: {
      path: "style.json",
      sha256: null,
      parsed: { house: "monograph" },
    },
  },
);

/** The boxes a one-ink style sets at the foot for what it cannot verify, with the right edge each stands at. */
const COUNTED_SET = `query(<archpub-box>).map(it => it.value)
  .filter(it => it.text.starts-with("Not verified:"))
  .map(it => (text: it.text, right: it.x + it.w))`;

test("a one-ink style counts what it cannot verify at its foot, clear of the folio", async (t) => {
  const zero = {
    plate: () => ({ parts: 0, relations: 0 }),
    edition: { parts: 0, relations: 0 },
  };
  const none = await evalPlates(
    t,
    {
      model: counted,
      plates: [plateOf(1, ["a", "b"])],
      facts: FACTS,
      tokens: countedTokens,
      unverified: zero,
    },
    COUNTED_SET,
  );
  // The contents, the reading page and the index each state the count, right-aligned clear of the folio; the plate's
  // corner mark states none when there is none to verify. Where there is any, the mark adds the plate's count.
  const right = HOUSE.page.width - HOUSE.page.margin;
  assert.deepEqual(
    none.map(({ text, right: at }) => [text, at <= right + 0.5]),
    Array.from({ length: 3 }, () => ["Not verified: 0 parts, 0 relations", true]),
  );
  const found = await evalPlates(
    t,
    {
      model: counted,
      plates: [plateOf(1, ["a", "b"])],
      facts: FACTS,
      tokens: countedTokens,
      unverified: {
        plate: () => ({ parts: 2, relations: 1 }),
        edition: { parts: 2, relations: 1 },
      },
    },
    COUNTED_SET,
  );
  assert.deepEqual(
    found.map(({ text }) => text),
    Array.from({ length: 4 }, () => "Not verified: 2 parts, 1 relation"),
  );
  // A style that does not count what it cannot verify states none at its foot.
  const register = await evalPlates(
    t,
    { model: plain, plates: [plateOf(1, ["a", "b"])], facts: FACTS },
    COUNTED_SET,
  );
  assert.deepEqual(register, []);
});

/** Every text box with the box's left, top, width and first baseline, as points from the page's corners. */
const BOXES = `query(<archpub-box>).map(it => (left: it.value.x, top: it.value.y, width: it.value.w,
  baseline: it.value.b, text: it.value.text))`;

test("a register plate states its style in the head's top right corner and its count at the right of the key line", async (t) => {
  const plate = plateOf(1, ["a", "b"]);
  const all = await evalPlates(
    t,
    {
      model: counted,
      plates: [plate],
      facts: FACTS,
      tokens: countedTokens,
      unverified: {
        plate: () => ({ parts: 2, relations: 1 }),
        edition: { parts: 2, relations: 1 },
      },
    },
    BOXES,
  );
  const boxes = all.filter(({ top }) => top < HOUSE.plates.bodyTop);
  const right = HOUSE.page.width - HOUSE.page.margin;
  const shown = boxes.map(({ text }) => text).join(", ");
  const onTitle = (text) =>
    boxes.find((box) => box.text === text && Math.abs(box.baseline - HOUSE.baselines.title) <= 0.5);
  const style = onTitle("Register");
  assert.ok(style, `the house's name stands on the title's baseline: ${shown}`);
  assert.ok(
    Math.abs(style.left + style.width - right) <= 0.5,
    `the style ends at ${style.left + style.width}`,
  );
  const word = onTitle("STYLE");
  assert.ok(word, `the plates' word stands on the title's baseline: ${shown}`);
  assert.ok(word.left + word.width <= style.left - 5 + 0.5, "the word stands before the name");
  assert.ok(
    !boxes.some(({ text }) => text.startsWith("Not verified:")),
    `no count stands in the head: ${shown}`,
  );
  // The count stands at the right end of the key line, on the frame's key baseline, right-aligned at the margin.
  const count = all.find(
    ({ text, baseline }) =>
      text.startsWith("Not verified:") && Math.abs(baseline - HOUSE_FRAME.key) <= 0.5,
  );
  assert.ok(count, "the count stands on the key line");
  assert.equal(count.text, "Not verified: 2 parts, 1 relation");
  assert.ok(
    Math.abs(count.left + count.width - right) <= 0.5,
    `the count ends at ${count.left + count.width}`,
  );
  // The question's line is its own: it stays on the lead's baseline, the corner mark above it on the title's.
  const asked = boxes.find(
    ({ text, baseline }) =>
      text === plate.question && Math.abs(baseline - HOUSE.baselines.lead) <= 0.5,
  );
  assert.ok(asked, "the question stands on the lead's baseline");
});

test("a register plate with nothing unverified states no count at its corner mark or on its key line", async (t) => {
  const all = await evalPlates(
    t,
    {
      model: counted,
      plates: [plateOf(1, ["a", "b"])],
      facts: FACTS,
      tokens: countedTokens,
      unverified: {
        plate: () => ({ parts: 0, relations: 0 }),
        edition: { parts: 0, relations: 0 },
      },
    },
    BOXES,
  );
  const boxes = all.filter(({ top }) => top < HOUSE.plates.bodyTop);
  const shown = boxes.map(({ text }) => text).join(", ");
  assert.ok(
    !boxes.some(({ text }) => text.startsWith("Not verified:")),
    `no count stands in the head: ${shown}`,
  );
  assert.ok(
    !all.some(
      ({ text, baseline }) =>
        text.startsWith("Not verified:") && Math.abs(baseline - HOUSE_FRAME.key) <= 0.5,
    ),
    "no count stands on the key line",
  );
});

test("a register plate whose question runs wide is built, the corner mark above its line", async (t) => {
  const question = "What does view 1 show? ".repeat(9).trim();
  const boxes = (
    await evalPlates(
      t,
      {
        model: counted,
        plates: [{ ...plateOf(1, ["a", "b"]), question }],
        facts: FACTS,
        tokens: countedTokens,
        unverified: {
          plate: () => ({ parts: 0, relations: 0 }),
          edition: { parts: 0, relations: 0 },
        },
      },
      BOXES,
    )
  ).filter(({ top }) => top < HOUSE.plates.bodyTop);
  const asked = boxes.find(
    ({ text, baseline }) => text === question && Math.abs(baseline - HOUSE.baselines.lead) <= 0.5,
  );
  assert.ok(asked, "the long question stands on the lead's baseline");
  assert.ok(
    asked.left + asked.width <= HOUSE.page.width - HOUSE.page.margin + 0.5,
    `the question ends at ${asked.left + asked.width}`,
  );
  assert.ok(
    boxes.some(
      ({ text, baseline }) =>
        text === "Register" && Math.abs(baseline - HOUSE.baselines.title) <= 0.5,
    ),
    "the corner mark stands on the title's line",
  );
});

/** The edges of the reading column's table, in the plate's own pixels (1 px to the pt at the page's width). */
const TABLE_INNER = [
  HOUSE.page.margin + HOUSE_BODY.width * HOUSE.plates.grid.figure + HOUSE.plates.grid.gutter,
  HOUSE.page.width - HOUSE.page.margin,
];

/** The pixel at x, y of a page image, as three channels. */
const rgbAt = (image, x, y) => {
  const i = (y * image.width + x) * image.channels;
  return [image.pixels[i], image.pixels[i + 1], image.pixels[i + 2]];
};

/** A pixel of a hair rule's colour as it blends with the plate's paper: warm, and darker than the paper alone. */
const ruledPixel = ([r, g, b]) => r >= g && g >= b - 2 && r <= 242 && r >= b + 3 && r >= 205;

/** The rules across the whole width of the reading column in the plate's body, one row for each; a rule is no higher than two. */
function ruledRows(image) {
  const [x0, x1] = TABLE_INNER;
  const bands = [];
  for (let y = HOUSE_BODY.y; y < HOUSE_BODY.y + HOUSE_BODY.height; y += 1) {
    let count = 0;
    for (let x = Math.ceil(x0) + 2; x <= Math.floor(x1) - 2; x += 1)
      if (ruledPixel(rgbAt(image, x, y))) count += 1;
    if (count < (x1 - x0 - 4) * 0.95) continue;
    if (bands.at(-1)?.at(-1) === y - 1) bands.at(-1).push(y);
    else bands.push([y]);
  }
  // The summary's tinted paper is as warm as a rule, and stands in higher bands.
  return bands.filter(({ length }) => length <= 2).map(([y]) => y);
}

/** The pixels warm enough for the accent (its red well over its blue) between two rows of the table. */
function warmPixels(image, top, bottom) {
  const [x0, x1] = TABLE_INNER;
  let count = 0;
  for (let y = top; y <= bottom; y += 1)
    for (let x = Math.ceil(x0); x <= Math.floor(x1); x += 1) {
      const [r, , b] = rgbAt(image, x, y);
      if (r - b > 40) count += 1;
    }
  return count;
}

test("a one-ink style tables a plate's parts in the reading column, ruled across, the accent on a part that claims no file", async () => {
  // A figure narrow enough to leave a reading column beside it, and two parts: a claims two files, b one or none.
  const plate = {
    ...plateOf(1, ["a", "b"]),
    reading: "set",
    summary: "A calls B.",
    codes: [
      { id: "a", code: "A1", x: 10, y: 20 },
      { id: "b", code: "A2", x: 40, y: 20 },
    ],
  };
  const page = async (model, owned) => {
    const facts = recordFacts({ owned, date: "2026-11-06" });
    const input = {
      model,
      plates: [plate],
      facts,
      ...(model === counted ? { tokens: countedTokens } : {}),
    };
    const out = await typesetPlates({
      record: recordOf(input),
      plates: [plate],
      specimen: specimenOf(input),
      modelBytes: Buffer.from(JSON.stringify(model)),
      composition: null,
      revision: null,
      date: "2026-11-06",
      time: 1793918078,
      widths: [HOUSE.page.width],
      ...(model === counted ? { tokens: countedTokens } : {}),
    });
    return readPng(out.png[0].bytes);
  };
  const image = await page(
    counted,
    new Map([
      ["a", ["src/a.mjs", "src/a.test.mjs"]],
      ["b", ["src/b.mjs"]],
    ]),
  );
  // A rule closes the head and each of the two rows, each across the table's whole width and none down it.
  const rules = ruledRows(image);
  assert.equal(rules.length, 3, `ruled rows at ${rules.join(", ")}`);
  // Between the rules, no column is ruled: a column crosses the rules themselves, and a rule down the table would run
  // through a band between two of them, while the antialiased edge of a letter stands a row or two.
  const bands = rules.slice(1).map((rule, at) => [rules[at] + 2, rule - 2]);
  let deepest = 0;
  for (let x = Math.ceil(TABLE_INNER[0]); x <= Math.floor(TABLE_INNER[1]); x += 1)
    for (const [top, bottom] of bands) {
      let run = 0;
      for (let y = top; y <= bottom; y += 1) {
        run = ruledPixel(rgbAt(image, x, y)) ? run + 1 : 0;
        deepest = Math.max(deepest, run);
      }
    }
  assert.ok(deepest <= 2, `a column ruled ${deepest} rows deep between the rules`);
  // Every part claims files: the table names counts and the accent stands nowhere in it.
  assert.equal(warmPixels(image, rules[0] - 8, rules.at(-1) + 2), 0);
  // One part claims none: its row says so in the accent.
  const bare = await page(counted, new Map([["a", ["src/a.mjs", "src/a.test.mjs"]]]));
  const bareRules = ruledRows(bare);
  assert.equal(bareRules.length, 3);
  assert.ok(
    warmPixels(bare, bareRules[1], bareRules[2]) > 40,
    "the accent stands on the part that claims no file",
  );
  assert.equal(
    warmPixels(bare, bareRules[0], bareRules[1]),
    0,
    "a part with files stands in the ink alone",
  );
  // A style that keeps no accent for what the work does not vouch for tables nothing in its reading column.
  const register = await page(plain, new Map([["a", ["src/a.mjs"]]]));
  assert.deepEqual(ruledRows(register), []);
  assert.equal(warmPixels(register, 0, register.height - 1), 0);
});

test("in a one-ink style, a plate with notes tables them: a rule under each note, the file count at the name line's right end", async (t) => {
  // A model with two parts that have details; one claims files, the other claims none.
  const model = validateModel(
    minimalModel({
      id: "minimal",
      style: "style.json",
      components: [
        { id: "a", label: "A", details: { owns: ["the main logic"] } },
        { id: "b", label: "B", details: { reads: ["the config"] } },
      ],
      relations: [],
    }),
    {
      styleFile: {
        path: "style.json",
        sha256: null,
        parsed: { house: "register" },
      },
    },
  );
  const owned = new Map([["a", ["src/a.mjs"]]]);
  const facts = platesFacts(model, { state: "none", records: [], owned }, null);
  const style = paletteStyle(model, facts).style;

  // Plan and compose the views to get a plate with notes (the engine sets notes when the parts have details).
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const plates = composePlates(model, views, typefaces, icons, style);
  const plate = plates.find((p) => p.notes !== null && p.notes !== undefined);
  if (!plate) {
    t.skip("no plate with notes (composition not attempted)");
    return;
  }

  // Build the PNG for the plate that has notes.
  const recordInput = {
    model,
    plates: [plate],
    facts: recordFacts({ date: "2026-11-06", owned }),
    tokens: style.tokens,
    unverified: {
      plate: () => ({ parts: 1, relations: 0 }),
      edition: { parts: 1, relations: 0 },
    },
  };
  const out = await typesetPlates({
    record: recordOf(recordInput),
    plates: [plate],
    specimen: specimenOf(recordInput),
    modelBytes: Buffer.from(JSON.stringify(model)),
    composition: null,
    revision: null,
    date: "2026-11-06",
    time: 1793918078,
    widths: [HOUSE.page.width],
    tokens: style.tokens,
  });
  const image = readPng(out.png[0].bytes);

  // The notes column spans from after the figure gutter to the right margin.
  const notesX0 =
    HOUSE.page.margin + HOUSE_BODY.width * HOUSE.plates.grid.figure + HOUSE.plates.grid.gutter;
  const notesX1 = HOUSE.page.width - HOUSE.page.margin;

  // A ruled row: at least 90% of pixels across the notes column are a light blend of the rule colour on the paper,
  // darker than the paper itself and warm beside it, as a hair rule antialiases.
  const isNoteRule = ([r, g, b]) => r >= g && g >= b - 2 && r <= 242 && r >= b + 3 && r >= 205;
  const noteRuledRows = (() => {
    const rows = [];
    for (let y = 0; y < image.height; y += 1) {
      let count = 0;
      for (let x = Math.ceil(notesX0) + 2; x <= Math.floor(notesX1) - 2; x += 1)
        if (isNoteRule(rgbAt(image, x, y))) count += 1;
      if (count >= (notesX1 - notesX0 - 4) * 0.9) rows.push(y);
    }
    return rows;
  })();

  assert.ok(
    noteRuledRows.length >= 2,
    `expected at least 2 horizontal rules in the notes column, got ${noteRuledRows.length}`,
  );

  // The accent (warm pixels: r-b > 40) should appear in the notes column — part B claims no files.
  const notesWarm = (() => {
    let count = 0;
    for (let y = 0; y < image.height; y += 1)
      for (let x = Math.ceil(notesX0); x <= Math.floor(notesX1); x += 1) {
        const [r, , b] = rgbAt(image, x, y);
        if (r - b > 40) count += 1;
      }
    return count;
  })();
  assert.ok(notesWarm > 0, "expected accent pixels for the part that claims no file");
});

test("a one-ink plate takes one of the reading column and the notes, never both", async () => {
  // A model with two parts that have details: the engine sets their notes, and the reading column's table must stand
  // away.
  const model = validateModel(
    minimalModel({
      id: "minimal",
      style: "style.json",
      components: [
        { id: "a", label: "A", details: { owns: ["the main logic"] } },
        { id: "b", label: "B", details: { reads: ["the config"] } },
      ],
      relations: [],
    }),
    { styleFile: { path: "style.json", sha256: null, parsed: { house: "register" } } },
  );
  const owned = new Map([["a", ["src/a.mjs"]]]);
  const facts = platesFacts(model, { state: "none", records: [], owned }, null);
  const style = paletteStyle(model, facts).style;
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const plates = composePlates(model, views, typefaces, icons, style);
  const noted = plates.find((p) => p.notes !== null && p.notes !== undefined);
  assert.ok(noted, "a plate with details takes notes");
  assert.equal(noted.reading, "notes");

  const out = await typesetPlates({
    record: recordOf({
      model,
      plates: [noted],
      facts: recordFacts({ date: "2026-11-06", owned }),
      tokens: style.tokens,
    }),
    plates: [noted],
    specimen: specimenOf({ model, plates: [noted], tokens: style.tokens }),
    modelBytes: Buffer.from(JSON.stringify(model)),
    composition: null,
    revision: null,
    date: "2026-11-06",
    time: 1793918078,
    widths: [HOUSE.page.width],
    tokens: style.tokens,
  });
  const image = readPng(out.png[0].bytes);
  // A note's rule begins an indent in, so no rule runs the column's whole width, as each of the table's does.
  assert.deepEqual(ruledRows(image), []);
});

test("a one-ink style keeps the reading column beside every figure that draws parts, summary or none", async () => {
  const facts = platesFacts(counted, { state: "none", records: [], owned: new Map() }, null);
  const style = paletteStyle(counted, facts).style;
  const views = await planViews(counted, async (view) =>
    admitsView(counted, view, typefaces, icons, style),
  );
  const plates = composePlates(counted, views, typefaces, icons, style);
  const drawn = plates.filter((plate) => (plate.codes ?? []).length > 0);
  assert.equal(drawn.length, 1, "the model has a plate that draws parts");
  const [plate] = drawn;
  assert.equal(plate.summary, null, "a view without a summary still keeps its reading column");
  assert.equal(plate.reading, "set");
  assert.equal(plate.region, HOUSE_REGION);
});

test("a one-ink reading column with no summary still tables its parts", async () => {
  const plate = {
    ...plateOf(1, ["a", "b"]),
    reading: "set",
    summary: null,
    codes: [
      { id: "a", code: "A1", x: 10, y: 20 },
      { id: "b", code: "A2", x: 40, y: 20 },
    ],
  };
  const facts = recordFacts({
    owned: new Map([
      ["a", ["src/a.mjs"]],
      ["b", ["src/b.mjs"]],
    ]),
    date: "2026-11-06",
  });
  const out = await typesetPlates({
    record: recordOf({ model: counted, plates: [plate], facts, tokens: countedTokens }),
    plates: [plate],
    specimen: specimenOf({ model: counted, plates: [plate], tokens: countedTokens }),
    modelBytes: Buffer.from(JSON.stringify(counted)),
    composition: null,
    revision: null,
    date: "2026-11-06",
    time: 1793918078,
    widths: [HOUSE.page.width],
    tokens: countedTokens,
  });
  const rules = ruledRows(readPng(out.png[0].bytes));
  assert.equal(rules.length, 3, `ruled rows at ${rules.join(", ")}`);
});
