import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { seamWarnings } from "../src/poster/compose/seams.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A work's figures share one type step, so a view that does not stand at a larger one sets the names of the whole work
// smaller. The build names it (src/poster/compose/seams.mjs): the part whose text is wider than a card, or the seams its
// view's author could split it along, the tiers the view declares, else the model's groups that hold some of its parts
// and not all. The warning reads only what composing recorded, so these small views carry a record written here.

/** What composing records of a view whose rows do not stand at the step above the work's. */
const plateOf = (
  /** @type {string} */ id,
  held = /** @type {any} */ ({ reason: "rows" }),
  step = 0,
) => ({
  views: [id],
  step,
  composition: { held },
});

/** The views of a model as the build plans them, with `whole` as what the page says of the whole model. */
const plannedOf = (/** @type {any} */ model, whole = true) =>
  planViews(model, async (view) => ({
    fits: whole || view.origin !== "complete",
    width: 1,
    height: 1,
  }));

/** The warnings of a model's views, none of which stands at a larger step. */
async function warned(/** @type {any} */ model, whole = true) {
  const views = await plannedOf(model, whole);
  return seamWarnings(
    views.map(({ id }) => plateOf(id)),
    views,
    model,
  );
}

const SETS = "sets the work's names at 12 pt and not at 13.3, since its rows do not stand there.";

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
  // One tier declared in the view, one by a group's id, which the plates name by the group's label; a quotation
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
  assert.deepEqual(await warned(model), [
    {
      code: "plate_type_reduced",
      path: "/views/layers",
      message: `View layers ${SETS} Its author could split it along its tiers: "Front end", "The \\"back\\" end".`,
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
  assert.deepEqual(await warned(model), [
    {
      code: "plate_type_reduced",
      path: "/views/flow",
      message: `View flow ${SETS} Its author could split it along the groups that hold some of its 4 parts: "Readers" (2), "Writers" (1).`,
    },
  ]);
});

test("a view of one declared tier is named with its groups, as one without tiers is", async () => {
  const model = chain({
    groups: [{ id: "readers", label: "Readers", members: ["a", "b"] }],
    views: [{ id: "one", tiers: [{ id: "all", label: "All", members: ["a", "b", "c", "d"] }] }],
  });
  assert.deepEqual(
    (await warned(model)).map(({ message }) => message),
    [
      `View one ${SETS} Its author could split it along the groups that hold some of its 4 parts: "Readers" (2).`,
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
    seamWarnings([plateOf("near")], [view], { groups }).map(({ message }) => message),
    [
      `View near ${SETS} Its author could split it along the groups that hold some of its 2 parts: "Readers" (1).`,
    ],
  );
  // A plate whose view was not planned is an error of the caller's, named.
  assert.throws(() => seamWarnings([plateOf("gone")], [view], { groups }), /no planned view gone/u);
});

test("a view the publisher generated says that declaring views is how to split it", async () => {
  const groups = [
    { id: "readers", label: "Readers", members: ["a", "b"] },
    { id: "writers", label: "Writers", members: ["c", "d"] },
  ];
  // The whole of a model as one view; and, where a model's whole does not fit, the overview of group cards and each
  // group's own view with the neighbours it shows.
  const split = chain({ groups, views: undefined });
  const views = await plannedOf(split, false);
  assert.deepEqual(
    views.map(({ origin }) => origin),
    ["overview", "group", "group"],
  );
  assert.ok(views[1].components.some(({ context }) => context));
  assert.deepEqual(
    [...(await warned(validateModel(minimalModel()))), ...(await warned(split, false))].map(
      ({ path, message }) => [path, message],
    ),
    ["architecture", "overview", "readers", "writers"].map((id) => [
      `/views/${id}`,
      `View ${id} ${SETS} The model declares no views, and declaring views is how its author can split this one.`,
    ]),
  );
});

test("a view with neither tiers nor a group to split along says so", async () => {
  // No group; and groups of which one holds every part of the view and the other none of them.
  for (const model of [
    chain({}),
    chain({
      groups: [
        { id: "all", label: "All", members: ["a", "b", "c", "d"] },
        { id: "rest", label: "Rest", members: ["e", "f"] },
      ],
    }),
  ])
    assert.deepEqual(await warned(model), [
      {
        code: "plate_type_reduced",
        path: "/views/flow",
        message: `View flow ${SETS} It has no tier or group to split it along.`,
      },
    ]);
});

test("a part whose text is wider than a card is named, and a view that stands at the larger step is not", async () => {
  const model = chain({});
  const views = await plannedOf(model);
  const path = "/components/c/label";
  const held = { reason: "label_broken", id: "c", path, width: 300, room: 280 };
  assert.deepEqual(seamWarnings([plateOf("flow", held, 1)], views, model), [
    {
      code: "plate_type_reduced",
      path,
      message:
        "The name of c is wider than a card and sets the work's names at 13.3 pt and not at 16. Shorten it.",
    },
  ]);
  assert.deepEqual(seamWarnings([plateOf("flow", null)], views, model), []);
});

test("composing records which view keeps a work at a smaller step, and only that one", async () => {
  // Eleven parts in five declared tiers beside a view of two: the first does not stand at the largest step.
  const many = Array.from({ length: 11 }, (_, index) => index + 1);
  const model = validateModel(
    minimalModel({
      components: many.map((n) => ({ id: `p${n}`, label: `Part ${n}` })),
      relations: many
        .slice(1)
        .map((n) => ({ id: `r${n}`, from: `p${n - 1}`, to: `p${n}`, label: "hands over to" })),
      views: [
        {
          id: "tall",
          tiers: many.slice(0, 7).map((n) => ({ id: `t${n}`, label: `T${n}`, members: [`p${n}`] })),
        },
        { id: "small", members: ["p8", "p9"] },
      ],
    }),
  );
  const views = await plannedOf(model);
  const plates = composePlates(model, views, typefaces, icons);
  assert.ok(plates[0].step < 2);
  assert.deepEqual(
    plates.map(({ composition }) => composition.held),
    [{ reason: "rows" }, undefined],
  );
});
