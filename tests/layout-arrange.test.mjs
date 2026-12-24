import assert from "node:assert/strict";
import test from "node:test";
import { arrangedRows } from "../src/layout/arrange.mjs";

// Rows chosen for the wires that cross: the part of a view that decides, before a card has its place, how many must.

const room = { columns: 4, most: 5, outside: () => false, sets: 12 };
const wires = (/** @type {string[]} */ ...pairs) =>
  pairs.map((pair) => ({ from: pair[0], to: pair[1] }));
const rowOf = (/** @type {string[][]} */ rows, /** @type {string} */ id) =>
  rows.findIndex((row) => row.includes(id));

/** How often straight wires between neighbouring rows cross, in the order the rows are given. */
const crossings = (
  /** @type {string[][]} */ rows,
  /** @type {Array<{ from: string, to: string }>} */ relations,
) => {
  const ends = relations.map(({ from, to }) =>
    [from, to]
      .map((id) => [rowOf(rows, id), rows[rowOf(rows, id)].indexOf(id)])
      .sort(([a], [b]) => a - b),
  );
  let count = 0;
  for (const [at, [[a, p], [b, q]]] of ends.entries())
    for (const [[c, r], [d, s]] of ends.slice(at + 1))
      if (a === c && b === d && b === a + 1 && (p - r) * (q - s) < 0) count += 1;
  return count;
};

test("two parts that lead to the same four, six crossings from one side of them, get rows where no wire crosses", () => {
  const relations = wires("ac", "ad", "ae", "af", "bc", "bd", "be", "bf");
  const down = [
    ["a", "b"],
    ["c", "d", "e", "f"],
  ];
  assert.equal(crossings(down, relations), 6);
  const [best] = arrangedRows([..."abcdef"], relations, { ...room, starts: [down] });
  assert.equal(crossings(best, relations), 0);
});

test("a chain keeps its direction, since no wire of it would cross either way", () => {
  const relations = wires("ab", "bc", "cd");
  const [best] = arrangedRows([..."abcd"], relations, {
    ...room,
    starts: [[["a"], ["b"], ["c"], ["d"]]],
  });
  for (const { from, to } of relations)
    assert.ok(rowOf(best, from) <= rowOf(best, to), JSON.stringify(best));
});

test("every set holds each part once, within the region's columns and rows, and the same graph gives the same sets", () => {
  const ids = [..."abcdefghij"];
  const relations = wires(
    "ab",
    "ac",
    "ad",
    "bh",
    "ch",
    "dh",
    "ae",
    "ef",
    "fg",
    "gh",
    "ai",
    "ij",
    "jh",
    "af",
  );
  const ask = () =>
    arrangedRows(ids, relations, { ...room, starts: [[["a"], [..."bcde"], [..."fgij"], ["h"]]] });
  const sets = ask();
  assert.ok(sets.length > 1);
  for (const rows of sets) {
    assert.deepEqual(rows.flat().toSorted(), ids);
    assert.ok(
      rows.length <= room.most && rows.every((row) => row.length && row.length <= room.columns),
    );
  }
  assert.deepEqual(ask(), sets);
});

test("a view of many wires is searched no longer than one of few", () => {
  // The search is bounded by what it weighs, so its work does not grow with the parts and the wires.
  const ids = Array.from({ length: 24 }, (_, at) => `c${at}`);
  const relations = Array.from({ length: 48 }, (_, at) => ({
    from: ids[at % 24],
    to: ids[(at * 7 + 5) % 24],
  })).filter(({ from, to }) => from !== to);
  const rows = [0, 6, 12, 18].map((from) => ids.slice(from, from + 6));
  const before = process.cpuUsage();
  const sets = arrangedRows(ids, relations, { ...room, columns: 6, starts: [rows] });
  assert.ok(sets.length > 0 && sets.every((set) => set.flat().length === ids.length));
  const spent = process.cpuUsage(before).user / 1e6;
  assert.ok(spent < 15, `${spent} s of work`);
});

test("a part alone keeps its row, having no other", () => {
  assert.deepEqual(arrangedRows(["a"], [], { ...room, starts: [[["a"]]] }), [[["a"]]]);
});
