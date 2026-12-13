import assert from "node:assert/strict";
import test from "node:test";
import { atoms } from "../src/breaks.mjs";
import { HOUSE } from "../src/house.mjs";
import { presentation } from "../src/kinds.mjs";
import { measureSheet } from "../src/layout/measure.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { columnsOf } from "../src/poster/compose/columns.mjs";
import {
  admitsView,
  figureBoxOf,
  plateScaleOf,
  styledView,
} from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE, cased, figureStyles, POSTER } from "../src/poster/tokens.mjs";
import { SELF_MODEL } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A drawing sheet's figure stands in columns, and three rules hold on every one of its plates:
// 1. A wire leaves and enters a card by the side that faces the card at its other end, and the wires on one side share
//    it evenly: one at its middle, n at its n+1 parts.
// 2. The boundary is drawn only where the view has parts inside the package and parts outside it, and a wire between
//    two parts inside never leaves it.
// 3. The cards fill the drawing's field from its top to its foot; every label stands by its own wire, and none breaks
//    inside a word.
// The measures that read rules 2 and 3 are the ones the figure is chosen by (`measureSheet`).

/** The drawing style as an edition resolves it, over the house's tokens. */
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

/** Every view of the self model drawn as the drawing's plates draw it: at its plate's scale, in columns. */
async function sheets() {
  const model = await loadModel(SELF_MODEL, { icon: icons.has }).then((one) => one.model);
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, drawing),
  );
  return views.flatMap((raw) => {
    const view = styledView(raw, drawing);
    const scale = plateScaleOf(model, raw, typefaces, icons, drawing);
    const field = figureBoxOf(drawing, scale);
    const chosen = columnsOf({ model, typefaces, icons, style: drawing, scale }, view, field);
    if (chosen.fault) return [];
    const { one } = chosen.figures[0];
    const outside = (/** @type {string} */ id) =>
      presentation(model, /** @type {any} */ (view.components.find((part) => part.id === id)))
        .outside;
    return [{ view, field, one, wiring: one.layout.wiring, outside }];
  });
}

const drawn = await sheets();

test("the self model has views drawn in columns on the drawing sheet, so the rules below read real sheets", () => {
  assert.ok(drawn.length > 0);
});

test("rule 1: the wires on one side of a card share it evenly", () => {
  for (const { view, wiring } of drawn) {
    /** @type {Map<string, Set<number>>} */
    const sides = new Map();
    for (const { points } of wiring.paths)
      for (const [x, y] of [points[0], points[points.length - 1]])
        for (const [id, box] of wiring.cards) {
          const side =
            Math.abs(x - box.x) < 0.5
              ? "left"
              : Math.abs(x - box.x - box.width) < 0.5
                ? "right"
                : null;
          if (!side || y < box.y - 0.5 || y > box.y + box.height + 0.5) continue;
          const key = `${id}|${side}`;
          sides.set(key, (sides.get(key) ?? new Set()).add(Math.round(y * 2) / 2));
        }
    assert.ok(sides.size > 0, view.id);
    for (const [key, heights] of sides) {
      const box = wiring.cards.get(key.split("|")[0]);
      [...heights]
        .sort((a, b) => a - b)
        .forEach((y, index, all) => {
          const even = box.y + (box.height * (index + 1)) / (all.length + 1);
          assert.ok(
            Math.abs(y - even) <= 1,
            `${view.id}: ${key} port ${index + 1} of ${all.length} at ${y}, not ${even}`,
          );
        });
    }
  }
});

test("rule 2: the boundary stands only between inside and outside parts, and no inside wire leaves it", () => {
  for (const { view, field, wiring, outside } of drawn) {
    const ids = [...wiring.cards.keys()];
    const both = ids.some(outside) && ids.some((id) => !outside(id));
    assert.equal(Boolean(wiring.boundary), both, view.id);
    const sheet = measureSheet(wiring, field, { inside: (id) => !outside(id) });
    assert.equal(sheet.leaving, 0, view.id);
  }
});

test("rule 3: the cards fill the field, and every label stands unbroken by its own wire", () => {
  for (const { view, field, one, wiring, outside } of drawn) {
    const sheet = measureSheet(wiring, field, { inside: (id) => !outside(id) });
    assert.ok(
      sheet.filled >= 0.8,
      `${view.id} fills ${(sheet.filled * 100).toFixed(0)}% of the field's height`,
    );
    assert.deepEqual(sheet.away, [], view.id);
    assert.equal(sheet.outline, 0, `${view.id}: a wire runs along a card's outline`);
    const styles = figureStyles(POSTER.steps[one.step], HOUSE.styles.drawing.figure);
    for (const label of wiring.labels) {
      const words = atoms(cased(label.relations[0].label, styles.edge)).map(({ text }) => text);
      for (const { text, role } of label.lines)
        if (role === "label")
          for (const { text: word } of atoms(text))
            assert.ok(words.includes(word), `${view.id}: "${word}" of "${text}" is a broken word`);
    }
  }
});
