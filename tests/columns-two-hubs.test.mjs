import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { columnsOf } from "../src/poster/compose/columns.mjs";
import {
  admitsView,
  figureBoxOf,
  plateScaleOf,
  styledView,
} from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { graphModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// Two parts that each act on the same row of parts cannot stand in one column beside that row without their wires
// crossing: five parts under two hubs is K2,5, which no drawing in two layers clears. A reader draws it with one hub
// at each side of the row. The layering of the view never gives that arrangement, so the search must reach it: by
// the grouping one column narrower, by the figure one move from a grouping that cannot be drawn, and by the cards
// slid along their column's rows (docs/research/layout-and-routing.md, §9).

/** The drawing style as the plates resolve it, over the house's tokens. */
const drawing = Object.freeze({
  ...HOUSE_STYLE,
  tokens: Object.freeze({
    ...HOUSE_STYLE.tokens,
    style: Object.freeze({
      name: "drawing",
      faces: {},
      page: HOUSE.styles.drawing.page,
      figure: HOUSE.styles.drawing.figure,
    }),
  }),
});

const HUBS = [1, 2];
const ROW = [3, 4, 5, 6, 7];

test("two hubs over one row of parts are drawn with no wire crossing another", async () => {
  const model = validateModel(
    graphModel(
      7,
      HUBS.flatMap((hub) => ROW.map((part) => [hub, part])),
    ),
  );
  const [raw] = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, drawing),
  );
  const view = styledView(raw, drawing);
  const scale = plateScaleOf(model, raw, typefaces, icons, drawing);
  const chosen = columnsOf(
    { model, typefaces, icons, style: drawing, scale },
    view,
    figureBoxOf(drawing, scale),
  );
  assert.ok(chosen.figures.length > 0, `the view is not drawn in columns: ${chosen.fault}`);
  const { measures, wiring } = chosen.figures[0].one.layout;
  assert.deepEqual([measures.crossings, measures.routes], [0, 0]);
  // The hubs stand at either side of the row: neither shares the row's column, and the row is between them.
  const x = (/** @type {number} */ part) => wiring.cards.get(`c${part}`).x;
  const [left, right] = HUBS.map(x).sort((a, b) => a - b);
  for (const part of ROW) assert.ok(left < x(part) && x(part) < right, `c${part} at ${x(part)}`);
});

const columnsFor = async (/** @type {number} */ count, /** @type {number[][]} */ edges) => {
  const model = validateModel(graphModel(count, edges));
  const [raw] = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, drawing),
  );
  const view = styledView(raw, drawing);
  const scale = plateScaleOf(model, raw, typefaces, icons, drawing);
  return columnsOf(
    { model, typefaces, icons, style: drawing, scale },
    view,
    figureBoxOf(drawing, scale),
  );
};

test("a view with no relations and one row reports the parts fault, not the cards", async () => {
  const chosen = await columnsFor(2, []);
  assert.deepEqual([chosen.figures.length, chosen.fault], [0, "parts"]);
});

test("a fan-out keeps the view's order: wires sharing a source do not count as crossing", async () => {
  const chosen = await columnsFor(3, [
    [1, 2],
    [1, 3],
  ]);
  assert.ok(chosen.figures.length > 0, `the view is not drawn: ${chosen.fault}`);
  const boxes = chosen.figures[0].one.layout.wiring.cards;
  assert.ok(
    boxes.get("c2").y < boxes.get("c3").y,
    "the arithmetic swapped two cards sharing a source",
  );
});

test("a view whose rows are the same under every limit lists no layout twice", async () => {
  const chosen = await columnsFor(3, [
    [1, 2],
    [2, 3],
  ]);
  assert.ok(chosen.figures.length > 0, `the view is not drawn: ${chosen.fault}`);
  const layouts = chosen.figures.map((/** @type {any} */ figure) => figure.one.layout);
  assert.equal(new Set(layouts).size, layouts.length);
});
