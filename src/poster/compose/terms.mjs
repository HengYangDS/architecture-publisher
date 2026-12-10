import { POSTER } from "../tokens.mjs";
import { gateFailures } from "./gates.mjs";

/**
 * The terms on which a plate in tiers takes a ranked layout of its figure over the one it ranks by the type step
 * (docs/research/tiers-fill.md): weighed on the plate as it would be published (`termsOf`), and taken only where it
 * clears a gate and loses nothing a reader sees (`takesRanked`).
 */

/**
 * A plate in tiers as it would be published, as its terms read it: the gates it misses, by measure; its crossings and
 * route defects; the share of the body its largest blank rectangle covers; the size, in px, its step sets its cards'
 * names at, which the edition draws at one scale on every plate (src/overview/house.typ), so that a larger step sets
 * them larger on the page; and the lines each relation's label is set on, by the relation's id.
 * @typedef {{ misses: readonly string[], crossings: number, routes: number, blank: number, name: number,
 *   lines: ReadonlyMap<string, number> }} Published
 */

/**
 * What a plate's terms read of it as it would be published.
 * @param {{ one: any, balance: ReturnType<typeof import("../balance.mjs").balanceOf> }} published the plate's figure
 *   in tiers and its balance
 * @returns {Published}
 */
export function termsOf({ one, balance }) {
  /** @type {Map<string, number>} */
  const lines = new Map();
  for (const label of one.layout.labels)
    for (const { id } of label.relations) lines.set(id, label.lines.length);
  return {
    misses: gateFailures(balance).map(({ measure }) => measure),
    crossings: one.layout.measures.crossings,
    routes: one.layout.measures.routes,
    blank: balance.emptyShare,
    name: POSTER.steps[one.step].name,
    lines,
  };
}

/**
 * Whether a plate takes its ranked layout over the layout it ranks by the type step: the ranked plate passes a gate
 * the other misses, misses no gate the other passes, has no more crossings and no more route defects, leaves no more
 * of the body blank, sets its cards' names no smaller, and sets no relation's label on more lines.
 * @param {Published} unranked
 * @param {Published} ranked
 */
export function takesRanked(unranked, ranked) {
  return (
    ranked.crossings <= unranked.crossings &&
    ranked.routes <= unranked.routes &&
    ranked.misses.every((measure) => unranked.misses.includes(measure)) &&
    ranked.misses.length < unranked.misses.length &&
    ranked.blank <= unranked.blank &&
    ranked.name >= unranked.name &&
    [...ranked.lines].every(([id, lines]) => lines <= (unranked.lines.get(id) ?? lines))
  );
}

/**
 * A plate in tiers as its terms weigh it: its plan, ranked by the blank gate before the type step or not, and the
 * plate a plan publishes, as its terms read it.
 * @template P
 * @typedef {{ plan: (as: { ranked?: boolean }) => P, read: (planned: P) => Published }} Weighed
 */

/**
 * The plan a plate drawn in tiers takes: its plan ranked by the type step, its bare plan, on which the plate's
 * composition is chosen and in whose box a plate of another composition is drawn; or, for a plate that misses a gate,
 * its ranked plan where it takes that on its own terms (`takesRanked`). A plate that misses no gate has none for a
 * ranked layout to clear, and is not ranked.
 * @template P
 * @param {Weighed<P>} plate
 * @returns {{ planned: P, ranked: boolean }} the plan taken, and whether it is the ranked plan
 */
export function takenPlan({ plan, read }) {
  const bare = plan({});
  const ranked = read(bare).misses.length ? plan({ ranked: true }) : null;
  return ranked && takesRanked(read(bare), read(ranked))
    ? { planned: ranked, ranked: true }
    : { planned: bare, ranked: false };
}
