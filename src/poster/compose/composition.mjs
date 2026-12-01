import { ringOf } from "./radial.mjs";
import { pathOf } from "./spine-path.mjs";

/**
 * The composition a view is drawn in, by the rules that read the view: the radial rule, the spine's rule and the
 * matrix's rule, in that order, after what the view's author names or declares (`compositionOf`). The planner
 * (plates.mjs) lays each figure out; these rules choose which.
 */

/**
 * The matrix's rule: a view that names no composition, declares no tiers and has at least `parts` parts is drawn as
 * a matrix when its figure in tiers at the full width has at least `routes` route defects, the layout's measure of
 * wiring a reader misreads (`src/layout/measure.mjs`), and a matrix fits the box its plate in tiers keeps. `parts`
 * is the owner's approved plan's of 2026-11-11. `routes` was calibrated on 2026-11-27 on readers' picks: six blind
 * readers, agents and not people, three to a pair, chose between the two drawings of each of the 51 views, in eleven
 * editions of the six published works, that have that many parts and declare no tiers. The rule agrees with the
 * majority on 43 of the 50 pairs that have one, and on 41 when each edition in turn is judged by the number the
 * others pick. Crossings and bends a relation agree on fewer, and are not part of it. The balance gates never choose
 * a matrix.
 */
const MATRIX_RULE = Object.freeze({ parts: 8, routes: 2 });

/**
 * The radial rule: a view whose author names no composition and declares no tiers is drawn round its centre (`ringOf`),
 * the part related to the most others, when at least `ring` parts stand round it, it relates to at least `centre` of
 * them, no other part relates to more than `second` of them, and at least `drives` times as many of its relations go
 * out from it as come into it. Read from the view's parts and relations alone, the choice is the view's and the same
 * in every language. The owner's delegate set `centre`, `second` and `drives` on 2026-11-27, after three seats and then
 * a fourth reader, agents and not people, judged the radial figures of the views in tiers of five works
 * (docs/research/radial.md): at 60% the test took centres every reader rejected; a second part related to more than
 * half of the others is a second hub, whose chords cross the figure; and a centre that the others write to more than
 * it drives them is a product, not a centre. `ring` keeps a fan of two in tiers: two parts round a centre would stand
 * on either side of it, one line across the plate with its corners blank.
 */
const RADIAL_RULE = Object.freeze({ ring: 3, centre: 0.75, second: 0.5, drives: 2 });

/**
 * Whether the radial rule draws a view round its centre, from the view's ring (`ringOf`).
 * @param {ReturnType<typeof ringOf>} shape
 */
function drawnRound(shape) {
  if (!shape) return false;
  return (
    shape.ring.length >= RADIAL_RULE.ring &&
    shape.share >= RADIAL_RULE.centre &&
    shape.second <= RADIAL_RULE.second &&
    shape.out >= RADIAL_RULE.drives * shape.into
  );
}

/**
 * Whether the matrix's rule reads a view's figure in tiers: the view names no composition, declares no tiers and has
 * at least `parts` parts. The radial and the spine's rules come first (`compositionOf`); a view one of them draws is
 * not read.
 * @param {import("../../plan/views.mjs").View} view
 */
export const readByMatrixRule = (view) =>
  !view.composition && !view.tiers && view.components.length >= MATRIX_RULE.parts;

/**
 * The composition the matrix's rule gives a view: a matrix, or the grid of tiers.
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} routes the route defects of its figure in tiers at the full width
 * @returns {"tiers" | "matrix"}
 */
export const byMatrixRule = (view, routes) =>
  readByMatrixRule(view) && routes >= MATRIX_RULE.routes ? "matrix" : "tiers";

/**
 * Whether the figure in tiers can change the composition a view is drawn in: the matrix's rule reads it
 * (`readByMatrixRule`), or its author leaves it to the rules and they draw it round its centre or along its path,
 * where the figure in tiers sets the type step they are weighed against.
 * @param {import("../../plan/views.mjs").View} view
 * @param {string} kind the composition the rules gave it
 */
export const readsTiers = (view, kind) =>
  readByMatrixRule(view) || (kind !== "tiers" && !view.composition && !view.tiers);

/**
 * The shapes of a view that the radial and the spine's rules read, from its parts and relations and its model's kinds
 * alone, so the same in every language: its ring (`ringOf`) and its main path (`pathOf`), which the spine's rule
 * admits or refuses (spine-path.mjs). Each is read when first asked for and kept, so a view the rules settle before
 * the spine's walks no path.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 */
export function shapesOf(model, view) {
  /** @type {{ ring?: ReturnType<typeof ringOf>, path?: ReturnType<typeof pathOf> }} */
  const read = {};
  return {
    ring: () => (read.ring === undefined ? (read.ring = ringOf(view)) : read.ring),
    path: () => (read.path === undefined ? (read.path = pathOf(model, view)) : read.path),
  };
}

/**
 * The composition a view is drawn in where one of that kind can be drawn: the one its author names; for a view that
 * declares no tiers, by the radial rule a radial figure, else by the spine's rule a spine, else by the matrix's rule a
 * matrix; and the grid of tiers otherwise. The radial and the spine's rules come before the matrix's because they
 * read the view alone, where the matrix's reads the figure in tiers, which differs between languages. The radial rule
 * comes before the spine's because a ring is the more special shape: a part that drives three quarters of the others
 * is the view's centre even where a path runs past it.
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} routes the route defects of its figure in tiers at the full width
 * @param {ReturnType<typeof shapesOf>} shapes
 * @returns {"tiers" | "matrix" | "radial" | "spine"}
 */
export function compositionOf(view, routes, { ring, path }) {
  if (view.composition) return view.composition;
  if (view.tiers) return "tiers";
  if (drawnRound(ring())) return "radial";
  if (path()?.admitted) return "spine";
  return byMatrixRule(view, routes);
}
