import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { platesFacts } from "../src/facts/plates.mjs";
import { facesOf, paletteStyle, titleWeightOf } from "../src/style.mjs";
import { inkTokens, resolvePalette } from "../src/model/palette.mjs";
import { drawCard } from "../src/poster/part.mjs";
import { colorsOf, figureMetrics, figureStyles, linesOf, POSTER } from "../src/poster/tokens.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";

const HOUSE = JSON.parse(await fs.readFile(new URL("../src/house.json", import.meta.url), "utf8"));

const DAY = 86400;

/** A model with two parts, `a` owning files and `b` none, and its optional plates choice. */
const modelOf = (plates, palette) => ({
  components: [{ id: "a" }, { id: "b" }],
  groups: [],
  ...(plates ? { plates } : {}),
  ...(palette ? { palette } : {}),
});

const pinTime = 1_000 * DAY;
/** The pin's commit facts. Its date is the one its committer recorded, which the plates' foot prints: a day after the UTC date here. */
const PIN = Object.freeze({ date: "1972-09-28", time: pinTime, release: null });

/** The style of a model whose binding the layer measures: at the pin for a checkout, and without one. */
const styleOf = (model, binding) =>
  paletteStyle(model, platesFacts(model, binding, binding.state === "verified" ? PIN : null));

/** A verified binding of `a`'s files, each changed `days` before the pin, with its size. */
function bound(files) {
  return {
    state: "verified",
    records: files.map(({ path, bytes }) => ({ path, bytes })),
    times: new Map(files.map(({ path, days }) => [path, pinTime - days * DAY])),
    owned: new Map([
      ["a", files.map(({ path }) => path)],
      ["b", []],
    ]),
  };
}

test("a build without file facts has no strip to draw, which is no fallback and raises no warning", () => {
  const none = { state: "none", records: [], owned: new Map([["a", []]]) };
  const styled = styleOf(modelOf(null), none);
  // Nothing is chosen between two ways, so the style gives no warning of a fallback.
  assert.deepEqual(Object.keys(styled), ["style", "record"]);
  const { style, record } = styled;
  assert.deepEqual(Object.keys(style), ["tokens", "facts"]);
  assert.equal(style.facts.scale, null);
  // Without strips there are no age bands to record; the palette is the default, with its names and roles.
  const { name, colours, ...indigo } = HOUSE.palettes.indigo;
  assert.ok(colours);
  assert.deepEqual(record, {
    style: "register",
    palette: "indigo",
    names: name,
    roles: indigo,
    bands: null,
  });
  assert.equal(styleOf(modelOf(null, "persimmon"), none).record.palette, "persimmon");
  // A checkout read at the pin is not enough: a model that claims no files has nothing to draw a strip from.
  const unclaimed = styleOf(modelOf(null), bound([]));
  assert.deepEqual([unclaimed.style.facts.scale, unclaimed.record.bands], [null, null]);
});

test("a custom palette is recorded as custom, with its resolved roles and no names", () => {
  const palette = {
    ground: "#ffffff",
    ink: "#000000",
    dye: ["#d8d8d8", "#b0b0b0", "#888888", "#5c5c5c"],
  };
  const { record, style } = styleOf(modelOf(null, palette), bound([]));
  assert.deepEqual(record, {
    style: "register",
    palette: "custom",
    names: null,
    roles: { ...palette, accent: "#5c5c5c" },
    bands: null,
  });
  assert.equal(style.tokens.palette.paper, "#ffffff");
});

test("a work's plates are drawn in the palette its style file names", () => {
  const { style } = styleOf(modelOf(null, "persimmon"), bound([]));
  assert.deepEqual(style.tokens.palette, resolvePalette("persimmon").tokens.palette);
});

test("a part's strip is drawn from its files in path order, with one scale and one set of bands", () => {
  const binding = bound([
    { path: "src/z.mjs", bytes: 3000, days: 400 },
    { path: "src/a.mjs", bytes: 1000, days: 0.5 },
    { path: "src/m.mjs", bytes: 2000, days: 30 },
  ]);
  const { style, record } = styleOf(modelOf(null), binding);
  const a = /** @type {any} */ (style.facts.part({ id: "a" }));
  assert.deepEqual(
    a.files.map(({ path }) => path),
    ["src/a.mjs", "src/m.mjs", "src/z.mjs"],
  );
  assert.equal(a.bytes, 6000);
  assert.deepEqual(style.facts.part({ id: "b" }), { bytes: 0, files: [] });
  assert.equal(style.facts.scale, 6000);
  assert.deepEqual(
    a.files.map(({ band }) => band),
    [0, 1, 3],
    "a file changed hours, days and a year before the pin falls in three of four bands",
  );
  // The plates date their files from the pin by the same spans, and name the pin's day.
  assert.deepEqual(record.bands, { spans: [7 * DAY, 30 * DAY, 90 * DAY], reference: "1972-09-28" });
  assert.equal(style.facts.date, "1972-09-28");
  assert.ok(style.tokens.dye.oldest.startsWith("#"));
});

test("a one-ink style draws in its ink and keeps the palette's accent for what is not verified", () => {
  const { style, record } = styleOf({ ...modelOf(null), style: "signature" }, bound([]));
  const { palette, figure, dye } = style.tokens;
  const { roles } = resolvePalette(null);
  // Every hue the plates mark with is the ink itself; the accent is left for what the work does not vouch for.
  assert.equal(palette.green, palette.ink);
  assert.equal(palette.ochre, palette.ink);
  assert.equal(palette.unverified, roles.accent);
  assert.notEqual(palette.unverified, palette.ink);
  assert.equal(figure.outsideMark, roles.accent);
  assert.equal(figure.outsideStroke, roles.accent);
  // The dye runs newest to oldest as tints of the ink toward the ground, the oldest the ink itself.
  assert.equal(dye.oldest, palette.ink);
  assert.equal(new Set([dye.newest, dye.newer, dye.older, dye.oldest]).size, 4);
  // The palette it draws on stays the palette's, as its record states it.
  assert.equal(record.style, "signature");
  assert.equal(record.palette, "indigo");
  // A figure hues what lies outside in the accent and every other kind in the ink, and its hub in the ink.
  const C = colorsOf(style.tokens);
  assert.equal(C.hub, palette.ink);
  assert.equal(C.hue.external, roles.accent);
  assert.equal(C.hue.backend, palette.ink);
  // The accent follows the palette the work chose.
  const persimmon = resolvePalette("persimmon").roles;
  const own = styleOf({ ...modelOf(null, "persimmon"), style: "signature" }, bound([])).style
    .tokens;
  assert.equal(own.palette.unverified, persimmon.accent);
  assert.equal(own.figure.outsideStroke, persimmon.accent);
  // Every other style keeps its palette's hues and names no unverified token of its own.
  assert.equal(styleOf(modelOf(null), bound([])).style.tokens.palette.unverified, undefined);
  // A one-ink style states one share per dye step, newest first.
  assert.throws(() => inkTokens(resolvePalette(null), [0.5]), /dye shares/u);
});

test("a style names the weight its titles are set in, and its display face, the house's regular by default", () => {
  assert.equal(titleWeightOf(modelOf(null)), 400);
  assert.equal(titleWeightOf({ style: "signature" }), 600);
  assert.equal(facesOf({ style: "signature" }).display, "Source Sans 3");
  assert.equal(facesOf(modelOf(null)).display, HOUSE.faces.display);
});

test("a style that names a title weight sets its titles in that weight of its display face", async () => {
  const model = { style: "signature" };
  const title = { size: HOUSE.sizes.title, weight: 400, face: "display" };
  const [semibold, regular] = await Promise.all([
    loadTypefaces(facesOf(model), titleWeightOf(model)),
    loadTypefaces(facesOf(model), 400),
  ]);
  // The same face at the two weights: the semibold sets the title wider, and the load is cached by both.
  assert.ok(semibold.measure("View 1", title) > regular.measure("View 1", title));
  assert.equal(await loadTypefaces(facesOf(model), titleWeightOf(model)), semibold);
});

test("the swiss style names its accent from the seal's cinnabar, sets Work Sans, and fills its parts by kind", () => {
  const { style, record } = styleOf({ ...modelOf(null), style: "swiss" }, bound([]));
  const { palette, dye } = style.tokens;
  // The accent is the house's seal token named, not a second hex: the palette reads the token's value.
  assert.equal(HOUSE.styles.swiss.palette.accent, "seal.cinnabar");
  assert.equal(palette.ochre, HOUSE.seal.cinnabar);
  // The palette is white paper, black ink and the greys of the field; the record keeps its roles.
  assert.equal(palette.paper, "#ffffff");
  assert.equal(palette.ink, "#111111");
  assert.equal(dye.newest, "#e8e8e3");
  assert.equal(record.style, "swiss");
  assert.equal(record.palette, "custom");
  // The record states the resolved roles: the accent is the seal's value, read from the token.
  assert.equal(record.roles.accent, HOUSE.seal.cinnabar);
  assert.deepEqual({ ...record.roles, accent: "seal.cinnabar" }, HOUSE.styles.swiss.palette);
  // Work Sans sets the page and the figure, and the titles in its bold.
  assert.deepEqual(
    [
      facesOf({ style: "swiss" }).sans,
      facesOf({ style: "swiss" }).serif,
      facesOf({ style: "swiss" }).display,
    ],
    ["Work Sans", "Work Sans", "Work Sans"],
  );
  assert.equal(titleWeightOf({ style: "swiss" }), 700);
  // The figure's flat fields follow the kind's category: the accent and its contrasting paper ink, the ink for what
  // lies outside, the field grey for the rest, and the paper within an ink stroke for the database.
  const C = colorsOf(style.tokens);
  assert.deepEqual(C.fills.security, {
    fill: palette.ochre,
    ink: palette.paper,
    stroke: "none",
    weight: 0,
  });
  assert.deepEqual(C.fills.external, {
    fill: palette.ink,
    ink: palette.paper,
    stroke: "none",
    weight: 0,
  });
  assert.deepEqual(C.fills.backend, {
    fill: dye.newest,
    ink: palette.ink,
    stroke: "none",
    weight: 0,
  });
  assert.deepEqual(C.fills.database, {
    fill: palette.paper,
    ink: palette.ink,
    stroke: palette.ink,
    weight: 4.8,
  });
  // Every other style fills its cards as the house does, with no per-kind field.
  assert.equal(colorsOf(styleOf(modelOf(null), bound([])).style.tokens).fills, null);
});

test("a part outside the system is drawn in its kind's fill, not the external ground, when the style fills by kind", () => {
  const { style } = styleOf({ ...modelOf(null), style: "swiss" }, bound([]));
  const C = colorsOf(style.tokens);
  const model = { locale: "en", kinds: [{ id: "external", category: "external" }] };
  const card = (colors) => {
    const draw = { shapes: [], rects: [] };
    drawCard(
      {
        x: 0,
        y: 0,
        width: 100,
        height: 60,
        model,
        component: { id: "x", kind: "external" },
        card: { pad: 4, radius: 0, bar: 2 },
        colors,
        lines: linesOf(),
      },
      4,
      draw,
    );
    return draw.shapes[0];
  };
  // The ink role fills the card, as the key's swatch for the kind shows: the external ground would leave the paper
  // ink of its name unreadable on it.
  assert.match(card(C), /fill="#111111"/);
  assert.ok(!card(C).includes(C.external));
  // A style that fills its cards as the house does keeps the external ground for the part outside.
  const house = colorsOf(styleOf(modelOf(null), bound([])).style.tokens);
  assert.ok(card(house).includes(`fill="${house.external}"`));
});

test("the notebook style draws dot-grid paper in ink and blue, sets LXGW WenKai, and hands its cards to the wobble", () => {
  const { style, record } = styleOf({ ...modelOf(null), style: "notebook" }, bound([]));
  const { palette, dye } = style.tokens;
  assert.equal(palette.paper, "#fcfbf6");
  assert.equal(palette.ink, "#2b2b2b");
  assert.equal(palette.ochre, "#1d5fa8");
  assert.equal(dye.newest, "#e6e2d8");
  assert.equal(record.style, "notebook");
  assert.equal(record.palette, "custom");
  assert.deepEqual(
    [facesOf({ style: "notebook" }).sans, facesOf({ style: "notebook" }).han],
    ["霞鶩文楷", "霞鶩文楷"],
  );
  assert.equal(titleWeightOf({ style: "notebook" }), 400);
  // The style owns its figure's composition and its cards' proportion: every view it draws is drawn in tiers, its
  // cards at least 190 pt wide at a name size of 18 pt, the prototype's card; the grid poster names tiers too, so no
  // view of either style is left to the rules that read the text's width, and the drawing sheet keeps columns.
  assert.equal(HOUSE.styles.notebook.figure.composition, "tiers");
  assert.equal(HOUSE.styles.notebook.figure.cardType, 18);
  assert.equal(HOUSE.styles.notebook.figure.cardLeast, 190);
  assert.equal(HOUSE.styles.swiss.figure.composition, "tiers");
  assert.equal(HOUSE.styles.drawing.figure.composition, "columns");
  const least = figureMetrics(figureStyles(POSTER.steps[3], HOUSE.styles.notebook.figure)).card
    .minimumWidth;
  assert.equal(least, Math.round(((190 / 18) * POSTER.steps[3].name) / 8) * 8);
  assert.equal(least, 296);
  // The hand-drawn fields: the accent's category hatched in orange at the outline's weight, the outside category
  // heavier, the database twice, and every other category the paper in one outline.
  const C = colorsOf(style.tokens);
  assert.deepEqual(C.fills.security, {
    fill: palette.paper,
    ink: palette.ink,
    stroke: palette.ink,
    weight: 2,
    hatch: "#e9831b",
    double: false,
  });
  assert.deepEqual(C.fills.external, {
    fill: palette.paper,
    ink: palette.ink,
    stroke: palette.ink,
    weight: 3.3,
    hatch: null,
    double: false,
  });
  assert.deepEqual(C.fills.database, {
    fill: palette.paper,
    ink: palette.ink,
    stroke: palette.ink,
    weight: 2,
    hatch: null,
    double: true,
  });
  assert.deepEqual(C.fills.backend, {
    fill: palette.paper,
    ink: palette.ink,
    stroke: palette.ink,
    weight: 2,
    hatch: null,
    double: false,
  });
  // A card is drawn in wobbled passes: the hatched category on its paper field with its hatch lines over it and two
  // outline passes, the database with its inner second outline, and no flat rect of the house's fill.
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
  const hatched = card("admission");
  const lines = hatched.filter((one) => one.includes('stroke="#e9831b"')).length;
  assert.ok(lines > 0);
  assert.equal(hatched.filter((one) => one.startsWith("<path")).length, lines + 2);
  // The paper lies under the hatch, so the dot grid does not show through the card's field.
  assert.ok(hatched[0].startsWith("<rect") && hatched[0].includes('fill="#fcfbf6"'));
  assert.ok(
    hatched.indexOf(hatched[0]) < hatched.findIndex((one) => one.includes('stroke="#e9831b"')),
  );
  const stored = card("store");
  assert.equal(stored.filter((one) => one.startsWith("<path")).length, 4);
  const plain = card("service");
  assert.equal(plain.filter((one) => one.startsWith("<path")).length, 2);
  assert.ok(plain.some((one) => one.includes('fill="#fcfbf6" stroke="none"')));
});
