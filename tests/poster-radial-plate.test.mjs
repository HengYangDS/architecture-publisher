import assert from "node:assert/strict";
import test from "node:test";
import { planViews } from "../src/plan/views.mjs";
import { composePlates, compositionWarnings } from "../src/poster/compose/plates.mjs";
import { ringOf, rings } from "../src/poster/compose/radial.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { insideLength } from "../src/layout/measure.mjs";
import { minimalModel, validateStyled as validateModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A view whose author names the radial figure is drawn round its centre (src/poster/compose/radial.mjs), the part
// related to the most others, in the region its page gives every figure; where none can be drawn there the plate keeps
// its rows, records why, and the build is warned.

/** The parts of the views these tests draw: a centre and the parts round it. */
const PARTS = Object.freeze([
  ["centre", "Build graph"],
  ["p1", "Script"],
  ["p2", "Narration"],
  ["p3", "Soundtrack"],
  ["p4", "Pictures"],
  ["p5", "Captions"],
]);

/** The centre's five relations out to the parts round it. */
const SPOKES = Object.freeze(
  PARTS.slice(1).map(([id]) => /** @type {[string, string]} */ (["centre", id])),
);

/**
 * A model of the six parts and one view of them all, which names the radial figure, its relations each `[from, to]`;
 * `outside` names a part outside the repository.
 * @param {Array<[string, string]>} pairs
 * @param {string} [outside]
 */
const ringModel = (pairs, outside) =>
  validateModel(
    minimalModel({
      kinds: { external: { label: "external system", category: "external", icon: "landmark" } },
      components: PARTS.map(([id, label]) => ({
        id,
        label,
        ...(id === outside ? { kind: "external" } : {}),
      })),
      relations: pairs.map(([from, to], index) => ({ id: `r${index}`, from, to, label: "builds" })),
      views: [{ id: "films", members: PARTS.map(([id]) => id), composition: "radial" }],
    }),
  );

/** A model's views, planned as the build plans them. */
const viewsOf = (model) => planViews(model, async () => ({ fits: true, width: 1, height: 1 }));

/** A model's plates, each view composed in the house's style. */
async function platesOf(model) {
  return composePlates(model, await viewsOf(model), typefaces, icons);
}

test("a radial plate records its kind and its centre, and stands beside its page's reading column", async () => {
  const [plate] = await platesOf(ringModel([...SPOKES, ["p1", "p2"]]));
  const { kind, centre, step, refused } = plate.composition;
  assert.deepEqual(
    { kind, centre, refused },
    { kind: "radial", centre: "centre", refused: undefined },
  );
  assert.equal(plate.step, step);
  // Its lines run at a slant from the centre: no bend, and its measures count them as the grid's are counted.
  assert.deepEqual(
    [plate.measures.crossings, plate.measures.routes, plate.measures.bends],
    [0, 0, 0],
  );
  assert.equal(plate.unfitted, undefined);
  assert.deepEqual(compositionWarnings([plate]), []);
});

test("a radial figure joins its centre to each part it relates to by a straight line, and its chord touches no card", async () => {
  const [plate] = await platesOf(ringModel([...SPOKES, ["p1", "p2"]]));
  const boxes = new Map(plate.report.parts.map(({ id, box }) => [id, box]));
  const pathOf = (/** @type {string} */ id) =>
    plate.report.paths.find(({ relations }) => relations.some((relation) => relation.id === id));
  const by = (/** @type {number[]} */ point, box, /** @type {number} */ distance) =>
    point[0] >= box.x - distance &&
    point[0] <= box.x + box.width + distance &&
    point[1] >= box.y - distance &&
    point[1] <= box.y + box.height + distance;
  SPOKES.forEach(([, to], index) => {
    const { points } = pathOf(`r${index}`);
    // One straight stretch, from the centre's card to the part's, which its arrowhead ends at.
    assert.equal(points.length, 2, `the spoke to ${to} bends`);
    assert.ok(by(points[0], boxes.get("centre"), 2), `the spoke to ${to} starts at ${points[0]}`);
    assert.ok(by(points[1], boxes.get(to), 16), `the spoke to ${to} ends at ${points[1]}`);
  });
  const { points } = pathOf("r5");
  for (const box of boxes.values())
    for (let index = 1; index < points.length; index += 1) {
      const inside = { x: box.x + 1, y: box.y + 1, width: box.width - 2, height: box.height - 2 };
      assert.equal(insideLength(points[index - 1], points[index], inside), 0);
    }
});

test("a part outside the repository stands beyond the boundary round the centre and the parts inside", async () => {
  const model = ringModel([...SPOKES, ["p1", "p2"]], "p5");
  const [plate] = await platesOf(model);
  assert.equal(plate.composition.kind, "radial");
  // The figure the plate draws, laid out as the composer lays it out in its region.
  const [view] = await viewsOf(model);
  const scene = { model, typefaces, icons, style: HOUSE_STYLE };
  const {
    figures: [{ layout }],
  } = rings(scene, view, { width: plate.width, height: plate.height }, ringOf(view));
  const { boundary, cards } = layout;
  const within = (box) =>
    box.x >= boundary.x &&
    box.y >= boundary.y &&
    box.x + box.width <= boundary.x + boundary.width &&
    box.y + box.height <= boundary.y + boundary.height;
  const apart = (box) =>
    box.x >= boundary.x + boundary.width ||
    box.x + box.width <= boundary.x ||
    box.y >= boundary.y + boundary.height ||
    box.y + box.height <= boundary.y;
  for (const id of ["centre", "p1", "p2", "p3", "p4"]) assert.ok(within(cards.get(id)), id);
  assert.ok(apart(cards.get("p5")));
});

test("a centre outside the repository is not drawn round, and the plate records why", async () => {
  const [plate] = await platesOf(ringModel([...SPOKES, ["p1", "p2"]], "centre"));
  assert.equal(plate.composition.kind, undefined);
  assert.deepEqual(plate.composition.refused, { kind: "radial", why: "boundary" });
  assert.equal(plate.unfitted, "radial");
});

test("a view of two parts has no ring: it keeps its rows, and the build is warned", async () => {
  const [pair] = await platesOf(
    validateModel(
      minimalModel({ views: [{ id: "pair", members: ["a", "b"], composition: "radial" }] }),
    ),
  );
  assert.equal(pair.composition.kind, undefined);
  assert.deepEqual(pair.composition.refused, { kind: "radial", why: "parts" });
  assert.equal(pair.unfitted, "radial");
  assert.deepEqual(
    compositionWarnings([pair]).map(({ code, path }) => `${code} ${path}`),
    ["plate_composition_unfitted /views/pair/composition"],
  );
});
