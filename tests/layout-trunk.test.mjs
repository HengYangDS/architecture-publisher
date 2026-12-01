import assert from "node:assert/strict";
import test from "node:test";
import { layoutView } from "../src/layout/grid.mjs";
import { measureLayout } from "../src/layout/measure.mjs";
import { mayTrunk, trunkable } from "../src/layout/placement.mjs";
import { validateModel } from "../src/model/load.mjs";
import { simpleMetrics, wholeView } from "./fixtures/layout.mjs";
import { graphModel } from "./fixtures/models.mjs";

// A trunk (src/layout/placement.mjs, channels.mjs): where at least three relations that no bus takes enter one card
// from one side, those from its adjacent row, two or more of one status, run on one trunk with one arrowhead into the
// card, each relation's label on its own branch, all on one label row; a relation from a row further on that side
// joins the trunk where its corridor reaches the card's channel; and where the labels cannot stand clear of one
// another and of the other branches, the trunk has no way across. Labels side by side keep the medium's join apart,
// or its label gap where it sets none.

/** Three relations of different labels into `c1` from the row above it. */
const HUB = graphModel(4, [
  [2, 1, "reads"],
  [3, 1, "writes"],
  [4, 1, "checks"],
]);

/** A view of a model in the tiers given, laid out with the font-free metrics and any of them replaced. */
function layout(model, tiers, more = {}) {
  const valid = validateModel(model);
  return layoutView(wholeView(valid, tiers), { ...simpleMetrics(valid), ...more });
}

/** The arrowheads drawn into the top edge of a card, or with `below` into its bottom edge. */
const into = (/** @type {any} */ drawn, /** @type {string} */ id, below = false) => {
  const card = drawn.cards.get(id);
  const edge = below ? card.y + card.height : card.y;
  return drawn.arrows.filter(
    (/** @type {any} */ arrow) =>
      arrow.x >= card.x && arrow.x <= card.x + card.width && Math.abs(arrow.y - edge) < 1,
  );
};

/** A graph model whose relations, `[from, to, label, status]`, may each state a status. */
const statusModel = (/** @type {number} */ count, /** @type {any[][]} */ edges) => {
  const model = graphModel(count, edges);
  edges.forEach(([, , , status], index) => {
    if (status) Object.assign(model.relations[index], { status });
  });
  return model;
};

/** The ids of the relations a mark is drawn for. */
const idsOf = (/** @type {any} */ mark) => mark.relations.map(({ id }) => id).sort();

test("three relations into one card from its adjacent row run on one trunk, one arrowhead and a label on each branch", () => {
  const tiers = [["c2", "c3", "c4"], ["c1"]];
  const plain = layout(HUB, tiers);
  assert.equal(plain.trunked, undefined);
  assert.equal(into(plain, "c1").length, 3);
  const trunked = layout(HUB, tiers, { trunked: true });
  assert.equal(trunked.trunked, true);
  // A branch and the bar or stem it leaves are one relation's marks: none crosses or continues another.
  assert.deepEqual([trunked.measures.crossings, trunked.measures.routes], [0, 0]);
  const [head] = into(trunked, "c1");
  assert.equal(into(trunked, "c1").length, 1);
  assert.deepEqual(idsOf(head), ["r1", "r2", "r3"]);
  // Each label is its own relation's, and all stand on one row.
  assert.deepEqual(trunked.labels.map(idsOf).flat().sort(), ["r1", "r2", "r3"]);
  assert.ok(trunked.labels.every((/** @type {any} */ label) => label.relations.length === 1));
  assert.equal(new Set(trunked.labels.map((/** @type {any} */ label) => label.y)).size, 1);
  // Two relations into one card keep their own wires.
  const two = layout(
    graphModel(3, [
      [2, 1, "reads"],
      [3, 1, "writes"],
    ]),
    [["c2", "c3"], ["c1"]],
    { trunked: true },
  );
  assert.equal(two.trunked, undefined);
  assert.equal(into(two, "c1").length, 2);
});

test("a trunk whose labels cannot stand side by side has no way across, and the plain wires stand", () => {
  // Each label wider than the pitch of the cards it comes from.
  const wide = (/** @type {any} */ relation, maxWidth = 420) => ({
    width: Math.min(maxWidth, 420),
    height: 27,
    lines: [{ text: relation.label, role: /** @type {const} */ ("label") }],
  });
  const tiers = [["c2", "c3", "c4"], ["c1"]];
  assert.throws(() => layout(HUB, tiers, { trunked: true, label: wide }), {
    code: "layout_channel_unroutable",
  });
  const plain = layout(HUB, tiers, { label: wide });
  assert.equal(into(plain, "c1").length, 3);
  assert.equal(plain.labels.length, 3);
});

test("a relation from a further row on the trunk's side joins it where its corridor reaches the card's channel", () => {
  const drawn = layout(HUB, [["c4"], ["c2", "c3"], ["c1"]], { trunked: true });
  assert.equal(drawn.trunked, true);
  const heads = into(drawn, "c1");
  assert.equal(heads.length, 1);
  // The one arrowhead and the trunk's stem carry the long relation r3 with the two from the adjacent row.
  assert.deepEqual(idsOf(heads[0]), ["r1", "r2", "r3"]);
  assert.ok(drawn.paths.some((/** @type {any} */ path) => idsOf(path).join() === "r1,r2,r3"));
  // No arrowhead is drawn for r3 alone, and its label stands once.
  assert.ok(drawn.arrows.every((/** @type {any} */ arrow) => idsOf(arrow).join() !== "r3"));
  assert.equal(
    drawn.labels.filter((/** @type {any} */ label) => idsOf(label).join() === "r3").length,
    1,
  );
});

test("a trunk's labels side by side keep the join apart where the medium sets one, and the label gap where it does not", () => {
  const { spacing } = simpleMetrics(validateModel(HUB));
  const tiers = [["c2", "c3", "c4"], ["c1"]];
  // Labels 320 px wide, under the cards' pitch (344 px with the font-free metrics), stand 24 px apart, more than the
  // label gap and less than the join.
  const label = (/** @type {any} */ relation) => ({
    width: 320,
    height: 27,
    lines: [{ text: relation.label, role: /** @type {const} */ ("label") }],
  });
  assert.throws(() => layout(HUB, tiers, { trunked: true, label }), {
    code: "layout_channel_unroutable",
  });
  const drawn = layout(HUB, tiers, {
    trunked: true,
    label,
    spacing: { ...spacing, join: undefined },
  });
  assert.equal(drawn.trunked, true);
  // Labels of one width: the distance between two neighbours' places, less that width, is the gap between them.
  const xs = drawn.labels.map((/** @type {any} */ one) => one.x).sort((a, b) => a - b);
  const gaps = xs.slice(1).map((x, index) => x - xs[index] - 320);
  assert.ok(
    gaps.every((gap) => gap >= spacing.labelGap && gap < spacing.join),
    `${gaps}`,
  );
});

test("a relation from a further row puts its label where no more labels stand than on a trunk's branches", () => {
  // Two relations run on a trunk into c1, and a third of their status comes from two rows up through the column gap
  // beside c3; the channel above the trunk's row holds two labels, as many as the trunk's branches, and is nearer the
  // third's source, so its label stands there. On its branch in the trunk's channel it would stand closer than the
  // join to the labels beside it, and the trunk would have no way across.
  const long = (/** @type {string} */ word) => `${word} every entry`;
  const drawn = layout(
    graphModel(6, [
      [2, 1, long("reads")],
      [3, 1, long("writes")],
      [4, 1, long("checks")],
      [5, 2, "calls"],
      [6, 2, "runs"],
    ]),
    [["c4", "c5", "c6"], ["c2", "c3"], ["c1"]],
    { trunked: true },
  );
  assert.equal(drawn.trunked, true);
  const heads = into(drawn, "c1");
  assert.deepEqual(heads.map(idsOf), [["r1", "r2", "r3"]]);
  const [label] = drawn.labels.filter((/** @type {any} */ one) => idsOf(one).join() === "r3");
  assert.ok(label.y + label.height < drawn.cards.get("c2").y, `${label.y}`);
});

test("a trunk takes two or more relations of one status, from one side, that no bus takes", () => {
  const trunks = (/** @type {any} */ model, /** @type {string[][]} */ tiers) =>
    layout(model, tiers, { trunked: true });
  const three = [["c2", "c3", "c4"], ["c1"]];
  // Two planned relations with a third of no status, from two rows up: the two run on one trunk, the third on its own
  // wire into the card.
  const two = trunks(
    statusModel(4, [
      [2, 1, "reads", "planned"],
      [3, 1, "writes", "planned"],
      [4, 1, "checks"],
    ]),
    [["c4"], ["c2", "c3"], ["c1"]],
  );
  assert.equal(two.trunked, true);
  assert.deepEqual(into(two, "c1").map(idsOf).sort(), [["r1", "r2"], ["r3"]]);
  // Three of three statuses: no trunk.
  const mixed = trunks(
    statusModel(4, [
      [2, 1, "reads", "planned"],
      [3, 1, "writes", "retired"],
      [4, 1, "checks"],
    ]),
    three,
  );
  assert.equal(mixed.trunked, undefined);
  assert.equal(into(mixed, "c1").length, 3);
  // Two of one label run on a bus, which leaves one relation for a trunk: no trunk.
  const bus = trunks(
    graphModel(4, [
      [2, 1, "reads"],
      [3, 1, "reads"],
      [4, 1, "checks"],
    ]),
    three,
  );
  assert.equal(bus.trunked, undefined);
  // Two from the row above and two from the row below: no side has three, and no trunk forms.
  const sides = [["c2", "c3"], ["c1"], ["c4", "c5"]];
  const split = trunks(
    graphModel(5, [
      [2, 1, "reads"],
      [3, 1, "writes"],
      [4, 1, "checks"],
      [5, 1, "lists"],
    ]),
    sides,
  );
  assert.equal(split.trunked, undefined);
  assert.equal(into(split, "c1").length + into(split, "c1", true).length, 4);
  // A card that relates to itself takes no trunk for it, and one entered by two relations and itself may take none.
  const self = [
    { from: "c2", to: "c1" },
    { from: "c3", to: "c1" },
    { from: "c1", to: "c1" },
  ];
  assert.equal(mayTrunk(self), false);
  assert.equal(
    trunkable(three, [
      ...self.map((relation, index) => ({ ...relation, id: `r${index}`, label: `l${index}` })),
    ]),
    false,
  );
});

test("a trunk into a card from the row below enters the card's bottom edge by one arrowhead", () => {
  const drawn = layout(HUB, [["c1"], ["c2", "c3", "c4"]], { trunked: true });
  assert.equal(drawn.trunked, true);
  assert.equal(into(drawn, "c1").length, 0);
  const heads = into(drawn, "c1", true);
  assert.equal(heads.length, 1);
  assert.deepEqual(idsOf(heads[0]), ["r1", "r2", "r3"]);
  assert.equal(new Set(drawn.labels.map((/** @type {any} */ label) => label.y)).size, 1);
});

test("the route measure takes two marks of different relations for two relations' marks unless a trunk ties them", () => {
  // A path drawn for r1 and r2 and a path drawn for r1 alone that crosses it: no trunk ties them, so they cross.
  const relation = (/** @type {string} */ id) => ({ id });
  const crossing = (/** @type {any} */ more = {}) =>
    measureLayout({
      cards: new Map(),
      paths: [
        {
          relations: [relation("r1"), relation("r2")],
          points: [
            [0, 50],
            [100, 50],
          ],
          ...more.bar,
        },
        {
          relations: [relation("r1")],
          points: [
            [50, 0],
            [50, 100],
          ],
          ...more.branch,
        },
      ],
      labels: [],
      boundary: null,
    }).crossings;
  assert.equal(crossing(), 1);
  // The bar of a trunk and a branch of it are one relation's marks.
  assert.equal(crossing({ bar: { trunk: "c1|bottom|" }, branch: { branch: "c1|bottom|" } }), 0);
});
