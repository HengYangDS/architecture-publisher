import { HOUSE } from "../../house.mjs";
import { wordsOf } from "../../locale.mjs";
import { partBoxes } from "../part.mjs";
import { plateOn } from "../plate.mjs";
import { atStep } from "../strip.mjs";
import { POSTER, figureMetrics, figureStyles } from "../tokens.mjs";
import { drawnRelations } from "./free.mjs";
import { balanceOfPlate } from "./gates.mjs";
import { drawnIn } from "../../layout/grid.mjs";
import { columnsIn, faultsOf, mayLeave, structuresOf } from "./structure.mjs";

/**
 * A work's plates on one grid (`plates.grid`, src/house.json): the region the page gives every figure, divided into
 * columns and rows; one type step and one card for the whole work; and each view's structure chosen before its words
 * (structure.mjs). The room a figure leaves goes to the gaps between its columns and its rows, never to a card, whose
 * width is the widest the work's own names and kinds ask for (the holder, 2026-11-30).
 */

const { steps: STEPS } = HOUSE.plates.grid;

/**
 * Why a view does not stand on the grid at a step: a part's text wider than any card (`broken`), or no arrangement of
 * its rows, or none with its words, that the region holds.
 * @typedef {{ view: import("../../plan/views.mjs").View,
 *   broken?: { reason: string, id: string, path: string, width: number, room: number } }} Refused
 */

/**
 * Whether a view stands on the grid with its words at one of the type steps, as a plan asks before it keeps the view
 * whole rather than drawing its groups: in the widest card the grid allows, since the work's other views may ask for it.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number, aside?: number }} region
 * @returns {Refused | null} why it does not, or null
 */
export function refusedOnGrid(scene, view, region) {
  /** @type {Refused | null} */
  let refused = null;
  for (const step of STEPS) {
    const { widest } = columnsIn(scene, region, step);
    ({ refused = null } = at(scene, [view], region, step, widest));
    if (!refused) return null;
  }
  return refused;
}

/**
 * The figures of a work's views on its grid, at the largest of the type steps at which every view stands; or, where
 * none holds them all, the first view that does not stand at the least, and why. Below the largest step each view that
 * does not stand at the step above says so, and why (`held`): it is what sets the whole work smaller. A work that stands
 * at no step in the card its words ask for is set in the widest, which the views were admitted and arranged in. `step` is
 * that type step and `style` the plates' style at it.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {{ width: number, height: number, aside?: number }} region the box the cards fill, in px
 * @returns {{ figures: any[], step: number, style: any } | { figures?: undefined, refused: Refused }}
 */
export function figuresOnGrid(scene, views, region) {
  const widthsAt = [
    (/** @type {number} */ step) => cardOf(scene, views, region, step),
    (/** @type {number} */ step) => columnsIn(scene, region, step).widest,
  ];
  /** @type {any} */
  let result = { figures: [] };
  // The largest step wins, in the card the words ask for or, failing that, in the widest the columns leave.
  for (const [index, step] of STEPS.entries())
    for (const widthAt of widthsAt) {
      result = at(scene, views, region, step, widthAt(step));
      if (!result.figures) continue;
      if (index) {
        const above = STEPS[index - 1];
        for (const [place, view] of views.entries())
          result.figures[place].held =
            at(scene, [view], region, above, widthAt(above)).refused ?? null;
      }
      return { ...result, step, style: atStep(scene.style, step) };
    }
  return result;
}

/**
 * Every view's figure at one type step in cards of one width, or the first view that has none.
 * @returns {{ figures: any[], refused?: undefined } | { figures?: undefined, refused: Refused }}
 */
function at(given, planned, region, step, width) {
  const scene = { ...given, style: atStep(given.style, step) };
  const { model, style } = scene;
  const views = style.tokens.style?.figure?.implied ? planned.map(withImplied) : planned;
  const { hang, field, least } = columnsIn(scene, region, step);
  const input = { ...scene, boundaryName: boundaryNameOf(model, style) };
  const boxes = boxesAt(scene, step);
  for (const view of views) {
    const broken = view.components.map((part) => boxes.broken(part, width)).find(Boolean);
    if (broken) return { refused: { view, broken } };
    if (!structuresOf(scene, view, region, step).length) return { refused: { view } };
  }
  const figures = [];
  for (const view of views) {
    const figure = figureOf(input, { view, field }, region, { step, width, least, hang });
    if (!figure) return { refused: { view } };
    figures.push(figure);
  }
  return { figures };
}

/** The views whose implied relations are marked, by view: the structures are kept by the view they are asked for. */
const marked = new WeakMap();

/** A view with each relation other relations already lead to marked, for a style that draws those apart. */
function withImplied(view) {
  if (!marked.has(view)) marked.set(view, { ...view, relations: drawnRelations(view) });
  return marked.get(view);
}

/**
 * The name on a figure's boundary: the repository's, or the work's title. A drawing style tags it as a drawing set tags
 * a package's edge, the word before the name; the key's entry keeps the name alone.
 */
function boundaryNameOf(model, style) {
  const named = model.repository?.name ?? model.title;
  return style.tokens.style?.figure?.boundaryMono === true
    ? `${wordsOf(model.locale).packageTag}  ${named}`
    : named;
}

/** How a scene's parts size their cards at a step. */
function boxesAt({ model, typefaces, style }, step) {
  const styles = figureStyles(POSTER.steps[step], style.tokens.style?.figure);
  const { card } = figureMetrics(styles);
  return partBoxes({ model, typefaces, styles, card, style });
}

/**
 * The one width of a work's cards at a step: the widest any part of its views asks for its own name, kind and strip,
 * and no more than the grid's columns leave.
 */
function cardOf(scene, views, region, step) {
  const boxes = boxesAt({ ...scene, style: atStep(scene.style, step) }, step);
  const { widest } = columnsIn(scene, region, step);
  const asked = views.flatMap(({ components }) => components.map(boxes.width));
  return Math.min(widest, Math.max(...asked));
}

/** How many arrangements that hold a view's words are weighed where the wires of the first cross on them. */
const ASKED = 4;

/**
 * A view's figure on the best of its arrangements that its words fit, or null. Every card's row and column are the
 * arrangement's, whatever the words; of the ways its structures give the wires, the figure takes the one its own words
 * wire best on. The words on a line are folded only where no arrangement holds them on one (the holder, 2026-12-24).
 */
function figureOf(input, plate, region, set) {
  const { style, typefaces } = input;
  // Relations of one label may share a wire; where that crosses more than a wire each would, each has its own.
  const { relations } = plate.view;
  const ways =
    new Set(relations.map(({ label }) => label)).size < relations.length ? [true, false] : [true];
  /** The figures an arrangement's structures make of the words, the one whose wires cost least first. */
  const wordedOn = (
    /** @type {ReturnType<typeof structuresOf>} */ structures,
    /** @type {string} */ arrangement,
    /** @type {boolean} */ folds,
    /** @type {boolean} */ placed,
  ) =>
    structures
      .filter((structure) => structure.arrangement === arrangement)
      .flatMap((structure) => ways.map((shared) => ({ structure, shared })))
      .flatMap(({ structure, shared }) => {
        const worded = (/** @type {typeof structure} */ on) => {
          const { made } = plateOn(input, plate, on, {
            ...set,
            inset: set.hang.x,
            folds,
            shared,
            placed,
          });
          return (
            made && { structure: on, made, ...faultsOf(made.layout, set.hang, plate.field.width) }
          );
        };
        const first = worded(structure);
        if (!first || mayLeave(region, set.hang, first.reach, set.step))
          return first ? [first] : [];
        // Its words send a wire round the outside, where the page leaves it no paper: the columns draw in for it.
        const placement = drawnIn(structure.placement, first.margins);
        const second = worded({
          ...structure,
          placement,
          id: `${structure.id}|${placement.margins}`,
        });
        return second && !second.reach ? [second] : [];
      })
      .sort((a, b) => a.cost - b.cost);
  // The first arrangement that holds the words is every language's, and is taken unless its wires cross on them; then
  // the next few are asked for one whose wires cost less. Words that stand on none are tried on more arrangements before
  // they are folded, and before the whole work is set smaller. Every unfolded stage that holds the words is weighed,
  // and the fewest crossings wins, then the lowest cost.
  const less = (a, b) => {
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  };
  /** @type {any} */
  let winner = null;
  for (const [folds, wide] of [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ]) {
    if (folds && winner) break;
    const structures = structuresOf(input, plate.view, region, set.step, wide);
    const arrangements = [...new Set(structures.map(({ arrangement }) => arrangement))];
    /** @type {{ taken: number, figure: ReturnType<typeof wordedOn>[number] }[]} */
    const held = [];
    for (const [taken, arrangement] of arrangements.entries()) {
      // Words of their own width leave the wires more ways, some of which take another row of words and more height
      // than the region has; there all take the one place the structure was chosen with.
      const figure =
        wordedOn(structures, arrangement, folds, false)[0] ??
        wordedOn(structures, arrangement, folds, true)[0];
      if (figure) held.push({ taken, figure });
      if (held.length === ASKED || (figure && !figure.made.layout.measures.crossings)) break;
    }
    if (!held.length) continue;
    // The first arrangement in the wordless order that holds the words is taken unless its wires cross; then the
    // cheapest of the first four that hold them wins: fewest crossings, then lowest cost.
    const best = held
      .map(({ taken, figure }) => {
        const { crossings, routes, bends } = figure.made.layout.measures;
        return {
          taken,
          figure,
          key: [crossings, figure.cost, routes, bends, figure.made.layout.height],
        };
      })
      .reduce((a, b) => (less(b.key, a.key) < 0 ? b : a));
    if (!winner || less(best.key, winner.key) < 0)
      winner = { key: best.key, taken: best.taken, figure: best.figure };
    if (!best.key[0]) break;
  }
  if (!winner) return null;
  const { taken, figure: best } = winner;
  const { limit, flat, moved, bounded, arranged, clearTurns, placement } = best.structure;
  const one = {
    step: set.step,
    limit,
    flat,
    clearTurns,
    ...(moved ? { moved } : {}),
    ...(bounded ? { bounded } : {}),
    ...(arranged ? { arranged } : {}),
    ...best.made,
  };
  const { width, height } = plate.field;
  return {
    one,
    width,
    height,
    hang: set.hang,
    grid: { columns: placement.columns, card: set.width, arrangement: taken },
    balance: balanceOfPlate(one, typefaces, width, height, style.tokens.palette.paper),
  };
}
