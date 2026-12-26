import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { facesOf, paletteStyle, titleWeightOf } from "../src/style.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { colorsOf } from "../src/poster/tokens.mjs";
import { platesRecord } from "../src/plates/record.mjs";
import { loadIcons } from "../src/icons.mjs";
import { validateModel } from "../src/model/load.mjs";
import { typesetPlates } from "../src/plates/typeset.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { strokeShapes } from "../src/poster/lines/pen.mjs";
import { strokes } from "../src/poster/lines/strokes.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { readPng } from "./fixtures/png.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { minimalModel } from "./fixtures/models.mjs";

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

/** The style of a model built without a checkout: the style's own palette and faces, no measured facts. */
const styleOf = (style) => {
  const model = { components: [{ id: "a" }, { id: "b" }], groups: [], style };
  const facts = platesFacts(model, { state: "none", records: [], owned: new Map() }, null);
  return paletteStyle(model, facts);
};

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
    near(pixel(1200, 850), [0xe8, 0xe3, 0xd8]),
    true,
    `status bar, not ${pixel(1200, 850)}`,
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
  // A question that reaches the figure, and a summary that leaves the side column no room.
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
        plates: [{ ...plates[0], summary: long.repeat(20).trim() }],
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

test("the terminal contents' front page fits its four notes beside the rows", async (t) => {
  const model = terminalModel({
    overview: {
      claim: "From a work question to the one topic that owns its rule",
      lead: "Members and Agents read these guidelines without installing anything.",
      course: {
        steps: [
          { id: "ask", label: "Ask", note: "a request arrives" },
          { id: "work", label: "Work", note: "the topic is chosen" },
        ],
      },
    },
    scope:
      "The guidelines as released at v8.0.0: the entries, the task map, the seven topics, the decision records, the maintenance documents, the OpenSpec workspace with its six capability specs, and the ETHOS, tool, check and CI configuration that keeps them.",
    limits: [
      "A relation records a link, a named path or a requirement by which one component routes a reader to another, places a duty with it, constrains it, or generates, installs or runs it; it cites the files that make that reference.",
      "Links between the seven topics, links back to an entry, the task map or the governance page, and pointers that another document already holds are listed in the notes rather than drawn.",
      "The archived Change history is outside the scope; documents and checks are described, not their observed use by the department.",
    ],
  });
  // The four rules stand over the four blocks: the overview's entry, the scope, the limits and the reading note.
  const rules = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["a", "b"])], facts: TERMINAL_FACTS, tokens: TERMINAL_TOKENS },
    "query(<archpub-front-rule>).len()",
  );
  assert.equal(rules, 4);
});
