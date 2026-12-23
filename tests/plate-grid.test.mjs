import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE, plateFrame } from "../src/house.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { bindSources } from "../src/sources/bind.mjs";
import { paletteStyle } from "../src/style.mjs";
import { ETHOS_PROOF_PLANE_MODEL, graphModel, validateStyled } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// The contract of a style whose figures stand on a grid (`styles.<name>.figure.grid`): a view's rows and columns come
// from its graph and the page's region, never from its words; a work has one type step and one card; every figure
// fills its region; and a page's key samples exactly the marks its figure draws.

const STYLES = Object.freeze(["swiss", "notebook"]);

/** A model's plates in a style, planned as a build without a checkout plans them. */
async function platesIn(/** @type {string} */ name, /** @type {any} */ model) {
  const styled = { ...model, style: name, palette: null };
  const { style } = paletteStyle(styled, platesFacts(styled, bindSources(styled, undefined), null));
  const views = await planViews(styled, async (view) =>
    admitsView(styled, view, typefaces, icons, style),
  );
  return composePlates(styled, views, typefaces, icons, style);
}

/** The same graph in other words, each part's and each relation's of another length than its own. */
const reworded = (/** @type {any} */ model) => ({
  ...model,
  components: model.components.map((/** @type {any} */ one, /** @type {number} */ at) => ({
    ...one,
    label: "部件名称".slice(0, 2 + (at % 3)) + at,
  })),
  relations: model.relations.map((/** @type {any} */ one, /** @type {number} */ at) => ({
    ...one,
    label: `${"交给下一步".slice(0, 2 + (at % 4))}${at}`,
  })),
});

/** The row and the column, in tenths of the region's width, each part of a plate stands on. */
const placesOf = (/** @type {any} */ plate) => {
  const boxes = plate.report.parts.map((/** @type {any} */ { id, box }) => ({ id, ...box }));
  const rows = [...new Set(boxes.map(({ y }) => Math.round(y)))].sort((a, b) => a - b);
  const room = plate.width - 2 * plate.hang.x - boxes[0].width;
  return Object.fromEntries(
    boxes.map(({ id, x, y }) => [
      id,
      [rows.indexOf(Math.round(y)), Math.round((10 * (x - plate.hang.x)) / room)],
    ]),
  );
};

const ethos = await loadModel(ETHOS_PROOF_PLANE_MODEL, { icon: icons.has }).then(
  ({ model }) => model,
);
const drawn = Object.fromEntries(
  await Promise.all(STYLES.map(async (name) => [name, await platesIn(name, ethos)])),
);

test("a view's rows and columns are the same in any words", async () => {
  for (const name of STYLES) {
    const other = await platesIn(name, reworded(ethos));
    assert.deepEqual(other.map(placesOf), drawn[name].map(placesOf), name);
  }
});

test("a work has one type step and one card, and every figure reaches all four sides of its region", () => {
  for (const name of STYLES) {
    const { body } = HOUSE.styles[name].page;
    const plates = drawn[name];
    assert.equal(new Set(plates.map(({ step }) => step)).size, 1);
    assert.equal(new Set(plates.map(({ composition }) => composition.grid.card)).size, 1);
    for (const plate of plates) {
      const frame = plateFrame(plate, HOUSE);
      const boxes = plate.report.parts.map((/** @type {any} */ { box }) => box);
      const at = (/** @type {number} */ px) => px / frame.pixelsPerPoint;
      const left = frame.x + at(Math.min(...boxes.map(({ x }) => x)));
      const right = frame.x + at(Math.max(...boxes.map(({ x, width }) => x + width)));
      assert.ok(Math.abs(left - body.left) < 1, `${plate.views} starts at ${left}`);
      assert.ok(Math.abs(right - body.right) < 1, `${plate.views} ends at ${right}`);
      assert.equal(new Set(boxes.map(({ width }) => width)).size, 1);
      // Down the page the boundary's edge, where it encloses the first or the last row, is what reaches the side.
      const top = frame.y + at(Math.min(...boxes.map(({ y }) => y)));
      const bottom = frame.y + at(Math.max(...boxes.map(({ y, height }) => y + height)));
      assert.ok(top - body.top < 24 && body.bottom - bottom < 16, `${plate.views} down`);
    }
  }
});

test("a page's key samples every mark its figure draws and no other, each once", () => {
  for (const name of STYLES)
    for (const { samples, lines, report, legend } of drawn[name]) {
      const cards = samples.filter(({ kinds }) => kinds);
      assert.equal(new Set(samples.map(({ svg }) => svg)).size, samples.length);
      assert.equal(
        cards.flatMap(({ kinds }) => kinds).reduce((sum, { count }) => sum + count, 0),
        report.parts.length,
      );
      const marks = samples.filter(({ label }) => label !== undefined);
      assert.deepEqual(
        marks.map(({ label }) => label),
        legend.filter(({ shape }) => shape !== "outside").map(({ label }) => label),
      );
      assert.equal(
        marks.length,
        lines.filter((/** @type {string} */ row) => row !== "relation").length,
      );
    }
});

test("the lines into a view's hub are drawn without a checkout, and keyed", () => {
  for (const name of STYLES) {
    const hubs = drawn[name].filter(({ lines }) => lines.includes("emphasis"));
    assert.ok(hubs.length > 0);
    for (const { legend } of hubs) assert.ok(legend.some(({ shape }) => shape === "hub"));
  }
});

test("a view the grid does not hold is refused, and the refusal says what it asks of the grid", async () => {
  const count = 10;
  const edges = Array.from({ length: count }, (_, from) =>
    Array.from({ length: count }, (__, to) => [from + 1, to + 1, `r${from}-${to}`]),
  )
    .flat()
    .filter(([from, to]) => from !== to);
  const dense = validateStyled(graphModel(count, edges));
  await assert.rejects(platesIn("notebook", dense), (error) =>
    /10 parts and 90 relations/u.test(JSON.stringify([error.message, error.problems])),
  );
});
