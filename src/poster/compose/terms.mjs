import { wiresNoMore } from "../../layout/fill.mjs";
import { POSTER } from "../tokens.mjs";
import { gateFailures } from "./gates.mjs";

/**
 * The terms on which a plate in tiers takes another drawing of its figure beside the one it chose
 * (docs/research/tiers-fill.md): the figure justified, its side cards, and a ranked layout. Each is weighed on the
 * plate as it would be published and taken only where it passes a gate the chosen drawing misses, misses none that
 * drawing passes, and wires no worse (`takesBeside`); a ranked layout also only where it leaves no more of the body
 * blank, sets its cards' names no smaller and sets no relation's label on more lines (`takesRanked`). Side cards and
 * a ranked layout are weighed each alone, side cards first (`takenPlan`), as the owner's delegate decided on
 * 2026-11-28 on the measures of the published plates.
 */

/**
 * A plate in tiers as it would be published, as its terms read it: the gates it misses, by measure; its crossings and
 * route defects; the share of the body its largest blank rectangle covers; the size, in px, its step sets its cards'
 * names at, which the edition draws at one scale on every plate (src/overview/house.typ), so that a larger step sets
 * them larger on the page; the lines each relation's label is set on, by the relation's id; and its side cards.
 * @typedef {{ misses: readonly string[], crossings: number, routes: number, blank: number, name: number,
 *   lines: ReadonlyMap<string, number>, sides: readonly string[] }} Published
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
    sides: one.layout.sides ?? [],
  };
}

/**
 * Whether a plate takes another drawing of its figure beside its chosen one: the other passes a gate the chosen one
 * misses, misses no gate the chosen one passes, and has no more crossings and no more route defects.
 * @param {{ misses: readonly string[], crossings: number, routes: number }} chosen the gates the chosen drawing
 *   misses, by measure, and its wiring
 * @param {{ misses: readonly string[], crossings: number, routes: number }} other
 */
export function takesBeside(chosen, other) {
  return (
    wiresNoMore(other, chosen) &&
    other.misses.every((measure) => chosen.misses.includes(measure)) &&
    other.misses.length < chosen.misses.length
  );
}

/**
 * Whether a plate takes its ranked layout over the layout it ranks by the type step: on the terms of any drawing
 * beside the chosen one (`takesBeside`), and only where the ranked plate's largest blank is no larger, its cards'
 * names are set no smaller, no relation's label is set on more lines, and it stands no side card the other does not.
 * @param {Published} unranked
 * @param {Published} ranked
 */
export function takesRanked(unranked, ranked) {
  return (
    takesBeside(unranked, ranked) &&
    ranked.blank <= unranked.blank &&
    ranked.name >= unranked.name &&
    [...ranked.lines].every(([id, lines]) => lines <= (unranked.lines.get(id) ?? lines)) &&
    ranked.sides.every((id) => unranked.sides.includes(id))
  );
}

/**
 * A plan of a plate in tiers as the terms read it: whether the side card's rule took a card in any of its figures,
 * standing or drawn upright by a guard (`triedSides`), and the cards its guards drew upright (`unsided`).
 * @typedef {{ triedSides: boolean, unsided: readonly string[] }} Planned
 */

/**
 * A plate in tiers as its terms weigh it: its plan with its side cards or every card upright, ranked by the blank
 * gate before the type step or not, and the plate a plan publishes, as its terms read it.
 * @template {Planned} P
 * @typedef {{ plan: (as: { upright?: boolean, ranked?: boolean }) => P, read: (planned: P) => Published }} Weighed
 */

/**
 * A plate's bare plan in tiers, with neither side cards nor a ranked layout: planned with every card upright where
 * any of its figures took a side card, else its plan as it is. The composition a plate takes is chosen on it, and a
 * plate drawn in another takes its box: both levers are the tiers figure's.
 * @template {Planned} P
 * @param {Pick<Weighed<P>, "plan">} plate
 * @returns {P}
 */
export function barePlan({ plan }) {
  const sided = plan({});
  return sided.triedSides ? plan({ upright: true }) : sided;
}

/**
 * The plan a plate drawn in tiers takes, its side cards and a ranked layout each weighed alone. It keeps its side
 * cards only where the plate it would publish stands one and it takes that plate over its bare plan's
 * (`takesBeside`); else it takes the bare plan. A ranked plan, its cards upright where the plate gave its side cards
 * up, is then taken over the plan so kept only on its own terms (`takesRanked`); a plate that misses no gate has none
 * for it to clear, and is not ranked.
 * @template {Planned} P
 * @param {Weighed<P>} plate
 * @returns {{ planned: P, unsided: readonly string[], ranked: boolean }} the plan taken, the side cards its guards or
 *   its terms drew upright, and whether the plan taken is the ranked plan
 */
export function takenPlan({ plan, read }) {
  const sided = plan({});
  const bare = barePlan({ plan });
  const { sides } = read(sided);
  const upright = bare !== sided && !(sides.length && takesBeside(read(bare), read(sided)));
  const kept = upright ? bare : sided;
  const ranked = read(kept).misses.length ? plan({ upright, ranked: true }) : null;
  const planned = ranked && takesRanked(read(kept), read(ranked)) ? ranked : kept;
  return {
    planned,
    unsided: upright ? [...new Set([...sided.unsided, ...sides])] : planned.unsided,
    ranked: planned !== kept,
  };
}
