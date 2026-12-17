import { HOUSE } from "../../house.mjs";
import { laneReserve } from "../../layout/corridors.mjs";
import { ROW_LIMIT } from "../../layout/rows.mjs";
import { compare, platesOf } from "../plate.mjs";
import { factsFor } from "../strip.mjs";
import { POSTER, colorsOf, figureMetrics, figureStyles, fixed, linesOf } from "../tokens.mjs";
import { byMatrixRule, compositionOf, shapesOf } from "./composition.mjs";
import { narrowMatrix } from "./matrix-narrow.mjs";
import { extentOf } from "./plates.mjs";
import { rings } from "./radial.mjs";

/**
 * A view's figure composed for a tall, narrow frame: the portrait plates' figure, read down the page (the portrait
 * design, "Figures for the tall frame"). Its rows hold as many cards as keep a card the house's minimum width
 * (`columnLimitFor`), each card a column of that share of the measure; a relation that passes a row runs in a lane at
 * at 804 pt, each card a column of that share of the measure; a relation that passes a row runs in a lane at the
 * figure's left or right side; a declared tier's label stands as a heading above its first row, so every row has the
 * whole measure. A view the landscape draws as a matrix is drawn as the narrow matrix, its columns headed by numbers
 * (matrix-narrow.mjs); a radial figure keeps its form. Every strip of the frame stands on one scale, its largest part
 * as long as the narrowest card's inner width (`stripLength`). The frame is the caller's: nothing here reads the
 * landscape body, and the landscape plates are composed as before.
 */

/** The narrow frame's own measures. */
const PORTRAIT = Object.freeze({
  /**
   * The lanes a narrow figure keeps at each side for relations that pass a row: two, so that four relations may pass
   * one row; the census of 2026-12-02 counts how many views ask for more.
   */
  tracks: 2,
  /** A card sets its name on at most two lines (the portrait design, "A card for the narrow frame"). */
  nameLines: 2,
  /**
   * Where the frame's width sets the type step and leaves height over, the gaps between a figure's rows, and a
   * matrix's rows, grow toward the frame's height up to two and a half times their own, so the figure keeps its own
   * rhythm in a tall frame rather than standing in a band of empty paper (the holder's look at the samples, 2026-12-02
   * 15:2x); what that leaves is shared above and below it.
   */
  stretch: 2.5,
});

/** Strips are measured on the 8 px grid the strip lengths of strip.mjs keep. */
const STRIP_GRID = 8;

/**
 * How many cards a row of a frame `width` pt wide holds: the most columns the frame can carry while a card keeps the
 * house's smallest card's width, and at least one. The column count follows from the card the house keeps rather than
 * from the landscape's body, so a tall frame sets its own columns by the same rule a wide one does (the holder,
 * 2026-12-10). The smallest type step sets the widest columns, so it admits the most: a step whose columns fall short
 * is refused by the layout (`narrowest`, placement.mjs) and the figure falls to fewer columns.
 * @param {{ width: number }} frame the frame in px
 */
const columnLimitFor = (frame) => {
  const metrics = figureMetrics(figureStyles(/** @type {any} */ (POSTER.steps.at(-1))));
  for (let limit = ROW_LIMIT; limit > 1; limit -= 1)
    if (columnFor(frame.width, limit, metrics, PORTRAIT.tracks) >= metrics.card.minimumWidth)
      return limit;
  return 1;
};

/**
 * The width of a column of a narrow frame at one step, in px: the frame less the lanes at both sides and the gaps
 * between its `limit` columns, divided among them.
 * @param {number} frame the frame's width in px
 * @param {number} limit
 * @param {ReturnType<typeof figureMetrics>} metrics
 */
const columnFor = (frame, limit, { spacing }, tracks) =>
  Math.floor((frame - 2 * laneReserve(spacing, tracks) - (limit - 1) * spacing.column) / limit);

/**
 * How long a narrow frame draws its largest part, in px: the inner width of a column at the largest type step, where
 * columns are narrowest, on the strip's grid, so no strip at any step is longer than its card is wide.
 * @param {number} frame the frame's width in px
 * @param {number} limit
 */
function stripLength(frame, limit) {
  const metrics = figureMetrics(figureStyles(/** @type {any} */ (POSTER.steps.at(-1))));
  const inner = columnFor(frame, limit, metrics, PORTRAIT.tracks) - 2 * metrics.card.pad;
  return Math.floor(inner / STRIP_GRID) * STRIP_GRID;
}

/** The plates' style with its strips on a frame's scale, one per style and length, so its layouts are reused. */
const styled = new WeakMap();
const narrowStyle = (/** @type {any} */ style, /** @type {number} */ longest) => {
  if (!styled.has(style)) styled.set(style, new Map());
  const known = styled.get(style);
  if (!known.has(longest)) known.set(longest, { ...style, longest });
  return known.get(longest);
};

/**
 * The best figure in rows of a view in a narrow frame, and the reasons its rejected candidates gave: of the sets of
 * rows the row engine draws under the frame's limit and their further sets, at every type step, centred over all
 * cards or, where some stand outside, over those inside; ranked as a plate ranks its figures, fewest crossings, then
 * fewest route defects, then the largest type step.
 * @param {any} scene the scene, its style on the frame's strip scale
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} frame in px
 * @param {number} limit
 * @param {number} depth how far a narrow frame's channels deepen toward the frame's height
 */
function rowsFigure(scene, view, frame, limit, depth, details) {
  const { model } = scene;
  /** @type {Record<string, number>} */
  const reasons = {};
  const portrait = {
    limits: Array.from({ length: Math.max(1, limit - 1) }, (_, index) => limit - index),
    tracks: PORTRAIT.tracks,
    nameLines: PORTRAIT.nameLines,
    stretch: depth,
    key: `${limit}|${frame.width}|${depth}`,
  };
  const input = {
    model,
    typefaces: scene.typefaces,
    icons: scene.icons,
    boundaryName: model.repository?.name ?? model.title,
    tierLabels: "column",
    style: scene.style,
    portrait,
    // A card carries what its caller asks (the committee's decision of 2026-12-09, 4): the page sets a card's name
    // and kind, and its details stand in the parts chapter, so a card is a row of a figure rather than a paragraph.
    details,
    refused: (/** @type {string} */ reason) => (reasons[reason] = (reasons[reason] ?? 0) + 1),
  };
  const plate = { view, field: { x: 0, y: 0, ...frame }, labelColumn: null };
  const found = [];
  // Its long relations run in its gaps at a lane's pitch and its side lanes, or as well in any gap a figure of the
  // full width offers; neither wires every view better.
  for (const tracks of [PORTRAIT.tracks, 0])
    for (const gaps of ["pitch", "all"])
      for (const further of [false, true])
        // A page's rows hang on the left edge of the field: a row of one card stands on the same edge as the rows
        // below it, never centred into an indent of its own (the holder, 2026-12-08: CLI 卡缩进).
        for (const centring of [null])
          for (const [order, one] of platesOf(
            {
              ...input,
              portrait: {
                ...portrait,
                gaps,
                tracks,
                key: `${portrait.key}|${gaps}|${tracks}`,
              },
              centring,
              further,
            },
            plate,
          ).entries())
            found.push({
              one,
              rank: [
                one.layout.measures.crossings,
                one.layout.measures.routes,
                -(one.width ?? 0),
                -one.step,
                order,
              ],
            });
  found.sort((a, b) => compare(a.rank, b.rank));
  const largest = Math.max(-1, ...found.map(({ one }) => one.step));
  return {
    best: found[0]?.one ?? null,
    reasons,
    largest: largest < 0 ? null : largest,
  };
}

/**
 * The radial figure of a view in a narrow frame, as the landscape draws one (`rings`), at the largest type step it
 * fits at; or null.
 * @param {any} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} frame
 * @param {ReturnType<typeof shapesOf>} shapes
 */
function radialFigure(scene, view, frame, shapes) {
  const ring = shapes.ring();
  if (!ring) return null;
  const [best] = rings(scene, view, frame, ring).figures;
  if (!best) return null;
  const { crossings, routes, bends } = best.measured;
  return {
    step: best.cards.index,
    layout: { measures: { crossings, routes, bends } },
    figure: best.drawn.figure,
  };
}

/** Text as an SVG writes it. */
const escaped = (/** @type {string} */ text) =>
  text
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;");

/**
 * A figure as one SVG of its frame: its shapes and its text runs, each run at its baseline in the house's sans and its
 * face for Han, `width` and `height` in pt over a view box in the figure's px.
 * @param {any} figure
 * @param {{ width: number, height: number }} frame in px
 * @param {any} typefaces
 */
function svgOf(figure, frame, typefaces) {
  const { faces } = HOUSE;
  const family = `'${faces.sans}', '${faces.han}', sans-serif`;
  const runs = figure.runs.map(
    (run) =>
      `<text x="${fixed(run.x)}" y="${fixed(typefaces.baseline(run.top, run.style))}" font-family="${family}" ` +
      `font-size="${run.style.size}" font-weight="${run.style.weight >= 600 ? 600 : 400}" fill="${run.color}">` +
      `${escaped(run.value)}</text>`,
  );
  const ppp = HOUSE.plate.pixelsPerPoint;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fixed(frame.width / ppp)}pt" height="${fixed(frame.height / ppp)}pt" viewBox="0 0 ${frame.width} ${frame.height}">`,
    ...figure.shapes,
    ...runs,
    "</svg>",
    "",
  ].join("\n");
}

/**
 * A relation's line as a figure drawn at a type step draws it (`lineLook` and `drawLines` of `../lines.mjs`), in pt: the
 * table of lines' stroke, the step's arrowhead, which the line ends inside, and its colour; plain, into the hub,
 * and in its own dash, where other relations of the view already lead.
 * @param {{ lines?: any, tokens: any }} style
 * @param {number} step
 * @param {(px: number) => number} pt
 */
function wireOf(style, step, pt) {
  const lines = linesOf(style.lines);
  const colors = colorsOf(style.tokens);
  const { arrow } = figureMetrics(
    figureStyles(/** @type {any} */ (POSTER.steps[step] ?? POSTER.steps[0])),
  ).wire;
  // Weight carries emphasis, drawn where the figure draws the line into the hub (`factsFor` of `../strip.mjs`):
  // where it does not, every line is drawn alike.
  const weighted = Boolean(factsFor(style, "emphasis"));
  const line = (/** @type {boolean} */ heavy) =>
    weighted
      ? {
          stroke: pt(lines.stroke(heavy)),
          arrow: pt(arrow * lines.arrow(heavy)),
          color: heavy ? colors.dye.at(-1) : colors.line,
        }
      : {
          stroke: pt(lines.stroke(false)),
          arrow: pt(arrow),
          color: colors.line,
        };
  // A relation other relations already lead to is a plain line in its own short dash (`lineLook`).
  return {
    plain: line(false),
    heavy: line(true),
    faint: {
      ...line(false),
      dash: lines
        .implied()
        .split(" ")
        .map((length) => pt(Number(length))),
    },
  };
}

/**
 * Compose a view's figure for a tall frame. `width` and `height` are the frame's, in pt; `kind` the composition the
 * caller asks for — the view's declared composition, or the one the composition rules read from the view and the
 * frame's own figure in rows when it is not given (`compositionOf`); a view in tiers the matrix's rule reads is drawn
 * as the narrow matrix where the frame's rows wire it as heavily (`byMatrixRule`); an explicit `rows` is drawn in rows
 * whatever the rule reads. A matrix or a radial figure that does not fit the frame leaves the view to its rows, as a
 * landscape plate keeps its tiers. It hands back the figure's SVG, filling the frame, the frame's size, the type step,
 * the composition drawn and each card's box, all in pt, for a link on each card; with the figure's wiring, its natural
 * size at that step and its rows. A view no figure fits is refused with the reasons its candidates gave.
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number, kind?: string, stretch?: number, details?: boolean }} frame
 */
export function composePortraitFigure(scene, view, { width, height, kind, stretch, details }) {
  const ppp = HOUSE.plate.pixelsPerPoint;
  const frame = {
    width: Math.round(width * ppp),
    height: Math.round(height * ppp),
  };
  const depth = stretch ?? PORTRAIT.stretch;
  const limit = columnLimitFor(frame);
  const narrow = {
    ...scene,
    style: narrowStyle(scene.style, stripLength(frame.width, limit)),
  };
  const shapes = shapesOf(scene.model, view);
  /** @type {{ rows: ReturnType<typeof rowsFigure> | null }} */
  const drawnRows = { rows: null };
  const inRows = () =>
    (drawnRows.rows ??= rowsFigure(narrow, view, frame, limit, depth, details ?? true));
  // The route defects of the frame's figure in rows; rows it cannot wire weigh as more than any.
  const routes = () => inRows().best?.layout.measures.routes ?? Infinity;
  const asked = kind ?? compositionOf(view, routes(), shapes);
  // The matrix's rule weighs the frame's own figure in rows as the landscape's weighs its tiers: a view the rule reads
  // whose rows the frame wires as heavily as the rule draws a matrix for, or cannot wire, is drawn as the narrow matrix.
  const wanted = asked === "tiers" ? byMatrixRule(view, routes()) : asked;
  const field = { x: 0, y: 0, ...frame };
  const other =
    wanted === "matrix"
      ? narrowMatrix(narrow, view, field, depth)
      : wanted === "radial"
        ? radialFigure(narrow, view, frame, shapes)
        : null;
  const one = other ?? inRows().best;
  if (!one) return { refused: "unfittable", kind: wanted, reasons: inRows().reasons };
  // The form the figure is drawn in, as the record names it: the rows figure of the tall frame is rows, not the
  // landscape's tiers (the page's own form, 2026-12-04).
  const drawn = other ? wanted : "rows";
  const extent = extentOf(one, scene.typefaces);
  const air = 4;
  const natural = one.natural ?? {
    width: extent.width,
    height: one.layout.height ?? extent.height,
  };
  const pt = (/** @type {number} */ px) => Math.round((px / ppp) * 10) / 10;
  return {
    svg: svgOf(one.figure, frame, scene.typefaces),
    width,
    height,
    step: one.step,
    kind: drawn,
    ...(drawn !== asked ? { asked } : {}),
    cards: one.figure.report.parts.map(({ id, box }) => ({
      id,
      x: pt(box.x),
      y: pt(box.y),
      w: pt(box.width),
      h: pt(box.height),
    })),
    crossings: one.layout.measures.crossings,
    routes: one.layout.measures.routes,
    // The route defects by kind, where the figure has any.
    ...(one.layout.measures.routeDefects?.length
      ? {
          defects: Object.fromEntries(
            [...new Set(one.layout.measures.routeDefects.map(({ kind }) => kind))].map((name) => [
              name,
              one.layout.measures.routeDefects.filter(({ kind }) => kind === name).length,
            ]),
          ),
        }
      : {}),
    natural: { width: pt(natural.width), height: pt(natural.height) },
    // The type this figure's cards stand in, in pt: the key draws its sample card at the size a real card is drawn
    // (the committee's decision of 2026-12-09, 8).
    type: {
      name: pt(POSTER.steps[one.step]?.name ?? POSTER.steps[0].name),
      kind: pt(POSTER.steps[one.step]?.detail ?? POSTER.steps[0].detail),
    },
    // The rows of the table of lines this figure draws, and a relation's line as it draws one, in pt: its stroke and
    // its arrowhead, plain and with emphasis. The key draws a line only for a row a figure draws, and draws it as the
    // figure does (the holder, 2026-12-09: 「图例中剪头对齐不对」).
    lines: one.figure?.lines ?? [],
    wire: wireOf(scene.style, one.step, pt),
    // The drawing's own box inside the frame, in pt: what a caller crops the SVG to when the frame leaves room the
    // figure does not use.
    // A card's stroke and shadow stand outside its box, so the crop keeps a hair of air: without it the outermost
    // card's rounded corner was cut by the figure's own edge on the page (2026-12-08).
    extent: {
      x: pt(extent.x - air),
      y: pt(extent.y - air),
      width: pt(extent.width + 2 * air),
      height: pt(extent.height + 2 * air),
    },
    // How much of the frame's height the figure as drawn takes, and how wide its ink stands: the width gate reads the
    // second, the record keeps both.
    fill: Math.round((extent.height / frame.height) * 100) / 100,
    ink: pt(extent.width),
    ...(one.rows ? { rows: one.rows.map(({ members }) => members.length) } : {}),
    ...(drawnRows.rows ? { largest: drawnRows.rows.largest } : {}),
  };
}
