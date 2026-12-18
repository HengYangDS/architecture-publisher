import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE, HOUSE_BODY } from "../src/house.mjs";
import { BODY, figureBoxOf } from "../src/poster/compose/plates/compositions.mjs";

// The box a plate's figure is composed in (`figureBoxOf`): the plates' body where no page states one, scaled where the
// page densifies it, and the page's own declared body where it states one.

/** A style whose resolved page states the given body and sheet. */
const styled = (page) => ({ tokens: { style: { page } } });

test("a figure box with no stated body is the plates' body, scaled where the page densifies it", () => {
  assert.equal(figureBoxOf(), BODY);
  assert.deepEqual(figureBoxOf(undefined, 2), {
    width: BODY.width * 2,
    height: BODY.height * 2,
  });
});

test("a page body that leaves its sides unstated takes the edition's margins, less the key it sets beside the figure", () => {
  const px = HOUSE.plate.pixelsPerPoint;
  const left = HOUSE_BODY.x / px;
  const right = (HOUSE_BODY.x + HOUSE_BODY.width) / px;
  assert.deepEqual(figureBoxOf(styled({ body: { top: 10, bottom: 200 } })), {
    width: Math.round((right - left) * px),
    height: Math.round(190 * px),
  });
  const keyed = figureBoxOf(
    styled({
      body: { top: 0, bottom: 100, left: 20, right: 500 },
      sheet: { key: { width: 100, gap: 10 } },
    }),
  );
  assert.deepEqual(keyed, {
    width: Math.round((500 - 110 - 20) * px),
    height: Math.round(100 * px),
  });
});
