import assert from "node:assert/strict";
import test from "node:test";
import { layoutView } from "../src/layout/grid.mjs";
import { validateModel } from "../src/model/load.mjs";
import { simpleMetrics, wholeView } from "./fixtures/layout.mjs";
import { graphModel } from "./fixtures/models.mjs";

// A bus whose relations share one label writes it once (src/layout/channel-solver/options.mjs, channels.mjs): the one
// stretch of its line every relation of the bus travels is the hub's stem, from the jog to the card. The label stands
// there, on the side of the jog toward the card, never on a branch or on the jog that only some of them travel.

/**
 * A view of one hub card and two leaves sharing one label: its one label is centred on the shared stem, between the
 * hub card's edge and the jog, clear of every other wire's verticals.
 * @param {Array<[number, number, string]>} edges
 * @param {string[][]} rows
 */
function assertSharedStemLabel(edges, rows) {
  const valid = validateModel(graphModel(3, edges));
  const drawn = layoutView(wholeView(valid, rows), simpleMetrics(valid));
  // Both relations keep their words once, on one label the bus carries.
  assert.equal(drawn.labels.length, 1);
  const [label] = drawn.labels;
  assert.deepEqual(label.relations.map((/** @type {any} */ relation) => relation.id).sort(), [
    "r1",
    "r2",
  ]);
  const hub = drawn.cards.get("c1");
  assert.ok(hub);
  // The shared stem is the vertical of both relations from the jog to the hub card's edge.
  const stem = drawn.paths.find(
    (/** @type {any} */ path) =>
      path.relations.length === 2 &&
      path.points.length === 2 &&
      Math.abs(path.points[0][0] - path.points[1][0]) < 0.5 &&
      path.points.some(
        (/** @type {[number, number]} */ [, y]) =>
          Math.abs(y - hub.y) < 0.5 || Math.abs(y - (hub.y + hub.height)) < 0.5,
      ),
  );
  assert.ok(stem, "a shared stem between the jog and c1");
  const x = stem.points[0][0];
  const ys = stem.points.map((/** @type {[number, number]} */ [, y]) => y).sort((a, b) => a - b);
  const [low, high] = ys;
  const cardEdge =
    Math.abs(low - hub.y) < 0.5 || Math.abs(low - (hub.y + hub.height)) < 0.5 ? low : high;
  const jog = cardEdge === low ? high : low;
  // The label is centred on the stem, wholly between the card's edge and the jog.
  assert.ok(Math.abs(label.x + label.width / 2 - x) < 0.5, "centred on the shared stem");
  assert.ok(label.y >= Math.min(cardEdge, jog) - 0.5, "stands inside the stem's stretch");
  assert.ok(
    label.y + label.height <= Math.max(cardEdge, jog) + 0.5,
    "stands inside the stem's stretch",
  );
  // No other wire's vertical crosses the label's box.
  const crosses = drawn.paths
    .filter((/** @type {any} */ path) => path !== stem)
    .some((/** @type {any} */ path) =>
      path.points.slice(1).some((/** @type {[number, number]} */ [x2, y2], index) => {
        const [x1, y1] = path.points[index];
        if (Math.abs(x1 - x2) >= 0.5) return false;
        if (x1 <= label.x - 0.5 || x1 >= label.x + label.width + 0.5) return false;
        return (
          Math.max(Math.min(y1, y2), label.y) <
          Math.min(Math.max(y1, y2), label.y + label.height) - 0.5
        );
      }),
    );
  assert.ok(!crosses, "no branch vertical crosses the label's box");
}

test("a label shared by two relations into one card stands on the hub stem after both branches joined", () => {
  assertSharedStemLabel(
    [
      [2, 1, "mirror"],
      [3, 1, "mirror"],
    ],
    [["c2", "c3"], ["c1"]],
  );
});

test("a label shared by two relations out of one card stands on the hub stem before both branches split", () => {
  assertSharedStemLabel(
    [
      [1, 2, "mirror"],
      [1, 3, "mirror"],
    ],
    [["c1"], ["c2", "c3"]],
  );
});
