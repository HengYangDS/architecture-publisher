/**
 * The plates' plates: each view composed alone for the plates' body,
 * drawn as its shapes and its text runs. Typst sets the page and every run; the
 * engine lays the figure out.
 */
import { mayTrunk } from "../../layout/placement.mjs";
import { HOUSE_STYLE, POSTER } from "../tokens.mjs";
import { wordsOf } from "../../locale.mjs";
import { columnsPlate, matrixOf, radialOf, spineOf } from "./boxed.mjs";
import {
  byMatrixRule,
  compositionOf,
  readByMatrixRule,
  readsTiers,
  shapesOf,
} from "./composition.mjs";
import { gateFailures } from "./gates.mjs";
import { notedParts, notesOf } from "./notes.mjs";
import { takenPlan } from "./terms.mjs";
import { HOUSE } from "../../house.mjs";
import { two } from "../../names.mjs";
import { keyOf } from "../key.mjs";
import { figuresOnGrid, gridOf } from "./grid.mjs";
import {
  figureBoxOf,
  offGrid,
  plateScaleOf,
  styledView,
  unfittable,
  wholeFigure,
} from "./plates/compositions.mjs";
import { designCodesOf, legendOf, lineWarnings, relationMarksOf } from "./plates/key.mjs";
import { bestWithin, extentOf, shareOf, tiersOf } from "./plates/plan.mjs";

export { admitsView, figureBoxOf, plateScaleOf, styledView } from "./plates/compositions.mjs";
export { gutterFor, lineWarnings } from "./plates/key.mjs";
export { aboveRatherThanBeside } from "./plates/plan.mjs";

/** @typedef {import("./plates/compositions.mjs").Scene} Scene */

/**
 * What a build says of the plates' figures: lines that meet, a composition its author named that is not drawn, and
 * names set smaller than the rest.
 * @param {any[]} plates
 * @param {import("../strip.mjs").Style} style
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export const figureWarnings = (plates, style) => [
  ...lineWarnings(plates, style),
  ...compositionWarnings(plates),
  ...nameWarnings(plates),
];

/**
 * What a build says of names wider than a work's one card. Such a name is set smaller, with the row it stands in, so
 * the row reads as one line; its author may shorten it and have every name at one size.
 * @param {Array<{ page: number, step: number, runs: Array<{ component?: string, size: number, text: string }>,
 *   composition: { grid?: object } }>} plates
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
function nameWarnings(plates) {
  const points = (/** @type {number} */ size) =>
    Math.round((10 * size) / HOUSE.plate.pixelsPerPoint) / 10;
  return plates.flatMap(({ page, step, runs, composition }) => {
    const full = POSTER.steps[step].name;
    const reduced = runs.filter(({ component, size }) => component && size < full);
    if (!composition.grid || !reduced.length) return [];
    const longest = reduced.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    return [
      {
        code: "plate_name_reduced",
        path: `/components/${longest.component}/label`,
        message:
          `Plate ${two(page)} sets a row of names at ${points(longest.size)} pt and not at ${points(full)}: ` +
          `"${longest.text}" is wider than a card. Shorten it to set every name at one size.`,
      },
    ];
  });
}

/**
 * What a build says of the compositions authors name: each view whose plate could not be drawn in the composition
 * it names, and is drawn in tiers.
 * @param {Array<{ views: string[], unfitted?: string, composition: { grid?: object } }>} plates
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export function compositionWarnings(plates) {
  /** @type {Array<import("../../refusal.mjs").Problem>} */
  const unfitted = plates.flatMap(({ views: [id], unfitted: named, composition: { grid } }) =>
    named
      ? [
          {
            code: "plate_composition_unfitted",
            path: `/views/${id}/composition`,
            message: grid
              ? `View ${id} names the composition ${named}, which its page style's grid does not draw; the plate is drawn in rows.`
              : `View ${id} names the composition ${named}, which does not fit the box its plate keeps; the plate is drawn in tiers.`,
          },
        ]
      : [],
  );
  return unfitted;
}

/**
 * What every plate records of its figure, however it was composed: its view, its box, its drawing and what the drawing
 * reports, its measures and the gates it misses. `unfitted` is the composition the view's author named, where the
 * plate is drawn in another.
 */
function plateRecord(
  { model, typefaces, style },
  view,
  index,
  { one, balance, width, height },
  legend,
  authored,
  drawn,
) {
  const region = style.tokens?.style?.page?.body ?? null;
  return {
    page: index + 1,
    views: [view.id],
    title: view.title,
    question: view.question,
    width,
    height,
    // The box its page states for its figure, in points; a page that states none sets it in the house's body.
    ...(region ? { region } : {}),
    summary: view.summary,
    step: one.step,
    svg: [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
      ...one.figure.shapes,
      "</svg>",
      "",
    ].join("\n"),
    runs: one.figure.runs.map((run) => recordedRun(run, typefaces)),
    legend,
    // The number of each card, and the number of each relation's label: a drawing set's schedules and its marks.
    codes: designCodesOf(model, one.figure.report.parts),
    relationMarks: relationMarksOf(one.figure.report.labels),
    // What the figure draws on, for the figure set alone: its rectangles, its text and its boundary.
    extent: extentOf(one, typefaces),
    lines: one.figure.lines,
    touching: one.figure.touching,
    report: one.figure.report,
    ...(authored !== null && authored !== drawn ? { unfitted: authored } : {}),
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
}

/**
 * The plates of a style whose figures stand on one grid (grid.mjs): every figure fills the region its page gives it,
 * in one type step and one card for the whole work, its cards standing one `hang` inside the region (in the figure's
 * px) so its lanes and the boundary's edge reach the region's edge and no further. A view the grid does not hold is
 * refused.
 */
function platesOnGrid(scene, views) {
  const { model, style } = scene;
  const result = figuresOnGrid(scene, views, figureBoxOf(style));
  if (result.refused) return offGrid(result.refused);
  return result.figures.map((figure, index) => {
    const view = views[index];
    const { one, hang, grid } = figure;
    const legend = legendOf(
      model,
      view,
      model.repository?.name ?? model.title,
      style,
      one.figure.lines,
      { spine: false },
    );
    return {
      ...plateRecord(scene, view, index, figure, legend, view.composition ?? null, "tiers"),
      hang,
      share: 1,
      reading: "none",
      samples: keyOf(scene, view, one.step, one.figure.report.parts, legend),
      composition: {
        step: one.step,
        wrap: one.limit,
        flat: one.flat,
        ...(one.moved ? { moved: one.moved } : {}),
        ...(one.bounded ? { bounded: true } : {}),
        details: false,
        grid,
        notes: { why: "page" },
      },
    };
  });
}

/** The record of one run the engine drew, as a plate's record holds it: its text, its place and its style. */
export function recordedRun(run, typefaces) {
  return {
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
  if (gridOf(style)) return platesOnGrid({ model, typefaces, icons, style }, views);
  const boundaryName = model.repository?.name ?? model.title;
  // Each view as this style draws it: a style that names a composition draws every view it can in that composition.
  // Whether the view itself named its composition is kept, since only an author's name can go unfitted.
  return views
    .map((view) => ({
      authored: view.composition ?? null,
      view: styledView(view, style),
    }))
    .map(({ authored, view }, index) => {
      // A sheet draws a view its body refuses at the plate's own step at a denser one; every other page at the plate's.
      const scale = plateScaleOf(model, view, typefaces, icons, style);
      const scene = {
        model,
        typefaces,
        icons,
        style,
        scale,
        box: figureBoxOf(style, scale),
      };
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
        return {
          full,
          kind: compositionOf(view, full.one.layout.measures.routes, shapes),
        };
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
      const sheet = wholeFigure(settled.style?.tokens?.style?.page);
      // A style that counts what it cannot verify carries each note's file count at its name line's right end, as
      // the notes stand in for the one-ink table: the count of the files the part claims at the pin, or the words
      // for a part that claims none.
      const facts = settled.style?.facts;
      const countsFiles =
        Boolean(settled.style?.tokens?.style?.page?.unverified) && facts !== undefined;
      const fileCounts =
        countsFiles && facts
          ? new Map(
              notedParts(view).map((part) => {
                const group = model.groups.find((/** @type {any} */ one) => one.id === part.id);
                const claimed = model.components.some(
                  (/** @type {any} */ one) => one.id === part.id,
                )
                  ? [part.id]
                  : (group?.members ?? []);
                return [
                  part.id,
                  {
                    files: claimed.reduce((count, id) => count + facts.owned(id).length, 0),
                    noFile: wordsOf(model.locale ?? "en").noFile,
                  },
                ];
              }),
            )
          : null;
      const noted =
        other || sheet
          ? { record: { why: other ? "kind" : "page" } }
          : notesOf({
              typefaces,
              model,
              view,
              fileCounts,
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
      const sheetPage = wholeFigure(settled.style?.tokens?.style?.page);
      const detailed =
        !notes && !sheetPage && notedParts(view).length && !standing.one.details
          ? bestWithin(settled, view, standing.width, standing.height, {
              details: true,
            })
          : null;
      const chosen = detailed ?? standing;
      const { one, matrix, radial: centre, spine, columns, centring, tierLabels, width } = chosen;
      const drawn = matrix
        ? "matrix"
        : centre
          ? "radial"
          : spine
            ? "spine"
            : columns
              ? "columns"
              : "tiers";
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
        ...plateRecord({ model, typefaces, style }, view, index, chosen, legend, authored, drawn),
        ...(scale === 1 ? {} : { scale }),
        share,
        reading,
        ...(standfirst ? { standfirst } : {}),
        ...(head ? { head } : {}),
        // The parts' notes, and the discs that number their cards in the figure's px.
        ...(notes ? { notes, discs: noted.discs } : {}),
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
      };
    });
}
