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
 * Whether a view has a structure on the grid at the least of its steps, as a plan asks before it keeps a view whole.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} style
 * @param {{ width: number, height: number }} region
 */
export function admitsOnGrid(model, view, style, region) {
  const look = style.tokens.style.figure;
  return structuresOf(model, view, region, look.grid.steps.at(-1), look).length > 0;
}

/**
 * The figures of a work's views on its grid, at the largest of the style's type steps at which every view stands; or,
 * where none holds them all, the first view that does not stand at the least.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {{ width: number, height: number }} region the box the cards fill, in px
 * @returns {{ figures: any[] } | { refused: import("../../plan/views.mjs").View }}
 */
export function figuresOnGrid(scene, views, region) {
  /** @type {any} */
  let refused = views[0];
  for (const step of gridOf(scene.style).steps) {
    const { figures, missing } = at(scene, views, region, step);
    if (figures) return { figures };
    refused = missing;
  }
  return { refused };
}

/** Every view's figure at one type step, or the first view that has none. */
function at(scene, views, region, step) {
  const { model, style } = scene;
  const look = style.tokens.style.figure;
  for (const view of views)
    if (!structuresOf(model, view, region, step, look).length) return { missing: view };
  const { hang, field } = columnsIn(region, step, look);
  const width = cardOf(scene, views, region, step);
  const input = { ...scene, boundaryName: model.repository?.name ?? model.title };
  const figures = [];
  for (const view of views) {
    const figure = figureOf(input, { view, field }, region, { step, width, hang });
    if (!figure) return { missing: view };
    figures.push(figure);
  }
  return { figures };
}

/**
 * The one width of a work's cards at a step: the widest any part of its views asks for its own name and kind, no less
 * than the engine's least card and no more than the grid's columns leave.
 */
function cardOf({ model, typefaces, style }, views, region, step) {
  const look = style.tokens.style.figure;
  const styles = figureStyles(POSTER.steps[step], look);
  const { card } = figureMetrics(styles);
  const boxes = partBoxes({ model, typefaces, styles, card, style, details: false });
  const { widest } = columnsIn(region, step, look);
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
