import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { PALETTES, resolvePalette } from "../src/model/palette.mjs";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel, problemsOf } from "./fixtures/models.mjs";

const readJson = async (url) => JSON.parse(await fs.readFile(url, "utf8"));
const HOUSE = await readJson(new URL("../src/house.json", import.meta.url));

/** A printable custom palette of greys on white, which each refusal below changes in one role. */
const GREYS = Object.freeze({
  ground: "#ffffff",
  ink: "#000000",
  dye: Object.freeze(["#d8d8d8", "#b0b0b0", "#888888", "#5c5c5c"]),
});

/** A built-in palette's roles, without its names and the reference's sentence on it, as a model would give them. */
const rolesOf = (id) => {
  const { name, colours, ...roles } = HOUSE.palettes[id];
  assert.ok(name && colours);
  return roles;
};

/** A model that names `style.json`, whose look these tests give it. */
const styled = () => minimalModel({ style: "style.json" });
/** The style file a test's look stands in, as loadModel would read it. */
const options = (look) => ({ styleFile: { path: "style.json", sha256: null, parsed: look } });
const paletteOf = (spec) => validateModel(styled(), options({ palette: spec })).palette;

/** The refusal of a model with this palette, as `code path: message` lines, each proven to name the style file. */
function refusalOf(palette) {
  try {
    validateModel(styled(), options({ palette }));
  } catch (error) {
    assert.equal(error.code, "model_invalid");
    return error.problems.map(({ code, path, message }) => {
      assert.match(message, / in style\.json$/u);
      return `${code} ${path}: ${message.replace(/ in style\.json$/u, "")}`;
    });
  }
  assert.fail("the model was accepted");
}

test("the plates choose from the house's palettes, in its order", () => {
  assert.deepEqual(PALETTES, Object.keys(HOUSE.palettes));
  assert.ok(Object.isFrozen(PALETTES));
  // Each built-in is named for the dye or pigment it comes from, in Chinese and in English, and its English name is
  // its id.
  for (const id of PALETTES) {
    const { name } = HOUSE.palettes[id];
    assert.match(name["zh-CN"], /^\p{Script=Han}{2}$/u, id);
    assert.equal(name.en.toLowerCase(), id);
  }
});

test("the published schema states a palette of the work's own as the house reads it", async () => {
  const schema = await readJson(new URL("../src/model/style.schema.json", import.meta.url));
  const { palette, house } = schema.properties;
  assert.deepEqual(palette.oneOf[0].enum, Object.keys(HOUSE.palettes));
  const custom = palette.oneOf[1];
  assert.deepEqual(house.enum, Object.keys(HOUSE.styles));
  assert.equal(house.default, Object.keys(HOUSE.styles)[0]);
  assert.deepEqual(custom.required, ["ground", "ink", "dye"]);
  assert.deepEqual(Object.keys(custom.properties), ["ground", "ink", "dye", "accent"]);
  assert.equal(custom.additionalProperties, false);
});

test("a style file names its palette and its page style, and each it leaves out is null", () => {
  assert.equal(paletteOf("persimmon"), "persimmon");
  const named = validateModel(styled(), options({ palette: "persimmon", house: "register" }));
  assert.equal(named.palette, "persimmon");
  assert.equal(named.style, "register");
  assert.deepEqual(named.styleFile, { path: "style.json", sha256: null });
  // A model that names no style file takes the house's first page style and no palette of its own.
  const bare = validateModel(minimalModel());
  assert.equal(bare.palette, null);
  assert.equal(bare.style, "register");
  assert.equal(bare.styleFile, null);
  assert.ok(Object.isFrozen(bare));
});

test("a custom palette is kept as given, in lower case", () => {
  const palette = paletteOf({
    ground: "#FFFFFF",
    ink: "#000000",
    dye: ["#D8D8D8", "#b0b0b0", "#888888", "#5c5c5c"],
  });
  assert.deepEqual(palette, GREYS);
  assert.equal("accent" in palette, false);
  assert.ok(Object.isFrozen(palette) && Object.isFrozen(palette.dye));
  assert.deepEqual(paletteOf({ ...GREYS, accent: "#3E5873" }), {
    ...GREYS,
    accent: "#3e5873",
  });
});

test("every built-in palette passes the rules a custom palette must meet", () => {
  for (const id of PALETTES) assert.deepEqual(paletteOf(rolesOf(id)), rolesOf(id));
});

test("every built-in palette derives its tokens from its roles, as a custom one does", () => {
  for (const id of PALETTES) {
    const named = resolvePalette(id);
    assert.equal(named.name, id);
    assert.deepEqual(named.names, HOUSE.palettes[id].name);
    assert.deepEqual(named.roles, { accent: rolesOf(id).dye.at(-1), ...rolesOf(id) });
    // Key order too: the class reads these tokens from a staged copy of the house file.
    assert.equal(
      JSON.stringify(named.tokens),
      JSON.stringify(resolvePalette(rolesOf(id)).tokens),
      id,
    );
    assert.ok(Object.isFrozen(named.names) && Object.isFrozen(named.tokens.figure));
  }
  // The 0.12 house colours stay the plates' own default, but no model can name them.
  assert.notDeepEqual(resolvePalette("patina").tokens.palette, HOUSE.palette);
  assert.deepEqual(problemsOf(styled(), options({ palette: "forest" })), [
    "model_palette_unknown /style/palette",
  ]);
});

test("no palette resolves to indigo, whose other tokens mix its ink into its ground", () => {
  const indigo = resolvePalette(null);
  assert.deepEqual(indigo, resolvePalette("indigo"));
  assert.equal(indigo.name, "indigo");
  assert.deepEqual(indigo.names, { "zh-CN": "靛蓝", en: "Indigo" });
  const roles = rolesOf("indigo");
  assert.deepEqual(indigo.roles, roles);
  assert.deepEqual(indigo.tokens.palette, {
    paper: roles.ground,
    ink: roles.ink,
    green: roles.dye.at(-1),
    mid: "#656769",
    soft: "#4f5154",
    rule: "#c5c5c3",
    ochre: roles.accent,
  });
  assert.deepEqual(indigo.tokens.figure, {
    card: "#fbfbf9",
    cardStroke: "#d1d1ce",
    outside: "#eae9e6",
    outsideStroke: "#bbbbba",
    outsideMark: "#797b7c",
    boundary: "#7f8182",
    retired: "#8c8d8e",
    tint: "#e6e5e2",
    shadow: roles.ink,
  });
  assert.deepEqual(indigo.tokens.dye, {
    newest: roles.dye[0],
    newer: roles.dye[1],
    older: roles.dye[2],
    oldest: roles.dye[3],
  });
  assert.deepEqual(
    Object.keys(indigo.tokens.figure).toSorted(),
    Object.keys(HOUSE.figure).toSorted(),
  );
  for (const group of ["palette", "dye"])
    assert.deepEqual(Object.keys(indigo.tokens[group]), Object.keys(HOUSE[group]), group);
});

test("a custom palette resolves its roles, its accent defaulting to its oldest dye", () => {
  const custom = resolvePalette({ ...GREYS, ground: "#FFFFFF" });
  assert.equal(custom.name, "custom");
  assert.equal(custom.names, null);
  assert.deepEqual(custom.roles, { ...GREYS, accent: "#5c5c5c" });
  assert.equal(custom.tokens.palette.ochre, "#5c5c5c");
  assert.equal(custom.tokens.palette.paper, "#ffffff");
  // A grey's OKLab lightness is the cube root of its linear light: 0.34 is 0.0393, sRGB 56.
  assert.equal(custom.tokens.palette.mid, "#383838");
  assert.equal(custom.tokens.figure.card, "#ffffff");
  assert.equal(custom.tokens.figure.shadow, "#000000");
  assert.equal(resolvePalette({ ...GREYS, accent: "#3E5873" }).tokens.palette.ochre, "#3e5873");
});

test("a custom palette is refused at the role that breaks a rule, with its measure and bound", () => {
  const refused = (change) => refusalOf({ ...GREYS, ...change });
  const at = (role, message) => `model_palette_rejected /style/palette/${role}: ${message}`;
  assert.deepEqual(refused({ ink: "#8a8a8a" }), [
    at("ink", "has contrast 3.45 against the ground; the bound is 7"),
  ]);
  assert.deepEqual(refused({ ink: "#1a2a5a" }), [at("ink", "has chroma 0.089; the bound is 0.05")]);
  assert.deepEqual(refused({ ground: "#e0e0e0" }), [
    at("ground", "has lightness 0.907; the bound is 0.92"),
    at("dye/0", "has lightness 0.024 below the ground; the bound is 0.07"),
  ]);
  assert.deepEqual(refused({ ground: "#fdf2e4" }), [
    at("ground", "has chroma 0.022; the bound is 0.02"),
  ]);
  assert.deepEqual(refused({ dye: ["#d8d8d8", "#b0b0b0", "#c00000", "#3a3a3a"] }), [
    at("dye/2", "has chroma 0.208; the bound is 0.08"),
  ]);
  assert.deepEqual(refused({ dye: ["#d8d8d8", "#d0d0d0", "#888888", "#5c5c5c"] }), [
    at("dye/1", "has lightness 0.025 below dye 0; the bound is 0.12"),
  ]);
  // From a white ground four steps that clear every lightness bound end dark enough to read: the oldest dye's
  // contrast is checked among the refusals of a ramp whose steps sit close under the ground.
  assert.ok(
    refused({ dye: ["#e8e8e6", "#c1c1bf", "#9c9b99", "#787775"] }).includes(
      at("dye/3", "has contrast 4.47 against the ground; the bound is 4.5"),
    ),
  );
  assert.deepEqual(refused({ accent: "#a0a0a0" }), [
    at("accent", "has contrast 2.61 against the ground; the bound is 4.5"),
  ]);
  assert.deepEqual(refused({ accent: "#0050c0" }), [
    at("accent", "has chroma 0.188; the bound is 0.12"),
  ]);
  assert.deepEqual(refused({ accent: "#9d493d" }), [
    at("accent", "has OKLab distance 0.030 from the seal's cinnabar #a93d31; the bound is 0.06"),
  ]);
});

test("dye steps of any colour turn through at most 60 degrees of hue, measured the short way round", () => {
  const dyed = (dye) => ({ ...GREYS, dye });
  // Pale blue, two olives and a green read as several colours, not one colour aging.
  assert.deepEqual(refusalOf(dyed(["#b4d5d8", "#aea581", "#887d54", "#38624c"])), [
    "model_palette_rejected /style/palette/dye: has hue spread 108° among the steps above chroma 0.02; the bound is 60°",
  ]);
  // A near-grey step has no hue to speak of, so a warm grey may lead into blues.
  assert.deepEqual(paletteOf(dyed(["#d6d0c6", "#89afbb", "#5e879b", "#465c7a"])).dye, [
    "#d6d0c6",
    "#89afbb",
    "#5e879b",
    "#465c7a",
  ]);
  // Rose at 355 degrees and brown at 35 are 40 degrees apart across red, not 320.
  assert.deepEqual(paletteOf(dyed(["#e3c9ce", "#c59c9b", "#a17468", "#794f44"])).dye, [
    "#e3c9ce",
    "#c59c9b",
    "#a17468",
    "#794f44",
  ]);
});

test("a measure that rounds onto its bound is shown one step past it", () => {
  const refused = (change) => refusalOf({ ...GREYS, ...change });
  // Contrast 6.9987 rounds to 7.00, and chroma 0.12008 to 0.120: neither shows as passing.
  assert.deepEqual(refused({ ink: "#3d5f5f" }), [
    "model_palette_rejected /style/palette/ink: has contrast 6.99 against the ground; the bound is 7",
  ]);
  assert.deepEqual(refused({ accent: "#003675" }), [
    "model_palette_rejected /style/palette/accent: has chroma 0.121; the bound is 0.12",
  ]);
});

test("the palette's shape, name and colours are checked before its rules", () => {
  // A field the palette does not take is refused by name, whatever it holds.
  assert.deepEqual(refusalOf({ tone: 1 }), [
    "model_field_required /style/palette/ground: is required",
    "model_field_required /style/palette/ink: is required",
    "model_field_required /style/palette/dye: is required",
    "model_field_unknown /style/palette/tone: is not a model field",
  ]);
  const unknown = `model_palette_unknown /style/palette: must be one of ${PALETTES.join(", ")}, or an object of ground, ink, dye and accent`;
  assert.deepEqual(refusalOf("sakura"), [unknown]);
  assert.deepEqual(refusalOf("cards"), [unknown]);
  assert.deepEqual(refusalOf({ ink: "black", dye: ["#ffffff", "#000000"], accent: "#12345" }), [
    "model_field_required /style/palette/ground: is required",
    "model_palette_rejected /style/palette/dye: must list 4 colours, from new to old",
    "model_color_invalid /style/palette/ink: must be a #rrggbb colour",
    "model_color_invalid /style/palette/accent: must be a #rrggbb colour",
  ]);
  assert.deepEqual(refusalOf({ ground: "#ffffff", ink: "#000000" }), [
    "model_field_required /style/palette/dye: is required",
  ]);
  assert.deepEqual(
    refusalOf({ ...GREYS, dye: ["#d8d8d8", ["#a0a0a0"], "#888888", "#5c5c5c"], tone: 1 }),
    [
      "model_field_unknown /style/palette/tone: is not a model field",
      "model_color_invalid /style/palette/dye/1: must be a #rrggbb colour",
    ],
  );
});

test("a page style the house does not hold is refused with the names it holds", () => {
  assert.deepEqual(problemsOf(styled(), options({ house: "cards" })), [
    "model_style_unknown /style/house",
  ]);
  assert.throws(
    () => validateModel(styled(), options({ house: "cards" })),
    ({ problems }) =>
      problems[0].message ===
        "must be one of register, drawing, monograph, signature, swiss, notebook, terminal in style.json" &&
      problems[0].path === "/style/house",
  );
});

test("a model may name its style file, and states no palette in itself", () => {
  const model = validateModel(styled(), options({ palette: "soot" }));
  assert.equal(model.palette, "soot");
  assert.deepEqual(problemsOf(minimalModel({ palette: "soot" })), ["model_field_unknown /palette"]);
  assert.deepEqual(problemsOf(minimalModel({ marks: "woven", palettes: "indigo" })), [
    "model_field_unknown /marks",
    "model_field_unknown /palettes",
  ]);
});

test("a style file's fields are refused at their field, a near-missed palette named", () => {
  assert.deepEqual(problemsOf(styled(), options({ palettes: "indigo" })), [
    "model_field_unknown /style/palettes",
  ]);
  assert.throws(
    () => validateModel(styled(), options({ palettes: "indigo" })),
    ({ problems }) =>
      problems[0].message === "is not a model field; did you mean palette? in style.json",
  );
  // A name near a built-in one names it; one too far to guess lists the palettes the house holds.
  assert.deepEqual(refusalOf("indgo"), [
    `model_palette_unknown /style/palette: must be one of ${PALETTES.join(", ")}, or an object of ground, ink, dye and accent; did you mean indigo?`,
  ]);
  assert.deepEqual(refusalOf("verdant"), [
    `model_palette_unknown /style/palette: must be one of ${PALETTES.join(", ")}, or an object of ground, ink, dye and accent`,
  ]);
});
