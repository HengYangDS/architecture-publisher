import { balanceOfPlate } from "./gates.mjs";
import { matrices } from "./matrix.mjs";
import { ringOf, rings } from "./radial.mjs";
import { pathOf } from "./spine-path.mjs";
import { spines } from "./spine.mjs";

/**
 * The compositions a view's author may name in place of its rows (`views[].composition`): a matrix, a radial figure
 * round the view's centre and a spine along its main path. Each is drawn in the region its page gives every figure, at
 * the largest type step it fits at there, or says why it is not drawn, and the plate keeps its rows.
 */

/** A plate of the best figure a free composition drew: its type step, its wiring measured as the grid's, its balance. */
const freePlate = ({ measured, cards, drawn }) => ({
  one: {
    step: cards.index,
    layout: { measures: measured },
    figure: drawn.figure,
  },
  balance: drawn.balance,
});

const DRAWN = Object.freeze({
  matrix(scene, view, box) {
    // A page that sets a key and columns of its own has no place for a matrix's cells: a sheet writes its relations in a
    // schedule, and the other keys sample the lines of a figure.
    const { page } = scene.style.tokens.style ?? {};
    if (page?.side || page?.sheet) return { fault: "page" };
    const one = [...matrices(scene, view, { x: 0, y: 0, ...box })].at(-1);
    if (!one) return { fault: "size" };
    const { typefaces, style } = scene;
    const balance = balanceOfPlate(
      one,
      typefaces,
      box.width,
      box.height,
      style.tokens.palette.paper,
    );
    return { one, balance };
  },
  // A view of fewer than three parts has no ring, and one whose relations make no path no spine: `parts`. Any other
  // fault is the furthest its layouts came to (`FAULTS`, free.mjs).
  radial(scene, view, box) {
    const shape = ringOf(view);
    if (!shape) return { fault: "parts" };
    const { figures, fault } = rings(scene, view, box, shape);
    return figures.length
      ? { ...freePlate(figures[0]), said: { centre: shape.centre } }
      : { fault };
  },
  spine(scene, view, box) {
    const path = pathOf(scene.model, view);
    if (!path) return { fault: "parts" };
    const { figures, fault } = spines(scene, view, box, path);
    if (!figures.length) return { fault };
    const { plan, split } = figures[0].arrangement;
    return { ...freePlate(figures[0]), said: { stations: plan.stations, rows: split } };
  },
});

/** Whether a view's author names a composition to draw in place of its rows. */
export const isNamed = (/** @type {import("../../plan/views.mjs").View} */ { composition }) =>
  Object.hasOwn(DRAWN, composition ?? "");

/**
 * The composition a view's author names, drawn in a box; or null where the author names none, or its rows.
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} box
 * @returns {{ kind: string, fault?: string | null, one?: any, balance?: any, said?: object, width: number, height: number } | null}
 */
export function namedOf(scene, view, box) {
  const draw = DRAWN[/** @type {keyof typeof DRAWN} */ (view.composition)];
  return draw
    ? { kind: /** @type {string} */ (view.composition), ...box, ...draw(scene, view, box) }
    : null;
}
