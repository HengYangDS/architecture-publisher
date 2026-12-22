/**
 * The plan of a plate (plates.mjs): the best composition a box admits, the width the figure keeps beside or below
 * its summary, and the tiers the plate reads in.
 */
import { HOUSE } from "../../../house.mjs";
import { setWidth } from "../../spread.mjs";
import { compare } from "../../plate.mjs";
import { POSTER } from "../../tokens.mjs";
import { balanceOfPlate, gateFailures } from "../gates.mjs";
import { notedParts } from "../notes.mjs";
import { admittedOver, bestOf, missesBlank, outlineOf, wiresNoWorse } from "../rank.mjs";
import { termsOf } from "../terms.mjs";
import { BODY, compositions, unfittable, wholeFigure } from "./compositions.mjs";

/** @typedef {import("./compositions.mjs").Scene} Scene */

/**
 * A summary set above a figure that keeps the full width: the summary's face at a view summary's size and pitch,
 * as the house class sets it, at most the house's measure to a line, and 16 points more before the figure.
 */
const STANDFIRST = Object.freeze({
  style: Object.freeze({
    size: HOUSE.summary.size,
    weight: 400,
    line: HOUSE.summary.pitch,
    face: /** @type {const} */ ("serif"),
  }),
  measure: HOUSE.plates.measure * HOUSE.summary.size,
  before: 16,
});

/**
 * The share of the body's width a figure keeps beside a reading, as the house declares it: one ratio on every plate
 * (the holder, 2026-12-08: 图占横版的横向多宽，文字占多宽，固定好比例; 75:25 on 2026-12-18). The reading's column takes the rest, a gutter
 * between the two (`notes.mjs`).
 */
const BESIDE = HOUSE.plates.grid.figure;

/** The share of a box's width a figure `width` px wide keeps, to three places: the body's unless a page style states its own box. */
export const shareOf = (/** @type {number} */ width, box = BODY) =>
  Math.round((width / box.width) * 1000) / 1000;

/** The compositions a plan weighs and their balance, per style, view and box (`bestWithin`). */
const weighings = new WeakMap();

/**
 * The best composition of a view within one width and height of the body (`bestOf`, rank.mjs), or null when none lays
 * it out: the plan's own choice, or, `over` the box's own figure, the figure the plate draws there, of the
 * compositions the box admits (`admittedOver`). Both weigh compositions measured once, so that a plan ranked and one
 * unranked that take the same composition take the very same figure; the plate's further sets of rows are laid out
 * only for a figure, at the type steps it may take, and weighed only where the box admits them. The outline never
 * weighs a view that declares its tiers: of the compositions the box admits it takes as the plan's own choice does,
 * so that the type step chooses its wrapping, and in a ranked plan the blank gate, as before.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 * @param {number} width
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards]
 * @param {any} [over] the box's own figure, for the figure drawn in that box
 */
export function bestWithin(scene, view, width, height = scene.box.height, cards = {}, over = null) {
  if (!weighings.has(scene.style)) weighings.set(scene.style, new WeakMap());
  const styled = weighings.get(scene.style);
  if (!styled.has(view)) styled.set(view, new Map());
  const known = styled.get(view);
  const key = JSON.stringify([width, height, cards.details, cards.steps, scene.trunks !== false]);
  const paper = scene.style.tokens.palette.paper;
  const weigh = (/** @type {any} */ found) => ({
    ...found,
    balance: balanceOfPlate(found.one, scene.typefaces, width, height, paper),
    outline: outlineOf(found.one, width, height),
    width,
    height,
  });
  if (!known.has(key))
    known.set(
      key,
      [...compositions(scene, view, width, height, cards)].map(({ found, further }) => ({
        found: found.map(weigh),
        further,
        weighed: new Map(),
      })),
    );
  const groups = known.get(key);
  const own = bestOf(
    groups.flatMap((/** @type {any} */ { found }) => found),
    { ranked: scene.ranked },
  );
  if (!over) return own;
  if (view.tiers)
    return bestOf(
      groups
        .flatMap((/** @type {any} */ { found }) => found)
        .filter((/** @type {any} */ found) => admittedOver(found, over)),
      { ranked: scene.ranked },
    );
  const steps = [...POSTER.steps.keys()].filter(
    (index) => index >= over.one.step && (cards.steps ?? [index]).includes(index),
  );
  const bound = JSON.stringify(over.rank.slice(0, 2).concat(over.one.step));
  return bestOf(
    groups.flatMap((/** @type {any} */ group) => {
      if (!group.weighed.has(bound))
        group.weighed.set(
          bound,
          group
            .further(steps)
            .filter((/** @type {any} */ found) => admittedOver(found, over))
            .map(weigh),
        );
      return [...group.found, ...group.weighed.get(bound)];
    }),
    { ranked: scene.ranked, over },
  );
}

/** The box a composition's figure draws in: its rectangles, its text and its boundary, in the figure's px. */
export function extentOf(one, typefaces) {
  const boxes = [
    ...one.figure.rects,
    ...one.figure.runs.map((run) => ({
      x: run.x,
      y: run.top,
      width: setWidth(run, typefaces),
      height: run.style.line,
    })),
    ...(one.figure.frame ? [one.figure.frame] : []),
  ];
  const [left, top] = [Math.min(...boxes.map((b) => b.x)), Math.min(...boxes.map((b) => b.y))];
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * A view's summary above its figure: its lines within the house's measure, and the figure at the full width below
 * them, in the body's height less theirs; or null where no composition lays the figure out there.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 */
function standfirstOf(scene, view) {
  const lines = scene.typefaces.wrap(view.summary, STANDFIRST.measure, STANDFIRST.style);
  const reserved =
    (lines.length * STANDFIRST.style.line + STANDFIRST.before) * HOUSE.plate.pixelsPerPoint;
  const height = scene.box.height - Math.round(reserved);
  const shorter = height > 0 ? bestWithin(scene, view, scene.box.width, height) : null;
  return shorter ? { chosen: shorter, share: 1, reading: "above", standfirst: { lines } } : null;
}

/**
 * Whether a view's summary stands above its figure rather than beside it: where the figure beside the summary misses
 * the blank gate and the figure below it does not, misses no other gate the figure beside passes, wires no worse, and
 * gains what a reader sees, a type step larger than beside's or, at the same step, strictly better wiring. A plate
 * that passes the blank gate beside its summary keeps it there, and so does one whose figure would only move its
 * blank.
 * @param {{ rank: number[], one: { step: number }, balance: any }} beside the figure beside the summary
 * @param {{ rank: number[], one: { step: number }, balance: any } | null} above the figure below it, or null where no
 *   composition lays it out there
 */
export function aboveRatherThanBeside(beside, above) {
  if (!above || !missesBlank(beside.balance) || missesBlank(above.balance)) return false;
  const missed = gateFailures(beside.balance).map(({ measure }) => measure);
  if (gateFailures(above.balance).some(({ measure }) => !missed.includes(measure))) return false;
  if (!wiresNoWorse(above, beside) || above.one.step < beside.one.step) return false;
  return above.one.step > beside.one.step || !wiresNoWorse(beside, above);
}

/**
 * The width a view's figure takes and whether its reading is set beside it. A view with a summary sets it beside a
 * figure that keeps `BESIDE`, the body's one ratio of figure to reading, unless that figure misses the blank gate and
 * the summary above it does better (`aboveRatherThanBeside`); where the figure beside it wires worse than at the full
 * width, the plate sets its summary above the figure when that costs it no wiring, or else keeps the full body and
 * sets its summary in the plate's head where the plates' style says the head holds it (`Style.head`, the plates'
 * measure of its page's head). Where it does not, the plate takes whichever of the summary above a shorter figure and
 * beside the body's own ratio ranks first by the figure's own order (`bestWithin`: crossings, route defects, the blank
 * gate where the plan weighs it, then the larger type step), at whatever cost to its wiring, since a summary is never
 * shrunk or left out; a summary taller than the body beside its figure is refused as any is; where no composition lays
 * either out, the plate keeps the full body and its head refuses the summary. A view without one keeps the full body:
 * no page states a source path, so nothing stands beside its figure for the figure to give way to, save that a
 * style counting what it cannot verify keeps its reading column beside every figure that draws parts, its table in
 * it.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 * @param {any} full the best composition at the full width
 * @returns {{ chosen: any, share: number, reading: string, standfirst?: { lines: string[] },
 *   head?: { lines: string[] } }}
 */
function widthOf(scene, view, full) {
  const within = (share) => bestWithin(scene, view, Math.round(scene.box.width * share));
  const page = scene.style?.tokens?.style?.page;
  // A page that draws the whole plate around its figure (a sheet or the Swiss poster) gives its figure the whole
  // box and sets the view's summary in its own furniture, not beside the figure.
  if (wholeFigure(page)) return { chosen: full, share: 1, reading: "none" };
  // A style that counts what the pin cannot verify (`unverified`) tables each drawn part's files in the reading
  // column, so a plate that draws parts always keeps that column beside its figure, summary or none, unless notes
  // take its place; a figure no composition lays out beside the column is refused.
  if (page?.unverified && view.components.length > 0) {
    const beside = within(BESIDE);
    if (!beside) unfittable(view, "beside its reading column");
    return { chosen: beside, share: shareOf(Math.round(BODY.width * BESIDE)), reading: "set" };
  }
  if (view.summary) {
    const beside = within(BESIDE);
    // A view whose parts state details sets them beside its figure with the summary at their head (the holder's
    // paradigm of 2026-12-05: the figure left, the descriptions at the upper right). The notes take the column a
    // summary above the figure would have, so such a plate keeps the body's one ratio and never moves its summary
    // over the full width; only a view with nothing to note is weighed that way.
    const noted = notedParts(view).length > 0;
    if (!beside || !(noted || wiresNoWorse(beside, full))) {
      const above = standfirstOf(scene, view);
      if (above && wiresNoWorse(above.chosen, full)) return above;
      const head = scene.style.head?.(scene.typefaces, scene.model, view) ?? null;
      if (head)
        return {
          chosen: full,
          share: shareOf(BODY.width),
          reading: "omitted",
          head: { lines: head },
        };
      const set = [
        above,
        beside && {
          chosen: beside,
          share: shareOf(Math.round(BODY.width * BESIDE)),
          reading: "set",
        },
      ].filter((one) => one !== null);
      return set.length
        ? set.reduce((best, one) => (compare(one.chosen.rank, best.chosen.rank) < 0 ? one : best))
        : { chosen: full, share: shareOf(BODY.width), reading: "omitted" };
    }
    const set = { chosen: beside, share: shareOf(Math.round(BODY.width * BESIDE)), reading: "set" };
    // The summary above is laid out only for a figure that misses the blank gate beside it, of a view with nothing to
    // note.
    const above =
      !noted && !scene.beside && missesBlank(beside.balance) ? standfirstOf(scene, view) : null;
    return above && aboveRatherThanBeside(beside, above.chosen) ? above : set;
  }
  return { chosen: full, share: shareOf(BODY.width), reading: "none" };
}

/**
 * A plate's composition with its cards' details, where it has the room. A plate is composed for compact cards, so
 * what its parts state costs it neither wiring nor type; the view is then laid out once more with every card's
 * details, in the same width and height and at the same type step, its figure chosen as the compact one was, with no
 * more crossings and no more route defects than the compact figure, from the rows its engine draws and its further
 * rows alike, and that composition is taken. Where no composition states the details at that step, the view is laid
 * out again at any step: a plate that takes no notes still states what its parts state, so type is what gives way,
 * never a part's description. A view whose parts state nothing keeps its compact cards, and so does every plate of a
 * page drawn as a sheet: its parts' descriptions stand in the plates' index, and its schedule has no room for them.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 * @param {any} compact the composition chosen for the plate
 */
function withDetails(scene, view, compact) {
  if (wholeFigure(scene.style?.tokens?.style?.page)) return compact;
  if (!view.components.some((component) => component.details.length)) return compact;
  const detailed =
    bestWithin(
      scene,
      view,
      compact.width,
      compact.height,
      { details: true, steps: [compact.one.step] },
      compact,
    ) ?? bestWithin(scene, view, compact.width, compact.height, { details: true }, compact);
  return detailed ?? compact;
}

/**
 * A view's plate in tiers in one scene: its best figure at the full width, the width and reading the plate takes
 * (`widthOf`, on the plan's own choice), and the figure it draws in that box (`bestWithin`, over the plan's own
 * choice there), with its cards' details where they fit. The planner reads the view's composition from that figure
 * first and refuses a view it cannot lay out there (`composePlates`), so a plan has one, ranked or not.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 */
function planOf(scene, view) {
  const full = /** @type {NonNullable<ReturnType<typeof bestWithin>>} */ (
    bestWithin(scene, view, scene.box.width)
  );
  const { chosen, share, reading, standfirst, head } = widthOf(scene, view, full);
  const figure = bestWithin(scene, view, chosen.width, chosen.height, {}, chosen);
  return { full, share, reading, standfirst, head, tiers: withDetails(scene, view, figure) };
}

/**
 * A view's plate in tiers as its terms weigh it (`takenPlan`, terms.mjs): planned ranked or not, each plan once,
 * and what the plate a plan publishes shows the terms.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 */
export function tiersOf(scene, view) {
  /** @type {Record<string, ReturnType<typeof planOf>>} */
  const plans = {};
  return {
    plan: (/** @type {{ ranked?: boolean }} */ { ranked = false }) =>
      (plans[`${ranked}`] ??= planOf({ ...scene, ranked }, view)),
    read: (/** @type {ReturnType<typeof planOf>} */ planned) => termsOf(planned.tiers),
  };
}
