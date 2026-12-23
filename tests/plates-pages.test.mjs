import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { loadIcons } from "../src/icons.mjs";
import { HOUSE, HOUSE_BODY, plateFrame } from "../src/house.mjs";
import { presentation } from "../src/kinds.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { plateFace } from "../src/pinned/face.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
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

/**
 * Plan a model's views and compose the plates' pages, as the build does. Where `only` names views, only theirs are composed: a plate is composed from its own view alone, so each
 * is the plate the whole set draws but for its page number, which counts from one in the subset.
 * @param {any} model
 * @param {string[] | null} [only]
 */
async function platesOf(model, only = null) {
  const planned = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  const views = only ? planned.filter(({ id }) => only.includes(id)) : planned;
  return { views, plates: composePlates(model, views, typefaces, icons) };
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

/** The plate of the ETHOS work's proof plane, its views given the summary and its parts longer names. */
async function proofPlane(summary) {
  const ethos = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  for (const view of ethos.views) view.summary = summary;
  for (const component of ethos.components) component.label += " at HEAD";
  const {
    plates: [proof],
  } = await platesOf(validateModel(ethos), ["proof"]);
  return proof;
}

test("every figure step is on the type scale, and no size passes 1.8 times its densest step", () => {
  const [first] = POSTER.steps;
  for (const step of POSTER.steps)
    for (const [role, size] of Object.entries(step)) {
      assert.ok(size >= POSTER.floor, `${role} is ${size} px`);
      assert.ok(POSTER.scale.includes(size), `${role} ${size} px is off the scale`);
      assert.ok(size <= 1.8 * first[role], `${role} ${size} px against ${first[role]} px`);
    }
});

test("each page of the plates draws its figure alone, beside its reading column", async () => {
  const { plates } = await aigwPlates();
  assert.ok(plates.length > 0);
  // The column at the body's right begins a gutter after the figure's share of the body.
  const { figure, gutter } = HOUSE.plates.grid;
  const column = HOUSE_BODY.x + HOUSE_BODY.width * figure + gutter;
  for (const plate of plates) {
    const frame = plateFrame(plate, HOUSE);
    const { x, width } = plate.extent;
    const right = frame.x + (x + width) / frame.pixelsPerPoint;
    assert.ok(
      right <= column,
      `plate ${plate.page} ends at ${right}, its column begins at ${column}`,
    );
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

test("a summary stands at the notes' head, and one that leaves them no room keeps the column and takes no notes", async () => {
  const long =
    "Each stage of the proof plane hands its evidence to the next one down, and every stage keeps its own record of what it checked.";
  const plane = await proofPlane(long);
  assert.equal(plane.reading, "notes");
  assert.equal(plane.notes.summary.text, long);
  const beside = await proofPlane(`${long} `.repeat(6).trim());
  assert.equal(beside.reading, "set");
  assert.equal(beside.notes, undefined);
  assert.equal(beside.composition.notes.why, "length");
  // The figure is the page's, whatever stands beside it.
  assert.equal(beside.svg, plane.svg);
});

test("a card's name is set on one line, a name wider than its card taking the largest size that fits", async () => {
  // The proof plane's longer names are wider than their cards at the plate's type step, so each takes a smaller size
  // rather than a second line: the largest on the house's scale that sets it within its card.
  const ethos = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  for (const view of ethos.views) view.summary = "What the proof view shows.";
  for (const component of ethos.components) component.label += " at HEAD";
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

test("the ETHOS proof plane is the plates plate of its own", async () => {
  const { views: planned, plates } = await platesOf(await loaded(ETHOS_PROOF_PLANE_MODEL));
  assert.deepEqual(
    plates.map(({ views }) => views),
    [["overview"], ["proof"]],
  );
  reportsItsView(planned, plates);
});

test("the publisher's own model plates each view it declares", async () => {
  const { views: planned, plates } = await platesOf(await loaded(SELF_MODEL));
  assert.deepEqual(
    plates.map(({ views }) => views),
    [["overview"], ["layout"], ["media"]],
  );
  reportsItsView(planned, plates);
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
  // One relation between two cards leaves most of the region blank at the
  // largest type step; the plate is still printed, with what it misses.
  const { plates } = await platesOf(validateModel(graphModel(2, [[1, 2]])));
  assert.equal(plates.length, 1);
  const [plate] = plates;
  assert.equal(plate.step, HOUSE.plates.grid.steps[0]);
  assert.ok(plate.misses.length);
  for (const miss of plate.misses)
    assert.ok(Math.abs(miss.value) > miss.limit || miss.measure === "blankBand", miss.measure);
});

test("a view the grid does not hold is refused by name", async () => {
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
      /View architecture cannot be laid out on its page's grid: the name of c1/u.test(
        error.message,
      ) &&
      error.problems[0].path === "/components/c1/label",
  );
  // Of two declared views the one the grid does not hold is refused, under the part its author can shorten.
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
      ["/components/c1/label"],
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
