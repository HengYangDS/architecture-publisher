import { compare } from "../plate.mjs";
import { gateFailures } from "./gates.mjs";

/**
 * The order a plate takes its compositions in (`bestOf`): the plan's own choice, on which its width, its reading and
 * its composition rest, and the figure it draws in that box (docs/research/figure-as-a-whole.md).
 */

/**
 * A composition as a plan weighs it: the figure (its wiring, type step, wrapping and the cards it moved or the bound
 * it layered its rows under), whether it is the best of its centring and tier labels, its balance and its outline;
 * its layout says `trunked` where it draws a trunk (grid.mjs).
 * @typedef {{ one: { layout: { measures: { crossings: number, routes: number }, trunked?: boolean }, step: number,
 *   limit: number, flat: boolean, moved?: string[], bounded?: boolean }, first: boolean,
 *   balance: { emptyShare: number, holes: number }, outline: number }} Weighed
 */

/**
 * Whether a figure misses the blank gate, its largest empty rectangle over its limit.
 * @param {any} balance the figure's balance
 */
export const missesBlank = (balance) =>
  gateFailures(balance).some(({ measure }) => measure === "emptyShare");

/** Whether a composition wires no worse than another: no more crossings, then no more route defects. */
export const wiresNoWorse = (
  /** @type {{ rank: number[] }} */ a,
  /** @type {{ rank: number[] }} */ b,
) => compare(a.rank.slice(0, 2), b.rank.slice(0, 2)) <= 0;

/**
 * Whether a composition wires within `slack` of another: each of its crossings and route defects at most the other's
 * plus the slack, and the two together at most the other's sum plus the slack. A plate's notes are weighed this way
 * with a slack of one, so a figure may cost them one crossing or route defect and no more (notes.mjs).
 * @param {{ rank: number[] }} a
 * @param {{ rank: number[] }} b
 * @param {number} slack
 */
export const wiresWithin = (a, b, slack) =>
  a.rank[0] <= b.rank[0] + slack &&
  a.rank[1] <= b.rank[1] + slack &&
  a.rank[0] + a.rank[1] <= b.rank[0] + b.rank[1] + slack;

/**
 * Whether a composition may be the figure drawn in a box whose own figure is `over`: at that figure's type step or a
 * larger one, with no more crossings and no more route defects, so that no figure trades a crossing for route defects
 * that the matrix's rule did not read.
 * @param {{ one: { step: number, layout: { measures: { crossings: number, routes: number } } } }} candidate
 * @param {{ one: { step: number, layout: { measures: { crossings: number, routes: number } } } }} over
 */
export const admittedOver = ({ one }, over) =>
  one.step >= over.one.step &&
  one.layout.measures.crossings <= over.one.layout.measures.crossings &&
  one.layout.measures.routes <= over.one.layout.measures.routes;

/**
 * How much of its box a figure's outline covers: each row from its leftmost card's left edge to its rightmost card's
 * right edge and as tall as the row, each channel between two rows at the mean of their spans, over the box, to a
 * thousandth. A figure of rows near one width that stands the box's height covers most of it; a lone card under a
 * wide row, or a spine of single cards down a wide box, leaves the bays beside it uncovered.
 * @param {{ deepened: { rows: Array<{ members: string[], height: number }>,
 *   cards: Map<string, { x: number, width: number }>,
 *   channels: Array<{ index: number, top: number, bottom: number }> } }} one a composition's figure as laid out, its
 *   channels deepened to its field
 * @param {number} width
 * @param {number} height
 */
export function outlineOf(one, width, height) {
  const { rows, cards, channels } = one.deepened;
  const spans = rows.map(({ members }) => {
    const boxes = members.map((id) => /** @type {{ x: number, width: number }} */ (cards.get(id)));
    return (
      Math.max(...boxes.map((box) => box.x + box.width)) - Math.min(...boxes.map((box) => box.x))
    );
  });
  let area = rows.reduce((sum, row, index) => sum + spans[index] * row.height, 0);
  for (const { index, top, bottom } of channels)
    area += ((spans[index] + (spans[index + 1] ?? spans[index])) / 2) * (bottom - top);
  return Math.round((area / (width * height)) * 1000) / 1000;
}

/**
 * The best of a plate's weighed compositions, with its rank, or null where there is none. Without `over` it is the
 * plan's own choice, of the compositions given (the rows its engine draws): the best of each centring and tier labels,
 * or for a ranked plan every one, by the fewest crossings, the fewest route defects, the blank gate passed where the
 * plan is ranked, the largest type step, the widest wrapping, layered rows before flatter ones and the least of the
 * body in holes and in its largest blank rectangle. With `over`, the box's own figure, it is the figure drawn in that
 * box: of the compositions the box admits (`admittedOver`), by the same order with the outline that covers most of the
 * box right after the type step. Neither order has a term for a trunk: a composition with one and the plain one of the
 * same rows and channels that wire alike at one type step are told apart by the blank gate, the outline and the blank,
 * and where those are equal by the plate's order, which sets the plain first (`platesOf`, plate.mjs).
 * @template {Weighed} W
 * @param {W[]} weighed
 * @param {{ ranked?: boolean, over?: Weighed | null }} [as]
 * @returns {(W & { rank: number[] }) | null}
 */
export function bestOf(weighed, { ranked = false, over = null } = {}) {
  const figure = over !== null;
  const rankOf = (/** @type {W} */ { one, balance, outline }) => [
    one.layout.measures.crossings,
    one.layout.measures.routes,
    ...(ranked ? [missesBlank(balance) ? 1 : 0] : []),
    -one.step,
    ...(figure ? [-outline] : []),
    -one.limit,
    one.flat ? 1 : 0,
    balance.holes + balance.emptyShare,
  ];
  const weighs = (/** @type {W} */ candidate) =>
    over ? admittedOver(candidate, over) : ranked || candidate.first;
  return (
    weighed
      .filter(weighs)
      .map((one) => ({ ...one, rank: rankOf(one) }))
      .sort((a, b) => compare(a.rank, b.rank))[0] ?? null
  );
}
