/**
 * The plates' plates: each view composed for the region its page gives every figure, drawn as its shapes and its text
 * runs. Typst sets the page and every run; the engine lays the figure out.
 */
import { wordsOf } from "../../locale.mjs";
import { two } from "../../names.mjs";
import { keyOf } from "../key.mjs";
import { labelPathOf } from "../part.mjs";
import { setWidth } from "../spread.mjs";
import { kilobytes } from "../strip.mjs";
import { HOUSE_STYLE, POSTER, figureMetrics, figureStyles, pointsOf } from "../tokens.mjs";
import { gateFailures } from "./gates.mjs";
import { figuresOnGrid } from "./grid.mjs";
import { isNamed, namedOf } from "./named.mjs";
import { notedParts, notesBeside } from "./notes.mjs";
import { designCodesOf, legendOf, lineWarnings, relationMarksOf } from "./plates/key.mjs";
import { figureBoxOf, offGrid, regionOf } from "./plates/region.mjs";

export { admitsView, figureBoxOf } from "./plates/region.mjs";
export { lineWarnings } from "./plates/key.mjs";

/**
 * What a build says of the plates: lines that meet, a composition its author named that is not drawn, names set
 * smaller than the rest, and notes their column does not hold.
 * @param {any[]} plates
 * @param {import("../strip.mjs").Style} style
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export const figureWarnings = (plates, style) => [
  ...lineWarnings(plates, style),
  ...compositionWarnings(plates),
  ...nameWarnings(plates, style),
  ...noteWarnings(plates),
];

/**
 * What a build says of names wider than a work's one card, once for each. Such a name is set smaller, with the row it
 * stands in, so the row reads as one line; its author may shorten it and have every name at one size.
 * @param {any[]} plates
 * @param {import("../strip.mjs").Style} style
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
function nameWarnings(plates, style) {
  /** @type {Map<string, { text: string, full: number, size: number, pages: number[] }>} */
  const wide = new Map();
  for (const { page, step, runs, report, composition } of plates.filter(
    (p) => p.composition.grid,
  )) {
    const styles = figureStyles(POSTER.steps[step], style.tokens.style?.figure);
    const { card } = figureMetrics(styles);
    const full = styles.name.size;
    const room = composition.grid.card - 2 * card.pad;
    for (const { component, text, size, width } of runs) {
      // A name reduced for a wider one in its row is not the one to shorten.
      if (!component || size >= full || (width * full) / size <= room + 0.5) continue;
      const path = labelPathOf(report.parts.find((/** @type {any} */ { id }) => id === component));
      const known = wide.get(path);
      wide.set(path, {
        text,
        full,
        size: Math.min(size, known?.size ?? size),
        pages: [...(known?.pages ?? []), page],
      });
    }
  }
  return [...wide].map(([path, { text, full, size, pages }]) => ({
    code: "plate_name_reduced",
    path,
    message:
      `${pages.length > 1 ? "Plates" : "Plate"} ${pages.map(two).join(", ")} set${pages.length > 1 ? "" : "s"} a row of names at ` +
      `${pointsOf(size)} pt and not at ${pointsOf(full)}: "${text}" is wider than a card. Shorten it to set every name at one size.`,
  }));
}

/**
 * What a build says of the compositions authors name: each view whose plate could not be drawn in the composition
 * it names, and is drawn in rows.
 * @param {Array<{ views: string[], unfitted?: string }>} plates
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
export const compositionWarnings = (plates) =>
  plates.flatMap(({ views: [id], unfitted }) =>
    unfitted
      ? [
          {
            code: "plate_composition_unfitted",
            path: `/views/${id}/composition`,
            message: `View ${id} names the composition ${unfitted}, which does not fit its page's region; the plate is drawn in rows.`,
          },
        ]
      : [],
  );

/**
 * What a build says of a view whose parts' notes the column beside its figure does not hold under its summary at the
 * least size: the
 * plate states the view's summary alone, and its parts' details stand in the index.
 * @param {Array<{ views: string[], composition: { notes: { why?: string } } }>} plates
 * @returns {Array<import("../../refusal.mjs").Problem>}
 */
const noteWarnings = (plates) =>
  plates.flatMap(({ views: [id], composition: { notes } }) =>
    notes.why === "length"
      ? [
          {
            code: "plate_notes_unset",
            path: `/views/${id}`,
            message: `View ${id}: the column beside its figure does not hold its summary and the notes of its parts at the least size, so the plate sets no notes. Shorten the summary or the parts' details, or split the view.`,
          },
        ]
      : [],
  );

/** What a figure draws on: the box round its rectangles, its text and its boundary, for the figure set alone. */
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

/**
 * Compose every view of a model as one plate each. A figure stands on the work's grid (grid.mjs): it fills the region
 * its page gives it, in one type step and one card for the whole work, and hangs only its boundary's edge and its
 * lanes outside it (`hang`, in the figure's px). A view whose author names another composition is drawn in it, in the
 * same region, where it fits there (named.mjs), and otherwise on the grid, which the plate records (`unfitted`). A view
 * the grid does not hold is refused. Beside the figure stand its parts' notes with the view's summary at their head, or
 * the summary alone, unless the page sets its own words there. Each plate carries its figure's report of what it drew,
 * as the drawing handed it back.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View[]} views
 * @param {any} typefaces
 * @param {any} icons
 * @param {import("../strip.mjs").Style} [style] the house tokens and no measured facts unless given
 * @param {any} [words] the plates' words, which name the plate a group card expands on
 */
export function composePlates(model, views, typefaces, icons, style = HOUSE_STYLE, words = null) {
  const region = figureBoxOf(style);
  const given = { model, typefaces, icons, style };
  // A group a view bundles as one card is expanded on the group's own view, a plate of its own: the card names that
  // plate, and its caption reads `group → 04` (src/poster/part.mjs).
  const expansionOf = new Map(
    views.flatMap((view, index) => (view.origin === "group" ? [[view.id, two(index + 1)]] : [])),
  );
  const marked = (view) =>
    !view.bundles?.length
      ? view
      : {
          ...view,
          components: view.components.map((component) =>
            component.group && expansionOf.has(component.id)
              ? {
                  ...component,
                  expands: expansionOf.get(component.id),
                  ...(words
                    ? { expandsLabel: words.sheet.groupOn(expansionOf.get(component.id)) }
                    : {}),
                }
              : component,
          ),
        };
  views = views.map(marked);
  /** The views drawn in rows, which share the work's type step: a view joins them where the composition named for it fails. */
  let inRows = views.filter((view) => !isNamed(view));
  for (;;) {
    const result = figuresOnGrid(given, inRows, region);
    if (!result.figures) return offGrid(result.refused);
    // Every plate is drawn in the style at the work's type step, so its strips keep one scale.
    const scene = { ...given, style: result.style };
    const named = new Map(
      views.filter(isNamed).map((view) => [view, namedOf(scene, view, region)]),
    );
    const failed = views.filter((view) => !inRows.includes(view) && !named.get(view)?.one);
    if (!failed.length)
      return views.map((view, index) => {
        const at = inRows.indexOf(view);
        const drawn = named.get(view);
        const figure = at < 0 ? { ...drawn, hang: { x: 0, y: 0 }, held: null } : result.figures[at];
        return {
          ...plateOf(scene, view, index, figure, at < 0 ? null : drawn),
          // The work's type step, which its strips are drawn at on every plate.
          workStep: result.step,
        };
      });
    inRows = views.filter((view) => inRows.includes(view) || failed.includes(view));
  }
}

/**
 * One plate: its view, its figure and what the drawing reports, its key, its words beside the figure, its measures and
 * the gates it misses.
 */
function plateOf(scene, view, index, figure, named) {
  const { model, typefaces, style } = scene;
  const { one, balance, width, height, hang, grid, held, kind, said } = figure;
  const page = style.tokens.style?.page;
  /** Whether the page sets its own words beside the figure: a side column, or a sheet's block and schedules. */
  const ownColumns = Boolean(page?.side || page?.sheet);
  const { figure: drawn, layout } = one;
  const legend = legendOf(model, view, model.repository?.name ?? model.title, style, drawn.lines, {
    matrix: drawn.matrix,
    spine: kind === "spine",
  });
  const noted = ownColumns
    ? { record: { why: "page" } }
    : notesBeside({ ...scene, view, one, box: figure, fileCounts: fileCountsOf(scene, view) });
  const { crossings, routes, bends } = layout.measures;
  return {
    page: index + 1,
    views: [view.id],
    // What the view is: a group's own view opens the group whose card a sheet bundles (`bundles`, the group ids the
    // declared view names); the record sets the card's expansion plate and the expansion's card from the two.
    origin: view.origin ?? null,
    bundles: view.bundles ?? [],
    title: view.title,
    question: view.question,
    width,
    height,
    // The box its page states for its figure, in points.
    region: regionOf(style),
    hang,
    summary: view.summary,
    step: one.step,
    // The size its figure sets names at, in points, as a report says it.
    names: pointsOf(POSTER.steps[one.step].name),
    svg: [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
      ...drawn.shapes,
      "</svg>",
      "",
    ].join("\n"),
    runs: drawn.runs.map((run) => recordedRun(run, typefaces)),
    legend,
    samples: ownColumns ? keyOf(scene, view, one.step, drawn.report.parts, legend) : [],
    // The number of each card, and the number of each relation's label: a drawing set's schedules and its marks.
    codes: designCodesOf(model, drawn.report.parts),
    relationMarks: relationMarksOf(drawn.report.labels),
    extent: extentOf(one, typefaces),
    lines: drawn.lines,
    touching: drawn.touching,
    report: drawn.report,
    // A style that states what it cannot verify tables its parts beside the figure even where a view has no summary.
    reading: noted.block
      ? "notes"
      : !ownColumns && (view.summary || page?.unverified)
        ? "set"
        : "none",
    ...(noted.block ? { notes: noted.block, discs: noted.discs } : {}),
    // The composition its author named and the region does not hold; and why, in the record of the composition.
    ...(named?.fault ? { unfitted: named.kind } : {}),
    measures: {
      crossings,
      routes,
      bends,
      emptyShare: balance.emptyShare,
      emptyRectangle: balance.emptyRectangle,
      blankBand: balance.band.height,
      holes: balance.holes,
      centroid: balance.centroid,
    },
    misses: gateFailures(balance),
    composition: {
      ...(kind ? { kind, ...said } : { wrap: one.limit, flat: one.flat, grid }),
      ...(one.moved ? { moved: one.moved } : {}),
      ...(one.bounded ? { bounded: true } : {}),
      ...(one.arranged ? { arranged: true } : {}),
      // What keeps the whole work at this type step and not at the one above: this view, or a part's text in it.
      ...(named?.fault ? { refused: { kind: named.kind, why: named.fault } } : {}),
      ...(held ? { held: held.broken ?? { reason: "rows" } } : {}),
      step: one.step,
      notes: noted.record,
    },
  };
}

/**
 * What each noted part's files at the pin are, for its note's name line: their number and their size, or the words for
 * a part that claims none; or null where the plates' style counts none or no checkout was read. A style that counts what
 * it cannot verify (`page.unverified`) states the number alone, with or without a checkout.
 */
function fileCountsOf({ model, style }, view) {
  const facts = style.facts ?? null;
  const unverified = Boolean(style.tokens.style?.page?.unverified);
  if (!facts) return null;
  const words = wordsOf(model.locale ?? "en");
  return new Map(
    notedParts(view).map((part) => {
      // A style that counts what it cannot verify states the number alone; another states the size of its strip.
      const measured = unverified ? null : facts.part(part);
      const group = model.groups.find((/** @type {any} */ one) => one.id === part.id);
      const claimed = model.components.some((/** @type {any} */ one) => one.id === part.id)
        ? [part.id]
        : (group?.members ?? []);
      const files = claimed.reduce((count, id) => count + facts.owned(id).length, 0);
      const said = !files
        ? words.noFile
        : measured?.files.length
          ? words.files(measured.files.length, kilobytes(measured.bytes))
          : String(files);
      return [part.id, { said, none: files === 0 }];
    }),
  );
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
