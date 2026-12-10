import { HOUSE } from "../house.mjs";

/**
 * A model's page style: which of the house's drawing languages its print edition is set in. The house
 * states the styles it holds in `src/house.json`, in its order, and the first is the style of a model
 * that names none; the published schema's enumeration is filled from that table by
 * `tools/docs/references/model.mjs`, so which styles exist is stated once.
 */

/** The house's page styles, in the house's order; the first is the style of a model that names none. */
export const STYLES = Object.freeze(Object.keys(HOUSE.styles));

/**
 * Validate a model's `style`: one of the house's styles, or null when it names none and every
 * presentation draws in the first. A problem is added at `/style`.
 * @param {unknown} value
 * @param {Pick<import("./overview.mjs").Problems, "add">} problems
 * @returns {string | null}
 */
export function readStyle(value, problems) {
  if (value === undefined) return null;
  if (typeof value === "string" && STYLES.includes(value)) return value;
  problems.add("model_style_unknown", "/style", `must be one of ${STYLES.join(", ")}`);
  return null;
}
