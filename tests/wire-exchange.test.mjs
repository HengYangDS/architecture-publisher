import assert from "node:assert/strict";
import test from "node:test";
import { settleOrders } from "../src/poster/compose/wire-columns/exchange.mjs";

// The exchange's two later steps on the least sheets that show them (exchange.mjs), both read from the ETHOS status
// sheet of 2026-12-16: two wires that cross each other until they trade a port and a track at once, and a wire that
// steps aside between two level runs because one end stands at its side's middle and the other at a third.

const box = (/** @type {number} */ x, /** @type {number} */ y) => ({
  x,
  y,
  width: 288,
  height: 90,
});
const wire = (
  /** @type {string} */ from,
  /** @type {string} */ to,
  /** @type {number[][]} */ points,
) => ({ relations: [{ id: `${from}-${to}`, from, to }], points });

/** How many times the wires of a drawing cross one another. */
function crossingsOf(/** @type {Array<{ points: number[][] }>} */ paths) {
  const stretches = paths.map(({ points }) => points.slice(1).map((q, at) => [points[at], q]));
  const upright = (/** @type {number[][]} */ [p, q]) => Math.abs(p[0] - q[0]) < 0.5;
  let count = 0;
  for (let one = 0; one < stretches.length; one += 1)
    for (let other = one + 1; other < stretches.length; other += 1)
      for (const s of stretches[one])
        for (const t of stretches[other]) {
          if (upright(s) === upright(t)) continue;
          const [v, h] = upright(s) ? [s, t] : [t, s];
          const [x, y] = [v[0][0], h[0][1]];
          if (
            y > Math.min(v[0][1], v[1][1]) &&
            y < Math.max(v[0][1], v[1][1]) &&
            x > Math.min(h[0][0], h[1][0]) &&
            x < Math.max(h[0][0], h[1][0])
          )
            count += 1;
        }
  return count;
}

test("two wires that leave one top and cross each other trade their ports and their tracks at once", () => {
  // The wire to the nearer card left by the port further along and ran under the other's track: each trade alone
  // leaves them crossing, the port's twice.
  const boxes = new Map([
    ["source", box(48, 299)],
    ["over", box(48, 54)],
    ["near", box(716, 54)],
    ["far", box(1383, 54)],
  ]);
  const paths = [
    wire("source", "near", [
      [288, 299],
      [288, 233],
      [384, 233],
      [384, 99],
      [716, 99],
    ]),
    wire("source", "far", [
      [240, 299],
      [240, 193],
      [1431, 193],
      [1431, 144],
    ]),
  ];
  assert.equal(crossingsOf(paths), 1);
  settleOrders(
    paths,
    boxes,
    [
      { left: 336, right: 716 },
      { left: 1004, right: 1383 },
    ],
    24,
  );
  assert.equal(crossingsOf(paths), 0);
  assert.deepEqual(
    paths.map(({ points }) => [points[0][0], points[1][1]]),
    [
      [240, 193],
      [288, 233],
    ],
  );
});

test("a wire that steps between two level runs is drawn straight, the port of the side that carries it alone moving", () => {
  const boxes = new Map([
    ["above", box(716, 543)],
    ["left", box(716, 788)],
    ["right", box(1383, 788)],
  ]);
  const paths = [
    wire("left", "right", [
      [1004, 833],
      [1052, 833],
      [1052, 848],
      [1383, 848],
    ]),
    wire("above", "right", [
      [932, 633],
      [932, 739],
      [1335, 739],
      [1335, 818],
      [1383, 818],
    ]),
  ];
  settleOrders(paths, boxes, [{ left: 1004, right: 1383 }], 24);
  // The side that carries two wires keeps its even share, and the wire that turns to reach its row keeps its turns.
  assert.deepEqual(paths[0].points, [
    [1004, 848],
    [1383, 848],
  ]);
  assert.equal(paths[1].points.length, 5);
});

test("a step is kept where neither port can stand level with the other on its own side", () => {
  // Two cards 60 px apart in height: the level of either end lies off the other card's side, a wire's room in.
  const boxes = new Map([
    ["left", box(100, 500)],
    ["right", box(1300, 440)],
  ]);
  const paths = [
    wire("left", "right", [
      [388, 545],
      [700, 545],
      [700, 485],
      [1300, 485],
    ]),
  ];
  const before = paths[0].points.map((point) => [...point]);
  settleOrders(paths, boxes, [{ left: 388, right: 1300 }], 24);
  assert.deepEqual(paths[0].points, before);
});
