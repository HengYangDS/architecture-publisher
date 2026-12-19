import assert from "node:assert/strict";
import test from "node:test";
import { wireColumns } from "../src/poster/compose/wire-columns.mjs";

// The search holds one wire to a side pair and draws the figure again to price the exchange (`heldSearch`,
// columns.mjs). The pair was once accepted and ignored, and every held run drew the figure it started from; this
// fixture is the least sheet that shows a held pair drawn: two cards in two columns, one wire.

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

const drawn = (/** @type {{ [id: string]: [string, string] } | null} */ forced) =>
  wireColumns(CARDS, PLACEMENT, RELATIONS, FIELD, "sheet", 40, true, true, forced);

/** The side of a box a point stands on. */
const sideOf = (/** @type {number[]} */ [x, y], /** @type {any} */ box) =>
  Math.abs(x - box.x) < 0.5
    ? "left"
    : Math.abs(x - box.x - box.width) < 0.5
      ? "right"
      : Math.abs(y - box.y) < 0.5
        ? "top"
        : Math.abs(y - box.y - box.height) < 0.5
          ? "bottom"
          : "none";

const endsOf = (/** @type {any} */ layout) => {
  const [{ points }] = layout.paths;
  return [sideOf(points[0], BOXES.get("a")), sideOf(points.at(-1), BOXES.get("b"))];
};

test("a wire held to a side pair leaves and enters by that pair, and every pair it may take is drawn", () => {
  const free = drawn(null);
  assert.ok(free, "the sheet is not wired");
  const [{ picks, chosen }] = free.sides;
  assert.deepEqual(endsOf(free), [picks[chosen].out, picks[chosen].in]);
  assert.ok(picks.length > 1, "the fixture offers the wire one pair only");
  for (const pick of picks) {
    const held = drawn({ r: [pick.out, pick.in] });
    assert.ok(held, `the sheet is not wired with ${pick.out} to ${pick.in} held`);
    assert.deepEqual(endsOf(held), [pick.out, pick.in]);
  }
});

// A wire's row may lie beyond both its cards: `landing` stands a row over `catalog` in the next column and `cli` over
// `catalog` in its own, so the row is the track between the two rows. The wire then leaves by the top that faces
// the track and enters by the foot that faces it, two turns; entering by the side that faces its source took a
// third, a step down in the gap (every wire of three turns on the ten ETHOS sheets of 2026-12-16 was drawn so).
test("a wire whose row lies beyond both its cards leaves and enters by the top and the foot that face it", () => {
  const boxes = new Map([
    ["cli", { x: 48, y: 54, width: 288, height: 90 }],
    ["catalog", { x: 48, y: 299, width: 288, height: 90 }],
    ["landing", { x: 716, y: 54, width: 288, height: 90 }],
  ]);
  const placement = {
    columns: [
      { x: 48, width: 288, members: [{ id: "cli" }, { id: "catalog" }] },
      { x: 716, width: 288, members: [{ id: "landing" }] },
    ],
    boxes,
    gaps: [380],
  };
  const relations = [{ id: "r", from: "catalog", to: "landing", label: "runs" }];
  const layout = wireColumns(CARDS, placement, relations, FIELD, "sheet", 40, true, true, null);
  assert.ok(layout, "the sheet is not wired");
  const [{ points }] = layout.paths;
  assert.deepEqual(
    [sideOf(points[0], boxes.get("catalog")), sideOf(points.at(-1), boxes.get("landing"))],
    ["top", "bottom"],
  );
  assert.equal(
    points.length,
    4,
    `the wire turns ${points.length - 2} times: ${JSON.stringify(points)}`,
  );
  const [{ picks, chosen }] = layout.sides;
  assert.equal(picks[chosen].turns, 2);
  // The pair it had before is still offered, at the turns it really takes.
  assert.equal(picks.find((pick) => pick.out === "top" && pick.in === "left")?.turns, 3);
});

test("a pin to a pair the figure does not offer is ignored, and the sides report the pair drawn", () => {
  const free = drawn(null);
  const [{ picks, chosen }] = free.sides;
  assert.ok(!picks.some((pick) => pick.out === "top" && pick.in === "left"));
  const held = drawn({ r: ["top", "left"] });
  assert.ok(held, "the sheet is not wired with an unoffered pair held");
  const [entry] = held.sides;
  assert.deepEqual(entry.pair, [entry.picks[entry.chosen].out, entry.picks[entry.chosen].in]);
  assert.deepEqual(endsOf(held), entry.pair);
  assert.deepEqual(endsOf(held), [picks[chosen].out, picks[chosen].in]);
});
