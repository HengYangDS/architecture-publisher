import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { barePlan, takenPlan, takesBeside, takesRanked } from "../src/poster/compose/terms.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { HOUSE_TOKENS, icons, part, stripStyle, typefaces } from "./fixtures/strips.mjs";

// The terms on which a plate in tiers takes another drawing of its figure beside its chosen one
// (src/poster/compose/terms.mjs): the justified figure, its side cards and a ranked layout, each weighed on the plate
// as it would be published.

/**
 * A plate as its terms read it: no gate missed, no crossing or route defect, a blank share of 0.1, names at 24 px,
 * no label and no side card, unless said otherwise.
 * @param {Partial<import("../src/poster/compose/terms.mjs").Published>} [read]
 * @returns {import("../src/poster/compose/terms.mjs").Published}
 */
const plate = (read = {}) => ({
  misses: [],
  crossings: 0,
  routes: 0,
  blank: 0.1,
  name: 24,
  lines: new Map(),
  sides: [],
  ...read,
});

/**
 * A view's plans, by the terms each is asked for (`sided`, `upright`, `sided ranked`, `upright ranked`), each the
 * plate it publishes; a ranked plan not given draws as the plan it ranks. The plan with its side cards took those it
 * publishes, and those given (`took`), in its figures, and its guards drew `unsided` upright. The plans asked for are
 * kept, in order, each once.
 * @param {Record<string, import("../src/poster/compose/terms.mjs").Published>} plans
 * @param {{ took?: string[], unsided?: string[] }} [sided]
 */
function view(plans, { took = [], unsided = [] } = {}) {
  /** @type {string[]} */
  const asked = [];
  /** @type {Map<string, { name: string, triedSides: boolean, unsided: string[] }>} */
  const made = new Map();
  const plate = {
    plan: (/** @type {{ upright?: boolean, ranked?: boolean }} */ { upright, ranked }) => {
      const name = `${upright ? "upright" : "sided"}${ranked ? " ranked" : ""}`;
      if (!made.has(name)) {
        asked.push(name);
        const drawn = plans[name] ? name : name.replace(" ranked", "");
        const triedSides = !upright && plans[drawn].sides.length + took.length > 0;
        made.set(name, { name: drawn, triedSides, unsided: upright ? [] : unsided });
      }
      return /** @type {{ name: string, triedSides: boolean, unsided: string[] }} */ (
        made.get(name)
      );
    },
    read: (/** @type {{ name: string }} */ { name }) => plans[name],
  };
  return {
    asked,
    bare: () => barePlan(plate).name,
    taken: () => {
      const { planned, ...rest } = takenPlan(plate);
      return { planned: planned.name, ...rest };
    },
  };
}

test("a plate takes a drawing beside its chosen one where it clears a gate and is no worse", () => {
  const chosen = { misses: ["emptyShare", "holes"], crossings: 1, routes: 0 };
  assert.equal(takesBeside(chosen, { misses: ["emptyShare"], crossings: 1, routes: 0 }), true);
  assert.equal(takesBeside(chosen, { misses: [], crossings: 0, routes: 0 }), true);
  // A crossing or a route defect more, a gate missed that the chosen drawing passes, or no gate cleared, and it is not.
  assert.equal(takesBeside(chosen, { misses: [], crossings: 2, routes: 0 }), false);
  assert.equal(takesBeside(chosen, { misses: [], crossings: 1, routes: 1 }), false);
  assert.equal(takesBeside(chosen, { misses: ["blankBand"], crossings: 0, routes: 0 }), false);
  assert.equal(takesBeside(chosen, { ...chosen, misses: ["holes", "emptyShare"] }), false);
});

test("a plate keeps its side cards where they clear a gate the plate with every card upright misses", () => {
  // The proxy's supervision plate, as measured: its service manager on its side takes the blank from 0.148 to 0.067.
  const plans = view({
    sided: plate({ blank: 0.067, sides: ["service-manager"] }),
    upright: plate({ misses: ["emptyShare"], blank: 0.148 }),
  });
  assert.deepEqual(plans.taken(), { planned: "sided", unsided: [], ranked: false });
  assert.equal(plans.bare(), "upright");
  // It misses no gate, so it is not ranked.
  assert.deepEqual(plans.asked, ["sided", "upright"]);
});

test("a plate stands its cards upright where its side cards clear no gate, and ranks it so", () => {
  // ETHOS's runtime plate in English, as measured: its native tools on their side take the blank from 0.196 to 0.150,
  // still over the gate.
  const plans = view({
    sided: plate({ misses: ["emptyShare"], blank: 0.15, sides: ["native-tools"] }),
    upright: plate({ misses: ["emptyShare"], blank: 0.196 }),
  });
  assert.deepEqual(plans.taken(), { planned: "upright", unsided: ["native-tools"], ranked: false });
  assert.deepEqual(plans.asked, ["sided", "upright", "upright ranked"]);
  // A side card that clears a gate only by missing another is not kept either.
  const traded = view({
    sided: plate({ misses: ["holes"], sides: ["store"] }),
    upright: plate({ misses: ["emptyShare"], blank: 0.2 }),
  });
  assert.equal(traded.taken().planned, "upright");
  // A plate whose figures took no side card is not planned with every card upright: its plan is its bare plan.
  const none = view({ sided: plate({ misses: ["emptyShare"], blank: 0.2 }) });
  assert.deepEqual(none.taken(), { planned: "sided", unsided: [], ranked: false });
  assert.equal(none.bare(), "sided");
  assert.deepEqual(none.asked, ["sided", "sided ranked"]);
});

test("a plate that publishes no side card takes its bare plan where any of its figures took one", () => {
  // Its figure at the full width stands a card on its side, or a guard drew one upright; the plate it would publish
  // stands none, so it takes the plan with every card upright, and records the cards its guards drew upright.
  for (const [took, unsided] of /** @type {const} */ ([
    [["store"], []],
    [[], ["store"]],
  ])) {
    const plans = view(
      {
        sided: plate({ misses: ["holes"], blank: 0.12 }),
        upright: plate({ misses: ["holes", "emptyShare"], blank: 0.16 }),
      },
      { took: [...took, ...unsided], unsided: [...unsided] },
    );
    assert.deepEqual(plans.taken(), { planned: "upright", unsided, ranked: false });
    assert.equal(plans.bare(), "upright");
  }
});

test("a plate takes its ranked layout where it clears a gate the layout ranked by type step misses", () => {
  // aigw's program plate, as measured: ranked, its blank falls from 0.130 to 0.088 at the same step.
  const plans = view({
    sided: plate({ misses: ["emptyShare"], blank: 0.13 }),
    "sided ranked": plate({ blank: 0.088 }),
  });
  assert.deepEqual(plans.taken(), { planned: "sided ranked", unsided: [], ranked: true });
});

test("a plate refuses its ranked layout where its blank rises, a label wraps to more lines, its names are smaller or it stands a new side card", () => {
  const unranked = plate({ misses: ["holes"], blank: 0.1, lines: new Map([["r1", 2]]) });
  const cleared = { misses: [], blank: 0.1, lines: new Map([["r1", 2]]) };
  assert.equal(takesRanked(unranked, plate(cleared)), true);
  for (const [why, ranked] of /** @type {const} */ ([
    ["its blank rises", { blank: 0.117 }],
    ["a label wraps to more lines", { lines: new Map([["r1", 3]]) }],
    ["its names are set smaller", { name: 20 }],
    ["it stands a side card the unranked plate does not", { sides: ["store"] }],
    ["it clears no gate", { misses: ["holes"] }],
  ]))
    assert.equal(takesRanked(unranked, plate({ ...cleared, ...ranked })), false, why);
  // aigw's authority plate in Chinese, as measured: it misses no gate, which its ranked layout, its blank risen from
  // 0.108 to 0.117, could only clear, and it is not ranked.
  const authority = view({
    sided: plate({ blank: 0.108 }),
    "sided ranked": plate({ blank: 0.117 }),
  });
  assert.deepEqual(authority.taken(), { planned: "sided", unsided: [], ranked: false });
  assert.deepEqual(authority.asked, ["sided"]);
});

/**
 * A view's plate composed as the build composes it, its parts' strips drawn: its kinds, its cards `[id, label, kind]`,
 * its relations `[from, to, label]`, the view, and each card's files a strip draws, `[bytes, age band]` each.
 * @param {{ kinds: Record<string, { label: string, category: string, icon: string }>,
 *   cards: Array<[string, string, string]>, relations: Array<[string, string, string]>, view: object,
 *   files: Record<string, Array<[number, number]>> }} work
 */
async function plateOf({ kinds, cards, relations, view, files }) {
  const model = validateModel(
    minimalModel({
      id: "ranked",
      locale: "en",
      title: "Ranked",
      kinds,
      components: cards.map(([id, label, kind]) => ({ id, label, kind })),
      relations: relations.map(([from, to, label]) => ({ id: `${from}-${to}`, from, to, label })),
      views: [{ id: "view", ...view }],
    }),
  );
  const parts = new Map(
    Object.entries(files).map(([card, owned]) => [
      card,
      part(owned.map(([bytes, band]) => [`src/${card}/${band}.mjs`, bytes, band])),
    ]),
  );
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const [plate] = composePlates(
    model,
    views,
    typefaces,
    icons,
    stripStyle(HOUSE_TOKENS, parts, model),
  );
  return plate;
}

test("a plate takes its ranked layout where it clears the blank gate at its type step, read on the plate it publishes", async () => {
  // The publisher's grid layout plate in English, its strips drawn: ranked, it takes another of the compositions its
  // plan weighs and passes the blank gate it missed, at the same step.
  const plate = await plateOf({
    kinds: {
      check: { label: "check", category: "security", icon: "shield-check" },
      engine: { label: "layout engine", category: "backend", icon: "layout-grid" },
      medium: { label: "medium", category: "frontend", icon: "image" },
    },
    cards: [
      ["layout", "Grid layout", "engine"],
      ["rows", "Rows", "engine"],
      ["placement", "Placement", "engine"],
      ["wires", "Wires", "engine"],
      ["solver", "Channel solver", "engine"],
      ["measure", "Neatness measure", "check"],
      ["plates", "Plate composer", "medium"],
      ["map", "Explainer page", "medium"],
    ],
    relations: [
      ["plates", "layout", "lays out"],
      ["map", "layout", "lays out"],
      ["layout", "rows", "builds rows"],
      ["layout", "placement", "places cards"],
      ["layout", "wires", "builds wires"],
      ["layout", "solver", "routes channels"],
      ["layout", "measure", "measures"],
    ],
    view: {
      title: "Grid layout",
      summary:
        "Rows come from tiers or relations. Placement solves card positions exactly, the Wires part groups relations into buses and corridors, and the channel solver routes each channel; the neatness measure refuses any overlap.",
      tiers: [
        { id: "media", label: "Media", members: ["plates", "map"] },
        { id: "grid", label: "Grid", members: ["layout"] },
        {
          id: "parts",
          label: "Mechanisms",
          members: ["rows", "placement", "wires", "solver", "measure"],
        },
      ],
    },
    files: {
      layout: [[18683, 1]],
      rows: [[9067, 1]],
      placement: [
        [22173, 0],
        [318, 1],
      ],
      wires: [[24154, 1]],
      solver: [
        [8950, 0],
        [22479, 1],
      ],
      measure: [[15029, 0]],
      plates: [
        [63245, 0],
        [73955, 1],
      ],
      map: [
        [69618, 0],
        [20593, 1],
      ],
    },
  });
  assert.equal(plate.composition.ranked, true);
  assert.deepEqual(plate.misses, []);
  assert.equal(plate.step, 1);
});

test("a plate refuses its ranked layout where a relation's label wraps to more lines, read on the plate it publishes", async () => {
  // The proxy's portability plate in English, its strips drawn: ranked, it passes the blank gate it misses, at the same
  // step and with less blank, but sets a relation's label on more lines, as the third round measured it.
  const plate = await plateOf({
    kinds: {
      relay: { label: "relay step", category: "backend", icon: "arrow-right-left" },
      grammar: { label: "request grammar", category: "security", icon: "file-check" },
      registry: { label: "route registry", category: "messagebus", icon: "list-ordered" },
    },
    cards: [
      ["responses-relay", "Responses relay", "relay"],
      ["replay-projection", "Replay projection", "grammar"],
      ["agent-delivery", "Agent delivery", "grammar"],
      ["bounded-recovery", "Bounded recovery", "grammar"],
      ["upstream-exchange", "Upstream exchange", "relay"],
      ["response-delivery", "Response delivery", "relay"],
      ["provider-registry", "Provider registry", "registry"],
    ],
    relations: [
      ["responses-relay", "provider-registry", "resolves the route"],
      ["responses-relay", "replay-projection", "projects the body"],
      ["responses-relay", "agent-delivery", "selects delegation"],
      ["responses-relay", "upstream-exchange", "opens the exchange"],
      ["responses-relay", "response-delivery", "delivers JSON or SSE"],
      ["upstream-exchange", "bounded-recovery", "derives a smaller retry"],
      ["upstream-exchange", "provider-registry", "applies the wire policy"],
      ["upstream-exchange", "response-delivery", "sends terminal failures"],
      ["response-delivery", "agent-delivery", "restores native delivery"],
      ["bounded-recovery", "replay-projection", "re-projects each derivation"],
      ["agent-delivery", "replay-projection", "shares the call grammar"],
    ],
    view: {
      title: "What leaves the listener",
      summary:
        "Replay projection sets store=false and removes the bindings to a previous response, a conversation and a cache, keeping calls paired with outputs. Bounded recovery re-projects strictly smaller, pair-safe requests derived from one the provider refused.",
      members: [
        "responses-relay",
        "replay-projection",
        "agent-delivery",
        "bounded-recovery",
        "upstream-exchange",
        "response-delivery",
        "provider-registry",
      ],
    },
    files: {
      "responses-relay": [
        [13506, 0],
        [82, 1],
      ],
      "replay-projection": [
        [6586, 0],
        [41323, 1],
      ],
      "agent-delivery": [[8842, 1]],
      "bounded-recovery": [[18340, 1]],
      "upstream-exchange": [
        [22923, 0],
        [6166, 1],
      ],
      "response-delivery": [[37751, 1]],
      "provider-registry": [
        [9696, 0],
        [1477, 1],
      ],
    },
  });
  assert.equal(plate.composition.ranked, undefined);
  assert.deepEqual(
    plate.misses.map(({ measure }) => measure),
    ["emptyShare"],
  );
});
