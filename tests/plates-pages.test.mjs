import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { headLinesOf } from "../src/plates/head.mjs";
import { loadIcons } from "../src/icons.mjs";
import { presentation } from "../src/kinds.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { plateFace } from "../src/pinned/face.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates, gutterFor } from "../src/poster/compose/plates.mjs";
import { loadTypefaces, requireGlyphs } from "../src/poster/text.mjs";
import {
  HOUSE_STYLE,
  POSTER,
  figureMetrics,
  figureStyles,
  linesOf,
} from "../src/poster/tokens.mjs";
import {
  AIGW_MODEL,
  BIG_BANK_MODEL,
  ETHOS_PROOF_PLANE_MODEL,
  SELF_MODEL,
  graphModel,
  minimalModel,
} from "./fixtures/models.mjs";
import { differences } from "./fixtures/pinned-face.mjs";

const [typefaces, icons] = await Promise.all([loadTypefaces(), loadIcons()]);

// The plates' body, 1504 by 714 points, in pixels at two thirds of a
// point each.
const BODY = Object.freeze({ width: 2256, height: 1071 });

/**
 * Plan a model's views and compose the plates' pages, as the build does: each plate's head measured as the page
 * sets it. Where `only` names views, only theirs are composed: a plate is composed from its own view alone, so each
 * is the plate the whole set draws but for its page number, which counts from one in the subset.
 * @param {any} model
 * @param {string[] | null} [only]
 */
async function platesOf(model, only = null) {
  const style = { ...HOUSE_STYLE, head: headLinesOf };
  const planned = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const views = only ? planned.filter(({ id }) => only.includes(id)) : planned;
  return { views, plates: composePlates(model, views, typefaces, icons, style) };
}

const loaded = async (file) => (await loadModel(file, { icon: icons.has })).model;

/**
 * AIGW's model with its views and plates, planned and composed once for the tests that read them.
 * @type {Promise<{ model: any, views: any[], plates: any[] }> | undefined}
 */
let aigw;
const aigwPlates = () =>
  (aigw ??= loaded(AIGW_MODEL).then(async (model) => ({ model, ...(await platesOf(model)) })));

/** Every plate's figure reports the components, groups and relations of its view, and no other. */
function reportsItsView(views, plates) {
  for (const [index, plate] of plates.entries())
    assert.deepEqual(differences(views[index], plateFace(plate.report)), {}, plate.views[0]);
}

/**
 * The plate of the ETHOS work's proof plane, its views given the summary and its parts longer names. Under their
 * own names the figure wires alike at the full width and at 80 percent of the body, one crossing and no route
 * defect, so the summary is set beside it; 18 characters more to each name widen the cards until the figure has
 * a route defect at 80 percent that it has not at the full width. Only the proof view's plate is composed.
 */
async function proofPlane(summary) {
  const ethos = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  for (const view of ethos.views) view.summary = summary;
  for (const component of ethos.components) component.label += " of one exact HEAD";
  const {
    plates: [proof],
  } = await platesOf(validateModel(ethos), ["proof"]);
  return proof;
}

/** The x or y of each numbered tier label a plate draws. */
const tierNumbers = (plate, axis) =>
  [...plate.svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="14"/gu)].map((match) =>
    Number(match[axis === "x" ? 1 : 2]),
  );

test("every figure step is on the type scale, and no size passes 1.8 times its densest step", () => {
  const [first] = POSTER.steps;
  for (const step of POSTER.steps)
    for (const [role, size] of Object.entries(step)) {
      assert.ok(size >= POSTER.floor, `${role} is ${size} px`);
      assert.ok(POSTER.scale.includes(size), `${role} ${size} px is off the scale`);
      assert.ok(size <= 1.8 * first[role], `${role} ${size} px against ${first[role]} px`);
    }
});

test("each page of the plates draws its figures alone, within the plates' body", async () => {
  const { plates } = await aigwPlates();
  assert.ok(plates.length > 0);
  for (const plate of plates) {
    assert.ok(plate.width <= BODY.width, `plate ${plate.page} is ${plate.width} px wide`);
    assert.ok(plate.height <= BODY.height, `plate ${plate.page} is ${plate.height} px high`);
    assert.match(plate.svg, new RegExp(`viewBox="0 0 ${plate.width} ${plate.height}"`, "u"));
    // No paper and no text: the plates' page is the paper, and Typst sets
    // the head, the key and every run.
    assert.doesNotMatch(plate.svg, /<rect width="\d+" height="\d+" fill=/u);
    assert.doesNotMatch(plate.svg, /<text|<path fill="#[0-9A-Fa-f]{6}" d="M[^"]*Z|NaN|undefined/u);
    assert.ok(plate.runs.length > 0);
  }
});

test("AIGW's plates are the same twice and none crosses a wire or runs one beside a card", async () => {
  const { model, ...first } = await aigwPlates();
  const second = await platesOf(model);
  assert.deepEqual(
    first.plates.map(({ views }) => views),
    [["overview"], ["authority"], ["adapters"]],
  );
  assert.deepEqual(first.plates, second.plates);
  for (const plate of first.plates)
    assert.deepEqual([plate.measures.crossings, plate.measures.routes], [0, 0], plate.views[0]);
});

test("the plates plate names each kind its figure shows in its parts' captions, and its legend names none", async () => {
  const { model, views, plates } = await aigwPlates();
  for (const plate of plates) {
    const shown = views
      .filter(({ id }) => plate.views.includes(id))
      .flatMap(({ components }) => components.map((component) => presentation(model, component)));
    const texts = new Set(plate.runs.map(({ text }) => text));
    for (const { label } of shown) assert.ok(texts.has(label), `plate ${plate.page}: ${label}`);
    assert.ok(
      plate.legend.every((entry) => !("kind" in entry) && !("icon" in entry)),
      `plate ${plate.page}`,
    );
    for (const entry of plate.legend) assert.equal(typeof entry.label, "string");
  }
  reportsItsView(views, plates);
});

test("a view with a summary sets it beside the body's one figure ratio, and a view without one keeps the body", async () => {
  // Six tiers of one card each, stating nothing: a chain as tall as the body and a sixth as wide.
  const base = graphModel(
    6,
    Array.from({ length: 5 }, (_, index) => [index + 1, index + 2]),
    {
      views: [
        {
          id: "chain",
          tiers: Array.from({ length: 6 }, (_, index) => ({
            id: `t${index + 1}`,
            label: `Tier ${index + 1}`,
            members: [`c${index + 1}`],
          })),
        },
      ],
    },
  );
  // The same chain, each part stating a detail.
  const detailed = {
    ...base,
    components: base.components.map((component) => ({
      ...component,
      details: { owns: `one thing in ${component.id}` },
    })),
  };
  // Without a summary or a detail to set, the same chain keeps the body.
  const {
    plates: [bare],
  } = await platesOf(validateModel(base));
  assert.deepEqual([bare.share, bare.reading], [1, "none"]);
  // With a summary to set and nothing to note, it keeps the body's one ratio of figure to reading, the summary beside
  // it: the house's seven tenths of the body, the same on every plate.
  const {
    plates: [narrow],
  } = await platesOf(
    validateModel({
      ...base,
      views: base.views.map((view) => ({ ...view, summary: "What the chain view shows." })),
    }),
  );
  assert.deepEqual([narrow.share, narrow.width, narrow.reading], [0.75, 1692, "set"]);
  // Drawn as a spine its author names, the chain sets no notes over a kind that cannot carry them, and without a
  // summary it keeps the body: no page states a source path for a figure to give way to.
  const {
    plates: [spine],
  } = await platesOf(
    validateModel({
      ...base,
      views: base.views.map((view) => ({ ...view, composition: "spine" })),
    }),
  );
  assert.deepEqual(
    [spine.composition.kind, spine.composition.notes, spine.share, spine.width, spine.reading],
    ["spine", { why: "kind" }, 1, BODY.width, "none"],
  );
  // In tiers, each part stating a detail, each has a note: the notes stand beside the figure in the reading's
  // column, numbered down the chain, and the figure keeps the house's share of the body.
  const {
    plates: [noted],
  } = await platesOf(validateModel(detailed));
  assert.deepEqual([noted.share, noted.width, noted.reading], [0.75, 1692, "notes"]);
  const { place, share, shown, numbers } = noted.composition.notes;
  assert.deepEqual(
    [place, share, shown, numbers],
    ["beside", 0.75, "details", ["c1", "c2", "c3", "c4", "c5", "c6"]],
  );
  // The layout view without its summary sets its parts' notes beside its figure in the reading's column; the figure is drawn
  // three type steps smaller for them, and the record says so.
  const self = JSON.parse(await fs.readFile(SELF_MODEL, "utf8"));
  for (const view of self.views) delete view.summary;
  const {
    plates: [layout],
  } = await platesOf(validateModel(self), ["layout"]);
  assert.deepEqual([layout?.share, layout?.width, layout?.reading], [0.75, 1692, "notes"]);
  const notes = layout?.composition.notes;
  assert.deepEqual([notes?.place, notes?.share, notes?.shown], ["beside", 0.75, "details"]);
  assert.deepEqual(notes?.gave, { step: 3 });
});

test("a view with a summary sets it at the notes' head, in the body's one figure ratio", async () => {
  const self = JSON.parse(await fs.readFile(SELF_MODEL, "utf8"));
  for (const view of self.views) view.summary = `What the ${view.id} view shows.`;
  const { plates } = await platesOf(validateModel(self), ["layout", "media"]);
  // The layout view sets its summary at the notes' head in the reading's column, and its figure keeps its type
  // step: at the body's one ratio the column holds the notes at the house's text size without the figure giving
  // anything up. No summary stands above the figure.
  const layout = plates.find(({ views: [id] }) => id === "layout");
  assert.deepEqual([layout?.share, layout?.width, layout?.reading], [0.75, 1692, "notes"]);
  assert.equal(layout?.standfirst, undefined);
  assert.equal(layout?.composition.notes.gave, undefined);
  assert.equal(layout?.composition.notes.size, undefined);
  // The media view's parts' notes stand beside its figure, the summary at their head, and the figure keeps the
  // house's share of the body.
  const media = plates.find(({ views: [id] }) => id === "media");
  assert.deepEqual([media?.share, media?.width, media?.reading], [0.75, 1692, "notes"]);
  assert.deepEqual(
    [media?.composition.notes.place, media?.composition.notes.share],
    ["beside", 0.75],
  );
  // Its parts stating nothing and claiming no path, the media view is set at the body's one figure ratio, wiring no
  // worse than at the full width, so it gives up the notes' column at no cost to its type.
  const quiet = validateModel({
    ...self,
    components: self.components.map((part) => ({ ...part, details: {}, files: [] })),
  });
  const {
    plates: [plain],
  } = await platesOf(quiet, ["media"]);
  assert.deepEqual([plain?.share, plain?.width, plain?.reading], [0.75, 1692, "set"]);
  // The ETHOS proof plane with its longer names sets its notes with the summary at their head, and its figure keeps
  // its type step and its wiring there.
  const plane = await proofPlane("What the proof view shows.");
  assert.deepEqual([plane?.share, plane?.width, plane?.reading], [0.75, 1692, "notes"]);
  assert.equal(plane?.composition.notes.gave, undefined);
  assert.equal(plane?.standfirst, undefined);
  assert.equal(plane?.height, 1071);
});

test("a long summary is set at the notes' head, and one too long for the column keeps it and takes no notes", async () => {
  // The proof plane's two-line summary stands at the notes' head, and the figure keeps its type step.
  const long =
    "Each stage of the proof plane hands its evidence to the next one down, and every stage keeps its own record of what it checked.";
  const plane = await proofPlane(long);
  assert.deepEqual([plane?.reading, plane?.share], ["notes", 0.75]);
  assert.equal(plane?.notes.summary.text, long);
  assert.equal(plane?.composition.notes.gave, undefined);
  // Six times as long, the summary takes more of the fixed column than the notes leave: the column and the figure
  // keep the house's one ratio, the summary stands whole beside the figure, and the plate takes no notes, recording
  // that the column could not hold them.
  const beside = await proofPlane(`${long} `.repeat(6).trim());
  assert.deepEqual([beside?.reading, beside?.share, beside?.width], ["set", 0.75, 1692]);
  assert.equal(beside?.notes, undefined);
  assert.equal(beside?.composition.notes.why, "length");
});

test("a card's name is set on one line, a name wider than its card taking the largest size that fits", async () => {
  // The proof plane's longer names are wider than their cards at the plate's type step, so each takes a smaller size
  // rather than a second line: the largest on the house's scale that sets it within its card.
  const ethos = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  for (const view of ethos.views) view.summary = "What the proof view shows.";
  for (const component of ethos.components) component.label += " of one exact HEAD";
  const model = validateModel(ethos);
  const {
    plates: [plane],
  } = await platesOf(model, ["proof"]);
  const styles = figureStyles(POSTER.steps[plane.step]);
  const { pad } = figureMetrics(styles).card;
  const labels = new Map(model.components.map(({ id, label }) => [id, label]));
  const sizes = POSTER.scale
    .filter(
      (size) => size >= Math.max(POSTER.floor, styles.detail.size) && size <= styles.name.size,
    )
    .reverse();
  /** The largest of the sizes that sets a card's label on one line within its card, or the least. */
  const fitted = (part) =>
    sizes.find(
      (size) =>
        typefaces.measure(labels.get(part.id), { ...styles.name, size }) <=
        part.box.width - 2 * pad,
    ) ?? sizes.at(-1);
  // The cards of one row set their names at one size, the smallest that row's names take, so a row reads as one line
  // of names rather than a card set smaller than its neighbours.
  const rows = new Map();
  for (const part of plane.report.parts)
    rows.set(Math.round(part.box.y), [...(rows.get(Math.round(part.box.y)) ?? []), part]);
  let shrunk = 0;
  for (const parts of rows.values()) {
    const row = Math.min(...parts.map(fitted));
    for (const part of parts) {
      const runs = plane.runs.filter((run) => run.component === part.id && run.weight === 700);
      assert.equal(runs.length, 1, `${part.id} sets its name on one line`);
      assert.equal(runs[0].size, row, `${part.id} at ${runs[0].size} px`);
      if (row < styles.name.size) shrunk += 1;
    }
  }
  assert.ok(shrunk > 0, "the plane's longer names take a smaller size");
});

test("a page drawn as a sheet draws a view its body refuses at the plate's step at a denser one", async () => {
  // The prototype's sheet puts a body 1504 points wide under the head; its height is a token, so a test takes it as
  // the sheet's own: at 360 points the fixture's proof view is not laid out at the plate's step, at 528 it is.
  const sheetOf = (height) => ({
    ...HOUSE_STYLE,
    tokens: {
      ...HOUSE_STYLE.tokens,
      style: {
        ...HOUSE_STYLE.tokens.style,
        page: { foot: "sheet", body: { top: 48, bottom: 48 + height, left: 48, right: 1552 } },
      },
    },
  });
  const model = await loaded(ETHOS_PROOF_PLANE_MODEL);
  const planned = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, sheetOf(528)),
  );
  const proof = planned.find(({ id }) => id === "proof");
  // Narrower than the plate's own step admits it, the fit states the step, and the drawing fills the body at it.
  const tight = admitsView(model, proof, typefaces, icons, sheetOf(360));
  assert.equal(tight.fits, true);
  assert.ok(tight.scale > 1, `the proof view is drawn at a denser step; got ${tight.scale}`);
  assert.equal(tight.height, 360 * 1.5 * tight.scale);
  // The same view at the prototype's own body keeps the plate's step, as does a page not drawn as a sheet.
  assert.equal(admitsView(model, proof, typefaces, icons, sheetOf(528)).scale, 1);
  assert.equal(admitsView(model, proof, typefaces, icons, HOUSE_STYLE).scale, 1);
  // A body no step admits is still refused.
  assert.throws(() => admitsView(model, proof, typefaces, icons, sheetOf(240)), {
    code: "plate_unfittable",
  });
  // The plate carries the step it drew at.
  const {
    plates: [plate],
  } = await platesOf(
    validateModel(JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"))),
    ["proof"],
  );
  assert.equal(plate.scale, undefined);
  assert.ok(plate.height > 0);
});

test("the ETHOS proof plane is the plates plate of its own", async () => {
  const { views: planned, plates } = await platesOf(await loaded(ETHOS_PROOF_PLANE_MODEL));
  assert.deepEqual(
    plates.map(({ views }) => views),
    [["overview"], ["proof"]],
  );
  reportsItsView(planned, plates);
});

test("the publisher's own model plates each view without crossings, its overview's tier labels in one column", async () => {
  const { views: planned, plates } = await platesOf(await loaded(SELF_MODEL));
  assert.deepEqual(
    plates.map(({ views }) => views),
    [["overview"], ["layout"], ["media"]],
  );
  reportsItsView(planned, plates);
  for (const plate of plates) assert.equal(plate.measures.crossings, 0, plate.views[0]);
  // The overview's five tiers start at different columns; their numbered
  // labels still stand in one straight column.
  const numbers = tierNumbers(plates[0], "x");
  assert.equal(numbers.length, 5);
  assert.equal(new Set(numbers).size, 1);
});

test("the tier-label column is as wide as its labels need and no wider than its token", () => {
  assert.equal(gutterFor(typefaces, []), 0);
  const tier = figureStyles(/** @type {any} */ (POSTER.steps.at(-1))).tier;
  const short = gutterFor(typefaces, ["Edge", "Core"]);
  assert.ok(short < POSTER.spacing.rowColumn, `${short} px for two short labels`);
  assert.ok(short >= typefaces.measure("Edge", tier) + 64);
  assert.equal(
    gutterFor(typefaces, ["A tier label far longer than any column could hold on one line"]),
    POSTER.spacing.rowColumn,
  );
});

test("tier labels stand before the edge their tier starts at when that leaves less of the plate blank", async () => {
  // AIGW's overview starts its tiers at different edges, the four inside the
  // boundary at the boundary's edge and the clients outside it further left:
  // labels in one column leave paper between it and the tiers that start
  // further in, so the plate sets each label before its own tier's edge. Its parts state nothing and claim no path
  // here, so the plate sets no notes and its figure keeps the body.
  const aigw = JSON.parse(await fs.readFile(AIGW_MODEL, "utf8"));
  const quiet = validateModel({
    ...aigw,
    components: aigw.components.map((part) => ({ ...part, details: {}, files: [] })),
  });
  const {
    plates: [plate],
  } = await platesOf(quiet, ["overview"]);
  assert.deepEqual([plate?.share, plate?.composition.notes], [1, { why: "none" }]);
  assert.equal(plate?.composition.tierLabels, "edges");
  const numbers = tierNumbers(plate, "x");
  assert.ok(numbers.length > 1);
  assert.ok(new Set(numbers).size > 1, "every label stands in one column");
  // With its parts' notes beside it, the figure keeps its share of the body, and there its labels stand as they do
  // without notes: before the edge their tier starts at.
  const { plates: noted } = await aigwPlates();
  const beside = noted.find(({ views: [id] }) => id === "overview");
  assert.deepEqual(
    [beside?.reading, beside?.composition.notes.share, beside?.composition.tierLabels],
    ["notes", 0.75, "column"],
  );
  assert.equal(new Set(tierNumbers(beside, "x")).size, 1);
});

test("a wrapped tier's label stands level with its first row beside a bracket over its rows", async () => {
  // Nine workers are more than one row holds, so their tier wraps onto two rows
  // under the one card that calls them all.
  const model = validateModel(
    graphModel(
      10,
      Array.from({ length: 9 }, (_, index) => [10, index + 1]),
      {
        views: [
          {
            id: "wide",
            tiers: [
              { id: "entry", label: "Entry", members: ["c10"] },
              {
                id: "workers",
                label: "Workers",
                members: Array.from({ length: 9 }, (_, index) => `c${index + 1}`),
              },
            ],
          },
        ],
      },
    ),
  );
  const {
    plates: [plate],
  } = await platesOf(model);
  assert.equal(plate.composition.tierLabels, "column");
  const brackets = [
    ...plate.svg.matchAll(/<path d="M[\d.]+,([\d.]+) H[\d.]+ V([\d.]+) H[\d.]+" fill="none"/gu),
  ].map(([, top, bottom]) => [Number(top), Number(bottom)]);
  assert.equal(brackets.length, 1);
  const [[top, bottom]] = brackets;
  const [, label] = tierNumbers(plate, "y");
  // The workers' label stands level with the first of the rows its bracket
  // spans, which are taller than one card row.
  assert.ok(
    top < label && label < (top + bottom) / 2,
    `label at ${label}, bracket ${top}–${bottom}`,
  );
  assert.ok(bottom - top > 300, `bracket ${bottom - top} px`);
});

test("a plate lays its rows out uncentred when centring crosses a relation that skips a row", async () => {
  // Centred, the AIGW authority view's lone credential store sits under the
  // middle of the row above it, so the relation from native discovery past it
  // to the synchronizer turns across the store's wire to the adapter contract.
  // Placement weighs only the wires between neighbouring rows, so the plate
  // measures the uncentred rows as well and draws those.
  const { plates } = await aigwPlates();
  const plate = plates.find(({ views }) => views.includes("authority"));
  assert.equal(plate?.composition.centring, null);
  assert.equal(plate?.measures.crossings, 0);
});

test("statuses and the boundary appear in the drawing", async () => {
  const base = JSON.parse(await fs.readFile(BIG_BANK_MODEL, "utf8"));
  base.components[1].status = "planned";
  base.components[2].status = "retired";
  base.relations[0].status = "planned";
  base.relations[1].status = "retired";
  const { plates } = await platesOf(validateModel(base));
  const drawn = plates.map(({ svg }) => svg).join("\n");
  const boundary = linesOf(HOUSE_STYLE.lines).boundary();
  assert.ok(drawn.includes(`stroke-dasharray="${boundary.dash}"`), "the boundary's chain line");
  assert.ok(
    drawn.includes(`stroke-dasharray="${linesOf(HOUSE_STYLE.lines).status("retired")}"`),
    "a retired line's dots",
  );
  const shapes = new Set(plates.flatMap(({ legend }) => legend.map(({ shape }) => shape)));
  for (const shape of ["boundary", "outside", "planned", "retired"])
    assert.ok(shapes.has(shape), shape);
});

test("a plate records the balance gates it misses rather than refusing them", async () => {
  // One relation between two cards leaves most of the body blank at the
  // largest type step; the plate is still printed, with what it misses.
  const { plates } = await platesOf(validateModel(graphModel(2, [[1, 2]])));
  assert.equal(plates.length, 1);
  const [plate] = plates;
  assert.equal(plate.step, POSTER.steps.length - 1);
  assert.ok(plate.misses.length);
  for (const miss of plate.misses)
    assert.ok(Math.abs(miss.value) > miss.limit || miss.measure === "blankBand", miss.measure);
});

test("a view no composition lays out in the body is refused by name", async () => {
  const base = graphModel(4, [
    [1, 2],
    [2, 3],
    [3, 4],
  ]);
  base.components[0] = { ...base.components[0], label: "Unbreakable".repeat(9) };
  const model = validateModel(base);
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  assert.throws(
    () => composePlates(model, views, typefaces, icons),
    (error) =>
      error.code === "plate_unfittable" &&
      /View architecture cannot be laid out in the plates' body/u.test(error.message) &&
      error.problems[0].path === "/views/architecture",
  );
  // Two declared views that no composition lays out are refused together, each problem under its own view.
  const two = validateModel({
    ...base,
    views: [
      { id: "first", members: ["c1", "c2"] },
      { id: "second", members: ["c3", "c4"] },
    ],
  });
  await assert.rejects(platesOf(two), (error) => {
    assert.equal(error.code, "plate_unfittable");
    assert.deepEqual(
      error.problems.map(({ path }) => path),
      ["/views/first"],
    );
    return true;
  });
  // A plan without groups whose only view is refused asks for structure, naming why.
  await assert.rejects(platesOf(model), (error) => {
    assert.equal(error.code, "plan_requires_structure");
    assert.ok(error.problems.some(({ code }) => code === "plate_unfittable"));
    return true;
  });
});

test("CJK labels compose and characters the fonts lack are refused", () => {
  const model = validateModel(
    minimalModel({
      title: "网关架构",
      question: "请求如何到达上游？",
      components: [
        { id: "a", label: "客户端" },
        { id: "b", label: "统一网关", details: { 职责: ["鉴权", "路由"] } },
      ],
      relations: [{ id: "a-b", from: "a", to: "b", label: "发送请求" }],
    }),
  );
  const view = {
    id: "view",
    title: model.title,
    question: model.question,
    summary: model.summary,
    origin: "complete",
    tiers: null,
    components: model.components,
    relations: model.relations,
  };
  assert.equal(admitsView(model, view, typefaces, icons).fits, true);
  requireGlyphs(typefaces, [{ path: "/title", text: model.title }]);
  assert.throws(
    () =>
      requireGlyphs(typefaces, [
        { path: "/title", text: "ok" },
        { path: "/components/0/label", text: "smile 😀" },
      ]),
    (error) =>
      error.code === "glyphs_missing" &&
      error.problems.length === 1 &&
      error.problems[0].path === "/components/0/label",
  );
});
