/**
 * What a view may be drawn as (plates.mjs): the box its figure takes on the plates' body, the compositions the box
 * admits, and the scale of the sheet that sets its type nearest the size the style declares.
 */
import { HOUSE, HOUSE_BODY } from "../../../house.mjs";
import { presentation } from "../../../kinds.mjs";
import { wordsOf } from "../../../locale.mjs";
import { ROW_LIMIT, viewRows } from "../../../layout/rows.mjs";
import { mayTrunk } from "../../../layout/placement.mjs";
import { refuse } from "../../../refusal.mjs";
import { compare, platesOf } from "../../plate.mjs";
import { HOUSE_STYLE, POSTER } from "../../tokens.mjs";
import { columnsStepOf } from "../columns.mjs";
import { compositionOf, readsTiers, shapesOf } from "../composition.mjs";
import { gridOf, refusedOnGrid } from "../grid.mjs";
import { gutterFor } from "./key.mjs";

/**
 * What every composition of the plates' plates shares: the model, its typefaces and icons, and the style its parts
 * are drawn in; `ranked` where the blank gate is weighed before the type step, for the terms a plate takes that on
 * (terms.mjs); `beside` where a summary keeps its place beside a figure that leaves blank there, for a plate drawn in
 * another composition than tiers (`composePlates`); `trunks: false` where no composition runs relations on a trunk
 * (`platesOf`, plate.mjs); `box` the box a page style states for its figures, and `scale` the sheet's, where its
 * page draws the figure denser than its plate (`figureBoxOf`).
 * @typedef {{ model: any, typefaces: any, icons: any, style: import("../../strip.mjs").Style,
 *   ranked?: boolean, beside?: boolean, trunks?: boolean, box: { width: number, height: number },
 *   scale?: number }} Scene
 */

/** The plates' body in pixels, each two thirds of a point. */
export const BODY = Object.freeze({
  width: Math.round(HOUSE_BODY.width * HOUSE.plate.pixelsPerPoint),
  height: Math.round(HOUSE_BODY.height * HOUSE.plate.pixelsPerPoint),
});

/**
 * A view as its page style draws it: the composition the style names (`styles.<name>.figure.composition`), where the
 * view names none. A page drawn as a drawing sheet draws its parts as rows of cards joined by lines and schedules
 * them under the figure, so the style that draws one names tiers, and a view the engine would otherwise weigh as a
 * matrix, a radial figure or a spine is drawn as that sheet's schedule expects. A view that names its own composition
 * keeps it.
 * @param {any} view
 * @param {import("../../strip.mjs").Style} [style]
 */
export function styledView(view, style) {
  const named = style?.tokens?.style?.figure?.composition ?? null;
  return named && !view.composition ? { ...view, composition: named } : view;
}

/**
 * The box a plate's figure is composed in, in the figure's px: the edition's body, or the box a page style states for
 * its figures (`styles.<name>.page.body`, in points from the page's edges). A page drawn as a sheet rules its head
 * away, so its figures take the box its own declaration names, which reaches the frame's inner border on every side.
 * `scale` densifies the box for a page that draws its figure smaller on the same plate: the box grows in px and the
 * page keeps its points, so every part of the drawing reaches the plate at one over `scale` of its size.
 * @param {import("../../strip.mjs").Style} [style]
 * @param {number} [scale]
 */
export function figureBoxOf(style, scale = 1) {
  const stated = style?.tokens?.style?.page?.body ?? null;
  if (!stated)
    return scale === 1
      ? BODY
      : Object.freeze({
          width: Math.round(BODY.width * scale),
          height: Math.round(BODY.height * scale),
        });
  const px = HOUSE.plate.pixelsPerPoint;
  const left = stated.left ?? HOUSE_BODY.x / px;
  // A sheet that sets a key down its right margin draws its figure beside the key, not under it.
  const key = style?.tokens?.style?.page?.sheet?.key ?? null;
  const right =
    (stated.right ?? (HOUSE_BODY.x + HOUSE_BODY.width) / px) - (key ? key.width + key.gap : 0);
  // A sheet laid on its frame (src/house.mjs) ends its figure where the drawing block's column begins: the reading
  // column above the block and the band under the figure keep their own cells.
  const block = style?.tokens?.style?.page?.sheet?.edges?.drawing ?? null;
  if (block !== null)
    return Object.freeze({
      width: Math.round((block - left) * px * scale),
      height: Math.round((stated.bottom - stated.top) * px * scale),
    });
  return Object.freeze({
    width: Math.round((right - left) * px * scale),
    height: Math.round((stated.bottom - stated.top) * px * scale),
  });
}

/**
 * The compositions of one view the body admits, by centring and tier labels. A plate tries its view at every type
 * step and wrapping, with its rows centred over all cards, over the cards inside the boundary, and uncentred, and with
 * tier labels in one column or before the edges their tiers start at, within the given width and height of the body.
 * Of each centring and tier labels it gives the best, first, and every other that wires as that one (`found`, none
 * where the rows its engine draws lay out in no way), and, at the type steps asked, the compositions of the plate's
 * further sets of rows (`further`), which the figure in a box weighs (`bestWithin`).
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 * @param {number} [width]
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards] compact cards at every step unless said otherwise
 */
export function* compositions(
  scene,
  view,
  width = scene.box.width,
  height = scene.box.height,
  cards = {},
) {
  const plate = plateIn(scene, view, width, height);
  const column = plate.labelColumn?.width ?? 0;
  const outside = view.components.some((component) => presentation(scene.model, component).outside);
  /** @type {Array<"all" | "inside" | null>} */
  const centrings = outside ? ["all", "inside", null] : ["all", null];
  const wiring = (/** @type {any} */ one) => [
    one.layout.measures.crossings,
    one.layout.measures.routes,
  ];
  for (const tierLabels of column ? ["column", "edges"] : ["column"])
    for (const centring of centrings) {
      const input = inputOf(scene, centring, tierLabels, cards);
      const found = platesOf(input, plate);
      const as = (/** @type {any} */ one) => ({
        one,
        centring,
        tierLabels,
        first: one === found[0],
      });
      yield {
        found: found.length
          ? found.filter((one) => !compare(wiring(one), wiring(found[0]))).map(as)
          : [],
        further: (/** @type {number[]} */ steps) =>
          platesOf({ ...input, further: true, steps }, plate).map(as),
      };
    }
}

/**
 * What a plate is laid out from in a scene: its model, faces, icons and style, the boundary's name, the centring
 * and tier labels it tries, and what more it is asked.
 * @param {Scene} scene
 * @param {"all" | "inside" | null} centring
 * @param {string} tierLabels
 * @param {object} more
 */
function inputOf(scene, centring, tierLabels, more) {
  const { model, typefaces, icons, style } = scene;
  const named = model.repository?.name ?? model.title;
  // A drawing style tags the boundary as a drawing set tags a package's edge, the word before the name; the key's
  // entry keeps the name alone.
  const boundaryName =
    style?.tokens?.style?.figure?.boundaryMono === true
      ? `${wordsOf(model.locale).packageTag}  ${named}`
      : named;
  return {
    model,
    typefaces,
    icons,
    boundaryName,
    centring,
    tierLabels,
    style,
    trunks: scene.trunks !== false,
    ...more,
  };
}

/**
 * The field a view's figure is laid out in, within a width and height of the body: the body less the column its
 * tier labels take.
 * @param {Scene} scene
 * @param {import("../../../plan/views.mjs").View} view
 * @param {number} width
 * @param {number} height
 */
function plateIn(scene, view, width, height) {
  const labels = viewRows(view, ROW_LIMIT, () => false).flatMap(({ label }) =>
    label ? [label] : [],
  );
  const column = gutterFor(scene.typefaces, labels);
  return {
    view,
    field: { x: column, y: 0, width: width - column, height },
    labelColumn: column ? { x: 0, y: 0, width: column, height, floor: 0 } : null,
  };
}

/** What a card sets of a part, by the reason its text is refused. */
const TEXTS = Object.freeze({
  label_broken: "name",
  caption_broken: "kind",
  detail_broken: "detail",
});

/**
 * Refuse a view its style's grid does not hold, with what its author can change: a part's text no card holds at the
 * least size, or a view with more parts and relations than the region's rows and columns carry.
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
      `/components/${broken.id}`,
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

/** @param {import("../../../plan/views.mjs").View} view @param {string} [where] */
export function unfittable(view, where = "in the plates' body") {
  return refuse(
    "plate_unfittable",
    `View ${view.id} cannot be laid out ${where} at any type step or wrapping.`,
    [
      {
        code: "plate_unfittable",
        path: `/views/${view.id}`,
        message: `No wrapping lays its cards out ${where} at the smallest step.`,
      },
    ],
  );
}

/**
 * Whether the plates' body admits a view in the plates' style: some
 * composition lays it out, or the view is refused with `plate_unfittable`.
 * @param {any} model
 * @param {import("../../../plan/views.mjs").View} view
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function admitsView(model, view, typefaces, icons, style = HOUSE_STYLE) {
  if (gridOf(style)) {
    const { width, height } = figureBoxOf(style);
    const refused = refusedOnGrid({ model, typefaces, icons, style }, view, { width, height });
    return refused ? offGrid(refused) : { fits: true, scale: 1, width, height };
  }
  const scene = { model, typefaces, icons, style };
  for (const scale of plateScales(style)) {
    const box = figureBoxOf(style, scale);
    if (laysOut(scene, styledView(view, style), box, mayTrunk(view.relations)))
      return { fits: true, scale, width: box.width, height: box.height };
  }
  return unfittable(view);
}

/**
 * Whether some composition lays the view out in a box, as `composePlates` asks: with the trunks the view's relations
 * may take where it may take one, and without them too where a composition draws a trunk and the rules read the
 * figure in tiers (`readsTiers`), since `composePlates` then plans the plate without trunks.
 * @param {any} scene the model, typefaces, icons and style
 * @param {any} view the view, as the style draws it
 * @param {{ width: number, height: number }} box the figure's box in px
 * @param {boolean} trunks whether the view's relations may take a trunk
 */
function laysOut(scene, view, box, trunks) {
  const found = (/** @type {boolean} */ withTrunks) =>
    [...compositions({ ...scene, box, trunks: withTrunks }, view)].flatMap((group) => group.found);
  const withTrunks = found(trunks);
  if (withTrunks.length === 0) return false;
  if (!trunks || !withTrunks.some(({ one }) => one.layout.trunked)) return true;
  const kind = compositionOf(
    view,
    withTrunks[0].one.layout.measures.routes,
    shapesOf(scene.model, view),
  );
  return !readsTiers(view, kind) || found(false).length > 0;
}

/**
 * Whether a page draws the whole plate around a figure it composes for itself: a drawing sheet (`foot: "sheet"`). A
 * style whose figures stand on a grid is composed apart (grid.mjs). Such a page states the figure's own box (`page.body`), sets no notes or reading column beside
 * it, and draws a figure its box refuses at the plate's step smaller on the same plate, as a drafting sheet draws a
 * busier drawing smaller.
 * @param {any} page the style's page look
 */
export function wholeFigure(page) {
  return page?.foot === "sheet";
}

/** The scales such a page draws a figure at, from the plate's own step. A page that sets the figure in its own
 * furniture draws at one scale, as it always has. */
const SHEET_SCALES = Object.freeze([0.88, 0.94, 0.97, 1.05, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2]);

function* plateScales(style) {
  yield 1;
  if (!wholeFigure(style?.tokens?.style?.page)) return;
  yield* SHEET_SCALES;
}

/** A scale's figure as the plate prints it: the name's type over the scale, in points of the sheet. */
const printedAt = (name, scale) => name / scale / HOUSE.plate.pixelsPerPoint;

/** The scale a page draws a view at: 1 at the plate's own step, a denser one for a sheet whose body refuses the view
 * at 1, and 1 again for a view no scale admits, which the plate then refuses as before. A style that states the size
 * its card's name prints at (`styles.<name>.figure.cardType`) draws the view at the scale and step that print nearest
 * that size, so the sheet keeps its prototype's type rather than filling the body with the largest it admits. */
export function plateScaleOf(model, view, typefaces, icons, style = HOUSE_STYLE) {
  const styled = styledView(view, style);
  const trunks = mayTrunk(view.relations);
  const scene = { model, typefaces, icons, style, trunks };
  const declared = style?.tokens?.style?.figure?.cardType ?? null;
  /** Whether the grid of tiers lays the view out at a scale, with the trunks `composePlates` plans it with: the
   * slowest question asked here, so asked last. */
  const fitsAt = (/** @type {number} */ scale) =>
    laysOut(scene, styled, figureBoxOf(style, scale), trunks);
  /** The scale whose figure prints its type as the style asks, and how far off it prints, where the style names a
   * composition. */
  /** @type {{ scale: number, printed: number } | null} */
  let best = null;
  // A style that names a composition needs a scale at which both that composition and the grid of tiers lay the view
  // out: the grid is the plate's basis, and the composition gets the room its own figure needs. The page prints the
  // figure at 1/scale of the box, so of the scales that draw it the one whose printed type is nearest the style's is
  // taken; a style that states no size keeps the largest, as before. The composition is asked first, and only for the
  // step it draws at (`columnsStepOf`), never for its figure: the search that chooses the figure is run once, at the
  // scale taken. The grid is asked only of a scale that step would take.
  for (const scale of plateScales(style)) {
    if (styled.composition === "columns") {
      const drawn = columnsStepOf({ ...scene, scale }, styled, figureBoxOf(style, scale));
      if (drawn.step === undefined) continue;
      const printed = printedAt(POSTER.steps[drawn.step].name, scale);
      // The sheet's type never prints under the size its style declares, and between sizes the figure fills its
      // field: a scale under 1 draws the figure larger on the same plate, and the plateau the declared size gives
      // is taken from above only.
      if (declared !== null && printed < declared - 1e-9) continue;
      if (best && !nearer(printed, best.printed, declared)) continue;
      if (fitsAt(scale)) best = { scale, printed };
      continue;
    }
    if (fitsAt(scale)) return scale;
  }
  if (best) return best.scale;
  // No scale draws the composition: the smallest scale the grid of tiers lays the view out at, where one does.
  for (const scale of plateScales(style)) if (fitsAt(scale)) return scale;
  return 1;
}

/** Whether a figure printed at `printed` serves the style's declared card type better than one at `known`: nearest
 * where the style states a size, and the larger where two print alike or the style states none. */
function nearer(printed, known, declared) {
  if (declared === null) return printed > known + 1e-9;
  const away = Math.abs(printed - declared);
  const kept = Math.abs(known - declared);
  return Math.abs(away - kept) > 1e-9 ? away < kept : printed > known + 1e-9;
}
