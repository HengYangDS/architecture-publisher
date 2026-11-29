import { HOUSE, HOUSE_BODY } from "../../house.mjs";
import { presentation } from "../../kinds.mjs";
import { wordsOf } from "../../locale.mjs";
import { wiresNoMore } from "../../layout/fill.mjs";
import { ROW_LIMIT, viewRows } from "../../layout/rows.mjs";
import { two } from "../../names.mjs";
import { refuse } from "../../refusal.mjs";
import { setWidth } from "../spread.mjs";
import { heavyLine, stripKey } from "../strip.mjs";
import { bandable, platesOf } from "../plate.mjs";
import { HOUSE_STYLE, POSTER, figureStyles, linesOf } from "../tokens.mjs";
import { matrixOf, radialOf, spineOf } from "./boxed.mjs";
import { byMatrixRule, compositionOf, shapesOf } from "./composition.mjs";
import { balanceOfPlate, gateFailures } from "./gates.mjs";
import { matrixKey, matrixSample } from "./matrix.mjs";
import { barePlan, takenPlan, takesBeside, termsOf } from "./terms.mjs";

/**
 * What every composition of an edition's plates shares: the model, its
 * typefaces and icons, and the style its parts are drawn in; `plain` where its
 * figures are drawn without the tiers figure's fill, for its guard; `upright`
 * where they stand no side card, and `ranked` where the blank gate is weighed
 * before the type step, for the terms a plate takes either on (terms.mjs); `beside` where a summary keeps its place
 * beside a figure that leaves blank there, for a plate drawn in another composition than tiers (`composePlates`).
 * @typedef {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style,
 *   plain?: boolean, upright?: boolean, ranked?: boolean, beside?: boolean }} Scene
 */

/**
 * The print edition's plates: each view composed alone for the edition's body,
 * drawn as its shapes and its text runs. Typst sets the page and every run; the
 * engine lays the figure out.
 */

/** The edition's body in pixels, each two thirds of a point. */
const BODY = Object.freeze({
  width: Math.round(HOUSE_BODY.width * HOUSE.plate.pixelsPerPoint),
  height: Math.round(HOUSE_BODY.height * HOUSE.plate.pixelsPerPoint),
});

/**
 * The width of the column that holds a figure's tier labels: the widest label at
 * the largest tier size plus the numbered disc before it, and never more than the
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
 * where the edition draws strips. Then the boundary, where the figure draws it, by the shape the table of lines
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
  measure: HOUSE.edition.measure * HOUSE.summary.size,
  before: 16,
});

/** The shares of the body's width a figure may take, widest first. */
const SHARES = Object.freeze([1, 0.8, 0.65]);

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

const compare = (a, b) => {
  for (let index = 0; index < a.length; index += 1)
    if (a[index] !== b[index]) return a[index] - b[index];
  return 0;
};

/**
 * Each composition of one view the body admits. A plate tries its view at every
 * type step and wrapping, with its rows centred over all cards, over the cards
 * inside the boundary, and uncentred, and with tier labels in one column or
 * before the edges their tiers start at, within the given width and height of the body.
 * Of each centring and tier labels it gives the best, `first`, and every other that
 * wires as that one, which a ranked plan weighs too.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} [width]
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards] compact cards at every step unless said otherwise
 */
function* compositions(scene, view, width = BODY.width, height = BODY.height, cards = {}) {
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
      const found = platesOf(inputOf(scene, centring, tierLabels, cards), plate);
      for (const one of found) {
        if (compare(wiring(one), wiring(found[0]))) break;
        yield { one, centring, tierLabels, first: one === found[0] };
      }
    }
}

/**
 * What a plate is laid out from in a scene: its model, faces, icons and style, the boundary's name, the centring
 * and tier labels it tries, and what more it is asked; drawn plain where the scene is.
 * @param {Scene} scene
 * @param {"all" | "inside" | null} centring
 * @param {string} tierLabels
 * @param {object} more
 */
function inputOf(scene, centring, tierLabels, more) {
  const { model, typefaces, icons, style, plain, upright } = scene;
  const boundaryName = model.repository?.name ?? model.title;
  return {
    model,
    typefaces,
    icons,
    boundaryName,
    centring,
    tierLabels,
    style,
    plain,
    upright,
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
    `View ${view.id} cannot be laid out in the edition's body at any type step or wrapping.`,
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
 * Whether the edition's body admits a view in the edition's style: some
 * composition lays it out, or the view is refused with `plate_unfittable`.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function admitsView(model, view, typefaces, icons, style = HOUSE_STYLE) {
  const scene = { model, typefaces, icons, style };
  // A view its figure drawn plain admits is admitted, whatever its band does.
  if (
    compositions(scene, view).next().done &&
    compositions({ ...scene, plain: true }, view).next().done
  )
    unfittable(view);
  return { fits: true, width: BODY.width, height: BODY.height };
}

/** The compositions a plan weighs and their balance, per style, view, fill and box (`bestWithin`). */
const weighings = new WeakMap();

/**
 * Whether a figure misses the blank gate, its largest empty rectangle over its limit.
 * @param {any} balance the figure's balance
 */
const missesBlank = (balance) =>
  gateFailures(balance).some(({ measure }) => measure === "emptyShare");

/**
 * The best composition of a view within one width and height of the body: the fewest crossings, then the fewest
 * route defects, then the largest step, then the widest wrapping, then layered rows before flatter ones, then the
 * least of the body left blank; or null when none lays it out. A ranked plan weighs, beside the best of each centring
 * and tier labels, every composition that wires as that one, and the blank gate passed before the type step. Both
 * weigh compositions measured once, so that a plan ranked and one unranked that take the same composition take the
 * very same figure.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} width
 * @param {number} [height]
 * @param {{ details?: boolean, steps?: number[] }} [cards]
 */
function bestWithin(scene, view, width, height = BODY.height, cards = {}) {
  if (!weighings.has(scene.style)) weighings.set(scene.style, new WeakMap());
  const styled = weighings.get(scene.style);
  if (!styled.has(view)) styled.set(view, new Map());
  const known = styled.get(view);
  const fill = scene.plain ? "plain" : scene.upright ? "upright" : "filled";
  const key = JSON.stringify([fill, width, height, cards.details, cards.steps]);
  const paper = scene.style.tokens.palette.paper;
  if (!known.has(key))
    known.set(
      key,
      [...compositions(scene, view, width, height, cards)].map((found) => ({
        ...found,
        balance: balanceOfPlate(found.one, scene.typefaces, width, height, paper),
        width,
        height,
      })),
    );
  const rankOf = (/** @type {any} */ { one, balance }) => [
    one.layout.measures.crossings,
    one.layout.measures.routes,
    ...(scene.ranked ? [missesBlank(balance) ? 1 : 0] : []),
    -one.step,
    -one.limit,
    one.flat ? 1 : 0,
    balance.holes + balance.emptyShare,
  ];
  return (
    known
      .get(key)
      .filter((/** @type {any} */ { first }) => scene.ranked || first)
      .map((/** @type {any} */ weighed) => ({ ...weighed, rank: rankOf(weighed) }))
      .sort((/** @type {any} */ a, /** @type {any} */ b) => compare(a.rank, b.rank))[0] ?? null
  );
}

/** The box a composition's figure draws in: its rectangles, its text and its boundary, in the figure's px. */
function extentOf(one, typefaces) {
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

/** How far a composition's figure reaches across the body: its rectangles and its text. */
function reachOf(one, typefaces) {
  const right = [
    ...one.figure.rects.map((rect) => rect.x + rect.width),
    ...one.figure.runs.map((run) => run.x + setWidth(run, typefaces)),
  ];
  const left = [...one.figure.rects, ...one.figure.runs].map((item) => item.x);
  return Math.max(...right) - Math.min(...left);
}

/** Whether a composition wires no worse than another: no more crossings, then no more route defects. */
const wiresNoWorse = (a, b) => compare(a.rank.slice(0, 2), b.rank.slice(0, 2)) <= 0;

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
  const height = BODY.height - Math.round(reserved);
  const shorter = height > 0 ? bestWithin(scene, view, BODY.width, height) : null;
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
 * The width a view's figure takes and whether its reading is set beside it. A view with a summary gives up a
 * fifth of the body, or more at no cost to its type, unless its figure there misses the blank gate and the summary
 * above it does better (`aboveRatherThanBeside`); or else keeps the width and sets its summary above the
 * figure when that costs it no wiring, or else keeps the full body and sets its summary in the plate's head where
 * the edition's style says the head holds it (`Style.head`, the edition's measure of its page's head). Where it
 * does not, the plate takes whichever of the summary above a shorter figure and beside a narrower one ranks first
 * by the figure's own order (`bestWithin`: crossings, route defects, the blank gate where the plan weighs it, then
 * the larger type step), at whatever cost to its wiring, since a summary is never shrunk or left out; a summary
 * taller than the body beside its figure is refused as any is; where no composition lays either out, the plate
 * keeps the full body and its head refuses the summary. A view without one
 * gives up only width its figure leaves, and only when one of its components claims files to list.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} full the best composition at the full width
 * @returns {{ chosen: any, share: number, reading: string, standfirst?: { lines: string[] },
 *   head?: { lines: string[] } }}
 */
function widthOf(scene, view, full) {
  const within = (share) => bestWithin(scene, view, Math.round(BODY.width * share));
  if (view.summary) {
    const wide = within(SHARES[1]);
    if (!wide || !wiresNoWorse(wide, full)) {
      const above = standfirstOf(scene, view);
      if (above && wiresNoWorse(above.chosen, full)) return above;
      const head = scene.style.head?.(scene.typefaces, scene.model, view) ?? null;
      if (head) return { chosen: full, share: 1, reading: "omitted", head: { lines: head } };
      const narrow = within(SHARES[2]);
      const set = [
        above,
        wide && { chosen: wide, share: SHARES[1], reading: "set" },
        narrow && { chosen: narrow, share: SHARES[2], reading: "set" },
      ].filter((one) => one !== null);
      return set.length
        ? set.reduce((best, one) => (compare(one.chosen.rank, best.chosen.rank) < 0 ? one : best))
        : { chosen: full, share: 1, reading: "omitted" };
    }
    const narrow = within(SHARES[2]);
    const beside =
      narrow && wiresNoWorse(narrow, full) && narrow.one.step === wide.one.step
        ? { chosen: narrow, share: SHARES[2], reading: "set" }
        : { chosen: wide, share: SHARES[1], reading: "set" };
    // The summary above is laid out only for a figure that misses the blank gate beside it.
    const above =
      !scene.beside && missesBlank(beside.chosen.balance) ? standfirstOf(scene, view) : null;
    return above && aboveRatherThanBeside(beside.chosen, above.chosen) ? above : beside;
  }
  const listed = view.components.some((component) => component.files?.length);
  const reach = reachOf(full.one, scene.typefaces) / BODY.width;
  let result = { chosen: full, share: 1, reading: "none" };
  for (const share of SHARES.slice(1)) {
    if (!listed || reach > share) break;
    const candidate = within(share);
    if (!candidate || !wiresNoWorse(candidate, full) || candidate.one.step !== full.one.step) break;
    result = { chosen: candidate, share, reading: "set" };
  }
  return result;
}

/**
 * A plate's composition with its cards' details, where it has the room. A plate is composed for compact cards, so
 * what its parts state costs it neither wiring nor type; the view is then laid out once more with every card's
 * details, in the same width and height and at the same type step, and that composition is taken when it wires no
 * worse. A view whose parts state nothing keeps its compact cards.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} compact the composition chosen for the plate
 */
function withDetails(scene, view, compact) {
  if (!view.components.some((component) => component.details.length)) return compact;
  const detailed = bestWithin(scene, view, compact.width, compact.height, {
    details: true,
    steps: [compact.one.step],
  });
  return detailed && wiresNoWorse(detailed, compact) ? detailed : compact;
}

/**
 * A view's plate in tiers in one scene: its best figure at the full width, the width and reading the plate takes,
 * and its figure there with its cards' details where they fit; or null when no composition lays it out.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function planOf(scene, view) {
  const full = bestWithin(scene, view, BODY.width);
  if (!full) return null;
  const { chosen, share, reading, standfirst, head } = widthOf(scene, view, full);
  return { full, share, reading, standfirst, head, tiers: withDetails(scene, view, chosen) };
}

/**
 * A view's plate in tiers with the tiers figure's fill, guarded per plate on the rule each of its figures is guarded
 * on (`wiresNoMore`, src/layout/fill.mjs): the plate drawn with its bands and side cards, unless its figure wires
 * worse than the plate drawn plain, which is then drawn; the bands and side cards a guard drew plain; and whether the
 * side card's rule took a card in its figures, at the full width or as it ships, standing or drawn upright by a guard
 * (`triedSides`, terms.mjs). A view is planned once where its plate drew no band and no side card, at the full width
 * or as it ships, so its guard has nothing to take back, or, where no composition lays it out, where no band may draw
 * a card of it; a view no composition lays out is refused.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function guardedPlan(scene, view) {
  const filled = planOf(scene, view);
  const drew = (/** @type {any} */ { one }) => Boolean(one.layout.bands || one.layout.sides);
  const replanned = filled ? drew(filled.full) || drew(filled.tiers) : bandable(scene.model, view);
  const plain = replanned ? planOf({ ...scene, plain: true }, view) : filled;
  const measures = (/** @type {any} */ planned) => planned.tiers.one.layout.measures;
  const plan =
    filled && (!plain || wiresNoMore(measures(filled), measures(plain))) ? filled : plain;
  if (!plan) return unfittable(view);
  const layout = filled?.tiers.one.layout;
  const takenBack = (/** @type {"bands" | "sides"} */ drawn, /** @type {string} */ given) => [
    ...(plan === filled ? [] : (layout?.[drawn] ?? [])),
    ...(layout?.[given] ?? []),
  ];
  const triedSides = [filled?.full, filled?.tiers].some(
    (weighed) => weighed?.one.layout.sides || weighed?.one.layout.unsided,
  );
  const unbanded = takenBack("bands", "unbanded");
  return { plan, unbanded, unsided: takenBack("sides", "unsided"), triedSides };
}

/**
 * The plate's chosen figure in tiers, or the same figure justified where the plate takes it on its terms
 * (`takesBeside`): the same rows, order of cards, wrapping, step, centring, tier labels, cards and bands, in the
 * same box, with each row of two or more cards spread across the width. A figure that misses no gate keeps its rows.
 * Justified rows would run into a side card's column, so a figure that stands one keeps its rows too, and a justified
 * figure stands none.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {any} chosen
 */
function justifiedBeside(scene, view, chosen) {
  const { one, width, height, centring, tierLabels, balance } = chosen;
  const faults = (/** @type {any} */ figure, /** @type {any} */ measured) => ({
    misses: gateFailures(measured).map(({ measure }) => measure),
    crossings: figure.layout.measures.crossings,
    routes: figure.layout.measures.routes,
  });
  const before = faults(one, balance);
  if (!before.misses.length || one.layout.sides) return chosen;
  const rowsOf = (/** @type {any} */ figure) =>
    JSON.stringify(figure.layout.rows.map(({ members }) => members));
  const more = {
    justify: true,
    plain: !one.layout.bands,
    upright: true,
    details: one.details,
    steps: [one.step],
    wrapping: { limit: one.limit, flat: one.flat },
  };
  const paper = scene.style.tokens.palette.paper;
  for (const twin of platesOf(
    inputOf(scene, centring, tierLabels, more),
    plateIn(scene, view, width, height),
  )) {
    if (rowsOf(twin) !== rowsOf(one)) continue;
    const measured = balanceOfPlate(twin, scene.typefaces, width, height, paper);
    if (takesBeside(before, faults(twin, measured)))
      return { ...chosen, one: twin, balance: measured, justified: true };
  }
  return chosen;
}

/**
 * A view's plate in tiers as its terms weigh it (`barePlan`, `takenPlan`, terms.mjs): planned with its side cards or
 * every card upright, ranked or not, each plan once, and what the plate a plan publishes shows the terms. Each figure
 * is published once (`publish`: justified where the plate takes that), so a ranked plan that takes the same
 * composition as another, from the same compositions weighed once (`bestWithin`), costs nothing more.
 * @param {Scene} scene
 * @param {import("../../plan/views.mjs").View} view
 */
function tiersOf(scene, view) {
  const published = new WeakMap();
  /** @type {Record<string, ReturnType<typeof guardedPlan>>} */
  const plans = {};
  const publish = (/** @type {ReturnType<typeof guardedPlan>} */ { plan }) => {
    if (!published.has(plan.tiers.one))
      published.set(plan.tiers.one, justifiedBeside(scene, view, plan.tiers));
    return published.get(plan.tiers.one);
  };
  return {
    plan: (
      /** @type {{ upright?: boolean, ranked?: boolean }} */ { upright = false, ranked = false },
    ) => (plans[`${upright}|${ranked}`] ??= guardedPlan({ ...scene, upright, ranked }, view)),
    read: (/** @type {ReturnType<typeof guardedPlan>} */ planned) => termsOf(publish(planned)),
    publish,
  };
}

/**
 * Compose every view of a model as one plate each, its figure at the width the plate width rule gives it: the
 * best composition at that width, measured and recorded. A view no composition lays out is refused.
 * Every plate is drawn in the edition's one style, so strip lengths and age bands keep one scale across it.
 * Each plate carries its figure's report of what it drew, as the drawing handed it back. A plate is drawn as a
 * matrix, a radial figure or a spine where its view names one or a rule takes one, in the box its tiers would have,
 * and records that kind; one its view names that cannot be drawn there leaves the plate in tiers, and the plate says
 * so. A radial figure or a spine a rule takes is drawn at a type step no smaller than its figure in tiers; where it is
 * not drawn, the plate is drawn as the matrix's rule gives it and records why, so a view drawn round its centre or
 * along its path in one language and not in another says which and why. A plate in tiers draws the tiers figure's
 * fill (src/layout/fill.mjs), takes its side cards and a ranked layout on their terms (`takenPlan`), and records
 * them: the cards it drew as bands, the bands a guard drew plain, its side cards, those a guard or their terms drew
 * upright, the ranked layout, and the justified figure where it took that. The composition is chosen on the bare plan
 * in tiers, with neither, and a plate of another composition takes its box (`barePlan`), planned with its summary
 * beside where its figure in tiers would leave blank there (`aboveRatherThanBeside`).
 * @param {any} model
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 */
export function composePlates(model, views, typefaces, icons, style = HOUSE_STYLE) {
  const boundaryName = model.repository?.name ?? model.title;
  const scene = { model, typefaces, icons, style };
  return views.map((view, index) => {
    // The matrix's rule reads the bare plan's figure in tiers, its band where it keeps one: side cards and a ranked
    // layout are the tiers figure's, so a plate drawn in another composition takes the box, and is weighed against the
    // type step, of its bare plan. A summary set above a figure that leaves blank beside it weighs the figure in tiers
    // (`aboveRatherThanBeside`), so a view its author or a rule draws otherwise is planned with its summary beside.
    const shapes = shapesOf(model, view);
    const chosenIn = (/** @type {Scene} */ planned) => {
      const tiers = tiersOf(planned, view);
      const bare = barePlan(tiers);
      const { routes } = bare.plan.full.one.layout.measures;
      return { tiers, bare, routes, kind: compositionOf(view, routes, shapes) };
    };
    const first = chosenIn(scene);
    const { tiers, bare, routes, kind } =
      first.kind === "tiers" ? first : chosenIn({ ...scene, beside: true });
    const box = bare.plan;
    // A radial figure or a spine its author names is drawn wherever one can be, at any type step; one a rule takes,
    // where it sets its type no smaller than the figure in tiers would.
    const free =
      kind === "radial"
        ? radialOf(scene, view, box.tiers, shapes.ring())
        : kind === "spine"
          ? spineOf(scene, view, box.tiers, shapes.path())
          : null;
    const refused =
      free &&
      (free.fault ?? (!view.composition && free.one.step < box.tiers.one.step ? "type" : null));
    // A radial figure or a spine a rule takes and the plate does not draw leaves the view to the matrix's rule; one
    // its author names, to tiers, as a named matrix that does not fit.
    const fallback = free && !view.composition ? byMatrixRule(view, routes) : kind;
    const other =
      free && !refused ? free : fallback === "matrix" ? matrixOf(scene, view, box.tiers) : null;
    // A plate drawn in tiers takes its side cards and a ranked layout on their terms.
    const { planned, unsided, ranked } = other
      ? { planned: bare, unsided: [], ranked: false }
      : takenPlan(tiers);
    const chosen = other ?? tiers.publish(planned);
    const {
      one,
      matrix,
      radial: centre,
      spine,
      centring,
      tierLabels,
      balance,
      width,
      height,
    } = chosen;
    // A composition the view names and its plate is not drawn in.
    const drawn = matrix ? "matrix" : centre ? "radial" : spine ? "spine" : "tiers";
    const unfitted = view.composition === drawn ? null : view.composition;
    const { plan, unbanded } = planned;
    const { share, reading, standfirst, head } = plan;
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
      share,
      reading,
      ...(standfirst ? { standfirst } : {}),
      ...(head ? { head } : {}),
      summary: view.summary,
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
        color: run.color,
        // A line laid out by the width Typst sets it in reports that width, so the edition holds Typst to it.
        width: run.set ?? typefaces.measure(run.value, run.style),
        ...(run.component ? { component: run.component } : {}),
        ...(run.measure ? { measure: run.measure } : {}),
      })),
      legend,
      // What the figure draws on, for the figure set alone: its rectangles, its text and its boundary.
      extent: extentOf(one, typefaces),
      lines: one.figure.lines,
      touching: one.figure.touching,
      report: one.figure.report,
      ...(unfitted ? { unfitted } : {}),
      composition: {
        // A matrix records the route defects of the figure in tiers at the full width, which the rule weighs.
        ...(matrix ? { kind: "matrix", tiers: { routes } } : {}),
        // A radial figure records its centre and the type step of the figure in tiers it is weighed against.
        ...(centre ? { kind: "radial", centre, tiers: { step: plan.tiers.one.step } } : {}),
        // A spine records the stations it folds and how many stand in each row, and the type step of the figure in
        // tiers it is weighed against.
        ...(spine ? { kind: "spine", ...spine, tiers: { step: plan.tiers.one.step } } : {}),
        step: one.step,
        wrap: one.limit,
        flat: one.flat,
        centring,
        tierLabels,
        details: one.details,
        // The tiers figure's fill and terms: the cards drawn as bands, the bands a guard drew plain, the side cards
        // and those drawn upright, the ranked layout, the justified figure.
        ...(!matrix && one.layout.bands ? { bands: one.layout.bands } : {}),
        ...(!matrix && !centre && !spine && unbanded.length ? { unbanded } : {}),
        ...(!matrix && one.layout.sides ? { sides: one.layout.sides } : {}),
        ...(unsided.length ? { unsided } : {}),
        ...(ranked ? { ranked: true } : {}),
        ...(chosen.justified ? { justified: true } : {}),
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
