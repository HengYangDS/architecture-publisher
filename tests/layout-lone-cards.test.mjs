import assert from "node:assert/strict";
import test from "node:test";
import { lonesMoved } from "../src/layout/rows.mjs";

// A lone card set in a neighbouring row (src/layout/rows.mjs): a card alone in its row is offered in the row above or
// below, where that row stays within the limit, the row it leaves dropped; one card, then another of what that leaves,
// fewest moves first, each set of rows once whatever the order of its cards within a row.

/** Rows of the ids given, from the top. */
const rowsOf = (/** @type {string[][]} */ members) =>
  members.map((ids, index) => ({ id: `row-${index + 1}`, label: null, members: ids }));

/** Each set of rows by its cards, each row's cards sorted. */
const setsOf = (/** @type {Array<{ rows: Array<{ members: string[] }> }>} */ sets) =>
  sets.map(({ rows }) => rows.map(({ members }) => members.toSorted()));

const relations = (/** @type {Array<[string, string]>} */ pairs) =>
  pairs.map(([from, to]) => ({ from, to }));

test("a lone card is set in the row above or below it, fewest moves first, each set of rows once", () => {
  // A caller over three parts and a store under two of them: either lone card joins the row of three, then both do.
  const rows = rowsOf([["a"], ["b", "c", "d"], ["e"]]);
  const moved = lonesMoved(
    rows,
    relations([
      ["a", "b"],
      ["a", "c"],
      ["b", "e"],
      ["c", "e"],
    ]),
    6,
  );
  assert.deepEqual(setsOf(moved), [
    [["a", "b", "c", "d"], ["e"]],
    [["a"], ["b", "c", "d", "e"]],
    [["a", "b", "c", "d", "e"]],
  ]);
  // The rows the engine drew are not among them, and the rows given are left as they were.
  assert.deepEqual(rows[1].members, ["b", "c", "d"]);
});

test("a lone card goes first to the neighbouring row it relates to more", () => {
  // The middle card relates to one card above and to both below.
  const moved = lonesMoved(
    rowsOf([["a", "b"], ["c"], ["d", "e"]]),
    relations([
      ["a", "c"],
      ["c", "d"],
      ["c", "e"],
    ]),
    6,
  );
  assert.deepEqual(setsOf(moved)[0], [
    ["a", "b"],
    ["c", "d", "e"],
  ]);
  assert.deepEqual(setsOf(moved)[1], [
    ["a", "b", "c"],
    ["d", "e"],
  ]);
});

test("a lone card stays in its row where the rows beside it are at the limit, and a figure of one row moves none", () => {
  const full = lonesMoved(
    rowsOf([["a"], ["b", "c", "d"]]),
    relations([
      ["a", "b"],
      ["a", "c"],
    ]),
    3,
  );
  assert.deepEqual(full, []);
  assert.deepEqual(lonesMoved(rowsOf([["a"]]), [], 6), []);
  assert.deepEqual(
    lonesMoved(
      rowsOf([
        ["a", "b"],
        ["c", "d"],
      ]),
      relations([["a", "c"]]),
      6,
    ),
    [],
  );
});

test("every relation of a lone card set in another row still runs down or within a row", () => {
  // A chain of lone cards with a relation that skips a row and one drawn upward to close a cycle: every relation keeps
  // its upper end at or above its lower end, as the rows drew it, in every set offered.
  const rows = rowsOf([["a"], ["b"], ["c", "d"], ["e"]]);
  const pairs = /** @type {Array<[string, string]>} */ ([
    ["a", "b"],
    ["a", "c"],
    ["b", "d"],
    ["c", "e"],
    ["e", "b"],
  ]);
  const level = (/** @type {Array<{ members: string[] }>} */ set, /** @type {string} */ id) =>
    set.findIndex(({ members }) => members.includes(id));
  const moved = lonesMoved(rows, relations(pairs), 6);
  assert.ok(moved.length > 0);
  for (const { rows: set } of moved)
    for (const [from, to] of pairs) {
      const [upper, lower] = level(rows, from) <= level(rows, to) ? [from, to] : [to, from];
      assert.ok(level(set, upper) <= level(set, lower), `${upper} over ${lower}`);
    }
});

test("each set names the cards moved into it, and a lone card that another joins is not one of them", () => {
  // Two lone cards above a row of two: the first joins the second's row, and only it moved.
  const [first, second, both] = lonesMoved(
    rowsOf([["a"], ["b"], ["c", "d"]]),
    relations([
      ["a", "c"],
      ["b", "d"],
    ]),
    6,
  );
  assert.deepEqual(
    [first, second, both].map(({ rows, moved }) => [rows.map(({ members }) => members), moved]),
    [
      [
        [
          ["b", "a"],
          ["c", "d"],
        ],
        ["a"],
      ],
      [[["a"], ["c", "d", "b"]], ["b"]],
      [[["c", "d", "b", "a"]], ["b", "a"]],
    ],
  );
});

test("at most six sets of rows are offered for one", () => {
  // Six lone cards between rows of two: each may join the row above or below.
  const rows = rowsOf([["a", "b"], ["c"], ["d", "e"], ["f"], ["g", "h"], ["i"], ["j", "k"], ["l"]]);
  const pairs = /** @type {Array<[string, string]>} */ ([
    ["a", "c"],
    ["c", "d"],
    ["d", "f"],
    ["f", "g"],
    ["g", "i"],
    ["i", "j"],
    ["j", "l"],
  ]);
  assert.equal(lonesMoved(rows, relations(pairs), 6).length, 6);
});
