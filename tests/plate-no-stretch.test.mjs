import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { headLinesOf } from "../src/edition/head.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";
import { graphModel } from "./fixtures/models.mjs";
import { HOUSE_TOKENS, icons, part, stripStyle, typefaces } from "./fixtures/strips.mjs";

// No card is stretched to fill its plate: a card is as large as its content and its type step make it. A store the
// row above reads is a card in its column, not a band across the figure; an outside card of the last column keeps its
// row's height, not the figure's; a figure's rows keep the places placement gave them; and where the band set a
// larger type step, the plate takes the smaller step its plain card allows.

/** The fill a plate recorded before no card was stretched. */
const STRETCHED = Object.freeze(["bands", "unbanded", "sides", "unsided", "justified"]);

// The film view's parts as the English edition of Film Kit states them: each one file of its whole bytes, in its newest
// age band.
const FILM = {
  "console-command": [22115, 0],
  "narration-command": [8093, 0],
  "film-and-editions": [122573, 0],
  "word-checks": [129419, 0],
  "thought-takes": [99940, 0],
  "picture-audits": [312951, 0],
  "picture-rendering": [205939, 0],
};

/** A model's plates, its views planned as the build plans them. */
async function composedOf(/** @type {any} */ model) {
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  return composePlates(model, views, typefaces, icons);
}

/** The plate of a fixture model's one view, without measured facts. */
async function fixturePlate(/** @type {string} */ name) {
  const read = JSON.parse(
    await fs.readFile(new URL(`./fixtures/models/${name}`, import.meta.url), "utf8"),
  );
  const [plate] = await composedOf(validateModel(read));
  return plate;
}

/** Each part's box on a plate, by its id. */
const boxesOf = (/** @type {any} */ plate) =>
  new Map(plate.report.parts.map((/** @type {any} */ { id, box }) => [id, box]));

/**
 * A model of cards `c1` to `c<count>` in the tiers given, wired by `[from, to, label]` edges between their numbers,
 * whose last card is a store of the category given.
 */
function storeModel(count, edges, tiers, category) {
  return validateModel(
    graphModel(count, edges, {
      kinds: {
        service: { label: "service" },
        store: { label: "store", category, icon: "box" },
      },
      components: Array.from({ length: count }, (_, index) => ({
        id: `c${index + 1}`,
        label: `Component ${index + 1}`,
        kind: index === count - 1 ? "store" : "service",
      })),
      views: [
        {
          id: "view",
          title: "View",
          tiers: tiers.map((members, index) => ({ id: `t${index}`, label: `T${index}`, members })),
        },
      ],
    }),
  );
}

test("a store that the row above reads is a card in its column, as wide as its text, and no plate records a band", async () => {
  const [plate] = await composedOf(
    storeModel(
      5,
      [
        [1, 5, "reads"],
        [2, 5, "reads"],
        [3, 5, "reads"],
      ],
      [["c1", "c2", "c3", "c4"], ["c5"]],
      "database",
    ),
  );
  assert.deepEqual(
    STRETCHED.filter((key) => key in plate.composition),
    [],
  );
  const boxes = boxesOf(plate);
  const widest = Math.max(...["c1", "c2", "c3", "c4"].map((id) => boxes.get(id).width));
  assert.ok(boxes.get("c5").width <= widest, `${boxes.get("c5").width} against ${widest}`);
});

test("an outside card of the figure's last column keeps its row's height", async () => {
  // The supervision view of the Responses proxy's English edition: its service manager, outside the system, stood
  // the figure's height beside the two parts that use it.
  const plate = await fixturePlate("openai-responses-proxy-supervision.json");
  assert.deepEqual(
    STRETCHED.filter((key) => key in plate.composition),
    [],
  );
  const boxes = boxesOf(plate);
  const manager = boxes.get("service-manager");
  // It stands in one row: every other card shares its row and its height, or lies wholly above or below it.
  for (const [id, box] of boxes) {
    if (id === "service-manager") continue;
    const apart = box.y + box.height <= manager.y || box.y >= manager.y + manager.height;
    assert.ok(apart || (box.y === manager.y && box.height === manager.height), id);
  }
});

test("a figure's rows keep the places placement gave them, and the plate draws no justified figure", async () => {
  // A plate that missed the blank rectangle and took, beside its chosen figure, the same figure with each row of two
  // or more cards spread across the width.
  const tiers = [["c1", "c2", "c3"], ["c4"], ["c5", "c6", "c7"], ["c8"]];
  const edges = /** @type {Array<[number, number, string]>} */ (
    [
      [1, 4],
      [3, 4],
      [4, 6],
      [4, 7],
      [5, 8],
      [6, 8],
      [7, 8],
    ].map(([from, to]) => [from, to, "calls"])
  );
  const [plate] = await composedOf(
    validateModel(
      graphModel(8, edges, {
        views: [
          {
            id: "view",
            title: "View",
            tiers: tiers.map((members, index) => ({
              id: `t${index}`,
              label: `T${index}`,
              members,
            })),
          },
        ],
      }),
    ),
  );
  assert.deepEqual(
    STRETCHED.filter((key) => key in plate.composition),
    [],
  );
  // The neighbouring cards of each row stand one column gap apart, the lattice's gap widened no further than its
  // bound; spread across the width, they stood further apart.
  const { spacing } = figureMetrics(figureStyles(POSTER.steps[plate.step]));
  /** @type {Map<number, Array<{ x: number, width: number }>>} */
  const rows = new Map();
  for (const box of boxesOf(plate).values()) rows.set(box.y, [...(rows.get(box.y) ?? []), box]);
  const gaps = [...rows.values()].flatMap((row) =>
    row
      .toSorted((a, b) => a.x - b.x)
      .flatMap((box, index, sorted) =>
        index ? [box.x - sorted[index - 1].x - sorted[index - 1].width] : [],
      ),
  );
  assert.ok(gaps.length > 0);
  for (const gap of gaps)
    assert.ok(
      Math.abs(gap - gaps[0]) < 0.5 &&
        gap >= spacing.column - 0.5 &&
        gap <= spacing.column * spacing.columnSpread + 0.5,
      `gaps ${gaps.join(", ")} within ${spacing.column} and ${spacing.column * spacing.columnSpread}`,
    );
});

test("the matrix's rule reads the figure in tiers with every card a card", async () => {
  // Seven of eleven parts read the store at the foot. Drawn as a band, the store kept the figure in tiers at the full
  // width under two route defects; drawn as a card, as a part of the code is, it leaves four, and the view is drawn
  // as a matrix whatever the store's category.
  const edges = /** @type {Array<[number, number, string]>} */ ([
    [1, 6, "calls"],
    [1, 8, "calls"],
    [1, 10, "calls"],
    [2, 10, "calls"],
    [4, 10, "calls"],
    [5, 9, "calls"],
    ...[3, 4, 6, 7, 8, 9, 10].map((from) => [from, 11, "reads"]),
  ]);
  for (const category of ["database", "backend"]) {
    const model = validateModel(
      graphModel(11, edges, {
        kinds: { service: { label: "service" }, store: { label: "store", category, icon: "box" } },
        components: Array.from({ length: 11 }, (_, index) => ({
          id: `c${index + 1}`,
          label: `Component ${index + 1}`,
          kind: index === 10 ? "store" : "service",
        })),
      }),
    );
    const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
    const [plate] = composePlates(model, views, typefaces, icons);
    assert.deepEqual(
      [plate.composition.kind, plate.composition.tiers],
      ["matrix", { routes: 4 }],
      category,
    );
  }
});

test("a plate whose band set a larger type step sets the step its plain card allows", async () => {
  // The film view of the Film Kit's English edition, its strips drawn as its edition draws them: the film repository
  // outside the system, which the parts at the figure's foot write, was drawn as a band at type step 2; drawn as a
  // card, the figure is set at step 0, as the owner's rule that type never outranks a core rule of the design has it.
  const read = JSON.parse(
    await fs.readFile(new URL("./fixtures/models/filmkit-film.json", import.meta.url), "utf8"),
  );
  const model = validateModel(read);
  const parts = new Map(
    Object.entries(FILM).map(([id, [bytes, band]]) => [id, part([[`${id}/all`, bytes, band]])]),
  );
  const style = { ...stripStyle(HOUSE_TOKENS, parts, model), head: headLinesOf };
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const [plate] = composePlates(model, views, typefaces, icons, style);
  assert.deepEqual(
    STRETCHED.filter((key) => key in plate.composition),
    [],
  );
  const boxes = boxesOf(plate);
  const widest = Math.max(
    ...[...boxes].filter(([id]) => id !== "film-repository").map(([, box]) => box.width),
  );
  assert.ok(boxes.get("film-repository").width <= widest);
  assert.equal(plate.step, 0);
});
