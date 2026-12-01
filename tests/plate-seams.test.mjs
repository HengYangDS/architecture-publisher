import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { seamWarnings } from "../src/poster/compose/seams.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A plate whose figure is set at the smallest type step, a matrix aside, is warned of, with the seams its view's author
// could split it along: the tiers the view declares, else the model's groups that hold some of its parts and not all.
// A figure too large for any larger step takes seconds of layout to compose; the warning reads only what composing
// recorded, the plate's kind and step, so these small views are composed and their record set at the smallest step.

/** A model's views and their plates, each composed in the house's style. */
async function composed(model) {
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  return { model, views, plates: composePlates(model, views, typefaces, icons) };
}

/** A plate's record as composing writes it for a figure set at the smallest type step. */
const atSmallest = (plate) => ({
  ...plate,
  step: 0,
  composition: { ...plate.composition, step: 0 },
});

/** The warnings of a model's plates, each set at the smallest type step. */
const warned = ({ model, views, plates }) => seamWarnings(plates.map(atSmallest), views, model);

/**
 * Six parts, `a` to `f`, related in a chain, and the view `flow` of the first four drawn in tiers, as its author names;
 * `extra` adds groups or replaces the views. Groups hold no part in common.
 */
const chain = (extra) =>
  validateModel(
    minimalModel({
      components: ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"].map((label, index) => ({
        id: "abcdef"[index],
        label,
      })),
      relations: ["ab", "bc", "cd", "de", "ef"].map(([from, to]) => ({
        id: `${from}-${to}`,
        from,
        to,
        label: "feeds",
      })),
      views: [{ id: "flow", members: ["a", "b", "c", "d"], composition: "tiers" }],
      ...extra,
    }),
  );

test("a view in tiers at the smallest type step is named with its tiers, by their labels", async () => {
  // One tier declared in the view, one by a group's id, which the edition names by the group's label; a quotation
  // mark in a label is escaped.
  const model = chain({
    groups: [{ id: "back", label: 'The "back" end', members: ["c", "d"] }],
    views: [
      {
        id: "layers",
        tiers: [{ id: "front", label: "Front end", members: ["a", "b"] }, "back"],
      },
    ],
  });
  const found = await composed(model);
  assert.equal(found.plates[0].composition.kind, undefined);
  assert.deepEqual(warned(found), [
    {
      code: "plate_type_smallest",
      path: "/views/layers",
      message:
        'View layers is set at the smallest type step; its author could split it along its tiers: "Front end", "The \\"back\\" end".',
    },
  ]);
});

test("a view without tiers is named with the groups that hold some of its parts, each with how many", async () => {
  const model = chain({
    groups: [
      // A group counts only the parts of the view it holds; one that holds none of them is no seam.
      { id: "readers", label: "Readers", members: ["a", "b"] },
      { id: "elsewhere", label: "Elsewhere", members: ["f"] },
      { id: "writers", label: "Writers", members: ["c", "e"] },
    ],
  });
  assert.deepEqual(warned(await composed(model)), [
    {
      code: "plate_type_smallest",
      path: "/views/flow",
      message:
        'View flow is set at the smallest type step; its author could split it along the groups that hold some of its 4 parts: "Readers" (2), "Writers" (1).',
    },
  ]);
});

test("a view of one declared tier is named with its groups, as one without tiers is", async () => {
  const model = chain({
    groups: [{ id: "readers", label: "Readers", members: ["a", "b"] }],
    views: [{ id: "one", tiers: [{ id: "all", label: "All", members: ["a", "b", "c", "d"] }] }],
  });
  assert.deepEqual(
    warned(await composed(model)).map(({ message }) => message),
    [
      'View one is set at the smallest type step; its author could split it along the groups that hold some of its 4 parts: "Readers" (2).',
    ],
  );
});

test("a declared view's groups are counted over its own parts, the context it shows aside", () => {
  const view = {
    id: "near",
    origin: /** @type {const} */ ("declared"),
    tiers: null,
    components: [{ id: "a" }, { id: "b" }, { id: "c", context: true }],
    relations: [],
  };
  const groups = [
    { label: "Readers", members: ["a"] },
    { label: "Outside", members: ["c"] },
  ];
  assert.deepEqual(
    seamWarnings([{ views: ["near"], composition: { step: 0 } }], [view], { groups }).map(
      ({ message }) => message,
    ),
    [
      'View near is set at the smallest type step; its author could split it along the groups that hold some of its 2 parts: "Readers" (1).',
    ],
  );
  // A plate whose view was not planned is an error of the caller's, named.
  assert.throws(
    () => seamWarnings([{ views: ["gone"], composition: { step: 0 } }], [view], { groups }),
    /no planned view gone/u,
  );
});

test("a view the publisher generated says that declaring views is how to split it", async () => {
  const generated = (id) =>
    `View ${id} is set at the smallest type step; the model declares no views, and declaring views is how its author can split this one.`;
  const groups = [
    { id: "readers", label: "Readers", members: ["a", "b"] },
    { id: "writers", label: "Writers", members: ["c", "d"] },
  ];
  // The whole of a model as one view, drawn in tiers; and, where a model's whole does not fit, the overview of group
  // cards and each group's own view with the neighbours it shows.
  const whole = await composed(validateModel(minimalModel()));
  const model = chain({ groups, views: undefined });
  const views = await planViews(model, async (view) => ({
    fits: view.origin !== "complete",
    width: 1,
    height: 1,
  }));
  const split = { model, views, plates: composePlates(model, views, typefaces, icons) };
  assert.deepEqual(
    [...views.map(({ origin }) => origin), whole.views[0].origin],
    ["overview", "group", "group", "complete"],
  );
  assert.ok(views[1].components.some(({ context }) => context));
  assert.deepEqual(
    [...warned(whole), ...warned(split)].map(({ path, message }) => [path, message]),
    ["architecture", "overview", "readers", "writers"].map((id) => [`/views/${id}`, generated(id)]),
  );
});

test("a view with neither tiers nor a group to split along says so", async () => {
  const none =
    "View flow is set at the smallest type step and has no tier or group to split it along.";
  // No group; and groups of which one holds every part of the view and the other none of them.
  for (const model of [
    chain({}),
    chain({
      groups: [
        { id: "all", label: "All", members: ["a", "b", "c", "d"] },
        { id: "rest", label: "Rest", members: ["e", "f"] },
      ],
    }),
  ]) {
    const found = await composed(model);
    assert.equal(found.views[0].tiers, null);
    assert.deepEqual(
      warned(found).map(({ code, path, message }) => [code, path, message]),
      [["plate_type_smallest", "/views/flow", none]],
    );
  }
});

test("a matrix at the smallest type step is not warned of, and a radial figure or a spine is", async () => {
  const found = await composed(
    denseModel({}, { views: [{ id: "dense", members: DENSE, composition: "matrix" }] }),
  );
  const [matrix] = found.plates;
  assert.equal(matrix.composition.kind, "matrix");
  assert.deepEqual(warned(found), []);
  // A radial figure and a spine record their kind as a matrix does.
  for (const kind of ["radial", "spine"]) {
    const plate = { ...matrix, composition: { ...matrix.composition, kind } };
    assert.deepEqual(
      warned({ ...found, plates: [plate] }).map(({ code, path }) => [code, path]),
      [["plate_type_smallest", "/views/dense"]],
      kind,
    );
  }
});

test("a view in tiers at a larger type step is not warned of", async () => {
  const { model, views, plates } = await composed(chain({}));
  assert.equal(plates[0].composition.kind, undefined);
  assert.ok(plates[0].composition.step > 0);
  assert.deepEqual(seamWarnings(plates, views, model), []);
});
