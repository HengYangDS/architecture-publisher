import assert from "node:assert/strict";
import test from "node:test";
import { labelSet, wireColumns } from "../src/poster/compose/wire-columns.mjs";
import { rowsOf } from "../src/poster/compose/wire-columns/rows.mjs";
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

test("a label is set on at most two lines, never the third a two-line label would allow", () => {
  // A text 180 wide sets on two lines at the widest label (100) and on three at a third of it.
  const cards = {
    label: (/** @type {any} */ _relation, /** @type {number} */ most = 100) => {
      const width = Math.min(most, 100);
      const count = Math.max(1, Math.ceil(180 / width));
      return {
        width,
        lines: Array.from({ length: count }, () => ({ text: "x", role: "label" })),
        broken: false,
      };
    },
  };
  const set = labelSet(cards, { id: "r", from: "a", to: "b", label: "one two three" });
  assert.equal(set.lines.length, 2);
  assert.ok(set.width >= 90, `set at ${set.width}`);
});

test("a relation from a part to itself is not wired through its card", () => {
  const cards = Object.freeze({
    metrics: {
      wire: { arrow: 8, labelPadX: 4, labelPadY: 2 },
      spacing: { separation: 12, boundaryHead: 24, boundaryPad: 16 },
    },
    label: () => ({ width: 40, height: 16, lines: [], broken: false }),
    outside: () => false,
  });
  const boxes = new Map([["a", { x: 100, y: 100, width: 240, height: 90 }]]);
  const placement = {
    columns: [{ x: 100, width: 240, members: [{ id: "a" }] }],
    boxes,
    gaps: [],
  };
  const layout = wireColumns(
    cards,
    placement,
    [{ id: "r", from: "a", to: "a", label: "loops" }],
    { width: 1200, height: 800 },
    "sheet",
    40,
    true,
    true,
    null,
  );
  assert.ok(layout, "the sheet is not wired");
  assert.deepEqual(layout.paths, []);
});

test("wires ordered by span are ordered by the span their chosen entry side gives", () => {
  const boxes = new Map([
    ["a", { x: 100, y: 400, width: 240, height: 90 }],
    ["b", { x: 760, y: 100, width: 240, height: 90 }],
    ["c", { x: 760, y: 400, width: 240, height: 90 }],
  ]);
  const plan = (
    /** @type {string} */ id,
    /** @type {string} */ to,
    /** @type {string} */ entrySide,
  ) => ({
    relation: { id, from: "a", to },
    forward: true,
    a: boxes.get("a"),
    b: boxes.get(to),
    entrySide,
    exitSide: "right",
  });
  // The left-entry wire is listed first and has the shorter span once the top-entry wire takes its foot's face.
  const plans = [plan("short", "c", "left"), plan("long", "b", "top")];
  const order = [];
  rowsOf({
    PAD: 8,
    SEP: 12,
    boxes,
    cardsBottom: 600,
    cardsTop: 60,
    clearBands: () => [[80, 520]],
    labelOf: () => ({ width: 0, height: 0, ring: 0 }),
    midOf: (/** @type {string} */ id) => {
      const box = boxes.get(id);
      return box.y + box.height / 2;
    },
    plans,
    sidesOf: () => [{ row: 90, side: "left" }],
    trackFor: (
      /** @type {number} */ _want,
      /** @type {number} */ _x1,
      /** @type {number} */ _x2,
      /** @type {number[][]} */ _ranges,
      /** @type {string} */ id,
    ) => {
      order.push(id);
      return 200;
    },
    widest: 40,
  });
  assert.deepEqual(order, ["long", "short"]);
});
