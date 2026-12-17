import { balanceOfPlate } from "./gates.mjs";
import { columnsOf } from "./columns.mjs";
import { matrices } from "./matrix.mjs";
import { rings } from "./radial.mjs";
import { spines } from "./spine.mjs";

/**
 * The compositions a plate draws in place of its grid of tiers, each in the box that grid keeps beside or under the
 * plate's reading (src/poster/compose/plates.mjs): a matrix, a radial figure round its centre and a spine along its
 * path. Each is drawn at the best type step it fits at there, or says why it is not drawn.
 */

/**
 * A view drawn as a matrix: in the box the grid of tiers keeps beside or under its reading, so the reading and its
 * content are the plate's whatever its figure, at the largest type step a matrix fits at there; or null when none
 * fits, and the plate keeps its grid.
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} tiers the grid the plate is drawn in otherwise
 */
export function matrixOf(scene, view, tiers) {
  const { width, height } = tiers;
  const one = [...matrices(scene, view, { x: 0, y: 0, width, height })].at(-1);
  if (!one) return null;
  const paper = scene.style.tokens.palette.paper;
  const balance = balanceOfPlate(one, scene.typefaces, width, height, paper);
  return {
    one,
    matrix: true,
    centring: null,
    tierLabels: null,
    balance,
    width,
    height,
  };
}

/**
 * A plate of a figure drawn off the grid, the best a free composition drew in the box the grid of tiers keeps: its type
 * step, cards' details, wiring measured as the grid's is, figure and balance.
 * @param {any} best the composition's best figure
 * @param {{ width: number, height: number }} tiers the grid the plate is drawn in otherwise
 */
function freePlate(best, { width, height }) {
  const { crossings, routes, routeDefects, bends } = best.measured;
  const one = {
    step: best.cards.index,
    limit: null,
    flat: false,
    details: best.cards.details,
    layout: { measures: { crossings, routes, routeDefects, bends } },
    figure: best.drawn.figure,
  };
  return { one, centring: null, tierLabels: null, balance: best.drawn.balance, width, height };
}

/**
 * A view drawn as a radial figure round its centre (`rings`), in the box the grid of tiers keeps, as a matrix is: the
 * best ring that box holds; or, where none is drawn, why: `parts` for a view of fewer than three parts, which has no
 * ring, or the furthest fault its layouts came to (`FAULTS`).
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} tiers the grid the plate is drawn in otherwise
 * @param {ReturnType<typeof import("./radial.mjs").ringOf>} shape the view's ring
 * @returns {any}
 */
export function radialOf(scene, view, tiers, shape) {
  if (!shape) return { fault: "parts" };
  const { width, height } = tiers;
  const {
    figures: [best],
    fault,
  } = rings(scene, view, { width, height }, shape);
  return best ? { ...freePlate(best, tiers), radial: shape.centre } : { fault };
}

/**
 * A view drawn as a spine along its main path (`spines`), in the box the grid of tiers keeps, as a radial figure is:
 * the best spine that box holds, weighed among the type steps no smaller than its figure in tiers' where a rule takes
 * it, and at every step the plate allows where its author names it, since, as for a radial figure, the type test is
 * the rule's alone (`composePlates`); or, where none is drawn, why: `parts` for a view whose relations make no path,
 * or one too short to fold or that leaves a part related to no station, or the furthest fault its layouts came to
 * (`FAULTS`).
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} tiers the grid the plate is drawn in otherwise
 * @param {ReturnType<typeof import("./spine-path.mjs").pathOf>} path the view's main path
 * @returns {any}
 */
export function spineOf(scene, view, tiers, path) {
  if (!path) return { fault: "parts" };
  const { width, height } = tiers;
  const {
    figures: [best],
    fault,
  } = spines(scene, view, { width, height }, path, view.composition ? 0 : tiers.one.step);
  if (!best) return { fault };
  const { plan, split } = best.arrangement;
  return { ...freePlate(best, tiers), spine: { stations: plan.stations, rows: split } };
}

/**
 * A view drawn in columns (`columnsOf`), in the box the grid of tiers keeps, as a radial figure is: the largest type
 * step the box holds; or, where none is drawn, the furthest fault its steps came to (`FAULTS`).
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style, scale?: number }} scene
 *   `scale` the sheet's, where its page draws the figure denser than its plate
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} tiers the grid the plate is drawn in otherwise
 * @returns {any}
 */
export function columnsPlate(scene, view, tiers) {
  const { width, height } = tiers;
  const { figures, fault } = columnsOf(scene, view, { width, height });
  const best = figures[0];
  return best
    ? {
        one: best.one,
        columns: true,
        centring: null,
        tierLabels: null,
        balance: best.balance,
        width: best.width,
        height: best.height,
      }
    : { fault };
}
