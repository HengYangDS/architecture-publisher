import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { platesFacts } from "../src/facts/plates.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { paletteStyle } from "../src/style.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import {
  INDIGO,
  PARTS,
  countsOf,
  icons,
  iconsOf,
  labelOf,
  lengthOf,
  longestIn,
  outlineOf,
  platesIn,
  rectsOf,
  stripModel,
  stripOf,
  stripStyle,
  typefaces,
  within,
} from "./fixtures/strips.mjs";

// One part: a card whose regions compose. Its outline and ground, its name, the strip of the files it owns, its
// caption, which is its kind's icon before the kind's label, each drawn where the part has the
// fact. A kind is named where its icon stands, so the key lists no kind and holds what a card cannot say there.

/** Every part of the strip work, and those that own files at the pin. */
const EVERY = Object.freeze(["builder", "composer", "words", "record", "supplies", "typst"]);
const OWNING = Object.freeze([...PARTS.keys()]);

/** The rectangles as thick as a strip, 12 px, that a plate draws. */
const stripsOf = (plate) => rectsOf(plate.svg).filter(({ height }) => height === 12);

/** The one icon a plate draws within a part's outline. */
function iconIn(plate, box, id) {
  const inside = iconsOf(plate.svg).filter(
    ({ x, y }) => x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height,
  );
  assert.equal(inside.length, 1, `${id}: ${inside.length} icons in its card`);
  return inside[0];
}

/**
 * A part's caption opens with its kind's icon: at the card's left padding, as large as the name's type, in the
 * colour of the part's bar, its centre on the middle of the label beside it, 0.36 em above the label's baseline as
 * the key centres a mark, and the label 5 points on, the gap an icon and its text have in the key: 7.5 px of a
 * plate. Nothing stands before the name, which starts at the card's left padding.
 */
function assertNamedWhereItStands(plate, id, { label, color, pad }) {
  const box = outlineOf(plate, id);
  assert.ok(box, `no outline around ${id}`);
  const icon = iconIn(plate, box, id);
  const name = labelOf(plate, id);
  const kind = plate.runs.find((run) => run.text === label && within(box, run));
  assert.ok(kind, `${id}: no kind's label in its caption`);
  const left = box.x + pad;
  assert.ok(Math.abs(name.x - left) < 0.11, `${id}: its name starts at ${name.x} of ${left}`);
  assert.ok(icon.y > name.baseline, `${id}: its icon stands on its name's line`);
  assert.ok(Math.abs(icon.x - left) < 0.11, `${id}: its icon starts at ${icon.x} of ${left}`);
  assert.ok(Math.abs(icon.size - name.size) < 0.01, `${id}: its icon is ${icon.size} px`);
  assert.equal(icon.stroke, color);
  const middle = kind.baseline - 0.36 * kind.size;
  assert.ok(
    Math.abs(icon.y + icon.size / 2 - middle) < 0.11,
    `${id}: its icon is centred on ${icon.y + icon.size / 2}, its label on ${middle}`,
  );
  const gap = kind.x - (icon.x + icon.size);
  assert.ok(Math.abs(gap - 7.5) < 0.11, `${id}: its label stands ${gap} px after its icon`);
}

test("a part that owns files has its kind's icon in its caption, before the kind's label, and none beside its name", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  const pad = stripOf(plate, "builder")[0].x - outlineOf(plate, "builder").x;
  assertNamedWhereItStands(plate, "builder", { label: "stage", color: INDIGO.palette.green, pad });
  // The supplies are of another kind and the largest part: the same caption, with their own icon's artwork.
  assertNamedWhereItStands(plate, "supplies", {
    label: "vendored supply",
    color: INDIGO.palette.green,
    pad,
  });
});

test("a part that owns no file has its kind's icon in its caption likewise, and none beside its name", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  const pad = stripOf(plate, "builder")[0].x - outlineOf(plate, "builder").x;
  // Typst stands outside the repository: its icon keeps the grey of a part outside.
  assertNamedWhereItStands(plate, "typst", {
    label: "external tool",
    color: INDIGO.figure.outsideMark,
    pad,
  });
});

test("a part that owns files is one card: its outline, its name, its strip and its caption", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  const box = outlineOf(plate, "builder");
  assert.ok(box, "no outline around the builder");
  assert.equal(box.fill, INDIGO.figure.card);
  // Its strip lies within the outline, on the plates' one scale: 21 KB of the largest part's 56 KB.
  const strip = stripOf(plate, "builder");
  assert.ok(
    Math.abs(lengthOf(strip) - (longestIn(plate) * 21000) / 56000) <= 0.15,
    String(lengthOf(strip)),
  );
  assert.equal(strip[0].fill, INDIGO.dye.newest);
  const pad = strip[0].x - box.x;
  assert.ok(pad >= 8, String(pad));
  // The caption stands under the strip: the kind's icon from the strip's left and the kind's label after it.
  const kind = plate.runs.find((run) => run.text === "stage" && within(box, run));
  assert.ok(kind);
  assert.ok(Math.abs(iconIn(plate, box, "builder").x - strip[0].x) < 0.11);
  assert.ok(kind.x > strip[0].x && kind.x + kind.width <= box.x + box.width - pad);
  assert.ok(kind.baseline > strip[0].y + strip[0].height);
  // Its details stand in its note beside the figure, the first, and the card sets none: it
  // carries the note's number in a disc on its top left corner.
  const [column] = plate.notes.columns;
  assert.deepEqual(
    column.lines.map(({ runs: [run] }) => run.text),
    ["Delivery builder", "builds: the plates"],
  );
  assert.deepEqual(
    plate.discs.map(({ number, id }) => [number, id]),
    [[1, "builder"]],
  );
  assert.ok(Math.abs(plate.discs[0].x - box.x) < 0.11 && Math.abs(plate.discs[0].y - box.y) < 0.11);
  assert.ok(!plate.runs.some(({ text }) => text === "builds: the plates"));
  // Every part has an outline and its kind's icon, and every part that owns files a strip within it.
  for (const id of EVERY) assert.ok(outlineOf(plate, id), `no outline around ${id}`);
  assert.equal([...plate.svg.matchAll(/<g transform=/gu)].length, EVERY.length);
  for (const id of OWNING) {
    const [first] = stripOf(plate, id);
    assert.ok(within(outlineOf(plate, id), first), id);
  }
});

test("a part that owns no file has an outline and no strip, and its caption names its kind alone", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  // Typst is a tool outside the repository: its card stands on the ground of a part outside it.
  const box = outlineOf(plate, "typst");
  assert.ok(box, "no outline around Typst");
  assert.equal(box.fill, INDIGO.figure.outside);
  // Nothing as thick as a strip lies within it, filled or outlined, and no words say that it owns nothing.
  assert.deepEqual(
    stripsOf(plate).filter((rect) => within(box, rect)),
    [],
  );
  assert.deepEqual(
    stripsOf(plate).filter(({ fill }) => fill === "none"),
    [],
  );
  assert.ok(!plate.runs.some(({ text }) => text === "owns no files"));
  const caption = plate.runs.filter((run) => within(box, run) && !run.component);
  assert.deepEqual(
    caption.map(({ text }) => text),
    ["external tool"],
  );
  // A count of files stands on no card: a part's note says it.
  assert.ok(!plate.runs.some(({ text }) => /^\d+ files?, /u.test(text)));
});

test("a build without a checkout draws every part's outline and no strip, and warns of no fallback", async () => {
  const model = stripModel();
  const unbound = {
    state: "none",
    records: [],
    owned: new Map(model.components.map(({ id }) => [id, []])),
  };
  // The style is the palette's tokens and the facts, with nothing chosen between two ways and no warning to give.
  const styled = paletteStyle(model, platesFacts(model, unbound, null));
  assert.deepEqual(Object.keys(styled), ["style", "record"]);
  const { style, record } = styled;
  assert.deepEqual(Object.keys(style), ["tokens", "facts"]);
  assert.deepEqual(Object.keys(record), ["style", "palette", "names", "roles", "bands"]);
  assert.equal(record.bands, null);
  const {
    plates: [plate],
  } = await platesIn(model, style);
  // The outlines stand on the grounds of the palette the build resolved.
  for (const id of EVERY) assert.ok(outlineOf(plate, id, style.tokens), `no outline around ${id}`);
  assert.deepEqual(stripsOf(plate), []);
  // Each caption names its part's kind, and none counts files.
  assert.ok(plate.runs.some(({ text }) => text === "vendored supply"));
  assert.ok(!plate.runs.some(({ text }) => /\bfiles?, /u.test(text)));
  // Without file facts no line carries a number. The hub is read from the model, so the lines into it are heavier and
  // keyed as on any build.
  assert.deepEqual(countsOf(plate), []);
  assert.deepEqual(
    plate.lines.filter((row) => row === "citations" || row === "emphasis"),
    ["emphasis"],
  );
  // The key holds no entry of a strip: the line into the hub, the dot where lines join, the boundary and the ground of the part outside it, and
  // no kind.
  assert.deepEqual(
    plate.legend.map(({ shape, label }) => ({ shape, label })),
    [
      { shape: "hub", label: "to Supplies" },
      { shape: "joint", label: "lines joined" },
      { shape: "boundary", label: "The plates" },
      { shape: "outside", label: "outside" },
    ],
  );
});

test("a model that states its palette inside `edition` is refused, by the field's name", async () => {
  // Every part is one card, so `edition.marks` went with the object: a model of this version names its palette and its
  // page style at the top level, and `archpub migrate` moves a version 3 model's palette there.
  for (const edition of [{ marks: "strip" }, { palette: "soot" }, { style: "register" }])
    assert.throws(
      () => validateModel(minimalModel({ edition })),
      ({ code, problems }) => {
        assert.equal(code, "model_invalid");
        assert.deepEqual(problems, [
          { code: "model_field_unknown", path: "/edition", message: "is not a model field" },
        ]);
        return true;
      },
    );
  // The published schema takes neither a palette nor a kind's icon: both live in the style file the model names.
  const schema = JSON.parse(
    await fs.readFile(new URL("../src/model/schema.json", import.meta.url), "utf8"),
  );
  assert.equal("plates" in schema.properties, false);
  assert.equal(schema.properties.palette, undefined);
  assert.equal(schema.properties.kinds.additionalProperties.properties.icon, undefined);
  assert.equal(schema.properties.style.type, "string");
});

test("the key lists no kind, and holds the strip's entries, the count, the hub, the boundary, the ground of a part outside and the statuses", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  // The plate draws three kinds and its key holds none: each card names its kind beside the kind's icon.
  assert.ok(plate.legend.every((entry) => !("kind" in entry) && !("icon" in entry)));
  const labels = plate.legend.map(({ label }) => label);
  const texts = plate.runs.map(({ text }) => text);
  for (const said of ["stage", "vendored supply", "external tool"]) {
    assert.ok(!labels.includes(said), said);
    assert.ok(texts.includes(said), said);
  }
  // What a card cannot say where it stands: the pin's date and, after it, the age bands its strips hold and it
  // dates, the scale bar, the count beside a relation, the hub's line, the boundary and, since Typst stands outside
  // it, the ground of a part outside. An entry holds its shape, its label and its sample's own fields, and names no
  // group.
  assert.deepEqual(
    plate.legend.map(({ shape }) => shape),
    ["reference", "band", "band", "length", "count", "hub", "joint", "boundary", "outside"],
  );
  assert.deepEqual(plate.legend.slice(-2), [
    { shape: "boundary", label: "The plates" },
    { shape: "outside", label: "outside" },
  ]);
  assert.ok(plate.legend.every((entry) => !("group" in entry) && !("guide" in entry)));
  // The statuses present close the key.
  const {
    plates: [dashed],
  } = await platesIn(stripModel("en", {}, { record: "retired", typst: "planned" }), stripStyle());
  assert.deepEqual(
    dashed.legend.slice(-4).map(({ shape, label }) => [shape, label]),
    [
      ["boundary", "The plates"],
      ["outside", "outside"],
      ["planned", "planned"],
      ["retired", "retired"],
    ],
  );
  // A view that shows no part outside the repository keys no such ground.
  const inside = stripModel();
  const alone = stripModel("en", {
    components: inside.components
      .filter(({ id }) => id !== "typst")
      .map(({ id, label, kind }) => ({ id, label, kind })),
    relations: inside.relations
      .filter(({ to }) => to !== "typst")
      .map(({ id, from, to, label, files }) => ({ id, from, to, label, files })),
  });
  const {
    plates: [whole],
  } = await platesIn(alone, stripStyle());
  assert.deepEqual(
    whole.legend.map(({ shape }) => shape),
    ["reference", "band", "band", "length", "count", "hub"],
  );
  // A group's own view shows its neighbours as context, on the outside ground though they lie inside the
  // repository: its key holds that ground, after the boundary where the figure draws one.
  const grouped = stripModel("en", {
    groups: [{ id: "plates", label: "Plates", members: ["composer", "words", "record"] }],
  });
  const style = stripStyle(INDIGO, PARTS, grouped);
  const views = await planViews(grouped, async (view) =>
    view.origin === "complete"
      ? { fits: false, width: 0, height: 0 }
      : admitsView(grouped, view, typefaces, icons, style),
  );
  const plates = composePlates(grouped, views, typefaces, icons, style);
  const own = views.findIndex(({ id }) => id === "plates");
  assert.ok(views[own].components.some(({ context }) => context));
  // No part of that view lies outside the repository, so the key says "outside" of nothing: the neighbours'
  // ground is keyed by its own words, after the boundary where the figure draws one.
  const entries = plates[own].legend.map(({ shape, label }) => [shape, label]);
  assert.deepEqual(entries.at(-1), ["outside", "outside this group"]);
  assert.ok(!entries.some(([, label]) => label === "outside"));
  assert.equal(
    entries.some(([shape]) => shape === "boundary"),
    plates[own].lines.includes("boundary"),
  );
});
