import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { facesOf, paletteStyle, titleWeightOf } from "../src/style.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { colorsOf, figureMetrics, figureStyles, linesOf, POSTER } from "../src/poster/tokens.mjs";
import { drawCard, drawPart } from "../src/poster/part.mjs";
import { platesRecord } from "../src/plates/record.mjs";
import { shortPaths } from "../src/plates/terminal.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { DEFAULT_LOCALE } from "../src/locale.mjs";
import { checkOverview } from "../src/overview/typeset.mjs";
import { loadIcons } from "../src/icons.mjs";
import { validateModel } from "../src/model/load.mjs";
import { typesetPlates } from "../src/plates/typeset.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { strokeShapes } from "../src/poster/lines/pen.mjs";
import { strokes } from "../src/poster/lines/strokes.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { readPng } from "./fixtures/png.mjs";

/** The style of a model built without a checkout: the style's own palette and faces, no measured facts. */
const styleOf = (style) => {
  const model = { components: [{ id: "a" }, { id: "b" }], groups: [], style };
  const facts = platesFacts(model, { state: "none", records: [], owned: new Map() }, null);
  return paletteStyle(model, facts);
};

/** WCAG 2 contrast between two `#rrggbb` colours. */
const contrast = (one, other) => {
  const luminance = (hex) =>
    [1, 3, 5]
      .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
      .reduce((sum, value, at) => sum + value * [0.2126, 0.7152, 0.0722][at], 0);
  const [a, b] = [luminance(one), luminance(other)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

test("the terminal style draws on a dark ground in IBM Plex Mono, with its roles at their contrast", () => {
  const { style, record } = styleOf("terminal");
  const { palette, dye } = style.tokens;
  assert.equal(palette.paper, "#12171d");
  assert.equal(palette.ink, "#e8e3d8");
  assert.equal(palette.ochre, "#f2b233");
  assert.equal(palette.green, "#8d97a3");
  assert.equal(dye.older, "#6c7784");
  assert.equal(record.style, "terminal");
  assert.equal(record.palette, "custom");
  assert.deepEqual(
    ["sans", "serif", "display", "mono", "han"].map((face) => facesOf({ style: "terminal" })[face]),
    ["IBM Plex Mono", "IBM Plex Mono", "IBM Plex Mono", "IBM Plex Mono", HOUSE.faces.han],
  );
  assert.equal(titleWeightOf({ style: "terminal" }), 700);
  // The ink reads at 7 to 1 or more, and the accent, the teal and the oldest dye at 4.5 to 1 or more.
  assert.ok(contrast(palette.ink, palette.paper) >= 7);
  for (const colour of [palette.ochre, "#43b5a8", dye.oldest])
    assert.ok(contrast(colour, palette.paper) >= 4.5, colour);
  // Its figures stand on the house's grid, as swiss and notebook do.
  const { grid, composition } = HOUSE.styles.terminal.figure;
  assert.equal(composition, undefined);
  assert.deepEqual([grid.columns, grid.card, grid.steps], [4, 20, [2, 1, 0]]);
  const { card } = figureMetrics(figureStyles(POSTER.steps[2], HOUSE.styles.terminal.figure));
  assert.equal(card.pad, 16);
});

test("the terminal figure outlines its parts by category, the database twice", () => {
  const { style } = styleOf("terminal");
  const { palette, dye } = style.tokens;
  const C = colorsOf(style.tokens);
  assert.equal(C.line, dye.older);
  assert.equal(C.hub, palette.ochre);
  assert.equal(C.muted, dye.oldest);
  const outlined = { fill: palette.paper, ink: palette.ink, weight: 1.8 };
  assert.deepEqual(C.fills.security, {
    ...outlined,
    kind: palette.ochre,
    stroke: palette.ochre,
    double: false,
  });
  assert.deepEqual(C.fills.external, {
    ...outlined,
    kind: palette.ink,
    stroke: palette.ink,
    double: false,
  });
  assert.deepEqual(C.fills.database, {
    ...outlined,
    kind: palette.ink,
    stroke: palette.ink,
    double: true,
  });
  assert.deepEqual(C.fills.backend, {
    ...outlined,
    kind: "#43b5a8",
    stroke: "#43b5a8",
    double: false,
  });
  const model = {
    locale: "en",
    kinds: [
      { id: "admission", category: "security" },
      { id: "store", category: "database" },
      { id: "service", category: "backend" },
    ],
  };
  const card = (kind) => {
    const draw = { shapes: [], rects: [] };
    drawCard(
      {
        x: 0,
        y: 0,
        width: 100,
        height: 60,
        model,
        component: { id: "x", kind },
        card: { pad: 4, radius: 0, bar: 2 },
        colors: C,
        lines: linesOf(),
      },
      4,
      draw,
    );
    return draw.shapes;
  };
  const [admission] = card("admission");
  assert.match(admission, /^<rect /u);
  assert.match(admission, /fill="#12171d"/u);
  assert.match(admission, /stroke="#f2b233"/u);
  assert.match(admission, /stroke-width="1.8"/u);
  const store = card("store");
  assert.equal(store.length, 2);
  assert.match(store[1], /x="6" y="6" width="88" height="48"/u);
  assert.match(store[1], /stroke="#e8e3d8" stroke-width="1.2"/u);
  assert.match(card("service")[0], /stroke="#43b5a8"/u);
});

test("a terminal card sets its kind's label in its category's colour and its name in the ink", () => {
  const { style } = styleOf("terminal");
  const C = colorsOf(style.tokens);
  const styles = figureStyles(POSTER.steps[2], HOUSE.styles.terminal.figure);
  const { card } = figureMetrics(styles);
  const model = {
    locale: "en",
    kinds: [{ id: "service", label: "Service", category: "backend" }],
    components: [],
  };
  const runs = [];
  const draw = {
    text: (_layer, value, _x, top, style, color) => {
      runs.push({ value, color });
      return top + style.line;
    },
    shapes: [],
    rects: [],
    typefaces: { measure: () => 20, baseline: () => 8 },
  };
  drawPart(
    {
      x: 0,
      y: 0,
      width: 120,
      height: 60,
      model,
      component: { id: "a", kind: "service" },
      text: {
        name: ["SERVICE"],
        nameSize: 24,
        strip: null,
        caption: { kind: "SERVICE", count: null },
        captionLines: 1,
        details: [],
        spread: [],
      },
      styles,
      card,
      icons: {},
      colors: C,
      lines: linesOf(),
    },
    draw,
  );
  assert.deepEqual(
    runs.map(({ value, color }) => [value, color]),
    [
      ["SERVICE", "#e8e3d8"],
      ["SERVICE", "#43b5a8"],
    ],
  );
});

test("the paths list shortens a long first path to its last two segments and counts the rest", () => {
  assert.equal(shortPaths([], 33), "—");
  assert.equal(shortPaths(["src/alpha.mjs"], 33), "src/alpha.mjs");
  assert.equal(shortPaths(["src/a.mjs", "src/b.mjs"], 33), "src/a.mjs +1");
  assert.equal(
    shortPaths(["src/a/very/long/path/component/file.mjs", "other.mjs"], 33),
    "…/component/file.mjs +1",
  );
});

test("the terminal record holds the facts line, the paths list, the counts of the status bar and its hub", () => {
  const model = minimalModel({
    locale: "en",
    title: "Work",
    license: "MIT",
    repository: { name: "work", revision: "abcdef1234567" },
    editors: [{ name: "Yang HENG" }],
    groups: [],
    kinds: [{ id: "service", label: "Service", category: "backend" }],
    components: [
      { id: "a", label: "Alpha", kind: "service", details: [] },
      { id: "b", label: "Beta", kind: "service", details: [] },
      { id: "c", label: "Gamma", kind: "service", details: [] },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
  });
  const plate = {
    page: 1,
    views: ["view-1"],
    width: 100,
    height: 100,
    extent: { x: 0, y: 0, width: 100, height: 100 },
    title: "View 1",
    question: "What does view 1 show?",
    summary: "First fact; second fact.",
    legend: [{ shape: "hub", color: "#f2b233", weight: 3.2, label: "to Beta" }],
    samples: [{ svg: "<svg/>", width: 72, height: 48, kinds: [{ label: "Service", count: 3 }] }],
    runs: [{ component: "a" }, { component: "b" }, { component: "c" }],
    report: { paths: [] },
  };
  const facts = recordFacts({
    release: "v1",
    date: "2026-12-24",
    owned: new Map([
      ["a", ["src/alpha.mjs"]],
      ["b", ["src/a/very/long/path/component/file.mjs", "other.mjs"]],
      ["c", []],
    ]),
  });
  const { plates } = platesRecord({
    model,
    plates: [plate, { ...plate, page: 2 }],
    icons: new Set(),
    facts,
    reading: { specimen: { id: "specimen", regions: {} }, relation: null, kinds: [] },
    publisher: "0.30.0",
    typst: "0",
    overview: false,
    page: "index.html",
    time: null,
  });
  const { terminal } = plates[0];
  assert.equal(terminal.meta, "Work / v1 / abcdef1 / 2026-12-24");
  assert.equal(terminal.tag, "work");
  assert.equal(terminal.plate, "Plate 01/2");
  assert.equal(terminal.sources, "Sources at abcdef1");
  assert.deepEqual(terminal.paths, [
    { number: "01", name: "Alpha", paths: "src/alpha.mjs" },
    { number: "02", name: "Beta", paths: "…/component/file.mjs +1" },
    { number: "03", name: "Gamma", paths: "—" },
  ]);
  assert.deepEqual(terminal.counts, {
    parts: 3,
    relations: 0,
    paths: 3,
    labels: { parts: "parts", relations: "relations", paths: "paths" },
  });
  assert.equal(terminal.hub, "to Beta");
  assert.equal(terminal.foot.license, "MIT");
  assert.equal(terminal.foot.publisher, "Architecture Publisher 0.30.0");
});

test("the terminal overview stacks its claim and lead under the name, clear of the notes", async () => {
  const statement = {
    claim: "From a work question to the one topic that owns its rule",
    lead: "Members and Agents read these guidelines without installing anything; maintainers change them through one official OpenSpec Change, which installed ETHOS admits, proves and publishes.",
    course: { steps: [{ id: "ask", label: "Ask", note: "a request arrives" }] },
  };
  const written = "Built from 48 files, each cited by its SHA-256.";
  const { tokens } = styleOf("terminal").style;
  const { boxes } = await checkOverview({
    modelBytes: Buffer.from(JSON.stringify(minimalModel({ overview: statement }))),
    locale: DEFAULT_LOCALE,
    writtenFrom: written,
    revision: "b9da15d".padEnd(40, "0"),
    date: "2026-11-01",
    tokens,
  });
  const box = (text) => boxes.find((b) => b.text.startsWith(text));
  // In the monospaced face the claim does not fit beside the name: it stands at the left margin on the row the style
  // states, the lead under it, and the notes keep the right of the name's line.
  assert.deepEqual(
    [box("From a work").x, box("From a work").b, box("From a work").size],
    [48, 92, 34],
  );
  assert.deepEqual(
    [box("Members and Agents").x, box("Members and Agents").b, box("Members and Agents").size],
    [48, 118, 12.5],
  );
  assert.ok(box("From a work").x + box("From a work").w <= HOUSE.page.width - HOUSE.page.margin);
  assert.deepEqual([box("As built at").b, box("As built at").x + box("As built at").w], [34, 1552]);
  assert.deepEqual([box(written).b, box(written).x + box(written).w], [50, 1552]);
  assert.equal(box("Minimal").b, 52);
  // The house's own masthead keeps its claim on the title's baseline, beside the name.
  const house = await checkOverview({
    modelBytes: Buffer.from(JSON.stringify(minimalModel({ overview: statement }))),
    locale: DEFAULT_LOCALE,
    writtenFrom: written,
    revision: "b9da15d".padEnd(40, "0"),
    date: "2026-11-01",
  });
  const own = house.boxes.find((b) => b.text.startsWith("From a work"));
  assert.deepEqual([own.b, own.x > 48], [52, true]);
});

const TERMINAL_TOKENS = styleOf("terminal").style.tokens;
const TERMINAL_FACTS = recordFacts({
  owned: new Map([
    ["a", ["src/a.mjs"]],
    ["b", ["src/b.mjs"]],
  ]),
  read: 2,
  date: "2026-11-28",
  release: "v0.13.0",
});
/** A work whose style file names the terminal style, with the fields a test changes. */
const terminalModel = (extra = {}) =>
  validateModel(
    minimalModel({
      locale: "en",
      components: ["a", "b"].map((id) => ({
        id,
        label: id.toUpperCase(),
        files: [`src/${id}.mjs`],
      })),
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
      editors: [{ name: "Yang HENG" }],
      license: "MIT",
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
      style: "style.json",
      ...extra,
    }),
    { styleFile: { path: "style.json", sha256: null, parsed: { house: "terminal" } } },
  );

test("the terminal wires end square and turn at mitred corners; the house's pen keeps round", () => {
  const line = {
    d: "M0,0 L10,0 L10,10",
    points: [
      [0, 0],
      [10, 0],
      [10, 10],
    ],
  };
  const drawn = { color: "#6c7784", weight: 1.4, dash: "", seed: 1 };
  const [terminal] = strokeShapes(line, drawn, colorsOf(TERMINAL_TOKENS));
  assert.ok(
    terminal.includes('stroke-linejoin="miter"') && terminal.includes('stroke-linecap="square"'),
  );
  // A wire's turn at no radius names the corner itself, with no control point.
  assert.ok(
    !strokes(
      [
        [0, 0],
        [20, 0],
        [20, 20],
      ],
      0,
      [],
      0,
    )[0].d.includes("Q"),
  );
  assert.ok(
    strokes(
      [
        [0, 0],
        [20, 0],
        [20, 20],
      ],
      7,
      [],
      0,
    )[0].d.includes("Q"),
  );
  const [house] = strokeShapes(line, drawn, colorsOf(styleOf("register").style.tokens));
  assert.ok(house.includes('stroke-linejoin="round"') && house.includes('stroke-linecap="round"'));
});

test("the terminal plate page sets its dark console and its status bar on the ink field", async () => {
  const model = terminalModel();
  const [typefaces, icons] = await Promise.all([
    loadTypefaces(facesOf(model), titleWeightOf(model)),
    loadIcons(),
  ]);
  const plates = [plateOf(1, ["a", "b"])];
  const reading = readingFigures(
    { model, typefaces, icons, style: { tokens: TERMINAL_TOKENS } },
    plates,
  );
  const record = platesRecord({
    model,
    plates,
    icons,
    facts: TERMINAL_FACTS,
    reading,
    publisher: "0.10.0",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: 1793918078,
  });
  const typeset = await typesetPlates({
    record,
    plates,
    specimen: reading.specimen,
    modelBytes: Buffer.from(JSON.stringify(model)),
    composition: null,
    revision: model.repository.revision,
    date: "2026-11-28",
    time: 1793918078,
    widths: [1600],
    tokens: TERMINAL_TOKENS,
  });
  assert.equal(typeset.pages, 5);
  assert.deepEqual(typeset.platePages, [{ number: 1, page: 4 }]);
  const image = readPng(typeset.png[0].bytes);
  const pixel = (x, y) => {
    const at = (Math.round(y) * image.width + Math.round(x)) * image.channels;
    return [...image.pixels.subarray(at, at + 3)];
  };
  const near = (a, b) => a.every((value, index) => Math.abs(value - b[index]) <= 2);
  // The page is the style's dark ground, and the inverted bar at its foot is the ink field.
  assert.equal(near(pixel(800, 132), [0x12, 0x17, 0x1d]), true, `ground, not ${pixel(800, 132)}`);
  assert.equal(
    near(pixel(1200, 820), [0xe8, 0xe3, 0xd8]),
    true,
    `status bar, not ${pixel(1200, 820)}`,
  );
  // The hub's square reads on the ink field at 4.5 to 1 or more.
  const { status } = HOUSE.styles.terminal.page.terminal;
  assert.equal(status.square, "#8a5a00");
  assert.ok(contrast(status.square, HOUSE.styles.terminal.palette.ink) >= 4.5);
});

test("a terminal plate whose facts line, question, summary or status bar does not fit is refused", async (t) => {
  const refused = (error) => /overview_terminal_refused/u.test(error.stderr);
  const plates = [plateOf(1, ["a", "b"])];
  // A facts line so long that it runs into the plate's place at the right of the head.
  await assert.rejects(
    evalPlates(
      t,
      {
        model: terminalModel(),
        plates,
        facts: recordFacts({ release: "release-".repeat(20), date: "2026-11-28" }),
        tokens: TERMINAL_TOKENS,
      },
      "1",
    ),
    refused,
  );
  // A question that runs into the summary, and a summary that runs into the figure.
  const long = "A sentence that runs long across the head and into the block below it. ";
  await assert.rejects(
    evalPlates(
      t,
      {
        model: terminalModel(),
        plates: [
          {
            ...plates[0],
            question: "Which parts does the view show, and what does each one do? "
              .repeat(6)
              .trim(),
          },
        ],
        facts: TERMINAL_FACTS,
        tokens: TERMINAL_TOKENS,
      },
      "1",
    ),
    refused,
  );
  await assert.rejects(
    evalPlates(
      t,
      {
        model: terminalModel(),
        plates: [{ ...plates[0], summary: long.repeat(14).trim() }],
        facts: TERMINAL_FACTS,
        tokens: TERMINAL_TOKENS,
      },
      "1",
    ),
    refused,
  );
  // A hub label so long that the status bar passes its field.
  const hub = {
    shape: "hub",
    color: "#f2b233",
    weight: 3.2,
    label: "hub-" + "y".repeat(220),
  };
  await assert.rejects(
    evalPlates(
      t,
      {
        model: terminalModel(),
        plates: [{ ...plates[0], legend: [...plates[0].legend, hub] }],
        facts: TERMINAL_FACTS,
        tokens: TERMINAL_TOKENS,
      },
      "1",
    ),
    refused,
  );
});
