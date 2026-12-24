import assert from "node:assert/strict";
import test from "node:test";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { takenPlan, takesRanked } from "../src/poster/compose/terms.mjs";
import { minimalModel, validateStyled as validateModel } from "./fixtures/models.mjs";
import { HOUSE_TOKENS, icons, part, stripStyle, typefaces } from "./fixtures/strips.mjs";

// The terms on which a plate in tiers takes a ranked layout of its figure over the one it ranks by the type step
// (src/poster/compose/terms.mjs), weighed on the plate as it would be published.

/**
 * A plate as its terms read it: no gate missed, no crossing or route defect, a blank share of 0.1, names at 24 px and
 * no label, unless said otherwise.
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
  ...read,
});

/**
 * A view's plans, by the terms each is asked for (`bare`, `ranked`), each the plate it publishes; a ranked plan not
 * given draws as the bare plan. The plans asked for are kept, in order, each once.
 * @param {Record<string, import("../src/poster/compose/terms.mjs").Published>} plans
 */
function view(plans) {
  /** @type {string[]} */
  const asked = [];
  const plate = {
    plan: (/** @type {{ ranked?: boolean }} */ { ranked }) => {
      const name = ranked ? "ranked" : "bare";
      if (!asked.includes(name)) asked.push(name);
      return { name: plans[name] ? name : "bare" };
    },
    read: (/** @type {{ name: string }} */ { name }) => plans[name],
  };
  return {
    asked,
    taken: () => {
      const { planned, ranked } = takenPlan(plate);
      return { planned: planned.name, ranked };
    },
  };
}

test("a plate takes its ranked layout where it clears a gate the layout ranked by type step misses", () => {
  // aigw's program plate, as measured: ranked, its blank falls from 0.130 to 0.088 at the same step.
  const plans = view({
    bare: plate({ misses: ["emptyShare"], blank: 0.13 }),
    ranked: plate({ blank: 0.088 }),
  });
  assert.deepEqual(plans.taken(), { planned: "ranked", ranked: true });
});

test("a plate refuses its ranked layout where it wires worse, trades a gate, its blank rises, a label wraps to more lines or its names are smaller", () => {
  const unranked = plate({
    misses: ["emptyShare", "holes"],
    blank: 0.13,
    lines: new Map([["r1", 2]]),
  });
  const cleared = { misses: ["holes"], blank: 0.1, lines: new Map([["r1", 2]]) };
  assert.equal(takesRanked(unranked, plate(cleared)), true);
  assert.equal(takesRanked(unranked, plate({ ...cleared, misses: [] })), true);
  for (const [why, ranked] of /** @type {const} */ ([
    ["a crossing more", { crossings: 1 }],
    ["a route defect more", { routes: 1 }],
    ["a gate missed that the unranked plate passes", { misses: ["blankBand"] }],
    ["no gate cleared", { misses: ["holes", "emptyShare"] }],
    ["its blank rises", { blank: 0.131 }],
    ["a label wraps to more lines", { lines: new Map([["r1", 3]]) }],
    ["its names are set smaller", { name: 20 }],
  ]))
    assert.equal(takesRanked(unranked, plate({ ...cleared, ...ranked })), false, why);
  // aigw's authority plate in Chinese, as measured: it misses no gate, which its ranked layout, its blank risen from
  // 0.108 to 0.117, could only clear, and it is not ranked.
  const authority = view({ bare: plate({ blank: 0.108 }), ranked: plate({ blank: 0.117 }) });
  assert.deepEqual(authority.taken(), { planned: "bare", ranked: false });
  assert.deepEqual(authority.asked, ["bare"]);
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

test("a plate weighs no ranked layout where its ranked plan draws no composition unlike its bare one, read on the plate it publishes", async () => {
  // The publisher's grid layout plate in English, its strips drawn: with the shared bus label on the hub's stem, the
  // ranked plan weighs no composition unlike the bare one at its step, so the plate publishes its bare layout and
  // records the blank gate it misses.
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
  assert.equal(plate.composition.ranked, undefined);
  assert.deepEqual(
    plate.misses.map(({ measure }) => measure),
    ["emptyShare"],
  );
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
