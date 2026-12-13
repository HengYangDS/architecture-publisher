/**
 * What a build says of a plate whose figure is set at the smallest type step: composing found no larger step for it,
 * and the publisher does not split the view, since a view is its author's question. The plate is drawn as composed;
 * the warning names the seams the model itself gives a view its author declared: its tiers, as the edition names them,
 * where it declares more than one, else the model's groups that hold some of its own parts and not all of them, each
 * with how many it holds. A view the publisher generated, where the model declares no views, has no author to split
 * it: its warning says that declaring views is the way. The warning reads what composing recorded, each plate's kind
 * and type step, and lays nothing out. A plate in tiers, a radial figure and a spine are warned of alike: a radial
 * figure or a spine that a rule takes is drawn only at a type step no smaller than its view's figure in tiers would
 * take, so one at the smallest step belongs to a view as large, and one its author names is the same case. A matrix is
 * not warned of: its step is its cells' size, dense by design. A further kind of seam, such as the neighbourhood of
 * the view's hub, would join `seamsOf` after the groups.
 */

import { HOUSE } from "../../house.mjs";
import { POSTER } from "../tokens.mjs";

/**
 * The seams of a declared view as the warning names them: its tiers by their labels, where it declares more than one,
 * else the groups that hold some of its own parts and not all of them, by their labels and the number of its parts
 * each holds; nothing where it has neither. Its own parts are the cards its plate draws, the context it shows aside.
 * @param {import("../../plan/views.mjs").View} view
 * @param {ReadonlyArray<{ label: string, members: string[] }>} groups
 */
function seamsOf(view, groups) {
  const named = (/** @type {string} */ label) => JSON.stringify(label);
  if (view.tiers && view.tiers.length > 1)
    return `its tiers: ${view.tiers.map(({ label }) => named(label)).join(", ")}`;
  const parts = new Set(view.components.flatMap(({ id, context }) => (context ? [] : [id])));
  const held = groups.flatMap(({ label, members }) => {
    const count = members.filter((id) => parts.has(id)).length;
    return count && count < parts.size ? [`${named(label)} (${count})`] : [];
  });
  return held.length
    ? `the groups that hold some of its ${parts.size} parts: ${held.join(", ")}`
    : null;
}

/**
 * What the warning says of a view, from how it came to be and the seams it has.
 * @param {import("../../plan/views.mjs").View} view
 * @param {ReadonlyArray<{ label: string, members: string[] }>} groups
 */
function messageOf(view, groups) {
  const set = `View ${view.id} is set at the smallest type step`;
  if (view.origin !== "declared")
    return `${set}; the model declares no views, and declaring views is how its author can split this one.`;
  const seams = seamsOf(view, groups);
  return seams
    ? `${set}; its author could split it along ${seams}.`
    : `${set} and has no tier or group to split it along.`;
}

/**
 * Each plate but a matrix whose figure is set at the smallest type step, as a warning under its view's path that
 * names the seams its author could split the view along, says it has none, or says to declare views. A style that
 * states the size its card's name prints at (`styles.<name>.figure.cardType`) warns of no plate that prints at that
 * size or larger: its smallest step is the size the style asks for, as a drawing sheet sets 12 pt names on its
 * schedule and needs no seam for it. Every other style warns of a plate at step 0, as before.
 * @param {ReadonlyArray<{ views: string[], scale?: number, composition: { kind?: string, step: number } }>} plates
 * @param {ReadonlyArray<import("../../plan/views.mjs").View>} views the planned views the plates draw
 * @param {{ groups: ReadonlyArray<{ label: string, members: string[] }> }} model
 * @param {any} [style] the edition's style, whose card type the smallest step is weighed against
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export function seamWarnings(plates, views, { groups }, style = null) {
  const declared = style?.tokens?.style?.figure?.cardType ?? null;
  return plates.flatMap(({ views: [id], scale = 1, composition: { kind, step } }) => {
    if (kind === "matrix") return [];
    // The size the plate prints, in points of the sheet: the step's name over the scale and the plate's pixels per point.
    if (
      declared !== null &&
      (POSTER.steps[step]?.name ?? 0) / scale / HOUSE.plate.pixelsPerPoint >= declared - 1e-9
    )
      return [];
    if (step > 0) return [];
    const view = views.find((one) => one.id === id);
    if (!view) throw new Error(`seamWarnings: no planned view ${id} for its plate`);
    return [
      { code: "plate_type_smallest", path: `/views/${id}`, message: messageOf(view, groups) },
    ];
  });
}
