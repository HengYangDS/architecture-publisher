import assert from "node:assert/strict";
import test from "node:test";
import {
  BALANCE,
  CONTINUATION_MIN_ROWS,
  CONTINUATION_SHARE,
  DAY_SLOT_MAX,
  MATRIX_DENSITY,
  MAX_FAMILY_LANES,
  MIN_MARK_PT,
  SCALE_SPREAD,
  UNIT_WALL_MAX,
  markVisible,
  matrixAllowed,
  median,
  scaleFor,
  scalePosition,
  signedBytes,
} from "../src/plates/carrier-rules.mjs";

// The carrier pages' rules: each boundary holds on both sides.

test("a matrix is allowed only at density 0.20 and when the grid fits one page", () => {
  assert.equal(MATRIX_DENSITY, 0.2);
  assert.equal(matrixAllowed({ cells: 20, parts: 10, directories: 10, fitsOnePage: true }), true);
  assert.equal(matrixAllowed({ cells: 19, parts: 10, directories: 10, fitsOnePage: true }), false);
  assert.equal(
    matrixAllowed({ cells: 100, parts: 10, directories: 10, fitsOnePage: false }),
    false,
  );
  assert.equal(matrixAllowed({ cells: 0, parts: 10, directories: 10, fitsOnePage: true }), false);
  // ETHOS at pin 4521849: 145 of 38 × 91 is 0.0419, far below the line.
  assert.equal(matrixAllowed({ cells: 145, parts: 38, directories: 91, fitsOnePage: true }), false);
});

test("the median is the middle value or the mean of the middle two", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([]), 0);
});

test("a linear scale holds up to ten times the median; past it a square root, past a hundred a log1p", () => {
  assert.equal(SCALE_SPREAD, 10);
  assert.equal(scaleFor([10, 20, 30, 100]).kind, "linear");
  assert.equal(scaleFor([10, 20, 30, 300]).kind, "sqrt");
  assert.deepEqual(scaleFor([10, 20, 30, 300]).ticks, [0, 1, 10, 100, 300]);
  assert.equal(scaleFor(new Array(20).fill(1).concat([2000])).kind, "log1p");
  assert.equal(scaleFor([]).kind, "linear");
});

test("a position on a declared scale runs from zero to one", () => {
  assert.equal(scalePosition({ kind: "linear", max: 100 }, 50), 0.5);
  assert.ok(Math.abs(scalePosition({ kind: "sqrt", max: 100 }, 25) - 0.5) < 1e-12);
  assert.ok(Math.abs(scalePosition({ kind: "log1p", max: 99 }, 9) - 0.5) < 1e-12);
  assert.equal(scalePosition({ kind: "linear", max: 0 }, 5), 0);
});

test("a signed byte difference keeps small changes exact", () => {
  assert.equal(signedBytes(17), "+17 B");
  assert.equal(signedBytes(34), "+34 B");
  assert.equal(signedBytes(0), "0 B");
  assert.equal(signedBytes(-500), "−500 B");
  assert.equal(signedBytes(2302), "+2.3 KB");
  assert.equal(signedBytes(-12000), "−12 KB");
});

test("a non-zero mark is drawn only when it reaches the minimum length", () => {
  assert.equal(MIN_MARK_PT, 2);
  assert.equal(markVisible(4 / 200, 100), true);
  assert.equal(markVisible(1.99 / 200, 100), false);
  assert.equal(markVisible(0, 100), false);
});

test("the remaining thresholds stay one source", () => {
  assert.deepEqual(BALANCE, { blankRectangle: 0.12, blankBandPt: 96, hole: 0.4, centroid: 0.12 });
  assert.equal(UNIT_WALL_MAX, 800);
  assert.equal(CONTINUATION_SHARE, 0.5);
  assert.equal(CONTINUATION_MIN_ROWS, 6);
  assert.equal(DAY_SLOT_MAX, 5);
});

test("a linear scale's ticks cover a maximum between fifty and a hundred", () => {
  const scale = scaleFor([60, 65]);
  assert.equal(scale.kind, "linear");
  assert.deepEqual(scale.ticks, [0, 20, 40, 60]);
  assert.deepEqual(scaleFor([51, 52]).ticks, [0, 20, 40]);
});

test("a heavy tail declares a square-root or log1p scale with its ticks", () => {
  const root = scaleFor([1, 5, 5, 100]);
  assert.equal(root.kind, "sqrt");
  assert.equal(root.max, 100);
  assert.ok(root.ticks.includes(100));
  const log = scaleFor([1, 1, 1, 5000]);
  assert.equal(log.kind, "log1p");
  assert.deepEqual(log.ticks, [0, 1, 10, 100, 1000, 5000]);
});

test("the history page's band holds twelve family lanes", () => {
  assert.equal(MAX_FAMILY_LANES, 12);
});
