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
  assert.equal(HOUSE.styles.drawing.figure.cardType, 12);
  assert.equal(HOUSE.styles.drawing.figure.cardLeast, 190);
  for (const name of ["register", "monograph"])
    assert.equal(HOUSE.styles[name].figure?.cardType ?? null, null, name);
  // The card width and the grid of whole columns the earlier round forced are gone: a card is its own width.
  assert.equal("uniformCards" in HOUSE.styles.drawing.figure, false);
  assert.equal("cardMaximum" in HOUSE.styles.drawing.figure, false);
});

test("a card's least width follows its name's type: 190 pt over 12 pt at every step", () => {
  for (const step of POSTER.steps) {
    const styled = figureStyles(step, HOUSE.styles.drawing.figure);
    const metrics = figureMetrics(styled);
    assert.equal(
      metrics.card.minimumWidth,
      Math.round(((190 / 12) * step.name) / 8) * 8,
      step.name,
    );
  }
  // A style that states none keeps the house's least.
  assert.equal(figureMetrics(figureStyles(POSTER.steps[0])).card.minimumWidth, 200);
});

test("the drawing's plates print no larger than the stated size, and a plate with room prints it", async () => {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const { plates } = await composed(model, drawing);
  assert.ok(plates.length > 0);
  for (const plate of plates) {
    const size = printed(plate.step, plate.scale ?? 1);
    // The old chooser took the largest type the body admitted; a sheet that states 12 pt names never prints larger.
    assert.ok(
      size <= 12 + 0.4,
      `plate ${plate.page} prints ${size.toFixed(2)} pt at step ${plate.step}`,
    );
  }
  // A view with room prints the stated size itself; only a view too dense for a column figure at that size prints
  // smaller, as a drafting sheet sets its busiest drawing down.
  assert.ok(
    plates.some((plate) => Math.abs(printed(plate.step, plate.scale ?? 1) - 12) <= 0.4),
    "no plate prints the stated size",
  );
});

test("the drawing's cards keep the prototype's proportion to their name's type", async () => {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const { plates } = await composed(model, drawing);
  for (const plate of plates) {
    const scale = plate.scale ?? 1;
    const size = printed(plate.step, scale);
    // The prototype's card: 190 pt wide and 52 to 58 pt tall at a 12 pt name. A card printed smaller keeps the same
    // share of its type; one printed at 12 pt stands at the prototype's own measure, never the 227 by 100 pt an
    // earlier round drew.
    const share = size / 12;
    // The least width the engine gives a card at this step, in points: rounded to whole 8 px, as every card metric is.
    const least = points(
      figureMetrics(figureStyles(POSTER.steps[plate.step], HOUSE.styles.drawing.figure)).card
        .minimumWidth,
      scale,
    );
    // Every card metric is rounded to whole 8 px, so the least width may sit half a step either side of the
    // prototype's measure: 4 px, printed at this plate's scale.
    assert.ok(
      Math.abs(least - 190 * share) <= points(4, scale) + 1e-9,
      `plate ${plate.page} least ${least.toFixed(1)} pt`,
    );
    // A sheet sets no notes beside its figure, so a part whose model states details carries them on its card (the
    // holder, 2026-12-08: 组件说明不能在图上和右侧都没有); such a card is taller than the prototype's by its details.
    const detailed = new Set(
      model.components
        .filter((/** @type {any} */ one) => one.details?.length)
        .map((/** @type {any} */ one) => one.id),
    );
    if (plate.report.parts.some((/** @type {any} */ part) => detailed.has(part.id)))
      assert.equal(plate.composition.details, true, `${plate.views[0]} draws its parts' details`);
    for (const /** @type {any} */ part of plate.report.parts) {
      const width = points(part.box.width, scale);
      const height = points(part.box.height, scale);
      assert.ok(
        width >= 190 * share - 1.5,
        `plate ${plate.page} draws a card ${width.toFixed(1)} pt wide`,
      );
      assert.ok(
        width <= 340 * share,
        `plate ${plate.page} draws a card ${width.toFixed(1)} pt wide`,
      );
      assert.ok(
        detailed.has(part.id) || height <= 64 * share,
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
  const base = { views: [views[0].id], step: 0, composition: { step: 0 } };
  // The first step prints 18 px over 1.5 px/pt: 12 pt at the plate's own scale, and 4 pt densified three times.
  assert.deepEqual(seamWarnings([{ ...base, scale: 1 }], views, model, drawing), []);
  assert.deepEqual(
    seamWarnings([{ ...base, scale: 3 }], views, model, drawing).map(({ code, path }) => [
      code,
      path,
    ]),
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
      printed(plate.step, plate.scale ?? 1) <= 12 + 0.4,
      `plate ${plate.page} prints ${printed(plate.step, plate.scale ?? 1).toFixed(2)} pt`,
    );
    assert.equal(plate.unfitted ?? null, null, plate.views[0]);
  }
});
