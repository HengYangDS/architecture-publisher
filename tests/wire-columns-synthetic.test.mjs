import assert from "node:assert/strict";
import test from "node:test";
import { wireColumns } from "../src/poster/compose/wire-columns.mjs";
import { settleOrders } from "../src/poster/compose/wire-columns/exchange.mjs";

// The column wiring's edges on synthetic sheets: a relation with no label, a label no width sets, a relation to a part
// the placement does not hold, and the exchange's straightening on a wire whose card or side is unknown.

const CARDS = Object.freeze({
  metrics: {
    wire: { arrow: 8, labelPadX: 4, labelPadY: 2 },
    spacing: { separation: 12, boundaryHead: 24, boundaryPad: 16 },
  },
  label: () => ({ width: 40, height: 16, lines: [], broken: false }),
  outside: () => false,
});
const FIELD = Object.freeze({ width: 1200, height: 800 });
const BOXES = new Map([
  ["a", { x: 100, y: 100, width: 240, height: 90 }],
  ["b", { x: 760, y: 500, width: 240, height: 90 }],
]);
const PLACEMENT = Object.freeze({
  columns: [
    { x: 100, width: 240, members: [{ id: "a" }] },
    { x: 760, width: 240, members: [{ id: "b" }] },
  ],
  boxes: BOXES,
  gaps: [420],
});
const RELATIONS = [{ id: "r", from: "a", to: "b", label: "uses" }];

test("a relation with no label is drawn and needs no label placed", () => {
  const layout = wireColumns(
    CARDS,
    PLACEMENT,
    [{ id: "r", from: "a", to: "b" }],
    FIELD,
    "sheet",
    40,
  );
  assert.ok(layout);
  assert.equal(layout.paths.length, 1);
  assert.deepEqual(layout.labels, []);
  assert.deepEqual(layout.unplaced, []);
});

test("a label that no width sets refuses the figure", () => {
  const unbreakable = Object.freeze({
    ...CARDS,
    label: (relation, most = 1e9) => ({
      width: Math.min(most, 40),
      height: 16,
      lines: [{ text: "x" }],
      broken: true,
    }),
  });
  assert.equal(wireColumns(unbreakable, PLACEMENT, RELATIONS, FIELD, "sheet", 40), null);
});

test("a relation to a part the placement does not hold is left out of the wires", () => {
  const layout = wireColumns(
    CARDS,
    PLACEMENT,
    [
      { id: "r", from: "a", to: "b", label: "uses" },
      { id: "ghost", from: "a", to: "nowhere", label: "calls" },
    ],
    FIELD,
    "sheet",
    40,
  );
  assert.ok(layout);
  assert.equal(layout.paths.length, 1);
});

test("a wire whose card or side is not in the boxes is left where it stands", () => {
  const boxes = new Map([["a", { x: 100, y: 100, width: 100, height: 80 }]]);
  const paths = [
    {
      relations: [{ id: "r1", from: "ghost", to: "gone" }],
      points: [
        [10, 10],
        [10, 40],
        [60, 40],
      ],
    },
    {
      relations: [{ id: "r2", from: "a", to: "gone" }],
      points: [
        [50, 40],
        [50, 20],
        [100, 20],
      ],
    },
  ];
  const before = paths.map(({ points }) => points.map((point) => [...point]));
  settleOrders(paths, boxes, [{ left: 220, right: 500 }], 24);
  assert.deepEqual(
    paths.map(({ points }) => points),
    before,
  );
});

test("a step beside a top port is drawn straight by moving the port across the card's top", () => {
  const boxes = new Map([["top", { x: 100, y: 200, width: 200, height: 100 }]]);
  const paths = [
    {
      relations: [{ id: "r", from: "top", to: "far" }],
      points: [
        [200, 200],
        [200, 160],
        [250, 160],
        [250, 50],
      ],
    },
  ];
  settleOrders(paths, boxes, [{ left: 300, right: 600 }], 24);
  assert.deepEqual(paths[0].points, [
    [250, 200],
    [250, 50],
  ]);
});

test("a wire whose step is not square to its side is left as drawn", () => {
  const boxes = new Map([["a", { x: 100, y: 100, width: 200, height: 100 }]]);
  const paths = [
    {
      relations: [{ id: "r", from: "a", to: "far" }],
      points: [
        [100, 150],
        [100, 130],
        [80, 130],
        [80, 60],
      ],
    },
  ];
  const before = paths[0].points.map((point) => [...point]);
  settleOrders(paths, boxes, [{ left: 300, right: 600 }], 24);
  assert.deepEqual(paths[0].points, before);
});
