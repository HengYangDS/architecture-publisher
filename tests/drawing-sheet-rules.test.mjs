import assert from "node:assert/strict";
import test from "node:test";
import { atoms } from "../src/breaks.mjs";
import { HOUSE } from "../src/house.mjs";
import { presentation } from "../src/kinds.mjs";
import { measureSheet, ROUTE } from "../src/layout/measure.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { columnsOf, columnsStepOf } from "../src/poster/compose/columns.mjs";
import {
  admitsView,
  figureBoxOf,
  plateScaleOf,
  styledView,
} from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE, cased, figureStyles, POSTER, ringOf } from "../src/poster/tokens.mjs";
import { SELF_MODEL } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A drawing sheet's figure stands in columns, and three rules hold on every one of its plates:
// 1. A wire leaves and enters a card by the side that faces the card at its other end, and the wires on one side share
//    it evenly: one at its middle, n at its n+1 parts.
// 2. The boundary is drawn only where the view has parts inside the package and parts outside it, and a wire between
//    two parts inside never leaves it.
// 3. The cards fill the drawing's field from its top to its foot; every label stands by its own wire, and none breaks
//    inside a word.
// 4. A relation is marked by its ring alone, which the sheet's schedule names: no words on the figure, the ring's
//    centre on a run of its own wire, and no card under it.
// 5. The cards stand on rows every column shares, so two cards of neighbouring columns at about one height stand at
//    exactly one, and a branch that meets a trunk turns on its own side of the trunk, never past it and back.
// The measures that read rules 2 and 3 are the ones the figure is chosen by (`measureSheet`).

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
    const probe = columnsStepOf({ model, typefaces, icons, style: drawing, scale }, view, field);
    if (chosen.fault) return [];
    const { one } = chosen.figures[0];
    const outside = (/** @type {string} */ id) =>
      presentation(model, /** @type {any} */ (view.components.find((part) => part.id === id)))
        .outside;
    return [{ view, field, one, wiring: one.layout.wiring, outside, probe }];
  });
}

const drawn = await sheets();

test("the self model has views drawn in columns on the drawing sheet, so the rules below read real sheets", () => {
  assert.ok(drawn.length > 0);
});

// The sheet's scale is chosen by the step a view draws at, asked without the search that chooses its figure
// (`columnsStepOf`, `plateScaleOf`): the step it names is the one the figure is then drawn at.
test("the step a sheet's scale is chosen by is the step its figure is drawn at", () => {
  for (const { view, one, probe } of drawn) assert.equal(probe.step, one.step, view.id);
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
    // No wire stands at a corner: a top or a foot keeps every port a wire's room off its ends, beside an upright too.
    for (const { points } of wiring.paths)
      for (const [x, y] of [points[0], points[points.length - 1]])
        for (const [id, box] of wiring.cards) {
          const flat = Math.abs(y - box.y) < 0.5 || Math.abs(y - box.y - box.height) < 0.5;
          if (!flat || x < box.x + 0.5 || x > box.x + box.width - 0.5) continue;
          const off = Math.min(x - box.x, box.x + box.width - x);
          assert.ok(
            off >= ROUTE.parallel - 0.5,
            `${view.id}: a port of ${id} stands ${off} off a corner`,
          );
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

test("rule 4: every relation is its ring alone, centred on a run of its own wire and clear of every card", () => {
  const ring = ringOf(drawing);
  assert.ok(ring > 0);
  for (const { view, wiring } of drawn) {
    for (const label of wiring.labels) {
      const names = label.relations.map((/** @type {any} */ one) => one.id).join("+");
      assert.equal(label.lines.length, 0, `${view.id}: ${names} sets words on the figure`);
      assert.equal(label.width, ring, `${view.id}: ${names}`);
      assert.equal(label.height, ring, `${view.id}: ${names}`);
      const [cx, cy] = [label.x + label.width / 2, label.y + label.height / 2];
      const own = wiring.paths.filter((/** @type {any} */ path) =>
        path.relations.some((/** @type {any} */ one) => label.relations.includes(one)),
      );
      const onRun = own.some((/** @type {any} */ { points }) =>
        points.slice(1).some((/** @type {number[]} */ [bx, by], /** @type {number} */ index) => {
          const [ax, ay] = points[index];
          const between = (
            /** @type {number} */ v,
            /** @type {number} */ a,
            /** @type {number} */ b,
          ) => v >= Math.min(a, b) - 0.5 && v <= Math.max(a, b) + 0.5;
          return (
            (Math.abs(ay - by) < 0.5 && Math.abs(cy - ay) < 0.5 && between(cx, ax, bx)) ||
            (Math.abs(ax - bx) < 0.5 && Math.abs(cx - ax) < 0.5 && between(cy, ay, by))
          );
        }),
      );
      assert.ok(onRun, `${view.id}: ${names}'s ring stands off its wire at ${cx}, ${cy}`);
      for (const [id, box] of wiring.cards)
        assert.ok(
          label.x >= box.x + box.width ||
            box.x >= label.x + label.width ||
            label.y >= box.y + box.height ||
            box.y >= label.y + label.height,
          `${view.id}: ${names}'s ring stands on card ${id}`,
        );
    }
  }
});

test("rule 5: the cards stand on shared rows, and no branch runs past its trunk and back", () => {
  for (const { view, wiring, outside } of drawn) {
    /** @type {Map<number, number>} */
    const perColumn = new Map();
    const heights = new Set();
    for (const [id, box] of wiring.cards) {
      if (outside(id) && wiring.boundary) continue;
      perColumn.set(Math.round(box.x), (perColumn.get(Math.round(box.x)) ?? 0) + 1);
      heights.add(Math.round(box.y + box.height / 2));
    }
    const most = Math.max(...perColumn.values());
    assert.ok(
      heights.size <= most,
      `${view.id}: its cards stand at ${heights.size} heights, over the ${most} rows its fullest column holds`,
    );
    for (const path of wiring.paths) {
      if (!path.branch) continue;
      const ways = new Set();
      path.points
        .slice(1)
        .forEach((/** @type {number[]} */ [bx, by], /** @type {number} */ index) => {
          const [ax, ay] = path.points[index];
          if (Math.abs(ay - by) < 0.5 && Math.abs(bx - ax) > 0.5) ways.add(Math.sign(bx - ax));
        });
      const names = path.relations.map((/** @type {any} */ one) => one.id).join("+");
      assert.ok(ways.size <= 1, `${view.id}: ${names} runs past its trunk and back`);
    }
  }
});
