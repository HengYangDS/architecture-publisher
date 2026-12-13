import { HOUSE } from "../house.mjs";

/**
 * A model's page style: the house's drawing language the plates are set in. The house
 * states the styles it holds in `src/house.json`, in its order, and the first is the style of a model
 * that names none; the published schema's enumeration is filled from that table by
 * `tools/docs/references/model.mjs`, so which styles exist is stated once.
 */

/** The house's page styles, in the house's order; the first is the style of a model that names none. */
export const STYLES = Object.freeze(Object.keys(HOUSE.styles));

/**
 * One page style as the house declares it: its names, the palette it draws in unless the model names one, the faces
 * it sets its text in at the page and in a figure, and the look either takes; `register` is the house's own, which
 * declares nothing it need not and so takes every value below it.
 * @param {string} name one of `STYLES`
 */
export const declaredStyle = (name) => HOUSE.styles[name];

/** The faces every page style starts from: the house's own, which a style replaces where it names its own. */
export const HOUSE_FACES = Object.freeze(HOUSE.faces);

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
