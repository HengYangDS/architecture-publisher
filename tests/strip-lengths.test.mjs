import assert from "node:assert/strict";
import test from "node:test";
import { refuse } from "../src/refusal.mjs";
import { STRIP_LENGTHS, longestOf, withStripLength } from "../src/poster/strip.mjs";
import { HOUSE, HOUSE_BODY } from "../src/house.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";

// The plates keep one scale for their strips. When a view cannot hold them at the longest length, or a plate loses its
// notes there, every strip of the plates is drawn shorter and the views are planned again: the plates take the longest
// length that lays out every view and keeps the notes, else the longest that lays out every view.

/** A style whose facts hold a largest part, so the plates draw strips. */
const strips = { tokens: {}, facts: { scale: 56000 } };
const unfittable = () => refuse("plate_unfittable", "The view cannot be laid out.");

/**
 * A plan that lays out every view at the lengths `laid` names and keeps the notes at those `kept` names, recording each
 * length it is asked for; its result is the length and whether the notes stand.
 * @param {number[]} laid
 * @param {number[]} kept
 */
const planner = (laid, kept) => {
  /** @type {number[]} */
  const tried = [];
  /** @param {any} style */
  const plan = async (style) => {
    const longest = longestOf(style);
    tried.push(longest);
    if (!laid.includes(longest)) unfittable();
    return { longest, notes: kept.includes(longest) };
  };
  return { tried, plan, fits: (/** @type {{ notes: boolean }} */ result) => result.notes };
};

test("the plates' strips are as long as the first length that lays out every view", async () => {
  const tried = [];
  const drawn = await withStripLength(strips, async (style) => {
    tried.push(longestOf(style));
    if (longestOf(style) > 208) unfittable();
    return longestOf(style);
  });
  assert.deepEqual(tried, STRIP_LENGTHS);
  assert.equal(drawn, 208);
});

test("a plate that loses its notes takes the longest length that keeps them", async () => {
  // The Chinese overview of the Architecture Publisher work: laid out at 320 and 264 px, its notes kept only at 264.
  const { tried, plan, fits } = planner([320, 264], [264]);
  assert.deepEqual(await withStripLength(strips, plan, fits), { longest: 264, notes: true });
  assert.deepEqual(tried, [320, 264]);
});

test("a layout is kept when no shorter length keeps the notes, and planned again to be the last", async () => {
  // Laid out at 320 and 264 px, the notes lost at both, and no view laid out at 208 px: the plates draw 320 px, and
  // plan it again so that the page the build starts belongs to the strips it draws.
  const refused = planner([320, 264], []);
  assert.deepEqual(await withStripLength(strips, refused.plan, refused.fits), {
    longest: 320,
    notes: false,
  });
  assert.deepEqual(refused.tried, [320, 264, 208, 320]);
  // Where the longest that lays out is the last planned, it is taken as it stands.
  const last = planner([208], []);
  assert.deepEqual(await withStripLength(strips, last.plan, last.fits), {
    longest: 208,
    notes: false,
  });
  assert.deepEqual(last.tried, [320, 264, 208]);
});

test("a view that no length lays out, or any other refusal, refuses the build", async () => {
  await assert.rejects(
    withStripLength(strips, async () => unfittable()),
    { code: "plate_unfittable" },
  );
  await assert.rejects(
    withStripLength(strips, async () => refuse("plate_too_dense", "Too dense.")),
    { code: "plate_too_dense" },
  );
});

test("the plates that draws no strip has none to shorten and is planned once", async () => {
  // Without measured facts, and with facts that hold no largest part, as a build without a checkout has them.
  for (const bare of [{ tokens: {} }, { tokens: {}, facts: { scale: null } }]) {
    let calls = 0;
    assert.equal(await withStripLength(bare, async (style) => (calls++, style)), bare);
    assert.equal(calls, 1);
  }
});

test("a strip that a row of six held bare, it holds within a card at the two densest type steps", () => {
  // A strip stands within its card's padding. Bare strips ran 360 px for the plates' largest part, and a row of
  // six columns held any strip as long as a column; the scale is shortened so that the same strip, on the new
  // scale and inside its card, still stands in that column.
  const BARE = 360;
  const body = Math.round(HOUSE_BODY.width * HOUSE.plate.pixelsPerPoint);
  for (const step of POSTER.steps.slice(0, 2)) {
    const { card, spacing } = figureMetrics(figureStyles(step));
    const column = Math.floor((body - 2 * spacing.inset - 5 * spacing.column) / 6);
    const carded = (column * STRIP_LENGTHS[0]) / BARE + 2 * card.pad;
    assert.ok(carded <= column, `a column of ${column} px holds a card of ${carded} px`);
  }
  // The shorter lengths keep the same ratio, and the one between, on the 8 px grid.
  assert.deepEqual(STRIP_LENGTHS, [320, 264, 208]);
});
