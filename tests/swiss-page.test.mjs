import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView } from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { ETHOS_PROOF_PLANE_MODEL } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// The Swiss poster states its figure's own box (`styles.swiss.page.body`, 1200 by 448 points) and, like a drawing
// sheet, densifies a view its box refuses at the plate's step: the box grows in px while the page keeps its points.

/** The swiss style as the plates resolve it, over the house's tokens. */
const swiss = Object.freeze({
  ...HOUSE_STYLE,
  tokens: Object.freeze({
    ...HOUSE_STYLE.tokens,
    style: Object.freeze({
      ...HOUSE_STYLE.tokens.style,
      name: "swiss",
      page: HOUSE.styles.swiss.page,
      figure: HOUSE.styles.swiss.figure,
    }),
  }),
});

/** The swiss style with its figure's box replaced, in points from the page's edges. */
const boxed = (body) =>
  Object.freeze({
    ...swiss,
    tokens: Object.freeze({
      ...swiss.tokens,
      style: Object.freeze({
        ...swiss.tokens.style,
        page: Object.freeze({ ...HOUSE.styles.swiss.page, body }),
      }),
    }),
  });

test("the swiss page draws its figure in its own box and densifies the view that box refuses", async () => {
  const model = await loadModel(ETHOS_PROOF_PLANE_MODEL, { icon: icons.has }).then(
    (one) => one.model,
  );
  const planned = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, swiss),
  );
  const proof = planned.find(({ id }) => id === "proof");
  // The poster's box, 1200 by 448 points, refuses the view at the plate's step: it is drawn at a denser one, in the
  // same points.
  const tight = admitsView(model, proof, typefaces, icons, swiss);
  assert.equal(tight.fits, true);
  assert.ok(tight.scale > 1, `the proof view is drawn at a denser step; got ${tight.scale}`);
  assert.equal(tight.width, Math.round(1200 * HOUSE.plate.pixelsPerPoint * tight.scale));
  assert.equal(tight.height, Math.round(448 * HOUSE.plate.pixelsPerPoint * tight.scale));
  // In a box as large as the plates' own body the same view keeps the plate's step.
  const wide = boxed({ top: 48, bottom: 762, left: 48, right: 1552 });
  assert.equal(admitsView(model, proof, typefaces, icons, wide).scale, 1);
});
