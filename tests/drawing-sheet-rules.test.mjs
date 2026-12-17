import assert from "node:assert/strict";
import test from "node:test";
import { atoms } from "../src/breaks.mjs";
import { HOUSE } from "../src/house.mjs";
import { presentation } from "../src/kinds.mjs";
import { measureSheet, ROUTE } from "../src/layout/measure.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { columnsOf, columnsStepOf } from "../src/poster/compose/columns.mjs";
import { roomOf } from "../src/poster/compose/wire-columns/sides.mjs";
import {
  admitsView,
  figureBoxOf,
  plateScaleOf,
  styledView,
} from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE, cased, figureStyles, POSTER, ringOf } from "../src/poster/tokens.mjs";
import { SELF_MODEL } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A drawing sheet's figure stands in columns, and six rules hold on every one of its plates:
// 1. A wire leaves and enters a card by the side that turns least on the way to its track, and the wires on one side
//    share it evenly: one at its middle, n at its n+1 parts. A wire drawn straight stands its port level with its run,
//    and its side then keeps a wire's room between its ports.
// 2. The boundary is drawn only where the view has parts inside the package and parts outside it, and a wire between
//    two parts inside never leaves it.
// 3. The cards fill the drawing's field from its top to its foot; every label stands by its own wire, and none breaks
//    inside a word.
// 4. A relation is marked by its ring alone, which the sheet's schedule names: no words on the figure, the ring's
//    centre on a run of its own wire, and no card under it. A relation the figure also reaches by others is numbered in
//    parentheses, so its ring is drawn wider, at the sheet's `impliedWidth`, and as tall.
// 5. The cards stand on rows every column shares, so two cards of neighbouring columns at about one height stand at
//    exactly one, and a branch that meets a trunk turns on its own side of the trunk, never past it and back.
// 6. Two wires of one card never run on one line, and cross one another only where every side of the card that either
//    could move to stands at its room: what a card's sides have room for they trade (`holdSides`, and `settleOrders`
//    for the tracks behind them, wire-columns/exchange.mjs), and a crossing they cannot undo is drawn at a hop.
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

test("rule 1: the wires on one side of a card share it evenly, or keep a wire's room where one is drawn straight", () => {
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
      const ports = [...heights].sort((a, b) => a - b);
      const share = (/** @type {number} */ index) =>
        box.y + (box.height * (index + 1)) / (ports.length + 1);
      if (ports.every((y, index) => Math.abs(y - share(index)) <= 1)) continue;
      // A wire drawn straight stands its port level with the run it joins (`straighten`, wire-columns/exchange.mjs),
      // off its share: the side then keeps a wire's room between its ports and off its corners.
      const stops = [box.y, ...ports, box.y + box.height];
      stops
        .slice(1)
        .forEach((y, at) =>
          assert.ok(
            y - stops[at] >= ROUTE.parallel - 0.5,
            `${view.id}: ${key} port at ${y} stands ${y - stops[at]} from ${stops[at]}, ports ${ports}`,
          ),
        );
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
  const bracketed = Math.ceil(
    HOUSE.styles.drawing.page.sheet.impliedWidth * HOUSE.plate.pixelsPerPoint,
  );
  assert.ok(bracketed > ring);
  for (const { view, wiring } of drawn) {
    for (const label of wiring.labels) {
      const names = label.relations.map((/** @type {any} */ one) => one.id).join("+");
      assert.equal(label.lines.length, 0, `${view.id}: ${names} sets words on the figure`);
      const implied = label.relations.every((/** @type {any} */ one) => one.implied === true);
      assert.equal(label.width, implied ? bracketed : ring, `${view.id}: ${names}`);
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

test("rule 6: two wires of one card never run on one line, and cross only where its sides have no room for either", () => {
  const upright = (/** @type {number[][]} */ [p, q]) => Math.abs(p[0] - q[0]) < 0.5;
  const crossing = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    if (upright(s) === upright(t)) return false;
    const [v, h] = upright(s) ? [s, t] : [t, s];
    const [x, y] = [v[0][0], h[0][1]];
    return (
      y > Math.min(v[0][1], v[1][1]) + 0.5 &&
      y < Math.max(v[0][1], v[1][1]) - 0.5 &&
      x > Math.min(h[0][0], h[1][0]) + 0.5 &&
      x < Math.max(h[0][0], h[1][0]) - 0.5
    );
  };
  /** Whether two runs lie on one line over more than the point they meet at. */
  const shared = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    if (upright(s) !== upright(t)) return false;
    const along = upright(s) ? [1, 0] : [0, 1];
    if (Math.abs(s[0][along[1]] - t[0][along[1]]) > 0.5) return false;
    const [one, other] = [s, t].map(([p, q]) => [
      Math.min(p[along[0]], q[along[0]]),
      Math.max(p[along[0]], q[along[0]]),
    ]);
    return Math.min(one[1], other[1]) - Math.max(one[0], other[0]) > 0.5;
  };
  for (const { view, wiring } of drawn) {
    /** Every wire's relations, by id, with the pair of sides its own figure gave it. */
    const pairs = new Map(
      /** @type {any[]} */ (wiring.sides ?? []).map((/** @type {any} */ entry) => [
        entry.id,
        entry,
      ]),
    );
    const boxOf = (/** @type {string} */ id) => /** @type {any} */ (wiring.cards.get(id));
    const used = (/** @type {string} */ card, /** @type {string} */ side) => {
      let count = 0;
      for (const path of /** @type {any[]} */ (wiring.paths))
        for (const relation of path.relations) {
          const entry = pairs.get(relation.id);
          if (!entry) continue;
          if (relation.from === card && entry.pair[0] === side) count += 1;
          if (relation.to === card && entry.pair[1] === side) count += 1;
        }
      return count;
    };
    /** Whether a wire may take another pair of its own through a side of the card that has room for it. */
    const movable = (/** @type {any} */ path, /** @type {string} */ card) =>
      path.relations.some((/** @type {any} */ relation) => {
        if (relation.from !== card && relation.to !== card) return false;
        const entry = pairs.get(relation.id);
        if (!entry) return false;
        return entry.picks.some((/** @type {any} */ pick) => {
          if (pick.out === entry.pair[0] && pick.in === entry.pair[1]) return false;
          const side = relation.from === card ? pick.out : pick.in;
          return used(card, side) < roomOf(boxOf(card), side);
        });
      });
    const wires = /** @type {any[]} */ (wiring.paths).map((/** @type {any} */ path) => ({
      path,
      name: path.relations.map((/** @type {any} */ one) => one.id).join("+"),
      cards: new Set(path.relations.flatMap((/** @type {any} */ one) => [one.from, one.to])),
      stretches: path.points
        .slice(1)
        .map((/** @type {number[]} */ point, /** @type {number} */ index) => [
          path.points[index],
          point,
        ]),
    }));
    wires.forEach((/** @type {any} */ one, /** @type {number} */ index) => {
      for (const other of wires.slice(index + 1)) {
        for (const card of [...one.cards].filter((/** @type {string} */ id) =>
          other.cards.has(id),
        )) {
          const every = (/** @type {(s: any, t: any) => boolean} */ test) =>
            one.stretches.some((/** @type {number[][]} */ s) =>
              other.stretches.some((/** @type {number[][]} */ t) => test(s, t)),
            );
          assert.ok(!every(shared), `${view.id}: ${one.name} and ${other.name} run on one line`);
          if (!every(crossing)) continue;
          assert.ok(
            !movable(one.path, card) && !movable(other.path, card),
            `${view.id}: ${one.name} and ${other.name} share ${card} and cross, and its sides have room for one`,
          );
        }
      }
    });
  }
});
