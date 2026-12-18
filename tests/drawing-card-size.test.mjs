import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { seamWarnings } from "../src/poster/compose/seams.mjs";
import { HOUSE_STYLE, POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";
import { ETHOS_PROOF_PLANE_MODEL, SELF_MODEL, minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A drawing style states the size its card's name prints at and the least width a card prints at, in points of its
// sheet (`styles.<name>.figure.cardType`, `cardLeast`). The figure is drawn in px at its scale and printed at one over
// it, so both follow the name's own type: a plate draws at the step and scale that print nearest the stated size,
// each card takes its own width, and no seam is warned of a plate that prints at that size or larger.

/** The drawing style as the plates resolve it, over the house's tokens. */
const drawing = Object.freeze({
  ...HOUSE_STYLE,
  tokens: Object.freeze({
    ...HOUSE_STYLE.tokens,
    style: Object.freeze({
      name: "drawing",
      faces: {},
      page: HOUSE.styles.drawing.page,
      figure: HOUSE.styles.drawing.figure,
    }),
  }),
});

/** The size the drawing prints a card's name at and the least width it prints a card at, in points. */
const { cardType: NAME, cardLeast: LEAST, cardTall: TALL } = HOUSE.styles.drawing.figure;

/** How near the stated size a plate prints: its scales stand a thirtieth apart, so the type does too. */
const NEAR = NAME / 30;

/** A length in the figure's px as the plate prints it, in points: over the plate's scale and its pixels per point. */
const points = (length, scale = 1) => length / scale / HOUSE.plate.pixelsPerPoint;

/** The size a plate prints a step at, in points. */
const printed = (step, scale = 1) => points(POSTER.steps[step].name, scale);

/** A model's views and plates, each admitted and composed in the style given. */
async function composed(model, style) {
  const planned = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  return { model, views: planned, plates: composePlates(model, planned, typefaces, icons, style) };
}

test("only the drawing style states a card's printed name size and least width", () => {
  // The prototype's card, 190 by 58 pt, with its name set larger than the prototype's 12 pt: the owner asked on
  // 2026-12-16 for larger type in the same card, so that less of it stands blank.
  assert.deepEqual([NAME, LEAST, TALL], [13, 190, 58]);
  for (const name of ["register", "monograph", "signature"])
    assert.equal(HOUSE.styles[name].figure?.cardType ?? null, null, name);
  // The card width and the grid of whole columns the earlier round forced are gone: a card is its own width.
  assert.equal("uniformCards" in HOUSE.styles.drawing.figure, false);
  assert.equal("cardMaximum" in HOUSE.styles.drawing.figure, false);
});

test("a card's least width follows its name's type: the stated width over the stated size at every step", () => {
  for (const step of POSTER.steps) {
    const styled = figureStyles(step, HOUSE.styles.drawing.figure);
    const metrics = figureMetrics(styled);
    assert.equal(
      metrics.card.minimumWidth,
      Math.round(((LEAST / NAME) * step.name) / 8) * 8,
      step.name,
    );
  }
  // A style that states none keeps the house's least.
  assert.equal(figureMetrics(figureStyles(POSTER.steps[0])).card.minimumWidth, 200);
});

test("the drawing's plates print the stated size, the densest included", async () => {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const { plates } = await composed(model, drawing);
  assert.ok(plates.length > 0);
  for (const plate of plates) {
    const size = printed(plate.step, plate.scale ?? 1);
    // The old chooser took the largest type the body admitted; a sheet that states its names' size never prints larger,
    // and the stated size is also the least a sheet's names print at: a dense view shares its columns rather than
    // setting its type down.
    assert.ok(
      Math.abs(size - NAME) <= NEAR + 0.02,
      `plate ${plate.page} prints ${size.toFixed(2)} pt at step ${plate.step}`,
    );
  }
});

test("the drawing's cards keep the prototype's proportion to their name's type", async () => {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const { plates } = await composed(model, drawing);
  for (const plate of plates) {
    const scale = plate.scale ?? 1;
    const size = printed(plate.step, scale);
    // The sheet's card: 190 pt wide and 58 pt tall at the stated name size. A card printed smaller keeps the same
    // share of its type; one printed at the stated size stands at the prototype's own measure, never the 227 by
    // 100 pt an earlier round drew.
    const share = size / NAME;
    // The least width the engine gives a card at this step, in points: rounded to whole 8 px, as every card metric is.
    const least = points(
      figureMetrics(figureStyles(POSTER.steps[plate.step], HOUSE.styles.drawing.figure)).card
        .minimumWidth,
      scale,
    );
    // Every card metric is rounded to whole 8 px, so the least width may sit half a step either side of the
    // prototype's measure: 4 px, printed at this plate's scale.
    assert.ok(
      Math.abs(least - LEAST * share) <= points(4, scale) + 1e-9,
      `plate ${plate.page} least ${least.toFixed(1)} pt`,
    );
    for (const /** @type {any} */ part of plate.report.parts) {
      const width = points(part.box.width, scale);
      const height = points(part.box.height, scale);
      assert.ok(
        width >= LEAST * share - 1.5,
        `plate ${plate.page} draws a card ${width.toFixed(1)} pt wide`,
      );
      assert.ok(
        width <= 340 * share,
        `plate ${plate.page} draws a card ${width.toFixed(1)} pt wide`,
      );
      assert.ok(
        height <= (TALL + 6) * share,
        `plate ${plate.page} draws a card ${height.toFixed(1)} pt tall at ${size.toFixed(1)} pt names`,
      );
    }
    // A card with a name too long for the least width takes the width its name needs, as the prototype's 262 pt card
    // does; every card stands at least at the least.
    assert.ok(plate.report.parts.length > 0, plate.views[0]);
  }
});

test("the drawing's own plates are no seam to warn of", async () => {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const { views, plates } = await composed(model, drawing);
  assert.deepEqual(seamWarnings(plates, views, model, drawing), []);
  // The house's style, which states no size, keeps the warning it had: a plate at the smallest step is named.
  const atSmallest = plates.map((/** @type {any} */ plate) => ({
    ...plate,
    step: 0,
    scale: 1,
    composition: { ...plate.composition, step: 0 },
  }));
  assert.equal(seamWarnings(atSmallest, views, model).length, plates.length);
});

test("a plate printed at or above the stated size is no seam; one printed under it is", async () => {
  const model = validateModel(minimalModel());
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const at = (/** @type {number} */ step, /** @type {number} */ scale) => ({
    views: [views[0].id],
    step,
    scale,
    composition: { step },
  });
  const stated = POSTER.steps.findIndex((_, step) => Math.abs(printed(step) - NAME) < NEAR);
  assert.ok(stated >= 0, "no step prints the stated size at a plate's own scale");
  // The step that prints the stated size at the plate's own scale is no seam; the smallest step, densified three
  // times, prints a third of 12 pt and is one.
  assert.deepEqual(seamWarnings([at(stated, 1)], views, model, drawing), []);
  assert.deepEqual(
    seamWarnings([at(0, 3)], views, model, drawing).map(({ code, path }) => [code, path]),
    [["plate_type_smallest", `/views/${views[0].id}`]],
  );
});

test("the ETHOS proof plane keeps the stated size and no view is left unfitted", async () => {
  const model = await loadModel(ETHOS_PROOF_PLANE_MODEL, { icon: icons.has }).then(
    (one) => one.model,
  );
  const { plates } = await composed(model, drawing);
  for (const plate of plates) {
    assert.ok(
      Math.abs(printed(plate.step, plate.scale ?? 1) - NAME) <= NEAR + 0.02,
      `plate ${plate.page} prints ${printed(plate.step, plate.scale ?? 1).toFixed(2)} pt`,
    );
    assert.equal(plate.unfitted ?? null, null, plate.views[0]);
  }
});
