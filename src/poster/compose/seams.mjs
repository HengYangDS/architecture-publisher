import { HOUSE } from "../../house.mjs";
import { POSTER, pointsOf } from "../tokens.mjs";
import { TEXTS } from "./plates/region.mjs";

/**
 * What a build says of a view that sets its work's figures smaller. A work's figures share one type step, so one view
 * that does not stand at a larger one sets them all smaller; the publisher neither shortens a name nor splits a view,
 * since both are their author's. Where a part's text is wider than a card, the warning names the part. Otherwise it
 * names the seams the model itself gives a view its author declared: its tiers, where it declares more than one, else
 * the model's groups that hold some of its own parts and not all of them, each with how many it holds. A view the
 * publisher generated, where the model declares no views, has no author to split it: its warning says that declaring
 * views is the way.
 */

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
 * What the warning says of a view that does not stand at a larger step, from how it came to be and the seams it has.
 * @param {import("../../plan/views.mjs").View} view
 * @param {ReadonlyArray<{ label: string, members: string[] }>} groups
 */
function splitting(view, groups) {
  if (view.origin !== "declared")
    return "The model declares no views, and declaring views is how its author can split this one.";
  const seams = seamsOf(view, groups);
  return seams
    ? `Its author could split it along ${seams}.`
    : "It has no tier or group to split it along.";
}

/** The size a step prints a name at, in points. */
const points = (/** @type {number} */ step) => pointsOf(POSTER.steps[step].name);

/**
 * What sets a work's figures below the largest type step: each view that does not stand at the step above, under its own
 * path, or under its part's where the part's text is wider than a card there.
 * @param {ReadonlyArray<{ views: string[], step: number,
 *   composition: { held?: { reason: string, id?: string, path?: string } } }>} plates
 * @param {ReadonlyArray<import("../../plan/views.mjs").View>} views the planned views the plates draw
 * @param {{ groups: ReadonlyArray<{ label: string, members: string[] }> }} model
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export const seamWarnings = (plates, views, { groups }) =>
  plates.flatMap(({ views: [id], composition: { held }, step }) => {
    if (!held) return [];
    const { steps } = HOUSE.plates.grid;
    const above = points(steps[steps.indexOf(step) - 1]);
    const sets = `the work's names at ${points(step)} pt and not at ${above}`;
    const view = views.find((one) => one.id === id);
    if (!view) throw new Error(`seamWarnings: no planned view ${id} for its plate`);
    return [
      held.id
        ? {
            code: "plate_type_reduced",
            path: /** @type {string} */ (held.path),
            message:
              `The ${TEXTS[/** @type {keyof typeof TEXTS} */ (held.reason)]} of ${held.id} is wider than a card and sets ${sets}. ` +
              "Shorten it.",
          }
        : {
            code: "plate_type_reduced",
            path: `/views/${id}`,
            message: `View ${id} sets ${sets}, since its rows do not stand there. ${splitting(view, groups)}`,
          },
    ];
  });
