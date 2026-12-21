import assert from "node:assert/strict";
import test from "node:test";
import { platesRecord } from "../src/plates/record.mjs";
import { typesetPlates } from "../src/plates/typeset.mjs";
import { loadIcons } from "../src/icons.mjs";
import { validateModel } from "../src/model/load.mjs";
import { plateFrame } from "../src/pinned/face.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { HOUSE } from "../src/house.mjs";
import { POSTER, figureStyles } from "../src/poster/tokens.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { countIn, readPdf } from "./fixtures/pdf.mjs";
import { inkLines, readPng } from "./fixtures/png.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { HOUSE_TOKENS } from "./fixtures/strips.mjs";

const [typefaces, icons] = await Promise.all([loadTypefaces(), loadIcons()]);
/** The reading page's figures of a model and its plates, drawn in the house's tokens. */
const readingOf = (model, plates) =>
  readingFigures({ model, typefaces, icons, style: { tokens: HOUSE_TOKENS } }, plates);
const { name, detail } = figureStyles(POSTER.steps[0]);
const SHAPES =
  '<svg xmlns="http://www.w3.org/2000/svg" width="2256" height="1071" viewBox="0 0 2256 1071">' +
  '<rect x="20" y="20" width="300" height="80" rx="8" fill="#fbfaf6" stroke="#d6d1c4"/></svg>';

/** A plate as the engine draws one: a card's shape and its title as one run. */
function plate(page, overrides = {}) {
  const title = `Alpha ${page}`;
  return {
    page,
    views: [`view-${page}`],
    width: 2256,
    share: 1,
    reading: "none",
    title: `View ${page}`,
    question: `What does view ${page} show?`,
    svg: SHAPES,
    runs: [
      {
        text: title,
        x: 40,
        baseline: 60,
        size: name.size,
        weight: name.weight,
        color: "#29372f",
        width: typefaces.measure(title, name),
        component: "a",
      },
    ],
    legend: [{ label: "component", shape: "boundary" }],
    ...overrides,
  };
}

/**
 * The test model, with Alpha's own fields.
 * @param {Record<string, unknown>} alpha
 */
const modelWith = (alpha) =>
  validateModel(
    minimalModel({
      summary: "A small system.",
      components: [
        { id: "a", label: "Alpha", ...alpha },
        { id: "b", label: "Beta" },
      ],
      editors: [{ name: "Yang HENG" }],
      license: "MIT",
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
    }),
  );
const model = modelWith({ files: ["src/a.mjs"] });

/** Typeset the plates of the given plates, of the test model unless another is given. */
async function plates(plates, extra = {}, subject = model) {
  const reading = readingOf(subject, plates);
  const record = platesRecord({
    model: subject,
    plates,
    icons,
    facts: recordFacts({
      owned: new Map([["a", ["src/a.mjs"]]]),
      read: 1,
      date: "2026-11-06",
      release: "v1.0.0",
    }),
    reading,
    publisher: "0.10.0",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: 1793918078,
  });
  return typesetPlates({
    record,
    plates,
    specimen: reading.specimen,
    modelBytes: Buffer.from(JSON.stringify(subject)),
    composition: null,
    revision: subject.repository?.revision ?? null,
    date: "2026-11-06",
    time: 1793918078,
    widths: [2400],
    ...extra,
  });
}

test("ten plates' contents fit one page, and eleven or seventeen continue on a second; the index is the last page", async () => {
  const ten = await plates(Array.from({ length: 10 }, (_, index) => plate(index + 1)));
  // Title page, one contents page, the reading page, ten plates, the index.
  assert.equal(ten.pages, 14);
  // Each plate's page is handed back: the first after the title page, the contents and the reading page, the last
  // before the index.
  assert.deepEqual(
    [ten.platePages.length, ten.platePages[0], ten.platePages.at(-1)],
    [10, { number: 1, page: 4 }, { number: 10, page: 13 }],
  );
  // One plate more than a half takes: a second page of contents for it alone.
  const eleven = await plates(Array.from({ length: 11 }, (_, index) => plate(index + 1)));
  assert.equal(eleven.pages, 16);
  assert.deepEqual(
    [eleven.platePages[0], eleven.platePages.at(-1)],
    [
      { number: 1, page: 5 },
      { number: 11, page: 15 },
    ],
  );
  const seventeen = await plates(Array.from({ length: 17 }, (_, index) => plate(index + 1)));
  assert.equal(seventeen.pages, 22);
  assert.deepEqual(
    [seventeen.platePages[0], seventeen.platePages.at(-1)],
    [
      { number: 1, page: 5 },
      { number: 17, page: 21 },
    ],
  );
});

test("card titles link to their parts in the index, no page states a source path, and the plates name its editors and carries its model", async () => {
  const typeset = await plates([plate(1), plate(2)]);
  // The plates state no source path (the holder, 2026-12-05): no link reaches a file or folder at the pin. The
  // model's own `browse` template carries `{revision}` unfilled and is no such link.
  assert.equal(
    countIn(typeset.pdf, /https:\/\/github\.com\/o\/minimal\/(blob|tree)\/a{40}\//gu),
    0,
  );
  const { text } = readPdf(typeset.pdf);
  assert.match(text, /Yang HENG/u);
  assert.match(text, /pdfaid:part/u);
  // A plate's figure stands in a canvas that reaches below the page; every page keeps the page's size.
  assert.equal(countIn(typeset.pdf, /\/MediaBox ?\[/gu) >= 2, true);
  assert.equal(
    countIn(typeset.pdf, /\/MediaBox ?\[/gu),
    countIn(typeset.pdf, /\/MediaBox ?\[0 0 1600 900\]/gu),
  );
  assert.ok(text.includes(JSON.stringify(model)), "the model is attached byte for byte");
  assert.deepEqual(
    typeset.png.map(({ file }) => file),
    ["images/01-view-1-2400.png", "images/02-view-2-2400.png"],
  );
  const again = await plates([plate(1), plate(2)]);
  assert.ok(again.pdf.equals(typeset.pdf), "two plates of one commit differ");
});

test("without a checkout the foot names the title and revision and no date, and without a repository the title alone", () => {
  const record = (input) =>
    platesRecord({
      plates: [],
      icons,
      facts: recordFacts(),
      publisher: "0.10.0",
      typst: "0.15.1",
      overview: false,
      page: "minimal.html",
      time: null,
      ...input,
      reading: readingOf(input.model, input.plates ?? []),
    });
  const pinned = record({ model });
  assert.equal(pinned.words.foot, "Minimal at aaaaaaa");
  const unpinned = record({ model: validateModel(minimalModel()) });
  assert.equal(unpinned.words.foot, "Minimal");
  assert.equal(unpinned.byline[0].note, null);
});

test("a narrowed plate sets its view's summary beside its figure, and a summary taller than the body is refused", async () => {
  const summary = "Alpha calls Beta, and Beta answers it.";
  const narrowed = (text) => plate(1, { share: 0.65, width: 1466, reading: "set", summary: text });
  const record = platesRecord({
    model,
    plates: [narrowed(summary)],
    icons,
    facts: recordFacts({ owned: new Map([["a", ["src/a.mjs"]]]), read: 1 }),
    reading: readingOf(model, [narrowed(summary)]),
    publisher: "0.10.0",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: null,
  });
  const [set] = record.plates;
  assert.deepEqual([set.figureWidth, set.summary], [1466, summary]);
  assert.ok(!("places" in set), "the reading lists where a part lives");
  assert.equal((await plates([narrowed(summary)])).pages, 5);
  await assert.rejects(
    plates([narrowed("A sentence of the summary, at its length. ".repeat(48).trim())]),
    (error) =>
      error.code === "plates_reading_too_long" &&
      error.problems.some(({ message }) => /View 1/u.test(message)),
  );
});

test("a reading is its view's summary alone: a part's files never stand beside the figure", async () => {
  const narrowed = plate(1, {
    share: 0.65,
    width: 1466,
    reading: "set",
    summary: "Alpha calls Beta, and Beta answers it.",
  });
  const many = modelWith({
    files: Array.from({ length: 400 }, (_, index) => `src/part-${index}/alpha.mjs`),
  });
  const [alone] = (await plates([narrowed], {}, many)).png;
  const [bare] = (await plates([narrowed], {}, modelWith({}))).png;
  assert.ok(alone.bytes.equals(bare.bytes), "the plate set a part's files beside its summary");
});

test("a summary above its figure is set in its lines at the claim column, and the figure below it", async () => {
  const lines = ["Alpha calls Beta, and Beta answers it with", "the result it has stored."];
  const above = plate(1, {
    reading: "above",
    summary: lines.join(" "),
    standfirst: { lines },
    height: 1071 - (2 * 24 + 16) * 1.5,
  });
  const record = platesRecord({
    model,
    plates: [above],
    icons,
    facts: recordFacts({ owned: new Map([["a", ["src/a.mjs"]]]), read: 1 }),
    reading: readingOf(model, [above]),
    publisher: "0.11.0",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: null,
  });
  const [set] = record.plates;
  assert.deepEqual(
    [set.standfirst, set.summary, set.figureHeight],
    [lines, lines.join(" "), 1071 - 96],
  );
  const typeset = await plates([above]);
  assert.equal(typeset.pages, 5);
  // The frame the data gives this plate is where the class set its figure, below the summary: inside the card's
  // rectangle the plate's image holds the card's fill, and a little under the rectangle the paper.
  const frame = plateFrame(above, HOUSE);
  assert.deepEqual([frame.y, frame.height], [826 - 650, 650]);
  const image = readPng(typeset.png[0].bytes);
  const pixel = (x, y) => {
    const scale = image.width / HOUSE.page.width;
    const row = Math.round((frame.y + y / frame.pixelsPerPoint) * scale);
    const column = Math.round((frame.x + x / frame.pixelsPerPoint) * scale);
    const at = (row * image.width + column) * image.channels;
    return [...image.pixels.subarray(at, at + 3)];
  };
  const near = (a, b) => a.every((value, index) => Math.abs(value - b[index]) <= 2);
  assert.equal(
    near(pixel(250, 85), [0xfb, 0xfa, 0xf6]),
    true,
    `the card's fill, not ${pixel(250, 85)}`,
  );
  assert.equal(near(pixel(250, 112), [0xf5, 0xf3, 0xed]), true, `paper, not ${pixel(250, 112)}`);
  // The same plate without its summary differs: the summary is set, and the figure moves down.
  const [bare] = (await plates([plate(1)])).png;
  assert.ok(!typeset.png[0].bytes.equals(bare.bytes));
  // A line Typst sets wider than the engine measured is refused, as for figure text.
  await assert.rejects(
    plates([{ ...above, standfirst: { lines: ["W".repeat(80)] } }]),
    (error) => error.code === "plates_text_wider",
  );
});

test("a run set wider than the engine measured it, and a title wider than its line, are refused", async () => {
  await assert.rejects(
    plates([plate(1, { runs: [{ ...plate(1).runs[0], width: 10 }] })]),
    (error) => error.code === "plates_text_wider",
  );
  await assert.rejects(
    plates([plate(1, { title: "A title far too long ".repeat(8).trim() })]),
    (error) => error.code === "plates_title_too_long",
  );
});

/** A 2400 px page image's pixels per point, and the plates' body in points. */
const PX = 2400 / 1600;
const BODY = { top: 112, bottom: 826, right: 1600 - 48 };

/** How far apart the right ends of every line but the last lie, and how short the last falls. */
function edges(lines) {
  const rights = lines.slice(0, -1).map(({ right }) => right);
  return {
    spread: Math.max(...rights) - Math.min(...rights),
    short: Math.max(...rights) - lines.at(-1).right,
  };
}

test("a summary beside its figure is justified at any column width, its last line short", async () => {
  const summary =
    "Alpha calls Beta, and Beta answers it with the result it has stored. The reviewer reads the answer beside the figure and accepts the delivery by name. The root records the version the reviewer gives.";
  // At 80 percent of the body the reading column holds about 15 em, where the summary used to be set flush left.
  const narrowed = plate(1, { share: 0.8, width: 1805, reading: "set", summary });
  const [page] = (await plates([narrowed], {}, modelWith({}))).png;
  // The reading column's left edge carries the page's rule, which inks every row it spans; the scan starts past it so
  // that the rule does not join the column's lines into one.
  const lines = inkLines(readPng(page.bytes), {
    left: Math.round((48 + 1805 / PX + 40) * PX) + 8,
    right: 2400,
    top: BODY.top * PX,
    bottom: BODY.bottom * PX,
  });
  assert.ok(lines.length >= 4, `the summary set ${lines.length} lines`);
  const { spread, short } = edges(lines);
  assert.ok(spread <= 6, `the lines end ${spread} px apart`);
  assert.ok(short > 30, "the last line is set short, not stretched");
});

test("a summary above its figure is justified within the house measure in no more lines than were reserved", async () => {
  const lines = [
    "Alpha calls Beta, and Beta answers it with the result it has stored,",
    "which the reviewer reads above the full-width figure before accepting",
    "the delivery by name and publishing it under its version to the root",
    "that the reviewer names.",
  ];
  const above = plate(1, {
    reading: "above",
    summary: lines.join(" "),
    standfirst: { lines },
    height: 1071 - (lines.length * 24 + 16) * PX,
  });
  const [page] = (await plates([above])).png;
  const set = inkLines(readPng(page.bytes), {
    left: 0,
    right: 2400,
    top: BODY.top * PX,
    bottom: (BODY.top + 24 + lines.length * 24 - 12) * PX,
  });
  assert.ok(
    set.length >= 3 && set.length <= lines.length,
    `the summary set ${set.length} lines: ${JSON.stringify(set)}`,
  );
  const { spread, short } = edges(set);
  assert.ok(spread <= 6, `the lines end ${spread} px apart`);
  assert.ok(short > 30, "the last line is set short, not stretched");
  // A summary that would need more lines than were reserved keeps the publisher's own lines, flush left.
  const kept = ["Alpha calls Beta."];
  const [fallback] = (
    await plates([{ ...above, standfirst: { lines: kept }, height: 1071 - (24 + 16) * PX }])
  ).png;
  const [plain] = (
    await plates([
      { ...above, summary: kept[0], standfirst: { lines: kept }, height: 1071 - (24 + 16) * PX },
    ])
  ).png;
  assert.ok(fallback.bytes.equals(plain.bytes));
});

test("a run that holds pairs Typst kerns apart is set within the width the engine measured", async () => {
  // An opening bracket before a j, and a period before one, are kerned apart; a run of them was refused as wider.
  const text = "format: (json), package.json";
  const run = {
    ...plate(1).runs[0],
    text,
    size: detail.size,
    weight: detail.weight,
    width: typefaces.measure(text, detail),
  };
  const typeset = await plates([plate(1, { runs: [run] })]);
  assert.ok(typeset.png.length >= 1);
});

test("a run that names a measure is spread to it, one already as wide is set as it is, and one wider is refused", async () => {
  const chinese = validateModel(minimalModel({ locale: "zh-CN", editors: [{ name: "衡阳" }] }));
  const line = "编排：每个视图排成图册正文区的一幅图版";
  const natural = typefaces.measure(line, detail);
  const run = (baseline, extra) => ({
    text: line,
    x: 40,
    baseline,
    size: detail.size,
    weight: detail.weight,
    color: "#29372f",
    width: natural,
    ...extra,
  });
  // Three lines of one text: flush left, spread to a measure a twelfth wider, and with a measure it already fills,
  // to within the half point the class allows any run.
  const measure = Math.round(natural * 1.08);
  const runs = [run(200), run(240, { measure }), run(280, { measure: natural - 0.5 })];
  const blank =
    '<svg xmlns="http://www.w3.org/2000/svg" width="2256" height="1071" viewBox="0 0 2256 1071"></svg>';
  const [page] = (await plates([plate(1, { svg: blank, runs })], {}, chinese)).png;
  // A plate pixel is a page pixel at 2400 px; the figure stands at the body's left and top.
  const left = 48 * PX + 40;
  const lines = inkLines(readPng(page.bytes), {
    left: left - 4,
    right: left + measure + 60,
    top: BODY.top * PX + 200 - 2 * detail.size,
    bottom: BODY.top * PX + 280 + detail.size,
  });
  assert.equal(lines.length, 3, `the three runs set ${lines.length} lines`);
  const [flush, spread, full] = lines.map(({ right }) => right - left);
  assert.ok(Math.abs(flush - natural) <= 3, `flush left ends at ${flush} of ${natural}`);
  assert.ok(Math.abs(spread - measure) <= 3, `spread ends at ${spread} of ${measure}`);
  assert.ok(Math.abs(full - natural) <= 3, `a full line ends at ${full} of ${natural}`);
  // A line Typst sets wider than its measure by more than that is refused, as a run wider than its width is.
  await assert.rejects(
    plates([plate(1, { svg: blank, runs: [run(200, { measure: natural - 8 })] })], {}, chinese),
    (error) => error.code === "plates_text_wider",
  );
});
