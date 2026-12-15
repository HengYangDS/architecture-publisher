import { HOUSE, HOUSE_BODY } from "../../house.mjs";
import { presentation } from "../../kinds.mjs";
import { wordsOf } from "../../locale.mjs";
import { mayTrunk } from "../../layout/placement.mjs";
import { ROW_LIMIT, viewRows } from "../../layout/rows.mjs";
import { two } from "../../names.mjs";
import { refuse } from "../../refusal.mjs";
import { setWidth } from "../spread.mjs";
import { heavyLine, stripKey } from "../strip.mjs";
import { compare, platesOf } from "../plate.mjs";
import { HOUSE_STYLE, POSTER, figureStyles, linesOf } from "../tokens.mjs";
import { columnsPlate, matrixOf, radialOf, spineOf } from "./boxed.mjs";
import {
  byMatrixRule,
  compositionOf,
  readByMatrixRule,
  readsTiers,
  shapesOf,
} from "./composition.mjs";
import { balanceOfPlate, gateFailures } from "./gates.mjs";
import { matrixKey, matrixSample } from "./matrix.mjs";
import { notedParts, notesOf } from "./notes.mjs";
import { admittedOver, bestOf, missesBlank, outlineOf, wiresNoWorse } from "./rank.mjs";
import { takenPlan, termsOf } from "./terms.mjs";

/**
 * What every composition of the plates' plates shares: the model, its typefaces and icons, and the style its parts
 * are drawn in; `ranked` where the blank gate is weighed before the type step, for the terms a plate takes that on
 * (terms.mjs); `beside` where a summary keeps its place beside a figure that leaves blank there, for a plate drawn in
 * another composition than tiers (`composePlates`); `trunks: false` where no composition runs relations on a trunk
 * (`platesOf`, plate.mjs); `box` the box a page style states for its figures, and `scale` the sheet's, where its
 * page draws the figure denser than its plate (`figureBoxOf`).
 * @typedef {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style,
 *   ranked?: boolean, beside?: boolean, trunks?: boolean, box: { width: number, height: number },
 *   scale?: number }} Scene
 */

/**
 * The plates' plates: each view composed alone for the plates' body,
 * drawn as its shapes and its text runs. Typst sets the page and every run; the
 * engine lays the figure out.
 */

/** The plates' body in pixels, each two thirds of a point. */
const BODY = Object.freeze({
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
 * @param {import("../strip.mjs").Style} [style]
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
 * @param {import("../strip.mjs").Style} [style]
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
 * The design code of each part a plate draws, as a drawing set's schedule names it: the letter of its kind's category
 * (src/categories.json), counted in the order the parts stand on the sheet, reading across each row of cards. A plate
 * that draws the parts of one category in two rows numbers them in reading order, so a reader finds the code of a card
 * and the code of its line in the schedule by the same number.
 * @param {any} model
 * @param {Array<{ id: string, box: { x: number, y: number } }>} parts
 * @returns {Array<{ id: string, code: string, x: number, y: number }>}
 */
function designCodesOf(model, parts) {
  const ordered = [...parts].sort(
    (one, other) => one.box.y - other.box.y || one.box.x - other.box.x,
  );
  const counts = new Map();
  return ordered.map((part) => {
    const component = model.components.find((/** @type {any} */ one) => one.id === part.id);
    const letter = component ? presentation(model, component).letter : "S";
    const count = (counts.get(letter) ?? 0) + 1;
    counts.set(letter, count);
    return { id: part.id, code: `${letter}${count}`, x: part.box.x, y: part.box.y };
  });
}

/**
 * The mark of each relation a plate draws with its label, as a drawing set numbers its relations: R and the label's
 * place in reading order, with the box the label stands in.
 * @param {Array<{ relations: string[], box: { x: number, y: number, width: number, height: number } }>} labels
 * @returns {Array<{ relations: string[], mark: string, box: { x: number, y: number, width: number, height: number } }>}
 */
function relationMarksOf(labels) {
  const ordered = [...labels].sort(
    (one, other) => one.box.y - other.box.y || one.box.x - other.box.x,
  );
  return ordered.map((label, at) => ({
    relations: label.relations,
    mark: `R${at + 1}`,
    box: label.box,
  }));
}

/**
 * The width of the column that holds a figure's tier labels: the widest label at
 * the largest tier size plus the lettered ring before it, and never more than the
 * token's column. A column wide enough for the longest label any model might
 * have leaves a blank strip down the plate beside short labels.
 * @param {any} typefaces
 * @param {string[]} labels
 */
export function gutterFor(typefaces, labels) {
  if (!labels.length) return 0;
  const tier = figureStyles(/** @type {any} */ (POSTER.steps.at(-1))).tier;
  const widest = Math.max(...labels.map((label) => typefaces.measure(label, tier)));
  return Math.min(POSTER.spacing.rowColumn, Math.ceil((widest + 64) / 8) * 8);
}

/**
 * The key's entries: what a plate shows and cannot say where it stands. First the marks its strips and lines show,
 * where the plates draw strips. Then the boundary, where the figure draws it, by the shape the table of lines
 * names for its row; the ground of a part outside it, where the view shows a part on that ground; and the statuses
 * present, each by its row's shape. The key lists no kind, since every card sets its kind's icon before the kind's
 * label. A plate drawn as a matrix draws no line: its key names its cells' marks in place of the lines' samples, and
 * draws the boundary and the statuses as the matrix draws them. On a plate drawn as a spine the heavy line is the
 * path along its stations, not the lines into the hub (`drawLines`), and the key names it so, with or without strips.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {string} boundary
 * @param {import("../strip.mjs").Style} drawn the style the plate is drawn in
 * @param {readonly string[]} rows the rows of the table of lines the figure draws
 * @param {{ matrix?: { side: number }, spine?: boolean }} figure the measures of the cells of a figure drawn as a
 *   matrix, or whether it is drawn as a spine
 */
function legendOf(model, view, boundary, drawn, rows, { matrix, spine }) {
  const words = wordsOf(model.locale);
  const lines = linesOf(drawn.lines);
  const keyed = (row) => (rows.includes(row) ? lines.key(row) : null);
  const key = matrix
    ? matrixKey(model, view, drawn, rows, matrix)
    : stripKey(model, view, drawn, spine ? rows.filter((row) => row !== "emphasis") : rows);
  if (spine && keyed("emphasis")) key.push(heavyLine(drawn, words.spine.path));
  /** A row's sample: the shape its row of lines names, or the mark a matrix draws for it. */
  const sample = (row, shape) => (matrix ? matrixSample(drawn, matrix, row) : { shape });
  const frame = keyed("boundary");
  if (frame) key.push({ ...sample("boundary", frame), label: words.inside(boundary) });
  // Two sorts of part stand on the outside ground, and the key says of each what is true of it: a part outside
  // the repository stands outside the boundary's frame; a neighbour that a group's view shows as context lies
  // inside the repository and outside the group.
  if (view.components.some((component) => presentation(model, component).outside))
    key.push({ shape: "outside", label: words.outside });
  if (view.components.some((component) => component.context))
    key.push({ shape: "outside", label: words.context });
  for (const status of /** @type {const} */ (["planned", "retired"])) {
    const shape = keyed(status);
    if (shape) key.push({ ...sample(status, shape), label: words[status] });
  }
  return key;
}

/**
 * What a build says of its plates' lines: each relation whose count of cited files has no clear place, by plate,
 * and each row of the table of lines that a plate draws and no work has tested.
 * @param {Array<{ page: number, lines: string[], touching: string[] }>} plates
 * @param {import("../strip.mjs").Style} style the style the plates are drawn in
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export function lineWarnings(plates, style) {
  const number = ({ page }) => two(page);
  /** @type {Array<import("../../refusal.mjs").Problem>} */
  const touching = plates.flatMap((plate) =>
    plate.touching.map((id) => ({
      code: "citation_count_touches",
      path: `/plates/${number(plate)}/relations/${id}`,
      message: `Plate ${number(plate)}: the number of files relation ${id} cites has no clear place and touches another mark.`,
    })),
  );
  /** @type {Array<import("../../refusal.mjs").Problem>} */
  const untested = linesOf(style.lines)
    .untested()
    .flatMap(({ id, meaning }) => {
      const drawing = plates.filter(({ lines }) => lines.includes(id)).map(number);
      return drawing.length
        ? [
            {
              code: "line_row_untested",
              message: `Plates ${drawing.join(", ")} draw the pattern of ${meaning}, which no work has tested.`,
            },
          ]
        : [];
    });
  return [...touching, ...untested];
}

/**
 * A summary set above a figure that keeps the full width: the summary's face at a view summary's size and pitch,
 * as the house class sets it, at most the house's measure to a line, and 16 points more before the figure.
 */
const STANDFIRST = Object.freeze({
  style: Object.freeze({
    size: HOUSE.summary.size,
    weight: 400,
    line: HOUSE.summary.pitch,
    face: /** @type {const} */ ("serif"),
  }),
  measure: HOUSE.plates.measure * HOUSE.summary.size,
  before: 16,
});

/**
 * The share of the body's width a figure keeps beside a reading, as the house declares it: one ratio on every plate
 * (the holder, 2026-12-08: 图占横版的横向多宽，文字占多宽，固定好比例). The reading's column takes the rest, a gutter
 * between the two (`notes.mjs`).
 */
const BESIDE = HOUSE.plates.grid.figure;

/** The share of a box's width a figure `width` px wide keeps, to three places: the body's unless a page style states its own box. */
const shareOf = (/** @type {number} */ width, box = BODY) =>
  Math.round((width / box.width) * 1000) / 1000;

/**
 * What a build says of the compositions authors name: each view whose plate could not be drawn in the composition
 * it names, and is drawn in tiers.
 * @param {Array<{ views: string[], unfitted?: string }>} plates
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export function compositionWarnings(plates) {
  /** @type {Array<import("../../refusal.mjs").Problem>} */
  const unfitted = plates.flatMap(({ views: [id], unfitted: named }) =>
    named
      ? [
          {
            code: "plate_composition_unfitted",
            path: `/views/${id}/composition`,
            message: `View ${id} names the composition ${named}, which does not fit the box its plate keeps; the plate is drawn in tiers.`,
          },
        ]
      : [],
  );
  return unfitted;
}

/**
 * The compositions of one view the body admits, by centring and tier labels. A plate tries its view at every type
 * step and wrapping, with its rows centred over all cards, over the cards inside the boundary, and uncentred, and with
 * tier labels in one column or before the edges their tiers start at, within the given width and height of the body.
 * Of each centring and tier labels it gives the best, first, and every other that wires as that one (`found`, none
 * where the rows its engine draws lay out in no way), and, at the type steps asked, the compositions of the plate's
 * further sets of rows (`further`), which the figure in a box weighs (`bestWithin`).
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} [width]
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards] compact cards at every step unless said otherwise
 */
function* compositions(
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
 * @param {import("../../plan/views.mjs").View} view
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

/** @param {import("../../plan/views.mjs").View} view */
function unfittable(view) {
  return refuse(
    "plate_unfittable",
    `View ${view.id} cannot be laid out in the plates' body at any type step or wrapping.`,
    [
      {
        code: "plate_unfittable",
        path: `/views/${view.id}`,
        message: "No wrapping lays its cards out within the body at the smallest step.",
      },
    ],
  );
}

/**
 * Whether the plates' body admits a view in the plates' style: some
 * composition lays it out, or the view is refused with `plate_unfittable`.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function admitsView(model, view, typefaces, icons, style = HOUSE_STYLE) {
  for (const scale of plateScales(style)) {
    const box = figureBoxOf(style, scale);
    for (const { found } of compositions(
      { model, typefaces, icons, style, box },
      styledView(view, style),
    ))
      if (found.length) return { fits: true, scale, width: box.width, height: box.height };
  }
  return unfittable(view);
}

/** The scales a page draws a figure at, from the plate's own step: a page drawn as a sheet that its body refuses at
 * the plate's step draws the figure smaller on the same plate, as a drafting sheet draws a busier drawing smaller. A
 * page not drawn as a sheet draws at one scale, as it always has. */
const SHEET_SCALES = Object.freeze([0.88, 0.94, 0.97, 1.05, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2]);

function* plateScales(style) {
  yield 1;
  if (style?.tokens?.style?.page?.foot !== "sheet") return;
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
  const scene = { model, typefaces, icons, style };
  const declared = style?.tokens?.style?.figure?.cardType ?? null;
  /** Whether the grid of tiers lays the view out at a scale: the slowest question asked here, so asked last. */
  const fitsAt = (/** @type {number} */ scale) =>
    [...compositions({ ...scene, box: figureBoxOf(style, scale) }, styled)].some(
      ({ found }) => found.length,
    );
  /** The scale whose figure prints its type as the style asks, and how far off it prints, where the style names a
   * composition. */
  /** @type {{ scale: number, printed: number } | null} */
  let best = null;
  // A style that names a composition needs a scale at which both that composition and the grid of tiers lay the view
  // out: the grid is the plate's basis, and the composition gets the room its own figure needs. The page prints the
  // figure at 1/scale of the box, so of the scales that draw it the one whose printed type is nearest the style's is
  // taken; a style that states no size keeps the largest, as before. The composition's own figure is asked first and
  // the grid only of a scale that figure would take: the grid's search costs seconds a scale, the figure's milliseconds.
  for (const scale of plateScales(style)) {
    if (styled.composition === "columns") {
      const drawn = columnsPlate({ ...scene, scale }, styled, figureBoxOf(style, scale));
      if ("fault" in drawn) continue;
      const printed = printedAt(POSTER.steps[drawn.one.step].name, scale);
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

/** The compositions a plan weighs and their balance, per style, view and box (`bestWithin`). */
const weighings = new WeakMap();

/**
 * The best composition of a view within one width and height of the body (`bestOf`, rank.mjs), or null when none lays
 * it out: the plan's own choice, or, `over` the box's own figure, the figure the plate draws there, of the
 * compositions the box admits (`admittedOver`). Both weigh compositions measured once, so that a plan ranked and one
 * unranked that take the same composition take the very same figure; the plate's further sets of rows are laid out
 * only for a figure, at the type steps it may take, and weighed only where the box admits them. The outline never
 * weighs a view that declares its tiers: of the compositions the box admits it takes as the plan's own choice does,
 * so that the type step chooses its wrapping, and in a ranked plan the blank gate, as before.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} width
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards]
 * @param {any} [over] the box's own figure, for the figure drawn in that box
 */
function bestWithin(scene, view, width, height = scene.box.height, cards = {}, over = null) {
  if (!weighings.has(scene.style)) weighings.set(scene.style, new WeakMap());
  const styled = weighings.get(scene.style);
  if (!styled.has(view)) styled.set(view, new Map());
  const known = styled.get(view);
  const key = JSON.stringify([width, height, cards.details, cards.steps, scene.trunks !== false]);
  const paper = scene.style.tokens.palette.paper;
  const weigh = (/** @type {any} */ found) => ({
    ...found,
    balance: balanceOfPlate(found.one, scene.typefaces, width, height, paper),
    outline: outlineOf(found.one, width, height),
    width,
    height,
  });
  if (!known.has(key))
    known.set(
      key,
      [...compositions(scene, view, width, height, cards)].map(({ found, further }) => ({
        found: found.map(weigh),
        further,
        weighed: new Map(),
      })),
    );
  const groups = known.get(key);
  const own = bestOf(
    groups.flatMap((/** @type {any} */ { found }) => found),
    { ranked: scene.ranked },
  );
  if (!over) return own;
  if (view.tiers)
    return bestOf(
      groups
        .flatMap((/** @type {any} */ { found }) => found)
        .filter((/** @type {any} */ found) => admittedOver(found, over)),
      { ranked: scene.ranked },
    );
  const steps = [...POSTER.steps.keys()].filter(
    (index) => index >= over.one.step && (cards.steps ?? [index]).includes(index),
  );
  const bound = JSON.stringify(over.rank.slice(0, 2).concat(over.one.step));
  return bestOf(
    groups.flatMap((/** @type {any} */ group) => {
      if (!group.weighed.has(bound))
        group.weighed.set(
          bound,
          group
            .further(steps)
            .filter((/** @type {any} */ found) => admittedOver(found, over))
            .map(weigh),
        );
      return [...group.found, ...group.weighed.get(bound)];
    }),
    { ranked: scene.ranked, over },
  );
}

/** The box a composition's figure draws in: its rectangles, its text and its boundary, in the figure's px. */
export function extentOf(one, typefaces) {
  const boxes = [
    ...one.figure.rects,
    ...one.figure.runs.map((run) => ({
      x: run.x,
      y: run.top,
      width: setWidth(run, typefaces),
      height: run.style.line,
    })),
    ...(one.figure.frame ? [one.figure.frame] : []),
  ];
  const [left, top] = [Math.min(...boxes.map((b) => b.x)), Math.min(...boxes.map((b) => b.y))];
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * A view's summary above its figure: its lines within the house's measure, and the figure at the full width below
 * them, in the body's height less theirs; or null where no composition lays the figure out there.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function standfirstOf(scene, view) {
  const lines = scene.typefaces.wrap(view.summary, STANDFIRST.measure, STANDFIRST.style);
  const reserved =
    (lines.length * STANDFIRST.style.line + STANDFIRST.before) * HOUSE.plate.pixelsPerPoint;
  const height = scene.box.height - Math.round(reserved);
  const shorter = height > 0 ? bestWithin(scene, view, scene.box.width, height) : null;
  return shorter ? { chosen: shorter, share: 1, reading: "above", standfirst: { lines } } : null;
}

/**
 * Whether a view's summary stands above its figure rather than beside it: where the figure beside the summary misses
 * the blank gate and the figure below it does not, misses no other gate the figure beside passes, wires no worse, and
 * gains what a reader sees, a type step larger than beside's or, at the same step, strictly better wiring. A plate
 * that passes the blank gate beside its summary keeps it there, and so does one whose figure would only move its
 * blank.
 * @param {{ rank: number[], one: { step: number }, balance: any }} beside the figure beside the summary
 * @param {{ rank: number[], one: { step: number }, balance: any } | null} above the figure below it, or null where no
 *   composition lays it out there
 */
export function aboveRatherThanBeside(beside, above) {
  if (!above || !missesBlank(beside.balance) || missesBlank(above.balance)) return false;
  const missed = gateFailures(beside.balance).map(({ measure }) => measure);
  if (gateFailures(above.balance).some(({ measure }) => !missed.includes(measure))) return false;
  if (!wiresNoWorse(above, beside) || above.one.step < beside.one.step) return false;
  return above.one.step > beside.one.step || !wiresNoWorse(beside, above);
}

/**
 * The width a view's figure takes and whether its reading is set beside it. A view with a summary sets it beside a
 * figure that keeps `BESIDE`, the body's one ratio of figure to reading, unless that figure misses the blank gate and
 * the summary above it does better (`aboveRatherThanBeside`); where the figure beside it wires worse than at the full
 * width, the plate sets its summary above the figure when that costs it no wiring, or else keeps the full body and
 * sets its summary in the plate's head where the plates' style says the head holds it (`Style.head`, the plates'
 * measure of its page's head). Where it does not, the plate takes whichever of the summary above a shorter figure and
 * beside the body's own ratio ranks first by the figure's own order (`bestWithin`: crossings, route defects, the blank
 * gate where the plan weighs it, then the larger type step), at whatever cost to its wiring, since a summary is never
 * shrunk or left out; a summary taller than the body beside its figure is refused as any is; where no composition lays
 * either out, the plate keeps the full body and its head refuses the summary. A view without one keeps the full body:
 * no page states a source path, so nothing stands beside its figure for the figure to give way to.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} full the best composition at the full width
 * @returns {{ chosen: any, share: number, reading: string, standfirst?: { lines: string[] },
 *   head?: { lines: string[] } }}
 */
function widthOf(scene, view, full) {
  const within = (share) => bestWithin(scene, view, Math.round(scene.box.width * share));
  // A page drawn as a sheet gives its figure the whole width and sets the view's summary in the sheet's notes.
  if (scene.style?.tokens?.style?.page?.foot === "sheet")
    return { chosen: full, share: 1, reading: "none" };
  if (view.summary) {
    const beside = within(BESIDE);
    // A view whose parts state details sets them beside its figure with the summary at their head (the holder's
    // paradigm of 2026-12-05: the figure left, the descriptions at the upper right). The notes take the column a
    // summary above the figure would have, so such a plate keeps the body's one ratio and never moves its summary
    // over the full width; only a view with nothing to note is weighed that way.
    const noted = notedParts(view).length > 0;
    if (!beside || !(noted || wiresNoWorse(beside, full))) {
      const above = standfirstOf(scene, view);
      if (above && wiresNoWorse(above.chosen, full)) return above;
      const head = scene.style.head?.(scene.typefaces, scene.model, view) ?? null;
      if (head)
        return {
          chosen: full,
          share: shareOf(BODY.width),
          reading: "omitted",
          head: { lines: head },
        };
      const set = [
        above,
        beside && {
          chosen: beside,
          share: shareOf(Math.round(BODY.width * BESIDE)),
          reading: "set",
        },
      ].filter((one) => one !== null);
      return set.length
        ? set.reduce((best, one) => (compare(one.chosen.rank, best.chosen.rank) < 0 ? one : best))
        : { chosen: full, share: shareOf(BODY.width), reading: "omitted" };
    }
    const set = { chosen: beside, share: shareOf(Math.round(BODY.width * BESIDE)), reading: "set" };
    // The summary above is laid out only for a figure that misses the blank gate beside it, of a view with nothing to
    // note.
    const above =
      !noted && !scene.beside && missesBlank(beside.balance) ? standfirstOf(scene, view) : null;
    return above && aboveRatherThanBeside(beside, above.chosen) ? above : set;
  }
  return { chosen: full, share: shareOf(BODY.width), reading: "none" };
}

/**
 * A plate's composition with its cards' details, where it has the room. A plate is composed for compact cards, so
 * what its parts state costs it neither wiring nor type; the view is then laid out once more with every card's
 * details, in the same width and height and at the same type step, its figure chosen as the compact one was, with no
 * more crossings and no more route defects than the compact figure, from the rows its engine draws and its further
 * rows alike, and that composition is taken. Where no composition states the details at that step, the view is laid
 * out again at any step: a plate that takes no notes still states what its parts state, so type is what gives way,
 * never a part's description. A view whose parts state nothing keeps its compact cards.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} compact the composition chosen for the plate
 */
function withDetails(scene, view, compact) {
  if (!view.components.some((component) => component.details.length)) return compact;
  const detailed =
    bestWithin(
      scene,
      view,
      compact.width,
      compact.height,
      { details: true, steps: [compact.one.step] },
      compact,
    ) ?? bestWithin(scene, view, compact.width, compact.height, { details: true }, compact);
  return detailed ?? compact;
}

/**
 * A view's plate in tiers in one scene: its best figure at the full width, the width and reading the plate takes
 * (`widthOf`, on the plan's own choice), and the figure it draws in that box (`bestWithin`, over the plan's own
 * choice there), with its cards' details where they fit. The planner reads the view's composition from that figure
 * first and refuses a view it cannot lay out there (`composePlates`), so a plan has one, ranked or not.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function planOf(scene, view) {
  const full = /** @type {NonNullable<ReturnType<typeof bestWithin>>} */ (
    bestWithin(scene, view, scene.box.width)
  );
  const { chosen, share, reading, standfirst, head } = widthOf(scene, view, full);
  const figure = bestWithin(scene, view, chosen.width, chosen.height, {}, chosen);
  return { full, share, reading, standfirst, head, tiers: withDetails(scene, view, figure) };
}

/**
 * A view's plate in tiers as its terms weigh it (`takenPlan`, terms.mjs): planned ranked or not, each plan once,
 * and what the plate a plan publishes shows the terms.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function tiersOf(scene, view) {
  /** @type {Record<string, ReturnType<typeof planOf>>} */
  const plans = {};
  return {
    plan: (/** @type {{ ranked?: boolean }} */ { ranked = false }) =>
      (plans[`${ranked}`] ??= planOf({ ...scene, ranked }, view)),
    read: (/** @type {ReturnType<typeof planOf>} */ planned) => termsOf(planned.tiers),
  };
}

/**
 * Compose every view of a model as one plate each, its figure at the width the plate width rule gives it: the
 * best composition at that width, measured and recorded. A view no composition lays out is refused.
 * Every plate is drawn in the plates' one style, so strip lengths and age bands keep one scale across it.
 * Each plate carries its figure's report of what it drew, as the drawing handed it back. A plate is drawn as a
 * matrix, a radial figure or a spine where its view names one or a rule takes one, in the box its tiers would have,
 * and records that kind; one its view names that cannot be drawn there leaves the plate in tiers, and the plate says
 * so. A radial figure or a spine a rule takes is drawn at a type step no smaller than the figure in tiers its plate
 * would draw in that box, further rows and all; where it is not drawn, the plate is drawn as the matrix's rule gives it and records why, so a view drawn round its centre or
 * along its path in one language and not in another says which and why. A plate in tiers takes a ranked layout on
 * its terms (`takenPlan`) and records it. The composition is chosen on the bare plan in tiers, unranked, and a plate
 * of another composition takes its box, planned with its summary beside where its figure in tiers would leave blank
 * there (`aboveRatherThanBeside`). A plate in tiers then sets its parts' notes where a place holds them with a figure
 * of any type step its engine offers and within one wiring defect of the plate's own (`notesOf`): that figure is
 * drawn, its reading `notes` where they stand beside it, and the plate records where they stand, what the figure gave
 * up, or why it has none. A trunk draws a figure in tiers and chooses no
 * composition: where the rules read the figure in tiers (`readsTiers`), they read the plan without trunks, and a plate
 * they give another composition than tiers is composed from that plan, its fallback included; a plate in tiers is
 * planned with trunks wherever its view may take one (`mayTrunk`, placement.mjs).
 * @param {any} model
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function composePlates(model, views, typefaces, icons, style = HOUSE_STYLE) {
  const boundaryName = model.repository?.name ?? model.title;
  // Each view as this style draws it: a style that names a composition draws every view it can in that composition.
  return views
    .map((view) => styledView(view, style))
    .map((view, index) => {
      // A sheet draws a view its body refuses at the plate's own step at a denser one; every other page at the plate's.
      const scale = plateScaleOf(model, view, typefaces, icons, style);
      const scene = { model, typefaces, icons, style, scale, box: figureBoxOf(style, scale) };
      // The matrix's rule reads the bare plan's own figure in tiers at the full width, of the rows its engine draws: a
      // ranked layout is the tiers figure's, so a plate drawn in another composition takes the box, and is weighed
      // against the type step, of its bare plan. That figure is the same whether the plan sets its summary beside or
      // not, so the rules read it alone, and a view with none is refused there. A summary set above a figure that leaves
      // blank beside it weighs the figure in tiers (`aboveRatherThanBeside`), so a view its author or a rule draws
      // otherwise is planned with its summary beside.
      const shapes = shapesOf(model, view);
      const kindIn = (/** @type {Scene} */ planned) => {
        const full = bestWithin(planned, view, planned.box.width);
        if (!full) return unfittable(view);
        return { full, kind: compositionOf(view, full.one.layout.measures.routes, shapes) };
      };
      const planIn = (/** @type {Scene} */ planned, /** @type {string} */ kind) => {
        const tiers = tiersOf(kind === "tiers" ? planned : { ...planned, beside: true }, view);
        return { tiers, bare: tiers.plan({}), kind };
      };
      // A trunk chooses no composition: where the plan with trunks draws one, in its figure at the full width or in its
      // box, and the rules read that figure, they read the plan without trunks, and the plate is composed without them
      // unless both plans are drawn in tiers.
      const plain = { ...scene, trunks: false };
      const base = mayTrunk(view.relations) ? scene : plain;
      const withTrunks = kindIn(base);
      /** @type {ReturnType<typeof planIn> | null} */
      let trunkPlan = null;
      const decided = () => (trunkPlan ??= planIn(base, withTrunks.kind));
      const drew =
        readsTiers(view, withTrunks.kind) &&
        Boolean(withTrunks.full.one.layout.trunked || decided().bare.tiers.one.layout.trunked);
      const without = drew ? kindIn(plain).kind : withTrunks.kind;
      const kept = !drew || (without === "tiers" && withTrunks.kind === "tiers");
      /** The scene the plate is composed in. */
      const settled = kept ? base : plain;
      const { tiers, bare, kind } = kept ? decided() : planIn(plain, without);
      const { routes } = bare.full.one.layout.measures;
      // A radial figure or a spine its author names is drawn wherever one can be, at any type step; one a rule takes,
      // where it sets its type no smaller than the figure in tiers would.
      const free =
        kind === "radial"
          ? radialOf(settled, view, bare.tiers, shapes.ring())
          : kind === "spine"
            ? spineOf(settled, view, bare.tiers, shapes.path())
            : kind === "columns"
              ? columnsPlate(settled, view, bare.tiers)
              : null;
      // A radial figure or a spine a rule takes is drawn only at a type step no smaller than the figure in tiers would
      // take; one a style sets at its own printed size (`styles.<name>.figure.cardType`) is asked for at that size, so
      // the step it prints at is the plate's and not a giving-up of type.
      const set = settled.style?.tokens?.style?.figure?.cardType ?? null;
      const refused =
        free &&
        (free.fault ??
          (!view.composition && set === null && free.one.step < bare.tiers.one.step
            ? "type"
            : null));
      // A radial figure or a spine a rule takes and the plate does not draw leaves the view to the matrix's rule; one
      // its author names, to tiers, as a named matrix that does not fit.
      const fallback = free && !view.composition ? byMatrixRule(view, routes) : kind;
      const other =
        free && !refused
          ? free
          : fallback === "matrix"
            ? matrixOf(settled, view, bare.tiers)
            : null;
      // A plate drawn in tiers takes a ranked layout on its terms.
      const { planned: plan, ranked } = other ? { planned: bare, ranked: false } : takenPlan(tiers);
      // A plate in tiers sets its parts' notes where they fit, the figure giving up type and at most one wiring defect
      // for them (notes.mjs); a plate drawn in another composition keeps its figure without them.
      /** The type steps a figure beside the notes may take: every step its engine offers. */
      const steps = [...POSTER.steps.keys()];
      // A page drawn as a sheet sets the view's summary and its parts' notes in the sheet's own block, under the
      // schedule, so its figure takes the whole body and no column stands beside it.
      const sheet = settled.style?.tokens?.style?.page?.foot === "sheet";
      const noted =
        other || sheet
          ? { record: { why: other ? "kind" : "sheet" } }
          : notesOf({
              typefaces,
              model,
              view,
              planned: {
                ...plan.tiers,
                ...plan.tiers.one.layout.measures,
                step: plan.tiers.one.step,
                reading: plan.reading,
                details: plan.tiers.one.details,
              },
              // The figure a box beside the notes draws at any of the steps its engine offers: the best of the rows its
              // engine draws at those steps, then over that figure, as `planOf` draws a plate's own. Its cards are asked
              // for as the notes ask: without their details, which the notes carry.
              figureIn: (/** @type {number} */ width, /** @type {number} */ height, cards = {}) => {
                const own = bestWithin({ ...settled, ranked }, view, width, height, {
                  steps,
                  ...cards,
                });
                return (
                  own &&
                  bestWithin({ ...settled, ranked }, view, width, height, { steps, ...cards }, own)
                );
              },
            });
      const notes = noted.block ?? null;
      const standing = other ?? noted.chosen ?? plan.tiers;
      // A plate that takes no notes still states what its parts state: its figure takes their descriptions, at whatever
      // type step they need, rather than the plate dropping them (the holder, 2026-12-08: 组件说明不能在图上和右侧都没有).
      // A drawing sheet is the exception: its parts' descriptions stand in the plates' index, each part once, and
      // its schedule has no room for them (measured 2026-12-13: 252–434 pt against the block's 200), so its figure
      // keeps the sheet's proportions and its stated type instead of a card tall enough to hold a description.
      const sheetPage = settled.style?.tokens?.style?.page?.foot === "sheet";
      const detailed =
        !notes && !sheetPage && notedParts(view).length && !standing.one.details
          ? bestWithin(settled, view, standing.width, standing.height, { details: true })
          : null;
      const chosen = detailed ?? standing;
      const {
        one,
        matrix,
        radial: centre,
        spine,
        columns,
        centring,
        tierLabels,
        balance,
        width,
        height,
      } = chosen;
      // A composition the view names and its plate is not drawn in.
      const drawn = matrix
        ? "matrix"
        : centre
          ? "radial"
          : spine
            ? "spine"
            : columns
              ? "columns"
              : "tiers";
      const unfitted = view.composition === drawn ? null : view.composition;
      // The notes take the reading's place, the summary at their head: the figure keeps its column and they the body's
      // right (notes.mjs).
      const { share, reading, standfirst, head } = notes
        ? {
            share: shareOf(width, scene.box),
            reading: "notes",
            standfirst: null,
            head: null,
          }
        : plan;
      const legend = legendOf(model, view, boundaryName, style, one.figure.lines, {
        matrix: one.figure.matrix,
        spine: Boolean(spine),
      });
      return {
        page: index + 1,
        views: [view.id],
        title: view.title,
        question: view.question,
        width,
        height,
        ...(scale === 1 ? {} : { scale }),
        share,
        reading,
        ...(standfirst ? { standfirst } : {}),
        ...(head ? { head } : {}),
        summary: view.summary,
        // The parts' notes, and the discs that number their cards in the figure's px.
        ...(notes ? { notes, discs: noted.discs } : {}),
        step: one.step,
        svg: [
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
          ...one.figure.shapes,
          "</svg>",
          "",
        ].join("\n"),
        runs: one.figure.runs.map((run) => ({
          text: run.value,
          x: run.x,
          baseline: typefaces.baseline(run.top, run.style),
          size: run.style.size,
          weight: run.style.weight,
          ...(run.style.italic ? { italic: true } : {}),
          ...(run.style.face ? { face: run.style.face } : {}),
          ...(run.style.tracking ? { tracking: run.style.tracking } : {}),
          color: run.color,
          // A line laid out by the width Typst sets it in reports that width, so the plates hold Typst to it.
          width: run.set ?? typefaces.measure(run.value, run.style),
          ...(run.component ? { component: run.component } : {}),
          ...(run.measure ? { measure: run.measure } : {}),
        })),
        legend,
        // The design code of each card, and the mark of each relation's label: a drawing set's schedule and its marks.
        codes: designCodesOf(model, one.figure.report.parts),
        relationMarks: relationMarksOf(one.figure.report.labels),
        // What the figure draws on, for the figure set alone: its rectangles, its text and its boundary.
        extent: extentOf(one, typefaces),
        lines: one.figure.lines,
        touching: one.figure.touching,
        report: one.figure.report,
        ...(unfitted ? { unfitted } : {}),
        composition: {
          // A matrix records the route defects of the figure in tiers at the full width, which the rule weighs, and so
          // does a plate in tiers whose view the rule weighed: the figure of the plan the plate is composed from.
          ...(matrix ? { kind: "matrix", tiers: { routes } } : {}),
          ...(drawn === "tiers" && readByMatrixRule(view) ? { tiers: { routes } } : {}),
          // A radial figure records its centre and the type step of the figure in tiers it is weighed against.
          ...(centre ? { kind: "radial", centre, tiers: { step: plan.tiers.one.step } } : {}),
          // A spine records the stations it folds and how many stand in each row, and the type step of the figure in
          // tiers it is weighed against.
          ...(spine ? { kind: "spine", ...spine, tiers: { step: plan.tiers.one.step } } : {}),
          ...(columns ? { kind: "columns" } : {}),
          step: one.step,
          wrap: one.limit,
          flat: one.flat,
          // The lone cards set in a neighbouring row, and rows layered under a narrower limit than the plate's.
          ...(one.moved ? { moved: one.moved } : {}),
          ...(one.bounded ? { bounded: true } : {}),
          centring,
          tierLabels,
          details: one.details,
          // The ranked layout the plate takes on its terms.
          ...(ranked ? { ranked: true } : {}),
          // Where its parts' notes stand and what they hold, or why it has none; and what each earlier try lacked.
          notes: noted.record,
          // A radial figure or a spine its author or a rule asked for and the plate does not draw, and why.
          ...(refused ? { refused: { kind, why: refused } } : {}),
        },
        measures: {
          crossings: one.layout.measures.crossings,
          routes: one.layout.measures.routes,
          bends: one.layout.measures.bends,
          emptyShare: balance.emptyShare,
          emptyRectangle: balance.emptyRectangle,
          blankBand: balance.band.height,
          holes: balance.holes,
          centroid: balance.centroid,
        },
        misses: gateFailures(balance),
      };
    });
}
