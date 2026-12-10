import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";

/**
 * The portrait booklet's tokens (`book` in `src/house.json`): every vertical pitch and every band of the page stands
 * on the grid, the sizes the composition brief of 2026-12-04 declares are the ones the house holds, and the figure's
 * tokens are the disc's size and the steps its frame rises by. The booklet's class reads them whole; no other medium
 * reads them.
 */

const { book } = HOUSE;

/** The roles whose pitch the grid does not divide, by name. */
const offGrid = (sizes, grid) =>
  Object.entries(sizes)
    .filter(([, role]) => role.pitch % grid !== 0)
    .map(([name]) => name);

test("every pitch of the booklet's sizes stands on the grid", () => {
  assert.equal(book.grid, 2);
  assert.deepEqual(offGrid(book.sizes, book.grid), []);
});

test("a pitch that the grid does not divide is found, and one it divides is not", () => {
  const caption = { size: 13, pitch: 19.5 };
  assert.deepEqual(offGrid({ ...book.sizes, caption }, book.grid), ["caption"]);
  assert.deepEqual(offGrid({ odd: { size: 11, pitch: 17 } }, book.grid), ["odd"]);
  assert.deepEqual(offGrid({ even: { size: 11, pitch: 16 } }, book.grid), []);
});

test("the page's bands stand on the grid", () => {
  const { side, head, foot } = book.page;
  for (const [name, value] of Object.entries({ side, head, foot }))
    assert.equal(value % book.grid, 0, `${name} ${value} is off the ${book.grid} pt grid`);
});

test("the answer is set at 23/34, and 19/28 on a page that drops details", () => {
  assert.deepEqual(book.sizes.answer, { size: 23, pitch: 34 });
  assert.deepEqual(book.sizes.answerSmall, { size: 19, pitch: 28 });
});

test("the foot has a role of its own beside the running line", () => {
  assert.deepEqual(book.sizes.foot, { size: 11, pitch: 16 });
  assert.deepEqual(book.sizes.running, { size: 11, pitch: 16 });
});

test("an entry's term column is capped at six characters", () => {
  assert.equal(book.terms.widest, 6);
});

test("the figure fills the block's width, so its tokens are the disc's size and the steps a short frame is enlarged by", () => {
  // A page sets its figure at the block's width at the height the drawing asks (the holder, 2026-12-05:
  // 「图先撑满宽度，高度跟着等比」), so the figure needs no ladder of measures: a view no form holds at the band is
  // composed again in a frame enlarged by one of the declared reductions and set on the page reduced by the same
  // share, and an SVG cropped to its drawing. The page never sets the figure's type below its own smallest printed
  // type.
  assert.deepEqual(book.figures.disc, { radius: 8, size: 9.5 });
  const { reductions } = book.figures;
  assert.equal(reductions[0], 1, "the first step is the band itself");
  for (let at = 1; at < reductions.length; at++)
    assert.ok(reductions[at] > reductions[at - 1], `step ${at} does not enlarge the frame further`);
});
