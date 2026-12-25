import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates, figureWarnings } from "../src/poster/compose/plates.mjs";
import { mayLeave } from "../src/poster/compose/structure.mjs";
import { seamWarnings } from "../src/poster/compose/seams.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { bindSources } from "../src/sources/bind.mjs";
import { facesOf, paletteStyle, titleWeightOf } from "../src/style.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { BIG_BANK_MODEL, graphModel, validateStyled } from "./fixtures/models.mjs";
import { icons } from "./fixtures/strips.mjs";

// What a plate's drawing holds in its region, whatever the graph: a part outside stands beyond the boundary and a wire
// between two inside within it, a wire leaves the region only where the page leaves it room, a row takes as many cards as
// the region has columns, and a composition an author names stands beside the others without setting their type. The
// checks read the figure as drawn, over models made at random as well as by hand.

const faces = new Map();
/** A model's plates in a style, with the views they draw and the style they are drawn in. */
async function drawn(/** @type {any} */ given, name = "register") {
  const model = { ...validateStyled(given), style: name, palette: null };
  if (!faces.has(name))
    faces.set(name, await loadTypefaces(facesOf({ style: name }), titleWeightOf({ style: name })));
  const typefaces = faces.get(name);
  const { style } = paletteStyle(model, platesFacts(model, bindSources(model, undefined), null));
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const plates = composePlates(model, views, typefaces, icons, style);
  return { model, views, plates, style };
}

const OUTSIDE = { person: { label: "outside system", category: "external" } };
/** A graph whose parts named are outside the repository, in tiers of parts by number where given. */
const graph = (count, edges, outside = [], tiers = null) => {
  const model = graphModel(count, edges, {
    kinds: { ...graphModel(1, []).kinds, ...OUTSIDE },
    ...(tiers
      ? {
          views: [
            {
              id: "v",
              title: "V",
              question: "Which parts does the view show?",
              tiers: tiers.map((members, at) => ({
                id: `t${at}`,
                label: `Tier ${at}`,
                members: members.map((one) => `c${one}`),
              })),
            },
          ],
        }
      : {}),
  });
  for (const at of outside) model.components[at - 1].kind = "person";
  return model;
};

/** The corners of the boundary a figure draws, from its SVG. */
function boundaryOf({ svg }) {
  const dash = HOUSE.lines.rows.boundary.dash.join(" ").replaceAll(".", "\\.");
  const stepped = new RegExp(
    `<path d="([^"]+)" fill="none"[^>]*stroke-dasharray="${dash}"`,
    "u",
  ).exec(svg);
  if (stepped)
    return [...stepped[1].matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/gu)].map(([, x, y]) => [
      Number(x),
      Number(y),
    ]);
  const square = new RegExp(
    `<rect x="(-?[\\d.]+)" y="(-?[\\d.]+)" width="([\\d.]+)" height="([\\d.]+)"[^>]*stroke-dasharray="${dash}"`,
    "u",
  ).exec(svg);
  if (!square) return null;
  const [x, y, width, height] = square.slice(1).map(Number);
  return [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ];
}

/** Whether a point lies in a polygon, by the crossings of a ray from it. */
const holds = (corners, [x, y]) =>
  corners.reduce((inside, [xi, yi], at) => {
    const [xj, yj] = corners.at(at - 1);
    return yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !inside : inside;
  }, false);

/** What a plate's boundary says that is not so: a card on its wrong side, or an inside wire or its words beyond it. */
function untrue({ model, plates }) {
  const outside = new Set(
    model.components.filter(({ kind }) => kind === "person").map(({ id }) => id),
  );
  const relations = new Map(model.relations.map((one) => [one.id, one]));
  return plates.flatMap((plate) => {
    const corners = boundaryOf(plate);
    if (!corners) return [];
    /** How many corners of a box the boundary holds. */
    const held = ({ x, y, width, height }) =>
      [
        [x + 1, y + 1],
        [x + width - 1, y + 1],
        [x + 1, y + height - 1],
        [x + width - 1, y + height - 1],
      ].filter((point) => holds(corners, point)).length;
    const leaves = (/** @type {string} */ id) =>
      [relations.get(id).from, relations.get(id).to].some((end) => outside.has(end));
    const cards = plate.report.parts.flatMap(({ id, box }) =>
      held(box) === (outside.has(id) ? 0 : 4) ? [] : [`${id} stands with ${held(box)} corners in`],
    );
    const wires = plate.report.paths.flatMap(({ relations: named, points }) =>
      named.some(({ id }) => leaves(id)) || points.every((point) => holds(corners, point))
        ? []
        : [`${named[0].id} leaves`],
    );
    const words = plate.report.labels.flatMap(({ relations: named, box }) =>
      named.some(leaves) || held(box) === 4 ? [] : [`the words of ${named[0]} leave`],
    );
    return [...cards, ...wires, ...words];
  });
}

test("a part outside stands beyond the boundary, also in a tier between two of parts inside", async () => {
  const made = await drawn(
    graph(
      4,
      [
        [2, 3, "notifies"],
        [1, 3, "writes"],
      ],
      [2],
      [[1], [2], [3, 4]],
    ),
  );
  assert.ok(boundaryOf(made.plates[0]));
  assert.deepEqual(untrue(made), []);
});

test("the boundary is true of graphs made at random, in every style", async () => {
  let seed = 99;
  const next = (/** @type {number} */ most) => {
    seed = (seed * 48271) % 2147483647;
    return Math.floor((seed / 2147483647) * most);
  };
  const styles = Object.keys(HOUSE.styles);
  let bounded = 0;
  for (let at = 0; at < 48; at += 1) {
    const count = 3 + next(6);
    const parts = Array.from({ length: count }, (_, index) => index + 1);
    const edges = [];
    for (let left = next(Math.ceil(count * 1.6)); left >= 0; left -= 1) {
      const [from, to] = [1 + next(count), 1 + next(count)];
      if (from !== to) edges.push([from, to, ["calls", "reads the record of", "asks"][next(3)]]);
    }
    const tiers = [];
    for (const rest = [...parts]; next(2) || tiers.length;) {
      if (!rest.length) break;
      tiers.push(rest.splice(0, 1 + next(4)));
    }
    const outside = parts.filter(() => !next(3));
    const made = await drawn(
      graph(count, edges, outside, tiers.length ? tiers : null),
      styles[at % styles.length],
    ).catch((error) => {
      // A graph the region does not hold is refused by its code; any other error is a fault.
      assert.ok(error.code, error.stack);
      return null;
    });
    if (!made) continue;
    bounded += made.plates.filter(boundaryOf).length;
    assert.deepEqual(untrue(made), [], `graph ${at}`);
  }
  assert.ok(bounded >= 20, `${bounded} plates with a boundary`);
});

test("a wire under a view's only row stands inside the boundary, and the row in the middle of the region", async () => {
  const made = await drawn(
    graph(
      4,
      [
        [1, 2, "calls"],
        [2, 3, "calls"],
        [1, 3, "asks"],
        [3, 4, "sends"],
      ],
      [4],
      [[1, 2, 3, 4]],
    ),
  );
  const [plate] = made.plates;
  assert.deepEqual(untrue(made), []);
  const [{ box }] = plate.report.parts;
  assert.ok(
    Math.abs(box.y + box.height / 2 - plate.height / 2) < box.height,
    `${box.y} of ${plate.height}`,
  );
});

test("a part drawn without a box takes no width from the others of its column", async () => {
  const model = graph(
    3,
    [
      [1, 2, "calls"],
      [2, 3, "writes"],
    ],
    [],
    [[1], [2], [3]],
  );
  const names = ["Accepted change register", "Queue", "Log"];
  for (const [at, label] of names.entries()) model.components[at].label = label;
  const widths = async (/** @type {string} */ style) =>
    (await drawn(model, style)).plates[0].report.parts.map(({ box }) => box.width);
  // Cards in a column share their edges; words without a box have none, and a wire beside them starts on blank paper.
  const boxed = await widths("register");
  assert.equal(new Set(boxed).size, 1);
  const [long, ...short] = await widths("monograph");
  // Short words keep the least width a part's wires are given, half the widest card a column allows.
  assert.equal(new Set(short).size, 1);
  assert.ok(short[0] < long, `${short[0]} of ${long}`);
});

test("a wire and its words leave their region only on a page that leaves them room, or at the least type step", async () => {
  // Every part of a row of four is joined to its neighbour, so each gap holds a label, and a relation skips the row.
  const edges = [
    [1, 3, "reads"],
    [3, 4, "hands the record to"],
    [4, 5, "hands the record to"],
    [5, 6, "hands the record to"],
    [1, 7, "asks"],
    [2, 7, "asks again"],
    [4, 7, "sends"],
  ];
  const tiers = [
    [1, 2],
    [3, 4, 5, 6],
    [7, 8],
  ];
  for (const name of ["register", "monograph", "signature", "swiss", "notebook"]) {
    const { plates } = await drawn(graph(8, edges, [], tiers), name);
    for (const { width, step, report } of plates) {
      if (step === HOUSE.plates.grid.steps.at(-1)) continue;
      const across = [
        ...report.paths.flatMap(({ points }) => points.map(([x]) => x)),
        ...report.labels.flatMap(({ box }) => [box.x, box.x + box.width]),
      ];
      // The region is the figure's field and `hang` the inset its cards stand at, so an outer lane runs inside the
      // region's edge, in the band between the cards and the edge.
      assert.ok(Math.min(...across) >= -0.5 && Math.max(...across) <= width + 0.5, name);
    }
  }
});

test("a sheet's ring and the wire under it keep clear of the field's edge, whatever the layout", async () => {
  // A relation from the first tier to the third runs round the cards when the outer lane has room for its ring; where
  // the cards fill the field the lane has none, and the figure routes inside instead of pressing the ring on the edge.
  const edges = [
    [2, 3, "draws each stage"],
    [3, 4, "draws on the canvas"],
    [1, 4, "drives the browser"],
  ];
  const tiers = [[1], [2, 3], [4]];
  for (const model of [graph(4, edges, [], tiers), graph(4, edges, [4], tiers)]) {
    const { plates, style } = await drawn(model, "drawing");
    assert.ok(plates.length > 0);
    for (const { width, step, report } of plates) {
      const { clear } = figureMetrics(
        figureStyles(POSTER.steps[step], style.tokens.style?.figure),
      ).spacing;
      const xs = [
        ...report.paths.flatMap(({ points }) => points.map(([x]) => x)),
        ...report.labels.flatMap(({ box }) => [box.x, box.x + box.width]),
      ];
      assert.ok(
        Math.min(...xs) >= clear - 0.5 && Math.max(...xs) <= width - clear + 0.5,
        `step ${step}: ${Math.min(...xs)}..${Math.max(...xs)} in ${width}`,
      );
    }
  }
});

test("a tier is cut only where the region has fewer columns, whatever another tier holds", async () => {
  const tiers = [6, 5, 5, 5].reduce((made, size) => {
    const from = made.flat().length;
    return [...made, Array.from({ length: size }, (_, at) => from + at + 1)];
  }, /** @type {number[][]} */ ([]));
  const edges = tiers.slice(1).map(([first], at) => [tiers[at][0], first]);
  const { plates } = await drawn(graph(21, edges, [], tiers), "monograph");
  const rows = new Map();
  for (const { box } of plates[0].report.parts)
    rows.set(Math.round(box.y), (rows.get(Math.round(box.y)) ?? 0) + 1);
  assert.equal(plates[0].composition.grid.columns, 5);
  assert.deepEqual(
    [...rows].sort(([a], [b]) => a - b).map(([, count]) => count),
    [3, 3, 5, 5, 5],
  );
});

test("rows may be layered under a narrower limit, and two hubs of four parts leave no wire crossed", async () => {
  const layered = await drawn(
    graph(4, [
      [2, 1],
      [1, 4],
      [3, 2],
    ]),
  );
  assert.equal(layered.plates[0].composition.bounded, true);
  // Two parts that both lead to the same four cross six times from one side of them.
  const [both] = (
    await drawn(
      graph(
        6,
        [1, 2].flatMap((from) => [3, 4, 5, 6].map((to) => [from, to, "asks"])),
      ),
    )
  ).plates;
  assert.equal(both.measures.crossings, 0);
});

/** How many ends of a plate's wires stand on the side of a card, where no straight arrow to its neighbour does. */
const sidesOf = (/** @type {any} */ { report }) =>
  report.paths.filter(
    ({ points: [[x, y], [, next]], points }) =>
      points.length === 3 &&
      Math.abs(y - next) < 0.5 &&
      report.parts.some(
        ({ box }) =>
          (Math.abs(x - box.x) < 1 || Math.abs(x - box.x - box.width) < 1) &&
          y > box.y + 1 &&
          y < box.y + box.height - 1,
      ),
  ).length;

test("a wire leaves a card by its side where its way is plainer by it, and crosses none", async () => {
  // The first part leads past the row of three to the last: round them, from its side to the other's.
  const { plates } = await drawn(
    graph(
      6,
      [
        [1, 2, "asks"],
        [1, 3, "asks"],
        [1, 4, "asks"],
        [2, 5, "tells"],
        [3, 5, "tells"],
        [4, 5, "tells"],
        [1, 5, "reads"],
        [5, 6, "sends"],
      ],
      [],
      [[1], [2, 3, 4], [5], [6]],
    ),
  );
  assert.equal(plates[0].measures.crossings, 0);
  assert.ok(sidesOf(plates[0]) > 0, "no wire leaves by a side");
});

test("two relations between the same two parts, turned back past a part between them, lie one within the other", async () => {
  const { plates } = await drawn(
    graph(
      4,
      [
        [2, 4, "asks"],
        [4, 2, "answers"],
      ],
      [],
      [[1, 2, 3, 4]],
    ),
  );
  assert.equal(plates[0].measures.crossings, 0);
});

test("a composition an author names takes a type step of its own and sets no other view's", async () => {
  const parts = Array.from({ length: 11 }, (_, at) => at + 1);
  const view = (/** @type {string} */ id, /** @type {any} */ more) => ({
    id,
    title: id,
    question: "Which parts does the view show?",
    ...more,
  });
  const tall = parts
    .slice(0, 7)
    .map((at) => ({ id: `t${at}`, label: `Tier ${at}`, members: [`c${at}`] }));
  const model = (/** @type {any} */ composition) =>
    graphModel(
      11,
      parts.slice(1).map((at) => [at - 1, at, "hands over to"]),
      {
        views: [
          view("tall", { tiers: tall, ...composition }),
          view("small", { members: ["c8", "c9"] }),
        ],
      },
    );
  // In rows the tall view holds the whole work at a smaller step.
  const rows = await drawn(model({}));
  assert.ok(rows.plates.every(({ step }) => step < 2));
  assert.equal(seamWarnings(rows.plates, rows.views, rows.model).length, 1);
  for (const composition of ["matrix", "radial", "spine"]) {
    const { plates, views, model: loaded } = await drawn(model({ composition }));
    const [named, small] = plates;
    assert.equal(named.composition.kind, composition);
    assert.equal(small.step, 2);
    // The strips of the work are drawn on the scale of its own step on every plate.
    assert.deepEqual([named.workStep, small.workStep], [2, 2]);
    assert.deepEqual(seamWarnings(plates, views, loaded), []);
  }
});

test("a matrix is not drawn on a page that sets its own key or schedules, and its record says so", async () => {
  const edges = [
    [1, 2],
    [2, 3],
    [1, 3],
  ];
  const model = graphModel(3, edges, {
    views: [
      { id: "v", title: "V", question: "Q?", members: ["c1", "c2", "c3"], composition: "matrix" },
    ],
  });
  for (const name of ["drawing", "swiss", "notebook"]) {
    const { plates, style } = await drawn(model, name);
    assert.deepEqual(plates[0].composition.refused, { kind: "matrix", why: "page" }, name);
    assert.ok(
      figureWarnings(plates, style).some(({ code }) => code === "plate_composition_unfitted"),
    );
  }
});

test("a boundary's name with no clear place keeps its own, and the view is not refused for it", async () => {
  const bank = JSON.parse(await fs.readFile(BIG_BANK_MODEL, "utf8"));
  const { plates } = await drawn(bank, "drawing");
  assert.equal(plates.length, 2);
  for (const plate of plates) assert.ok(plate.runs.some(({ text }) => text.endsWith(bank.title)));
});

test("a warning of a name names the one that is too wide, once, where its author writes it", async () => {
  const model = graph(
    4,
    [
      [1, 3],
      [2, 4],
    ],
    [],
    [
      [1, 2],
      [3, 4],
    ],
  );
  // The first name has fewer letters than the second and is wider.
  model.locale = "zh-CN";
  model.components[0].label = "数据处理与归档平台服务中心";
  model.components[1].label = "Internationalization";
  const { plates, style } = await drawn(model);
  const reduced = figureWarnings(plates, style).filter(({ code }) => code === "plate_name_reduced");
  assert.deepEqual(
    reduced.map(({ path }) => path),
    ["/components/c1/label"],
  );
  assert.match(
    reduced[0].message,
    /^Plate 01 sets a row of names at .* "数据处理与归档平台服务中心" is wider/u,
  );
});

test("a kind or a group whose words no card holds is refused where the model writes them", async () => {
  const kind = graph(2, [[1, 2]], [], [[1, 2]]);
  kind.kinds.long = { label: "a service that runs in the background of the host" };
  kind.components[0].kind = "long";
  await assert.rejects(drawn(kind), ({ problems }) =>
    problems.some(({ path }) => path === "/kinds/long/label"),
  );
});

test("the name of a card on a sheet stands under the number in its corner at every type step", () => {
  const look = HOUSE.styles.drawing.figure;
  const tag = HOUSE.styles.drawing.page.sheet.markHeight * HOUSE.plate.pixelsPerPoint;
  for (const step of HOUSE.plates.grid.steps) {
    const styles = figureStyles(POSTER.steps[step], look);
    const { size, line } = styles.name;
    const capitals = figureMetrics(styles).card.margin + (line - size) / 2 + 0.18 * size;
    assert.ok(capitals >= tag, `${capitals} under ${tag}`);
  }
});

test("words longer than the place their line was routed for stand on one row where an arrangement holds them", async () => {
  const words = "runs compare, accept and verify";
  const { plates } = await drawn(
    graph(
      3,
      [
        [1, 2, words],
        [2, 3, "asks"],
      ],
      [],
      [[1], [2], [3]],
    ),
  );
  assert.ok(plates[0].runs.some(({ text }) => text === words));
});

test("a wire may leave its region only where the page leaves it paper, or at the least type step", () => {
  const { hang, steps } = HOUSE.plates.grid;
  assert.equal(mayLeave({ aside: hang.x }, hang, 10, 2), true);
  assert.equal(mayLeave({ aside: 0 }, hang, 0, 2), true);
  assert.equal(mayLeave({ aside: 0 }, hang, 10, steps.at(-1)), true);
  assert.equal(mayLeave({ aside: 0 }, hang, 10, 2), false);
});
