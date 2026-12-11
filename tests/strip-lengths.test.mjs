import assert from "node:assert/strict";
import test from "node:test";
import { refuse } from "../src/refusal.mjs";
import { STRIP_LENGTHS, longestOf, withStripLength } from "../src/poster/strip.mjs";
import { HOUSE, HOUSE_BODY } from "../src/house.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";

// The plates keep one scale for their strips. When a view cannot hold them at the longest length, or a plate loses its
// notes there, every strip of the plates is drawn shorter and the views are planned again: of the lengths that lay out
// every view, the plates take the one at which the fewest plates lose their notes, the longest of those that tie.

/** A style whose facts hold a largest part, so the plates draw strips. */
const strips = { tokens: {}, facts: { scale: 56000 } };
const unfittable = (/** @type {number} */ longest) =>
  refuse("plate_unfittable", `The view cannot be laid out at ${longest} px.`);

/**
 * A plan that lays out every view at the lengths `lost` names, with that many plates losing their notes, recording
 * each length it is asked for; its result is the length and the count.
 * @param {Record<number, number>} lost
 */
const planner = (lost) => {
  /** @type {number[]} */
  const tried = [];
  /** @param {any} style */
  const plan = async (style) => {
    const longest = longestOf(style);
    tried.push(longest);
    if (!(longest in lost)) unfittable(longest);
    return { longest, lost: lost[longest] };
  };
  return { tried, plan, lost: (/** @type {{ lost: number }} */ result) => result.lost };
};

/** The length a planner's plates are drawn at, and the lengths it was asked for. @param {Record<number, number>} lost */
const drawnAt = async (lost) => {
  const each = planner(lost);
  const { longest } = await withStripLength(strips, each.plan, each.lost);
  return { longest, tried: each.tried };
};

test("plates that lay out at the longest length and keep their notes are planned once", async () => {
  assert.deepEqual(await drawnAt({ 320: 0, 264: 0, 208: 0 }), { longest: 320, tried: [320] });
});

test("the plates' strips are as long as the first length that lays out every view", async () => {
  const tried = [];
  const drawn = await withStripLength(strips, async (style) => {
    tried.push(longestOf(style));
    if (longestOf(style) > 208) unfittable(longestOf(style));
    return longestOf(style);
  });
  assert.deepEqual(tried, STRIP_LENGTHS);
  assert.equal(drawn, 208);
});

test("a plate that loses its notes takes the longest length that keeps them", async () => {
  // The Chinese overview of the Architecture Publisher work: laid out at 320 and 264 px, its notes kept only at 264.
  assert.deepEqual(await drawnAt({ 320: 1, 264: 0 }), { longest: 264, tried: [320, 264] });
});

test("where every length loses some notes, the plates take the length that loses the fewest", async () => {
  // The English ETHOS work: three plates lose their notes at 320 px and one at 264 and 208 px. The longer of the two
  // that tie is taken, and planned again so that the page the build starts belongs to the strips it draws.
  assert.deepEqual(await drawnAt({ 320: 3, 264: 1, 208: 1 }), {
    longest: 264,
    tried: [320, 264, 208, 264],
  });
  // One plate loses its notes at every length: the longest is taken.
  assert.deepEqual(await drawnAt({ 320: 1, 264: 1, 208: 1 }), {
    longest: 320,
    tried: [320, 264, 208, 320],
  });
});

test("a layout is kept when no shorter length lays out every view", async () => {
  // Laid out at 320 and 264 px with a plate's notes lost at both, and no view laid out at 208 px: 320 px is kept and
  // planned again. Where the one length that lays out is the last planned, it is taken as it stands.
  assert.deepEqual(await drawnAt({ 320: 1, 264: 1 }), {
    longest: 320,
    tried: [320, 264, 208, 320],
  });
  assert.deepEqual(await drawnAt({ 208: 2 }), { longest: 208, tried: [320, 264, 208] });
});

test("a view that no length lays out refuses the build with the shortest length's refusal", async () => {
  await assert.rejects(
    withStripLength(strips, async (style) => unfittable(longestOf(style))),
    { code: "plate_unfittable", message: "The view cannot be laid out at 208 px." },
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
  // Every length stands on the 8 px grid, and the one between stands midway between the longest and the shortest.
  assert.deepEqual(STRIP_LENGTHS, [320, 264, 208]);
  assert.ok(STRIP_LENGTHS.every((length) => length % 8 === 0));
  assert.equal(STRIP_LENGTHS[1], (STRIP_LENGTHS[0] + STRIP_LENGTHS[2]) / 2);
});
