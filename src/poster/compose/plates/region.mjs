/**
 * The region a page gives a plate's figure (plates.mjs), and whether a view stands in it.
 */
import { HOUSE, HOUSE_REGION } from "../../../house.mjs";
import { refuse } from "../../../refusal.mjs";
import { HOUSE_STYLE } from "../../tokens.mjs";
import { atStep } from "../../strip.mjs";
import { refusedOnGrid } from "../grid.mjs";
import { namedOf } from "../named.mjs";

/**
 * The box a plate's figure is composed in, in the figure's px: the one its page states (`styles.<name>.page.body`,
 * which src/house.mjs lays out, in points from the page's edges), or the house's beside its reading column; and the
 * paper the page leaves the figure at each side of it (`aside`), which a sheet's frame encloses.
 * @param {import("../../strip.mjs").Style} [style]
 */
export function figureBoxOf(style) {
  const { left, right, top, bottom } = regionOf(style);
  const px = HOUSE.plate.pixelsPerPoint;
  return Object.freeze({
    width: Math.round((right - left) * px),
    height: Math.round((bottom - top) * px),
    aside: Math.round(
      (style?.tokens?.style?.page?.sheet?.inset.x ?? HOUSE.plates.grid.hang.x) * px,
    ),
  });
}

/** The region a style's page gives its figures, in points from the page's edges. */
export const regionOf = (/** @type {any} */ style) =>
  style?.tokens?.style?.page?.body ?? HOUSE_REGION;

/** What a card sets of a part, by the reason its text is refused. */
export const TEXTS = Object.freeze({
  label_broken: "name",
  caption_broken: "kind",
});

/**
 * Refuse a view the grid does not hold, with what its author can change: a part's text no card holds at the least size,
 * or a view with more parts and relations than the region's rows and columns carry.
 * @param {import("../grid.mjs").Refused} refused
 */
export function offGrid({ view, broken }) {
  const fault = (
    /** @type {string} */ message,
    /** @type {string} */ path,
    /** @type {string} */ why,
  ) => refuse("plate_unfittable", message, [{ code: "plate_unfittable", path, message: why }]);
  if (broken) {
    const text = TEXTS[/** @type {keyof typeof TEXTS} */ (broken.reason)];
    return fault(
      `View ${view.id} cannot be laid out on its page's grid: the ${text} of ${broken.id} is wider than a card. Shorten it.`,
      broken.path,
      `The ${text} takes ${broken.width} px at its least size, and a card has ${broken.room}.`,
    );
  }
  return fault(
    `View ${view.id} cannot be laid out on its page's grid: the rows and columns of the region do not hold its ` +
      `${view.components.length} parts and ${view.relations.length} relations. Split the view or draw fewer of them.`,
    `/views/${view.id}`,
    "No arrangement of its rows fits the region at the least type step.",
  );
}

/**
 * Whether the region admits a view in the plates' style: the composition its author names is drawn there, or it stands
 * on the grid; or it is refused with `plate_unfittable`.
 * @param {any} model
 * @param {import("../../../plan/views.mjs").View} view
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function admitsView(model, view, typefaces, icons, style = HOUSE_STYLE) {
  const region = figureBoxOf(style);
  const scene = { model, typefaces, icons, style };
  const [step] = HOUSE.plates.grid.steps;
  if (namedOf({ ...scene, style: atStep(style, step) }, view, region)?.one)
    return { fits: true, ...region };
  const refused = refusedOnGrid(scene, view, region);
  return refused ? offGrid(refused) : { fits: true, ...region };
}
