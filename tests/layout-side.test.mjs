import assert from "node:assert/strict";
import test from "node:test";
import { sidesOf, standSides } from "../src/layout/fill.mjs";
import { Refusal } from "../src/refusal.mjs";

// The side card (src/layout/fill.mjs): which lone outside card of a figure's first or last column its rule stands on
// its side, and how the card then stands the figure's height, its wires cut where they reach it. The side card drawn
// in a whole figure is tested with the rest of the fill (layout-fill.test.mjs).

/** Relations `[from, to]` between named cards. */
const between = (/** @type {Array<[string, string]>} */ pairs) =>
  pairs.map(([from, to]) => ({ from, to }));

test("a lone outside card of the first or last column that two cards and half the nearest column relate to stands on its side", () => {
  // Places are in half columns: x stands two columns beyond b, d and f, its nearest column.
  const rows = [
    ["a", "b", "x"],
    ["c", "d"],
    ["e", "f"],
  ];
  const position = new Map([
    ["a", 0],
    ["b", 2],
    ["x", 6],
    ["c", 0],
    ["d", 2],
    ["e", 0],
    ["f", 2],
  ]);
  const kinds = { outside: (id) => id === "x", spans: (id) => id === "x" };
  const sides = (relations, more = {}) =>
    sidesOf(
      rows,
      more.position ?? position,
      between(relations),
      { ...kinds, ...more.kinds },
      more.bands ?? [],
    );
  // Two of its column's three cards relate to it, either way.
  assert.deepEqual(
    sides([
      ["b", "x"],
      ["x", "d"],
    ]),
    ["x"],
  );
  // Exactly half its nearest column: b of b and d, f having moved to the first column, and e beyond it.
  const halved = new Map([...position, ["f", 0]]);
  assert.deepEqual(
    sides(
      [
        ["b", "x"],
        ["e", "x"],
      ],
      { position: halved },
    ),
    ["x"],
  );
  // One card relates to it; or two do, but only one of its column's three.
  assert.deepEqual(sides([["b", "x"]]), []);
  // One card relates to it, though that is the whole of its column, as on the Chinese ETHOS plate of intent.
  const alone = new Map([
    ["a", 0],
    ["b", 2],
    ["x", 6],
    ["c", 0],
  ]);
  assert.deepEqual(sidesOf([["a", "b", "x"], ["c"]], alone, between([["b", "x"]]), kinds, []), []);
  assert.deepEqual(
    sides([
      ["a", "x"],
      ["b", "x"],
    ]),
    [],
  );
  const wired = /** @type {Array<[string, string]>} */ ([
    ["b", "x"],
    ["d", "x"],
  ]);
  // An actor, whose kind may not span the figure; a part of the system; a card drawn as a band; a card within a
  // column of another: none stands on its side.
  assert.deepEqual(sides(wired, { kinds: { spans: () => false } }), []);
  assert.deepEqual(sides(wired, { kinds: { outside: () => false } }), []);
  assert.deepEqual(sides(wired, { bands: ["x"] }), []);
  assert.deepEqual(sides(wired, { position: new Map([...position, ["x", 3]]) }), []);
  // A figure of one row has no height to stand a card in.
  assert.deepEqual(sidesOf([["b", "x"]], position, between(wired), kinds, []), []);
});

/**
 * A figure of three cards for standing `x` on its side: `x` at the left of rows from 0 to 250, `a` and `b` to its
 * right, one above the other, and the wires and heads given, within the boundary's edges given.
 * @param {Array<{ id: string, points: number[][], to?: string }>} wires each from `a`, into `x` unless said otherwise
 * @param {[number, number] | null} [frame]
 */
function standing(wires, frame = null) {
  const cards = new Map([
    ["x", { x: 0, y: 0, width: 100, height: 50 }],
    ["a", { x: 300, y: 0, width: 100, height: 50 }],
    ["b", { x: 300, y: 200, width: 100, height: 50 }],
  ]);
  const relation = (/** @type {string} */ id, to = "x") => ({ id, from: "a", to });
  const paths = wires.map(({ id, points, to }) => ({ relations: [relation(id, to)], points }));
  const arrows = wires.map(({ id, points, to }) => {
    const [x, y] = /** @type {number[]} */ (points.at(-1));
    return { relations: [relation(id, to)], x, y, direction: "up" };
  });
  const figure = { cards, paths, arrows, top: 0, bottom: 250, frame };
  standSides(["x"], figure);
  return figure;
}

/** The code a side card standing with the wires given is refused with, or null where it stands. */
function refused(
  /** @type {Array<{ id: string, points: number[][], to?: string }>} */ wires,
  /** @type {[number, number] | null} */ frame = null,
) {
  try {
    standing(wires, frame);
  } catch (error) {
    if (error instanceof Refusal) return error.code;
    throw error;
  }
  return null;
}

test("a side card stands from the top to the foot given, each wire cut where it reaches it and its head moved there", () => {
  // A wire that entered x's foot from below now meets its inner side, where it first reaches the taller card.
  const { cards, paths, arrows } = standing([
    {
      id: "r1",
      points: [
        [350, 225],
        [50, 225],
        [50, 50],
      ],
    },
  ]);
  assert.deepEqual(cards.get("x"), { x: 0, y: 0, width: 100, height: 250 });
  assert.deepEqual(paths[0].points, [
    [350, 225],
    [100, 225],
  ]);
  assert.deepEqual([arrows[0].x, arrows[0].y, arrows[0].direction], [100, 225, "left"]);
});

test("a side card whose wire would run back into it or leave it by its outer side, or that would cross the boundary, is not drawn", () => {
  const one = (/** @type {number[][]} */ points) => refused([{ id: "r1", points }]);
  // Out from x at its inner side, along and back into it lower down.
  assert.equal(
    one([
      [350, 25],
      [150, 25],
      [150, 100],
      [50, 100],
      [50, 150],
      [150, 150],
      [150, 225],
      [50, 225],
    ]),
    "layout_untidy",
  );
  // Out by its left side, away from every other card.
  assert.equal(
    one([
      [50, 225],
      [-20, 225],
      [-20, 300],
    ]),
    "layout_untidy",
  );
  // A boundary whose edges reach over it.
  const wire = {
    id: "r1",
    points: [
      [350, 225],
      [50, 225],
      [50, 50],
    ],
  };
  assert.equal(refused([wire], [-10, 500]), "layout_untidy");
  assert.equal(refused([wire], [200, 500]), null);
  // A stretch of a wire wholly within the card, as the router draws a wire row by row, is dropped and refuses nothing.
  assert.equal(
    one([
      [20, 40],
      [20, 60],
    ]),
    null,
  );
});

test("a side card that a wire would run through, its own or another card's, is not drawn", () => {
  // Its own wire from a lane beyond its outer side: out from a, across it, down and in at its foot.
  assert.equal(
    refused([
      {
        id: "r1",
        points: [
          [350, 125],
          [-20, 125],
          [-20, 260],
          [50, 260],
          [50, 250],
        ],
      },
    ]),
    "layout_untidy",
  );
  // A wire from a to b in a lane beyond it, which crosses it twice.
  assert.equal(
    refused([
      {
        id: "r1",
        to: "b",
        points: [
          [350, 50],
          [350, 60],
          [-20, 60],
          [-20, 190],
          [350, 190],
          [350, 200],
        ],
      },
    ]),
    "layout_untidy",
  );
  // A wire from a to b that runs beside it, along its inner edge and no further, does not.
  assert.equal(
    refused([
      {
        id: "r1",
        to: "b",
        points: [
          [350, 50],
          [350, 60],
          [100, 60],
          [100, 190],
          [350, 190],
          [350, 200],
        ],
      },
    ]),
    null,
  );
});
