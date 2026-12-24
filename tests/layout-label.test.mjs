import assert from "node:assert/strict";
import test from "node:test";
import { layoutView } from "../src/layout/grid.mjs";
import { validateModel } from "../src/model/load.mjs";
import { simpleMetrics, wholeView } from "./fixtures/layout.mjs";
import { graphModel } from "./fixtures/models.mjs";

// A bus whose relations share one label writes it once (src/layout/channel-solver/options.mjs, channels.mjs): the one
// stretch of its line every relation of the bus travels is the hub's stem, from the jog to the card. The label stands
// there, after every branch has joined, never on a branch or on the jog before the last branch joins.

test("a label shared by two relations into one card stands on the hub stem after both branches joined", () => {
  const valid = validateModel(
    graphModel(3, [
      [2, 1, "mirror"],
      [3, 1, "mirror"],
    ]),
  );
  const drawn = layoutView(wholeView(valid, [["c2", "c3"], ["c1"]]), simpleMetrics(valid));
  // Both relations keep their words once, on one label the bus carries.
  assert.equal(drawn.labels.length, 1);
  const [label] = drawn.labels;
  assert.deepEqual(label.relations.map((/** @type {any} */ relation) => relation.id).sort(), [
    "r1",
    "r2",
  ]);
  const hub = drawn.cards.get("c1");
  assert.ok(hub);
  // The shared stem is the vertical of both relations from the jog to the hub card's top edge.
  const stem = drawn.paths.find(
    (/** @type {any} */ path) =>
      path.relations.length === 2 &&
      path.points.length === 2 &&
      Math.abs(path.points[0][0] - path.points[1][0]) < 0.5 &&
      Math.abs(Math.max(path.points[0][1], path.points[1][1]) - hub.y) < 0.5,
  );
  assert.ok(stem, "a shared stem into c1");
  const x = stem.points[0][0];
  const jog = Math.min(stem.points[0][1], stem.points[1][1]);
  // The label is centred on the stem, wholly between the jog and the card: after every branch has joined.
  assert.ok(Math.abs(label.x + label.width / 2 - x) < 0.5, "centred on the shared stem");
  assert.ok(label.y >= jog - 0.5, "stands after the jog");
  assert.ok(label.y + label.height <= hub.y + 0.5, "stands before the card");
});
