import { plateOn } from "../plate.mjs";
import { partBoxes } from "../part.mjs";
import { POSTER, figureMetrics, figureStyles } from "../tokens.mjs";
import { balanceOfPlate } from "./gates.mjs";
import { columnsIn, faultsOf, structuresOf } from "./structure.mjs";

/**
 * A work's plates on one grid (`styles.<name>.figure.grid`): the region the page gives every figure, divided into
 * columns and rows; one type step and one card for the whole work; and each view's structure chosen before its words
 * (structure.mjs). The room a figure leaves goes to the gaps between its columns and its rows, never to a card, whose
 * width is the widest the work's own names and kinds ask for (the holder, 2026-11-30).
 */

/** The grid a style declares for its figures, or null where the style composes each plate for itself. */
export const gridOf = (/** @type {any} */ style) => style?.tokens?.style?.figure?.grid ?? null;

/**
 * Why a view does not stand on the grid at a step: a part's text wider than any card (`broken`), or no arrangement of
 * its rows, or none with its words, that the region holds.
 * @typedef {{ view: import("../../plan/views.mjs").View,
 *   broken?: { reason: string, id: string, width: number, room: number } }} Refused
 */

/**
 * Whether a view stands on the grid with its words at one of the style's type steps, as a plan asks before it keeps the
 * view whole rather than drawing its groups: in the widest card the grid allows, since the work's other views may ask
 * for it.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} region
 * @returns {Refused | null} why it does not, or null
 */
export function refusedOnGrid(scene, view, region) {
  const look = scene.style.tokens.style.figure;
  /** @type {Refused | null} */
  let refused = null;
  for (const step of look.grid.steps) {
    const { widest } = columnsIn(region, step, look);
    ({ refused = null } = at(scene, [view], region, step, widest));
    if (!refused) return null;
  }
  return refused;
}

/**
 * The figures of a work's views on its grid, at the largest of the style's type steps at which every view stands; or,
 * where none holds them all, the first view that does not stand at the least, and why.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {{ width: number, height: number }} region the box the cards fill, in px
 * @returns {{ figures: any[], refused?: undefined } | { figures?: undefined, refused: Refused }}
 */
export function figuresOnGrid(scene, views, region) {
  /** @type {any} */
  let result = { figures: [] };
  for (const step of gridOf(scene.style).steps) {
    result = at(scene, views, region, step, cardOf(scene, views, region, step));
    if (result.figures) break;
  }
  return result;
}

/**
 * Every view's figure at one type step in cards of one width, or the first view that has none.
 * @returns {{ figures: any[], refused?: undefined } | { figures?: undefined, refused: Refused }}
 */
function at(scene, views, region, step, width) {
  const { model, style } = scene;
  const look = style.tokens.style.figure;
  const { hang, field } = columnsIn(region, step, look);
  const input = { ...scene, boundaryName: model.repository?.name ?? model.title };
  const boxes = boxesAt(scene, step);
  for (const view of views) {
    const broken = view.components.map((part) => boxes.broken(part, width)).find(Boolean);
    if (broken) return { refused: { view, broken } };
    if (!structuresOf(model, view, region, step, look).length) return { refused: { view } };
  }
  const figures = [];
  for (const view of views) {
    const figure = figureOf(input, { view, field }, region, { step, width, hang });
    if (!figure) return { refused: { view } };
    figures.push(figure);
  }
  return { figures };
}

/** How a scene's parts size their cards at a step. */
function boxesAt({ model, typefaces, style }, step) {
  const styles = figureStyles(POSTER.steps[step], style.tokens.style.figure);
  const { card } = figureMetrics(styles);
  return partBoxes({ model, typefaces, styles, card, style, details: false });
}

/**
 * The one width of a work's cards at a step: the widest any part of its views asks for its own name and kind, no less
 * than the engine's least card and no more than the grid's columns leave.
 */
function cardOf(scene, views, region, step) {
  const boxes = boxesAt(scene, step);
  const { widest } = columnsIn(region, step, scene.style.tokens.style.figure);
  const asked = views.flatMap(({ components }) => components.map(boxes.width));
  return Math.min(widest, Math.max(...asked));
}

/**
 * A view's figure on the best of its arrangements that its words fit, or null. Every card's row and column are the
 * arrangement's, whatever the words; of the ways its structures give the wires, the figure takes the one its own words
 * wire best on.
 */
function figureOf(input, plate, region, set) {
  const { model, style, typefaces } = input;
  const structures = structuresOf(model, plate.view, region, set.step, style.tokens.style.figure);
  const arrangements = [...new Set(structures.map(({ arrangement }) => arrangement))];
  for (const [taken, arrangement] of arrangements.entries()) {
    const [best] = structures
      .filter((structure) => structure.arrangement === arrangement)
      .flatMap((structure) => {
        const { made } = plateOn(input, plate, structure, { ...set, inset: set.hang.x });
        return made ? [{ structure, made, faults: faultsOf(made.layout.measures) }] : [];
      })
      .sort((a, b) => a.faults - b.faults);
    if (!best) continue;
    const { limit, flat, moved, bounded, clearTurns, placement } = best.structure;
    const one = {
      step: set.step,
      limit,
      flat,
      clearTurns,
      ...(moved ? { moved } : {}),
      ...(bounded ? { bounded } : {}),
      details: false,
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
  return null;
}
