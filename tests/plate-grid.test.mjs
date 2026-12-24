import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE, plateFrame } from "../src/house.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { bindSources } from "../src/sources/bind.mjs";
import { facesOf, paletteStyle, titleWeightOf } from "../src/style.mjs";
import { ETHOS_PROOF_PLANE_MODEL, graphModel, validateStyled } from "./fixtures/models.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { icons } from "./fixtures/strips.mjs";

// The contract of a style whose figures stand on a grid (`styles.<name>.figure.grid`): a view's rows and columns come
// from its graph and the page's region, never from its words; a work has one type step and one card; every figure
// fills its region; and a page's key samples exactly the marks its figure draws.

const STYLES = Object.freeze(["swiss", "notebook", "terminal"]);

/** Each style's own faces: a card is as wide as its words in the face they are set in. */
const FACES = Object.fromEntries(
  await Promise.all(
    STYLES.map(async (style) => [
      style,
      await loadTypefaces(facesOf({ style }), titleWeightOf({ style })),
    ]),
  ),
);

/** A model's plates in a style, planned as a build without a checkout plans them. */
async function platesIn(/** @type {string} */ name, /** @type {any} */ model) {
  const styled = { ...model, style: name, palette: null };
  const typefaces = FACES[name];
  const { style } = paletteStyle(styled, platesFacts(styled, bindSources(styled, undefined), null));
  const views = await planViews(styled, async (view) =>
    admitsView(styled, view, typefaces, icons, style),
  );
  return composePlates(styled, views, typefaces, icons, style);
}

/** The same graph in other words, each part's and each relation's of another length than its own. */
const reworded = (/** @type {any} */ model) => ({
  ...model,
  components: model.components.map((/** @type {any} */ one, /** @type {number} */ at) => ({
    ...one,
    label: "部件名称".slice(0, 2 + (at % 3)) + at,
  })),
  relations: model.relations.map((/** @type {any} */ one, /** @type {number} */ at) => ({
    ...one,
    label: `${"交给下一步".slice(0, 2 + (at % 4))}${at}`,
  })),
});

/** The row and the column, in tenths of the region's width, each part of a plate stands on. */
const placesOf = (/** @type {any} */ plate) => {
  const boxes = plate.report.parts.map((/** @type {any} */ { id, box }) => ({ id, ...box }));
  const rows = [...new Set(boxes.map(({ y }) => Math.round(y)))].sort((a, b) => a - b);
  const room = plate.width - 2 * plate.hang.x - boxes[0].width;
  return Object.fromEntries(
    boxes.map(({ id, x, y }) => [
      id,
      [rows.indexOf(Math.round(y)), Math.round((10 * (x - plate.hang.x)) / room)],
    ]),
  );
};

const ethos = await loadModel(ETHOS_PROOF_PLANE_MODEL, { icon: icons.has }).then(
  ({ model }) => model,
);
const drawn = Object.fromEntries(
  await Promise.all(STYLES.map(async (name) => [name, await platesIn(name, ethos)])),
);

test("a view's rows and columns are the same in any words", async () => {
  for (const name of STYLES) {
    const other = await platesIn(name, reworded(ethos));
    assert.deepEqual(other.map(placesOf), drawn[name].map(placesOf), name);
  }
});

test("a work has one type step and one card, and every figure keeps all it covers inside its region", () => {
  for (const name of STYLES) {
    const { body } = HOUSE.styles[name].page;
    const plates = drawn[name];
    assert.equal(new Set(plates.map(({ step }) => step)).size, 1);
    assert.equal(new Set(plates.map(({ composition }) => composition.grid.card)).size, 1);
    for (const plate of plates) {
      const frame = plateFrame(plate, HOUSE);
      const boxes = plate.report.parts.map((/** @type {any} */ { box }) => box);
      const at = (/** @type {number} */ px) => px / frame.pixelsPerPoint;
      // The field is the region: nothing hangs past the body on any side.
      assert.ok(Math.abs(frame.x - body.left) < 0.01, `${plate.views} is framed at ${frame.x}`);
      assert.ok(Math.abs(frame.y - body.top) < 0.01, `${plate.views} is framed at ${frame.y}`);
      assert.ok(
        Math.abs(frame.x + frame.width - body.right) < 0.01,
        `${plate.views} is framed wide`,
      );
      assert.ok(
        Math.abs(frame.y + frame.height - body.bottom) < 0.01,
        `${plate.views} is framed tall`,
      );
      // Cards stand one hang inside the region on each side, leaving the lanes a clear band inside it.
      const inset = at(plate.hang.x);
      const left = frame.x + at(Math.min(...boxes.map(({ x }) => x)));
      const right = frame.x + at(Math.max(...boxes.map(({ x, width }) => x + width)));
      assert.ok(Math.abs(left - (body.left + inset)) < 1, `${plate.views} starts at ${left}`);
      assert.ok(Math.abs(right - (body.right - inset)) < 1, `${plate.views} ends at ${right}`);
      assert.equal(new Set(boxes.map(({ width }) => width)).size, 1);
      // Down the page the cards keep the same inset at the top and the foot.
      const top = frame.y + at(Math.min(...boxes.map(({ y }) => y)));
      const bottom = frame.y + at(Math.max(...boxes.map(({ y, height }) => y + height)));
      assert.ok(top - body.top >= at(plate.hang.y) - 1, `${plate.views} down`);
      assert.ok(body.bottom - bottom >= at(plate.hang.y) - 1, `${plate.views} down`);
    }
  }
});

test("a page's key samples every mark its figure draws and no other, each once", () => {
  for (const name of STYLES)
    for (const { samples, lines, report, legend } of drawn[name]) {
      const cards = samples.filter(({ kinds }) => kinds);
      assert.equal(new Set(samples.map(({ svg }) => svg)).size, samples.length);
      assert.equal(
        cards.flatMap(({ kinds }) => kinds).reduce((sum, { count }) => sum + count, 0),
        report.parts.length,
      );
      const marks = samples.filter(({ label }) => label !== undefined);
      assert.deepEqual(
        marks.map(({ label }) => label),
        legend.filter(({ shape }) => shape !== "outside").map(({ label }) => label),
      );
      assert.equal(
        marks.length,
        lines.filter((/** @type {string} */ row) => row !== "relation").length,
      );
    }
});

test("the lines into a view's hub are drawn without a checkout, and keyed", () => {
  for (const name of STYLES) {
    const hubs = drawn[name].filter(({ lines }) => lines.includes("emphasis"));
    assert.ok(hubs.length > 0);
    for (const { legend } of hubs) assert.ok(legend.some(({ shape }) => shape === "hub"));
  }
});

test("a view the grid does not hold is refused, and the refusal says what it asks of the grid", async () => {
  const count = 8;
  const edges = Array.from({ length: count }, (_, from) =>
    Array.from({ length: count }, (__, to) => [from + 1, to + 1, `r${from}-${to}`]),
  )
    .flat()
    .filter(([from, to]) => from !== to);
  const dense = validateStyled(graphModel(count, edges));
  await assert.rejects(platesIn("notebook", dense), (error) =>
    /8 parts and 56 relations\. Split the view/u.test(
      JSON.stringify([error.message, error.problems]),
    ),
  );
});

/** Numbers in [0, 1) from a seed, the same on every run. */
const numbersFrom = (/** @type {number} */ seed) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};

/** A graph of `count` parts and about half as many relations again, drawn from a seed. */
function edgesFrom(/** @type {number} */ seed, /** @type {number} */ count) {
  const next = numbersFrom(seed * 7919 + count);
  const pairs = new Set();
  for (let tries = 0; tries < 60 && pairs.size < Math.ceil(count * 1.4); tries += 1) {
    const [from, to] = [1 + Math.floor(next() * count), 1 + Math.floor(next() * count)];
    if (from !== to && !pairs.has(`${to} ${from}`)) pairs.add(`${from} ${to}`);
  }
  return [...pairs].map((pair) => pair.split(" ").map(Number));
}

/** A graph's plate in the notebook style, every relation labelled by `labelOf`; or null where the grid refuses it. */
async function drawnGraph(count, edges, labelOf, extra = {}) {
  const labelled = edges.map(([from, to], at) => [from, to, labelOf(at)]);
  try {
    const [plate] = await platesIn("notebook", validateStyled(graphModel(count, labelled, extra)));
    return plate;
  } catch (error) {
    if (error.code === "plate_unfittable" || error.code === "plan_not_admitted") return null;
    throw error;
  }
}

test("relations that share their words and relations that do not take the same rows and columns", async () => {
  // Words that agree put relations on one bus or one trunk, which draws their wires and never moves a card. The two
  // figures are compared where both stand on their first arrangement; a wording that does not fit it may take a later.
  let compared = 0;
  const graphs = [
    [
      5,
      [
        [4, 1],
        [3, 5],
        [3, 1],
        [1, 5],
        [4, 5],
        [1, 2],
        [4, 3],
      ],
    ],
    [
      7,
      [
        [1, 5],
        [1, 7],
        [2, 6],
        [3, 1],
        [6, 7],
        [4, 5],
        [4, 7],
      ],
    ],
    ...Array.from({ length: 14 }, (_, at) => [5 + (at % 4), edgesFrom(at + 1, 5 + (at % 4))]),
  ];
  for (const [count, edges] of graphs) {
    const [apart, alike] = await Promise.all([
      drawnGraph(count, edges, (at) => `r${at}`),
      drawnGraph(count, edges, () => "r"),
    ]);
    const first = (plate) => plate?.composition.grid.arrangement === 0;
    if (!first(apart) || !first(alike) || apart.step !== alike.step) continue;
    compared += 1;
    assert.deepEqual(placesOf(alike), placesOf(apart), JSON.stringify(edges));
  }
  assert.ok(compared >= 12, `only ${compared} graphs were compared`);
});

test("a small view spreads over its region's card band, and a part alone stands in its middle", async () => {
  const tree = await drawnGraph(
    4,
    [
      [1, 2],
      [2, 3],
      [1, 4],
    ],
    (at) => `r${at}`,
  );
  const xs = tree.report.parts.map(({ box }) => [box.x - tree.hang.x, box.x + box.width]);
  const { body } = HOUSE.styles.notebook.page;
  assert.ok(Math.min(...xs.map(([left]) => left)) < 1);
  const right = (body.right - body.left) * HOUSE.plate.pixelsPerPoint - tree.hang.x;
  assert.ok(Math.abs(Math.max(...xs.map(([, end]) => end)) - right) < 1.5);
  const alone = await drawnGraph(1, [], String);
  const [{ box }] = alone.report.parts;
  assert.ok(Math.abs(box.x + box.width / 2 - alone.width / 2) < 1);
});

test("a declared tier keeps its row, cut only where it holds more cards than the grid has columns", async () => {
  const tiers = (/** @type {number[]} */ ...sizes) => {
    let next = 1;
    return sizes.map((size, at) => ({
      id: `t${at}`,
      label: `Tier ${at}`,
      members: Array.from({ length: size }, () => `c${next++}`),
    }));
  };
  const rowsOf = (plate) => {
    const tops = new Map();
    for (const { box } of plate.report.parts)
      tops.set(Math.round(box.y), (tops.get(Math.round(box.y)) ?? 0) + 1);
    return [...tops].sort(([a], [b]) => a - b).map(([, count]) => count);
  };
  const view = (list) => ({
    views: [{ id: "v", title: "V", question: "Which parts does the view show?", tiers: list }],
  });
  const edges = [
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 7],
  ];
  assert.deepEqual(rowsOf(await drawnGraph(7, edges, (at) => `r${at}`, view(tiers(4, 3)))), [4, 3]);
  assert.deepEqual(
    rowsOf(
      await drawnGraph(
        7,
        [
          [1, 3],
          [2, 4],
          [2, 7],
        ],
        (at) => `r${at}`,
        view(tiers(2, 5)),
      ),
    ),
    [2, 3, 2],
  );
});

test("a planned part is sampled on its own card, and no line stands for it", async () => {
  const model = graphModel(3, [
    [1, 2, "a"],
    [2, 3, "b"],
  ]);
  model.components[2].status = "planned";
  const [{ samples, lines }] = await platesIn("notebook", validateStyled(model));
  assert.ok(lines.includes("planned"));
  assert.deepEqual(
    samples.map(({ kinds, label }) => kinds?.map((kind) => kind.label) ?? label),
    [["component"], ["component (planned)"]],
  );
});

test("a name no card holds is refused by its part, and not as a view too dense", async () => {
  const model = graphModel(2, [[1, 2, "a"]]);
  model.components[0].label = "Deterministic publication of signed records and evidence";
  await assert.rejects(platesIn("notebook", validateStyled(model)), (error) => {
    const said = JSON.stringify([error.message, error.problems]);
    return /name of c1 is wider than a card/u.test(said) && !/Split the view/u.test(said);
  });
});

test("a work whose words do not fit one view is planned by its groups, and not refused", async () => {
  // The same graph stands whole in short words: what the plan asks of a view is asked with its words set.
  const LONG = [
    "hands the signed and verified publication record over to",
    "checks the whole evidence bundle and every signature of",
    "publishes the reviewed release and its evidence into",
    "asks for the current state held by",
    "stores every accepted revision within",
  ];
  const [groups, size] = [3, 4];
  const next = numbersFrom(104729);
  const within = (/** @type {number} */ group) => group * size + 1 + Math.floor(next() * size);
  const pairs = new Map();
  const add = (/** @type {number} */ from, /** @type {number} */ to) => {
    if (from !== to && !pairs.has(`${to} ${from}`)) pairs.set(`${from} ${to}`, [from, to]);
  };
  for (let group = 0; group < groups; group += 1)
    for (let tries = 0; tries < 24; tries += 1) add(within(group), within(group));
  for (let group = 1; group < groups; group += 1) add(within(0), within(group));
  const viewsOf = async (/** @type {(at: number) => string} */ labelOf) => {
    const edges = [...pairs.values()].map(([from, to], at) => [from, to, labelOf(at)]);
    const model = graphModel(groups * size, edges);
    model.groups = Array.from({ length: groups }, (_, group) => ({
      id: `g${group}`,
      label: `Group ${group}`,
      members: model.components.slice(group * size, (group + 1) * size).map(({ id }) => id),
    }));
    return (await platesIn("notebook", validateStyled(model))).flatMap(({ views }) => views);
  };
  assert.deepEqual(await viewsOf((at) => `r${at}`), ["architecture"]);
  assert.deepEqual(await viewsOf((at) => `${LONG[at % 5]} ${at}`), ["overview", "g0", "g1", "g2"]);
});
