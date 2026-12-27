import assert from "node:assert/strict";
import test from "node:test";
import { platesFacts } from "../src/facts/plates.mjs";
import { platesRecord } from "../src/plates/record.mjs";
import { typesetPlates } from "../src/plates/typeset.mjs";
import { loadIcons } from "../src/icons.mjs";
import { validateModel } from "../src/model/load.mjs";
import { HOUSE, HOUSE_BODY, HOUSE_FRAME } from "../src/house.mjs";
import { paletteStyle } from "../src/style.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { STANDS } from "./fixtures/plates-typeset.mjs";
import { readPng } from "./fixtures/png.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { HOUSE_TOKENS, typefaces } from "./fixtures/strips.mjs";

// A plate's key is one line: its text stands on one baseline on every plate, and each mark, whatever its height, is
// centred on the middle of the text beside it. The pictures are read back row by row.

const icons = await loadIcons();
const PX = 2400 / HOUSE.page.width;
/** The body's bottom on the house's page, in points. */
const BODY_BOTTOM = HOUSE_BODY.y + HOUSE_BODY.height;
const BLANK =
  '<svg xmlns="http://www.w3.org/2000/svg" width="2256" height="1071" viewBox="0 0 2256 1071"></svg>';

/** A strip plate's marks, as its engine lists them, and a card plate's: two kinds by their icons. */
const STRIPS = [
  { shape: "band", band: 0, color: "#b7d8db", label: "HHHH" },
  { shape: "length", bytes: 20000, length: 128.6, thickness: 12, color: "#b7d8db", label: "HHHH" },
  { shape: "count", count: 3, size: 14, color: "#617465", label: "HHHH" },
  { shape: "hub", color: "#334965", weight: 3.2, arrow: 11.6, label: "HHHH" },
  { shape: "boundary", label: "HHHH" },
  { shape: "planned", label: "HHHH" },
  { shape: "implied", color: "#617465", weight: 1.6, dash: "9 6", arrow: 5.8, label: "HHHH" },
];
const CARDS = [
  { icon: "terminal", color: "#324f3e", label: "HHHH" },
  { shape: "boundary", label: "HHHH" },
];
/**
 * A matrix plate's marks, as its key lists them: a cell holding a count, a cell into the hub, the boundary's bracket,
 * and a planned and a retired relation's cells. Their grounds are tinted with the ink, so that a cell reads as ink.
 */
const CELL = {
  shape: "cell",
  side: 28,
  tint: HOUSE.palette.ink,
  clear: 0.84,
  rule: HOUSE.palette.ink,
};
const MATRIX = [
  { ...CELL, color: HOUSE.palette.ink, count: 3, size: 14, label: "HHHH" },
  { ...CELL, label: "HHHH" },
  { shape: "bracket", label: "HHHH" },
  { ...CELL, color: HOUSE.palette.ink, status: "planned", label: "HHHH" },
  { ...CELL, color: HOUSE.palette.ink, status: "retired", label: "HHHH" },
];

/** A model's page style as a build without a checkout resolves it: its palette's tokens and the style's page. */
const tokensOf = (model) =>
  paletteStyle(
    model,
    platesFacts(
      model,
      { state: "none", records: [], owned: new Map(model.components.map(({ id }) => [id, []])) },
      null,
    ),
  ).style.tokens;

/**
 * A plates of one plate whose key holds the given marks, in a language, typeset at 2400 px: its record and what the
 * typesetting hands back. A model given a repository is pinned, and the plates dated by the date given; `alone`
 * asks for the plate's figure set alone too.
 */
async function platesOf(
  legend,
  locale = "en",
  { repository, date = null, alone = false, style, unverified } = {},
) {
  const model = validateModel(
    minimalModel({
      locale,
      editors: [{ name: "Yang HENG" }],
      ...(repository ? { repository } : {}),
      ...(style ? { style: "style.json" } : {}),
    }),
    style ? { styleFile: { path: "style.json", sha256: null, parsed: { house: style } } } : {},
  );
  const plates = [
    {
      page: 1,
      views: ["view-1"],
      width: 2256,
      height: 1071,
      // The blank figure draws on its whole canvas.
      extent: { x: 0, y: 0, width: 2256, height: 1071 },
      ...STANDS,
      reading: "none",
      title: "View 1",
      question: "What does view 1 show?",
      svg: BLANK,
      runs: [],
      legend,
    },
  ];
  const tokens = style ? tokensOf(model) : HOUSE_TOKENS;
  // The specimen is measured in the faces the style sets its text in, as a build measures it.
  const faces = tokens.style?.faces;
  const measured = faces
    ? await loadTypefaces(faces, tokens.style.page?.titleWeight ?? 400)
    : typefaces;
  const reading = readingFigures({ model, typefaces: measured, icons, style: { tokens } }, plates);
  const record = platesRecord({
    model,
    plates,
    icons,
    facts: recordFacts({ date }),
    reading,
    publisher: "0.13.1",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: null,
    ...(unverified ? { unverified } : {}),
  });
  const typeset = await typesetPlates({
    record,
    plates,
    specimen: reading.specimen,
    modelBytes: Buffer.from(JSON.stringify(model)),
    composition: null,
    revision: model.repository?.revision ?? null,
    date: date ?? "2026-11-06",
    time: 1793918078,
    widths: [2400],
    alone,
    ...(style ? { tokens } : {}),
  });
  return { record, typeset };
}

/** The first page picture of a one-plate plates whose key holds the given marks, in a language. */
const pageOf = async (legend, locale = "en") =>
  readPng((await platesOf(legend, locale)).typeset.png[0].bytes);

/**
 * The runs of inked columns of a picture between two rows, each with the rows its ink covers. A mark and its label
 * stand 5 points apart and two entries 20; the letters of a label and the dashes of a mark stand 3 points apart at
 * most, so columns within 4 points of each other are one run.
 * @param {{ width: number }} image
 * @param {[number, number]} rows the first row read and the row after the last
 * @param {(x: number, y: number) => boolean} inked whether a pixel holds ink
 */
function runsOf({ width }, [top, bottom], inked) {
  const runs = [];
  for (let x = 0; x < width; x += 1) {
    let rows = null;
    for (let y = top; y < bottom; y += 1) if (inked(x, y)) rows = rows ? [rows[0], y] : [y, y];
    if (!rows) continue;
    const last = runs.at(-1);
    if (last && x - last.right <= 4 * PX)
      Object.assign(last, {
        right: x,
        top: Math.min(last.top, rows[0]),
        bottom: Math.max(last.bottom, rows[1]),
      });
    else runs.push({ left: x, right: x, top: rows[0], bottom: rows[1] });
  }
  return runs.map((run) => ({ ...run, centre: (run.top + run.bottom) / 2 }));
}

/** The key's line of a page picture: its runs of ink between the body's foot and the foot's rule. */
function keyOf(image) {
  const { width, channels, pixels } = image;
  const [top, bottom] = [Math.round(BODY_BOTTOM * PX) + 2, Math.round(HOUSE_FRAME.rule * PX) - 4];
  const paper = pixels[(top * width + 8) * channels];
  return runsOf(
    image,
    [top, bottom],
    (x, y) => Math.abs(pixels[(y * width + x) * channels] - paper) > 24,
  );
}

/**
 * The foot's words on a page picture: the columns their ink covers under the foot's rule, in the page's left half.
 * The folio stands at the right margin.
 */
function footOf(image) {
  const { width, height, channels, pixels } = image;
  const top = Math.round(HOUSE_FRAME.rule * PX) + 4;
  const paper = pixels[(top * width + 8) * channels];
  const words = runsOf(
    image,
    [top, height],
    (x, y) => Math.abs(pixels[(y * width + x) * channels] - paper) > 24,
  ).filter(({ left }) => left < width / 2);
  return { left: words[0].left, right: words.at(-1).right };
}

/**
 * The key of a figure set alone, on its picture: the runs of ink under the figure's box, which is as tall as what
 * the figure draws on with the pad above it and below. A picture on no ground has ink where it is opaque.
 */
function loneKeyOf(image, extent) {
  const { width, height, pixels } = image;
  const top = Math.round(
    (extent.height / HOUSE.plate.pixelsPerPoint + 2 * HOUSE.plate.alonePad) * PX,
  );
  return runsOf(image, [top, height], (x, y) => pixels[(y * width + x) * 4 + 3] > 96);
}

/**
 * The marks of a key set on a page, each a run of ink before its label, after checking that each is centred on the
 * capitals of its label, HHHH, whose ink runs from the baseline to the cap height, and every label on one baseline.
 * @param {any[]} legend
 */
async function centredMarks(legend) {
  const runs = keyOf(await pageOf(legend));
  assert.equal(runs.length, 2 * legend.length, `the key set ${runs.length} runs of ink`);
  const labels = runs.filter((_, index) => index % 2 === 1);
  const marks = runs.filter((_, index) => index % 2 === 0);
  const [{ centre: axis, bottom: baseline }] = labels;
  for (const label of labels) assert.equal(label.bottom, baseline);
  for (const [index, mark] of marks.entries())
    assert.ok(
      Math.abs(mark.centre - axis) <= 1,
      `the ${legend[index].shape} mark is centred on row ${mark.centre}, its label on ${axis}`,
    );
  return marks;
}

test("a matrix plate's marks, its cells and its bracket, are set and centred on the capitals beside them", async () => {
  const marks = await centredMarks(MATRIX);
  // A cell is as tall as the plate draws it: a plate's pixel is the picture's at 2400 px.
  for (const [index, mark] of marks.entries())
    if (MATRIX[index].shape === "cell")
      assert.ok(Math.abs(mark.bottom - mark.top + 1 - CELL.side) <= 2, `mark ${index + 1}`);
});

test("every mark of a key is centred on the capitals beside it, whatever its height", async () => {
  const marks = await centredMarks(STRIPS);
  // The hub's mark is a line that ends in an arrowhead as tall as the plate draws one: a plate's pixel is the
  // picture's at 2400 px.
  const hub = marks[3];
  const tall = hub.bottom - hub.top + 1;
  assert.ok(Math.abs(tall - STRIPS[3].arrow) <= 2, `the hub's mark is ${tall} px tall`);
});

test("a plate's page states its commit's date once, in its foot, and a figure set alone states it in its key", async () => {
  // The commit's entry in two forms that their width tells apart: eight capitals with the date, four without.
  const legend = [
    { shape: "reference", date: "2026-11-06", label: "HHHHHHHH", undated: "HHHH" },
    { shape: "band", band: 0, color: "#b7d8db", label: "HHHH" },
  ];
  const repository = {
    name: "minimal",
    url: "https://example.invalid/minimal.git",
    revision: "a".repeat(40),
  };
  const wide = ({ left, right }) => right - left + 1;
  const dated = await platesOf(legend, "en", { repository, date: "2026-11-06", alone: true });
  assert.equal(dated.record.words.foot, "Minimal at aaaaaaa · 2026-11-06");
  // On the page the entry stands in words alone, before the band's mark and label, and is as wide as the band's
  // four capitals: the form without the date.
  const page = readPng(dated.typeset.png[0].bytes);
  const [entry, , label, ...more] = keyOf(page);
  assert.equal(more.length, 0, "the key sets three runs of ink");
  assert.ok(Math.abs(wide(entry) - wide(label)) <= 1, `${wide(entry)} px beside ${wide(label)}`);
  // The foot of that page is longer by its date than the foot of the same plates undated, whose key is the same.
  const undated = await platesOf(legend, "en", { repository });
  assert.equal(undated.record.words.foot, "Minimal at aaaaaaa");
  const plain = readPng(undated.typeset.png[0].bytes);
  assert.ok(
    wide(footOf(page)) - wide(footOf(plain)) > 40 * PX,
    `${wide(footOf(page))} px beside ${wide(footOf(plain))}`,
  );
  assert.deepEqual(keyOf(plain).map(wide), keyOf(page).map(wide));
  // No foot stands under the figure set alone: its key sets the form with the date, eight capitals wide.
  const [figure] = dated.typeset.figures;
  assert.equal(figure.file, "figures/01-view-1.png");
  const [alone, , beside] = loneKeyOf(readPng(figure.bytes), { height: 1071 });
  const ratio = wide(alone) / wide(beside);
  assert.ok(ratio > 1.9 && ratio < 2.2, `${wide(alone)} px beside ${wide(beside)}`);
});

/** The red of a colour, the channel the pictures are read in. */
const red = (color) => Number.parseInt(color.slice(1, 3), 16);

/**
 * The darkness of each pixel from one point of a page picture over a number of steps, across or down: its distance
 * from the paper as a share of a colour's distance from the paper.
 */
function darknessFrom(image, [x, y], [dx, dy], steps, color) {
  const { width, channels, pixels } = image;
  const paper = pixels[(Math.round(BODY_BOTTOM * PX) + 2) * width * channels];
  return Array.from({ length: steps }, (_, step) => {
    const pixel = pixels[((y + step * dy) * width + x + step * dx) * channels];
    return Math.min(1, Math.max(0, (paper - pixel) / (paper - red(color))));
  });
}

test("the key sets a count as a figure at the plate's size, a hub line at the plate's weight and the boundary in the plate's dashes", async () => {
  const image = await pageOf(STRIPS);
  const marks = keyOf(image).filter((_, index) => index % 2 === 0);
  const [count, hub, boundary] = [marks[2], marks[3], marks[4]];
  // A figure of the plate's 14 px type stands as tall as its capitals, some 9 px, and half as wide; a line would not.
  const [tall, wide] = [count.bottom - count.top + 1, count.right - count.left + 1];
  assert.ok(tall >= 8 && tall <= 11, `the count's figure is ${tall} px tall`);
  assert.ok(wide >= 5 && wide <= 9, `the count's figure is ${wide} px wide`);
  // The hub's line, read across at a column before its arrowhead, is as heavy as the plate's line into a hub.
  const sum = (values) => values.reduce((total, value) => total + value, 0);
  const heavy = sum(
    darknessFrom(image, [hub.left + 6, hub.top], [0, 1], hub.bottom - hub.top + 1, STRIPS[3].color),
  );
  assert.ok(Math.abs(heavy - STRIPS[3].weight) <= 0.4, `the hub's line is ${heavy} px heavy`);
  // The line of a relation other relations already lead to, read the same way, has a relation's weight: its dashes,
  // not its weight, tell it apart, and the column read falls on a dash.
  const faint = marks[6];
  const light = sum(
    darknessFrom(
      image,
      [faint.left + 6, faint.top],
      [0, 1],
      faint.bottom - faint.top + 1,
      STRIPS[6].color,
    ),
  );
  assert.ok(Math.abs(light - STRIPS[6].weight) <= 0.4, `the dashed line is ${light} px heavy`);
  // The boundary's sample has the weight of the boundary's row in the table, read across its left edge between
  // its round corners where a dash covers it, and its dash-dot rhythm, read down its sides: a dot, as long as the
  // row's short dash, standing between two gaps of the row's gap. The sample is short and round-cornered, so its top and
  // bottom each hold a whole dash and its dots fall on its sides.
  const { stroke, dash } = HOUSE.lines.rows.boundary;
  const straight = Array.from(
    { length: boundary.bottom - boundary.top - 11 },
    (_, row) => boundary.top + 6 + row,
  );
  const edge = Math.max(
    ...straight.map((row) =>
      sum(darknessFrom(image, [boundary.left - 2, row], [1, 0], 8, HOUSE.figure.boundary)),
    ),
  );
  assert.ok(Math.abs(edge - stroke) <= 0.25, `the boundary's edge is ${edge} px heavy`);
  const edges = [boundary.left, boundary.left + 1, boundary.right - 1, boundary.right].map(
    (column) =>
      darknessFrom(
        image,
        [column, boundary.top],
        [0, 1],
        boundary.bottom - boundary.top + 1,
        HOUSE.figure.boundary,
      )
        .map((value) => (value >= 0.5 ? "#" : " "))
        .join("")
        .match(/#+| +/gu),
  );
  assert.ok(
    // A dot follows a gap between two inks, and the gap after it runs on at least as far, to the next dash round the
    // corner.
    edges.some((stretches) =>
      stretches.some(
        (stretch, index) =>
          index >= 2 &&
          stretch.startsWith("#") &&
          Math.abs(stretch.length - dash[2]) <= 1 &&
          Math.abs(stretches[index - 1].length - dash[3]) <= 1 &&
          (stretches[index + 1]?.length ?? 0) >= dash[3] - 1,
      ),
    ),
    `the boundary's sides read ${JSON.stringify(edges)}`,
  );
});

test("a key's text stands on the frame's key line, whether its marks are icons or strips", async () => {
  const strips = keyOf(await pageOf(STRIPS));
  const cards = keyOf(await pageOf(CARDS));
  const baseline = Math.round(HOUSE_FRAME.key * PX);
  // The ink of HHHH ends on the row above the baseline.
  assert.ok(
    Math.abs(strips[1].bottom - (baseline - 1)) <= 1,
    `strips: ${strips[1].bottom} of ${baseline}`,
  );
  assert.equal(cards[1].bottom, strips[1].bottom);
  // A card's icon, the tallest mark, is centred on the same row.
  assert.ok(Math.abs(cards[0].centre - strips[1].centre) <= 1);
});

/**
 * The lines of ink between the body's foot and the foot's rule: each run of inked rows, with the columns its ink
 * covers and how tall the ink is in its first 12 points, where an entry's mark stands.
 */
function linesOf(image) {
  const { width, channels, pixels } = image;
  const [top, bottom] = [Math.round(BODY_BOTTOM * PX) + 2, Math.round(HOUSE_FRAME.rule * PX) - 4];
  const paper = pixels[(top * width + 8) * channels];
  const inked = (x, y) => Math.abs(pixels[(y * width + x) * channels] - paper) > 24;
  const lines = [];
  for (let y = top; y < bottom; y += 1) {
    let columns = null;
    for (let x = 0; x < width; x += 1)
      if (inked(x, y)) columns = columns ? [columns[0], x] : [x, x];
    if (!columns) continue;
    const last = lines.at(-1);
    if (last && y - last.bottom <= 1)
      Object.assign(last, {
        bottom: y,
        left: Math.min(last.left, columns[0]),
        right: Math.max(last.right, columns[1]),
      });
    else lines.push({ top: y, bottom: y, left: columns[0], right: columns[1] });
  }
  return lines.map((line) => {
    let rows = 0;
    for (let y = line.top; y <= line.bottom; y += 1) {
      let any = false;
      for (let x = line.left; x < line.left + 12 * PX && !any; x += 1) any = inked(x, y);
      rows += any ? 1 : 0;
    }
    return { ...line, opening: rows };
  });
}

/**
 * A key of so many entries, each a dashed line and a label of six words: some 95 points with the space after it.
 * A line could break at any of the label's spaces, were an entry not kept whole.
 */
const entries = (count) =>
  Array.from({ length: count }, () => ({ shape: "planned", label: "H H H H H H" }));

test("a key longer than the body is wide breaks between entries onto a second line, the two about the key's line", async () => {
  // Twenty-six entries are some 2400 points long, and the body 1504 points wide.
  const lines = linesOf(await pageOf(entries(26)));
  assert.equal(lines.length, 2, `the key's ink stands on ${lines.length} lines`);
  // The lines stand 16 points apart, 8 above the key's line and 8 below it; the ink of H ends on the row above its
  // baseline.
  const baselines = [HOUSE_FRAME.key - 8, HOUSE_FRAME.key + 8].map((y) => Math.round(y * PX));
  for (const [index, line] of lines.entries())
    assert.ok(
      Math.abs(line.bottom - (baselines[index] - 1)) <= 1,
      `line ${index + 1} ends on row ${line.bottom} of ${baselines[index]}`,
    );
  const [left, right] = [HOUSE.page.margin, HOUSE.page.width - HOUSE.page.margin].map(
    (x) => x * PX,
  );
  for (const [index, line] of lines.entries()) {
    // Each line starts at the margin and ends within the body.
    assert.ok(Math.abs(line.left - left) <= 2, `a line starts at column ${line.left} of ${left}`);
    assert.ok(line.right <= right, `a line ends at column ${line.right} of ${right}`);
    // It starts with an entry's mark, a dashed line a point thick, and not with the rest of a label broken in two.
    assert.ok(line.opening <= 3, `line ${index + 1} opens with ink ${line.opening} rows tall`);
  }
  // The first line holds what the body takes: no further entry of 95 points would fit it.
  assert.ok(
    right - lines[0].right < 95 * PX,
    `the first line ends at ${lines[0].right} of ${right}`,
  );
});

test("a key that needs a third line is refused, since its text is never shrunk", async () => {
  await assert.rejects(pageOf(entries(60)), (error) => error.code === "plates_key_too_long");
});

test("a key whose one entry is wider than the body is refused, since an entry is never broken", async () => {
  // Four hundred capitals at the key's size are some 2500 points long, and the body 1504 points wide.
  const long = [{ shape: "planned", label: "H".repeat(400) }];
  await assert.rejects(pageOf(long), (error) => error.code === "plates_key_too_long");
});

test("a register plate's key gives way to the count at the right end of its line", async () => {
  // A single entry of two hundred capitals fits the body: the plain house sets it, and so does register when nothing
  // is unverified. With a count at the right end of the key line, the room shrinks and the same entry is refused.
  const long = [{ shape: "planned", label: "H".repeat(200) }];
  await pageOf(long);
  await platesOf(long, "en", { style: "register" });
  await assert.rejects(
    platesOf(long, "en", {
      style: "register",
      unverified: {
        plate: () => ({ parts: 1, relations: 0 }),
        edition: { parts: 1, relations: 0 },
      },
    }),
    (error) => error.code === "plates_key_too_long",
  );
});

test("a drawing sheet's key draws the lighter line where the plate's key holds one, and no key where the plate has no mark", async () => {
  const { sheet } = HOUSE.styles.drawing.page;
  const { caption, names, body } = sheet.block.rows;
  const module = (sheet.edges.bottom - sheet.edges.top) / (caption + names + body);
  // The specimen of the key's one mark: its row on the reading column's floor, between the cell's pad and its words.
  const [top, bottom] = [sheet.edges.top - sheet.key.row * module, sheet.edges.top].map((y) =>
    Math.round(y * PX),
  );
  const [left, right] = [sheet.block.pad, sheet.key.label].map((x) =>
    Math.round((sheet.edges.drawing + x) * PX),
  );
  const inked = async (legend) => {
    const { typeset } = await platesOf(legend, "en", { style: "drawing" });
    const { width, channels, pixels } = readPng(typeset.png[0].bytes);
    const paper = pixels[((top + 4) * width + left - 4) * channels];
    let count = 0;
    for (let y = top + 4; y < bottom - 4; y += 1)
      for (let x = left - 2; x < right - 2; x += 1)
        if (Math.abs(pixels[(y * width + x) * channels] - paper) > 24) count += 1;
    return count;
  };
  assert.ok((await inked([STRIPS[6]])) > 0, "the sheet's key draws the lighter line");
  assert.equal(await inked([]), 0);
});

test("a drawing sheet's key names every mark its plate's key holds, a row for each, after the part's number and the relation's", async () => {
  const { sheet } = HOUSE.styles.drawing.page;
  const { caption, names, body } = sheet.block.rows;
  const module = (sheet.edges.bottom - sheet.edges.top) / (caption + names + body);
  const [left, right] = [sheet.block.pad, sheet.key.label].map((x) =>
    Math.round((sheet.edges.drawing + x) * PX),
  );
  // The rows of specimens over the reading column's floor, counted by the ink each row holds between the cell's pad
  // and its words: a key of n rows stands n rows deep, the last on the floor.
  const rows = async (legend) => {
    const { typeset } = await platesOf(legend, "en", { style: "drawing" });
    const { width, channels, pixels } = readPng(typeset.png[0].bytes);
    const row = (at) => {
      const [top, bottom] = [at + 1, at].map((n) =>
        Math.round((sheet.edges.top - n * sheet.key.row * module) * PX),
      );
      const paper = pixels[((top + 4) * width + left - 4) * channels];
      let count = 0;
      for (let y = top + 4; y < bottom - 4; y += 1)
        for (let x = left - 2; x < right - 2; x += 1)
          if (Math.abs(pixels[(y * width + x) * channels] - paper) > 24) count += 1;
      return count;
    };
    return Array.from({ length: legend.length }, (_, at) => row(at));
  };
  // The count of a relation's cited files, two lines that join at a dot and two that cross at an arch, the boundary and
  // the ground of a part outside: five marks the figure draws, each with a specimen of its own.
  const marks = [
    STRIPS[2],
    { shape: "joint", color: "#617465", weight: 1.6, label: "HHHH" },
    { shape: "crossing", color: "#617465", weight: 1.6, label: "HHHH" },
    STRIPS[4],
    { shape: "outside", label: "HHHH" },
  ];
  const inked = await rows(marks);
  assert.ok(
    inked.every((count) => count > 0),
    `every row of the key holds a specimen: ${inked.join(", ")}`,
  );
});
