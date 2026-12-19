import assert from "node:assert/strict";
import test from "node:test";
import { placedColumns } from "../src/poster/compose/columns/placement.mjs";
import { awayOf } from "../src/poster/compose/columns/rank.mjs";
import { compareRanks } from "../src/poster/compose/free.mjs";

// The column placement (placement.mjs, columns.mjs) on synthetic sheets: one style that states its band of lines
// (`styles.<name>.figure`), as the drawing sheet does, and one that states none, which keeps the house's fallback
// air, inset and margins. The cards are plain boxes; no model is needed to place them.

const sizes = { a: [120, 60], b: [120, 60], c: [120, 60], d: [120, 20] };
const component = new Map(Object.entries(sizes).map(([id, [w, h]]) => [id, { id, w, h }]));
const sizeOf = (/** @type {any} */ part) => (part ? { width: part.w, height: part.h } : null);

const bandLines = Object.freeze({ gap: 6, side: 3, stack: 5, edge: 2, foot: 3 });

/** The cards of `cardsAt` with the style fields the placement reads, stated or left to the fallback. */
const cardsOf = ({
  band = true,
  type = 12,
  outside = () => false,
  label = undefined,
  extra = {},
} = {}) => ({
  styles: {
    name: { size: 16 },
    edge: { line: 1.5 },
    card: {
      ...(type ? { type } : {}),
      ...(band ? { bandLines } : {}),
      ...extra,
    },
  },
  metrics: {
    spacing: { inset: 24, stub: 12, boundaryPad: 16 },
    wire: { labelPadY: 4, arrow: 8 },
  },
  label:
    label ??
    ((relation, most = 1e9) => ({
      width: Math.min(most, 40),
      height: 16,
      lines: [{ text: relation.label ?? "x" }],
      broken: most < 10,
    })),
  outside,
});

const field = Object.freeze({ width: 1000, height: 600 });
const rows = [["a"], ["b"], ["c"]];
const relations = [
  { id: "r1", from: "a", to: "b", label: "uses" },
  { id: "r2", from: "b", to: "c", label: "calls" },
];

test("a style that states no band keeps the house's air, inset and margins", () => {
  const placed = placedColumns(
    cardsOf({ band: false, type: 0 }),
    rows,
    field,
    sizeOf,
    component,
    relations,
  );
  assert.ok(placed);
  // No band: the least air and the one house edge (36 px above and below).
  assert.equal(placed.inset, 24);
  assert.equal(placed.boxes.get("a").y, (36 + (600 - 36)) / 2 - 30);
  const stated = placedColumns(cardsOf(), rows, field, sizeOf, component, relations);
  assert.ok(stated);
  // Stated: the edges are 2 and 3 names of the card's type (16 px), so the room stands a little higher.
  assert.equal(stated.boxes.get("a").y, 262);
  // Without a stated card type the rank takes the largest step first.
  assert.equal(awayOf(16, null), -16);
  assert.ok(awayOf(16, 14) < awayOf(12, 14));
});

test("aligned cards stand on the shared rows, one for each card of the column that stacks most", () => {
  const placed = placedColumns(
    cardsOf(),
    [["a", "b"], ["c"]],
    field,
    sizeOf,
    component,
    [{ id: "r1", from: "a", to: "c", label: "uses" }],
    null,
    null,
    true,
    null,
  );
  assert.ok(placed);
  assert.equal(placed.grid.count, 2);
  assert.equal(placed.grid.rowOf.get("a"), 0);
  assert.equal(placed.grid.rowOf.get("b"), 1);
  // c stands alone in its column: it takes the row nearest its own centre, the first.
  assert.equal(placed.grid.rowOf.get("c"), 0);
  const held = placedColumns(
    cardsOf(),
    [["a", "b"], ["c"]],
    field,
    sizeOf,
    component,
    [{ id: "r1", from: "a", to: "c", label: "uses" }],
    null,
    null,
    true,
    new Map([["c", 1]]),
  );
  assert.ok(held);
  assert.equal(held.grid.rowOf.get("c"), 1);
  // One card in each column: one row stands at the middle of the room the margins leave, and every card takes it.
  const single = placedColumns(
    cardsOf(),
    [["a"], ["b"]],
    field,
    sizeOf,
    component,
    [{ id: "r1", from: "a", to: "b", label: "uses" }],
    null,
    null,
    true,
    null,
  );
  assert.ok(single);
  assert.equal(single.grid.count, 1);
  assert.equal(single.grid.rowOf.get("a"), 0);
  assert.equal(single.boxes.get("a").y, Math.round((32 + 552) / 2 - 30));
});

test("aligned cards have no rows to stand on when the rows would be closer than a card and its air", () => {
  // A 60 px card over a 20 px card in a 100 px field: the two rows stand 40 px apart, nearer than the tallest card
  // plus the least air (60 + 12). Off the rows the same field still draws the figure.
  const boxes = new Map([
    ["tall", { id: "tall", w: 120, h: 60 }],
    ["short", { id: "short", w: 120, h: 20 }],
  ]);
  const sized = (/** @type {any} */ part) => (part ? { width: part.w, height: part.h } : null);
  const placed = placedColumns(
    cardsOf(),
    [["tall", "short"]],
    { width: 600, height: 200 },
    sized,
    boxes,
    [],
    null,
    null,
    true,
    null,
  );
  assert.equal(placed, null);
  const offRows = placedColumns(
    cardsOf(),
    [["tall", "short"]],
    { width: 600, height: 200 },
    sized,
    boxes,
    [],
  );
  assert.ok(offRows);
});

test("a relation on a part outside the columns does not widen a gap or hang a thread", () => {
  const placed = placedColumns(
    cardsOf({ band: false, type: 0 }),
    [["a"], ["b"]],
    field,
    sizeOf,
    component,
    [
      { id: "r1", from: "a", to: "b", label: "uses" },
      { id: "ghost-in", from: "ghost", to: "b" },
      { id: "ghost-out", from: "a", to: "ghost" },
    ],
  );
  assert.ok(placed);
  assert.equal(placed.boxes.get("b").y, placed.boxes.get("a").y);
});

test("a card whose text cannot set is not placed, nor is a figure whose field is too narrow", () => {
  const missing = (/** @type {any} */ part) =>
    part && part.id !== "b" ? { width: part.w, height: part.h } : null;
  assert.equal(
    placedColumns(cardsOf({ band: false, type: 0 }), rows, field, missing, component, relations),
    null,
  );
  const narrow = placedColumns(
    cardsOf({ band: false, type: 0 }),
    [["a"], ["b"]],
    { width: 100, height: 600 },
    sizeOf,
    component,
    relations,
  );
  assert.equal(narrow, null);
  // A label wider than the field leaves the gaps no air to give: the gap keeps its label's room and refuses.
  const long = cardsOf({
    band: false,
    type: 0,
    label: (relation, most = 1e9) => ({
      width: Math.max(300, Math.min(most, 320)),
      height: 16,
      lines: [{ text: "x" }],
      broken: most < 300,
    }),
  });
  assert.equal(
    placedColumns(long, [["a"], ["b"]], { width: 400, height: 600 }, sizeOf, component, [
      { id: "r1", from: "a", to: "b", label: "very long" },
    ]),
    null,
  );
});

test("columns and gaps already set are kept, and a single line of threads closes a column that stacks none", () => {
  const fixed = placedColumns(
    cardsOf({ band: false, type: 0 }),
    [["a"], ["b"], ["c"]],
    field,
    sizeOf,
    component,
    relations,
    [50, 300, 600],
    [100, 100],
  );
  assert.ok(fixed);
  assert.deepEqual(
    fixed.columns.map((/** @type {any} */ column) => column.x),
    [50, 300, 600],
  );
  assert.deepEqual(fixed.gaps, [100, 100]);
  // a has no relation: its thread stands in no gap, and b and c share one thread on one line with it.
  const lone = placedColumns(
    cardsOf({ band: false, type: 0 }),
    [["a"], ["b"], ["c"]],
    field,
    sizeOf,
    component,
    [{ id: "r", from: "b", to: "c", label: "calls" }],
  );
  assert.ok(lone);
  assert.equal(lone.boxes.size, 3);
});

test("a part outside the package stands in a strip below the boundary's field, not in the columns", () => {
  const outside = (/** @type {string} */ id) => id === "d";
  const placed = placedColumns(
    cardsOf({ band: false, type: 0, outside }),
    [["a"], ["d", "b"], ["c"]],
    field,
    sizeOf,
    component,
    relations,
  );
  assert.ok(placed);
  // The outside card stands at the foot of the field's room (600 less the house's 36 px edge), below the inside
  // cards that were set again in the room above its strip.
  assert.equal(placed.boxes.get("d").y, 600 - 36 - 20);
  assert.ok(placed.boxes.get("a").y + 60 <= placed.boxes.get("d").y);
});

test("two ranks whose real terms differ by rounding noise compare equal", () => {
  assert.equal(compareRanks([0.1 + 0.2, 1], [0.3, 1]), 0);
  assert.ok(compareRanks([0.3, 1], [0.1 + 0.2 + 1e-6, 1]) < 0);
  assert.ok(compareRanks([1, 2], [1, 3]) < 0);
});
